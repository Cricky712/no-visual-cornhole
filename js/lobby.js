/* The server list. There is no server of our own: two well known addresses on the matchmaking service act as notice boards,
   and whoever arrives first looks after one. If that person leaves, the next person takes over within a second or two.
   Everyone listens to both boards, so losing one does not empty the list.
   The boards are shared by every version of the game, so an update never makes people look offline to each other. Each person and room says which version they have (v);
   rooms from another version are left out, because a match needs the same version on every phone. Keep the messages here readable by older versions. */
const Lobby = (() => {
  const N = 2, name = k => `novisualcornhole-board-s1-${k}`, opts = () => Object.assign({ debug: 0 }, self.NV_PEER || {}), wait = ms => new Promise(r => setTimeout(r, ms));
  let on = false, me = null, my = null, who = null, cb = () => {}, tick, boards = [], woke = 0; const S = [];                     // boards: my line to each one. S: the ones I look after
  const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').slice(0, n), int = (v, a, b) => Math.min(b, Math.max(a, Math.round(+v) || 0));
  const RUDE = /(f+u+c+k|s+h+i+t+|b+i+t+c+h|c+u+n+t|n+[i1]+g+g|f+[a4]+g+(g|\b)|r+[a4]+p+[ei]|w+h+o+r+e|p+u+s+s+y|\bd+i+c+k+\b|\bc+o+c+k+\b|n+a+z+i+(?!l))/i;
  const clean = (v, n, d) => { const t = str(v, n).trim(); return !t || RUDE.test(t.replace(/[\s._*-]/g, '')) ? d : t; };
  const cleanRoom = r => { if (!r || typeof r !== 'object' || !/^[A-Z0-9]{5}$/.test(r.code)) return null; return { v: int(r.v, 0, 9999), code: r.code, num: int(r.num, 1, 999), name: clean(r.name, 24, 'Cornhole room'), host: clean(r.host, 16, 'Player'), lock: !!r.lock, kind: ['1v1', '2v2', 'co', 'duo'].includes(r.kind) ? r.kind : '1v1', stage: int(r.stage, 0, 20), n: int(r.n, 1, 4), max: int(r.max, 2, 4), play: !!r.play, bet: int(r.bet, 0, 500), ranked: !!r.ranked, look: ['finals', 'prime', 'night'].includes(r.look) ? r.look : 'finals', id: str(r.id, 24), a: str(r.a, 24), who: (Array.isArray(r.who) ? r.who : []).slice(0, 4).map(n => clean(n, 16, 'Player')) }; };
  const cleanWho = p => ({ name: clean(p && p.name, 16, 'Player'), art: int(p && p.art, 0, 60), t: int(p && p.t, 0, 7), d: int(p && p.d, 0, 3), lp: int(p && p.lp, 0, 9999), id: str(p && p.id, 24), a: str(p && p.a, 24), st: int(p && p.st, 0, 2), v: int(p && p.v, 0, 9999) });
  const say = (c, m) => { try { if (c.open) c.send(m); } catch (e) { console.warn('board', e); } };
  function changed() { const R = new Map(), P = new Map(); boards.forEach(b => { if (!b || !b.up) return; b.rooms.forEach(r => R.set(r.code, r)); b.people.forEach(p => P.set(p.id, p)); }); const V = Net.VERSION; api.every = [...R.values()]; api.late = [...R.values(), ...P.values()].some(q => q.v > V); api.rooms = [...R.values()].filter(r => r.v === V).sort((a, b) => a.num - b.num); api.people = [...P.values()]; api.state = boards.some(b => b && b.up) ? 'up' : boards.length && boards.every(b => b && b.bad > 1) ? 'bad' : 'wait'; cb(); }

  /* ---- looking after a board ---- */
  function keep(k) {
    if (S[k]) return; const p = new Peer(name(k), opts()), s = S[k] = { p, c: new Map(), t: 0, open: false };
    const list = () => ({ t: 'list', rooms: [...s.c.values()].map(q => q.room).filter(Boolean).slice(0, 60), people: [...s.c.values()].map(q => q.who).filter(Boolean).slice(0, 80) });
    s.push = () => { if (s.t) return; s.t = setTimeout(() => { s.t = 0; const m = list(); s.c.forEach((q, c) => say(c, m)); }, 120); };
    s.sweep = setInterval(() => { const now = Date.now(); let gone = 0; s.c.forEach((q, c) => { if (now - Math.max(q.seen, woke) > 25000) { s.c.delete(c); gone = 1; try { c.close(); } catch (e) {} } }); if (gone) s.push(); }, 5000);
    p.on('open', () => { if (s.open) return; s.open = true; line(k); });
    p.on('connection', c => { if (s.c.size > 90) return c.close(); const q = { seen: Date.now(), fast: 0, who: null, room: null }; s.c.set(c, q); const off = () => { if (s.c.delete(c)) s.push(); }; c.on('close', off); c.on('error', off);
      c.on('data', m => { if (!m || typeof m !== 'object') return; const now = Date.now(); if (now - q.seen < 1000 && ++q.fast > 30) return off(); if (now - q.seen >= 1000) q.fast = 0; q.seen = now; if (m.t === 'ping') say(c, { t: 'pong' }); if (m.t === 'in') { q.who = cleanWho(m.who); s.push(); if (!q.hi) { q.hi = 1; if (s.log && s.log.length) say(c, { t: 'chats', L: s.log }); } }
        /* Lobby chat: the board adds who said it, keeps the last 30, and only takes messages from people with an account. */
        if (m.t === 'chat' && q.who && q.who.a && now - (q.ch || 0) > 1000) { q.ch = now; const text = clean(m.text, 120, ''); if (text) { const out = { t: 'chat', from: q.who, text, key: str(m.key, 24), at: now }; (s.log = s.log || []).push(out); if (s.log.length > 30) s.log.shift(); s.c.forEach((z, d) => say(d, out)); } } if (m.t === 'room') { const r = m.room ? cleanRoom(m.room) : null; if (r && [...s.c.values()].some(z => z !== q && z.room && z.room.code === r.code)) return; q.room = r; s.push(); }
        if (m.t === 'poke' && now - (s.poke || 0) > 1500) { s.poke = now; s.c.forEach((z, d) => say(d, { t: 'poke' })); }                       // "look at the rules again": it carries nothing, so it is harmless whoever sends it
        /* An invite is handed straight to that person. The board adds who it is from and which room, so neither can be made up. */
        if (m.t === 'inv' && q.who && (m.add || q.room) && now - (q.inv || 0) > 700) { q.inv = now; const out = { t: 'inv', from: q.who, room: m.add ? null : q.room, key: str(m.key, 16), add: m.add ? 1 : 0 }; s.c.forEach((z, d) => { if (z !== q && z.who && z.who.id && z.who.id === m.to) say(d, out); }); } }); });
    p.on('error', e => { if (e.type === 'unavailable-id' || !s.open) { const taken = e.type === 'unavailable-id'; drop(k); if (on) taken ? line(k) : again(k, 1500 + Math.random() * 1500); } });
    p.on('disconnected', () => { if (S[k] === s && !p.destroyed) setTimeout(() => S[k] === s && !p.destroyed && p.reconnect(), 1500); });
  }
  function drop(k) { const s = S[k]; if (!s) return; S[k] = null; clearInterval(s.sweep); clearTimeout(s.t); setTimeout(() => s.p.destroy(), 50); }

  /* ---- my line to a board ---- */
  /* Ask for the board itself first: that answers at once, while calling an address nobody holds takes five seconds to fail. */
  const reach = k => S[k] ? line(k) : keep(k);
  const again = (k, ms) => { const b = boards[k] || (boards[k] = { rooms: [], people: [], bad: 0 }); clearTimeout(b.again); b.again = setTimeout(() => on && reach(k), ms); };
  function line(k) {
    if (!on || !me || me.destroyed) return; const old = boards[k]; if (old && old.c) { const c = old.c; old.c = null; try { c.close(); } catch (e) {} } clearTimeout(old && old.again);
    const b = boards[k] = { rooms: old ? old.rooms : [], people: old ? old.people : [], up: false, bad: old ? old.bad : 0, seen: Date.now() }, c = b.c = me.connect(name(k), { reliable: true }); if (!c) { again(k, 1500); return; }
    const lost = () => { if (boards[k] !== b || b.dead) return; b.dead = true; b.up = false; b.bad++; b.rooms = []; b.people = []; changed(); again(k, 400 + Math.random() * 1200); }; b.lost = lost; b.late = setTimeout(() => { if (!b.up) lost(); }, 9000);
    c.on('open', () => { if (boards[k] !== b) return; clearTimeout(b.late); b.up = true; b.bad = 0; b.seen = Date.now(); say(c, { t: 'in', who }); say(c, { t: 'room', room: my }); changed(); });
    c.on('data', m => { if (boards[k] !== b || !m) return; b.seen = Date.now(); if (m.t === 'poke') return api.onpoke(); if (m.t === 'chat' && m.from) return api.onchat({ from: cleanWho(m.from), text: str(m.text, 120), key: str(m.key, 24), at: m.at }); if (m.t === 'chats') return (Array.isArray(m.L) ? m.L : []).slice(-30).forEach(q => q && q.from && api.onchat({ from: cleanWho(q.from), text: str(q.text, 120), key: str(q.key, 24), at: q.at, old: true })); if (m.t === 'inv' && m.from) { api.oninvite({ from: cleanWho(m.from), room: m.room ? cleanRoom(m.room) : null, key: str(m.key, 16), add: !!m.add }); return; } if (m.t !== 'list') return; b.rooms = (Array.isArray(m.rooms) ? m.rooms : []).slice(0, 60).map(cleanRoom).filter(Boolean); b.people = (Array.isArray(m.people) ? m.people : []).slice(0, 80).map(cleanWho); changed(); });
    c.on('close', lost); c.on('error', lost);
  }
  function start() {
    const p = me = new Peer(opts()); p.on('open', () => { if (me === p) for (let k = 0; k < N; k++) reach(k); });
    p.on('error', e => { if (me !== p) return; if (e.type === 'peer-unavailable') { for (let k = 0; k < N; k++) if (String(e.message).includes(name(k))) { const b = boards[k]; if (b) { clearTimeout(b.late); b.dead = true; } if (!S[k]) again(k, 200 + Math.random() * 600); } } else if (['network', 'server-error', 'socket-error', 'socket-closed', 'browser-incompatible', 'ssl-unavailable'].includes(e.type)) { boards = boards.length ? boards : Array.from({ length: N }, () => ({ rooms: [], people: [], bad: 2 })); boards.forEach(b => b && (b.bad = 2)); changed(); setTimeout(() => { if (on && me === p) { p.destroy(); start(); } }, 5000); } });
    p.on('disconnected', () => { if (me === p && !p.destroyed) setTimeout(() => me === p && !p.destroyed && p.reconnect(), 1500); });
  }
  const others = () => S.some(s => s && s.c.size > (on ? 1 : 0));
  function stop() { on = false; clearInterval(tick); tick = 0; const ls = boards; boards = []; ls.forEach(b => { if (!b) return; clearTimeout(b.again); clearTimeout(b.late); if (b.c) try { b.c.close(); } catch (e) {} }); if (me) { const p = me; me = null; setTimeout(() => p.destroy(), 100); } api.rooms = []; api.people = []; api.state = 'off'; }
  function resign() { for (let k = 0; k < N; k++) drop(k); }
  /* A phone that is put away stops answering, so it hands its boards to someone who is still here. */
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (others()) resign(); } else { woke = Date.now(); if (on) boards.forEach((b, k) => b && !b.up && again(k, 200)); } });
  addEventListener('pagehide', () => { boards.forEach(b => { if (b && b.c) try { b.c.close(); } catch (e) {} }); resign(); });
  const api = {
    rooms: [], people: [], late: false, state: 'off', clean, oninvite() {}, onpoke() {}, onchat() {}, chat(text, key) { const B = boards.filter(b => b && b.up); B.forEach(b => say(b.c, { t: 'chat', text, key })); return B.length > 0; }, every: [],
    poke() { boards.forEach(b => b && b.up && say(b.c, { t: 'poke' })); }, get boards() { return Array.from({ length: N }, (_, k) => { const b = boards[k]; return { up: !!(b && b.up), people: b ? b.people.length : 0, rooms: b ? b.rooms.length : 0, mine: !!S[k] }; }); },
    send(to, x) { const b = boards.find(q => q && q.up && q.people.some(p => p.id === to)); if (!b) return false; say(b.c, Object.assign({ t: 'inv', to }, x)); return true; }, get live() { return on; }, get keeps() { return S.map(s => s ? s.c.size : -1); },
    enter(w, f) { who = cleanWho(Object.assign({}, w, { v: Net.VERSION })); if (f) cb = f; if (!self.Peer) return; if (on) { boards.forEach(b => b && b.up && say(b.c, { t: 'in', who })); return; } on = true; api.state = 'wait'; start(); tick = setInterval(() => boards.forEach((b, k) => { if (!b || !b.up) return; if (Date.now() - Math.max(b.seen, woke) > 23000) return b.lost(); say(b.c, { t: 'ping' }); say(b.c, { t: 'room', room: my }); }), 7000); },
    room(r) { my = r ? cleanRoom(Object.assign({}, r, { v: Net.VERSION })) : null; boards.forEach(b => b && b.up && say(b.c, { t: 'room', room: my })); },
    refresh() { if (on) boards.forEach((b, k) => { if (!b || !b.up) again(k, 50); }); else return; changed(); },
    /* Leaving the list page: hang up, but keep a board going if other people are using it. */
    leave() { my = null; stop(); if (!others()) resign(); }
  };
  setInterval(() => { if (!on && S.some(Boolean) && !others()) resign(); }, 10000);
  return api;
})();

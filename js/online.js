/* Online matches: phones connect straight to each other. The host's phone passes messages along; a free matchmaking service only introduces them. */
const Net = (() => {
  const VERSION = 64, PRE = 'novisualcornhole-', ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let peer = null, links = [], beat, on = () => {}, api;
  const opts = () => Object.assign({ debug: 0 }, self.NV_PEER || {}), newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), v => ABC[v % ABC.length]).join('');
  const open = () => links.filter(l => l.c.open), raw = (l, m) => { try { l.c.send(m); } catch (e) { console.warn('send', e); } };
  function wire(c, idx) {
    const l = { c, idx, seen: Date.now(), ok: false }; links.push(l);
    c.on('data', m => { if (!links.includes(l)) return; l.seen = Date.now(); if (!m || typeof m !== 'object' || m.t === 'ping') return; if (api.hosting) { if (m.t === 'hello') l.ok = m.v === VERSION; if (!l.ok) return raw(l, { t: 'nope', why: 'That match is on a different version. Both of you should refresh the page.' }); m.from = l.idx; } try { on(m, api.hosting ? l.idx : m.from || 0, l); } catch (e) { console.warn('message', e); } });
    const gone = () => { if (!links.includes(l)) return; links = links.filter(x => x !== l); on({ t: 'left' }, l.idx); }; c.on('close', gone); c.on('error', gone); l.gone = gone; return l;
  }
  function pulse() { clearInterval(beat); beat = setInterval(() => { open().forEach(l => raw(l, { t: 'ping' })); links.slice().forEach(l => { if (!document.hidden && Date.now() - Math.max(l.seen, api.woke) > 35000) { try { l.c.close(); } catch (e) {} l.gone(); } }); }, 4000); }
  addEventListener('visibilitychange', () => { if (!document.hidden) api.woke = Date.now(); });
  addEventListener('pagehide', () => { links.forEach(l => raw(l, { t: 'bye' })); });
  const why = e => ({ 'peer-unavailable': 'No match with that code. Check it and try again.', network: 'Could not reach the matchmaking service. Check your connection.', 'server-error': 'The matchmaking service is not answering. Try again in a minute.', 'browser-incompatible': 'This browser does not support online play.' }[e && e.type] || 'Could not connect. Try again, or switch between Wi-Fi and mobile data.');
  return api = {
    VERSION, newCode, me: 0, hosting: false, code: '', woke: 0, get available() { return !!self.Peer; }, get live() { return links.length > 0; }, get handler() { return on; }, set handler(f) { on = f; },
    host(want) { api.leave(); api.hosting = true; api.me = 0; let next = 1; return new Promise((ok, no) => { const go = n => { api.code = want || newCode(); peer = new Peer(PRE + api.code, opts()); const p = peer; p.on('open', () => { pulse(); ok(api.code); }); p.on('error', e => { if (e.type === 'unavailable-id' && n) { p.destroy(); want ? setTimeout(() => go(n - 1), 700) : go(n - 1); } else if (p === peer) no(new Error(why(e))); }); p.on('disconnected', () => { if (p === peer && !p.destroyed) setTimeout(() => p === peer && !p.destroyed && p.reconnect(), 1500); }); p.on('connection', c => { const l = wire(c, next++); if (links.length > 3) c.on('open', () => { raw(l, { t: 'nope', why: 'That match is full.' }); setTimeout(() => c.close(), 500); }); }); }; go(4); }); },
    join(code) { api.leave(); api.hosting = false; api.code = code; return new Promise((ok, no) => { peer = new Peer(opts()); const p = peer, late = setTimeout(() => { if (p === peer) { api.leave(); no(new Error(why())); } }, 20000), bad = e => { clearTimeout(late); if (p === peer && !links.some(l => l.c.open)) { api.leave(); no(new Error(why(e))); } }; p.on('error', bad); p.on('open', () => { const c = p.connect(PRE + code, { reliable: true }); wire(c, 0); c.on('open', () => { clearTimeout(late); pulse(); ok(); }); }); }); },
    kick(idx, why) { const l = links.find(q => q.idx === idx); if (!l) return; raw(l, { t: 'nope', why }); l.ok = false; links = links.filter(q => q !== l); on({ t: 'left' }, idx); setTimeout(() => { try { l.c.close(); } catch (e) {} }, 400); },
    send(m, only) { for (const l of open()) if (!api.hosting || only === undefined || l.idx === only) raw(l, m); },
    relay(m, from) { for (const l of open()) if (l.idx !== from) raw(l, m); },
    leave() { clearInterval(beat); const p = peer, ls = links; peer = null; links = []; ls.forEach(l => { raw(l, { t: 'bye' }); }); if (p) setTimeout(() => p.destroy(), 250); api.hosting = false; api.code = ''; }
  };
})();

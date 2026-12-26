/* Game flow, input, cameras, power-ups, computer player, character creator and saving. */
{
const $ = id => document.getElementById(id), T = THREE, B = Phys.B, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ico = d => `<svg width="24" height="24" viewBox="0 0 24 24">${d}</svg>`;
const POW = {
  magnet: { n: 'Magnet', d: 'The hole pulls your bag in from two feet out.', i: '<path d="M5 4v8a7 7 0 0 0 14 0V4h-4v8a3 3 0 0 1-6 0V4zM5 8h4M15 8h4"/>' },
  grease: { n: 'Grease', d: 'Slicker bag. Plows through two bags at once.', i: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11zM9 15a3 3 0 0 0 3 3"/>' },
  knockout: { n: 'Knockout', d: 'Blasts their bag off. Yours stops there.', i: '<path d="M12 2l2.200 5.500L20 5l-2.500 5.500L22 13l-5.500 1.500L18 21l-6-4-6 4 1.500-6.500L2 13l4.500-2.500L4 5l5.800 2.500z"/>' },
  soap: { n: 'Bar of soap', s: 'Soap', d: 'Slips under a bag and flips it off.', i: '<rect x="4" y="11" width="16" height="8" rx="4"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="5" r="1.5"/>' },
  one: { n: 'And 1', d: 'Sinks it and knocks their bag off.', i: '<circle cx="12" cy="12" r="8"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>' }
};
const FX = { magnet: { power: 'magnet' }, grease: { greased: true }, glue: { mu: 3 }, knockout: { power: 'knockout', mu: 1.3 }, boom: { power: 'boom' } };
const TYPES = {
  slide: { n: 'Slide', d: 'Glides in and pushes a bag along.', loft: 30, stick: false, at: 0.245, fx: { skid: true }, i: '<path d="M3 17l18-5M6 11l5-1.5M13 6l3 3-3 3"/>' },
  airmail: { n: 'Airmail', d: 'Straight in the hole, over blockers.', loft: 52, stick: true, at: 0.985, i: '<path d="M3 18C6 5 15 3 19 14M15 12l4 3 2-5"/>' },
  cut: { n: 'Cut shot', d: 'Spins in at 45° and cuts around a blocker.', loft: 29.5, stick: true, at: 0.39, side: -0.11, fx: { mu: 0.45, stiff: 0.42, grab: 0.33 }, i: '<path d="M4 17c2-8 9-9 13-4M17 7v6h-6"/>' },
  roll: { n: 'Roll bag', d: 'Rolls over the bag in front. Hard to time.', loft: 40, stick: true, at: 0.26, fx: { mu: 0.28, stiff: 0.45, roll: 1.77, flip: 22.5, grab: 0.83 }, i: '<path d="M4 18h16M7 14a5 5 0 1 1 9 0M16 14l3-2M16 14l-2-3"/>' },
  sticky: { n: 'Block', d: 'Stops where it lands. Park it in their way.', loft: 42, stick: true, at: 0.62, park: true, fx: { mu: 1.1 }, i: '<path d="M12 3v11M7 10l5 5 5-5M5 20h14"/>' },
  soap: { n: 'Bar of soap', d: 'Slips under a bag, flips it off, drops in.', loft: 40, stick: false, at: 0.24, fx: { mu: 0.29 }, i: '<rect x="4" y="11" width="16" height="8" rx="4"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="5" r="1.5"/>' },
  one: { n: 'And 1', d: 'Sinks it and knocks a bag off.', loft: 46, stick: true, at: 0.985, i: '<circle cx="12" cy="12" r="8"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>' }
};
const TRICK = ['airmail', 'cut', 'roll', 'sticky', 'soap', 'one'], CLOCK = 20;   // everything but the slide is a 3-tap combo; seconds allowed for each throw
const HID = ['soap', 'one', 'sticky'], SPSHOT = ['soap', 'one'], OWN = ['knockout', 'soap', 'one'];   // specials that are a shot of their own
const PACE = { easy: ['Relaxed', 1], fast: ['Fast', 1.55], pro: ['Lightning', 2.05] };
const TAUNTS = [['point', 'That one’s mine.'], ['shush', 'Quiet, please.'], ['brush', 'Light work.'], ['party:1', 'Too easy.'], ['look', 'Where’d your bag go?'], ['yawn', 'Wake me when it’s close.'], ['wave', 'Bye-bye!'], ['bow', 'You’re welcome.'], ['party:2', 'Beep boop. Hole.']];
const COMEBACK = [['shrug', 'If you say so.'], ['laugh', 'Ha! Okay.'], ['nope', 'Not today.'], ['clap', 'Cute. Now throw.']];
const LEVELS = { easy: ['Easy', 0.45, 0.165], pro: ['Pro', 0.22, 0.08], legend: ['Legend', 0.05, 0.022] };

/* ---------- saved data: this browser first, then the viewer's private store so it follows them ---------- */
const FIST = '<path d="M3 9h5l3-2v10l-3-2H3M21 9h-5l-3-2v10l3-2h5M12 3v1M8 3l1 1.5M16 3l-1 1.5"/>';
const KEY = 'sundown.v1';
let save = { chars: {}, team: [['p-steve', 'p-chloe'], ['p-skeeter', 'p-kimmy']], look: 'finals', fmt: 1, opp: 'cpu', mates: 'me', pace: 'fast', line: '', gfx: 'auto', level: 'easy', to: 21, guide: true, sound: true, music: true, mvol: 0.6, bestRun: 0, wins: 0, duo: 0, st: {}, pend: null, cid: '', met: false };
try { if (localStorage.getItem(KEY) !== null) save.met = true; const o = JSON.parse(localStorage.getItem(KEY) || '{}'); if (o.p && !o.team) { save.team[0][0] = o.p[0]; if (o.p[1] !== o.p[0]) save.team[1][0] = o.p[1]; } delete o.p; Object.assign(save, o); save.fmt = save.fmt > 1 ? 2 : 1; save.team = save.team.map(t => t.slice(0, 2)); } catch (e) {}
{ const z = save.chars['p-cizzor']; if (z && z.special === 2) z.special = 7; }   // his edited copy keeps up with his new specialty
{ // names that changed, then fill any seat whose player is no longer in the game
  for (const [id, was, now] of [['p-dusty', 'Dusty', 'Dotion'], ['p-cizzor', 'Air-mail Cizzor', 'Airmail Cizzor'], ['p-mei', 'Mei', 'Leelo']]) { const c = save.chars[id]; if (c && c.name === was) { c.name = now; c.at = Date.now(); } }
  const seen = new Set(), ok = id => !seen.has(id) && (!id.startsWith('p-') || Character.PRESETS.some(p => p.id === id) || save.chars[id] && !save.chars[id].gone), hole = [];
  const seats = [[0, 0], [0, 1], [1, 0], [1, 1]]; for (const [t, i] of seats) { const id = String(save.team[t][i] || 'p-'); if (ok(id)) seen.add(id); else hole.push([t, i]); }
  const bench = ['p-dusty', 'p-blade', 'p-cizzor', 'p-cricky', 'p-hoshi', 'p-nahzty', 'p-chloe', 'p-mei', 'p-steve', 'p-skeeter', 'p-kimmy', 'p-chief', 'p-nix', 'p-zelda', 'p-jax', 'p-dawson', 'p-trixie', 'p-monty'].filter(id => !seen.has(id)); for (const [t, i] of hole) save.team[t][i] = bench.shift();
}
let cloud = null; const LVDOC = 'x-levels';
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const unsent = new Set();
const pushChar = async c => { if (!cloud) return false; try { await cloud.doc(c.id).set(JSON.parse(JSON.stringify(c))); unsent.delete(c.id); if (acct.user && acct.state !== 'busy' && !unsent.size) acctState('on'); return true; } catch (e) { console.warn('sync', e); unsent.add(c.id); if (acct.user) acctState('err', saveErr(e)); return false; } };
let prefT; const touchPref = () => { save.prefAt = Date.now(); store(); clearTimeout(prefT); prefT = setTimeout(pushLv, 1200); };       // outfits and seats follow the player too
const okTeam = t => Array.isArray(t) && t.length === 2 && t.every(q => Array.isArray(q) && q.length === 2) && new Set(t.flat()).size === 4 && t.flat().every(id => starter(id) || save.chars[id] && !save.chars[id].gone);
async function mergeFrom(snap, target) {                     // the newest copy of each character wins; for levels, the most XP wins
  const seen = new Set(), docs = snap.docs.map(d => d.data()).filter(c => c && c.id); let changed = false, far = null;
  docs.forEach(c => { if (c.id === LVDOC) { far = c; return; } seen.add(c.id); const m = save.chars[c.id]; if (!m || (c.at || 0) > (m.at || 0)) { save.chars[c.id] = JSON.parse(JSON.stringify(c)); changed = true; } });
  if (far) {
    const L = save.lv = Object.assign({}, save.lv); for (const [k, v] of Object.entries(far.lv || {})) { const q = L[k]; if (!q || (v.xp || 0) > (q.xp || 0) || v.xp === q.xp && (v.at || 0) > (q.at || 0)) { L[k] = JSON.parse(JSON.stringify(v)); changed = true; } }
    save.wins = Math.max(save.wins, far.wins | 0); save.stage = Math.max(cleared(), far.stage | 0); save.duo = (save.duo | far.duo) & 262143; if (mergeStats(far.st)) changed = true; if (mergePts(far.pts)) changed = true; save.zx = Math.max(save.zx | 0, far.zx | 0); { const o = Object.assign({}, save.own); for (const [q, p] of Object.entries(far.own || {})) if (item(q) && !Object.hasOwn(o, q)) { o[q] = Math.max(0, +p || 0); changed = true; } save.own = o; } save.bestRun = Math.max(save.bestRun, far.bestRun | 0); const newer = (far.prefAt || 0) > (save.prefAt || 0); save.fits = newer ? Object.assign({}, save.fits, far.fits) : Object.assign({}, far.fits, save.fits); save.gear = newer ? Object.assign({}, save.gear, far.gear) : Object.assign({}, far.gear, save.gear); if (newer) { save.prefAt = far.prefAt; const tm = Array.isArray(far.team) ? [far.team.slice(0, 2), far.team.slice(2, 4)] : null; if (okTeam(tm)) save.team = tm; changed = true; }
  }
  cloud = target; unsent.clear(); let ok = true; if (!snap.metadata?.fromCache) { const up = Object.values(save.chars).filter(c => { const d = docs.find(q => q.id === c.id); return !d || (d.at || 0) < (c.at || 0); }); ok = (await Promise.all([...up.map(pushChar), Object.keys(save.lv || {}).length || save.prefAt || far ? pushLv() : true])).every(Boolean); }
  store(); if (changed) { if (sheetName === 'chars') openChars(); if (S.phase === 'home') syncTeams(); else if (S.phase === 'aim') dress(); } return ok;
}
async function connect() {
  if (!self.claude?.use) return;
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return;
    await mergeFrom(await db.collection('data/users/' + id).get(), { doc: k => db.doc('data/users/' + id + '/' + k) });
  } catch (e) { console.warn('cloud save unavailable', e); }
}
/* ---------- Google account on the website: progress is saved online under the player's own sign-in ---------- */
const acct = { user: null, state: 'off', msg: '' };
const inApp = () => /FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\/|; wv\)/i.test(navigator.userAgent);
const saveErr = e => /permission|unauthenticated/i.test(e && e.code) ? 'Online saving is not switched on yet. Your progress is safe on this device.' : 'Could not reach the online save. Your progress is safe on this device and will be sent next time.';
const signErr = e => { const c = String(e && e.code); return /popup-closed|cancelled-popup|user-cancelled/.test(c) ? '' : /popup-blocked/.test(c) ? 'Your browser blocked the Google window. Allow pop-ups for this page and try again.' : /unauthorized-domain/.test(c) ? 'This web address is not on the approved list for Google sign-in yet.' : /operation-not-allowed|configuration-not-found/.test(c) ? 'Google sign-in is not switched on yet.' : /network/.test(c) ? 'No connection. Check your internet and try again.' : 'Google sign-in did not work. Try again.'; };
function acctState(st, msg = '') { acct.state = st; acct.msg = msg; homeBtns(); if (!acct.user && !$('login').hidden) { $('lgMsg').textContent = msg; $('login').classList.remove('wait'); lgBusy(false); } if (sheetName === 'acct') openAcct(); }
const wipe = () => Object.assign(save, { chars: {}, lv: {}, pts: {}, pasked: false, fits: {}, wins: 0, bestRun: 0, stage: 0, duo: 0, st: {}, pend: null, zx: 0, own: {}, gear: {}, prefAt: 0, owner: '', line: '', asked: false, team: [['p-steve', 'p-chloe'], ['p-skeeter', 'p-kimmy']] });
async function onAccount(u) {
  const had = acct.user; acct.user = u; if (!u) { cloud = null; acctState('off', acct.msg); if (had && gate.booted) { if (sheetName === 'acct') closeSheet(); showLogin(); } return; }
  gate.name && (u.name = u.name || gate.name); enter();
  cloud = null; if (save.owner && save.owner !== u.uid) wipe(); save.owner = u.uid; store(); acctState('busy');       // someone else's progress on a shared phone never mixes into this account
  try { const c = Cloud.saves(u.uid), ok = await mergeFrom(await c.get(), c); if (acct.user !== u) return; await claimSync(true); if (acct.user !== u) return; fixTeam(); if (ok) acctState('on'); else if (acct.state === 'busy') acctState('err', saveErr()); if (sheetName === 'welcome' && (myClaim() || ownChars().length || Object.keys(save.lv || {}).length)) { met(); closeSheet(); lateJoin(); } maybeClaim(); }
  catch (e) { console.warn('online save', e); if (acct.user === u) acctState('err', saveErr(e)); }
}
function googleIn() { if (!self.Cloud) return; if (inApp()) return acctState('off', 'Google sign-in does not work inside this app. Open the page in Chrome, then sign in.'); acct.msg = ''; Cloud.signIn().catch(e => acctState('off', signErr(e))); }
async function googleOut() {   // works for either kind of account                                  // send everything up first, so nothing is lost when this device forgets it
  const mineAll = Object.values(save.chars); acctState('busy'); const ok = cloud && (await Promise.all([...mineAll.map(pushChar), pushLv()])).every(Boolean); if (!ok) return acctState('err', 'Your latest progress could not be saved online, so you are still signed in. Check your connection and try again.');
  try { await Cloud.signOut(); } catch (e) { return acctState('err', 'Could not sign out. Try again.'); } clearTimeout(prefT); cloud = null; wipe(); store(); if (S.phase === 'home') syncTeams(); acctState('off');
}
/* ---------- the login screen: first thing on the website, then the main menu ---------- */
const gate = { booted: false, guest: false, name: '' };
const lgBusy = b => $('lgForm').querySelectorAll('button,input').forEach(e => e.disabled = b);
function lgMode(fresh) { $('login').classList.toggle('new', fresh); $('lgT').textContent = fresh ? 'New player' : 'Player login'; $('lgS').textContent = fresh ? 'Create your account' : 'Sign in to play'; $('lgGoT').textContent = fresh ? 'Create account' : 'Sign in'; $('lgNew').textContent = fresh ? 'Back to sign in' : 'Create account'; $('lgPass').autocomplete = fresh ? 'new-password' : 'current-password'; $('lgPass').placeholder = fresh ? 'At least 6 characters' : 'Password'; $('lgMsg').textContent = ''; }
function showLogin(msg = '') { gate.guest = false; lgMode(false); $('lgPass').value = ''; $('lgMsg').textContent = msg; $('login').classList.remove('wait'); lgBusy(false); $('login').hidden = false; $('login').scrollTop = 0; }
function enter() {                                            // signed in, or playing as a guest: on to the main menu once it has loaded
  if ($('login').hidden || !(acct.user || gate.guest)) return; if (!gate.booted) { $('login').classList.add('wait'); return; } $('login').hidden = true; $('lgPass').value = ''; if (document.activeElement) document.activeElement.blur();
}
const mailErr = e => { const c = String(e && e.code); return /invalid-credential|wrong-password|user-not-found|invalid-login/.test(c) ? 'That email and password do not match. If you signed up with Google, use the Gmail button.' : /email-already/.test(c) ? 'That email already has an account. Go back and sign in, or use the Gmail button.' : /weak-password|password-does-not/.test(c) ? 'Pick a longer password, at least 6 characters.' : /invalid-email|missing-email/.test(c) ? 'Check the email address.' : /too-many/.test(c) ? 'Too many tries. Wait a few minutes, or reset your password.' : /operation-not-allowed|configuration-not-found/.test(c) ? 'Email sign-in is not switched on yet. Use Gmail login or play without an account.' : /user-disabled/.test(c) ? 'This account has been turned off.' : /network/.test(c) ? 'No connection. Check your internet and try again.' : 'That did not work. Try again.'; };
async function lgSubmit() {
  if (!self.Cloud) return; const fresh = $('login').classList.contains('new'), n = $('lgName').value.trim(), e = $('lgMail').value.trim(), p = $('lgPass').value, no = (t, id) => { $('lgMsg').textContent = t; $(id).focus(); };
  if (fresh && !n) return no('Add a player name.', 'lgName'); if (!/^\S+@\S+\.\S+$/.test(e)) return no('Enter your email address.', 'lgMail'); if (!p) return no('Enter your password.', 'lgPass'); if (fresh && p.length < 6) return no('Your password needs at least 6 characters.', 'lgPass');
  $('lgMsg').textContent = ''; lgBusy(true); gate.name = fresh ? n : ''; try { if (fresh) { await Cloud.emailNew(n, e, p); if (acct.user && !acct.user.name) { acct.user.name = n; homeBtns(); } } else await Cloud.emailIn(e, p); } catch (x) { lgBusy(false); $('lgMsg').textContent = mailErr(x); }
}
async function lgReset() {
  if (!self.Cloud) return; const e = $('lgMail').value.trim(); if (!/^\S+@\S+\.\S+$/.test(e)) { $('lgMsg').textContent = 'Type your email above, then tap Forgot password again.'; return $('lgMail').focus(); }
  lgBusy(true); let t = 'If that email has an account, a reset link is on its way. Check spam too.'; try { await Cloud.reset(e); } catch (x) { if (!/user-not-found/.test(String(x && x.code))) t = mailErr(x); } lgBusy(false); $('lgMsg').textContent = t;
}
$('lgForm').onsubmit = e => { e.preventDefault(); wake(); lgSubmit(); }; $('lgNew').onclick = () => lgMode(!$('login').classList.contains('new')); $('lgLost').onclick = lgReset; $('lgG').onclick = () => { wake(); googleIn(); }; $('lgX').onclick = () => { wake(); gate.guest = true; enter(); };
if (save.owner && !$('login').hidden) { $('login').classList.add('wait'); setTimeout(() => { if (!acct.user && !gate.guest) $('login').classList.remove('wait'); }, 9000); }      // signed in last time: skip the form while that is checked
function openAcct() {
  const u = acct.user, L = Object.entries(save.lv || {}).filter(([id]) => starter(id) || save.chars[id] && !save.chars[id].gone).map(([id]) => [plainOf(id).name, levelOf(id).l]).sort((a, b) => b[1] - a[1]).slice(0, 5);
  sheet('acct', head(u ? 'Your account' : 'Save online') + (acct.msg ? `<p class="err" role="alert">${esc(acct.msg)}</p>` : '') + (u ? `<p><b>${esc(u.name || 'Signed in')}</b><br><small>${esc(u.email)}</small></p><p role="status">${acct.state === 'busy' ? 'Saving…' : acct.state === 'on' ? 'Everything is saved online. Sign in on another device to pick up where you left off.' : ''}</p>${clm.on ? myClaim() ? `<p>Your character: <b>${esc(mainOf(myClaim()).name)}</b>, playing as ${esc(whose(myClaim()))}.</p>` : '<div class="list"><button class="primary" id="acPick">Pick your main character</button></div>' : ''}${L.length ? `<div class="opt">Top players${L.map(([n, l]) => `<div class="pl"><b>${esc(n)}</b><span>Level ${l}</span></div>`).join('')}</div>` : ''}<div class="list">${acct.state === 'err' ? '<button class="primary" id="acTry">Try again</button>' : ''}<button id="acOut" ${acct.state === 'busy' ? 'disabled' : ''}>Sign out</button></div><p><small>Signing out saves your progress online, then clears it from this device.</small></p>`
    : `<p>Sign in with Google and your characters, levels, skill points and outfits load on any device. What you have on this device moves into your account.</p><div class="list"><button class="primary" id="acIn">Sign in with Google</button></div><p><small>The owner of this game can see your Google name and email address. You can also keep playing without signing in, and progress stays on this device.</small></p>`));
  if ($('acIn')) $('acIn').onclick = googleIn; if ($('acPick')) $('acPick').onclick = () => openClaim(''); if ($('acTry')) $('acTry').onclick = () => onAccount(acct.user); if ($('acOut')) $('acOut').onclick = googleOut;
}
const bindCloud = () => Cloud.onUser(onAccount); if (self.Cloud) setTimeout(bindCloud); else addEventListener('nv-cloud', bindCloud, { once: true });
addEventListener('online', () => { if (acct.user && acct.state === 'err') onAccount(acct.user); });
/* ---------- main characters: each belongs to the first account that picks it ----------
   claims/<character> says whose it is and can only be written once. players/<account> is that person's public page: name, level, rank and stats, never their email.
   Until the database allows these two, nothing is locked and the game plays as before. */
const MAIN = ['p-cricky', 'p-dusty', 'p-hoshi', 'p-nahzty', 'p-cizzor', 'p-mei', 'p-blade'], CLKEY = KEY + '.claims', clm = { on: false, by: {}, players: {}, at: 0, wait: null };
const cleanClaims = d => { const by = {}, players = {}; MAIN.forEach(id => { const c = d && d.by && d.by[id]; if (c && typeof c.uid === 'string' && c.uid) by[id] = { uid: c.uid.slice(0, 128), name: Lobby.clean(c.name, 16, 'Player') }; }); for (const c of Object.values(by)) { const p = d.players && d.players[c.uid]; if (p) players[c.uid] = { name: Lobby.clean(p.name, 16, c.name), lv: whole(p.lv, 1, 999), look: p.look, st: p.st, at: whole(p.at, 0, 1e14) }; } return { by, players }; };
function claimCache() { try { const d = JSON.parse(localStorage.getItem(CLKEY)); if (d) Object.assign(clm, cleanClaims(d), { on: true }); } catch (e) {} }
const mainOf = id => Character.PRESETS.find(p => p.id === id), holder = id => clm.on && clm.by[id] || null, myUid = () => acct.user ? acct.user.uid : save.owner || '', myClaim = () => { const u = myUid(); return u && clm.on && MAIN.find(id => clm.by[id] && clm.by[id].uid === u) || ''; };
const locked = id => clm.on && MAIN.includes(id) && myClaim() !== id, whose = id => { const h = holder(id); return h ? (clm.players[h.uid] || h).name : ''; };
async function claimSync(force) {                            // who has which character, and their stats
  if (!self.Cloud || !Cloud.claims || !force && Date.now() - clm.at < 20000) return clm.on; if (clm.wait) return clm.wait;
  return clm.wait = (async () => { try { const d = cleanClaims(await Cloud.claims()); Object.assign(clm, d, { on: true, at: Date.now() }); try { localStorage.setItem(CLKEY, JSON.stringify(d)); } catch (e) {} fixTeam(); claimShow(); } catch (e) { if (/permission/i.test(e && e.code)) { clm.on = false; clm.by = {}; clm.players = {}; clm.at = Date.now(); try { localStorage.removeItem(CLKEY); } catch (x) {} } else console.warn('claims', e); } clm.wait = null; return clm.on; })();
}
function claimShow() { if (sheetName === 'claim') keepScroll(() => openClaim()); else if (sheetName === 'chars') keepScroll(openChars); else if (sheetName === 'prof') openProfile(prof.id); homeBtns(); }
function fixTeam() {                                         // your own seats only hold characters you may use
  let ch = false; [0, 1].forEach(i => { if (!locked(save.team[0][i])) return; const used = save.team.flat(), c = [i ? '' : myClaim(), ...ownChars().map(q => q.id), ...Character.PRESETS.map(p => p.id).filter(id => !MAIN.includes(id))].find(id => id && !used.includes(id)); if (c) { save.team[0][i] = c; ch = true; } });
  if (ch) { store(); if (S.phase === 'home') syncTeams(); } return ch;
}
const publicMe = () => { const id = myClaim(), u = acct.user; if (!id || !u) return; const p = playerDoc(id); Cloud.player(u.uid, p).then(() => { clm.players[u.uid] = p; }, e => console.warn('public page', e)); };
const playerDoc = (id, name) => JSON.parse(JSON.stringify({ name: name || whose(id) || 'Player', char: id, lv: levelOf(id).l, look: Object.assign(cleanChar(charOf(id)), { face: null }), st: statsOf(id), at: Date.now() }));
function seePlayer(id, back) { const h = holder(id); if (!h) return; const p = clm.players[h.uid], c = p && p.look ? cleanChar(p.look) : cleanChar(mainOf(id)); peek({ chars: [c], card: cleanCard({ lv: p ? p.lv : 1, st: p && p.st, rk: p && p.st && p.st.rk }), title: `${mainOf(id).name}, played by ${whose(id)}` }, back); }
const mains = (tap = '') => `<div class="mns">${MAIN.map(id => { const c = mainOf(id), h = holder(id), me = myClaim() === id, p = h && clm.players[h.uid], r = p ? cleanStats(p.st).rk : null; return `<button data-main="${id}" class="${me ? 'me' : h ? 'tk' : ''}${tap === id ? ' sel' : ''}" aria-label="${esc(c.name)}, ${me ? 'yours' : h ? 'taken by ' + esc(whose(id)) : 'free'}"><img alt="" src="${Art.icon(c)}">${h && !me ? LOCK : ''}<b>${esc(c.name)}</b><small>${me ? 'Yours' : h ? esc(whose(id)) : 'Free'}</small>${r ? `<em>${badge(r.t)}${rankName(r)}</em>` : ''}</button>`; }).join('')}</div>`;
const claimUI = { sel: '', sure: false, msg: '', busy: false, name: null };
function openClaim(sel) {
  const u = acct.user, U = claimUI; if (sel !== undefined) { U.sel = sel; U.sure = false; U.msg = ''; } if (U.sel && holder(U.sel)) { U.sel = ''; U.sure = false; } if (!U.sel) U.sel = MAIN.find(id => !holder(id)) || ''; const c = U.sel && Object.assign({}, Character.DEFAULT, mainOf(U.sel)), nm = U.name === null ? (u && u.name || '').split(' ')[0].slice(0, 16) : U.name;
  sheet('claim', `<header><h2>Pick your character</h2><button id="cLater">Not now</button></header><p>Whoever you pick is yours alone. It is tied to your account, and nobody else can play as it. Next, you choose where its 9 points go.</p>${mains(U.sel)}${U.msg ? `<p class="err" role="alert">${esc(U.msg)}</p>` : ''}${c ? `${stageHTML(c)}${u ? `<label class="opt" for="cName">Your player name, shown to everyone<input type="text" id="cName" maxlength="16" autocomplete="off" value="${esc(nm)}"></label><div class="list"><button id="cGo" class="${U.sure ? 'gr' : 'primary'}" ${U.busy ? 'disabled' : ''}>${U.busy ? 'Saving…' : U.sure ? `Yes, ${esc(c.name)} is mine for good` : `Pick ${esc(c.name)}`}</button></div><p><small>You get one main character and cannot swap it later. Your player name, level, rank and stats can be seen by everyone. Your email is never shown.</small></p>` : '<div class="list"><button id="cIn" class="primary">Sign in to pick a character</button></div>'}` : '<p>All seven main characters are taken. You can still make your own player or use one of the others.</p>'}<div class="list"><button id="cMake">Create my own player</button><button id="cPick">Use another character</button></div>`);
  $('sheetIn').querySelector('.mns').onclick = e => { const b = e.target.closest('button'); if (!b) return; SND.tap(); const id = b.dataset.main; if ($('cName')) U.name = $('cName').value; if (holder(id)) return seePlayer(id, () => openClaim()); keepScroll(() => openClaim(id)); };
  const later = f => () => { save.asked = true; met(); wake(); f(); }; $('cLater').onclick = later(() => { closeSheet(); lateJoin(); }); $('cMake').onclick = later(firstEdit); $('cPick').onclick = later(() => { slot = [0, 0]; if (!lateJoin()) openChars(); }); if ($('cIn')) $('cIn').onclick = () => { closeSheet(); showLogin(); };
  if ($('cGo')) $('cGo').onclick = async () => {
    wake(); U.name = $('cName').value; const n = Lobby.clean(U.name, 16, ''); if (!n) { U.msg = U.name.trim() ? 'Please choose a different name.' : 'Add your player name first.'; U.sure = false; return keepScroll(() => openClaim()); } U.msg = ''; if (!U.sure) { U.sure = true; return keepScroll(() => openClaim()); }
    const id = U.sel; U.busy = true; keepScroll(() => openClaim()); try { await Cloud.claim(u.uid, id, n, playerDoc(id, n)); clm.by[id] = { uid: u.uid, name: n }; U.busy = false; save.asked = true; slot = [0, 0]; seatChar(id); met(); pushLv(); claimSync(true); SND.power(); buzz([20, 40, 40]); homeBtns(); call(`${mainOf(id).name} is yours!`, '', 1800); save.pasked = true; store(); openPts(id, () => { if (!lateJoin()) openProfile(id); }); }
    catch (e) { console.warn('claim', e); U.busy = U.sure = false; await claimSync(true); const h = holder(id); U.msg = myClaim() ? '' : h ? `${mainOf(id).name} was just picked by ${whose(id)}. Choose someone else.` : /permission/i.test(e && e.code) ? 'Picking characters is not switched on yet. Try again later.' : 'That did not save. Check your connection and try again.'; if (myClaim()) return openProfile(myClaim()); openClaim(); }
  };
}
function maybeClaim() { if (gate.booted && acct.user && clm.on && !myClaim() && !save.asked && S.phase === 'home' && ['', 'welcome'].includes(sheetName) && !/join=/.test(location.hash)) openClaim(''); else if (gate.booted && acct.user && myClaim() && !ptsOf(myClaim()) && !save.pasked && S.phase === 'home' && sheetName === '' && !/join=/.test(location.hash)) { save.pasked = true; store(); openPts(myClaim(), closeSheet); } }
/* Online: a main character only gets into a room with the account it belongs to. */
const notYours = (c, uid) => { const p = clm.on && Character.PRESETS.find(q => MAIN.includes(q.id) && q.name.toUpperCase() === String(c.name).toUpperCase()); return p && !(clm.by[p.id] && clm.by[p.id].uid === uid) ? p.name : ''; }, checked = new WeakSet();
const freeFaces = () => FACES.filter(v => !MAIN.some(id => mainOf(id).art === v && locked(id)));
setInterval(() => { if (!document.hidden && ['prof', 'chars', 'claim'].includes(sheetName)) claimSync(); }, 30000);

/* ---------- points: whoever plays a main character decides where its 9 points go ----------
   Kept apart from the character itself, so new art or looks never undo the choice. The specialty shot stays the character's own. */
const okPts = v => !!v && SK.every(k => Number.isInteger(v[k]) && v[k] >= 1 && v[k] <= TOP) && v.touch + v.aim + v.luck === 9, ptsOf = id => MAIN.includes(id) && okPts((save.pts || {})[id]) ? save.pts[id] : null;
const setPts = (id, d) => { const v = { touch: d.touch, aim: d.aim, luck: d.luck, at: Date.now() }; if (!MAIN.includes(id) || !okPts(v)) return; save.pts = Object.assign({}, save.pts, { [id]: v }); store(); };
const mergePts = far => { let ch = false; const o = Object.assign({}, save.pts); for (const id of MAIN) { const v = far && far[id]; if (okPts(v) && (!okPts(o[id]) || (+v.at || 0) > (+o[id].at || 0))) { o[id] = { touch: v.touch, aim: v.aim, luck: v.luck, at: whole(v.at, 0, 1e14) }; ch = true; } } save.pts = o; return ch; };
function openPts(id, done) {
  const p = mainOf(id); if (!p) return done(); const was = ptsOf(id), D = Object.assign({}, Character.DEFAULT, p), d = was ? { touch: was.touch, aim: was.aim, luck: was.luck } : { touch: 1, aim: 1, luck: 1 };
  const draw = () => {
    const left = spare(d), up = levelOf(id).up, c = Object.assign(charOf(id), {}); SK.forEach(k => c[k] = Math.min(GTOP, c[k] - plainOf(id)[k] + d[k]));
    sheet('pts', `<header><h2>${esc(p.name)}’s points</h2><button id="ptX">${was ? 'Cancel' : 'Not now'}</button></header>${stageHTML(c)}<p>${was ? 'Move the points around however you like.' : `Every main character has 9 points. One is already in each skill, and the other 6 are yours to place.`}</p>
    <div class="sk"><div class="pt" role="status"><span>${left ? 'Points to place' : 'All 9 points placed'}</span><b>${left}</b></div>${STATS.map(([n, l, t]) => `<div class="rw"><span>${l}<small>${t}</small></span><button data-n="${n}" data-v="-1" aria-label="Less ${l}" ${d[n] <= 1 ? 'disabled' : ''}>−</button><i aria-label="${l} ${d[n]} of 10">${TEN.map(k => `<u class="${k <= d[n] ? 'on' : k <= d[n] + up[n] ? 'on up' : ''}"></u>`).join('')}</i><button data-n="${n}" data-v="1" aria-label="More ${l}" ${d[n] >= TOP || left < 1 ? 'disabled' : ''}>+</button></div>`).join('')}</div>
    <div class="list"><button id="ptS" class="primary" ${left ? 'disabled' : ''}>${left ? `Place ${left} more point${left > 1 ? 's' : ''}` : 'Save points'}</button><button id="ptU">Use ${esc(p.name)}’s usual points: ${STATS.map(([k, l]) => `${l} ${D[k]}`).join(', ')}</button></div><p><small>${D.special ? `${esc(p.name)}’s specialty stays the same: ${esc(Character.OPTIONS.special[D.special])}. ` : ''}Points you earn by leveling up are extra. You can change this any time on the Characters screen.</small></p>`);
    $('sheetIn').querySelector('.sk').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; d[b.dataset.n] += +b.dataset.v; SND.tap(); buzz(10); const n = b.dataset.n, v = b.dataset.v; keepScroll(draw); const f = document.querySelector(`.sk [data-n="${n}"][data-v="${v}"]`); if (f && !f.disabled) f.focus({ preventScroll: true }); };
    $('ptU').onclick = () => { SK.forEach(k => d[k] = D[k]); SND.tap(); keepScroll(draw); }; $('ptX').onclick = () => { SND.tap(); done(); }; $('ptS').onclick = () => { setPts(id, d); syncTeams(); touchPref(); SND.power(); buzz([20, 40, 40]); done(); };
  }; draw();
}
const ptsBtn = id => slot[0] || !MAIN.includes(id) || locked(id) ? '' : `<button id="toPts" class="${ptsOf(id) ? 'zs' : 'primary'}">${ptsOf(id) ? 'Move' : 'Place'} ${esc(mainOf(id).name)}’s 9 points</button>`;
const starter = id => Character.PRESETS.some(p => p.id === id);
const artAt = id => (Character.PRESETS.find(p => p.id === id) || {}).artAt || 0;      // when a player's drawings arrived: copies saved before that give way to the new art
const mine = id => save.chars[id] && !save.chars[id].gone && (save.chars[id].at || 0) >= artAt(id) ? save.chars[id] : null;
const near = (h, L) => { const v = x => [1, 3, 5].map(k => parseInt(x.slice(k, k + 2), 16)), a = v(h); let b = 1, m = 1e9; L.forEach((c, i) => { if (!c) return; const e = v(c).reduce((t, q, k) => t + (q - a[k]) ** 2, 0); if (e < m) { m = e; b = i; } }); return b; };
function drawnOf(c) {                                         // characters made in the old 3D style get the closest drawn face; photo faces stay as they are
  if (c.art || c.face) return c; const p = Character.PRESETS.find(q => q.id === c.id); if (p) return Object.assign({}, c, { art: p.art, jersey: 1 });
  const art = c.sex ? c.hair === 9 ? 3 : c.hair === 6 ? 14 : 9 : c.hat === 6 || c.hat === 1 ? 7 : c.hat === 2 ? c.beard ? 6 : 5 : c.hat ? 16 : c.hair === 6 ? 15 : c.beard === 2 ? 6 : c.glasses ? 18 : c.hair === 8 || c.hair === 11 ? 8 : 2;
  return Object.assign({}, c, { art, jersey: 1, tone: c.skin ? near(c.skin, Art.SKIN) : 0, hcol: c.hairColor ? near(c.hairColor, Art.HAIR) : 0 });
}
const ownName = (c, p) => !c.jersey && p.art < 10 && c.art === p.art && String(c.name).toUpperCase() !== p.name.toUpperCase() ? Object.assign({}, c, { jersey: 1, shirt: p.shirt, trim: p.trim, pants: p.pants, shoes: p.shoes }) : c;   // the drawn jerseys have the starter's name on the back
const roster = () => [...Character.PRESETS.map(p => mine(p.id) ? Object.assign({ special: p.special }, mine(p.id).pattern === undefined ? { bag: p.bag, bag2: p.bag2, pattern: p.pattern } : {}, ownName(mine(p.id), p)) : p), ...Object.values(save.chars).filter(c => !c.gone && !starter(c.id))].map(drawnOf);   // your edits replace the starter
const guests = {};                                            // the characters of the people in an online match
const plainOf = id => guests[id] ? Object.assign({}, Character.DEFAULT, guests[id]) : Object.assign({}, Character.DEFAULT, roster().find(c => c.id === id) || Character.PRESETS[0], (p => p ? { touch: p.touch, aim: p.aim, luck: p.luck } : null)(ptsOf(id)));
/* Levels: every character you play earns XP in matches. Each level gives one skill point for Touch, Aim or Luck, up to 10 in each. */
/* ---------- the shop ----------
   Every piece: name, tier, price, then points added to Touch, Aim and Luck; headphones end with how much of a taunt they block (percent). */
const SHOP = { h: [["Classic NV Cap","C",450,0,0,1],["Backward Star Cap","R",1400,1,0,1],["Tournament Visor","R",1600,0,1,1],["Ribbed Beanie","C",500,1,0,0],["Striped Headband","C",500,0,1,0],["Chief's Bandana","R",1500,1,0,1],["Golden Crown Cap","E",5200,0,1,2],["Fluffy Winter Beanie","C",600,0,0,1],["Retro Sun Visor","R",1700,0,1,1],["Bucket Hat","C",550,0,0,1],["Lucky Band-Aid Cap","E",4800,0,0,3],["Camo Sports Cap","R",1500,0,1,1],["Cheer Bow Band","R",1800,0,0,2],["Flat Brim Snapback","E",5000,2,0,1],["Double Bun Scrunchies","C",550,0,0,1],["Straw Sun Hat","C",500,0,1,0],["Champion Beret","E",5600,1,1,1],["Ninja Sweatband","R",2000,0,2,0],["Neon Visor Cap","R",1900,1,1,0],["Earflap Trapper Hat","C",650,1,0,0],["Cornhole Crown","L",16000,1,1,3],["Beanbag Cap","E",5400,1,0,2],["Retro Trucker Hat","R",1450,1,0,1],["Victory Bandana","E",5800,0,2,1]],
  e: [["Classic Round Specs","C",500,0,1,0],["Sporty Wrap Shades","R",1700,1,1,0],["Retro Star Sunglasses","R",1800,0,0,2],["Cyber Visor Glasses","E",5600,0,3,0],["Vintage Aviators","R",1600,0,1,1],["Square Gaming Specs","C",550,0,1,0],["Pink Tinted Visor","R",1550,0,1,1],["Gold Champion Shades","L",13500,0,3,1],["Pixel Thug Glasses","E",6000,0,1,2],["Half-Rim Runners","C",650,1,0,0],["Blue Tinted Goggles","R",1650,0,2,0],["Heart-Shaped Shades","R",1500,0,0,2],["Steampunk Goggles","E",5200,1,2,0],["Cat-Eye Sunglasses","C",600,0,0,1],["Clear Blue Blockers","C",500,0,1,0],["Futuristic LED Shades","E",5800,1,2,0],["Tortoiseshell Specs","C",450,0,1,0],["Mirrored Speed Glasses","E",5400,2,1,0],["Tinted Oval Shades","C",550,0,0,1],["Crimson Racer Goggles","R",1900,1,1,0],["Dual-Color Frames","R",1450,0,1,1],["Polarized Fishing Shades","R",2000,0,2,0],["Tiny Wire Frames","C",400,0,1,0],["Glitch Neon Visor","L",15000,1,4,0]],
  t: [["Classic Team Jersey","C",600,1,0,0],["Championship Varsity","E",6200,1,1,1],["Flannel & Overalls","C",650,0,0,1],["Golden Team Jersey","E",6000,2,1,0],["Cheerleader Uniform","R",1900,0,0,2],["Retro Tracksuit","R",2100,2,0,0],["Hawaiian Champion","R",1800,0,1,1],["Preppy Sweater Vest","C",700,0,1,0],["Pro Referee Stripe","R",2000,0,2,0],["Windbreaker Jacket","R",1850,1,0,1],["Athletic Hoodie","C",750,1,0,0],["Winter Parka","C",700,1,0,0],["Gold Medal Track Jacket","E",6400,3,0,0],["Retro Baseball Jersey","R",1900,1,1,0],["Summer Tank & Shorts","C",600,0,0,1],["Neon Cyber Jersey","L",16500,3,1,1],["Lucky Denim Vest","E",5600,0,0,3],["Tournament Polo","C",650,0,1,0],["All-Star Jacket","E",6600,1,0,2],["Classic Track Top","R",1750,1,1,0],["Tactical Sports Vest","R",2100,1,1,0],["Stars & Stripes Jersey","E",6000,1,1,1],["Gridiron Warm-up","R",2200,2,0,0],["Bag-Thrower Poncho","L",14500,2,1,2]],
  a: [["Pro Gaming Headset","R",2200,0,1,0,50],["Audio Studio Cans","R",2000,0,0,0,60],["DJ Neon Headphones","E",5800,0,0,1,75],["Streamer Cat Ears","R",2300,0,0,1,50],["Retro Foam Earphones","C",600,0,0,0,25],["Wireless Sports Buds","C",700,0,0,0,30],["Gold Champion Cans","L",18000,1,1,1,100],["Cyberpunk Neon Headset","E",6400,0,1,1,70],["Tactical Comm Headset","E",6800,1,1,0,75],["Fluffy Winter Earphones","C",750,0,0,0,35],["Compact Ear-Clip Buds","C",650,0,0,0,25],["Crimson Bass Boosters","R",2100,1,0,0,50],["Bunny Ear Headset","R",2250,0,0,1,50],["Carbon Fiber Headset","E",6200,1,0,0,80],["Graffiti Urban Cans","R",1950,0,0,0,60],["LED EQ Headphones","E",6000,1,0,0,75],["Wood-Grain Studio","R",2050,0,1,0,50],["Youth Sports Ear-Buds","C",600,0,0,0,25],["Star Captain Headset","E",7000,1,1,0,80],["Transparent Retro","C",800,0,0,0,40],["Alien Cyber Ear-Gears","L",15500,0,1,1,100],["Noise-Canceling Pro","L",13000,0,0,0,100],["Devil Horn Headset","E",6600,0,0,2,70],["Classic Referee Headset","R",2150,0,1,0,50]],
  s: [["Classic High-Tops","C",650,1,0,0],["Golden Champion Kicks","L",15000,3,1,0],["Pro Court Runners","R",1800,1,1,0],["Retro Skate Shoes","C",600,0,0,1],["Red Plaid Boots","C",700,1,0,0],["Neon Speed Trainers","R",2000,2,0,0],["Cheerleader Kicks","C",600,0,0,1],["Preppy Loafers","C",550,0,1,0],["All-Weather Cleats","R",1900,2,0,0],["Cyberpunk High-Tops","E",6200,2,1,0],["Urban Street Kicks","R",1700,1,0,1],["Comfy Slide Sandals","C",400,0,0,1],["Canvas Low-Tops","C",450,0,1,0],["Heavy Work Boots","R",1750,1,1,0],["Glitch Neon Runners","E",6000,1,2,0],["Vintage Retro Sneakers","C",600,0,1,0],["Star Thrower Kicks","E",5800,1,0,2],["Hiking Trail Shoes","R",1650,1,1,0],["Carbon Sprint Shoes","E",6400,3,0,0],["Summer Slip-Ons","C",450,0,0,1],["Referee Turf Shoes","R",1850,0,2,0],["Graffiti High-Tops","E",5600,1,1,1],["Lightweight Knit Shoes","R",1950,1,1,0],["Golden Wings High-Tops","L",17500,2,2,1]] };
/* ---------- bags: 10 to buy and 10 to earn by rank ----------
   Each has a picture side (sticky, so it faces up on a slide), a solid color back (slick), and makes the bar slower on some shots, in percent:
   slide, push, airmail, roll bag, cut shot. Ranked bags open for good once any of your characters reaches the rank (tier, then LP inside Master). */
const BAGS = [
  ['Classic No Visual', 'C', 0, '#225195', '#7d8087', [3, 3, 3, 3, 3]], ['Cyber Neon', 'R', 1500, '#ea4593', '#283d6b', [4, 0, 0, 0, 12]], ['Gold Champion', 'E', 4800, '#e3ae3b', '#464759', [0, 10, 10, 0, 0]], ['Inferno Ember', 'R', 1600, '#d7452d', '#983d2d', [4, 12, 0, 0, 0]], ['Retro Arcade', 'R', 1500, '#693d8e', '#5d4994', [4, 0, 0, 12, 0]],
  ['Stealth Camo', 'R', 1700, '#656446', '#46555d', [4, 0, 12, 0, 0]], ['Cosmic Galaxy', 'E', 5000, '#352b5f', '#473b7e', [0, 0, 10, 10, 0]], ['Urban Graffiti', 'E', 5200, '#3a3a3a', '#8a847a', [0, 0, 0, 10, 10]], ['Lucky Clover', 'C', 800, '#24804b', '#438d47', [10, 0, 0, 5, 0]], ['Shark Bite', 'E', 5400, '#268daa', '#569eae', [10, 10, 0, 0, 0]],
  ['Bronze Rookie', 'K', 0, '#ae6e4f', '#8c5d48', [5, 14, 5, 5, 5], 2, 0], ['Silver Veteran', 'K', 0, '#a1a9b2', '#6c7d90', [6, 6, 15, 6, 6], 3, 0], ['Gold Elite', 'K', 0, '#e1bc66', '#926e46', [7, 7, 7, 16, 7], 4, 0], ['Platinum Pro', 'K', 0, '#b2c0ca', '#7195aa', [8, 8, 8, 8, 17], 5, 0], ['Diamond Master', 'K', 0, '#a5d3e5', '#a7cde1', [18, 9, 18, 9, 9], 6, 0],
  ['Prestige Champion', 'K', 0, '#ad262c', '#ab512d', [10, 19, 19, 10, 10], 7, 0], ['Mythic Legend', 'K', 0, '#583b84', '#82619d', [11, 11, 11, 20, 20], 7, 100], ['Grandmaster', 'K', 0, '#61222a', '#754835', [21, 21, 13, 13, 13], 7, 250], ['Immortal', 'K', 0, '#29859f', '#7aacad', [15, 15, 22, 22, 22], 7, 450], ['Cornhole King', 'K', 0, '#54306d', '#84586d', [24, 24, 24, 24, 24], 7, 700]];
const BSTAT = ['Slide', 'Push', 'Airmail', 'Roll bag', 'Cut shot'];
const bagOf = c => c && c.gb ? BAGS[c.gb - 1] : null;
const bagNeed = b => TIERS[b[6]] + (b[7] ? `, ${b[7]} LP` : ''), bagMet = (b, r) => r.t > b[6] || r.t === b[6] && r.lp >= b[7] || b[6] < 7 && r.pk >= b[6] || b[6] === 7 && !b[7] && r.pk > 6;
function syncBags() {                                         // hand over every ranked bag a character has earned; it stays yours
  const got = []; let o = null; for (const id of Object.keys(save.st || {})) { const r = rankOf(id); BAGS.forEach((b, i) => { const q = 'b' + (i + 1); if (b[6] && !Object.hasOwn(o || save.own || {}, q) && bagMet(b, r)) { o = Object.assign({}, o || save.own, { [q]: 0 }); got.push(b[0]); } }); }
  if (o) { save.own = o; store(); } return got;
}
/* How much slower the bar runs for this shot with this bag. A slide counts as a push while a bag is on the board to push. */
const bagUp = c => { const b = bagOf(c); if (!b || S.armed) return 0; const u = b[5], k = S.type; return (k === 'slide' ? pushy() ? Math.max(u[0], u[1]) : u[0] : k === 'airmail' ? u[2] : k === 'roll' ? u[3] : k === 'cut' ? u[4] : 0) / 100; };
const bagPush = c => { const b = bagOf(c); return b ? b[5][1] / 100 : 0; };
const bagView = t => { stageOff(); const b = BAGS[t.n - 1], at = `background-position:${(t.n - 1) % 6 * 20}% ${((t.n - 1) / 6 | 0) * 100 / 3}%`; return `<div class="bgv"><figure><i style="background-image:url(people/shop_b.webp);${at}"></i><figcaption>Sticky side</figcaption></figure><figure><i style="background-image:url(people/shop_bk.webp);${at}"></i><figcaption>Slick side</figcaption></figure><div class="bst">${BSTAT.map((l, i) => `<div aria-label="${l}, bar ${b[5][i]} percent slower"><span>${l}</span><i><u style="width:${b[5][i] / 24 * 100}%"></u></i><b>${b[5][i]}%</b></div>`).join('')}</div></div>`; };
SHOP.b = BAGS.map(b => [b[0], b[1], b[2], 0, 0, 0]);
const CATS = { h: ['Hats', 'gh'], e: ['Glasses', 'ge'], t: ['Tops', 'gt'], a: ['Headphones', 'ga'], s: ['Shoes', 'gs'], b: ['Bags', 'gb'] }, TIER = { C: 'Common', R: 'Rare', E: 'Epic', L: 'Legendary', K: 'Ranked bag' }, GTOP = 15;
const item = q => { const r = q && SHOP[q[0]] && SHOP[q[0]][+q.slice(1) - 1]; return r && { id: q, k: q[0], n: +q.slice(1), name: r[0], tier: r[1], price: r[2], touch: r[3], aim: r[4], luck: r[5], calm: r[6] || 0 }; };
const spent = () => Object.entries(save.own || {}).reduce((n, [q, p]) => n + (item(q) ? Math.max(0, +p || 0) : 0), 0), zello = () => Math.max(0, (save.zx | 0) - spent()), zf = n => Math.round(n).toLocaleString('en-US');
const owns = q => q === 'b1' || !!(save.own && Object.hasOwn(save.own, q)), gearOf = id => { const g = (save.gear || {})[id] || {}, o = {}; for (const k in CATS) if (g[k] && owns(k + g[k]) && item(k + g[k])) o[k] = +g[k]; return o; };
const calmOf = c => c && c.ga ? SHOP.a[c.ga - 1] ? SHOP.a[c.ga - 1][6] / 100 : 0 : 0;
const COIN = '<svg class="zc" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.500" fill="#ffc93d" stroke="#8a5a0c" stroke-width="1.800"/><path d="M8 7.500h8l-8 9h8" fill="none" stroke="#8a5a0c" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SK = ['touch', 'aim', 'luck'], TOP = 10, XP = { hole: 10, board: 4, done: 30, win: 50 };
const lvOf = id => { const o = (save.lv || {})[id] || {}; return { xp: o.xp || 0, up: Object.assign({ touch: 0, aim: 0, luck: 0 }, o.up) }; };
function levelOf(id) {                                        // level, progress inside it, and what is left to spend
  const o = lvOf(id), b = plainOf(id), max = 1 + SK.reduce((n, k) => n + TOP - b[k], 0); let l = 1, x = o.xp, need = 100; while (l < max && x >= need) { x -= need; l++; need += 50; }
  const up = {}; let left = l - 1; SK.forEach(k => { up[k] = Math.max(0, Math.min(o.up[k], TOP - b[k], left)); left -= up[k]; }); return { l, x, need, up, left, max: l >= max };
}
const setLv = (id, o) => { save.lv = Object.assign({}, save.lv, { [id]: Object.assign({}, o, { at: Date.now() }) }); store(); };
const pushLv = () => { publicMe(); return pushChar({ id: LVDOC, at: Date.now(), lv: save.lv || {}, pts: save.pts || {}, fits: save.fits || {}, team: save.team.flat(), wins: save.wins, bestRun: save.bestRun, prefAt: save.prefAt || 0, stage: cleared(), duo: save.duo | 0, st: save.st || {}, zx: save.zx | 0, own: save.own || {}, gear: save.gear || {} }); };
function gain(id, n) {
  if (!id || M.mode === 'practice') return; const was = levelOf(id).l, o = lvOf(id); o.xp += n; setLv(id, o); M.gain[id] = (M.gain[id] || 0) + n; const now = levelOf(id).l; if (now > was) { M.ups[id] = (M.ups[id] || 0) + now - was; const m = M; setTimeout(() => { if (M === m && S.phase !== 'over') { SND.power(); call('Level ' + now + '!', plainOf(id).name + ' earned a skill point', 1700); } }, 1100); }
}
function myId(t, seat = seatUp()) {                           // which of your saved characters is throwing, if it is one of yours
  if (M.mode !== 'net') return isCpu(t) ? null : M.pl[t].ids[seat]; if (M.own[t][seat] !== Net.me && !M.solo) return null;
  return M.own[t][seat] === M.meIdx ? M.mineIds[M.own[t].slice(0, seat).filter(x => x === M.meIdx).length] || null : null;
}
const lvPanel = id => { const v = levelOf(id), c = charOf(id, {}), any = SK.some(k => v.up[k]);
  return `<div class="lv" data-lv="${esc(id)}"><div class="lh"><b>Level ${v.l}</b><span>${esc(c.name)}</span><em>${v.max ? 'Top level' : `${v.x} / ${v.need} XP`}</em></div><i><u style="width:${v.max ? 100 : v.x / v.need * 100}%"></u></i>${v.left ? `<p>${v.left} skill point${v.left > 1 ? 's' : ''} to spend</p><div class="lb">${STATS.map(([k, l]) => `<button data-up="${k}" ${c[k] >= TOP ? 'disabled' : ''} aria-label="Add a point to ${l}, now ${c[k]} of 10">${l} ${c[k]}<b>+</b></button>`).join('')}</div>` : ''}${any ? '<button class="lr" data-up="reset">Take level points back</button>' : ''}</div>`; };
function spend(id, k) {
  const v = levelOf(id), o = lvOf(id); if (k === 'reset') o.up = { touch: 0, aim: 0, luck: 0 }; else { if (!SK.includes(k) || v.left < 1 || charOf(id, {})[k] >= TOP) return; o.up = v.up; o.up[k]++; SND.power(); buzz(15); } setLv(id, o); pushLv();
  meNew();
  if (sheetName === 'chars') keepScroll(openChars); else if (sheetName === 'lobby') drawLobby(); else document.querySelectorAll('.lv').forEach(e => { if (e.dataset.lv === id) e.outerHTML = lvPanel(id); }); if ($('rsBack')) $('rsBack').hidden = !SK.some(k => levelOf(id).up[k]);
}
function charOf(id, gear) {                                   // the player in whatever they are wearing
  const c = plainOf(id); if (!guests[id]) { c.fit = (save.fits || {})[id] || 0; const up = levelOf(id).up; const g = gear || gearOf(id); for (const k in CATS) c[CATS[k][1]] = g[k] || 0; SK.forEach(k => c[k] = Math.min(GTOP, Math.min(TOP, c[k] + up[k]) + Object.keys(g).reduce((n, q) => n + item(q + g[q])[k], 0))); if (g.t) c.fit = 24 + g.t; } { const b = bagOf(c); if (b) { c.bag0 = c.bag; c.bag = b[3]; } } const f = c.fit && Art.FITS[c.fit - 1]; if (!f) { c.fit = 0; return c; }
  return Art.has(c) ? c : Object.assign(c, { shirt: f.c[0], trim: f.c[1], pants: f.c[2], shoes: f.k, legs: f.l === 'pants' ? 1 : 0 });
}

/* ---------- sound ---------- */
let stg = null;                                               // the player on the selection platform
let AC; const wake = () => { if (!save.sound && !save.music) return; try { AC = AC || new (self.AudioContext || webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); Sound.start(AC, () => save.sound); Music.level(save.music ? save.mvol : 0); if (save.music) Music.start(AC); } catch (e) {} };
function noise(len, freq, vol, q = 1, type = 'lowpass', slide = 1) {
  if (!AC || !save.sound) return; const n = AC.sampleRate * len | 0, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; f.type = type; f.Q.value = q; f.frequency.value = freq; f.frequency.exponentialRampToValueAtTime(freq * slide, AC.currentTime + len); g.gain.value = vol; s.connect(f).connect(g).connect(AC.destination); s.start();
}
function tone(f, len, vol, f2 = f, type = 'sine', at = 0) { if (!AC || !save.sound) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len); }
const SND = {
  boo: () => Sound.play('boo', 0.5, { room: 0.5 }), tap: () => tone(620, 0.05, 0.08, 760, 'triangle'), toss: () => Sound.play('toss', 0.16, { room: 0 }),
  land: (v = 8) => { const k = clamp(v / 9, 0.25, 1.15); Sound.play('board', 0.95 * k, { bright: 0.15 + k * 0.75, rate: 1.03 - k * 0.05 }); },
  knock: (v = 2) => { const k = clamp(v / 4, 0.2, 1); Sound.play('bag', 0.6 * k, { bright: 0.1 + k * 0.4 }); }, ground: (v = 6) => { const k = clamp(v / 8, 0.25, 1); Sound.play('floor', 0.75 * k, { bright: 0.1 + k * 0.4 }); },
  hole: () => Sound.play('drop', 0.85, { bright: 0.4, room: 0.12 }), cheer: () => Sound.play('cheer', 0.5, { room: 0.6 }), fist: () => Sound.play('fist', 0.8, { room: 0.3 }), boom: () => { tone(90, 0.6, 0.9, 28); noise(0.7, 700, 0.8, 1, 'lowpass', 0.2); }, power: () => [440, 660, 990].forEach((f, i) => tone(f, 0.18, 0.08, f, 'triangle', i * 0.06))
};
const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

/* ---------- state ---------- */
const S = { phase: 'home', t: 0, type: 'slide', stick: false, loft: 30, curve: 0, cutA: 45, cutD: 5, ang: 0, aim: [0, 0.17], armed: null, world: Phys.world(), meshes: [], cam: { yaw: 0, pitch: 0, zoom: 1 }, acc: 0, rec: null, last: null, cheer: 0, preview: null };
let M = null, R, W, cam, cam2, actors = [], sheetName = '';
const cur = () => M.pl[M.cur];
/* Teams: in 2v2 seat 0 stands at the first end and seat 1 at the other. Ends swap every round. */
const half = () => 1, end = () => M.fmt > 1 ? (M.round - 1) % 2 : 0;
const seatUp = (e = end()) => M.fmt > 1 ? e : 0;
const captain = t => charOf(M.pl[t].ids[0]);
const far2 = (a, b) => { const p = new T.Color(a), q = new T.Color(b); return Math.hypot(p.r - q.r, p.g - q.g, p.b - q.b); };
const teamKit = t => { const c = captain(t), k = { shirt: c.shirt, trim: c.trim, bag: c.bag0 || c.bag, bag2: c.bag2, pattern: c.pattern, emblem: c.emblem }; if (t === 1) { const o = captain(0); if (far2(k.bag, o.bag) < 0.22) k.bag = far2('#2456b8', o.bag) > 0.3 ? '#2456b8' : '#e9e6df'; if (M.fmt > 1 && far2(k.shirt, o.shirt) < 0.22) { k.shirt = k.bag; k.trim = far2(k.bag, '#e9e6df') < 0.1 ? '#1b1e25' : '#ffffff'; } } return k; };
const bagTint = (t, i) => { const c = charOf(M.pl[t].ids[i]); if (M.fmt > 1 && !c.gb) { const k = captain(t); return k.bag0 || k.bag; } return c.bag; };
const kit = (t, i) => {                                       // if both sides would throw look-alike bags, team B gets a recolored version
  const c = charOf(M.pl[t].ids[i]), k = M.fmt > 1 ? teamKit(t) : {}, b = bagTint(t, i); let alt = '';
  if (t === 1) { const o = bagTint(0, i), p = charOf(M.pl[0].ids[i]), x = bagOf(c), y = bagOf(p); if (far2(b, o) < 0.22 || x && y && far2(x[4], y[4]) < 0.1) alt = far2('#2456b8', o) > 0.3 ? '#2456b8' : '#e9e6df'; }
  return Object.assign({}, c, k, { bag: alt || b, alt: c.gb ? alt : '' });
};
const cfg = t => kit(t, seatUp());
const bot = t => M.mode === 'net' && M.own[t][seatUp()] < 0;                  // a computer player in an online match: the host's phone throws for it
const isCpu = t => M.mode === 'net' ? M.own[t][seatUp()] !== Net.me : t === 1 ? M.mode === 'cpu' : M.mode === 'cpu' && M.fmt > 1 && M.mates === 'cpu' && seatUp() !== 0;
const PZ = 0.74, BOX = [-0.62, 0.58], from = () => [BOX[M ? M.cur : 0] + 0.26, 1.0, PZ - 0.7];

/* Single player: one stage per character. Each opponent averages a set number of points per round (PPR), from 3 up to 10. */
const LADDER = ['p-skeeter', 'p-kimmy', 'p-trixie', 'p-monty', 'p-dawson', 'p-chief', 'p-zelda', 'p-nix', 'p-chloe', 'p-jax', 'p-mei', 'p-blade', 'p-steve', 'p-nahzty', 'p-dusty', 'p-hoshi', 'p-cizzor', 'p-cricky'], STAGES = LADDER.length;
const stagePPR = i => 3 + 7 * i / (STAGES - 1), stageTo = i => i < 6 ? 11 : i < 12 ? 15 : 21, foe = i => Character.PRESETS.find(p => p.id === LADDER[i]), cleared = () => clamp(save.stage | 0, 0, STAGES);
/* Online team-up: two friends against two computer players. The stage's own character brings the one from the stage before. */
const duoFoes = i => [LADDER[i], LADDER[i ? i - 1 : 1]].map(id => Character.PRESETS.find(p => p.id === id)), duoDone = i => !!(save.duo >> i & 1), duoAt = () => { let i = 0; while (i < STAGES - 1 && duoDone(i)) i++; return i; };
const startStage = i => { closeSheet(); newMatch('cpu', null, null, i); call('Stage ' + (i + 1), `${foe(i).name}, ${stagePPR(i).toFixed(1)} points per round. First to ${stageTo(i)}`, 2200); };
function newMatch(mode, keep, net, stage) {
  if (mode !== 'net' && Net.live) Net.leave();
  const solo = Number.isInteger(stage), fmt = solo ? 1 : net ? net.fmt : mode === 'practice' ? 1 : (keep ? keep.fmt : save.fmt) > 1 ? 2 : 1;
  M = { mode, fmt, mates: keep ? keep.mates : save.mates, pl: [0, 1].slice(0, mode === 'practice' ? 1 : 2).map(t => ({ ids: net ? net.teams[t].map((c, i) => { const id = `net-${t}-${i}`; guests[id] = Object.assign(c, { id }); return id; }) : save.team[t].slice(0, fmt).map(id => charOf(id).id), score: 0, charge: 0 })), cur: 0, first: 0, round: 1, thrown: [0, 0], gust: null, bumped: 0, one: [0, 0], brag: [0, 0], sad: ['', ''], press: [false, false], gain: {}, ups: {}, zb: 0, zl: null, stat: { n: 0, made: 0, pts: 0, run: 0 } }; if (net) { M.own = net.own; M.to = net.to; M.names = net.names; M.tn = 0; M.inbox = []; M.res = {}; if (net.co) { M.co = true; M.stage = net.stage; M.ppr = stagePPR(net.stage); M.owed = 0; } } S.type = 'slide'; S.aimFor = ''; S.big3 = false; S.boast = -1; S.sendGust = false; S.ai = null; M.rp = [0, 0];
  if (solo) { const f = foe(stage), me = charOf(M.pl[0].ids[0]); guests['stage-foe'] = Object.assign({}, f, { id: 'stage-foe', name: me.name === f.name ? 'Shadow ' + f.name : f.name }); M.pl[1].ids = ['stage-foe']; M.stage = stage; M.ppr = stagePPR(stage); M.owed = 0; M.to = stageTo(stage); }
  if (keep) { keep.pl.forEach((k, i) => M.pl[i] && Object.assign(M.pl[i], { score: k.score | 0, charge: clamp(k.charge | 0, 0, 100) })); M.round = keep.round || 1; M.first = M.cur = keep.first ? 1 : 0; }
  $('bMode').textContent = solo || M.co ? 'Stage ' + (M.stage + 1) : mode === 'practice' ? 'Practice' : mode === 'net' ? 'Online' : `${fmt} v ${fmt}`; $('home').hidden = true; dress(); const sp = mode === 'practice' || keep ? null : net && net.spin ? net.spin : spinRoll(); if (sp) M.first = M.cur = sp.win; newRack(); if (sp) startSpin(sp);
}
/* Every throw adds 25 to a side's special bar, and it carries over between rounds.
   A Skill Shot costs 25, a taunt 50 and an Ultimate all 100. Practice is free. */
const GAIN = 25, SKILL = 25, TAUNT = 50, EARS = 20, ULT = 100, isSkill = k => ['airmail', 'cut', 'roll'].includes(k), has = (t, n) => M.mode === 'practice' || M.pl[t].charge >= n, powered = t => has(t, ULT);
const costOf = o => o.power ? ULT : isSkill(o.type) ? SKILL : 0, ultOn = () => !!S.armed;
/* ---------- the bag spin: before every game someone spins a bag on the board, and the side its top seam points to throws first ---------- */
const SPIN = { go: 0.9, stop: 3.5, end: 5.3, s: 0.52 };
const spinRoll = () => ({ by: Math.random() < 0.5 ? 0 : 1, win: Math.random() < 0.5 ? 0 : 1, off: (Math.random() * 2 - 1) * 48, n: 4 + Math.random() * 2 });   // online, the host rolls this once and sends it to everyone
const spinClean = q => ({ by: q && q.by ? 1 : 0, win: q && q.win ? 1 : 0, off: num(q && q.off, -50, 50, 0), n: num(q && q.n, 3, 7, 5) });
let seamTex, arrowTex;
function spinBag(c) {                                         // a bag lying flat, with its top seam stitched in gold
  const g = new T.Group(), bag = Arena.heldBag(c), k = (w, h, f) => { const e = document.createElement('canvas'); e.width = w; e.height = h; f(e.getContext('2d')); const t = new T.CanvasTexture(e); t.encoding = T.sRGBEncoding; t.colorSpace = 'srgb'; t.anisotropy = 4; return t; };
  seamTex = seamTex || k(256, 48, x => { x.fillStyle = '#ffd23c'; x.fillRect(0, 0, 256, 48); x.strokeStyle = '#7a3d00'; x.lineWidth = 6; x.strokeRect(3, 3, 250, 42); x.setLineDash([18, 11]); x.lineWidth = 7; x.beginPath(); x.moveTo(14, 24); x.lineTo(246, 24); x.stroke(); });
  arrowTex = arrowTex || k(128, 128, x => { x.beginPath(); x.moveTo(64, 8); x.lineTo(118, 74); x.lineTo(84, 74); x.lineTo(84, 120); x.lineTo(44, 120); x.lineTo(44, 74); x.lineTo(10, 74); x.closePath(); x.fillStyle = '#ffd23c'; x.fill(); x.lineWidth = 8; x.lineJoin = 'round'; x.strokeStyle = '#0a2468'; x.stroke(); });
  const flat = (t, w, h, z, y) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(0, y, z); g.add(m); return m; };
  g.add(bag); g.scale.setScalar(1.3); flat(seamTex, 0.142, 0.026, -0.066, 0.022); g.userData.arrow = flat(arrowTex, 0.09, 0.09, -0.155, 0.006); g.userData.arrow.visible = false; g.userData.bag = bag; return g;   // the seam is on the bag's -z edge
}
function spinOff() { const q = S.spn; if (!q) return; S.spn = null; W.sc.remove(q.root); q.g.userData.bag.geometry.dispose(); $('call').classList.remove('low'); }
function startSpin(q) {
  spinOff(); const root = new T.Group(), g = spinBag(kit(q.by, 0)); root.add(g); W.sc.add(root); root.position.set(0, B.y0 + SPIN.s * B.sin, SPIN.s * B.cos); root.rotation.x = -Math.atan2(B.sin, B.cos);   // lie flat on the near board, which climbs away from the crowd side
  const to = (q.win ? 1 : -1) * Math.PI / 2; S.spn = Object.assign({ root, g, t: 0, end: -to + q.off * Math.PI / 180, last: 0 }, q); S.phase = 'spin'; $('call').classList.add('low'); camInit = false; hud(); guide();
  call(cfg(q.by).name + ' spins the bag', 'The gold top seam points to who throws first', SPIN.stop * 1000 - 300);
}
function stepSpin(dt) {
  const q = S.spn; if (!q) return turn(); const was = q.t; q.t += dt; const u = clamp((q.t - SPIN.go) / (SPIN.stop - SPIN.go), 0, 1), left = Math.pow(1 - u, 2.4), a = q.end + (q.by ? 1 : -1) * q.n * Math.PI * 2 * left, h = Math.max(0, 1 - q.t / 0.6);
  q.g.rotation.y = a; q.g.position.y = 0.014 + h * h * 0.35;
  if (was < 0.6 && q.t >= 0.6) SND.knock(2); if (was < SPIN.go && q.t >= SPIN.go) { SND.fist(); buzz(20); }
  if (u > 0 && u < 1) { const n = Math.floor(a / Math.PI); if (n !== q.last) { q.last = n; tone(420 + 260 * (1 - u), 0.03, 0.06, 420, 'triangle'); } }
  if (was < SPIN.stop && q.t >= SPIN.stop) { q.g.userData.arrow.visible = true; const me = M.mode !== 'two' && !isCpu(q.win); call(me && (M.mode !== 'net' || mineUp(q.win)) ? 'You throw first' : `${cfg(q.win).name} throws first`, 'The top seam points to ' + cfg(q.win).name, 1750); SND.power(); buzz([25, 30, 25]); hud(); }
  q.g.userData.arrow.position.z = -0.155 - Math.abs(Math.sin(q.t * 5)) * 0.02;
  if (q.t >= SPIN.end) { spinOff(); camInit = false; turn(); }
}
const mineUp = t => (M.own[t] || [])[seatUp()] === Net.me;
const spinSkip = () => { const q = S.spn; if (q && S.phase === 'spin' && (M.mode !== 'net' || M.solo) && q.t > 0.4) q.t = q.t < SPIN.stop ? SPIN.stop - 0.001 : SPIN.end; };   // tap to hurry it along, when nobody else is waiting
function newRack() {
  spinOff();
  S.low = false;
  S.world = Phys.world(); S.meshes.forEach(m => { W.sc.remove(m); m.geometry.dispose(); }); S.meshes = []; M.thrown = [0, 0]; M.press = [false, false]; M.cur = M.first; S.won = false; S.last = null; W.arena.rotation.y = end() ? Math.PI : 0; W.court.rotation.z = end() ? Math.PI : 0; turn();
  if (M.mode === 'net') M.snap = roundSnap();
  if (M.later) { const q = M.later; M.later = null; q.forEach(([m, from]) => Net.handler(Object.assign({}, m, { old: 1 }), from)); }
}
const inUse = () => [...actors.map(q => q.userData.cfg), ...(stg ? [stg.c] : []), ...[...pods.values()].map(q => q.c)];
const HOLD = [-0.036, -0.135, -0.012];                          // bag sits on the fingers, thumb over the near edge
function dress() {                                          // (re)build every player on court
  actors.forEach(a => Character.dispose(a)); actors = []; const tex = 1024;
  M.pl.forEach((p, t) => p.ids.forEach((id, i) => {
    const c = kit(t, i), a = Character.build(c, { tex }), u = a.userData; u.team = t; u.seat = i; W.sc.add(a);
    const hb = () => { const m = Arena.heldBag(c); m.rotation.z = Math.PI / 2; m.scale.setScalar(1.1); return m; }; u.right = hb(); u.right.position.set(...HOLD); u.grip.R.add(u.right);
    u.stack = [0, 1, 2].map(k => { const m = hb(); m.position.set(0.036 + k * 0.034, -0.105, 0); u.grip.L.add(m); return m; }); actors.push(a);
  })); place(); Art.trim(inUse());
}
const upNow = (t = M.cur) => actors.find(a => a.userData.team === t && a.userData.seat === seatUp());
function place() {
  const e = end(), h = half(); actors.forEach(a => {
    const u = a.userData, s = u.team ? 1 : -1, near = M.fmt === 1 || Math.floor(u.seat / h) === e, me = near ? u.seat === seatUp() : u.seat === seatUp(1 - e); u.near = near; u.active = near && me; u.inks.forEach(m => m.visible = near);
    if (near) { a.position.set(me ? BOX[u.team] : s * 1.55, 0, me ? PZ : PZ + 0.62); u.face = me && u.team === M.cur ? 0 : s * 0.35; }
    else { a.position.set(s * (me ? 0.98 : 1.62), 0, B.z0 - (me ? 0.62 : 1.25)); u.face = Math.PI + s * 0.18; }
    a.rotation.y = u.face; const n = u.active ? M.mode === 'practice' ? 4 : 4 - M.thrown[u.team] : 0; u.right.visible = n > 0; u.stack.forEach((m, k) => m.visible = k < n - 1);
  });
}
function turn() {
  S.phase = isCpu(M.cur) ? 'cpu' : 'aim'; S.armed = null; S.ai = null; S.big = false; S.clock = CLOCK; setHole(false); if (S.phase === 'aim') { if (HID.includes(S.type) || (isSkill(S.type) && !has(M.cur, SKILL))) S.type = 'slide'; const v = S.type + M.cur; if (S.aimFor !== v) pickType(S.type, true); }
  let w = [0, 0, 0]; if (M.gust === M.cur) w = [(Math.random() < 0.5 ? -1 : 1) * 9, 0, 0]; S.world.wind = w.slice();
  place(); hud(); guide();
  const who = M.cur + '-' + seatUp(); if (M.mode !== 'practice' && S.lastCur !== who && !isCpu(M.cur) && (M.mode === 'two' || M.mode === 'net' || M.fmt > 1)) call(cfg(M.cur).name, 'You’re up', 900); S.lastCur = who;
}
function setHole(big) { S.world.holeR = big ? B.holeR * 1.6 : B.holeR; W.board.visible = !big; W.bigBoard.visible = big; }

/* ---------- heads-up display ---------- */
function hud() {
  endUI();
  const pts = live();
  const prac0 = M.mode === 'practice', z2 = v => String(v).padStart(2, '0');
  $('score').innerHTML = `<div class="tb"><p><span>${prac0 ? `Practice. Streak ${M.stat.run}, best ${save.bestRun}` : 'Round ' + M.round}</span><span>${prac0 ? 'Points' : 'Now'}</span>${prac0 ? '' : '<span>Total</span>'}</p>` + M.pl.map((p, i) => { const c = cfg(i); return `<div class="${i === M.cur && (S.phase !== 'spin' || S.spn && S.spn.t >= SPIN.stop) ? 'on' : ''}"><i style="background:${esc(c.bag)}"></i><span class="${jit(i) ? 'nv' : ''}">${jit(i) ? '<svg viewBox="0 0 24 24" aria-label="Nervous"><path d="M12 2s7 8.500 7 13a7 7 0 0 1-14 0c0-4.500 7-13 7-13z"/></svg>' : ''}${esc(c.name)}${npcOf(i) ? ' <small>CPU</small>' : ''}</span><em>${prac0 ? `${M.stat.made}/${M.stat.n} in` : `<u class="${p.charge >= 100 ? 'on' : ''}">${p.charge}%</u>` + [0, 1, 2, 3].map(k => `<b class="${k < 4 - M.thrown[i] ? '' : 'x'}"></b>`).join('')}</em><strong>${z2(prac0 ? M.stat.pts : pts[i])}</strong>${prac0 ? '' : `<strong>${z2(p.score)}</strong>`}</div>`; }).join('') + `</div>${prac0 ? '' : '<div id="clk" role="timer" aria-label="Shot clock"></div>'}`; clockUI();
  const w = S.world.wind, sp = Math.hypot(w[0], w[2]); $('mph').textContent = Math.round(sp * 2.237) + ' mph fan'; $('vane').style.transform = `rotate(${Math.atan2(w[0], -w[2])}rad)`;
  const aim = S.phase === 'aim', prac = M.mode === 'practice';
  const mt = M.mode === 'net' ? myTeam() : isCpu(M.cur) ? 0 : M.cur, ready = powered(mt), sl = $('pows').scrollLeft, keys = Object.keys(POW).filter(k => !prac || k !== 'gust');
  $('pows').innerHTML = keys.map((k, i) => `<button class="pow" data-k="${k}" data-i="${i}" aria-pressed="${!!S.armed && S.armed.k === k}" ${aim && ready ? '' : 'disabled'}>${ico(POW[k].i)}${POW[k].s || POW[k].n}</button>`).join(''); $('pows').scrollLeft = sl;
  $('charge').hidden = false; $('charge').classList.toggle('full', ready); $('chTxt').innerHTML = prac ? '<b>Ultimate</b> Free in practice' : ready ? '<b>Ultimate</b> Ready! One tap, can’t miss' : '<b>Ultimate</b> Needs 100%'; $('chPct').textContent = prac ? '' : M.pl[mt].charge + '%'; $('skT').innerHTML = `<b>Skill Shots</b> ${prac ? 'Free in practice' : '25% and the 3x combo'}`; $('chBar').style.width = (prac ? 100 : M.pl[mt].charge) + '%';
  const isCut = S.type === 'cut'; $('shapeTxt').textContent = isCut ? curveTxt() : S.type === 'slide' ? `${angTxt()} · ${trajTxt()} trajectory` : `${Math.round(S.loft)}° · ${curveTxt()}`; $('cutRows').hidden = !isCut; $('curveRow').hidden = $('loftRow').hidden = isCut; $('angRow').hidden = S.type !== 'slide' || !!(S.armed && OWN.includes(S.armed.k)); { const rn = Math.max(0.2, B.holeS - S.aim[1]), b0 = S.aim[0] + rn * Math.tan(S.ang * Math.PI / 180), lim = v => clamp(Math.floor(Math.atan(Math.max(0, v) / rn) * 180 / Math.PI), 0, 18); $('ang').max = Math.max(S.ang, lim(0.2 + b0)); $('ang').min = Math.min(S.ang, -lim(0.2 - b0)); } $('ang').value = S.ang; $('ang').disabled = !aim; $('oAng').textContent = angTxt(); { const mid = !['aim', 'cpu'].includes(S.phase); $('shape').style.display = mid ? 'none' : ''; $('pows').hidden = !$('shape').hidden && !mid; }   /* sliders get out of the way so the power bar has room */ $('cutA').value = S.cutA; $('cutD').value = S.cutD; $('oCutA').textContent = S.cutA + '°'; $('oCutD').textContent = CUTD(S.cutD).replace(' cut', ''); $('cutA').disabled = $('cutD').disabled = !aim; document.querySelectorAll('#cutDir button').forEach(b => { b.setAttribute('aria-pressed', (b.dataset.v === '-1') === (S.curve < 0)); b.disabled = !aim; }); $('oLoft').textContent = Math.round(S.loft) + '° ' + trajTxt(); $('oCurve').textContent = curveTxt(); $('loft').value = S.loft; $('curve').value = S.curve;
  $('types').innerHTML = Object.entries(TYPES).filter(([k]) => !HID.includes(k)).map(([k, v]) => `<button data-k="${k}" aria-pressed="${S.type === k && !(S.armed && OWN.includes(S.armed.k))}" ${aim && (!isSkill(k) || S.armed || has(M.cur, SKILL)) ? '' : 'disabled'} class="${isSpec(k) ? 'spec' : ''}">${ico(v.i)}<span>${v.n}<small>${isSkill(k) ? prac ? '3x combo' : '25%' : 'Free'}</small></span>${isSpec(k) ? '<svg class="st" viewBox="0 0 24 24"><path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.6 5.7 21.500l1.600-7.2L2 9.6 9 9z"/></svg>' : ''}</button>`).join('');
  document.querySelectorAll('#side button').forEach(b => { b.setAttribute('aria-pressed', (b.dataset.v === '1') === S.stick); b.disabled = !aim || ['sticky', 'soap', 'one'].includes(S.type); }); $('loft').disabled = $('curve').disabled = !aim;
  const h = $('hint'); h.innerHTML = '<b></b><span></span>'; const say = (a, b) => { h.children[0].textContent = a; h.children[1].textContent = b; };
  if (S.phase === 'power') say('Power', comboOn() ? 'Tap between 90 and 100. Combo is next.' : pushy() ? S.loft < 40 ? 'Up to 100 pushes one in. Over 100 sends both.' : 'Trajectory is too high to push both in.' : 'Tap between 90 and 100.'); else if (S.phase === 'one') say(TYPES[S.type].n, 'Tap on each white mark, 3 in a row.'); else if (S.phase === 'line') say('Line', 'Tap on the white line. Early pulls right, late left.');
  else if (S.phase === 'spin') say('Bag spin', S.spn && S.spn.t >= SPIN.stop ? cfg(M.cur).name + ' throws first.' : 'The top seam points to who throws first.'); else if (S.phase === 'cpu') say(cfg(M.cur).name, 'is lining up a shot.'); else if (S.armed) say(POW[S.armed.k].n, POW[S.armed.k].d);
  else if (aim && jit(M.cur)) say('Nervous!', canEars() ? 'Turn up your headphones to block it out.' : calmOf(cfg(M.cur)) ? `Your headphones block ${Math.round(calmOf(cfg(M.cur)) * 100)}% of the taunt.` : 'Your meter runs faster this round.'); else if (aim) say(TYPES[S.type].n, isSpec(S.type) ? 'Specialty shot. Bigger sweet spot.' : S.type === 'slide' && S.stick ? 'Sticky side: stops where it lands, to block.' : TYPES[S.type].d); else if (S.phase === 'swing' || S.phase === 'fly') say('In the air', ''); else say(cfg(S.phase === 'taunt' ? S.tnt.team : M.cur).name, S.phase === 'react' ? 'Not happy with that one.' : S.phase === 'taunt' ? 'Talking trash.' : S.phase === 'bump' ? 'Meeting at the line.' : S.phase === 'round' ? 'Round over. Show some respect.' : 'Bag down.');
  const met = meterOn(); $('bThrow').disabled = !(aim || met); $('bThrow').childNodes[0].textContent = met ? 'Tap' : 'Throw'; $('tSub').textContent = S.phase === 'power' ? 'Set distance' : S.phase === 'line' ? 'Release' : S.phase === 'one' ? '3-tap combo' : aim && S.armed ? 'Ultimate. One tap' : aim && comboOn() ? 'Power, then combo' : 'Hold or tap';
  $('bRack').hidden = !prac; $('bBump').hidden = prac; $('bRack').disabled = !(aim || met); $('bBump').disabled = !(aim || S.phase === 'round' || S.phase === 'cpu'); const ear = canEars(); $('bEars').hidden = !ear; $('bTaunt').hidden = prac || ear; $('bTaunt').disabled = !canTaunt(); $('tCost').textContent = prac || M.brag[tauntTeam()] !== M.round ? '50%' : 'Used'; $('bSad').hidden = prac; $('bSad').disabled = prac || !canSad(myTeam()); $('bTaunt').classList.toggle('hot', canTaunt()); if (!canTaunt()) $('taunts').hidden = true; $('bBump').classList.toggle('hot', S.phase === 'round' && M.bumped < M.round); $('bReplay').hidden = !(S.last && aim); $('meter').toggleAttribute('hidden', !met); const split = aim || S.phase === 'cpu'; $('split').hidden = $('zoom').hidden = !split; $('tip').hidden = !aim; $('score').hidden = S.phase === 'edit' || S.phase === 'home'; $('ttl').hidden = !$('score').hidden; $('wind').hidden = $('score').hidden || met || sp < 0.1;
  const line = S.phase === 'over' ? 'Final' : prac ? 'Practice' : `Round ${M.round}`; prac ? Arena.screen(W, [cfg(0).name, String(M.stat.pts), cfg(0).bag], null, line) : Arena.screen(W, ...[0, 1].map(t => [M.fmt > 1 ? 'Team ' + captain(t).name : captain(t).name, String(M.pl[t].score), kit(t, 0).bag]), line);
}
const angTxt = () => S.ang ? Math.abs(S.ang) + '° ' + (S.ang < 0 ? 'left' : 'right') : 'Straight';
const CUTD = d => d < 2 ? 'tiny cut' : d < 4 ? 'short cut' : d < 7 ? 'medium cut' : d < 9 ? 'wide cut' : 'max cut';
const curveTxt = () => S.type === 'cut' ? `${S.cutA}° ${S.curve < 0 ? 'left' : 'right'}, ${CUTD(S.cutD)}` : S.curve ? (S.curve < 0 ? 'Hooks left ' : 'Hooks right ') + Math.abs(S.curve) : 'Straight';
const live = () => { const r = [0, 0]; S.world.bags.forEach(b => r[b.owner] += Phys.points(b)); return r; };
/* ---------- shot clock ---------- */
const clocked = () => M && M.mode !== 'practice' && (S.phase === 'aim' || S.phase === 'replay' || meterOn() || (S.phase === 'cpu' && M.mode === 'net' && !M.solo && !bot(M.cur)));
function clockUI() { const e = $('clk'); if (!e) return; const on = clocked(), n = Math.max(0, Math.ceil(S.clock)); e.textContent = on ? n : ''; e.classList.toggle('low', on && n <= 5); }
function runClock(dt) {
  if (M && M.vote) return;                                    // the shot clock waits during a vote
  if (!clocked() || (M.mode !== 'net' && !$('sheet').hidden)) return; const was = Math.ceil(S.clock); S.clock -= dt; const n = Math.ceil(S.clock); if (n === was) return; clockUI();
  if (S.phase !== 'cpu') { if (n <= 5 && n > 0) { tone(n === 1 ? 990 : 740, 0.09, 0.13, n === 1 ? 990 : 740, 'triangle'); buzz(15); } if (n <= 0) expire(); }
}
function expire(far) {                                        // out of time: that bag is lost
  if (M.mode === 'net') { M.tn++; if (!far) Net.send({ t: 'shot', n: M.tn, late: 1 }); }
  if (S.phase === 'replay') S.world.bags.forEach((b, i) => { Arena.drape(S.meshes[i], b.p); S.meshes[i].visible = !b.gone && !b.sunk; });
  setHole(false); S.armed = null; $('taunts').hidden = true; M.thrown[M.cur]++; M.gust = null; S.bag = null; S.big2 = S.big3 = S.happy = false; S.low = true; S.lowS = false; S.phase = 'show'; S.wait = 2.2; SND.boo(); call('Time’s up', 'That bag is lost', 1300); hud(); guide();
}
setInterval(() => { if (document.hidden && !self.__hold && M && M.mode === 'net' && !M.solo) for (let i = 0; i < 60; i++) step(1 / 60); }, 1000);   // an online match keeps moving if someone switches apps
let callT; function call(a, b = '', ms = 1300) { const c = $('call'); c.textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; c.append(s); } c.classList.add('on'); clearTimeout(callT); callT = setTimeout(() => c.classList.remove('on'), ms); }

let prev = 0;                                                // time of the last drawn frame
/* ---------- aiming ---------- */
/* A player's specialty shot: slower power meter, wider sweet spot, smaller misses. */
const SPEC = [null, 'slide', 'airmail', 'roll', 'slide', 'soap', 'cut', ['airmail', 'roll']], isSpec = (type, t = M.cur) => !!type && [].concat(SPEC[cfg(t).special || 0]).includes(type);
const hardRoll = () => S.type === 'roll' && !isSpec('roll');       // rolling is a specialist's shot: everyone else gets a faster marker and thinner marks
/* What the bars do. Touch: a slower power marker. Aim: a slower release marker and a wider white release zone. Luck: wider combo marks. Past 5 each point adds a little less. */
const soft = n => n <= 5 ? n : n <= 10 ? 5 + (n - 5) * 0.45 : 7.25 + (n - 10) * 0.2, wide = n => n <= 10 ? n : 10 + (n - 10) * 0.5;
const zone = () => { const w = 0.94 + 0.06 * (M ? wide(cfg(M.cur).aim) : 1), st = S.armed && S.armed.k === 'steady', sp = isSpec(S.type); return { y: Math.max(st ? 0.04 : 0.024, sp ? 0.044 : 0) * w, g: Math.max(st ? 0.13 : 0.085, sp ? 0.14 : 0) * w, k: (st ? 0.6 : 1) * (sp ? 0.6 : 1) }; };
const curveA = v => v * 0.22, meterOn = () => ['power', 'line', 'one'].includes(S.phase);
const trajTxt = () => S.loft < 29 ? 'low' : S.loft < 40 ? 'mid' : 'high';
const pushy = () => S.type === 'slide' && !S.stick && !S.armed && S.world.bags.some(b => Phys.points(b) === 1);
const comboOn = () => TRICK.includes(S.type);
const oneOk = () => powered(M.cur);
const cutKick = (d = 5, a = 45) => (d <= 5 ? 0.1 + d * 0.114 : 0.67 + (d - 5) * 0.055) * Math.min(1, (45 / a) ** 1.3);       // sideways bite when the low edge lands, meters a second
const lineX = at => from()[0] * (B.holeS - at) / 9;           // keep the bag traveling straight at the hole
const aimCache = {"slide0":[-0.0399,0.245],"slide1":[0.0797,0.245],"airmail0":[-0.0003,0.985],"cut0":[-0.1341,0.39],"roll0":[-0.0293,0.26],"sticky0":[-0.0149,0.62],"soap0":[-0.0301,0.24],"one0":[-0.0003,0.985],"airmail1":[0.0006,0.985],"cut1":[-0.0539,0.39],"roll1":[0.0683,0.26],"sticky1":[0.0347,0.62],"soap1":[0.0701,0.24],"one1":[0.0006,0.985]};      // solved ahead of time for both throwing boxes; anything missing is worked out on the spot
function pickType(k, quiet) {                                 // set up a shot and find an aim that sinks it on an empty board
  const Y = TYPES[k]; S.type = k; S.stick = Y.stick; S.loft = Y.loft; S.curve = 0; S.ang = 0; S.aimFor = k + M.cur; let a = aimCache[S.aimFor];
  if (!a) {
    a = [lineX(Y.at) + (Y.side || 0), Y.at];
    if (!Y.park) { const w = Phys.world(); find: for (const ds of [0, 0.04, -0.04, 0.08, -0.08]) for (const dx of Y.side ? [0, 0.04, -0.04, 0.08, -0.08] : k === 'roll' ? [0, 0.03, -0.03] : [0]) { const q = [a[0] + dx, a[1] + ds]; if (simulate({ aim: q, loft: Y.loft, curve: 0, stick: Y.stick, type: k }, w).b.inHole) { a = q; break find; } } }
    aimCache[S.aimFor] = a;
  }
  S.aim = a.slice(); if (!quiet) { hud(); guide(); }
}
const GAT = 0.14;                                            // a greased slide runs farther, so it starts lower on the board
const PUSH = { loft: 21, at: 0.12 };                         // low and hard: tuned so a parked bag gets driven up and in
function koAim() {                                         // straight at their best-placed bag
  let q = null, near = 9; S.world.bags.forEach(b => { if (Phys.points(b) !== 1 || (M.mode !== 'practice' && b.owner === M.cur)) return; const [x, t] = Phys.toBoard(...b.c), l = Math.hypot(x, t - B.holeS); if (l < near) { near = l; q = [x, t - 0.05]; } }); return q || [lineX(0.8), 0.8];
}
function pushAim() {                                       // line the push up: try a few spots for a moment and keep the one that helps most
  const b0 = [lineX(PUSH.at), PUSH.at]; if (!S.world.bags.some(b => Phys.points(b) === 1)) return b0; let best = null; const end = performance.now() + 320;
  for (const [dx, ds] of [[0, 0], [0.03, 0], [-0.03, 0], [0, -0.08], [0, 0.08], [0.06, 0], [-0.06, 0], [0.03, -0.08], [-0.03, -0.08], [0.03, 0.08], [-0.03, 0.08]]) { const aim = [b0[0] + dx, b0[1] + ds], r = simulate({ aim, loft: PUSH.loft, curve: 0, stick: false, type: 'slide', power: 'push' }); let sc = -Math.abs(dx) - Math.abs(ds) * 0.3; r.w.bags.forEach(q => sc += Phys.points(q) * (q.owner === M.cur ? 1 : -1)); if (!best || sc > best.sc) best = { sc, aim }; if (performance.now() > end) break; } return best.aim;
}
/* Over 100 on a slick slide is a drive: the thrown bag keeps going behind the one it pushes. A low trajectory carries more of it, a high one loses it. */
const driven = o => o.type === 'slide' && !o.stick && !o.power && o.drive ? o.drive * clamp((42 - o.loft) / 12, 0, 1) : 0;
const driveOf = pos => { const p = pos * MAXP; return S.type === 'slide' && !S.stick && !S.armed && p > 1.0205 ? clamp(0.55 + (p - 1.02) / 0.08 * 0.45 + bagPush(cfg(M.cur)), 0, 1) : 0; };
function shotSpec(o) {                                      // o: aim, loft, curve, stick, power -> bag + launch
  const ty = TYPES[o.type] || {}, cut = o.type === 'cut', roll = o.type === 'roll', sg = o.curve < 0 ? -1 : 1, cu = cut ? 0 : curveA(o.curve), push = o.power === 'push', ko = o.power === 'knockout', fx = Object.assign({}, push || ko ? null : ty.fx, FX[o.power], o.type === 'slide' && o.stick && !push && !ko ? { mu: 0.85 } : null, o.power === 'grease' ? { mu: ((ty.fx && ty.fx.mu) || (o.stick ? 0.57 : 0.46)) * 0.82 } : null, ko && M.mode === 'practice' ? { any: true } : null, roll && o.home ? { tidy: true } : null, o.type === 'soap' && o.home && !push && !ko ? { under: true, any: M.mode === 'practice' } : null), a = (push ? PUSH.loft : ko ? 34 : o.loft) * Math.PI / 180, { vel, T: time } = Phys.solve(from(), o.aim[0], o.aim[1], a, cu, fx.mass || 1);
  return { vel, time, bag: () => Phys.makeBag(Object.assign({ owner: M.cur, stickDown: o.stick, plow: o.type === 'slide' && !push && !ko ? 1 : 0, veer: o.type === 'slide' && !push && !ko ? Math.tan((o.ang || 0) * Math.PI / 180) : 0, curve: cu, drive: driven(o), load: roll ? 0.8 : 0.22, air: !push && !ko && (o.type === 'airmail' || o.type === 'one' || o.loft >= 45) }, fx, cut ? { kick: cutKick(o.cutD, o.cutA) * sg } : {})), spin: cut ? 20.6 * sg : roll ? 15 : 13 + o.curve * -0.6, bank: cut ? (o.cutA || 45) * Math.PI / 180 * sg : -cu * 0.1, nose: roll ? 0.86 : 0.12 };
}
function startSim(o, base = S.world) {                        // the same throw as simulate(), but run a slice at a time so frames stay smooth
  const w = Phys.clone(base); w.wind = [0, 0, 0]; w.holeR = o.power === 'bighole' ? B.holeR * 1.6 : B.holeR; const s = shotSpec(o), b = s.bag(); Phys.launch(b, { from: from(), vel: s.vel, spin: s.spin, bank: s.bank, nose: s.nose }); w.bags.push(b); return { w, b, o, i: 0 };
}
function runSim(j, ms) { const end = performance.now() + ms; while (j.i < 1700) { for (let k = 0; k < 8; k++, j.i++) Phys.step(j.w); if (j.i > 500 && Phys.settled(j.w)) return true; if (performance.now() > end) return false; } return true; }
function simulate(o, base = S.world) {
  const w = Phys.clone(base); w.wind = [0, 0, 0]; w.holeR = o.power === 'bighole' ? B.holeR * 1.6 : B.holeR; const s = shotSpec(o), b = s.bag(); Phys.launch(b, { from: from(), vel: s.vel, spin: s.spin, bank: s.bank, nose: s.nose }); w.bags.push(b);
  for (let i = 0; i < 1700; i++) { Phys.step(w); if (i > 500 && Phys.settled(w)) break; } return { w, b };
}
let gT; function guide() {
  const on = S.phase === 'aim'; [W.aim, W.aimIn, W.aimOut, W.arc].forEach(m => m.visible = on); W.stop.visible = W.path.visible = false; clearTimeout(gT); S.gsim = null; if (!on) return;
  const p = Phys.toWorld(S.aim[0], S.aim[1], 0.004); [W.aim, W.aimIn, W.aimOut].forEach(m => m.position.set(...p));
  const o = { aim: S.aim, loft: S.loft, curve: S.curve, stick: S.stick, type: S.type, cutA: S.cutA, cutD: S.cutD, ang: S.ang, power: S.armed && S.armed.k, home: true }, s = shotSpec(o), pts = Phys.arc(from(), s.vel, S.type === 'cut' ? 0 : curveA(S.curve), s.time, 26); W.setArc([...pts, Phys.toWorld(S.aim[0], S.aim[1], 0.02)]);
  if (save.guide) gT = setTimeout(() => {
    if (S.phase !== 'aim') return; S.gsim = startSim(o); }, 60); }
function showGuide(b) {
    const [x, sv] = Phys.toBoard(...b.c); const e = b.inHole ? [0, B.holeS] : [x, sv]; if (b.gone || e[1] > 1.7) return;
    W.stop.position.set(...Phys.toWorld(e[0], Math.min(e[1], 1.45), 0.005)); W.stop.scale.setScalar(b.inHole ? 1.45 : 1); W.stop.visible = W.path.visible = true; const q = W.path.geometry.attributes.position; for (let i = 0; i < 9; i++) { const t = (i + 1) / 10; q.setXYZ(i, ...Phys.toWorld(S.aim[0] + (e[0] - S.aim[0]) * t, S.aim[1] + (Math.min(e[1], 1.45) - S.aim[1]) * t, 0.006)); } q.needsUpdate = true;
}
const touchStat = () => cfg(M.cur);
function startMeter() { $('taunts').hidden = true; S.phase = 'power'; S.hold = 0; S.mt = 0; S.pos = 0; S.combo = 0; hud(); meterUI(); guide(); SND.tap(); }
function runMeter(dt) {
  const c = touchStat(), st = S.armed && S.armed.k === 'steady', k = PACE[save.pace] ? PACE[save.pace][1] : 1.55, Y = TYPES[S.type];
  const sp = (S.phase === 'line' ? (1.22 - soft(c.aim) * 0.1) * (1 + (k - 1) * 0.35) : (1.16 - soft(c.touch) * 0.09) * k * (Y.fast || 1) * (S.phase === 'one' ? 0.92 + S.combo * 0.1 : 1.1)) * (st ? 0.5 : 1) * (isSpec(S.type) ? 0.68 : hardRoll() && S.phase === 'one' ? 1.1 : 1) * (M.press[M.cur] ? 1 + 0.25 * (1 - calmOf(cfg(M.cur))) : 1) * (1 - bagUp(c)) * 0.82;       // a calmer marker for everyone
  if (S.phase === 'line') { if (S.hold > 0) { S.hold -= dt; return; } S.pos = Math.max(0.5 - OVER, S.pos - dt * sp); return; }      // the marker falls back to the release line
  if (S.hold > 0) { S.hold -= dt; S.pos = S.mt = 0; return; }
  S.mt += dt * sp; const u = S.mt % 2, v = u < 1 ? u : 2 - u; S.pos = v ** 1.4;      // power builds faster the higher it gets
}
/* One curved bar, golf style: the marker climbs for power, then falls back to the release line at the bottom.
   u runs from -OVER (past the line) through 0 (the line) to 1 (as long as it gets). */
const COMBO = [0.34, 0.62, 0.88], comboW = () => (S.armed && S.armed.k === 'steady' ? 0.07 : isSpec(S.type) ? 0.065 : hardRoll() ? 0.038 : 0.05) * (0.85 + wide(cfg(M.cur).luck) * 0.05);
const OVER = 0.16, G = { w: 0, len: 1, pts: [] };
function shapeMeter() {
  const w = $('stage').clientWidth, h = $('stage').clientHeight; if (G.w === w && G.h === h) return; G.w = w; G.h = h; const m = Math.min(w, 620), x0 = Math.max(0, (w - m) / 2 - 90), X = f => x0 + f * m, Y = f => h - 58 - (1 - f) * Math.min(h - 110, 470);
  const d = `M${X(0.9)} ${Y(1)} C${X(0.5)} ${Y(1.02)} ${X(0.12)} ${Y(0.86)} ${X(0.085)} ${Y(0)}`; $('meter').setAttribute('viewBox', `0 0 ${w} ${h}`); $('meter').querySelectorAll('.arc').forEach(p => p.setAttribute('d', d)); const p = $('aBase'), L = G.len = p.getTotalLength(); G.pts = Array.from({ length: 241 }, (_, i) => { const a = p.getPointAtLength(L * i / 240), b = p.getPointAtLength(Math.min(L, L * i / 240 + 1)), c = p.getPointAtLength(Math.max(0, L * i / 240 - 1)); return [a.x, a.y, Math.atan2(b.y - c.y, b.x - c.x) * 180 / Math.PI]; });
  const g = $('aGrad'); [['x1', X(0.9)], ['y1', Y(1)], ['x2', X(0.085)], ['y2', Y(0)]].forEach(([k, v]) => g.setAttribute(k, v));
  $('aTicks').innerHTML = [0.25, 0.5, 0.75, 1, 1.1].map(k => { const [x, y, a] = arcAt(k / MAXP), r = (a + 90) * Math.PI / 180, q = k === 1; return `<path d="M${x - Math.cos(r) * 13} ${y - Math.sin(r) * 13}L${x + Math.cos(r) * 13} ${y + Math.sin(r) * 13}"/><text x="${x + Math.cos(r) * 35}" y="${y + Math.sin(r) * 33 + 5}" class="${q ? 'q' : ''}">${Math.round(k * 100)}</text>`; }).join('');
  const [x, y] = arcAt(0); $('aLine').setAttribute('transform', `translate(${x} ${y})`);
}
const arcAt = u => { const f = clamp((u + OVER) / (1 + OVER), 0, 1) * 240, i = Math.min(239, f | 0), a = G.pts[i], b = G.pts[i + 1], k = f - i; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
const seg = (id, u0, u1) => { const L = G.len / (1 + OVER), a = Math.max(0, (u0 + OVER) * L), b = Math.max(a, (u1 + OVER) * L); $(id).setAttribute('stroke-dasharray', `0 ${a} ${b - a} ${G.len * 2}`); };
function meterUI() {
  shapeMeter(); const line = S.phase === 'line', one = S.phase === 'one', st = S.armed && S.armed.k === 'steady', Z = zone(), g = Z.g, y = Z.y, c = one ? COMBO[S.combo] : FULL, cw = one ? comboW() : 0, bl = one ? cw : FULL - LOWP;
  seg('good', one ? 0 : 0.75 / MAXP, one ? 0 : LOWP); seg('aOver', FULL, one ? FULL : 1); $('aOver').style.display = one ? 'none' : ''; $('aOver').style.stroke = pushy() && S.loft < 40 ? '#ffc400' : ''; seg('best', c - bl, c + cw); seg('lGood', Math.max(-OVER, -g), g); seg('lBest', -y, y); seg('aPast', -OVER, 0); $('meter').classList.toggle('line', line); $('lGood').style.display = $('lBest').style.display = one ? 'none' : ''; $('aTicks').style.display = one ? 'none' : ''; $('mTitle').textContent = one ? 'Combo' : line ? 'Release' : 'Power'; meterDraw();
}
function meterDraw() {
  shapeMeter(); const line = S.phase === 'line', u = line ? S.pos - 0.5 : S.pos, [x, y, a] = arcAt(u); $('mark').setAttribute('transform', `translate(${x} ${y}) rotate(${a})`); if (!line) { S.top = u; $('mPct').textContent = S.phase === 'one' ? S.combo + '/3' : Math.round(u * MAXP * 100) + '%'; } seg('fill', 0, S.top); $('meter').classList.toggle('hit', S.phase === 'one' ? Math.abs(u - COMBO[Math.min(2, S.combo)]) <= comboW() : !line && u >= LOWP && u <= FULL);
}
const err = (pos, c, k) => { const Z = zone(), d = pos - c; return Math.sign(d) * Math.max(0, Math.abs(d) - Z.y) * k * Z.k; };
const MAXP = 1.1, FULL = 1 / MAXP, LOWP = 0.9 / MAXP;         // the bar runs to 110; the white part is 90 to 100
const powErr = pos => {                                      // how far off the aim it lands, in meters: short under 90, long over 100, clean over the board at 110
  const p = pos * MAXP, z = zone().k; return p < 0.9 ? (p - 0.9) * (S.type === 'slide' || S.type === 'roll' ? 2.1 : 1.9) * z : p > 1.0205 ? Math.max(0.21, 1.14 - S.aim[1]) + (p - 1.02) / 0.08 * 0.26 : p > 1.0005 ? (p - 1) * 4 : 0;   // a touch over is forgiven, past 102 it always lands beyond the hole
};
const shotNow = () => ({ aim: S.aim, loft: S.loft, curve: S.curve, stick: S.stick, type: S.type, cutA: S.cutA, cutD: S.cutD, ang: S.ang, power: S.armed && S.armed.k, idx: S.armed && S.armed.i, drive: S.drive });
function lock() {
  buzz(12); SND.tap(); if (!self.__hold) runMeter(clamp((performance.now() - prev) / 1000, 0, 0.034));       // count the time since the last drawn frame
  if (S.phase === 'one') {
    if (S.hold > 0) return;
    const d = S.pos - COMBO[S.combo], hit = Math.abs(d) <= comboW();
    if (hit && ++S.combo < 3) { tone(420 + S.combo * 180, 0.14, 0.14, 700 + S.combo * 180, 'triangle'); buzz(25); meterUI(); return call(S.combo + ' of 3', '', 500); }
    const and1 = S.type === 'one', k = and1 ? 1 : [0.75, 0.5, 0.32][Math.min(2, S.combo)], good = hit && (!SPSHOT.includes(S.type) || Math.abs(S.ePow) < 0.2); if (and1) M.one[M.cur] = M.round;   // the power already set how far it goes; the combo sets how straight
    go(shotNow(), [hit ? 0 : (Math.random() < 0.5 ? -1 : 1) * (S.type === 'roll' ? 0.11 + Math.random() * 0.04 : (0.2 + Math.abs(d) * 0.8) * k), S.ePow], good); call(hit ? 'Combo!' : 'Missed it', hit && !good ? 'But the power was off' : '', 700);
  }
  else if (S.phase === 'power') { S.drive = driveOf(S.pos); S.ePow = S.drive && driven(shotNow()) ? 0 : powErr(S.pos); S.perf = S.pos * MAXP >= 0.955 && S.pos <= FULL; if (comboOn()) { const pc = Math.round(S.pos * MAXP * 100); S.phase = 'one'; S.combo = 0; S.pos = S.mt = 0; S.hold = 0.45; S.top = 0; meterUI(); hud(); return call(pc + '%', S.ePow ? S.ePow < 0 ? 'A little short. Now the combo' : 'Too much! Now the combo' : 'Good power. Now the combo', 650); } S.phase = 'line'; S.top = S.pos; S.hold = 0.1 + Math.max(0, 0.35 - S.pos) * 0.8; S.pos += 0.5; meterUI(); hud(); }
  else if (S.phase === 'line') { if (S.drive && !S.ePow) call('Drive ' + Math.round(S.drive >= 1 ? 110 : 102 + (S.drive - 0.55) / 0.45 * 8) + '%', '', 700); S.eLine = err(Math.min(1, S.pos), 0.5, 1.35); go(shotNow(), [S.eLine, S.ePow], S.eLine === 0 && S.perf); }
}

/* ---------- throwing ---------- */
function go(o, e, pure, far) {
  if (M.mode === 'net') { M.tn++; S.far = !!far; if (o.type === 'one') M.one[M.cur] = M.round; if (!far) Net.send({ t: 'shot', n: M.tn, o, e, pure: !!pure, wind: S.world.wind }); }
  if (M.mode === 'practice') {                                // endless bags: tidy away sunk and fallen ones, and the oldest once the deck is crowded
    const w = S.world, drop = i => { w.bags.splice(i, 1); const m = S.meshes.splice(i, 1)[0]; if (m) { W.sc.remove(m); m.geometry.dispose(); } }; S.last = null; for (let i = w.bags.length - 1; i >= 0; i--) if (w.bags[i].sunk || w.bags[i].inHole || w.bags[i].gone || !Phys.points(w.bags[i])) drop(i); while (w.bags.length > 11) drop(0);
  }
  let tgt = null; if (o.type === 'one' && pure) {              // And 1: go through their best-placed bag on the way to the hole
    let near = 9; S.world.bags.forEach(q => { if (q.owner === M.cur || Phys.points(q) !== 1) return; const [x, t] = Phys.toBoard(...q.c), l = Math.hypot(x, t - B.holeS); if (l < near) { near = l; tgt = q; } });
    if (tgt) { const [x, t] = Phys.toBoard(...tgt.c); o = Object.assign({}, o, { aim: [x, t], loft: 42 }); }
  }
  S.shot = { o, e, pure, tgt, k: 0 }; S.phase = 'swing'; const p = cur(); if (M.mode !== 'practice') p.charge = Math.max(0, p.charge - costOf(o));
  if (o.power) { SND.power(); if (o.power === 'bighole') setHole(true); if (o.power === 'gust') S.sendGust = true; if (isCpu(M.cur)) call(POW[o.power].n, `${cfg(M.cur).name}’s Ultimate`, 1200); }
  hud(); guide();
}
function andOne(b, q) {                                      // their bag gets launched off the side, yours hops into the hole
  S.shot.tgt = null; const [x] = Phys.toBoard(...q.c), sd = x < 0 ? -1 : 1; q.asleep = false; q.still = 0; q.power = null;
  for (let i = 0; i < Phys.NP * 3; i += 3) { q.v[i] = sd * 3.6 - (q.p[i + 2] - q.c[2]) * 9; q.v[i + 1] = 2.5 - sd * (q.p[i] - q.c[0]) * 7; q.v[i + 2] = 0.3 + (q.p[i] - q.c[0]) * 9; }
  const h = Phys.toWorld(0, B.holeS, 0.03), t = 0.46; b.power = 'magnet'; b.stiff = b.hop = b.flip = 0; for (let i = 0; i < Phys.NP * 3; i += 3) { b.v[i] = (h[0] - b.c[0]) / t; b.v[i + 1] = (h[1] - b.c[1]) / t + 4.905 * t; b.v[i + 2] = (h[2] - b.c[2]) / t; }
  Phys.measure(b); Phys.measure(q); SND.land(10); SND.knock(4); buzz([30, 20, 50]); S.shake = 0.35; Arena.flash(W, q.c[0], q.c[1], q.c[2], 0.9); Arena.burst(W, q.c, 40, ['#ffe27a', '#ffffff', '#ff7a1c'], 2, 1.2); call('Knocked off!', '', 700);
}
function release() {
  const { o, e } = S.shot, s = shotSpec(Object.assign({}, o, { home: o.type === 'roll' ? e[1] <= 0.12 : !!S.shot.pure, aim: [o.aim[0] + e[0], o.aim[1] + e[1]] })), b = s.bag(); if (o.type === 'roll') b.soft = e[1] < -0.05;      /* a weak roll stops on top of a bag, a strong one goes over */ Phys.launch(b, { from: from(), vel: s.vel, spin: s.spin, bank: s.bank, nose: s.nose });
  S.world.t = 0; S.world.events.length = 0; S.world.bags.forEach(q => { q.hit = 0; q.tow = 0; q.roll = 0; q.slipped = q.under = q.brush = q.sat = q.soft = false; q.perch = null; q.keep = q.collect = q.air = q.plow = q.n = 0; q.shoved = false; q.ahead = null; }); S.world.bags.push(b); if (o.type === 'one' && S.shot.pure) b.power = 'magnet'; const m = Arena.bagMesh(cfg(M.cur), o.stick, SPSHOT.includes(o.power) ? null : o.power); W.sc.add(m); S.meshes.push(m); S.hand = Arena.handoff(upNow().userData.right, b); Arena.drape(m, Arena.carried(b.p, S.hand, 1), b.load);
  if (S.meshes.length > S.world.bags.length) S.meshes.length = S.world.bags.length;
  M.thrown[M.cur]++; S.bag = b; S.before = live(); S.phase = 'fly'; S.acc = 0; S.ft = 0; S.rec = []; M.gust = null; upNow().userData.right.visible = false; SND.toss(); hud(); W.tp.length = 0; if (S.shot.pure && !isCpu(M.cur)) { Arena.flash(W, b.c[0], 0.02, b.c[2], 2.1); Arena.burst(W, [b.c[0], 0.6, b.c[2]], 34, ['#ffe27a', '#ffffff', '#ff9d2e'], 1.5, 1.3); SND.power(); }
}
function events() {
  for (const e of S.world.events) {
    const c = e.bag.c, at = [c[0], c[1] + 0.02, c[2]];
    if (e.type === 'land') { SND.land(e.v); buzz(18); Arena.burst(W, at, 9, ['#ffffff', '#cfd4dd'], 0.6); }
    if (e.type === 'ground') { SND.ground(e.v); Arena.burst(W, at, 6, ['#8d95a3'], 0.4); }
    if (e.type === 'knock') SND.knock(e.v);
    if (e.type === 'collect') { SND.knock(4); buzz(25); call('Scooped!', '', 600); }
    if (e.type === 'blast') { const o = e.other.c; SND.boom(); SND.land(10); buzz([30, 20, 60]); S.shake = 0.45; S.cheer = Math.max(S.cheer, 1.6); Arena.flash(W, o[0], o[1], o[2], 0.9); Arena.burst(W, o, 46, ['#ffe27a', '#ffffff', '#e0202e'], 2.2, 1.3); call('Knockout!', '', 1000); }
    if (e.type === 'under') { const o = e.other.c; SND.knock(5); SND.land(8); buzz([25, 20, 45]); S.shake = 0.25; S.cheer = Math.max(S.cheer, 1.4); Arena.burst(W, o, 34, ['#ffffff', '#cfe9ff', '#8fd0ff'], 1.7, 1.1); call('Slipped under!', '', 800); }
    if (e.type === 'boom') { SND.boom(); buzz(80); S.shake = 0.5; Arena.burst(W, at, 70, ['#ffd24a', '#ff5b3e', '#fff6df'], 3); }
    if (e.type === 'hole') { SND.hole(); SND.cheer(); buzz([20, 40, 40]); S.cheer = 2.4; Arena.flash(W, at[0], at[1], at[2], 1.5); Arena.burst(W, at, 50, [kit(e.bag.owner, 0).bag, '#ffffff', W.L.main], 1.7, 1.6); if (e.bag === S.bag) call(S.shot.o.type === 'one' ? 'And 1!' : e.bag.slid < 0.14 ? 'Airmail!' : 'In the hole!', '3 points'); }
  } S.world.events.length = 0;
}
function finish() {
  const b = S.bag; S.world.bags.forEach(q => { if (!q.asleep && !q.inHole) { q.asleep = true; q.q.set(q.p); q.v.fill(0); q.vc = [0, 0, 0]; q.sp = 0; } });
  if (b.ground && b.landed && !b.inHole) { const [, s, h] = Phys.toBoard(...b.c); if (h > 0 && s > 0 && s < B.L) { b.gone = true; b.c = [99, 0, 0]; S.meshes[S.world.bags.indexOf(b)].visible = false; } }
  const p = cur(); if (M.mode !== 'practice') p.charge = Math.min(100, p.charge + GAIN); const pt = Phys.points(b), c = cfg(M.cur), now = live(), net = now[M.cur] - S.before[M.cur]; S.last = S.rec; S.lastN = S.world.bags.length;
  if (b.inHole && b.ahead && b.ahead.inHole) call('Both in!', b.ahead.owner === b.owner ? '6 points' : 'Theirs counts for them', 1300);
  if (!b.inHole) { if (net >= 3) call('Pushed it in!', '+' + net); else if (S.shot.pure && pt) call('Pure', 'Perfect release'); else if (pt) call('On the board', '1 point', 900); else call(b.ground && !b.landed ? (Phys.toBoard(...b.c)[1] < 0.2 ? 'Short' : 'Off the deck') : 'Slid off', 'No points', 900); }
  if (M.mode === 'practice') { const t = M.stat; t.n++; t.pts += Math.max(0, net); if (b.inHole) { t.made++; if (++t.run > save.bestRun) { save.bestRun = t.run; store(); } } else t.run = 0; }
  { const id = myId(M.cur); if (id) { gain(id, b.inHole ? XP.hole : pt ? XP.board : 0); if (b.inHole && M.mode !== 'two') M.zb++; } }
  statBag(b, pt); S.big3 = b.inHole || net >= 3;
  if (S.sendGust) { M.gust = 1 - M.cur; S.sendGust = false; }
  S.phase = 'show'; S.low = !b.inHole && !pt && net <= 0 && M.mode !== 'practice'; S.lowS = false; S.wait = b.inHole || net >= 3 ? 2.1 : S.low ? 2.2 : 0.95; S.happy = pt > 0 || net > 0; S.big2 = b.inHole || net >= 3; hud();
}
function next() {
  setHole(false); if (M.mode === 'practice') return turn();
  const o = 1 - M.cur; if (M.thrown[o] < 4 && M.thrown[o] <= M.thrown[M.cur]) M.cur = o; else if (M.thrown[M.cur] >= 4) { if (M.thrown[o] < 4) M.cur = o; else return endRound(); }
  const big = S.big3; turn();
  if (M.mode === 'cpu' && !isCpu(M.cur) && canTaunt(1) && Math.random() < (big ? 0.4 : 0.08)) startTaunt(1, Math.random() * TAUNTS.length | 0);
}
/* Zello: a little for playing, most of it for winning, 1 for each of your bags in the hole. Practice pays nothing, and two people on one phone only get the fee for playing. */
function payday(w) {
  const k = M.ppr ? 1 : (M.to || save.to) / 21, i = M.stage, L = [['for playing', Math.round(8 * k)]]; if (M.mode === 'practice') return;
  if (M.mode !== 'two') { if (w === (M.mode === 'net' ? myTeam() : 0)) L.push(['for the win', Math.round((M.ppr ? 20 + 3 * i : M.mode === 'net' ? 60 : { easy: 30, pro: 45, legend: 60 }[save.level] || 30) * k)]); if (M.zb) L.push(['for bags in the hole', M.zb]); if (M.ppr && w === 0 && (M.co ? !duoDone(i) : i >= cleared())) L.push(['for clearing it the first time', 60 + 15 * i]); }
  if (M.rkd && M.rkd.zx) L.push([`for reaching ${TIERS[M.rkd.r.t]}`, M.rkd.zx]);
  M.zl = L; save.zx = (save.zx | 0) + L.reduce((n, q) => n + q[1], 0); store();
}
const zelHTML = () => M.zl ? `<p class="zg">${COIN}<b>+${zf(M.zl.reduce((n, q) => n + q[1], 0))} Zello</b><small>${M.zl.map(q => q[1] + ' ' + q[0]).join(', ')}. You have ${zf(zello())}.</small></p>` : '';
/* ---------- the result of a stage: banner, both players, Zello, level and what comes next ---------- */
async function bust(cv, c, win) {                            // a player from the waist up, cheering or gutted, on a clear background
  const a = Character.build(Object.assign({}, c), { tex: 1024 }), u = a.userData, sc = new T.Scene(), W2 = 420, H2 = 420, cm = new T.PerspectiveCamera(20, 1, 0.1, 30); sc.add(a, new T.HemisphereLight('#ffffff', '#6a6470', 1.6)); sc.environment = W.env; if (u.right) u.right.visible = false; a.rotation.y = 0;
  for (let i = 0; i < 40; i++) { const m = u.art && u.art.m; if (!cv.isConnected) break; if (!m || m.visible && m.material.map && m.material.map.done !== false) { if (i > 1) break; } await new Promise(r => setTimeout(r, 90)); }
  if (!cv.isConnected) return Character.dispose(a); const how = win ? 'party' : 'sad'; for (let i = 0; i < 20; i++) Character.pose(a, how, 0.049); a.position.y = 0; a.updateMatrixWorld(true);
  const top = Math.max(1.05, u.J.head.getWorldPosition(V3()).y + 0.62), span = top * 0.8, y = top - span / 2; cm.position.set(0, y, -span / 2 / Math.tan(Math.PI / 18)); cm.lookAt(0, y, 0); cm.updateMatrixWorld(); if (u.art) Art.face(a, cm);
  const rt = new T.WebGLRenderTarget(W2, H2, { samples: 4 }); rt.texture.colorSpace = T.SRGBColorSpace; const b = new Uint8Array(W2 * H2 * 4), col = new T.Color(), al = R.getClearAlpha(), need = R.shadowMap.needsUpdate; R.getClearColor(col); R.shadowMap.needsUpdate = false; R.setRenderTarget(rt); R.setClearColor('#0a1c40', 0); R.clear(); R.render(sc, cm); R.readRenderTargetPixels(rt, 0, 0, W2, H2, b); R.setRenderTarget(null); R.setClearColor(col, al); R.shadowMap.needsUpdate = need; rt.dispose();
  cv.width = W2; cv.height = H2; const g = cv.getContext('2d'), d = g.createImageData(W2, H2); for (let r = 0; r < H2; r++) d.data.set(b.subarray((H2 - 1 - r) * W2 * 4, (H2 - r) * W2 * 4), r * W2 * 4); g.putImageData(d, 0, 0); cv.classList.add('in'); Character.dispose(a); Art.trim(inUse());
}
const STAR = (x, y, s, r = 0) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0-20L6-7 20-5 10 5 12 19 0 12-12 19-10 5-20-5-6-7z"/>`, BOOM = (x, y, r, c) => `<g class="bm" stroke="${c}" stroke-width="3" stroke-linecap="round">${Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283, k = i % 2 ? 0.72 : 1; return `<path d="M${(x + Math.cos(a) * r * 0.35).toFixed(1)} ${(y + Math.sin(a) * r * 0.35).toFixed(1)}L${(x + Math.cos(a) * r * k).toFixed(1)} ${(y + Math.sin(a) * r * k).toFixed(1)}"/>`; }).join('')}</g>`;
const banner = (won, title, score) => { const g = won ? ['#fff3b0', '#ffc93d', '#c97f12', '#7a4408'] : ['#dfe8f5', '#9fb2cc', '#5f7393', '#27364f'], leaf = s => `<g transform="translate(${s < 0 ? 42 : 678} 118) scale(${s} 1)" fill="${g[1]}" stroke="${g[3]}" stroke-width="2">${[0, 1, 2, 3].map(i => `<ellipse cx="${-4 + i * 5}" cy="${20 - i * 21}" rx="6" ry="13" transform="rotate(${-42 + i * 14} ${-4 + i * 5} ${20 - i * 21})"/><ellipse cx="${16 + i * 5}" cy="${16 - i * 21}" rx="6" ry="13" transform="rotate(${38 + i * 6} ${16 + i * 5} ${16 - i * 21})"/>`).join('')}</g>`;
  return `<svg class="bnr" viewBox="0 0 720 262" role="img" aria-label="${won ? 'Victory' : 'Defeat'}, ${score}. ${esc(title)}"><defs><linearGradient id="rsG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset=".45" stop-color="${g[1]}"/><stop offset="1" stop-color="${g[2]}"/></linearGradient><linearGradient id="rsR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${won ? '#e8443c' : '#5b6f95'}"/><stop offset="1" stop-color="${won ? '#8f1518' : '#2b3a5c'}"/></linearGradient><path id="rsP" d="M96 206Q360 156 624 206"/></defs>
  ${won ? BOOM(150, 48, 44, '#ffd76a') + BOOM(588, 46, 40, '#ff9ad0') + BOOM(214, 22, 20, '#8fe0ff') : ''}<g fill="url(#rsG)" stroke="${g[3]}" stroke-width="2.500" stroke-linejoin="round">${won ? STAR(112, 92, 0.8, -18) + STAR(160, 66, 1.05, -12) + STAR(218, 60, 1.15, -8) + STAR(502, 60, 1.15, 8) + STAR(560, 66, 1.05, 12) + STAR(608, 92, 0.8, 18) : ''}<path d="M262 88c-26 2-46-8-58-28 18 6 30 5 40 1-16-4-26-13-32-26 16 9 32 11 50 9z"/><path d="M458 88c26 2 46-8 58-28-18 6-30 5-40 1 16-4 26-13 32-26-16 9-32 11-50 9z"/></g>${leaf(1)}${leaf(-1)}
  <path d="M252 14Q360 2 468 14L448 104Q360 114 272 104z" fill="url(#rsR)" stroke="${g[1]}" stroke-width="5" stroke-linejoin="round"/><text x="360" y="58" class="v1" fill="url(#rsG)" stroke="${g[3]}">${won ? 'Victory!' : 'Defeat'}</text><text x="360" y="88" class="v2">${score}</text>
  <g stroke="${g[3]}" stroke-width="3" stroke-linejoin="round"><path d="M70 164L8 180l28 32-22 38 104-22z" fill="${g[2]}"/><path d="M650 164l62 16-28 32 22 38-104-22z" fill="${g[2]}"/><path d="M52 152Q360 88 668 152L656 238Q360 178 64 238z" fill="url(#rsG)"/><path d="M62 162Q360 99 658 162M72 226Q360 168 648 226" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/></g>
  <text class="v3" fill="${won ? '#fff6c8' : '#ffffff'}" stroke="${g[3]}" style="font-size:${Math.min(76, 1090 / title.length)}px"><textPath href="#rsP" startOffset="50%" text-anchor="middle">${esc(title)}</textPath></text></svg>`; };
const MEDAL = '<svg class="mdl" viewBox="0 0 48 60" role="img" aria-label="Higher average"><path d="M15 34l-7 22 9-4 5 8 4-22zM33 34l7 22-9-4-5 8-4-22z" fill="#e09a1c" stroke="#7a4408" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="22" r="19" fill="#ffc93d" stroke="#7a4408" stroke-width="2.500"/><circle cx="24" cy="22" r="13" fill="#ffe48f" stroke="#c97f12" stroke-width="2"/><path d="M24 12l3 6.500 7 .8-5.200 4.700 1.500 7L24 27.500 17.700 31l1.500-7-5.200-4.700 7-.8z" fill="#e09a1c"/></svg>';
const shield = (d, won) => { const g = won ? ['#fff0a8', '#f2b32e', '#a86a10', '#5a3206'] : ['#dfe8f5', '#9fb2cc', '#5f7393', '#27364f'], big = d.up === 2 ? 'Rank up' : d.n ? (d.n > 0 ? '+' : '−') + Math.abs(d.n) + ' LP' : 'Series', sm = d.up === 2 || !d.n ? rankName(d.r) : 'Rank points'; return `<svg class="shd" viewBox="0 0 150 130" role="img" aria-label="${big}, ${sm}"><g fill="${g[1]}" stroke="${g[3]}" stroke-width="1.500">${[-1, 1].map(s => `<g transform="translate(75 0) scale(${s} 1)">${[0, 1, 2, 3, 4].map(i => `<ellipse cx="${66 - i * 1.5}" cy="${34 + i * 16}" rx="5" ry="10" transform="rotate(${-34 + i * 16} ${66 - i * 1.5} ${34 + i * 16})"/>`).join('')}</g>`).join('')}</g><path d="M75 5c17 13 34 15 51 15 2 45-10 77-51 98C34 97 22 65 24 20c17 0 34-2 51-15z" fill="${g[1]}" stroke="${g[3]}" stroke-width="3" stroke-linejoin="round"/><path d="M75 15c14 10 28 12 42 13 1 36-9 61-42 79-33-18-43-43-42-79 14-1 28-3 42-13z" fill="${g[0]}" stroke="${g[2]}" stroke-width="2"/><text x="75" y="56" class="s1">${big}</text><text x="75" y="73" class="s2">${sm}</text><path d="M18 86l12 1v-7q45 8 90 0v7l12-1-8 12 8 13-14-1v-5q-43 8-86 0v5l-14 1 8-13z" fill="${g[1]}" stroke="${g[3]}" stroke-width="2.500" stroke-linejoin="round"/><text x="75" y="101" class="s2">${won ? 'Win' : 'Loss'}</text></svg>`; };
const BI = { next: '<path d="M4 12h15M13 5l7 7-7 7"/>', redo: '<path d="M20 5v5h-5M19.400 10A8 8 0 1 0 20 14"/>', list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>', home: '<path d="M3 11l9-8 9 8M6 9v11h12V9"/>', back: '<path d="M8 5L4 9l4 4M4 9h10a6 6 0 0 1 0 12H9"/>', bump: '<path d="M4 11V8a2 2 0 0 1 4 0M8 10V6.500a2 2 0 0 1 4 0V10M12 10V7a2 2 0 0 1 4 0v4M16 10a2 2 0 0 1 4 0v4c0 4-3 7-7 7s-9-2-9-7v-3h8"/>', room: '<circle cx="8.500" cy="8" r="3.500"/><path d="M2 20c.5-5 3-7 6.500-7s6 2 6.500 7M16 5a3.500 3.500 0 0 1 0 6.500M18 14c2 .8 3.200 2.700 3.500 5.500"/>' }, bi = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${BI[k]}</svg>`;
const CHIP = { 'for playing': 'Playing', 'for the win': 'Win', 'for bags in the hole': 'Bags in hole', 'for clearing it the first time': 'First clear' };
function resultSheet({ won, title, you, them, me, foe, btns, note = '', t = 0, mid = '', lose = !won }) {
  M.reshow = () => resultSheet({ won, title, you, them, me, foe, btns, note, t, mid, lose }) || M.bind && M.bind();
  const avg = t => M.rp[t] / Math.max(1, M.round), A = avg(t), B2 = avg(1 - t), rd = M.rkd, sum = (M.zl || []).reduce((n, q) => n + q[1], 0), ids = Object.keys(M.gain), id = ids[0];
  const side = (n, v, best, k) => `<div class="rp ${k}${best ? ' best' : ''}"><canvas id="rs${k}" width="420" height="420" aria-hidden="true"></canvas><div><small>${esc(n)}</small><b>${v.toFixed(1)}</b></div>${best ? MEDAL : ''}</div>`;
  sheet('over', `<div class="res ${won ? 'won' : 'lost'}">${won && !calm ? `<div class="cft" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37 + 11) % 100}%;background:${['#ff5fa8', '#4fd0ff', '#ffd34d', '#6fe07a', '#ff8a3c'][i % 5]};animation-delay:${-(i * 0.43 % 5).toFixed(2)}s;animation-duration:${(4 + i % 4 * 0.7).toFixed(1)}s"></i>`).join('')}</div>` : ''}${banner(won, title, `${M.pl[t].score} to ${M.pl[1 - t].score}`)}
  <div class="rbox"><div class="rps">${side(you, A, A >= B2, 'a')}<span>Points per round</span>${side(them, B2, B2 > A, 'b')}</div>
  ${M.zl ? `<div class="rz${rd ? ' rk' : ''}"><div class="tkt"><b>+${zf(sum)}</b><small>Zello</small>${COIN}${COIN}${COIN}</div><div><p>${M.zl.map(q => `<span>${CHIP[q[0]] || esc(q[0].replace(/^for /, ''))} <u>+${zf(q[1])}</u></span>`).join('')}</p><strong>You have <u>${zf(zello())} Zello</u></strong></div>${rd ? shield(rd, won) : ''}</div>` : ''}${rd ? rankCard(rd.r, rd) : ''}${mid}
  ${ids.map(q => `<div class="rl2"><h3>${M.ups[q] ? 'Level up! ' : ''}+${M.gain[q]} XP</h3>${lvPanel(q)}</div>`).join('')}${note}<div class="rbt">${btns.map(([b, l, i, c]) => `<button id="${b}" class="${c || ''}">${i === 'next' ? '' : bi(i)}${esc(l)}${i === 'next' ? bi(i) : ''}</button>`).join('')}${id ? `<button id="rsBack" class="lo" ${ids.some(q => SK.some(k => levelOf(q).up[k])) ? '' : 'hidden'}>${bi('back')}Take level points back</button>` : ''}</div></div></div>`);
  $('sheet').style.background = 'linear-gradient(#0a2468a6,#0a2468cc)'; if (id) $('rsBack').onclick = () => { SND.tap(); ids.forEach(q => spend(q, 'reset')); $('rsBack').hidden = true; }; bust($('rsa'), me, !lose); bust($('rsb'), foe, lose);
}

/* A regular match, against the computer, a friend on this phone, or people online. Your side is always on the left. */
function matchOver(w) {
  const net = M.mode === 'net', two = M.mode === 'two', t = two ? w : myTeam(), won = two || w === t, side = q => M.fmt > 1 ? 'Team ' + captain(q).name : cfg(q).name, seat = net ? Math.max(0, M.own[t].indexOf(M.meIdx)) : 0;
  const btns = [...(two ? [['again', 'Rematch', 'redo', 'big']] : [['sFind', 'Find new match', 'next', 'big'], ['again', 'Rematch', 'redo']]), ...(two ? [] : [['sRank', 'Rankings', 'list']]), ...(net && !M.solo ? [['room', 'Back to the room', 'room']] : []), ['toHome', 'Main menu', 'home'], ['gg', 'Fist bump', 'bump', 'lo']];
  M.bind = () => {
    if ($('sFind')) $('sFind').onclick = () => { wake(); if (net) { goHome(); return openOnline(); } const mine = save.team[0].slice(0, M.fmt), F = Character.PRESETS.map(p => p.id).filter(id => !mine.includes(id) && !save.team[1].includes(id)).sort(() => Math.random() - 0.5); save.team[1] = save.team[1].map((id, i) => F[i] || id); if (new Set(save.team.flat()).size < 4) { const all = Character.PRESETS.map(p => p.id), used = new Set([...save.team[0], ...save.team[1].slice(0, M.fmt)]); save.team[1] = save.team[1].map((id, i) => i < M.fmt ? id : used.has(id) ? all.find(q => !used.has(q)) : id); } touchPref(); closeSheet(); S.cheer = 0; newMatch(M.mode); };
    $('again').onclick = () => { if (net) return again(); closeSheet(); S.cheer = 0; newMatch(M.mode); }; if ($('sRank')) $('sRank').onclick = () => openProfile(net ? M.mineIds[0] : M.pl[0].ids[0]); if ($('room')) $('room').onclick = drawLobby; $('toHome').onclick = goHome; $('gg').onclick = () => { $('sheet').hidden = true; startBump(); };
    if (net && M.solo) { $('again').disabled = true; $('gg').hidden = true; }
  };
  resultSheet({ won, t, lose: w !== t, title: two ? side(w) + (M.fmt > 1 ? ' wins!' : ' wins!') : `${M.ranked ? 'Ranked ' : ''}${M.fmt}v${M.fmt} ${M.ranked ? '' : 'match '}complete!`, you: M.fmt > 1 ? captain(t).name : cfg(t).name, them: M.fmt > 1 ? captain(1 - t).name : cfg(1 - t).name, me: kit(t, seat), foe: kit(1 - t, 0), mid: (M.ranked && M.guard && !won ? '<p>Someone left this match, so the loss does not cost you any rank points.</p>' : '') + mvpHTML(), btns }); M.bind();
}
function duoOver(w) {                                        // the same, for two friends online: the host picks what comes next
  const i = M.stage, won = w === 0, last = i === STAGES - 1, H = Net.hosting && !M.solo, avg = t => (M.rp[t] / Math.max(1, M.round)).toFixed(1), them = 'Team ' + captain(1).name; if (won && !duoDone(i)) { save.duo |= 1 << i; store(); pushLv(); }
  if (H && lobby) { lobby.stage = won && !last ? i + 1 : i; tellLobby(); }
  const nx = duoFoes(Math.min(i + 1, STAGES - 1)).map(c => c.name).join(' and ');
  resultSheet({ won, title: won ? last ? 'Champions!' : `Stage ${i + 1} cleared!` : `Stage ${i + 1} lost`, you: 'You', them: captain(1).name, me: kit(0, Math.max(0, M.own[0].indexOf(M.meIdx))), foe: kit(1, 0), note: M.solo ? '<p>Your friend left, so start a new match to keep going together.</p>' : H ? '' : `<p role="status">Waiting for ${esc(M.names[0] || 'the host')} to pick the next stage.</p>`,
    btns: [...(H ? [...(won && !last ? [['sNext', `Stage ${i + 2}: ${nx}`, 'next', 'big']] : []), ['again', won ? 'Play this stage again' : 'Try again', 'redo', won && !last ? '' : 'big']] : []), ...(M.solo ? [] : [['room', 'Match room', 'room']]), ['toHome', 'Main menu', 'home']] });
  M.bind = () => {const play = k => () => { if (!lobby) return goHome(); lobby.stage = k; lobby.players.forEach(p => p.ready = true); startNet(); }; if ($('sNext')) $('sNext').onclick = play(i + 1); if ($('again')) $('again').onclick = play(i); if ($('room')) $('room').onclick = drawLobby; $('toHome').onclick = goHome; }; M.bind();
}
function stageOver(w) {                                      // cleared or not, what each side averaged, and where to go next
  if (M.co) return duoOver(w);
  const i = M.stage, won = w === 0, first = won && i >= cleared(), last = i === STAGES - 1; if (first) { save.stage = i + 1; store(); pushLv(); }
  resultSheet({ won, title: won ? last ? 'Champion!' : `Stage ${i + 1} cleared!` : `Stage ${i + 1} lost`, you: charOf(M.pl[0].ids[0]).name, them: charOf(M.pl[1].ids[0]).name, me: kit(0, 0), foe: kit(1, 0), btns: [...(won && !last ? [['sNext', `Stage ${i + 2}: ${foe(i + 1).name}`, 'next', 'big']] : []), ['sAgain', won ? 'Play this stage again' : 'Try again', 'redo', won && !last ? '' : 'big'], ['sList', 'All stages', 'list'], ['toHome', 'Main menu', 'home']] });
  M.bind = () => {if ($('sNext')) $('sNext').onclick = () => startStage(i + 1); $('sAgain').onclick = () => startStage(i); $('sList').onclick = openStages; $('toHome').onclick = goHome; }; M.bind();
}
function openStages() {
  const at = cleared(), me = charOf(save.team[0][0]), cur = Math.min(at, STAGES - 1);
  sheet('stages', head('Single player') + `<p>Beat every player in the arena. Each stage, your opponent scores more points per round (PPR).</p><div class="pl"><b>You: ${esc(me.name)}</b><button id="sWho">Change</button></div><div class="list"><button class="primary" id="sGo">${at >= STAGES ? 'All stages cleared. Play the final again' : `Play stage ${at + 1}: ${esc(foe(at).name)}`}</button>${Net.available ? '<button id="sDuo">Team up with a friend online</button>' : ''}</div><div id="stages">${LADDER.map((id, i) => { const c = foe(i), no = i > at; return `<button data-i="${i}" class="${i < at ? 'won' : i === at ? 'now' : ''}" ${no ? 'disabled' : ''} aria-label="Stage ${i + 1}, ${esc(c.name)}, ${stagePPR(i).toFixed(1)} points per round${no ? ', locked' : i < at ? ', cleared' : ''}"><em>${i + 1}</em><img alt="" src="${Art.icon(c)}"><span><b>${esc(c.name)}</b><small>First to ${stageTo(i)}</small></span><i>${stagePPR(i).toFixed(1)}<small>PPR</small></i><svg viewBox="0 0 24 24" aria-hidden="true">${no ? '<path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5z"/>' : i < at ? '<path d="M5 12.500l5 5 9-11"/>' : '<path d="M8 5l11 7-11 7z"/>'}</svg></button>`; }).join('')}</div>`);
  $('sGo').onclick = () => { wake(); startStage(cur); }; $('sWho').onclick = () => { slot = [0, 0]; openChars(); }; if ($('sDuo')) $('sDuo').onclick = () => { wake(); room.ch = 'co'; openOnline(); }; $('stages').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { wake(); startStage(+b.dataset.i); } };
}
function endRound() {
  const p = live(), d = p[0] - p[1]; M.rp[0] += p[0]; M.rp[1] += p[1]; statRound(p); [0, 1].forEach(t => { const z = npcOf(t); if (z) z.got += p[t]; }); const w = d > 0 ? 0 : 1; if (d) { M.pl[w].score += Math.abs(d); M.first = w; } S.phase = 'round'; S.wait = 3.2; hud();
  if (d) call(`${M.fmt > 1 ? 'Team ' + captain(w).name : cfg(w).name} +${Math.abs(d)}`, `${p[0]} to ${p[1]}, difference scores`, 2400); else call('Wash', `${p[0]} each cancels out`, 2400);
}
function afterRound() {
  const w = M.pl.findIndex(p => p.score >= (M.to || save.to)); if (w < 0) { M.round++; if (M.fmt > 1) { $('fade').classList.add('on'); setTimeout(() => $('fade').classList.remove('on'), 260); } S.lastCur = ''; return newRack(); }
  S.phase = 'over'; M.cur = w; if (!M.paid) { M.paid = true; M.pl.forEach((p, t) => new Set(p.ids.map((_, i) => myId(t, i)).filter(Boolean)).forEach(id => gain(id, XP.done + (t === w ? XP.win : 0)))); matchDone(w); payday(w); if (Object.keys(M.gain).length || M.rkd) pushLv(); if (Net.hosting && !M.solo) pub(); } place(); actors.forEach(a => { if (a.userData.near) a.userData.face = Math.PI + (a.userData.team ? 0.25 : -0.25); }); S.cheer = 99; hud(); if (!S.won) { S.won = true; SND.cheer(); if (M.mode === 'cpu' && w === 0) { save.wins++; store(); } } if (M.ppr) return stageOver(w);
  matchOver(w);
}

/* ---------- fist bump: both throwers walk out in front of the board and meet ---------- */
function startBump(far) {
  if (M.pl.length < 2 || !['aim', 'cpu', 'round', 'over'].includes(S.phase)) return; if (M.mode === 'net' && far !== true) Net.send({ t: 'bump' }); const pair = [upNow(0), upNow(1)], meet = [-0.02, -0.95];
  S.bump = { back: S.phase, wait: S.wait, t: 0, pair: pair.map((a, i) => {
    const u = a.userData, home = [a.position.x, a.position.z, a.rotation.y], f = i ? Math.PI / 2 : -Math.PI / 2, keep = JSON.stringify(u.R), t = u.t; u.right.visible = false; u.stack.forEach(m => m.visible = false);
    a.rotation.y = f; a.position.set(0, 0, 0); Character.pose(a, 'bump', 10, 1); a.updateMatrixWorld(true); const h = u.J.f2R.getWorldPosition(new T.Vector3()); const R0 = JSON.parse(keep); for (const j in R0) Object.assign(u.R[j], R0[j]); u.t = t;
    a.position.set(home[0], 0, home[1]); a.rotation.y = home[2]; return { a, home, f, y: h.y, to: [meet[0] + (i ? 0.028 : -0.028) - h.x, meet[1] - h.z] };
  }) }; S.phase = 'bump'; hud(); guide();
}
function stepBump(dt) {
  const b = S.bump, W1 = 0.95, HIT = 1.4, OUT = 2.15, END = 3.0; const was = b.t; b.t += dt; const t = b.t;
  b.pair.forEach(({ a, home, f, to }) => {
    const go = t < W1 ? t / W1 : t < OUT ? 1 : Math.max(0, 1 - (t - OUT) / (END - OUT)), k = go * go * (3 - 2 * go), dx = to[0] - home[0], dz = to[1] - home[1], head = Math.atan2(-dx, -dz);
    a.position.set(home[0] + dx * k, 0, home[1] + dz * k); const want = t < W1 * 0.8 ? head : t < OUT ? f : t < END - 0.25 ? head + Math.PI : home[2]; let d = want - a.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); a.rotation.y += d * Math.min(1, dt * 11);
    if (t < W1 || t > OUT) Character.pose(a, 'walk', dt); else Character.pose(a, 'bump', dt, t < HIT ? Math.max(0, (t - W1 - 0.12) / (HIT - W1 - 0.12)) : Math.max(0.25, 1 - (t - HIT - 0.18) * 2.4));
  });
  if (was < HIT + 0.04 && t >= HIT + 0.04) { SND.fist(); buzz([25, 30, 25]); S.cheer = Math.max(S.cheer, 1.8); SND.cheer(); Arena.burst(W, [-0.02, b.pair[0].y, -0.95], 26, ['#ffffff', kit(0, 0).bag, kit(1, 0).bag], 0.9); const pay = M.bumped < M.round && b.back !== 'over'; if (pay) { M.bumped = M.round; } call('Respect', '', 1100); }
  if (t >= END) { S.phase = b.back; S.wait = Math.max(0.6, b.wait || 0); S.bump = null; place(); if (S.phase === 'over') { actors.forEach(a => { if (a.userData.near) a.userData.face = Math.PI; }); $('sheet').hidden = false; } hud(); guide(); }
}

/* ---------- taunts: turn on your opponent, say your piece, get an answer ---------- */
const tauntTeam = () => M.mode === 'two' ? 1 - M.cur : myTeam();       // only the side that is waiting can taunt
const canTaunt = (t = tauntTeam()) => !!M && M.pl.length > 1 && M.cur !== t && ['aim', 'cpu'].includes(S.phase) && M.brag[t] !== M.round && has(t, TAUNT);
const jit = t => !!M.press[t] && calmOf(cfg(t)) < 1;           // a taunt only shows if the headphones let some of it through
function nervous(t) { M.brag[t] = M.round; M.press[1 - t] = true; M.pl[t].charge = Math.max(0, M.pl[t].charge - TAUNT); }
const myTeam = () => M.mode === 'net' ? (M.own[1].includes(Net.me) ? 1 : 0) : M.mode === 'cpu' ? 0 : M.cur;
/* Anyone wearing headphones can turn them up when a taunt lands: 20% of the bar, and the nerves are gone. */
const headphones = c => !!c && [1, 7, 13].includes(c.art);
const canEars = (t = M && M.cur) => !!M && M.pl.length > 1 && jit(t) && M.cur === t && (S.phase === 'aim' || S.phase === 'taunt' && S.tnt.team !== t && S.tnt.back === 'aim') && headphones(cfg(t)) && has(t, EARS);
function ears(t = M.cur, far) {
  if (!far && !isCpu(t) && !canEars(t)) return; M.press[t] = false; M.pl[t].charge = Math.max(0, M.pl[t].charge - EARS); if (M.mode === 'net' && !far) Net.send({ t: 'ears', r: M.round, team: t }); SND.power();
  if (S.phase === 'taunt' && S.tnt.team !== t) { S.tnt.deaf = true; S.tnt.t = Math.max(S.tnt.t, 1.7); S.tnt.re = ['shrug', 'What? Can’t hear you.']; } else call('Headphones on', `${cfg(t).name} can’t hear the taunt`, 1500); hud(); guide();
}
const lines = () => (save.line ? [['point', save.line]] : []).concat(TAUNTS);
function startTaunt(t, i, list = TAUNTS, re, far) {
  if (!canTaunt(t)) return; $('taunts').hidden = true; const a = upNow(t), b = upNow(1 - t), first = true;
  S.tnt = { back: S.phase, wait: S.wait, t: 0, a, b, say: list[i], re: COMEBACK[re === undefined ? Math.random() * COMEBACK.length | 0 : re], first, team: t }; if (M.mode === 'net' && !far) Net.send({ t: 'taunt', r: M.round, team: t, pose: list[i][0], text: list[i][1], re: COMEBACK.indexOf(S.tnt.re) }); [a, b].forEach(q => { q.userData.right.visible = false; q.userData.stack.forEach(m => m.visible = false); q.userData.t = 0; });
  nervous(t); S.phase = 'taunt'; S.big3 = false; if (calmOf(cfg(1 - t)) >= 1) { S.tnt.deaf = true; S.tnt.re = ['shrug', 'What? Can’t hear you.']; } else if ((M.mode === 'net' && !M.solo ? bot(1 - t) && Net.hosting : isCpu(1 - t)) && headphones(cfg(1 - t)) && has(1 - t, EARS) && Math.random() < 0.7) S.tnt.block = true; hud(); guide(); SND.tap();
}
function bubble(id, a, text) { const e = $(id); if (!text) { e.hidden = true; return; } e.hidden = false; if (e.textContent !== text) e.textContent = text; const v = a.userData.J.head.getWorldPosition(V3()); v.y += 0.6; v.project(cam); const w = e.offsetWidth / 2 + 6; e.style.left = clamp((v.x * 0.5 + 0.5) * sw, w, sw - w) + 'px'; e.style.top = Math.max(e.offsetHeight + 84, (0.5 - v.y * 0.5) * sh) + 'px'; }
function stepTaunt(dt) {
  const q = S.tnt; q.t += dt; if (q.block && q.t > 1.6) { q.block = false; ears(1 - q.team); } const turnTo = (a, w) => { const d = w - a.rotation.y; a.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 8); }, f = a => a.userData.team ? 1.15 : -1.15;
  turnTo(q.a, f(q.a)); turnTo(q.b, f(q.b) * 0.85); { const A = q.a.userData, B = q.b.userData; A.talk = q.t > 0.25 && q.t < 1.9; B.talk = q.t > 1.7 && q.t < 2.9; A.mood = q.t > 2 ? 'half' : ''; B.mood = q.t > 0.7 && q.t < 1.5 ? 'angry' : ''; } Character.pose(q.a, q.t < 2 ? q.say[0] : 'stand', dt); Character.pose(q.b, q.t < 1.5 ? 'stand' : q.re[0], dt);
  bubble('sayA', q.a, q.t > 0.25 && q.t < 2.3 ? q.say[1] : ''); bubble('sayB', q.b, q.t > 1.7 ? q.re[1] : ''); if (q.t > 0.4 && !q.oo) { q.oo = 1; S.cheer = Math.max(S.cheer, 1); Sound.play('cheer', 0.22, { room: 0.6, rate: 0.9 }); }
  if (q.t > 3.1) { [q.a, q.b].forEach(a => { a.userData.talk = false; a.userData.mood = ''; }); bubble('sayA'); bubble('sayB'); S.phase = q.back; S.wait = Math.max(0.6, q.wait || 0); S.tnt = null; place(); hud(); guide(); if (q.deaf) call('Headphones on', `${cfg(1 - q.team).name} can’t hear the taunt`, 1500); else if (q.first) call('Nervous!', calmOf(cfg(1 - q.team)) ? `${cfg(1 - q.team).name}’s headphones block ${Math.round(calmOf(cfg(1 - q.team)) * 100)}% of it` : `${cfg(1 - q.team).name}’s meter runs faster this round`, 1500); }
}
/* ---------- disappointed: the button, and the same reaction on its own after a throw that scores nothing ---------- */
const UPSET = ['Aw, man!', 'Dang it!', 'Not again!', 'So close!', 'I had that!', 'Come on!'], sadKey = () => M.round + ':' + M.thrown;
const canSad = t => M && M.pl.length > 1 && ['aim', 'cpu', 'round'].includes(S.phase) && M.sad[t] !== sadKey();      // once between throws
function startSad(t, i = Math.random() * UPSET.length | 0, far) {
  if (!canSad(t)) return; M.sad[t] = sadKey(); $('taunts').hidden = true; const a = upNow(t); S.sad = { back: S.phase, wait: S.wait, t: 0, a, say: UPSET[i] || UPSET[0], team: t }; if (M.mode === 'net' && !far) Net.send({ t: 'sad', team: t, i });
  a.userData.right.visible = false; a.userData.stack.forEach(m => m.visible = false); a.userData.t = 0; S.phase = 'react'; sadSound(); hud(); guide();
}
const sadSound = () => { tone(392, 0.22, 0.12, 349, 'triangle'); tone(330, 0.24, 0.12, 294, 'triangle', 0.22); tone(262, 0.5, 0.13, 175, 'triangle', 0.46); };
function stepSad(dt) {
  const q = S.sad; q.t += dt; const d = -q.a.rotation.y; q.a.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 9); Character.pose(q.a, 'sad', dt); bubble('sayA', q.a, q.t > 0.25 && q.t < 2 ? q.say : '');
  if (q.t > 2.2) { bubble('sayA'); S.phase = q.back; S.wait = Math.max(0.6, q.wait || 0); S.sad = null; place(); hud(); guide(); }
}
function openTaunts() {
  const e = $('taunts'); if (!e.hidden) { e.hidden = true; return; } e.innerHTML = lines().map(([, t], i) => `<button data-i="${i}">${esc(t)}</button>`).join('') + `<button data-w>${save.line ? 'Change your line' : 'Write your own'}</button>`; e.hidden = false;
  e.onclick = v => { const b = v.target.closest('button'); if (!b) return; if (b.dataset.i) return startTaunt(tauntTeam(), +b.dataset.i, lines()); e.hidden = true; sheet('line', head('Your taunt') + `<label class="opt" for="ln">What do you say?<input type="text" id="ln" maxlength="36" autocomplete="off" value="${esc(save.line)}"></label><div class="list"><button class="primary" id="lnS">Save taunt</button></div>`); $('lnS').onclick = () => { save.line = $('ln').value.trim(); store(); closeSheet(); }; };
}

/* ---------- computer player: tries real simulated throws and keeps the best ---------- */
const w1 = () => S.world.bags.some(b => Phys.points(b) === 1 && b.owner === M.cur);   // it only drives when a bag of its own can ride in
/* In a stage the opponent is held to its PPR. For each bag it draws a result (in, on the board, or off) with odds that
   average out to the target, then tries real simulated throws until one ends that way, and throws exactly that. */
function thinkStage() {
  const t = M.cur, np = npcOf(t), goal = np ? np.ppr : M.ppr, debt = np ? np.owed - np.got : M.owed - M.rp[1];
  if (!S.ai) {
    S.world.bags.forEach(q => { q.hit = 0; q.tow = 0; q.roll = 0; q.slipped = q.under = q.brush = q.sat = q.soft = false; q.perch = null; q.keep = q.collect = q.air = q.plow = q.n = 0; q.shoved = false; q.ahead = null; });
    const base = goal * (M.press[t] ? 0.8 : 1) / 4, q = clamp(base + clamp((debt - live()[t]) * 0.14, -0.4, 0.4), 0.3, 2.85), a = clamp(0.12 + (q - 0.75) / 1.75 * 0.65, 0.04, 0.93), b = clamp(q - 3 * a, 0, 1 - a), r = Math.random(), want = r < a ? 3 : r < a + b ? 1 : 0;
    S.ai = { n: 0, best: null, want, base, ult: want === 3 && powered(t) && Math.random() < 0.7, air: has(t, SKILL) && Math.random() < 0.4 };
  }
  const A = S.ai; if (A.job && !runSim(A.job, 5)) return;
  if (A.job) {
    const { w, b, o } = A.job, pt = Phys.points(b); A.job = null; A.n++; let net = 0; w.bags.forEach(q => net += Phys.points(q) * (q.owner === t ? 1 : -1)); const sc = (pt === A.want ? 100 : 0) - Math.abs(pt - A.want) * 5 + net + (o.power ? 2 : 0) + Math.random(); if (!A.best || sc > A.best.sc) A.best = { sc, o, pt }; A.done = A.best.sc > 50 && A.n >= (A.want === 3 ? 4 : 1) || A.n >= 26;
  }
  if (!A.done) {
    const R = (a, b) => a + Math.random() * (b - a), sg = () => Math.random() < 0.5 ? -1 : 1, late = A.n > 12; let k = 'slide', o;
    if (A.want === 3) {
      if (A.ult && A.n < 10) { const p = ['magnet', 'grease', 'soap'][A.n % 3]; k = p === 'soap' ? 'soap' : 'slide'; o = { type: k, aim: [lineX(TYPES[k].at) + R(-0.02, 0.02), TYPES[k].at], loft: TYPES[k].loft, curve: 0, stick: false, power: p, home: p === 'soap' }; }
      else { k = (A.air || late && has(t, SKILL)) && A.n % 2 ? 'airmail' : 'slide'; const at = TYPES[k].at + (k === 'slide' ? R(-0.05, late ? 0.3 : 0.08) : R(-0.02, 0.02)); o = { type: k, aim: [lineX(at) + R(-1, 1) * (k === 'slide' ? late ? 0.09 : 0.035 : 0.01), at], loft: TYPES[k].loft, curve: 0, stick: TYPES[k].stick, power: null }; if (k === 'slide' && w1() && A.n % 3 === 2) o.drive = 0.7; }
    } else if (A.want === 1) { const stick = Math.random() < 0.35, at = stick ? R(0.45, 0.95) : R(-0.08, 0.42); o = { type: 'slide', aim: [lineX(at) + sg() * R(0.02, late ? 0.24 : 0.17), at], loft: R(28, 38), curve: 0, stick, power: null }; }
    else { const h = Math.random(), at = h < 0.35 ? R(-0.75, -0.4) : h < 0.55 ? R(1.3, 1.6) : R(0.1, 0.9); o = { type: 'slide', aim: [lineX(at) + (h < 0.55 ? R(-0.15, 0.15) : sg() * R(0.33, 0.5)), at], loft: R(28, 38), curve: 0, stick: false, power: null }; }
    A.job = startSim(o); return;
  }
  if (S.pt < (canTaunt(1 - t) ? 2.6 : 1.3) || (!$('taunts').hidden && S.pt < 9)) return; if (np) np.owed += A.base; else M.owed += A.base; go(A.best.o, [0, 0], !!A.best.o.power);
}
function think() {
  if ((npcOf(M.cur) || M.ppr && M.cur === 1) && (M.mode !== 'net' || Net.hosting || M.solo)) return thinkStage(); const LVL = M.lvl || save.level;
  if (M.mode === 'net' && !M.solo && !(bot(M.cur) && Net.hosting)) { const m = M.inbox[0]; if (m && S.pt > 0.25) { M.inbox.shift(); if (m.n === M.tn + 1) { if (m.late) return expire(true); S.world.wind = m.wind; go(m.o, m.e, m.pure, true); } } return; }
  if (!S.ai) { const ks = Object.keys(POW), k = powered(M.cur) && Math.random() < 0.85 ? ks[Math.random() * ks.length | 0] : null; S.ai = { n: 0, best: null, k, i: 0, skill: has(M.cur, SKILL) && Math.random() < [0, 0.55, 0.3, 0.1, 0.5][cur().charge / 25 | 0] }; }   // sometimes it saves up
  const A = S.ai; if (A.job && !runSim(A.job, 4)) return; if (A.job || A.n < 12) {
    if (!A.job) {
    let k = ['slide', 'slide', 'airmail', 'cut', 'block', 'slide', 'roll', 'airmail'][A.n % 8], blk = k === 'block' && !!(k = 'slide'), Y; Y = TYPES[k = A.k === 'soap' && A.n % 2 ? 'soap' : (q => q === 'soap' ? 'slide' : q)(A.n % 3 === 0 && [].concat(SPEC[cfg(M.cur).special || 0])[A.n % 2 ? 0 : [].concat(SPEC[cfg(M.cur).special || 0]).length - 1] || k)]; if (isSkill(k) && !A.skill) { k = 'slide'; Y = TYPES.slide; } const at = k === 'airmail' ? 0.985 : clamp(Y.at + (Math.random() - 0.5) * 0.24 + (blk && k === 'slide' ? 0.4 : 0), 0.08, 0.95), side = Y.side ? (Math.random() < 0.5 ? 1 : -1) : 0;
    const o = { type: k, aim: [lineX(at) + (Y.side || 0) * side + (Math.random() - 0.5) * 0.1, at], loft: Y.loft, curve: side ? side : Math.random() < 0.25 && k === 'slide' ? (Math.random() * 14 | 0) - 7 : 0, stick: blk && k === 'slide' ? true : Y.stick, power: k === 'soap' ? 'soap' : A.n % 2 && A.k !== 'one' && A.k !== 'soap' ? A.k : null, idx: A.i, home: k === 'soap' }; if (k === 'slide' && !o.stick && !o.power && w1() && Math.random() < 0.3) o.drive = 0.7; if (o.power === 'knockout') { const q = koAim(); o.aim = [q[0] + (Math.random() - 0.5) * 0.04, q[1] + (Math.random() - 0.5) * 0.04]; o.curve = 0; }
      A.job = startSim(o); A.job.k = k; return;
    }
    const { w, b, o, k } = A.job; A.job = null; let sc = 0; w.bags.forEach(q => sc += Phys.points(q) * (q.owner === M.cur ? 1 : -1)); const [x, s] = Phys.toBoard(...b.c); if (!b.inHole && !b.gone) sc += 0.6 - Math.min(1.2, Math.hypot(x, s - B.holeS)); if (!o.power) sc += 0.15; if (k === 'airmail') sc -= { easy: 1.3, pro: 1, legend: 0.5 }[LVL]; sc += Math.random() * 0.7; if (isSpec(k)) sc += k === 'airmail' ? 1.2 : 0.7; if (!A.best || sc > A.best.sc) A.best = { sc, o }; A.n++; return;
  }
  if (S.pt < (M.mode === 'cpu' && canTaunt(0) ? 2.6 : 1.3) || (!$('taunts').hidden && S.pt < 9)) return; if (S.big3 !== undefined && M.pl[0].score - M.pl[1].score > 7 && oneOk() && Math.random() < 0.3) return go({ type: 'one', aim: [lineX(0.985), 0.985], loft: 46, curve: 0, stick: true, power: 'one' }, [0, 0], true);
  if (A.best.o.power) return go(A.best.o, [0, 0], true);       // an Ultimate never misses
  const [, sp, sl] = LEVELS[LVL], g = () => Math.random() + Math.random() + Math.random() - 1.5, st = (A.best.o.power === 'steady' ? 0.5 : 1) * (M.press[M.cur] ? 1.3 : 1) * (isSpec(A.best.o.type) ? 0.55 : 1);
  const wd = S.world.wind[0], comp = { easy: 0, pro: 0.5, legend: 0.85 }[LVL]; if (TRICK.includes(A.best.o.type)) {                          // the computer has to hit its combos too
    const sd = () => Math.random() < 0.5 ? -1 : 1; if (Math.random() < { easy: 0.3, pro: 0.5, legend: 0.75 }[LVL] + (isSpec(A.best.o.type) ? 0.1 : A.best.o.type === 'roll' ? -0.2 : 0)) { call('Combo!', cfg(M.cur).name, 800); return go(A.best.o, [0, 0], true); }
    return go(A.best.o, [sd() * (0.07 + Math.random() * 0.17), sd() * (0.1 + Math.random() * 0.35)], false);
  }
  go(A.best.o, [g() * sl * 1.6 * st - wd * 0.058 * comp, g() * sp * 1.6 * st], false);
}

/* ---------- cameras ---------- */
const V3 = (...a) => new T.Vector3(...a), cp = V3(0, 2, 3), cl = V3(0, 1, -4); let camInit = false, camLocal;
function ease(p, l, fov, dt, k = 4) { const a = camInit ? 1 - Math.exp(-dt * k) : 1; cp.lerp(p, a); cl.lerp(l, a); cam.fov += (fov - cam.fov) * a; cam.position.copy(cp); if (S.shake > 0) { S.shake -= dt; cam.position.x += (Math.random() - 0.5) * 0.05 * S.shake; cam.position.y += (Math.random() - 0.5) * 0.05 * S.shake; } cam.lookAt(cl); camInit = true; }
function camera(dt, wpx, hpx) {
  const c = S.cam, sd = M && M.cur ? -1 : 1, a = BOX[M ? M.cur : 0], asp = wpx / hpx, wide = asp > 0.75 ? 1 : Math.max(1, 0.72 / asp);
  if (S.phase === 'home') { const q = Math.sin(S.t * 0.25) * 0.4; return ease(V3(0.75 + q, 1.5, PZ - 3.6), V3(-0.5, 1.12, PZ), asp < 1 ? 44 : 34, dt); }
  if (S.phase === 'edit') { const hy = actors[0] ? actors[0].userData.J.head.getWorldPosition(V3()).y + 0.27 : 1.2, f = S.tab === 'face', z = f ? 1.5 : 2.6, h = f ? hy : 0.74; return ease(V3(BOX[0], h + 0.03, PZ - z), V3(BOX[0], h, PZ), 38, dt, 6); }
  const shot = meterOn() || S.phase === 'swing' || S.phase === 'fly' ? 'throw' : S.phase; if (shot !== S.camShot) { if (shot === 'throw' || (shot === 'aim' && S.camShot === 'throw')) camInit = false; S.camShot = shot; }   /* a clean cut, like TV, instead of flying the camera through the players */
  if (S.phase === 'spin' && S.spn) { const q = S.spn, z = SPIN.s * B.cos; return q.t < SPIN.go || q.t > SPIN.stop + 0.25 ? ease(V3(0, 1.7, z - 2 * Math.max(1, wide * 0.92)), V3(0, 0.5, z), 46, dt, 4) : ease(V3(0, 1.0, z - 0.62), V3(0, 0.17, z - 0.09), 44, dt, 4); }
  if (S.phase === 'bump') { const t = S.bump.t; return t < 0.9 || t > 2.2 ? ease(V3(1.1, 1.5, -3.5), V3(0, 1.0, -0.6), 44, dt, 5) : ease(V3(0.45, 1.2, -2.9), V3(0, 0.88, -0.9), 42, dt, 4); }
  if (S.phase === 'react') { const x = S.sad.a.position.x; return ease(V3(x * 0.6, 1.5, PZ - 2.5), V3(x, 0.84, PZ), 42, dt, 7); }
  if (S.phase === 'taunt') return ease(V3(S.tnt.team ? -0.35 : 0.35, 1.5, PZ - 3), V3(0, 0.98, PZ), 46, dt, 5);
  if (S.phase === 'over') return ease(V3(M.cur ? -0.5 : 0.5, 1.5, PZ - 3.2), V3(a, 0.62, PZ), 48, dt);
  if (S.phase === 'show' && S.low && S.wait < 1.3) return ease(V3(a + sd * 0.7, 1.5, PZ - 2.5), V3(a, 0.8, PZ), 42, dt, 7);
  if (S.phase === 'show' && S.big2 && S.wait < 1.45) return ease(V3(a + sd * 0.7, 1.55, PZ - 2.5), V3(a, 0.82, PZ), 42, dt, 7);
  if (meterOn() || S.phase === 'swing') return ease(V3(sd * -0.06, 1.62, PZ + 2.25), V3(a * 0.55, 1.0, PZ - 2.2), 50 * wide, dt, 5);
  if (S.phase === 'fly' || S.phase === 'show' || S.phase === 'round') {
    const b = S.phase === 'round' ? null : S.bag; if (b && !b.landed && !b.ground && S.ft < 1.6) { const q = Math.min(1, S.ft / 0.45); return ease(V3(sd * -0.06 * (1 - q) + b.c[0] * 0.12 * q, 1.62 + (Math.max(1.35, b.c[1] + 0.5) - 1.62) * q, Math.max(-6.3, b.c[2] + 2.9 - q * 1.35)), V3(b.c[0] * 0.5, 0.45 + b.c[1] * 0.4, Math.min(PZ - 2.2 - q * 3, B.z0 - 0.5 + (1 - q) * 5)), (50 - 6 * q) * wide, dt, 5 + 5 * q); }
    return ease(V3(0.42, 1.35, B.z0 + 1.1), V3(0, 0.12, B.z0 - 0.66), 44 * wide, dt, 5);
  }
  const r = 2.95 / c.zoom, yaw = c.yaw + sd * 0.1, pt = 0.24 + c.pitch, piv = V3(a + sd * (asp < 0.8 ? 0.34 : 0.45), 1.12, PZ - 0.45); ease(V3(piv.x + Math.sin(yaw) * r, piv.y + Math.sin(pt) * r, piv.z + Math.cos(yaw) * Math.cos(pt) * r), piv.clone().add(V3(0, -0.12, 0)), asp < 0.8 ? 56 : 48, dt, 6);
}
function boardCam(w, h) { const p = Phys.toWorld(0, 0.35, 3.1), l = Phys.toWorld(0, 0.6, 0); cam2.position.set(...p); cam2.up.set(0, 0, -1); cam2.lookAt(...l); const need = Math.max(0.8, 1.02 / (w / h) / 1.75) * 1.0; cam2.fov = 2 * Math.atan(Math.max(0.78, 0.5 * 0.95 / (w / h)) / 3.1) * 180 / Math.PI; cam2.aspect = w / h; cam2.updateProjectionMatrix(); }

/* ---------- loop ---------- */
let sw = 0, sh = 0, PR = 2, slow = 0.012, seen = 0, tickN = 0; const LV = { sharp: 2.6, auto: 2, smooth: 1.25 }, fru = new T.Frustum(), fm = new T.Matrix4(), ball = new T.Sphere();
function cull(c) { c.updateMatrixWorld(); fru.setFromProjectionMatrix(fm.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); return actors.filter(a => { if (!a.visible) return false; ball.center.copy(a.position); ball.center.y = 0.95; ball.radius = 1.15; return !fru.intersectsSphere(ball); }); }
const SPLIT = () => sw > 700 ? 0.68 : 0.6;
function resize() { const r = $('stage').getBoundingClientRect(); if (!r.width || (r.width === sw && r.height === sh)) return; sw = r.width; sh = r.height; R.setPixelRatio(Math.min(devicePixelRatio || 1, PR)); R.setSize(sw, sh, false); $('split').style.left = `calc(${SPLIT() * 100}% - 2px)`; }
function view(c, x, w) {
  R.setViewport(x, 0, w, sh); R.setScissor(x, 0, w, sh); if (c === cam) { cam.aspect = w / sh; cam.updateProjectionMatrix(); }
  actors.forEach(a => Art.face(a, c)); const off = cull(c); off.forEach(a => a.visible = false); R.render(W.sc, c); off.forEach(a => a.visible = true);       // skip anyone this camera cannot see
}
function step(dt) {
  if (S.spn && S.phase !== 'spin') spinOff();
  if (S.phase === 'spin') stepSpin(dt);
  S.t += dt; S.pt = (S.lastPhase === S.phase ? S.pt : 0) + dt; S.lastPhase = S.phase; if (S.cheer > 0) S.cheer -= dt;
  runClock(dt); if (meterOn()) { runMeter(dt); if (S.phase === 'line' && S.pos <= 0.5 - OVER) lock(); else meterDraw(); }
  if (S.show) S.show.rotation.y = Math.sin(S.t * 0.9) * 0.75;
  if (S.phase === 'taunt') stepTaunt(dt); if (S.phase === 'react') stepSad(dt);
  if (S.reaim) { S.reaim = false; if (S.phase === 'aim') guide(); }
  if (S.gsim && S.phase === 'aim') { if (runSim(S.gsim, 3)) { const g = S.gsim; S.gsim = null; showGuide(g.b); } }
  if (S.phase === 'cpu') think(); if (S.phase === 'bump') stepBump(dt);
  if (S.phase === 'swing') { S.shot.k += dt / 0.72; if (S.shot.k >= 1) release(); }
  if (S.phase === 'fly') {
    S.shot.k = Math.min(2, S.shot.k + dt / 0.42); S.ft += dt; S.acc = Math.min(S.acc + dt, 0.06); while (S.acc >= Phys.H) { S.acc -= Phys.H; if (S.acc < Phys.H) S.world.bags.forEach(b => { (b.was || (b.was = new Float64Array(b.p.length))).set(b.p); }); { const q = S.shot.tgt, b = S.bag; if (q && (b.landed || b.hit || Math.hypot(b.c[0] - q.c[0], b.c[1] - q.c[1], b.c[2] - q.c[2]) < 0.09)) andOne(b, q); } Phys.step(S.world); } events(); const mixk = S.acc / Phys.H, hw = S.ft < 0.36 ? 1 - (S.ft / 0.36) ** 2 * (3 - 2 * S.ft / 0.36) : 0;
    S.world.bags.forEach((b, i) => { if (b.sunk) S.meshes[i].visible = false; else if (!b.asleep || b === S.bag) { if (b.landed && b.load) b.load = Math.max(0, b.load - dt * 3); const d = b.draw || (b.draw = new Float64Array(b.p.length)); if (b.was) for (let j = 0; j < d.length; j++) d[j] = b.was[j] + (b.p[j] - b.was[j]) * mixk; else d.set(b.p); if (b === S.bag && hw > 0 && !b.landed && !b.ground) d.set(Arena.carried(d, S.hand, hw)); Arena.drape(S.meshes[i], d, b.load); Arena.ground(S.meshes[i], b); } else if (b.draw) b.draw.set(b.p); }); while (S.rec.length < 420 && S.rec.length <= S.ft * 60) S.rec.push(S.world.bags.map(b => Float32Array.from(b.draw || b.p)));   /* replay film runs at 60 a second on any screen */
    if ((S.ft > 0.6 && Phys.settled(S.world)) || S.ft > 6) { if (M.mode === 'net' && S.far && !M.solo) { const r = M.res[M.tn]; if (r || S.ft > 25) { if (r) settle(r); finish(); if (r) { M.pl[M.cur].charge = r.ch[M.cur]; delete M.res[M.tn]; hud(); } } } else { finish(); if (M.mode === 'net') report(); } }
  }
  { const b = S.bag; Sound.slide(S.phase === 'fly' && b && b.landed && !b.inHole && !b.ground && b.sp > 0.12 ? b.sp : 0); }
  if (S.phase === 'replay') { S.ri += dt * 60 * 0.45; const f = S.last[Math.min(S.last.length - 1, S.ri | 0)], f2 = S.last[Math.min(S.last.length - 1, (S.ri | 0) + 1)], fk = S.ri % 1; f.forEach((p, i) => Arena.drape(S.meshes[i], p.map((v, j) => v + (f2[i][j] - v) * fk))); const k = (S.last[0].length - 1) * 0; if (S.ri >= S.last.length + 20) { S.phase = 'aim'; S.world.bags.forEach((b, i) => { Arena.drape(S.meshes[i], b.p); S.meshes[i].visible = !b.gone && !b.sunk; }); hud(); guide(); } }
  if (S.phase === 'show' && S.low && !S.lowS && S.wait < 1.3) { S.lowS = true; sadSound(); }
  if (S.phase === 'show' && (S.wait -= dt) <= 0) next(); else if (S.phase === 'round' && (S.wait -= dt) <= 0) afterRound();
  actors.forEach(a => {
    const u = a.userData, on = M && u.active && u.team === M.cur, party = S.phase === 'show' && S.big2; let p = 'stand', k = 0; if (S.phase === 'taunt' && (S.tnt.a === a || S.tnt.b === a)) return; if (S.phase === 'react' && S.sad.a === a) return; if (S.phase === 'bump' && S.bump.pair.some(q => q.a === a)) return;
    if (S.phase === 'spin' && S.spn) { const q = S.spn; p = !u.active ? 'stand' : q.t >= SPIN.stop ? u.team === q.win ? 'party' : 'stand' : u.team === q.by && q.t > SPIN.go - 0.35 && q.t < SPIN.go + 0.45 ? 'throw' : 'stand'; k = clamp((q.t - SPIN.go + 0.35) / 0.35, 0, 1.3); } else if (S.phase === 'over') p = u.team === M.cur ? 'party' : u.active ? 'sad' : 'stand'; else if (S.phase === 'edit') p = S.tab === 'moves' ? 'party' : 'hold'; else if (S.phase === 'home') p = 'hold';
    else if (u.active) { p = 'hold'; if (on) { if (meterOn() || S.phase === 'aim' || S.phase === 'cpu') p = 'aim'; else if (S.phase === 'swing' || S.phase === 'fly') { p = 'throw'; k = S.shot.k; } else if (S.phase === 'show') p = S.big2 ? 'party' : S.happy ? 'hold' : 'sad'; } else if (M.thrown[u.team] >= 4) p = 'stand'; }
    else if (party && M.fmt > 1) p = u.team === M.cur ? 'party' : 'stand';
    u.talk = false; u.nerv = !!M && jit(u.team) && u.active && (p === 'aim' || p === 'hold'); u.mood = u.nerv && S.t % 3 < 1.4 ? 'shock' : M && S.phase === 'show' && u.team !== M.cur && u.active ? (S.big2 ? 'shock' : S.low ? 'grin' : '') : '';   // the other side sees it too
    if (p !== 'hold' && p !== 'aim' && p !== 'throw') { u.stack.forEach(m => m.visible = false); u.right.visible = false; } Character.pose(a, p, dt, k); const wl = on && S.type === 'roll' && S.phase !== 'edit' ? 0.8 : 0; if (u.right.visible && u.wl !== wl) { u.wl = wl; Arena.loadHeld(u.right, wl); }
    if (S.phase === 'edit') a.rotation.y = S.spin || 0; else { let w = u.face || 0; if (S.phase === 'show' && S.low && on && S.wait < 1.3) w = M.cur ? 0.35 : -0.35; if (party && on && S.wait < 1.45) w = M.cur ? 0.35 : -0.35; if (S.phase === 'home') w = -0.3; const d = w - a.rotation.y; a.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 6); }
  });
  { const b = S.phase === 'fly' && S.bag && !S.bag.landed && !S.bag.ground && !S.bag.inHole ? S.bag : null, d = b && (b.draw || b.p); S.tt = (S.tt || 0) + dt; if (S.tt >= 1 / 62) { S.tt = 0; Arena.trail(W, d ? [0, 1, 2].map(k => (d[k] + d[15 + k] + d[90 + k] + d[105 + k]) / 4) : null, cam, S.shot && S.shot.pure); } }
  Arena.tick(W, dt, S.t, S.cheer > 0);
  if (S.lastPhase !== S.phase && (S.phase === 'aim' || S.phase === 'cpu')) place();
}
const homeArt = matchMedia('(min-width:860px) and (min-aspect-ratio:11/10)');      // the wide main menu is a picture, so the arena behind it can rest
function draw(dt) {
  if (S.phase === 'home' && homeArt.matches && !$('home').hidden) return; if (self.__hold) R.shadowMap.needsUpdate = true;
  resize(); if (!sw) return; const split = S.phase === 'aim' || S.phase === 'cpu', w = split ? sw * SPLIT() : sw;
  if (S.phase === 'replay') { const f = S.last[Math.min(S.last.length - 1, S.ri | 0)], p = f[f.length - 1], z = p[107], y = p[106]; ease(V3(1.5, 0.75, Math.max(B.z0 + 0.55, z + 1.6)), V3(p[105] * 0.5, Math.max(0.2, y * 0.8), Math.min(z, -1) - 0.2), 48, dt, 10); }
  else camera(dt, w, sh);
  const marks = [W.aim, W.aimIn, W.aimOut, W.stop, W.path], vis = marks.map(m => m.visible); marks.forEach(m => m.visible = false); view(cam, 0, w); marks.forEach((m, i) => m.visible = vis[i]);
  if (split) { const x = w, bw = sw - w; boardCam(bw, sh); const hid = [W.near, W.crowd, ...W.cones, ...actors.filter(q => q.userData.near)].map(o => [o, o.visible]); hid.forEach(h => h[0].visible = false); R.shadowMap.needsUpdate = false; view(cam2, x, bw); hid.forEach(h => h[0].visible = h[1]); }
}
function frame(ts) { requestAnimationFrame(frame); const dt = Math.min(0.05, (ts - prev) / 1000 || 0.016); prev = ts; if (document.hidden || self.__hold) return;
  slow += (dt - slow) * 0.03; if (save.gfx === 'auto' && ++seen > 100 && slow > 0.0205 && PR > 1 && S.phase === 'aim') { PR = PR > 1.7 ? 1.6 : PR > 1.35 ? 1.3 : 1; seen = 0; sw = 0; }      // aim for 60 frames a second: soften the picture before dropping frames
  const still = S.phase === 'aim' || S.phase === 'cpu' || S.phase === 'edit' || S.phase === 'home'; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = ++tickN % (still ? 3 : S.phase === 'swing' || S.phase === 'fly' || S.phase === 'replay' ? 1 : 2) === 0; step(dt); if (!$('sheet').hidden && podsDraw(dt)) return; if ($('sheet').hidden && pods.size) podsOff(); if (stg && !$('sheet').hidden) { resize(); if (stageDraw(dt)) return; } else if (stg) stageOff(); draw(dt); }

/* ---------- input ---------- */
const ray = new T.Raycaster(); let drag = null; const gl = $('gl'), ptrs = new Map();
function aimAt(e) {
  const r = gl.getBoundingClientRect(), x0 = r.width * SPLIT(), w = r.width - x0, nx = (e.clientX - r.left - x0) / w * 2 - 1, ny = 1 - (e.clientY - r.top) / r.height * 2; boardCam(w, r.height); cam2.updateMatrixWorld(); ray.setFromCamera(new T.Vector2(nx, ny), cam2);
  const n = V3(0, B.cos, B.sin), p = ray.ray.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(n, V3(0, B.y0, B.z0)), V3()); if (!p) return; const [x, s] = Phys.toBoard(p.x, p.y, p.z); S.aim = [clamp(x, -0.42, 0.42), clamp(s, -0.15, 1.25)]; if (Math.abs(S.aim[0]) < 0.018) S.aim[0] = 0; S.reaim = true;
}
gl.addEventListener('pointerdown', e => { wake(); gl.setPointerCapture?.(e.pointerId); ptrs.set(e.pointerId, e); const r = gl.getBoundingClientRect(), right = (e.clientX - r.left) > r.width * SPLIT(); if (S.phase === 'spin') return spinSkip(); if (meterOn()) return lock(); if (S.phase === 'aim') { drag = right ? 'aim' : 'cam'; if (right) aimAt(e); } else if (S.phase === 'edit') drag = 'spin'; else if (S.phase === 'replay') S.ri = 1e6; });
gl.addEventListener('pointermove', e => { const o = ptrs.get(e.pointerId); if (!o) return; const dx = e.clientX - o.clientX, dy = e.clientY - o.clientY; ptrs.set(e.pointerId, e); if (drag === 'aim' && S.phase === 'aim') aimAt(e); if (drag === 'cam') { S.cam.yaw = clamp(S.cam.yaw - dx * 0.006, -2.6, 2.6); S.cam.pitch = clamp(S.cam.pitch + dy * 0.004, -0.25, 0.7); } if (drag === 'spin') S.spin = (S.spin || 0) + dx * 0.012; });
for (const n of ['pointerup', 'pointercancel']) gl.addEventListener(n, e => { ptrs.delete(e.pointerId); const was = drag; drag = null; if (was === 'aim' && S.phase === 'aim') hud(); });
const bt = $('bThrow'); let downAt = 0;
function press() { wake(); if (S.phase === 'aim') { if (ultOn()) { $('taunts').hidden = true; buzz(25); call(POW[S.armed.k].n, 'Ultimate', 900); return go(shotNow(), [0, 0], true); } downAt = performance.now(); startMeter(); } else if (meterOn()) lock(); }
bt.addEventListener('pointerdown', e => { e.preventDefault(); if (!bt.disabled) press(); });
addEventListener('pointerup', () => { if (S.phase === 'power' && downAt && performance.now() - downAt > 380) lock(); downAt = 0; });
bt.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); press(); } });
bt.addEventListener('click', e => { if (e.detail === 0 && e.pointerType === '') press(); });
addEventListener('keydown', e => { if (/INPUT|BUTTON|SELECT/.test(e.target.tagName) || !$('sheet').hidden || S.phase === 'home' || !M) return; if (e.key === 'b') startBump(); if (e.key === 't' && canTaunt()) openTaunts(); if (e.key === ' ' && !e.repeat) { e.preventDefault(); press(); } const d = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, 0.03], ArrowDown: [0, -0.03] }[e.key]; if (d && S.phase === 'aim') { S.aim = [clamp(S.aim[0] + d[0], -0.42, 0.42), clamp(S.aim[1] + d[1], -0.15, 1.25)]; guide(); hud(); } });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('sheet').hidden && sheetName !== 'over') closeSheet(); });
$('side').onclick = e => { const b = e.target.closest('button'); if (b && S.phase === 'aim') { S.stick = b.dataset.v === '1'; if (S.type === 'slide' && !(S.armed && OWN.includes(S.armed.k))) { S.ang = 0; const c = aimCache['slide' + M.cur], at = S.stick ? 0.66 : S.armed && S.armed.k === 'grease' ? GAT : c[1]; S.aim = [S.stick ? c[0] * 0.3 : c[0], at]; } hud(); guide(); } };
$('pows').onclick = e => { const b = e.target.closest('button'); if (!b || S.phase !== 'aim') return; const i = +b.dataset.i, was = S.armed && S.armed.k; S.armed = S.armed && S.armed.i === i ? null : { k: b.dataset.k, i }; const k = S.armed && S.armed.k; if (k === 'knockout') { S.type = 'slide'; S.stick = true; S.curve = 0; S.loft = 34; S.aim = koAim(); S.aimFor = ''; } else if (SPSHOT.includes(k)) pickType(k, true); else if (S.type === 'slide' && (k === 'grease' || was === 'grease')) { pickType('slide', true); if (k === 'grease') { S.aim[1] = GAT; S.aimFor = ''; } } else if (OWN.includes(was)) pickType('slide', true); else if (k) pickType(S.type, true); SND.tap(); const x = $('pows').scrollLeft; hud(); $('pows').scrollLeft = x; guide(); };
$('bShape').onclick = () => { const o = $('shape'); o.hidden = !o.hidden; $('bShape').setAttribute('aria-expanded', !o.hidden); if (M) hud(); };
$('ang').oninput = e => { const v = +e.target.value, run = a => (B.holeS - S.aim[1]) * Math.tan(a * Math.PI / 180); S.aim[0] = clamp(S.aim[0] + run(S.ang) - run(v), -0.42, 0.42); S.ang = v; hud(); guide(); };   // the landing spot moves over so it still points at the hole
$('loft').oninput = e => { S.loft = +e.target.value; hud(); guide(); }; $('curve').oninput = e => { const v = +e.target.value; if (S.type === 'cut' && (v < 0) !== (S.curve < 0)) S.aim[0] = 2 * lineX(S.aim[1]) - S.aim[0]; S.curve = v; hud(); guide(); };
const setDir = v => { if (S.type === 'cut' && (v < 0) !== (S.curve < 0)) S.aim[0] = 2 * lineX(S.aim[1]) - S.aim[0]; S.curve = v; hud(); guide(); };
$('cutDir').onclick = e => { const b = e.target.closest('button'); if (b && S.phase === 'aim') setDir(b.dataset.v === '-1' ? -1 : 1); }; $('cutA').oninput = e => { S.cutA = +e.target.value; hud(); guide(); }; $('cutD').oninput = e => { S.cutD = +e.target.value; hud(); guide(); };
$('sheet').addEventListener('click', e => { const b = e.target.closest('[data-up]'); if (b) spend(b.closest('.lv').dataset.lv, b.dataset.up); }); $('bEnd').onclick = askEnd; $('bRack').onclick = () => newRack(); $('bSad').onclick = () => { wake(); startSad(myTeam()); }; $('bEars').onclick = () => { wake(); ears(); }; $('bTaunt').onclick = () => { wake(); openTaunts(); }; $('types').onclick = e => { const b = e.target.closest('button'); if (!b || S.phase !== 'aim') return; const x = $('types').scrollLeft; SND.tap(); if (isSkill(b.dataset.k) && !has(M.cur, SKILL) && !S.armed) return; if (S.armed && OWN.includes(S.armed.k)) S.armed = null; if (b.dataset.k === 'cut') { S.cutA = 45; S.cutD = 5; } pickType(b.dataset.k); if ((b.dataset.k === 'cut') === $('shape').hidden) $('bShape').click(); $('types').scrollLeft = x; }; $('bBump').onclick = () => { wake(); startBump(); }; $('bReplay').onclick = () => { $('taunts').hidden = true; if (S.last && S.phase === 'aim') { S.ri = 0; S.meshes[S.meshes.length - 1].visible = true; S.phase = 'replay'; hud(); guide(); call('Replay', 'Tap to skip', 900); } };
$('zIn').onclick = () => S.cam.zoom = clamp(S.cam.zoom * 1.2, 0.6, 2.2); $('zOut').onclick = () => S.cam.zoom = clamp(S.cam.zoom / 1.2, 0.6, 2.2); $('zReset').onclick = () => S.cam = { yaw: 0, pitch: 0, zoom: 1 };

/* ---------- sheets ---------- */
let backTo = null;
function sheet(name, html) { sheetName = name; $('sheet').style.background = ''; $('sheetIn').style.marginTop = ''; $('sheetIn').className = ''; $('sheetIn').innerHTML = html; $('sheet').hidden = false; $('sheet').scrollTop = 0; const x = $('x'); if (x) x.onclick = () => { closeSheet(); if (S.phase === 'over' && M && M.reshow) M.reshow(); }; }
function closeSheet() { $('sheet').hidden = true; sheetName = ''; }
const head = t => `<header><h2>${t}</h2><button id="x">Done</button></header>`;
function goHome() { if (M && M.ranked && !M.paid && save.pend) quitLoss(); Lobby.leave(); lobby = null; if (W && M && M.mode === 'net') Arena.setLook(W, save.look); if (M && M.gain && Object.keys(M.gain).length && !M.paid) pushLv(); Net.leave(); closeSheet(); S.cheer = 0; newMatch('practice'); S.phase = 'home'; $('home').hidden = false; homeBtns(); hud(); guide(); }
function openModes() {
  const seg = (k, o) => `<div class="seg" data-s="${k}">${o.map(([v, l]) => `<button data-v="${v}" aria-pressed="${save[k] === v}">${l}</button>`).join('')}</div>`;
  sheet('modes', head('Set up a match') + `<div class="opt">Players${seg('fmt', [[1, '1 v 1'], [2, '2 v 2']])}<small>${save.fmt === 1 ? 'Both throw from the same end.' : 'Each team has one player at each board. Ends trade every round.'}</small></div>
  <div class="opt">Opponent${seg('opp', [['cpu', 'Computer'], ['two', 'Friend, same phone']])}</div>${save.fmt > 1 && save.opp === 'cpu' ? `<div class="opt">Your teammates${seg('mates', [['me', 'I throw for them'], ['cpu', 'Computer throws']])}</div>` : ''}
  ${save.opp === 'cpu' ? `<div class="opt">Computer skill${seg('level', Object.entries(LEVELS).map(([k, v]) => [k, v[0]]))}</div>` : ''}<div class="opt">Play to${seg('to', [[11, '11'], [15, '15'], [21, '21']])}</div>
  <div class="list"><button class="primary" id="go">Start match</button><button id="pickT">Choose players</button><button id="prac">Practice instead</button></div>`); segs(openModes);
  $('go').onclick = () => { wake(); closeSheet(); newMatch(save.opp); }; $('prac').onclick = () => { wake(); closeSheet(); newMatch('practice'); }; $('pickT').onclick = openChars;
}
function segs(re) { $('sheetIn').querySelectorAll('[data-s]').forEach(g => g.onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = g.dataset.s; let v = b.dataset.v; if (k === 'to' || k === 'fmt') v = +v; if (k === 'guide' || k === 'sound' || k === 'music') v = v === '1'; save[k] = v; store(); if (k === 'music' || k === 'sound') { wake(); Music.level(save.music ? save.mvol : 0); } if (k === 'gfx') { PR = LV[v]; seen = 0; sw = 0; } if (k === 'look') { Arena.setLook(W, v); W.scrKey = ''; hud(); } if (k === 'guide' && M) guide(); re(); }); }
const setHead = t => head(`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.200"/><path d="M10.300 2.500h3.400l.5 2.700 2 .9 2.300-1.600 2.400 2.400-1.600 2.300.9 2 2.700.5v3.400l-2.700.5-.9 2 1.600 2.300-2.400 2.400-2.300-1.600-2 .9-.5 2.700h-3.400l-.5-2.700-2-.9-2.300 1.600-2.400-2.400 1.600-2.300-.9-2-2.700-.5v-3.400l2.700-.5.900-2L3.100 6.900l2.400-2.400 2.300 1.600 2-.9z" transform="translate(1.200 1.200) scale(.9)"/></svg>${t}`);
function openMenu() {
  if (M.mode === 'net') { sheet('menu', setHead('Online match') + `<div id="cfg"><div class="pan">Playing<small>${M.names.map(esc).join(', ')}</small></div>${musicRow()}<div class="list"><button id="mHow">How to play</button>${M.ranked ? '<p>This match is ranked. Leaving now counts as a loss.</p>' : ''}${canEnd() ? `<button id="mEnd">${othersOn().length ? 'Ask everyone to end the match' : 'End match'}</button>` : ''}<button id="mOut">Leave match</button></div>${!M.solo ? `<p><small>${Net.hosting ? 'You are the room leader. If the other players leave, you can end the match yourself. While anyone else is playing, they all have to agree.' : 'Only the room leader can end a match, and everyone playing has to agree.'}</small></p>` : ''}</div>`); segs(openMenu); musicBind(); if ($('mEnd')) $('mEnd').onclick = () => { closeSheet(); askEnd(); }; $('mHow').onclick = openHow; $('mOut').onclick = () => { goHome(); openOnline(); }; return; }
  const seg = (k, o, c = '') => `<div class="seg ${c}" data-s="${k}">${o.map(([v, l]) => `<button data-v="${v}" aria-pressed="${String(save[k]) === String(v)}">${l}</button>`).join('')}</div>`, i = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, GEAR = '<circle cx="12" cy="12" r="3.500"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/><circle cx="12" cy="12" r="7"/>';
  const dome = '<svg viewBox="0 0 38 24" aria-hidden="true"><ellipse cx="19" cy="8" rx="17" ry="6"/><ellipse cx="19" cy="9" rx="9" ry="2.500"/><path d="M2 8v9c0 3 8 6 17 6s17-3 17-6V8M9 13v8M19 14v9M29 13v8"/></svg>';
  sheet('menu', setHead('Game settings') + `<div id="cfg"><div class="top"><button id="mHow">${i('<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.8.400-1 .9-1 1.700M12 17h.01"/>')}How to play</button><button id="mChars">${i('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.200 2.700 3.500 5.500"/>')}Characters</button><button id="mMode">${i('<path d="M4 8h15l-4-4M20 16H5l4 4"/>')}Change game</button><button id="mHome">${i('<path d="M3 11l9-8 9 8M6 9v11h12V9M10 20v-6h4v6"/>')}Main menu</button></div>
  <div class="pan">Arena look${seg('look', Object.entries(Arena.LOOKS).map(([k, t]) => [k, `${dome}${t.label}<small>${t.note}</small>`]), 'lk')}</div>
  <div class="pan">Meter speed${seg('pace', Object.entries(PACE).map(([k, v]) => [k, v[0]]))}</div>
  <div class="pan">Graphics${seg('gfx', [['auto', 'Auto'], ['smooth', 'Smooth'], ['sharp', 'Sharp']])}</div>
  <div class="pan">Slide guide${seg('guide', [[true, 'On'], [false, 'Off']], 'sw2').replace('data-v="true"', 'data-v="1"').replace('data-v="false"', 'data-v="0"')}</div>${musicRow()}<claude-share></claude-share></div>`); segs(openMenu); musicBind();
  $('mHow').onclick = openHow; $('mChars').onclick = openChars; $('mMode').onclick = openModes; $('mHome').onclick = goHome;
}
function openHow() {
  const li = (i, t) => `<li><span>${ico(i)}</span><p>${t}</p></li>`;
  sheet('how', head('How to play') + `<ul class="how">${li('<path d="M5 4c4 2 10 2 14 0-2 5-2 11 0 16-4-2-10-2-14 0 2-5 2-11 0-16z"/>', '<b>Bags.</b> Pick one in the shop. Each bag slows the bar on certain shots, so those are easier to hit. The best ones unlock with your rank.')}${li('<path d="M20 12a8 8 0 1 1-3-6.200M20 3v5h-5"/>', '<b>Who throws first.</b> A bag is spun on the board before every game. The side its gold top seam points to goes first.')}${li('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="1.500"/>', '<b>Aim.</b> Drag on the board view. Blue is where the bag lands, yellow is where it should stop.')}${li('<path d="M3 12h18M14 6v12"/>', '<b>Throw.</b> The marker climbs the curve. Tap between 90 and 100 for power (over 100 sails long on an empty board), then tap again as it falls back to the white line. Or hold the button and let go for power.')}${li('<path d="M4 17c5-12 11-12 16 0"/>', '<b>Shape it.</b> Open Shot shape to set a slide’s angle, so it comes in from the left or right around a bag. A low trajectory slides, a high one drops in. Curve hooks around a blocker. A cut shot has its own angle, distance and direction.')}${li('<path d="M4 8h16v8H4zM4 12h16"/>', '<b>Flip the bag.</b> On a slide, the stick side stops where it lands, so use it to block. The slick side glides to the hole.')}${li('<path d="M5 12l5 5 9-11"/>', '<b>Score.</b> 1 on the board, 3 in the hole. Only the difference counts each round. At up to 100 power, a slick slide pushes one bag ahead of it and stops close behind. Over 100, with a low or mid trajectory, it drives through and both can go in. Hit it square, or it slides off to the side. Two bags are heavier. A light touch near the hole just moves a bag aside. If it hangs over the hole, an airmail drops it in. A bag that hits the ground first is dead.')}${li(FIST, '<b>Fist bump.</b> Meet your opponent at the line.')}${li('<circle cx="12" cy="12" r="9"/><path d="M8.500 8.500h7l-7 7h7"/>', '<b>Zello and the shop.</b> Matches pay Zello: 8 for playing, 30 to 60 for a win, and 1 for each of your bags in the hole. Shorter games pay less, stages pay more as they get harder, and practice pays nothing. Spend it on hats, glasses, tops, headphones and shoes. They add to Touch, Aim and Luck, and headphones block taunts.')}${li('<path d="M4 20h4v-5h4v-5h4V5h4"/>', '<b>Single player.</b> 18 stages, one for each player. The first averages 3 points per round and the last averages 10. Win a stage to open the next one.')}${li('<path d="M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6z"/>', '<b>Dropped out?</b> If someone leaves an online match, a computer player takes their spot and plays at 80% of their usual points per round.')}${li('<path d="M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6z"/>', '<b>Ranks.</b> Win ranked matches in online rooms to climb from Wood to Master. 100 LP moves you up a division, and a new tier takes a promotion series: win 2 of 3. Leaving a ranked match counts as a loss.')}${li('<circle cx="6" cy="7" r="2.5"/><circle cx="18" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/><path d="M12 4v16"/>', '<b>Teams.</b> In 2 v 2, one teammate stands at each board. The other end throws back next round.')}${li('<path d="M4 5h16v11H11l-5 4v-4H4z"/>', '<b>Taunt.</b> While your opponent is up, spend 50% of your special to taunt them, once a round. They get nervous, and their meter runs faster until the round ends. Cricky, Dotion, Nix and anyone else wearing headphones can turn them up for 20% to block it.')}${li('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', '<b>Outfits.</b> On the character screen, scroll the outfits under a player and tap one. Anyone can wear any of them.')}${li('<circle cx="12" cy="12" r="9"/><path d="M8 16c2-3 6-3 8 0M9 9h.01M15 9h.01"/>', '<b>Reactions.</b> Tap Upset to throw your hands on your head. Players also do it on their own when a throw scores nothing.')}${li('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', '<b>Shot clock.</b> You have 20 seconds for each throw. Run out and that bag is lost. Practice has no clock.')}${li('<path d="M3 18l6-6 4 4 8-10"/>', '<b>Combos.</b> A slide is 2 taps, power then release. Airmail, Cut shot and Roll bag start with a power tap for distance, then a 3-tap combo for the line. Hit all 3 white marks for a perfect throw.')}${li('<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>', '<b>Special bar.</b> Every throw adds 25%, and it carries over to the next round. A Skill Shot costs 25%, a taunt 50% and an Ultimate all 100%. Slides are free.')}${li('<path d="M12 3l2.800 5.700 6.200.9-4.500 4.400 1 6.200L12 17.300 6.500 20.200l1-6.200L3 9.600l6.200-.9z"/>', '<b>Levels.</b> The character you play earns XP in matches: 10 for a bag in the hole, 4 for one on the board, 30 for finishing and 50 more for a win. Each level gives 1 skill point. Touch slows the power bar. Aim slows the release and widens its white zone. Luck widens the 3 combo marks. Practice gives no XP.')}</ul><h2>Shots</h2><ul class="how">${Object.entries(TYPES).filter(([k]) => !HID.includes(k)).map(([, p]) => li(p.i, `<b>${p.n}.</b> ${p.d}`)).join('')}</ul><h2>Ultimates</h2><p>These take a full special bar. Aim, tap Throw once, and it can’t miss: no meter and no combo. Magnet and Grease go on whatever shot you pick. Knockout, Bar of soap and And 1 are shots of their own.</p><ul class="how">${Object.values(POW).map(p => li(p.i, `<b>${p.n}.</b> ${p.d}`)).join('')}</ul>`);
}

/* ---------- ranks: eight tiers from Wood to Master, four divisions in each, won and lost in ranked rooms ---------- */
const TIERS = ['Wood', 'Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master'], DIV = ['IV', 'III', 'II', 'I'], LOSS = [6, 10, 14, 17, 19, 21, 23, 25], whole = (v, a, b) => { v = Math.round(+v); return Number.isFinite(v) ? clamp(v, a, b) : a; };
const cleanRank = r => { r = r && typeof r === 'object' ? r : {}; const t = whole(r.t, 0, 7), s = Array.isArray(r.s) && t < 7 ? r.s.slice(0, 2).map(v => v ? 1 : 0) : null; return { t, d: t > 6 ? 0 : whole(r.d, 0, 3), lp: whole(r.lp, 0, t > 6 ? 9999 : 100), s, pk: Math.max(t, whole(r.pk, 0, 7)) }; };
const rankName = r => r.t > 6 ? 'Master' : TIERS[r.t] + ' ' + DIV[r.d], rankScore = r => r.t * 4 + r.d + Math.min(100, r.lp) / 100;
const badge = (t, c = '') => `<i class="rkb ${c}" style="background-position:${t % 4 * 100 / 3}% ${t > 3 ? 100 : 0}%" role="img" aria-label="${TIERS[t]}"></i>`;
/* A win is worth about 24 LP, more against a higher rank. Losses cost little in Wood and more further up. At 100 LP you move up a division.
   Leaving a tier takes a promotion series: win 2 of 3. A tier, once reached, is never lost. */
function rankStep(was, won, opp) {
  const r = cleanRank(was); if (r.s) { r.s.push(won ? 1 : 0); const up = r.s.filter(Boolean).length, dn = r.s.length - up; if (up > 1) { r.t++; r.d = r.lp = 0; r.s = null; r.pk = Math.max(r.pk, r.t); return { r, n: 0, up: 2, note: `Promoted to ${rankName(r)}!` }; } if (dn > 1) { r.s = null; r.lp = 60; return { r, n: -40, up: 0, note: 'Promotion series lost. Back to 60 LP.' }; } return { r, n: 0, up: 0, note: `Promotion series: ${up} won, ${dn} lost.` }; }
  const edge = clamp((opp - rankScore(r)) * 1.5, -7, 7), n = won ? Math.round(24 + edge) : -Math.round(clamp(LOSS[r.t] - edge, 3, 30)), lp0 = r.lp; r.lp += n;
  if (r.t > 6) { r.lp = Math.max(0, r.lp); return { r, n: r.lp - lp0, up: 0, note: '' }; }
  if (r.lp >= 100) { if (r.d < 3) { r.d++; r.lp -= 100; return { r, n, up: 1, note: `Up to ${rankName(r)}!` }; } r.lp = 100; r.s = []; return { r, n, up: 1, note: `Promotion series next. Win 2 of 3 to reach ${TIERS[r.t + 1]}.` }; }
  if (r.lp < 0) { if (r.d && !lp0) { r.d--; r.lp = 75; return { r, n, up: 0, note: `Down to ${rankName(r)}.` }; } r.lp = 0; return { r, n: -lp0, up: 0, note: r.d ? 'At 0 LP. One more loss drops a division.' : '' }; }
  return { r, n, up: 0, note: '' };
}
const nextUp = r => r.t > 6 ? 'Top tier' : r.s ? `Series for ${TIERS[r.t + 1]}: win 2 of 3` : r.d > 2 ? `${100 - r.lp} LP to the ${TIERS[r.t + 1]} series` : `${100 - r.lp} LP to ${TIERS[r.t]} ${DIV[r.d + 1]}`;
const dots = r => r.s ? `<span class="srs" aria-label="Promotion series">${[0, 1, 2].map(i => `<u class="${i < r.s.length ? r.s[i] ? 'w' : 'l' : ''}">${i < r.s.length ? r.s[i] ? '✓' : '✕' : ''}</u>`).join('')}</span>` : '';
const rankCard = (r, d) => `<div class="rkc t${r.t}">${badge(r.t)}<div><b>${rankName(r)}</b><em>${r.lp} LP${d && d.n ? `<strong class="${d.n > 0 ? 'w' : 'l'}">${d.n > 0 ? '+' : '−'}${Math.abs(d.n)}</strong>` : ''}</em><i><u style="width:${r.t > 6 ? 100 : r.lp}%"></u></i>${dots(r)}<small>${esc(d && d.note || nextUp(r))}</small></div></div>`;

/* ---------- stats, kept for every character you play ---------- */
const NOST = { g: 0, w: 0, l: 0, rd: 0, pt: 0, bt: 0, bi: 0, bo: 0, sl: [0, 0], am: [0, 0], rl: [0, 0], ct: [0, 0], ul: [0, 0], fb: 0, cf: 0, bf: 0, cs: 0, bs: 0, br: 0, mvp: 0, rw: 0, rl2: 0, h: [], rk: null, at: 0 };
function cleanStats(s) {
  s = s && typeof s === 'object' ? s : {}; const o = {}; for (const k in NOST) o[k] = Array.isArray(NOST[k]) && k !== 'h' ? [0, 1].map(i => whole(s[k] && s[k][i], 0, 1e7)) : k === 'h' ? (Array.isArray(s.h) ? s.h : []).slice(0, 20).map(q => ({ at: whole(q && q.at, 0, 1e14), m: String(q && q.m || '').slice(0, 24), v: String(q && q.v || '').slice(0, 40), w: q && q.w ? 1 : 0, a: whole(q && q.a, 0, 99), b: whole(q && q.b, 0, 99), p: whole(q && q.p, 0, 120), lp: Number.isFinite(q && q.lp) ? whole(q.lp, -99, 99) : null })) : k === 'rk' ? cleanRank(s.rk) : whole(s[k], 0, k === 'at' ? 1e14 : 1e7); return o;
}
const statsOf = id => cleanStats((save.st || {})[id]), rankOf = id => statsOf(id).rk;
const stat = (id, f) => { if (!id) return; const o = statsOf(id); f(o); o.at = Date.now(); save.st = Object.assign({}, save.st, { [id]: o }); store(); }, counts = () => M && M.mode !== 'practice' && M.mode !== 'two';
const mergeStats = far => { const o = Object.assign({}, save.st); let ch = false; for (const [k, v] of Object.entries(far || {})) { const a = cleanStats(o[k]), b = cleanStats(v); if (!o[k] || b.g > a.g || b.g === a.g && (b.bt > a.bt || b.bt === a.bt && b.at > a.at)) { o[k] = b; ch = true; } } save.st = o; return ch; };
function statBag(b, pt) { const id = myId(M.cur); if (!id || !counts()) return; const o = S.shot.o, k = o.power ? 'ul' : { slide: 'sl', airmail: 'am', roll: 'rl', cut: 'ct' }[o.type] || 'ul'; stat(id, s => { s.bt++; s[k][0]++; if (b.inHole) { s.bi++; s[k][1]++; s.bs = Math.max(s.bs, ++s.cs); } else { s.cs = 0; if (pt) s.bo++; } }); }
function statRound(p) {
  if (M.mode === 'practice') return; const k = seatUp(); M.sp = M.sp || [[0, 0], [0, 0]]; M.sr = M.sr || [[0, 0], [0, 0]];
  [0, 1].forEach(t => { M.sp[t][k] += p[t]; M.sr[t][k]++; const id = myId(t), four = S.world.bags.filter(b => b.owner === t && b.inHole).length === 4; if (id && counts()) stat(id, s => { s.rd++; s.pt += p[t]; s.br = Math.max(s.br, p[t]); if (four) { s.fb++; s.bf = Math.max(s.bf, ++s.cf); } else s.cf = 0; }); });
}
const matchKind = () => M.co ? 'Team up, stage ' + (M.stage + 1) : M.ppr ? 'Stage ' + (M.stage + 1) : (M.mode === 'net' ? M.ranked ? 'Ranked ' : 'Online ' : 'Computer ') + `${M.fmt} v ${M.fmt}`;
function rankChange(id, won, opp) {                          // moves the rank and remembers what changed, for the end screen
  let d; stat(id, s => { const was = s.rk; d = rankStep(was, won, opp); d.was = was; s.rk = d.r; won ? s.rw++ : s.rl2++; if (d.up === 2 && d.r.t > was.pk) d.zx = 200 * d.r.t; }); { const b = syncBags(); if (b.length) d.note = `${d.note || nextUp(d.r)} New bag: ${b.join(', ')}. Pick it in the shop.`; } save.pend = null; store(); return d;
}
function matchDone(w) {                                      // wins, losses, most valuable player, history and rank
  if (!counts()) return; const all = [0, 1].flatMap(t => M.pl[t].ids.map((_, i) => ({ t, i, p: (M.sp || [[0, 0], [0, 0]])[t][i], r: (M.sr || [[0, 0], [0, 0]])[t][i] }))), top = Math.max(...all.map(q => q.p)), best = all.filter(q => q.p === top), seen = new Set();
  all.forEach(q => { const id = myId(q.t, q.i); if (!id || seen.has(id)) return; seen.add(id); const won = q.t === w; if (M.ranked && (won || !M.guard)) M.rkd = Object.assign(rankChange(id, won, M.opp), { id }); else if (M.ranked) { save.pend = null; store(); } stat(id, s => { s.g++; won ? s.w++ : s.l++; if (won && best.length === 1 && best[0] === q) { s.mvp++; M.mvp = id; } s.h.unshift({ at: Date.now(), m: matchKind(), v: M.pl[1 - q.t].ids.map(x => charOf(x).name).join(', ').slice(0, 40), w: won ? 1 : 0, a: M.pl[q.t].score, b: M.pl[1 - q.t].score, p: Math.round(q.p / Math.max(1, q.r) * 10), lp: M.ranked && M.rkd ? M.rkd.n : null }); s.h.length = Math.min(20, s.h.length); }); });
}
function quitLoss() {                                        // leaving a ranked match counts as a loss, even by closing the page
  const p = save.pend; if (!p || !p.id) return; const d = rankChange(p.id, false, whole(p.opp, 0, 32)); stat(p.id, s => { s.g++; s.l++; s.h.unshift({ at: Date.now(), m: 'Ranked, left early', v: String(p.v || '').slice(0, 40), w: 0, a: 0, b: 0, p: 0, lp: d.n }); s.h.length = Math.min(20, s.h.length); }); pushLv(); return d;
}
const rankHTML = () => M.rkd ? rankCard(M.rkd.r, M.rkd) : '', mvpHTML = () => M.mvp ? `<p class="xg">Most valuable player: ${esc(plainOf(M.mvp).name)}</p>` : '';

/* ---------- profile page ---------- */
const prof = { id: '', tab: 'stats' }, pct = a => a[0] ? Math.round(a[1] / a[0] * 1000) / 10 : 0, one = v => (Math.round(v * 10) / 10).toFixed(1);
const ring = (v, full, txt, l, s) => `<div class="rg"><b>${l}</b><div class="dial" style="--v:${clamp(v / full, 0, 1) * 100}%"><span>${txt}</span></div><small>${s}</small></div>`;
const ago = t => { const m = (Date.now() - t) / 6e4; return m < 1 ? 'Just now' : m < 60 ? Math.floor(m) + ' min ago' : m < 1440 ? Math.floor(m / 60) + ' h ago' : new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };
function profBody(c, s, lv, tab) {
  const kinds = [['sl', 'Slide'], ['am', 'Airmail'], ['rl', 'Roll bag'], ['ct', 'Cut shot'], ['ul', 'Ultimate']], fav = kinds.slice(0, 4).sort((a, b) => s[b[0]][1] - s[a[0]][1])[0], r = s.rk, bar = (l, v, w) => `<div class="sb"><span>${l}<b>${v}</b></span><i><u style="width:${clamp(w, 0, 100)}%"></u></i></div>`;
  return `<div class="pf"><section class="gp who"><div class="art">${body(c, 'blue2')}</div><div class="tx"><h3>${esc(c.name)}</h3><p>${s.bi ? fav[1] + ' specialist' : 'New player'}, level ${lv}</p><dl><dt>Wins and losses</dt><dd>${s.w} won, ${s.l} lost<small>${s.g ? one(s.w / s.g * 100) + '% win rate' : 'No matches yet'}</small></dd><dt>Bag design</dt><dd><i class="bg" style="background:linear-gradient(135deg,${esc(c.bag)} 50%,${esc(c.bag2)} 50%)"></i>${esc(bagOf(c) ? bagOf(c)[0] : Character.OPTIONS.pattern[c.pattern] || 'Plain')}</dd><dt>MVP matches</dt><dd>${s.mvp}</dd></dl></div></section>
  <section class="gp core"><h4>${tab === 'hist' ? 'Match history' : 'Core tournament stats'}</h4>${tab === 'hist' ? (s.h.length ? `<div class="hist">${s.h.map(q => `<div class="${q.w ? 'w' : 'l'}"><b>${q.w ? 'Win' : 'Loss'}</b><span>${esc(q.m)}<small>${q.v ? 'vs ' + esc(q.v) : ''}</small></span><em>${q.a} to ${q.b}<small>${one(q.p / 10)} PPR</small></em><i>${q.lp === null ? '' : (q.lp >= 0 ? '+' : '−') + Math.abs(q.lp) + ' LP'}<small>${ago(q.at)}</small></i></div>`).join('')}</div>` : '<p>No matches yet. Play the computer, a stage or an online room and they show up here.</p>')
    : `<div class="rgs">${ring(s.rd ? s.pt / s.rd : 0, 12, one(s.rd ? s.pt / s.rd : 0), 'PPR', 'Points per round')}${ring(pct(s.am), 100, one(pct(s.am)) + '%', 'Airmail', `${s.am[1]} of ${s.am[0]} in`)}${ring(pct(s.rl), 100, one(pct(s.rl)) + '%', 'Roll bag', `${s.rl[1]} of ${s.rl[0]} in`)}</div><div class="cols"><div class="sbs">${bar('Bags in the hole', zf(s.bi), s.bt ? s.bi / s.bt * 100 : 0)}${bar('Four-bagger streak', 'x' + s.bf, s.bf * 10)}${bar('Slide shots in', one(pct(s.sl)) + '%', pct(s.sl))}${bar('Rounds played', zf(s.rd), Math.min(100, s.rd / 5))}${bar('Cut shots in', one(pct(s.ct)) + '%', pct(s.ct))}${bar('Bags in a row', s.bs, s.bs * 5)}${bar('Four-baggers', s.fb, s.fb * 4)}${bar('Best round', s.br + ' points', s.br / 12 * 100)}</div><div class="cr"><b class="lb2">Current rank</b>${rankCard(r)}<small>Ranked matches: ${s.rw} won, ${s.rl2} lost</small></div></div>`}</section>
  <section class="gp tiers"><h4>Competitive ranking tiers</h4><div>${TIERS.map((n, i) => `<figure class="${i === r.t ? 'on' : i > r.pk ? 'no' : ''}">${badge(i)}<figcaption>${n}</figcaption></figure>`).join('')}</div><p><small>Win ranked matches in online rooms to earn LP. 100 LP moves you up a division, and each new tier takes a promotion series: win 2 of 3. Ranks go up and down inside a tier, but a tier you reach is yours to keep. Every new tier also pays Zello, and from Bronze up it unlocks a ranked bag in the shop.</small></p></section></div>`;
}
function openProfile(id = prof.id || save.team[0][0]) {
  claimSync(); if (locked(id) || !roster().some(c => c.id === id)) id = save.team[0][0]; prof.id = id; const c = charOf(id), lv = levelOf(id).l, y = sheetName === 'prof' ? $('sheet').scrollTop : 0;
  sheet('prof', `<header class="gh"><img src="people/logo.webp" alt=""><h2>Player profile</h2><span class="zb">${COIN}${zf(zello())}</span><button id="x">Done</button></header><div class="ptabs"><label class="wh">Player<select id="pWho">${roster().filter(q => !locked(q.id)).map(q => `<option value="${esc(q.id)}" ${q.id === id ? 'selected' : ''}>${esc(q.name)}, ${rankName(rankOf(q.id))}</option>`).join('')}</select></label><div class="seg" id="pTab"><button data-v="stats" aria-pressed="${prof.tab === 'stats'}">Stats and rank</button><button data-v="hist" aria-pressed="${prof.tab === 'hist'}">Match history</button></div></div>${profBody(c, statsOf(id), lv, prof.tab)}${clm.on ? `<section class="gp"><h4>Main characters</h4>${mains()}<p><small>Tap a player to see their stats.</small></p></section>` : ''}`); if (clm.on) $('sheetIn').querySelector('.mns').onclick = e => { const b = e.target.closest('button'); if (!b) return; const q = b.dataset.main; SND.tap(); if (myClaim() === q) openProfile(q); else if (holder(q)) seePlayer(q, () => openProfile(id)); else if (!myClaim()) openClaim(q); };
  $('sheetIn').classList.add('wide'); $('sheet').scrollTop = y; $('pWho').onchange = e => openProfile(e.target.value); $('pTab').onclick = e => { const b = e.target.closest('button'); if (b) { prof.tab = b.dataset.v; SND.tap(); openProfile(id); } };
}
function peek(p, back) {                                     // someone else in the room: their page, as they sent it
  let tab = 'stats'; const show = () => { sheet('peek', `<header class="gh"><img src="people/logo.webp" alt=""><h2>${esc(p.title || p.chars[0].name)}</h2><button id="pkX">Back</button></header><div class="ptabs"><div class="seg" id="pTab"><button data-v="stats" aria-pressed="${tab === 'stats'}">Stats and rank</button><button data-v="hist" aria-pressed="${tab === 'hist'}">Match history</button></div></div>${profBody(p.chars[0], p.card.st, p.card.lv, tab)}`); $('sheetIn').classList.add('wide'); $('pkX').onclick = back; $('pTab').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.v; show(); } }; }; show();
}
/* ---------- full-length players on gold stands, drawn in turn with the main renderer ---------- */
const pods = new Map(), bodyKey = c => 'b' + JSON.stringify(Object.assign({}, c, { face: c.face ? c.face.length : 0, id: 0, at: 0 })).split('').reduce((h, q) => Math.imul(h ^ q.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(36);
const body = (c, tone = 'blue') => { const k = bodyKey(c) + tone; if (!pods.has(k)) pods.set(k, { c, tone, big: tone === 'blue2', t: 9, i: 0, u: Math.random() * 2, loop: [['hold', 1e9]] }); return `<canvas class="body" data-p="${k}" aria-hidden="true"></canvas>`; };
let podN = 0;
function podsDraw(dt) {
  const cv = document.querySelectorAll('#sheetIn canvas.body'); if (!cv.length) { if (pods.size) podsOff(); return false; } resize(); const need = new Set([...cv].map(e => e.dataset.p)); for (const [k, q] of pods) if (!need.has(k)) { podFree(q); pods.delete(k); }
  for (const q of pods.values()) q.dt = (q.dt || 0) + dt; const e = cv[podN++ % cv.length], q = pods.get(e.dataset.p); if (!q) return true; if (!q.a) stageMake(q); podDraw(q, e, Math.min(0.1, q.dt), 0); q.dt = 0; return true;
}
function podFree(q) { if (!q.a) return; Character.dispose(q.a); [q.disc, q.ring].forEach(m => { m.geometry.dispose(); m.material.dispose(); }); q.bg.dispose(); q.a = null; }
function podsOff() { pods.forEach(podFree); pods.clear(); Art.trim(inUse()); }
const podBack = tone => Arena.cv(200, 260, g => { let r = g.createLinearGradient(0, 0, 0, 260); r.addColorStop(0, '#0c2450'); r.addColorStop(1, '#123a7c'); g.fillStyle = r; g.fillRect(0, 0, 200, 260); r = g.createRadialGradient(100, 120, 5, 100, 120, 130); r.addColorStop(0, tone === 'gold' ? '#e2a93a88' : '#4fc3f599'); r.addColorStop(1, '#0c245000'); g.fillStyle = r; g.fillRect(0, 0, 200, 260); });
/* ---------- characters ---------- */
const thumbs = {};
function thumb(c) {
  if (Art.has(c)) { const k = Art.lookKey(Object.assign({}, c, { fit: 0 })); if (!k) return Art.icon(c); if (thumbs[k]) return thumbs[k]; Art.portrait(Object.assign({}, c, { fit: 0 })).then(u => { if (!u) return; thumbs[k] = u; document.querySelectorAll('img').forEach(i => { if (i.dataset.k === k) i.src = u; }); }); return Art.icon(c); }
  const key = c.id + (c.at || 0); if (thumbs[key]) return thumbs[key];
  const a = Character.build(c, { tex: 512 }), sc = new T.Scene(); sc.add(a, new T.HemisphereLight('#ffffff', '#6a6470', 1.5)); const l = new T.DirectionalLight('#fff', 2.4); l.position.set(-1.5, 2.5, -3); sc.add(l); sc.background = new T.Color(c.shirt).multiplyScalar(0.3); sc.environment = W.env; Character.pose(a, 'stand', 1); a.updateMatrixWorld(true);
  const pc = new T.PerspectiveCamera(27, 1, 0.1, 10), h = a.userData.J.head.getWorldPosition(V3()).y + 0.2; pc.position.set(-0.55, h + 0.06, -1.95); pc.lookAt(0, h - 0.01, -0.03); const rt = R.getPixelRatio(), sz = new T.Vector2(); R.getSize(sz); R.setScissorTest(false); R.setPixelRatio(1); R.setSize(224, 224, false); R.setViewport(0, 0, 224, 224); R.render(sc, pc);
  const k = Arena.cv(224, 224, g => g.drawImage(R.domElement, 0, 0, 224, 224)); R.setPixelRatio(rt); R.setSize(sz.x, sz.y, false); R.setScissorTest(true); Character.dispose(a); return thumbs[key] = k.toDataURL('image/jpeg', 0.85);
}
/* The chosen player on a lit platform beside their stats. It is drawn with the main renderer, then copied to the card. */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOOPS = [['hold', 2.6], ['aim', 0.9], ['throw', 1.3], ['party', 1.5]], STATS = [['touch', 'Touch', 'Slower power bar'], ['aim', 'Aim', 'More accurate'], ['luck', 'Luck', 'Easier combos']];
const TEN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
function stageHTML(c) {
  const lv = c.id && !guests[c.id] ? levelOf(c.id) : null, plus = k => ['h', 'e', 't', 'a', 's'].reduce((n, q) => { const z = c[CATS[q][1]]; return n + (z ? item(q + z)[k] : 0); }, 0), calm = calmOf(c);
  const key = JSON.stringify(Object.assign({}, c, { face: c.face ? c.face.length : 0 })), fresh = !stg || stg.key !== key; if (fresh) { const near = stg && stg.c.id === c.id; stageOff({ key, c, t: near ? 0.7 : 0, i: 0, u: 0 }); } const sp = c.special ? Character.OPTIONS.special[c.special] : 'All-rounder';
  return `<div id="pod" class="${fresh ? 'new' : ''}"><canvas id="stg" aria-hidden="true"></canvas><div class="info" role="status"><b>${esc(c.name)}</b><em>No. ${esc(c.number)}${lv ? ' · Level ' + lv.l : ''}</em>${STATS.map(([k, l, d], j) => `<div class="st" aria-label="${l} ${c[k]}"><span>${l}${c[k] > 10 ? `<strong>${c[k]}</strong>` : ''}<small>${d}</small></span><i>${TEN.map(n => `<u class="${n <= c[k] ? n > c[k] - plus(k) ? 'on gr' : n > c[k] - plus(k) - ((lv && lv.up[k]) || 0) ? 'on up' : 'on' : ''}" style="animation-delay:${0.25 + j * 0.12 + n * 0.04}s"></u>`).join('')}</i></div>`).join('')}<div class="sp"><small>${calm ? `Taunts blocked ${Math.round(calm * 100)}%` : 'Specialty'}</small>${esc(sp)}</div></div></div>`;
}
/* ---------- shop screen ---------- */
const shop = { who: '', cat: 'h', sel: '', sure: false };
function setGear(id, k, n) { const g = Object.assign({}, (save.gear || {})[id]); if (n) g[k] = n; else delete g[k]; save.gear = Object.assign({}, save.gear, { [id]: g }); touchPref(); syncTeams(); }
const bagChips = t => { const u = BAGS[t.n - 1][5]; if (u.every(v => v === u[0])) return `<span>+${u[0]}% every shot</span>`; const m = Math.min(...u), top = u.map((v, i) => [v, i]).filter(([v]) => v > m); return top.map(([v, i]) => `<span>+${v}% ${BSTAT[i]}</span>`).join('') + (m ? `<span class="lo">+${m}% the rest</span>` : ''); };
const chips = t => [['touch', 'Touch'], ['aim', 'Aim'], ['luck', 'Luck']].filter(([k]) => t[k]).map(([k, l]) => `<span>+${t[k]} ${l}</span>`).join('') + (t.calm ? `<span class="cm">${t.calm >= 100 ? 'Cancels taunts' : `Blocks ${t.calm}% of taunts`}</span>` : '');
const pic = t => `<i class="ip" style="background-image:url(people/shop_${t.k}.webp);background-position:${(t.n - 1) % 6 * 20}% ${((t.n - 1) / 6 | 0) * 100 / 3}%"></i>`;
function openShop() {
  syncBags();
  if (locked(shop.who) || !roster().some(c => c.id === shop.who)) shop.who = save.team[0][0]; const id = shop.who, g = gearOf(id), k = shop.cat; if (!item(shop.sel) || shop.sel[0] !== k) { shop.sel = k + (g[k] || 1); shop.sure = false; }
  const t = item(shop.sel), have = owns(t.id), on = g[k] === t.n, bal = zello(), short = t.price - bal, all = SHOP[k].map((_, i) => item(k + (i + 1))).sort((a, b) => k === 'b' ? a.n - b.n : a.price - b.price), B0 = k === 'b' && BAGS[t.n - 1], shut = B0 && B0[6] && !have;
  sheet('shop', `<header><h2>Shop</h2><span class="zb" role="status" aria-label="${zf(bal)} Zello">${COIN}${zf(bal)}</span><button id="x">Done</button></header><div class="seg ct" id="sCat">${Object.entries(CATS).map(([q, [l]]) => `<button data-c="${q}" aria-pressed="${q === k}">${l}</button>`).join('')}</div>${k === 'b' ? bagView(t) : stageHTML(charOf(id, Object.assign({}, g, { [k]: t.n })))}
  <div class="buy t${t.tier}">${pic(t)}<div><small>${TIER[t.tier]}${on ? k === 'b' ? ', using it' : ', wearing it' : have ? ', yours' : ''}</small><b>${esc(t.name)}</b><p class="ch">${k === 'b' ? bagChips(t) : chips(t)}</p></div>${shut ? `<button id="sBuy" disabled>${LOCK} Reach ${bagNeed(B0)} in ranked</button>` : have ? `<button id="sBuy" class="${on ? '' : 'primary'}">${on ? k === 'b' ? 'Go back to my own bag' : 'Take it off' : k === 'b' ? 'Use this bag' : `Wear it`}</button>` : short > 0 ? `<button id="sBuy" disabled>${COIN}${zf(t.price)}. You need ${zf(short)} more</button>` : `<button id="sBuy" class="primary">${COIN}${shop.sure ? `Tap again to spend ${zf(t.price)}` : `Buy for ${zf(t.price)}`}</button>`}</div>
  <label class="wh">Shopping for<select id="sWho2">${roster().filter(c => !locked(c.id)).map(c => `<option value="${esc(c.id)}" ${c.id === id ? 'selected' : ''}>${esc(c.name)}, level ${levelOf(c.id).l}</option>`).join('')}</select></label>
  <div id="goods">${all.map(q => `${k === 'b' && q.n === 1 ? '<h3>Bags to buy</h3>' : k === 'b' && q.n === 11 ? '<h3>Ranked bags<small>Win ranked matches to unlock them</small></h3>' : ''}<button data-q="${q.id}" class="t${q.tier}${q.id === t.id ? ' sel' : ''}" aria-pressed="${q.id === t.id}">${pic(q)}<b>${esc(q.name)}</b><span class="ch">${k === 'b' ? bagChips(q) : chips(q)}</span><em>${g[k] === q.n ? k === 'b' ? 'Using' : 'Wearing' : q.tier === 'K' && !owns(q.id) ? LOCK + bagNeed(BAGS[q.n - 1]) : owns(q.id) ? 'Yours' : COIN + zf(q.price)}</em></button>`).join('')}</div><p><small>${k === 'b' ? 'The number is how much slower the bar moves on that shot, which makes the combo easier to hit. A push is a slide thrown while a bag is on the board, and a push bag also drives harder over 100. ' : ''}Anything you buy can be worn by all of your characters. Win matches to earn Zello: harder opponents, later stages and online wins pay the most.</small></p>`);
  $('sheetIn').classList.add('shopping');
  $('sCat').onclick = e => { const b = e.target.closest('button'); if (b) { shop.cat = b.dataset.c; shop.sel = ''; SND.tap(); openShop(); } };
  $('goods').onclick = e => { const b = e.target.closest('button'); if (b) { shop.sel = b.dataset.q; shop.sure = false; SND.tap(); keepScroll(openShop); } };
  $('sWho2').onchange = e => { shop.who = e.target.value; shop.sure = false; keepScroll(openShop); };
  $('sBuy').onclick = () => {
    if (owns(t.id)) { setGear(id, k, on ? 0 : t.n); SND.tap(); } else { if (zello() < t.price) return; if (!shop.sure) { shop.sure = true; return keepScroll(openShop); } save.own = Object.assign({}, save.own, { [t.id]: t.price }); shop.sure = false; setGear(id, k, t.n); pushLv(); SND.power(); buzz([20, 40, 40]); }
    homeBtns(); keepScroll(openShop);
  };
}
const zero = c => c.jersey ? 'My jersey' : c.art > 9 ? 'Own clothes' : 'Team jersey';
function fitPics(box, c) {
  box.querySelectorAll('canvas').forEach(k => { const i = +k.dataset.c, g = k.getContext('2d'); if (i > 0) return g.drawImage(Art.swatch(i), 0, 0); if (c.jersey || i < 0) return g.drawImage(Art.jerseySwatch(c), 0, 0); if (c.art > 9) { const im = new Image(); im.onload = () => { g.fillStyle = '#1d5fc0'; g.fillRect(0, 0, 160, 176); g.drawImage(im, -8, 0, 176, 176); }; im.src = Art.icon(c); return; } g.fillStyle = '#fff'; g.fillRect(0, 0, 160, 176); g.fillStyle = '#2560ad'; g.fillRect(0, 0, 22, 176); g.fillRect(138, 0, 22, 176); const l = Character.logo(); if (l) g.drawImage(l, 26, 40, 108, 108 * l.height / l.width); });
}
const fitRow = c => `<div class="opt" id="fitBox">Outfit<div id="fits">${Character.OPTIONS.fit.slice(0, 25).map((n, i) => `<button data-f="${i}" aria-pressed="${c.fit === i}"><canvas width="160" height="176" data-c="${i}"></canvas>${esc(i ? n : zero(c))}</button>`).join('')}</div></div>`;
function fitBind(id, after) {                                 // pictures on the outfit buttons, and what a tap does
  const box = $('fits'); fitPics(box, charOf(id));
  const on = box.querySelector('[aria-pressed=true]'); box.scrollLeft = S.fitX != null && S.fitFor === id ? S.fitX : on ? on.offsetLeft - box.offsetLeft - 90 : 0;
  box.onclick = e => { const b = e.target.closest('button'); if (!b) return; S.fitX = box.scrollLeft; S.fitFor = id; save.fits = Object.assign({}, save.fits, { [id]: +b.dataset.f }); if (gearOf(id).t) setGear(id, 't', 0); touchPref(); SND.tap(); after(); };
}
function podDraw(q, cv, dt, shift) {                          // one player on a stand, copied from the main renderer to a card
  const LOOP = q.loop || LOOPS;
  const cw = cv.clientWidth, ch = cv.clientHeight, mw = R.domElement.width, mh = R.domElement.height; if (!cw || !ch || !mw) return; const k = Math.min(Math.min(2, devicePixelRatio || 1), mw / cw, mh / ch), w = Math.floor(cw * k), h = Math.floor(ch * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  q.t += dt; q.u += dt; if (calm) { q.i = 0; q.u = 1; } else if (q.u > LOOP[q.i][1]) { q.u = 0; q.i = (q.i + 1) % LOOP.length; }
  const a = q.a, u = a.userData, [n] = LOOP[q.i], th = n === 'throw' ? Math.min(1.45, q.u * 1.35) : 0, e = calm ? 1 : 1 - Math.pow(1 - Math.min(1, q.t / 0.7), 3), turn = (1 - e) * Math.PI * 2, drawn = !!u.art;
  a.rotation.y = -0.22 + turn + (drawn || calm ? 0 : Math.sin(q.t * 0.7) * 0.3); u.right.visible = !drawn && n !== 'party' && th < 0.97; a.scale.set(drawn ? Math.max(0.12, Math.abs(Math.cos(turn))) : 1, 1, 1);
  Character.pose(a, n === 'party' ? (drawn ? 'party' : 'party:' + (q.c.move || 0)) : n, dt, th); a.position.y = calm ? 0 : Math.max(0, 0.5 * (1 - e)); q.ring.scale.setScalar(1 + (calm ? 0 : Math.sin(q.t * 2.4) * 0.02)); q.ring.material.color.set(q.t < 0.35 ? '#ffffff' : q.tone ? '#ffe9a0' : '#8fdcff');
  const c = q.cam, H = Math.max(q.tall * (q.tone ? (q.big ? 1.44 : 1.75) : 1.52) + 0.25, q.tone ? (q.big ? 1.12 : 1.4) * ch / cw : 0), z = H / 2 / Math.tan(13 * Math.PI / 180) * 1.02; c.aspect = cw / ch; c.setViewOffset(cw, ch, cw * shift, 0, cw, ch); c.position.set(0, H / 2 + 0.1, -z); c.lookAt(0, H / 2 - 0.16, 0); c.updateMatrixWorld(); if (drawn) Art.face(a, c);
  const pr = R.getPixelRatio(), sh2 = R.shadowMap.needsUpdate; R.shadowMap.needsUpdate = false; R.setViewport(0, 0, w / pr, h / pr); R.setScissor(0, 0, w / pr, h / pr); R.render(q.sc, c); R.shadowMap.needsUpdate = sh2;
  cv.getContext('2d', { alpha: false }).drawImage(R.domElement, 0, mh - h, w, h, 0, 0, w, h);
}
function stageOff(next = null) { if (!stg) { stg = next; return; } if (stg.a) { Character.dispose(stg.a); stg.disc.geometry.dispose(); stg.ring.geometry.dispose(); stg.disc.material.dispose(); stg.ring.material.dispose(); stg.bg.dispose(); } stg = next; Art.trim(inUse()); }
function stageMake(q) {
  const a = q.a = Character.build(Object.assign({}, q.c), { tex: 1024 }), sc = q.sc = new T.Scene(), l = new T.DirectionalLight('#fff', 2.3), disc = q.disc = new T.Mesh(new T.CylinderGeometry(0.44, 0.5, 0.07, 40), new T.MeshBasicMaterial({ color: q.tone ? '#c8922a' : '#123f9e' })), ring = q.ring = new T.Mesh(new T.TorusGeometry(0.45, 0.014, 8, 48), new T.MeshBasicMaterial({ color: '#8fdcff' })); disc.position.y = -0.036; ring.rotation.x = Math.PI / 2; l.position.set(-1.5, 2.5, -3);
  const bg = q.tone ? podBack(q.tone) : Arena.cv(256, 160, g => { let r = g.createLinearGradient(0, 0, 0, 160); r.addColorStop(0, '#0d3a9c'); r.addColorStop(1, '#0a246c'); g.fillStyle = r; g.fillRect(0, 0, 256, 160); r = g.createRadialGradient(70, 74, 4, 70, 74, 92); r.addColorStop(0, '#4fc3f5'); r.addColorStop(0.55, '#2470d8aa'); r.addColorStop(1, '#0d3a9c00'); g.fillStyle = r; g.fillRect(0, 0, 256, 160); g.fillStyle = '#ffffff10'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 58 - 40, 160); g.lineTo(i * 58 + 20, 0); g.lineTo(i * 58 + 38, 0); g.lineTo(i * 58 - 22, 160); g.fill(); } });
  q.bg = new T.CanvasTexture(bg); q.bg.colorSpace = T.SRGBColorSpace; sc.background = q.bg; sc.environment = W.env; { const m = a.userData.right = Arena.heldBag(q.c); m.rotation.z = Math.PI / 2; m.scale.setScalar(1.1); m.position.set(...HOLD); a.userData.grip.R.add(m); a.userData.stack = []; } sc.add(a, disc, ring, l, new T.HemisphereLight('#ffffff', '#6a6470', 1.5)); 
  Character.pose(a, 'hold', 0.01); a.updateMatrixWorld(true); q.tall = Math.max(1.05, a.userData.J.head.getWorldPosition(V3()).y + 0.3); q.cam = new T.PerspectiveCamera(26, 1, 0.1, 20);
}
function stageDraw(dt) {
  const cv = $('stg'); if (!stg || !cv) { stageOff(); return false; } if (!stg.a) stageMake(stg); podDraw(stg, cv, dt, 0.24); return true;
}
let slot = [0, 0];
function openChars() {
  claimSync(); const lk = id => !slot[0] && locked(id);
  const seat = (t, i) => `<button data-t="${t}" data-i="${i}" aria-pressed="${slot[0] === t && slot[1] === i}">${esc(charOf(save.team[t][i]).name)}</button>`;
  sheet('chars', head('Characters') + (clm.on && !myClaim() && MAIN.some(id => !holder(id)) ? `<button id="toClaim" class="primary">Pick your main character</button>` : '') + `<div class="two"><div class="opt">Your team<div class="seg" data-seat>${[0, 1].map(i => seat(0, i)).join('')}</div></div><div class="opt">Opponents<div class="seg" data-seat>${[0, 1].map(i => seat(1, i)).join('')}</div></div></div>${stageHTML(charOf(save.team[slot[0]][slot[1]]))}${ptsBtn(save.team[slot[0]][slot[1]])}${lvPanel(save.team[slot[0]][slot[1]])}<button id="toProf" class="zs">${badge(rankOf(save.team[slot[0]][slot[1]]).t)}Profile and stats<b>${rankName(rankOf(save.team[slot[0]][slot[1]]))}</b></button><button id="toShop" class="zs">${COIN}Shop for ${esc(charOf(save.team[slot[0]][slot[1]]).name)}<b>${zf(zello())}</b></button>${fitRow(charOf(save.team[slot[0]][slot[1]]))}<div id="roster">${roster().map(c => `<div class="card ${save.team[slot[0]][slot[1]] === c.id ? 'sel' : ''}${lk(c.id) ? ' lockd' : ''}"><button class="pick" data-id="${esc(c.id)}"><img alt="" ${Art.has(c) ? `class="art" data-k="${esc(Art.lookKey(Object.assign({}, c, { fit: 0 })))}"` : ''} src="${c.face ? esc(c.face) : thumb(c)}">${esc(c.name)}${lk(c.id) ? `<small>${holder(c.id) ? esc(whose(c.id)) : myClaim() ? 'Not taken yet' : 'Free to pick'}</small>` : ''}</button>${lk(c.id) ? LOCK : ''}<button class="ed" ${locked(c.id) ? 'hidden' : ''} data-ed="${esc(c.id)}" aria-label="Edit ${esc(c.name)}"><svg width="20" height="20" viewBox="0 0 24 24"><path d="M4 20l1-5L16 4l4 4L9 19z"/></svg></button></div>`).join('')}<div class="card"><button class="new" id="mk">${ico('<path d="M12 5v14M5 12h14"/>').replace('<svg', '<svg style="margin:0 auto 8px"')}New character</button></div></div><p><small>Tap a seat, then a player. The first seat is the captain and sets the team colors. 1 v 1 uses only the captains.</small></p>`);
  fitBind(save.team[slot[0]][slot[1]], () => { syncTeams(); keepScroll(openChars); });
  $('sheetIn').querySelectorAll('[data-seat]').forEach(g => g.onclick = e => { const b = e.target.closest('button'); if (b) { slot = [+b.dataset.t, +b.dataset.i]; keepScroll(openChars); } });
  $('roster').onclick = e => { const p = e.target.closest('.pick'), d = e.target.closest('.ed'); if (p && lk(p.dataset.id)) { SND.tap(); const id = p.dataset.id; return holder(id) ? seePlayer(id, openChars) : myClaim() ? call(mainOf(id).name + ' is not taken yet', 'You already have your character', 1700) : openClaim(id); } if (p) { SND.tap(); seatChar(p.dataset.id); keepScroll(openChars); } if (d) startEdit(plainOf(d.dataset.ed)); }; $('mk').onclick = () => startEdit(null); if ($('toClaim')) $('toClaim').onclick = () => openClaim(''); if ($('toPts')) $('toPts').onclick = () => { SND.tap(); openPts(save.team[slot[0]][slot[1]], openChars); }; $('toProf').onclick = () => openProfile(save.team[slot[0]][slot[1]]); $('toShop').onclick = () => { shop.who = save.team[slot[0]][slot[1]]; openShop(); };
}
const keepScroll = f => { const y = $('sheet').scrollTop; f(); $('sheet').scrollTop = y; };
function seatChar(id) {                                     // put a player in the chosen seat; if they already sit elsewhere, swap
  const [t, i] = slot; if (!t && locked(id)) return; const old = save.team[t][i]; save.team.forEach(q => q.forEach((v, k) => { if (v === id) q[k] = old; })); save.team[t][i] = id; touchPref(); syncTeams();
}
function syncTeams() { if (clm.on && [0, 1].some(i => locked(save.team[0][i])) && fixTeam()) return; if (!M || M.mode === 'net') return; M.pl.forEach((p, t) => { if (t && M.ppr) return; p.ids = save.team[t].slice(0, M.fmt).map(x => charOf(x).id); }); if (S.phase === 'edit' || S.phase === 'bump' || S.phase === 'taunt') return; dress(); recolor(); hud(); }
function recolor() { S.world.bags.forEach((b, i) => { const m = Arena.bagMesh(kit(b.owner, seatUp()), b.stickDown, b.power); m.visible = S.meshes[i].visible; W.sc.remove(S.meshes[i]); W.sc.add(m); S.meshes[i] = m; Arena.drape(m, b.p); }); }
const PAL = { skin: ['#f4d3b8', '#e8b795', '#c98d63', '#a26a44', '#7b4b32', '#4f2f20'], hairColor: ['#1a1210', '#3a2417', '#7a4a22', '#c9973f', '#b5472a', '#9a9a9a', '#f0ece2', '#e0567d'], cloth: ['#1459d9', '#d8352a', '#e07a1f', '#f7c948', '#2f7a4a', '#11878d', '#2456b8', '#6b3fb5', '#c43d78', '#16181d', '#8d939c', '#ffffff'] };
const TABS = { look: 'Face', tint: 'Colors', fit: 'Outfit', moves: 'Bags', skill: 'Skills' };
const FIELDS = { look: [['text', 'name', 'Name', 16], ['text', 'number', 'Number', 2], ['faces']], tint: [['tint', 'tone', 'Skin'], ['tint', 'hcol', 'Hair']], fit: [['fits'], ['col', 'shirt', 'Jersey', 'cloth'], ['col', 'trim', 'Trim', 'cloth'], ['col', 'pants', 'Shorts', 'cloth'], ['col', 'shoes', 'Shoes', 'cloth']], moves: [['opt', 'pattern', 'Design'], ['col', 'bag', 'Bag color', 'cloth'], ['col', 'bag2', '2nd color', 'cloth'], ['opt', 'emblem', 'Emblem']], skill: [] };
const FACES = [2, 1, 3, 9, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18];
/* ---------- first visit: make your own player ---------- */
const ownChars = () => Object.values(save.chars).filter(c => !c.gone && !starter(c.id));
function homeBtns() { { const r = rankOf(save.team[0][0]); $('hProfT').textContent = rankName(r); $('hProfB').innerHTML = badge(r.t); } $('hShopT').textContent = zf(zello()) + ' Zello'; $('hNet').hidden = !Net.available; $('hSoloT').textContent = cleared() >= STAGES ? 'All 18 stages cleared' : `Stage ${cleared() + 1} of ${STAGES}`; const b = $('hAcct'), u = acct.user; b.hidden = !self.Cloud; b.classList.toggle('bad', acct.state === 'err'); b.querySelector('span').textContent = !u ? 'Sign in' : acct.state === 'busy' ? 'Saving…' : acct.state === 'err' ? 'Not saved online' : (u.name.split(' ')[0] || 'Account') + ', saved'; }
function welcome() {
  if (clm.on && acct.user && !myClaim()) return openClaim('');
  sheet('welcome', `<h2>Create your player</h2><p>Make your own cornhole player: add your name and number, pick a face, change the skin and hair colors, and choose your jersey, outfit and bags. Then place your skill points and pick one specialty shot.</p><div class="list"><button class="primary" id="wMake">Create my player</button><button id="wPick">Use a ready-made player</button></div>${clm.on && !acct.user ? '<p>Sign in to pick a main character, like Cricky or Hoshi, that belongs only to you.</p>' : ''}<p><small>You can change your player any time under Characters.</small></p>`); $('sheetIn').style.marginTop = '14vh';
  $('wMake').onclick = () => { wake(); firstEdit(); }; $('wPick').onclick = () => { wake(); met(); if (!lateJoin()) openChars(); };
}
const met = () => { save.met = true; store(); }, lateJoin = () => { const j = Net.available && /join=/.test(location.hash); if (j) openOnline(); return j; };
function firstEdit() { slot = [0, 0]; startEdit(null); S.first = true; S.draft.name = ''; Object.assign(S.draft, { shirt: '#ffffff', trim: '#1459d9', pants: '#1459d9', shoes: '#1459d9', bag: '#1459d9', bag2: '#ffffff' }); reDraft(); editUI(); }
function surprise() {                                         // a random look; the name, number, photo and skills stay as they are
  const d = S.draft, O = Character.OPTIONS, r = a => a[Math.random() * a.length | 0], n = k => Math.random() * O[k].length | 0;
  Object.assign(d, { art: r(freeFaces()), face: null, tone: Math.random() < 0.5 ? 0 : n('tone'), hcol: Math.random() < 0.4 ? 0 : n('hcol'), jersey: 1, fit: Math.random() < 0.5 ? 0 : Math.random() * 25 | 0, shirt: r(PAL.cloth), pants: r(PAL.cloth), shoes: r(PAL.cloth), bag: r(PAL.cloth), pattern: n('pattern'), emblem: n('emblem'), move: n('move') });
  const other = c => r(PAL.cloth.filter(q => far2(q, c) > 0.45)) || '#ffffff'; d.trim = other(d.shirt); d.bag2 = other(d.bag); SND.tap(); reDraft(); editUI();
}
function startEdit(c) {
  const copy = !c; S.back = S.phase === 'home' || !M ? 'home' : S.phase; if (!M) newMatch('practice'); S.draft = Object.assign({}, Character.DEFAULT, c || {}); delete S.draft.preset; delete S.draft.artAt; if (copy) { Object.assign(S.draft, { touch: 1, aim: 1, luck: 1, special: 0, art: freeFaces()[0], jersey: 1, shirt: '#ffffff', trim: '#1459d9', pants: '#1459d9', shoes: '#1459d9', bag: '#1459d9', bag2: '#ffffff' }); S.draft.id = 'c-' + Date.now().toString(36) + (Math.random() * 1e4 | 0); }
  else S.draft.fit = (save.fits || {})[S.draft.id] || 0;
  S.isNew = copy; S.nag = false; S.first = false; S.tab = 'look'; S.phase = 'edit'; S.spin = -0.3; closeSheet(); $('home').hidden = true; $('play').style.display = 'none'; $('edit').hidden = false; $('panel').classList.add('ed'); S.world.bags.length && S.meshes.forEach(m => m.visible = false); hud(); $('tip').hidden = true; W.aim.visible = W.arc.visible = false; guide(); reDraft(); editUI();
}
function reDraft() { actors.forEach(a => Character.dispose(a)); const a = Character.build(S.draft); const u = a.userData; u.right = Arena.heldBag(S.draft); u.right.rotation.z = Math.PI / 2; u.right.position.set(...HOLD); u.grip.R.add(u.right); u.stack = []; u.team = u.seat = 0; W.sc.add(a); a.position.set(BOX[0], 0, PZ); a.rotation.y = S.spin; Character.pose(a, 'hold', 1); actors = [a]; showBag(); clearTimeout(S.tidy); S.tidy = setTimeout(() => S.phase === 'edit' && Art.trim(inUse()), 1500); }
function showBag() {                                        // big turning bag beside the player on the Bags tab
  if (S.show) { W.sc.remove(S.show); S.show = null; } if (S.phase !== 'edit' || S.tab !== 'moves') return;
  const g = new T.Group(), m = Arena.heldBag(S.draft); m.rotation.set(-Math.PI / 2, Math.PI, 0, 'XYZ'); g.add(m); g.scale.setScalar(2.9); g.position.set(BOX[0] - 0.47, 1.12, PZ - 0.85); W.sc.add(g); S.show = g;
}
/* Skills: nine points in all, one minimum in each. A new player starts with six to place, and picks one specialty shot. */
const SPECS = [[1, 'slide', 'Slide'], [2, 'airmail', 'Airmail'], [6, 'cut', 'Cut shot'], [3, 'roll', 'Roll bag'], [5, 'soap', 'Bar of soap']], spare = d => 9 - d.touch - d.aim - d.luck;
const skillUI = d => { const left = spare(d), up = S.isNew ? { touch: 0, aim: 0, luck: 0 } : levelOf(d.id).up;
  return `<div class="sk"><div class="pt" role="status"><span class="${S.nag && left ? 'ask' : ''}">${left ? 'Points to place' : 'All 9 points placed'}</span><b>${left}</b></div>${[['touch', 'Touch', 'Slower power bar'], ['aim', 'Aim', 'More accurate'], ['luck', 'Luck', 'Easier combos']].map(([n, l, t]) => `<div class="rw"><span>${l}<small>${t}</small></span><button data-n="${n}" data-v="${d[n] - 1}" aria-label="Less ${l}" ${d[n] <= 1 ? 'disabled' : ''}>−</button><i aria-label="${l} ${d[n]} of 10">${TEN.map(k => `<u class="${k <= d[n] ? 'on' : k <= d[n] + up[n] ? 'on up' : ''}"></u>`).join('')}</i><button data-n="${n}" data-v="${d[n] + 1}" aria-label="More ${l}" ${d[n] >= TOP || left < 1 ? 'disabled' : ''}>+</button></div>`).join('')}
  <div class="${S.nag && !d.special ? 'ask' : ''}" style="font-weight:800">Pick one specialty shot</div><div class="sp1">${SPECS.map(([v, k, l]) => `<button data-n="special" data-v="${v}" aria-pressed="${d.special === v}">${ico(TYPES[k].i)}${l}</button>`).join('')}${d.special === 7 ? '<button data-n="special" data-v="7" aria-pressed="true">Airmail and Roll bag</button>' : ''}</div><small>Your specialty gets a slower meter, a bigger sweet spot and smaller misses. You earn more points by leveling up in matches. Points from levels show in gold and are placed on the Characters screen.</small></div>`; };
const faceName = v => (Character.PRESETS.find(p => p.art === v) || {}).name || 'Player';
function editUI() {
  const d = S.draft;
  const F = f => {
    const [k, n, l, a, b, s] = f;
    if (k === 'faces') return `<div class="opt">Face<div id="faces">${FACES.map(v => `<button data-n="art" data-v="${v}" ${d.art !== v && !freeFaces().includes(v) ? 'disabled title="Belongs to another player"' : ''} aria-pressed="${!d.face && d.art === v}" aria-label="${esc(faceName(v))} face"><img alt="" src="${Art.faceIcon(v)}"></button>`).join('')}</div></div>`;
    if (k === 'tint') { const ok = Art.canTint(d)[n === 'tone' ? 'skin' : 'hair'], P = n === 'tone' ? Art.SKIN : Art.HAIR; return `<div class="f"><span>${l}</span>${ok ? `<div class="chips">${P.map((c, i) => c ? `<button class="sw" data-n="${n}" data-v="${i}" aria-label="${l} color ${i}" aria-pressed="${d[n] === i}" style="background:${c}"></button>` : `<button data-n="${n}" data-v="0" aria-pressed="${!d[n]}">As drawn</button>`).join('')}</div>` : `<small>${n === 'tone' ? 'This face keeps the colors it was drawn with.' : 'This face keeps its own hair color.'}</small>`}</div>`; }
    if (k === 'fits') return `<div class="opt">Outfit<div id="fits">${(starter(d.id) ? [0, -1] : [0]).concat(Art.FITS.slice(0, 24).map((_, i) => i + 1)).map(i => `<button data-w="${i}" aria-pressed="${i < 0 ? !d.fit && !!d.jersey : i ? d.fit === i : !d.fit && (!d.jersey || !starter(d.id))}"><canvas width="160" height="176" data-c="${i}"></canvas>${esc(i > 0 ? Character.OPTIONS.fit[i] : i < 0 || !starter(d.id) ? 'My jersey' : zero(Object.assign({}, d, { jersey: 0 })))}</button>`).join('')}</div></div>${!d.fit && d.jersey ? '' : '<p><small>Changing a color below switches to your own jersey.</small></p>'}`;
    if (k === 'photo') return `<div class="f"><span>Face</span><div class="chips"><button id="ph">${d.face ? 'Change photo' : 'Use a photo'}</button>${d.face ? '<button id="phx">Remove</button>' : ''}<input id="phf" type="file" accept="image/*" hidden></div></div>`;
    if (k === 'text') return `<label class="f" for="f-${n}">${l}<input type="text" id="f-${n}" data-n="${n}" maxlength="${a}" value="${esc(d[n])}" ${n === 'name' ? 'placeholder="Your name"' : ''} autocomplete="off"></label>`;
    if (k === 'rng') return `<label class="f" for="f-${n}">${l}<input type="range" id="f-${n}" data-n="${n}" min="${a}" max="${b}" step="${s}" value="${d[n]}"></label>`;
    if (k === 'opt') return `<div class="f"><span>${l}</span><div class="chips">${Character.OPTIONS[n].map((o, i) => n === 'special' && i === 4 ? '' : `<button data-n="${n}" data-v="${i}" aria-pressed="${d[n] === i}">${o}</button>`).join('')}</div></div>`;
    return `<div class="f"><span>${l}</span><div class="chips">${PAL[a].map(c => `<button class="sw" data-n="${n}" data-v="${c}" aria-label="${l} ${c}" aria-pressed="${d[n] === c}" style="background:${c}"></button>`).join('')}<input type="color" id="f-${n}" data-n="${n}" value="${esc(d[n])}" aria-label="Custom ${l}"></div></div>`;
  };
  const tk = Object.keys(TABS), nextTab = S.first ? tk[tk.indexOf(S.tab) + 1] : '', backTab = S.first ? tk[tk.indexOf(S.tab) - 1] : '';
  const sc = S.tabDrawn === S.tab ? [...document.querySelectorAll('#fields .chips')].map(c => c.scrollLeft) : [], top = S.tabDrawn === S.tab && $('fields') ? $('fields').scrollTop : 0;
  $('edit').innerHTML = `<div id="tabs">${Object.entries(TABS).map(([k, v]) => `<button data-t="${k}" aria-pressed="${S.tab === k}">${v}</button>`).join('')}</div><div id="fields">${S.tab === 'skill' ? skillUI(d) : FIELDS[S.tab].map(F).join('')}</div><div class="row"><button id="eX">${S.first ? backTab ? 'Back' : 'Skip' : 'Cancel'}</button>${mine(d.id) ? `<button id="eD">${starter(d.id) ? 'Reset' : 'Delete'}</button>` : ''}${S.isNew ? '<button id="eR">Surprise me</button>' : ''}<button id="eS" class="primary" style="flex:1">${nextTab ? 'Next: ' + TABS[nextTab] : S.first ? 'Finish' : S.isNew ? 'Save' : 'Save character'}</button></div>`; if ($('eR')) $('eR').onclick = surprise;
  if ($('fits')) { fitPics($('fits'), Object.assign({}, d, starter(d.id) ? { jersey: 0 } : {})); $('fits').scrollLeft = S.fitS || 0; $('fits').onscroll = e => { S.fitS = e.target.scrollLeft; }; }
  S.tabDrawn = S.tab; $('fields').scrollTop = top; document.querySelectorAll('#fields .chips').forEach((c, i) => { if (sc[i]) c.scrollLeft = sc[i]; else { const p = c.querySelector('[aria-pressed=true]'); if (p && S.tab !== 'skill') c.scrollLeft = p.offsetLeft - c.offsetLeft - 60; } });
  $('eX').onclick = () => { if (backTab) { S.tab = backTab; showBag(); editUI(); } else endEdit(false); }; $('eS').onclick = () => { if (nextTab) { S.tab = nextTab; showBag(); editUI(); } else if (S.isNew && !S.nag && (spare(d) > 0 || !d.special)) { S.nag = true; S.tab = 'skill'; showBag(); editUI(); call(spare(d) ? 'Place your points' : 'Pick a specialty', spare(d) ? spare(d) + ' left' : 'One shot you’re best at', 1300); } else endEdit(true); }; if ($('eD')) $('eD').onclick = e => { if (['Delete', 'Reset'].includes(e.target.textContent)) { e.target.textContent = 'Tap to confirm'; return; } const g = { id: d.id, gone: true, at: Date.now() }; save.chars[d.id] = g; if (!starter(d.id)) save.team = save.team.map(q => q.map(v => v === d.id ? (Character.PRESETS.find(z => !save.team.flat().includes(z.id)) || Character.PRESETS[0]).id : v)); syncTeams(); store(); pushChar(g); endEdit(false); };
  if ($('ph')) { $('ph').onclick = () => $('phf').click(); $('phf').onchange = e => e.target.files[0] && cropper(e.target.files[0]); if ($('phx')) $('phx').onclick = () => { d.face = null; reDraft(); editUI(); }; }
}
const redrawn = n => {                                        // a changed number or color means a jersey of their own
  const d = S.draft; if (n === 'art') { d.face = null; return; } if (['shirt', 'trim', 'pants', 'shoes'].includes(n)) { d.jersey = 1; d.fit = 0; } if (n === 'number') d.jersey = 1;
};
let rt; const soon = () => { clearTimeout(rt); rt = setTimeout(() => S.phase === 'edit' && reDraft(), 60); };
$('edit').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t) { S.tab = b.dataset.t; showBag(); return editUI(); } if (b.dataset.w) { const w = +b.dataset.w, d = S.draft; d.fit = Math.max(0, w); if (starter(d.id) && w < 1) d.jersey = w ? 1 : 0; SND.tap(); reDraft(); return editUI(); } if (!b.dataset.n) return; const v = b.dataset.v; S.draft[b.dataset.n] = v[0] === '#' ? v : +v; redrawn(b.dataset.n); reDraft(); editUI(); });
$('edit').addEventListener('input', e => { const n = e.target.dataset.n; if (!n) return; S.draft[n] = e.target.type === 'range' ? +e.target.value : e.target.value; redrawn(n); if (n !== 'name' && n !== 'number') soon(); });
function endEdit(ok) {
  if (ok && clm.on) { const n = S.draft.name.trim().toUpperCase().replace(/[^A-Z0-9]/g, ''), q = MAIN.map(mainOf).find(p => p.name.toUpperCase().replace(/[^A-Z0-9]/g, '') === n && p.id !== S.draft.id); if (q) { S.tab = 'look'; editUI(); return call('That name is taken', q.name + ' is a main character', 1800); } }
  const first = S.first, room = S.room; S.first = S.room = false; if (first) met();
  if (ok) { const d = S.draft; save.fits = Object.assign({}, save.fits, { [d.id]: d.fit }); d.fit = 0; d.name = d.name.trim() || 'Player'; d.at = Date.now(); save.chars[d.id] = d; setPts(d.id, d); if (S.isNew && !save.team.flat().includes(d.id) && !room) save.team[slot[0]][slot[1]] = d.id; /* a new player takes a sub's place first */ syncTeams(); touchPref(); pushChar(d); }
  $('edit').hidden = true; $('play').style.display = 'contents'; $('panel').classList.remove('ed'); if (S.show) { W.sc.remove(S.show); S.show = null; } S.phase = S.back === 'home' ? 'home' : isCpu(M.cur) ? 'cpu' : 'aim'; dress(); recolor(); S.world.bags.forEach((b, i) => S.meshes[i].visible = !b.gone && !b.sunk); if (S.back === 'home') $('home').hidden = false; hud(); guide(); homeBtns();
  if (room && lobby) { if (ok) { lobby.view = ''; pickNet(0, S.draft.id); if (sheetName !== 'lobby') drawLobby(); } else drawLobby(); } else if (first) { lateJoin(); } else openChars();
}
function cropper(file) {
  const im = new Image(), u = URL.createObjectURL(file); im.onerror = () => { URL.revokeObjectURL(u); sheet('crop', head('Photo') + '<p>That file could not be opened as a picture. Try a JPEG or PNG.</p>'); };
  im.onload = () => {
    sheet('crop', `<header><h2>Fit the face</h2></header><p>Drag so the eyes, nose and mouth fill the circle.</p><canvas id="crop" width="320" height="320"></canvas><label class="opt" for="cz">Zoom<input id="cz" type="range" min="1" max="6" step="0.02" value="1.4"></label><div class="row"><button id="cx">Cancel</button><button id="ck" class="primary" style="flex:1">Use this face</button></div>`);
    const c = $('crop'), g = c.getContext('2d'); let x = 0, y = 0, z = 1.4, d = null; const paint = (k = g, n = 320) => { const s = Math.max(n / im.width, n / im.height) * z, w = im.width * s, h = im.height * s, mx = (w - n) / 2, my = (h - n) / 2; x = clamp(x, -mx / n, mx / n); y = clamp(y, -my / n, my / n); k.fillStyle = '#000'; k.fillRect(0, 0, n, n); k.drawImage(im, (n - w) / 2 + x * n, (n - h) / 2 + y * n, w, h); }; paint();
    $('cz').oninput = e => { z = +e.target.value; paint(); }; c.onpointerdown = e => { d = [e.clientX, e.clientY]; c.setPointerCapture?.(e.pointerId); }; c.onpointermove = e => { if (!d) return; const w = c.clientWidth; x += (e.clientX - d[0]) / w; y += (e.clientY - d[1]) / w; d = [e.clientX, e.clientY]; paint(); }; c.onpointerup = c.onpointercancel = () => d = null;
    $('cx').onclick = () => { URL.revokeObjectURL(u); closeSheet(); }; $('ck').onclick = () => { S.draft.face = Arena.cv(176, 176, k => paint(k, 176)).toDataURL('image/jpeg', 0.8); URL.revokeObjectURL(u); closeSheet(); reDraft(); editUI(); };
  }; im.src = u;
}

/* ---------- music settings ---------- */
const musicRow = () => { const two = (k, l) => `<div class="pan">${l}<div class="seg sw2" data-s="${k}"><button data-v="1" aria-pressed="${save[k]}">On</button><button data-v="0" aria-pressed="${!save[k]}">Off</button></div></div>`;
  return `<div class="two">${two('music', 'Music')}${two('sound', 'Sound effects')}</div><div class="pan">Music volume<label class="vol" for="mv"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16 9c1.500 1.500 1.500 4.500 0 6M18.500 6.500c3 3 3 8 0 11"/></svg><input type="range" id="mv" min="0.1" max="1" step="0.05" value="${save.mvol}" aria-label="Music volume" ${save.music ? '' : 'disabled'}><output id="mvo">${Math.round(save.mvol * 100)}%</output></label></div>`; };
const musicBind = () => { const v = $('mv'); if (v) { v.oninput = () => { save.mvol = +v.value; $('mvo').textContent = Math.round(save.mvol * 100) + '%'; Music.level(save.mvol); }; v.onchange = store; } };
addEventListener('pointerup', () => wake()); addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : AC.resume(); });

/* ---------- online ---------- */
const HEX = /^#[0-9a-f]{6}$/i, num = (v, a, b, d) => Number.isFinite(+v) ? clamp(+v, a, b) : d;
function cleanChar(c) {                                       // never trust what another phone sends
  const D = Character.DEFAULT, o = {}; c = c && typeof c === 'object' ? c : {}; for (const k in D) { const d = D[k], v = c[k]; if (k === 'face') o.face = typeof v === 'string' && v.length < 4e5 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : null; else if (typeof d === 'number') o[k] = k === 'build' ? num(v, 0.8, 1.35, 1) : k === 'height' ? num(v, 0.86, 1.12, 1) : ['touch', 'aim', 'luck'].includes(k) ? num(v, 1, 15, 3) : Math.round(num(v, 0, Character.OPTIONS[k] ? Character.OPTIONS[k].length - 1 : 9, 0)); else if (HEX.test(d)) o[k] = HEX.test(v) ? v : d; else o[k] = String(v == null ? d : v).slice(0, k === 'number' ? 2 : 16); } return o;
}
const pair2 = (v, m) => [num(v && v[0], -m, m, 0), num(v && v[1], -m, m, 0)];
const cleanShot = m => ({ n: m.n | 0, late: !!m.late, pure: !!m.pure, e: pair2(m.e, 6), wind: [num(m.wind && m.wind[0], -12, 12, 0), 0, 0], o: { aim: pair2(m.o && m.o.aim, 1.6), loft: num(m.o && m.o.loft, 15, 60, 30), curve: num(m.o && m.o.curve, -10, 10, 0), stick: !!(m.o && m.o.stick), type: m.o && TYPES[m.o.type] ? m.o.type : 'slide', cutA: num(m.o && m.o.cutA, 15, 65, 45), cutD: num(m.o && m.o.cutD, 0, 10, 5), ang: num(m.o && m.o.ang, -25, 25, 0), drive: num(m.o && m.o.drive, 0, 1, 0), power: m.o && Object.hasOwn(POW, m.o.power) ? m.o.power : null } });
/* Every phone plays the same throw, then takes the thrower's final bag positions, so scores can never drift apart. */
function report() { Net.send({ t: 'done', n: M.tn, ch: M.pl.map(p => p.charge), bags: S.world.bags.map(b => ({ p: Array.from(b.p, v => Math.round(v * 1e4) / 1e4), f: [b.landed, b.ground, b.inHole, b.gone, b.sunk].map(v => v ? 1 : 0) })) }); }
function settle(r) {
  if (r.bags.length !== S.world.bags.length) return; S.world.bags.forEach((b, i) => { const q = r.bags[i]; b.p.set(q.p); b.q.set(q.p); b.v.fill(0); [b.landed, b.ground, b.inHole, b.gone, b.sunk] = q.f.map(Boolean); if (b.inHole) b.sunk = true; b.asleep = true; b.imp = b.collect = null; Phys.measure(b); b.vc = [0, 0, 0]; b.sp = 0; if (b.draw) b.draw.set(b.p); Arena.drape(S.meshes[i], b.p, b.load); Arena.ground(S.meshes[i], b); S.meshes[i].visible = !b.gone && !b.sunk; });
}
let lobby = null; const myChar = () => cleanChar(charOf(save.team[0][0])), myCard = () => ({ lv: levelOf(save.team[0][0]).l, rk: rankOf(save.team[0][0]), st: statsOf(save.team[0][0]) }), cleanCard = c => ({ lv: whole(c && c.lv, 1, 999), rk: cleanRank(c && c.rk), st: Object.assign(cleanStats(c && c.st), { rk: cleanRank(c && c.rk) }) });
const cid = () => { if (!save.cid) { save.cid = Array.from(crypto.getRandomValues(new Uint8Array(9)), v => v.toString(36)).join('').slice(0, 14); store(); } return save.cid; };
/* A room has four places: 0 and 1 are team A, 2 and 3 are team B. 1 v 1 uses the first of each, team-up uses team A only. Each holds a person, a computer player, or nobody. */
const places = () => lobby.co ? [0, 1] : lobby.fmt === 1 ? [0, 2] : [0, 1, 2, 3], placeOf = idx => lobby.slots.findIndex(s => s && s.p === idx), freeSpot = () => { const f = places().filter(i => !lobby.slots[i]), n = t => places().filter(i => lobby.slots[i] && (i > 1) === !!t).length; return f.length ? f.sort((a, b) => n(a > 1) - n(b > 1) || a - b)[0] : -1; };
const seatIn = (idx, want) => { const i = lobby.slots[want] === null && places().includes(want) ? want : freeSpot(); if (i < 0) return false; lobby.slots[i] = { p: idx }; return true; };
function fixPlaces() {                                       // the kind of game changed: people without a place get one, before computer players do
  const on = places(), lost = [0, 1, 2, 3].filter(i => !on.includes(i) && lobby.slots[i]).map(i => { const s = lobby.slots[i]; lobby.slots[i] = null; return s; }); lost.filter(s => s.p !== undefined).forEach(s => { let i = freeSpot(); if (i < 0) i = on.find(k => lobby.slots[k].c); if (i !== undefined) lobby.slots[i] = s; });
}
const person = i => { const s = lobby.slots[i]; return s && s.p !== undefined ? lobby.players.find(p => p.idx === s.p) : null; }, preset = id => Character.PRESETS.find(p => p.id === id), bots = () => places().some(i => lobby.slots[i] && lobby.slots[i].c), rankedNow = () => lobby.ranked && !lobby.co && !bots();
const roomKind = () => lobby.co ? 'co' : lobby.fmt === 1 ? '1v1' : '2v2', KIND = { '1v1': '1 v 1', '2v2': '2 v 2', co: '18 stages' };
const playing = () => !!M && M.mode === 'net' && !M.solo && S.phase !== 'over', busy = () => S.phase === 'edit' || M && M.mode === 'net' && !M.solo && !(S.phase === 'over' && sheetName === 'lobby') || sheetName === 'peek';
function pub() { if (Net.hosting && lobby) Lobby.room({ code: Net.code, num: lobby.num, name: lobby.name, host: lobby.players[0].name, lock: !!lobby.pass, kind: roomKind(), stage: lobby.stage, n: places().filter(i => lobby.slots[i]).length, max: places().length, play: playing(), ranked: rankedNow(), look: lobby.look }); }
function nameUp(p) { let n = p.chars[0].name; if (lobby.players.some(q => q !== p && q.name === n)) n = n.slice(0, 13) + ' ' + (lobby.players.indexOf(p) + 1); p.name = n; }
const roomMsg = () => ({ t: 'lobby', name: lobby.name, num: lobby.num, lock: !!lobby.pass, look: lobby.look, co: lobby.co, stage: lobby.stage, fmt: lobby.fmt, to: lobby.to, ranked: lobby.ranked, lvl: lobby.lvl, slots: lobby.slots, players: lobby.players.map(p => ({ idx: p.idx, name: p.name, ready: !!p.ready, chars: p.chars, card: p.card })) });
function tellLobby() { if (!Net.hosting || !lobby) return; const m = roomMsg(); lobby.players.slice(1).forEach(p => Net.send(Object.assign({ you: p.idx }, m), p.idx)); pub(); if (!busy()) drawLobby(); }
function meNew() { const p = lobby && lobby.players.find(q => q.idx === Net.me); if (!p || M.solo) return; p.chars = [myChar()]; p.card = myCard(); if (Net.hosting) { nameUp(p); tellLobby(); } else Net.send({ t: 'pick', chars: p.chars, card: p.card, uid: myUid() }); }
function pickNet(k, id) { slot = [0, 0]; seatChar(id); SND.tap(); meNew(); if (!Net.hosting && !busy()) drawLobby(); }
function startErr() {                                         // why the match cannot start yet, or nothing
  const L = places(); if (L.some(i => !lobby.slots[i])) return Net.hosting ? 'Fill every spot. Wait for someone or add a CPU.' : 'Waiting for more players.'; if (lobby.players.some(p => placeOf(p.idx) < 0)) return 'Too many players for this game.'; const w = lobby.players.slice(1).filter(p => !p.ready); return w.length ? `Waiting for ${w.map(p => p.name).join(' and ')} to get ready.` : '';
}
function startNet() {
  if (!Net.hosting || !lobby) return; if (startErr()) { if (S.phase === 'over' && sheetName !== 'lobby') drawLobby(); return; }
  const T2 = lobby.co ? [[0, 1]] : lobby.fmt === 1 ? [[0], [2]] : [[0, 1], [2, 3]], seen = new Set(), named = c => { let n = c.name; for (let k = 2; seen.has(n); k++) n = c.name.slice(0, 13) + ' ' + k; seen.add(n); return Object.assign({}, c, { name: n }); };
  const m = { t: 'start', alt: Net.newCode(), pass: lobby.pass, co: lobby.co, stage: lobby.stage, fmt: lobby.co ? 2 : lobby.fmt, to: lobby.to, look: lobby.look, lvl: lobby.lvl, ranked: rankedNow(), spin: spinRoll(), names: lobby.players.map(p => p.name), who: lobby.players.map(p => p.idx), own: T2.map(t => t.map(i => person(i) ? person(i).idx : -1)), teams: T2.map(t => t.map(i => named(person(i) ? person(i).chars[0] : cleanChar(preset(lobby.slots[i].c) || Character.PRESETS[0])))), ranks: T2.map(t => t.map(i => person(i) ? person(i).card.rk : null)) }; if (lobby.co) { m.own.push([-1, -1]); m.teams.push([]); }
  lobby.players.forEach(p => p.ready = false); lobby.view = ''; Net.send(m); beginNet(JSON.parse(JSON.stringify(m)));
}
function beginNet(m) {
  const fmt = m.fmt === 2 ? 2 : 1, net = { fmt, spin: spinClean(m.spin), to: [11, 15, 21].includes(m.to) ? m.to : 21, own: [0, 1].map(t => Array.from({ length: fmt }, (_, i) => (m.own[t] || [])[i] | 0)), names: (m.names || []).slice(0, 4).map(n => String(n).slice(0, 16)), teams: [0, 1].map(t => Array.from({ length: fmt }, (_, i) => cleanChar((m.teams[t] || [])[i]))) };
  if (m.co) { const i = net.stage = clamp(m.stage | 0, 0, STAGES - 1), us = net.teams[0].map(c => c.name); net.co = true; net.to = stageTo(i); net.own[1] = [-1, -1]; net.teams[1] = duoFoes(i).map(c => Object.assign({}, c, { name: us.includes(c.name) ? 'Shadow ' + c.name : c.name })); }
  if (S.phase === 'edit') { S.first = S.room = false; $('edit').hidden = true; $('play').style.display = 'contents'; $('panel').classList.remove('ed'); if (S.show) { W.sc.remove(S.show); S.show = null; } }
  closeSheet(); if (save.pend) quitLoss(); S.cheer = 0; S.lastCur = ''; Arena.setLook(W, Arena.LOOKS[m.look] ? m.look : save.look); newMatch('net', null, net); M.lvl = LEVELS[m.lvl] ? m.lvl : 'pro'; M.mineIds = save.team[0].slice(); M.meIdx = Net.me; M.who = (Array.isArray(m.who) ? m.who : []).map(v => v | 0); M.alt = /^[A-Z0-9]{5}$/.test(m.alt) ? m.alt : ''; M.pass = String(m.pass || '').slice(0, 12); pub();
  if (m.ranked && !m.co) { M.ranked = true; const t = 1 - myTeam(), R = ((m.ranks || [])[t] || []).map(r => rankScore(cleanRank(r))); M.opp = R.reduce((a, b) => a + b, 0) / Math.max(1, R.length); save.pend = { id: M.mineIds[0], opp: M.opp, v: M.pl[t].ids.map(x => charOf(x).name).join(', ') }; store(); }
  if (M.co || M.ranked) call(M.co ? 'Stage ' + (M.stage + 1) : 'Ranked match', `First to ${M.to}. ${cfg(S.spn ? S.spn.by : 0).name} spins to see who throws first`, 3000);
}
function again() { if (M.solo) return goHome(); if (Net.hosting) { if (places().some(i => !lobby.slots[i])) return drawLobby(); lobby.players.slice(1).forEach(p => p.ready = p.ready || !!M.asked && M.asked.includes(p.idx)); const w = startErr(); if (w) { call('Not yet', w, 1800); $('again').textContent = 'Waiting for the others to say rematch'; return; } startNet(); } else { Net.send({ t: 'again' }); $('again').textContent = 'Ready for a rematch'; $('again').disabled = true; } }
const kicked = new Set();
Net.handler = (m, from) => {
  const on = M && M.mode === 'net' && !M.solo;
  if (m.t === 'hello' && Net.hosting) {
    const no = why => Net.kick(from, why); if (Number.isInteger(m.back)) { const mv = M && M.moving; if (!mv || mv.back.has(m.back) || !M.own.flat().includes(m.back)) return no('That match has already moved on.'); mv.back.set(m.back, from); return; } if (!lobby || lobby.players.some(p => p.idx === from)) return; const id = String(m.cid || '').slice(0, 20); if (kicked.has(id)) return no('The host removed you from that room.'); if (lobby.pass && String(m.pass || '') !== lobby.pass) return no('That password is not right.'); if (on && S.phase !== 'over') return no('That match has already started.');
    const chars = (Array.isArray(m.chars) ? m.chars : []).slice(0, 1).map(cleanChar); if (!chars.length) return; const by = notYours(chars[0], String(m.uid || '')); if (by) { if (checked.has(m)) return no(`${by} belongs to another player. Pick a different character.`); checked.add(m); claimSync(true).then(() => Net.handler(m, from)); return; } if (!seatIn(from, Number.isInteger(m.was) ? m.was : -1)) return no('That room is full.');
    const p = { idx: from, name: '', chars, cid: id, card: cleanCard(m.card), ready: false }; lobby.players.push(p); nameUp(p); SND.power(); if (!busy()) call(p.name + ' joined', '', 900); return tellLobby();
  }
  if (m.t === 'lobby' && !Net.hosting) {
    const L = (Array.isArray(m.players) ? m.players : []).slice(0, 4).map(p => ({ idx: p.idx | 0, name: String(p.name).slice(0, 16), ready: !!p.ready, card: cleanCard(p.card), chars: (Array.isArray(p.chars) ? p.chars : []).slice(0, 1).map(cleanChar) })); if (!L.length || L.some(p => !p.chars.length)) return; Net.me = m.you | 0; const view = lobby ? lobby.view : '', first = !lobby; if (first) SND.power();
    lobby = { view, name: Lobby.clean(m.name, 24, 'Cornhole room'), num: whole(m.num, 1, 999), pass: m.lock ? '•' : '', look: Arena.LOOKS[m.look] ? m.look : 'finals', co: m.co ? 1 : 0, stage: clamp(m.stage | 0, 0, STAGES - 1), fmt: m.fmt === 2 ? 2 : 1, to: m.to | 0, ranked: !!m.ranked, lvl: LEVELS[m.lvl] ? m.lvl : 'pro', slots: [0, 1, 2, 3].map(i => { const s = Array.isArray(m.slots) && m.slots[i]; return !s ? null : preset(s.c) ? { c: s.c } : L.some(p => p.idx === s.p) ? { p: s.p } : null; }), players: L }; if (Lobby.live) Lobby.leave(); if (first || !busy()) drawLobby(); return;
  }
  if (Net.hosting && lobby && !(on && S.phase !== 'over')) {
    const p = lobby.players.find(q => q.idx === from);
    if (p && m.t === 'pick') { const chars = (Array.isArray(m.chars) ? m.chars : []).slice(0, 1).map(cleanChar); if (chars.length && !notYours(chars[0], String(m.uid || ''))) { p.chars = chars; p.card = cleanCard(m.card); nameUp(p); tellLobby(); } return; }
    if (p && m.t === 'ready') { p.ready = !!m.v; SND.tap(); return tellLobby(); }
    if (p && m.t === 'move') { const i = m.to | 0, a = placeOf(from); if (places().includes(i) && !lobby.slots[i]) { if (a >= 0) lobby.slots[a] = null; lobby.slots[i] = { p: from }; tellLobby(); } return; }
  }
  if (m.t === 'lead' && !Net.hosting && lobby) return takeOver(m);
  if (m.t === 'moved' && !Net.hosting && /^[A-Z0-9]{5}$/.test(m.code)) { const was = lobby ? placeOf(Net.me) : -1; return joinRoom(m.code, String(m.pass || ''), 7, was); }
  if (m.t === 'bye' && !Net.hosting && S.phase === 'edit') S.room = false;
  if (m.t === 'nope') { Net.leave(); lobby = null; if (on) goHome(); return openOnline(String(m.why).slice(0, 120)); }
  if (m.t === 'start' && !Net.hosting) return beginNet(m);
  if (m.t === 'npc' && on && !Net.hosting) { const i = lobby && lobby.players.some(p => p.idx === m.who); toNpc(m.who | 0, num(m.ppr, 1, 10, 4)); if (i) { const k = placeOf(m.who); if (k >= 0) lobby.slots[k] = null; lobby.players = lobby.players.filter(p => p.idx !== m.who); } return; }
  if (m.t === 'sync' && on && !Net.hosting) return synced(m);
  if (on && S.phase !== 'over' && !Net.hosting) { if (m.t === 'vote') return voteAsked(m); if (m.t === 'voteend') return voteDone(false, String(m.why || '').slice(0, 60)); if (m.t === 'ended') return endMatch(String(m.why || '').slice(0, 60)); }
  if (on && Net.hosting && m.t === 'voted') { const v = M.vote; if (!v || v.id !== m.id || !othersOn().includes(from)) return; if (!m.v) return voteDone(false, (M.names[M.who.indexOf(from)] || 'Someone') + ' wants to keep playing'); v.yes.add(from); return voteCheck(); }
  if (m.t === 'bye' || m.t === 'left') {
    if (Net.hosting && lobby && (!on || S.phase === 'over')) { const i = placeOf(from), n = lobby.players.length; if (i >= 0) lobby.slots[i] = null; lobby.players = lobby.players.filter(p => p.idx !== from); if (n === lobby.players.length) return; tellLobby(); if (on && sheetName === 'over' && $('again')) $('again').textContent = 'Back to the room'; if (on && sheetName === 'over' && $('again')) $('again').onclick = drawLobby; return; }
    if (on) return M.moving ? 0 : partnerLeft(from); if (lobby && !Net.hosting) { Net.leave(); lobby = null; openOnline('The host closed the room.'); } return;
  }
  if (on && (m.t === 'taunt' || m.t === 'ears') && m.r > M.round) { (M.later || (M.later = [])).push([m, from]); if (Net.hosting) Net.relay(Object.assign({}, m, { from }), from); return; }      // sent from a round this phone has not reached yet
  if (!on) return; const upNext = () => M.own.some(t => t.includes(from));
  if (m.t === 'again' && Net.hosting && S.phase === 'over') { M.asked = (M.asked || []).concat(from); const p = lobby && lobby.players.find(q => q.idx === from); if (p) p.ready = true; if (sheetName === 'over' && $('again') && !startErr()) $('again').textContent = 'Rematch. Everyone is ready'; else if (sheetName === 'lobby') tellLobby(); return; }
  if (m.t === 'shot' && upNext()) { M.inbox.push(cleanShot(m)); if (M.inbox.length > 8) M.inbox.shift(); }
  if (m.t === 'done' && Array.isArray(m.bags) && m.bags.length <= 8 && m.bags.every(b => b && Array.isArray(b.p) && b.p.length === 108 && b.p.every(Number.isFinite) && Array.isArray(b.f) && b.f.length === 5)) M.res[m.n | 0] = { bags: m.bags, ch: [0, 1].map(i => num(m.ch && m.ch[i], 0, 100, 0)) };
  if (m.t === 'taunt') { const t = m.team ? 1 : 0, pose = [...TAUNTS, ...COMEBACK].some(q => q[0] === m.pose) ? m.pose : 'point'; if (M.brag[t] === M.round || (m.r && m.r !== M.round)) return; if (canTaunt(t)) startTaunt(t, 0, [[pose, String(m.text).slice(0, 36)]], num(m.re, 0, COMEBACK.length - 1, 0) | 0, true); else nervous(t); }
  if (m.t === 'ears') { const t = m.team ? 1 : 0; if (M.press[t] && (!m.r || m.r === M.round) && headphones(cfg(t)) && has(t, EARS)) ears(t, true); }
  if (m.t === 'sad') startSad(m.team ? 1 : 0, clamp(m.i | 0, 0, UPSET.length - 1), true);
  if (m.t === 'bump') { if (S.phase === 'over') $('sheet').hidden = true; if (['aim', 'cpu', 'round', 'over'].includes(S.phase)) startBump(true); else if (M.bumped < M.round) M.bumped = M.round; }
  if (Net.hosting && !m.old) Net.relay(Object.assign({}, m, { from }), from);
};
/* ---------- someone drops out of an online match: a computer player takes the seat at 80% of their points per round ----------
   The host's phone throws for it. If it was the host who left, the next person takes over as host, everyone follows, and the round starts again. */
const npcOf = (t, i = seatUp()) => M && M.npc && M.npc[t] && M.npc[t][i] || null, NPC = 0.8;
function dropPPR(idx) {                                       // career points per round if there is enough of it, otherwise this match, otherwise an average player
  const p = lobby && lobby.players.find(q => q.idx === idx), s = p && p.card && p.card.st; let r = 0, v = 0; M.own.forEach((o, t) => o.forEach((q, i) => { if (q === idx) { r += (M.sr || [[0, 0], [0, 0]])[t][i]; v += (M.sp || [[0, 0], [0, 0]])[t][i]; } }));
  return Math.round(clamp((s && s.rd >= 10 ? s.pt / s.rd : r > 1 ? v / r : s && s.rd > 2 ? s.pt / s.rd : 5) * NPC, 1, 9.6) * 10) / 10;
}
function toNpc(idx, ppr) {                                    // the same on every phone: that person's seats now belong to the computer
  let hit = false; M.npc = M.npc || [[null, null], [null, null]]; M.own.forEach((o, t) => o.forEach((q, i) => { if (q !== idx || idx < 0) return; hit = true; o[i] = -1; M.npc[t][i] = { ppr, owed: i === seatUp() ? live()[t] : 0, got: 0 }; })); if (!hit) return false; M.guard = true;
  const n = M.names[M.who.indexOf(idx)] || 'A player'; if (S.phase === 'cpu') { S.ai = null; S.pt = 0; } hud(); call(n + ' left', `A computer player takes over at ${ppr.toFixed(1)} points per round`, 2600); return true;
}
function partnerLeft(from) {
  const name = M.names[M.who.indexOf(from)] || 'Someone';
  if (S.phase === 'over') { Net.leave(); Lobby.leave(); lobby = null; M.solo = true; if (sheetName === 'lobby' || sheetName === 'peek') { goHome(); return openOnline(name + ' left the room.'); } if (M.co) return duoOver(M.cur); const b = $('again'); if (b) { b.textContent = name + ' left'; b.disabled = true; } if ($('room')) $('room').hidden = true; return; }
  if (!Net.hosting) return from ? 0 : hostGone(); const ppr = dropPPR(from), n = lobby ? placeOf(from) : -1; if (!toNpc(from, ppr)) return;
  if (S.far && (S.phase === 'swing' || S.phase === 'fly')) S.far = false;      // their last throw: this phone settles it for everyone
  if (lobby) { if (n >= 0) lobby.slots[n] = null; lobby.players = lobby.players.filter(p => p.idx !== from); } Net.send({ t: 'npc', who: from, ppr }); pub(); voteCheck();
}
const roundSnap = () => ({ sc: M.pl.map(p => p.score), ch: M.pl.map(p => p.charge), round: M.round, first: M.first, tn: M.tn | 0, rp: M.rp.slice(), sp: M.sp || null, sr: M.sr || null, zb: M.zb });
function rewind(s) {                                         // back to the start of the round
  const n2 = v => Array.isArray(v) ? [0, 1].map(t => [0, 1].map(i => num(v[t] && v[t][i], 0, 9999, 0))) : null; M.pl.forEach((p, t) => { p.score = whole(s.sc && s.sc[t], 0, 99); p.charge = whole(s.ch && s.ch[t], 0, 100); }); M.round = whole(s.round, 1, 99); M.first = s.first ? 1 : 0; M.tn = whole(s.tn, 0, 9999); M.rp = [0, 1].map(t => num(s.rp && s.rp[t], 0, 9999, 0)); M.sp = n2(s.sp); M.sr = n2(s.sr);
  M.inbox = []; M.res = {}; M.later = null; M.gust = null; M.brag = [0, 0]; M.sad = ['', '']; if (M.npc) M.npc.forEach(q => q.forEach(z => { if (z) { z.owed = 0; z.got = 0; } })); if (M.co) M.owed = M.rp[1]; S.bump = S.tnt = S.sad = null; S.bag = null; S.big3 = false; S.sendGust = false; ['sayA', 'sayB', 'taunts'].forEach(k => $(k).hidden = true); S.lastCur = ''; M.moving = null; newRack();
}
async function hostGone() {
  if (M.moving) return; const me = Net.me, m = M, mv = M.moving = { back: new Map([[me, 0]]) }, snap = JSON.parse(JSON.stringify(M.snap || roundSnap())), ppr = dropPPR(0), hostName = M.names[M.who.indexOf(0)] || 'The host', rest = [...new Set(M.own.flat())].filter(i => i > 0).sort((a, b) => a - b), pass = M.pass || '', old = lobby;
  S.phase = 'wait'; hud(); guide(); sheet('wait', `<h2>${esc(hostName)} left</h2><p>Keeping the match going. This takes a few seconds, then the round starts again.</p>`); const still = () => M === m && M.moving === mv;
  if (rest[0] === me) {
    try { await Net.host(M.alt); } catch (e) { console.warn('move', e); if (still()) lostMe(snap); return; } if (!still()) return; const stop = Date.now() + 15000; while (mv.back.size < rest.length && Date.now() < stop) { await new Promise(r => setTimeout(r, 200)); if (!still()) return; }
    toNpc(0, ppr); rest.filter(i => !mv.back.has(i)).forEach(i => toNpc(i, dropPPR(i))); const to = i => i < 0 ? -1 : mv.back.has(i) ? mv.back.get(i) : -1; M.names = M.names.filter((_, k) => mv.back.has(M.who[k])); M.who = M.who.filter(i => mv.back.has(i)).map(to); M.own = M.own.map(t => t.map(to)); M.meIdx = Net.me = 0; M.alt = Net.newCode();
    if (old) { lobby = Object.assign({}, old, { view: '', pass, players: old.players.filter(p => mv.back.has(p.idx)).map(p => Object.assign({}, p, { idx: to(p.idx), ready: false })).sort((a, b) => a.idx - b.idx), slots: old.slots.map(s => s && s.p !== undefined ? mv.back.has(s.p) ? { p: to(s.p) } : null : s) }); if (!Lobby.live) Lobby.enter(meWho(), drawRooms); }
    for (const [, i] of mv.back) if (i) Net.send({ t: 'sync', you: i, own: M.own, who: M.who, names: M.names, npc: M.npc, alt: M.alt, snap }, i); closeSheet(); rewind(snap); if (lobby) tellLobby(); pub(); call(hostName + ' left', `A computer player takes over at ${ppr.toFixed(1)} points per round`, 2600);
  } else {
    await new Promise(r => setTimeout(r, 900)); for (let k = 0; k < 9 && still(); k++) { try { await Net.join(M.alt); if (!still()) return; Net.send({ t: 'hello', v: Net.VERSION, back: me }); setTimeout(() => { if (still()) lostMe(snap); }, 22000); return; } catch (e) { await new Promise(r => setTimeout(r, 900)); } } if (still()) lostMe(snap);
  }
}
function lostMe(snap) {                                      // it was this phone that lost its connection
  const ps = [...new Set(M.own.flat())].filter(i => i >= 0 && i !== M.meIdx).map(i => [i, dropPPR(i)]); Net.leave(); Lobby.leave(); lobby = null; Net.me = M.meIdx; ps.forEach(q => toNpc(...q)); M.solo = true; let loss = ''; if (M.ranked && save.pend) { const d = quitLoss(); loss = '<p>This was a ranked match, so it counts as a loss.</p>' + (d ? rankCard(d.r, d) : ''); M.ranked = false; }
  rewind(snap); sheet('left', `<h2>You lost connection</h2><p>The online match went on without you.</p>${loss}<div class="list"><button class="primary" id="solo">Finish against the computer</button><button id="toRooms">Back to the rooms</button><button id="toHome">Main menu</button></div>`); $('solo').onclick = closeSheet; $('toHome').onclick = goHome; $('toRooms').onclick = () => { goHome(); openOnline(); };
}
function synced(m) {
  const own = [0, 1].map(t => M.own[t].map((_, i) => { const v = (m.own && m.own[t] || [])[i]; return Number.isInteger(v) && v >= -1 && v < 9 ? v : -1; })); if (!M.moving || !own.flat().includes(m.you | 0)) return; Net.me = M.meIdx = m.you | 0; M.own = own; M.who = (Array.isArray(m.who) ? m.who : []).slice(0, 4).map(v => v | 0); M.names = (Array.isArray(m.names) ? m.names : []).slice(0, 4).map(n => String(n).slice(0, 16)); M.npc = [0, 1].map(t => [0, 1].map(i => { const z = m.npc && m.npc[t] && m.npc[t][i]; return z ? { ppr: num(z.ppr, 1, 10, 4), owed: 0, got: 0 } : null; })); M.guard = true; M.alt = /^[A-Z0-9]{5}$/.test(m.alt) ? m.alt : M.alt; closeSheet(); rewind(m.snap || {}); call('Back in the match', 'The round starts again', 2000);
}
/* Ending a match early. Alone with computer players, the leader just ends it. While other people are playing, everyone has to agree. Nobody wins, and ranks stay put. */
const othersOn = () => M && M.mode === 'net' ? [...new Set(M.own.flat())].filter(i => i >= 0 && i !== Net.me) : [], canEnd = () => !!M && M.mode === 'net' && !M.solo && Net.hosting && !M.moving && S.phase !== 'over' && (othersOn().length > 0 || !!M.guard);
function endUI() { const e = $('bEnd'); if (!e) return; const on = canEnd() && !!M.guard && !M.vote && S.phase !== 'edit' && S.phase !== 'home'; e.hidden = !on; e.textContent = othersOn().length ? 'Vote to end match' : 'End match'; }
function askEnd() {
  if (!canEnd()) return; wake(); const n = othersOn(); if (!n.length) { sheet('endq', `<h2>End the match?</h2><p>The other players have left. Nobody wins, your rank stays the same, and you go back to your room.</p><div class="list"><button class="primary" id="eYes">End match</button><button id="eNo">Keep playing</button></div>`); $('eYes').onclick = () => endMatch(''); $('eNo').onclick = closeSheet; return; }
  if (M.voteR === M.round) return call('Already voted', 'You can ask again next round', 1700); M.voteR = M.round; const v = M.vote = { id: M.tn + ':' + Date.now() % 1e6, yes: new Set(), end: Date.now() + 20000 }; Net.send({ t: 'vote', id: v.id }); voteWait(); const m = M; v.t = setInterval(() => { if (M !== m || M.vote !== v) return clearInterval(v.t); if (Date.now() > v.end) return voteDone(false, 'Not everyone answered'); voteWait(); }, 500); hud();
}
const secs = v => Math.max(0, Math.ceil((v.end - Date.now()) / 1000));
function voteWait() { const v = M.vote, o = othersOn(); if (!v) return; sheet('vote', `<h2>Asking everyone</h2><p>The match ends if everyone agrees. ${v.yes.size} of ${o.length} said yes. ${secs(v)} seconds left.</p><div class="list"><button id="vNo">Cancel the vote</button></div>`); $('vNo').onclick = () => voteDone(false, 'The leader cancelled it'); }
function voteCheck() { const v = M && M.vote; if (!v || !Net.hosting) return; if (othersOn().every(i => v.yes.has(i))) endMatch(othersOn().length ? 'Everyone agreed' : ''); else voteWait(); }
function voteDone(ok, why) { const v = M.vote; if (!v) return; clearInterval(v.t); M.vote = null; if (Net.hosting) Net.send({ t: 'voteend', why }); if (sheetName === 'vote') closeSheet(); hud(); call('The match goes on', why, 1800); }
function voteAsked(m) {                                       // on everyone else's phone
  const v = M.vote = { id: String(m.id).slice(0, 24), end: Date.now() + 20000 }, w = M, lead = M.names[M.who.indexOf(0)] || 'The leader'; SND.power(); buzz([30, 40, 30]);
  const draw = () => { sheet('vote', `<h2>End this match?</h2><p>${esc(lead)} wants to end it. Nobody wins, and ranks stay the same. ${secs(v)} seconds to answer.</p>${v.said ? '<p role="status">You said yes. Waiting for the others.</p>' : '<div class="two"><button class="gr" id="vYes">Yes, end it</button><button class="rd2" id="vNo">No, keep playing</button></div>'}`); if ($('vYes')) { $('vYes').onclick = () => { v.said = true; Net.send({ t: 'voted', id: v.id, v: true }); draw(); }; $('vNo').onclick = () => { Net.send({ t: 'voted', id: v.id, v: false }); closeSheet(); }; } };
  draw(); v.t = setInterval(() => { if (M !== w || M.vote !== v || Date.now() > v.end + 4000) { clearInterval(v.t); if (M === w && M.vote === v) M.vote = null; if (sheetName === 'vote') closeSheet(); return; } if (sheetName === 'vote') draw(); }, 1000);
}
function endMatch(why) {
  if (!M || M.mode !== 'net') return; if (M.vote) { clearInterval(M.vote.t); M.vote = null; } if (Net.hosting) Net.send({ t: 'ended', why }); save.pend = null; store(); M.ranked = false; M.paid = true; if (Object.keys(M.gain).length) pushLv(); S.bump = S.tnt = S.sad = null; S.armed = null; setHole(false); S.phase = 'over'; hud(); guide(); if (!lobby) { goHome(); return openOnline('The match was ended.'); }
  lobby.view = ''; if (Net.hosting) lobby.players.slice(1).forEach(p => p.ready = false); sheetName = 'lobby'; drawLobby(); if (Net.hosting) tellLobby(); call('Match ended', why, 1700);
}
/* Handing the room over: the new leader opens it under a fresh address, and everyone follows. */
function makeLead(idx) {
  const code = Net.newCode(), L = lobby, keep = { name: L.name, num: L.num, pass: L.pass, look: L.look, fmt: L.fmt, co: L.co, stage: L.stage, to: L.to, ranked: L.ranked, lvl: L.lvl, slots: L.slots.map(s => s && s.c ? s : null), at: placeOf(idx) }, was = placeOf(0); L.players.slice(1).forEach(p => Net.send(p.idx === idx ? { t: 'lead', code, keep } : { t: 'moved', code, pass: L.pass }, p.idx)); Lobby.room(null); sheet('wait', '<h2>Changing the leader…</h2><p>Moving everyone over. This takes a few seconds.</p>'); setTimeout(() => joinRoom(code, L.pass, 7, was), 900);
}
async function takeOver(m) {
  const k = m.keep || {}; if (!/^[A-Z0-9]{5}$/.test(m.code)) return; sheet('wait', '<h2>You are the new leader</h2><p>Opening the room…</p>'); lobby = null;
  try { await Net.host(m.code); lobby = { view: '', name: Lobby.clean(k.name, 24, 'Cornhole room'), num: whole(k.num, 1, 999), pass: String(k.pass || '').slice(0, 12), look: Arena.LOOKS[k.look] ? k.look : 'finals', co: k.co ? 1 : 0, stage: clamp(k.stage | 0, 0, duoAt()), fmt: k.fmt === 2 ? 2 : 1, to: [11, 15, 21].includes(k.to) ? k.to : 21, ranked: !!k.ranked, lvl: LEVELS[k.lvl] ? k.lvl : 'pro', slots: [0, 1, 2, 3].map(i => { const s = Array.isArray(k.slots) && k.slots[i]; return s && preset(s.c) ? { c: s.c } : null; }), players: [] }; openRoom(k.at | 0); } catch (e) { openOnline('The room could not be moved. Create a new one.'); }
}
function openRoom(at = 0) { lobby.players = [{ idx: 0, name: '', chars: [myChar()], card: myCard(), ready: true, cid: cid() }]; nameUp(lobby.players[0]); seatIn(0, at); kicked.clear(); if (!Lobby.live) Lobby.enter(meWho(), drawRooms); sheetName = 'lobby'; tellLobby(); if (S.phase !== 'edit') drawLobby(); }

/* ---------- server lobby: every open room, live ---------- */
const meWho = () => { const id = save.team[0][0], r = rankOf(id); return { name: plainOf(id).name, art: plainOf(id).art, t: r.t, d: r.d, lp: r.lp, id: cid() }; }, room = { ch: 'all', q: '', f: 'all' };
const PEOPLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8.500" cy="8" r="3.500"/><path d="M2 20c.5-5 3-7 6.500-7s6 2 6.500 7z"/><circle cx="17" cy="9" r="2.800"/><path d="M16.500 13.500c3 0 5 2 5.500 6.500h-5"/></svg>', LOCK = '<svg class="lk" viewBox="0 0 24 24" role="img" aria-label="Password"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.500"/><rect x="4.500" y="10.500" width="15" height="11" rx="2"/></svg>';
function openOnline(msg = '') {
  const c = (location.hash.match(/join=([A-Za-z0-9]{5})/) || [])[1]; if (c) { history.replaceState(null, '', location.pathname + location.search); return joinRoom(c.toUpperCase()); }
  lobby = null; const id = save.team[0][0], r = rankOf(id), lv = levelOf(id), CH = [['all', 'All rooms', '<path d="M12 2l3 6.500 7 .8-5.200 4.700 1.500 7L12 17.500 5.700 21l1.500-7L2 9.300l7-.8z"/>'], ['1v1', '1 v 1 arena', '<path d="M4 3l12 12M20 3L8 15M3 17l4 4M21 17l-4 4M5 15l4 4M19 15l-4 4" fill="none" stroke="currentColor" stroke-width="2.500"/>'], ['2v2', '2 v 2 doubles', PEOPLE.replace(/<\/?svg[^>]*>/g, '')], ['co', '18 stages', '<path d="M3 21v-5h5v-5h5V6h8v15z"/>']];
  sheet('rooms', `<header class="gh"><img src="people/logo.webp" alt=""><h2>Server lobby</h2><button id="rMe" class="mec" aria-label="Your profile"><img alt="" src="${thumb(plainOf(id))}"><span>${esc(plainOf(id).name)}<i><u style="width:${lv.max ? 100 : lv.x / lv.need * 100}%"></u></i></span>${badge(r.t)}</button><span class="zb">${COIN}${zf(zello())}</span><button id="x">Done</button></header>${msg ? `<p class="err" role="alert">${esc(msg)}</p>` : ''}
  <div class="rmx"><nav class="gp chn"><h4>Channels</h4>${CH.map(([k, l, i]) => `<button data-ch="${k}" aria-pressed="${room.ch === k}"><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg>${l}</button>`).join('')}<button id="rPrac"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm0 3.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z"/></svg>Practice</button><div id="rTop"></div></nav>
  <section class="gp lst"><div class="two act"><button id="rNew" class="gr"><b>+</b> Create room</button><button id="rQuick" class="or"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h6l-1 8 9-12h-6z"/></svg>Quick join</button></div><div id="rmList" aria-live="polite"></div><footer><span id="rFoot"></span><input type="text" id="rQ" placeholder="Search rooms" aria-label="Search rooms" autocomplete="off" value="${esc(room.q)}"><select id="rF" aria-label="Filter">${[['all', 'All'], ['wait', 'Waiting'], ['open', 'No password'], ['ranked', 'Ranked']].map(([v, l]) => `<option value="${v}" ${room.f === v ? 'selected' : ''}>${l}</option>`).join('')}</select><button id="rRe" aria-label="Refresh"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500"><path d="M20 5v5h-5M19.400 10A8 8 0 1 0 20 14"/></svg></button></footer></section></div>`); $('sheetIn').classList.add('wide');
  const out = f => () => { closeSheet(); Lobby.leave(); if (f) f(); }; $('x').onclick = out(); $('rPrac').onclick = out(() => newMatch('practice')); $('rMe').onclick = () => { openProfile(id); $('x').onclick = () => openOnline(); }; $('rNew').onclick = newRoom; $('rRe').onclick = () => { SND.tap(); Lobby.refresh(); }; $('rQ').oninput = e => { room.q = e.target.value; drawRooms(); }; $('rF').onchange = e => { room.f = e.target.value; drawRooms(); };
  $('sheetIn').querySelector('.chn').onclick = e => { const b = e.target.closest('[data-ch]'); if (!b) return; room.ch = b.dataset.ch; $('sheetIn').querySelectorAll('[data-ch]').forEach(q => q.setAttribute('aria-pressed', q === b)); SND.tap(); drawRooms(); };
  $('rQuick').onclick = async () => { wake(); for (let i = 0; i < 24 && Lobby.state === 'wait'; i++) { $('rQuick').textContent = 'Looking…'; await new Promise(r => setTimeout(r, 250)); if (sheetName !== 'rooms') return; } const q = Lobby.rooms.filter(z => !z.play && !z.lock && z.n < z.max && (room.ch === 'all' || z.kind === room.ch)).sort((a, b) => b.n / b.max - a.n / a.max)[0]; if (q) joinRoom(q.code); else newRoom(); };
  $('rmList').onclick = e => { const b = e.target.closest('button'); if (!b) return; wake(); const q = Lobby.rooms.find(z => z.code === b.dataset.c); if (q) q.lock ? askPass(q) : joinRoom(q.code); };
  Lobby.enter(meWho(), drawRooms); drawRooms();
}
function drawRooms() {
  if (sheetName !== 'rooms' || !$('rmList')) return; const q = room.q.trim().toLowerCase(), all = Lobby.rooms, L = all.filter(r => (room.ch === 'all' || r.kind === room.ch) && (!q || (r.name + ' ' + r.num + ' ' + r.host).toLowerCase().includes(q)) && (room.f === 'all' || (room.f === 'wait' ? !r.play && r.n < r.max : room.f === 'open' ? !r.lock : r.ranked)));
  const st = Lobby.state; $('rmList').innerHTML = L.map(r => { const full = r.n >= r.max; return `<div class="rm"><i class="th" style="background-image:url(people/look_${r.look}.webp)"></i><b>Room ${r.num}<span>${r.lock ? LOCK : ''}${esc(r.name)}</span><small>${esc(r.host)}${r.kind === 'co' ? `, stage ${r.stage + 1}` : r.ranked ? ', ranked' : ''}</small></b><em class="k${r.kind}">${KIND[r.kind]}</em><span class="np">${PEOPLE}${r.n}/${r.max}</span><em class="${r.play ? 'pl2' : 'wt'}">${r.play ? 'Playing' : full ? 'Full' : 'Waiting'}</em><button data-c="${r.code}" ${r.play || full ? 'disabled' : ''} aria-label="Join room ${r.num}, ${esc(r.name)}">Join</button></div>`; }).join('') || `<p class="none">${st === 'wait' ? 'Looking for rooms…' : st === 'bad' ? 'The room list is not answering. Check your connection. It will keep trying.' : all.length ? 'No rooms match. Try another channel or clear the search.' : 'No rooms are open right now. Create one and it shows up here for everyone.'}</p>`;
  $('rFoot').innerHTML = `<u class="${st}"></u>${all.length} room${all.length === 1 ? '' : 's'}, ${Lobby.people.length} online`; const T3 = Lobby.people.slice().sort((a, b) => rankScore(b) - rankScore(a) || b.lp - a.lp).slice(0, 3); $('rTop').innerHTML = T3.length ? `<h4>Top ranked online</h4>${T3.map((p, i) => `<div><b>${i + 1}</b>${badge(p.t)}<span>${esc(p.name)}<small>${rankName(p)}, ${p.lp} LP</small></span></div>`).join('')}` : '';
}
function askPass(r) { sheet('pass', `<h2>${esc(r.name)}</h2><label class="opt" for="rPw">Room password<input type="text" id="rPw" maxlength="12" autocomplete="off"></label><div class="row"><button id="pwX">Back</button><button id="pwGo" class="primary" style="flex:1">Join</button></div>`); $('pwX').onclick = () => openOnline(); $('pwGo').onclick = () => joinRoom(r.code, $('rPw').value.trim()); $('rPw').onkeydown = e => { if (e.key === 'Enter') $('pwGo').click(); }; $('rPw').focus(); }
let joining = 0;
async function joinRoom(code, pass = '', tries = 1, was = -1) {
  const n = ++joining; if (tries < 2) sheet('wait', '<h2>Joining…</h2><p>Connecting to the room.</p><div class="list"><button id="jX">Cancel</button></div>'); if ($('jX')) $('jX').onclick = () => { joining++; Net.leave(); openOnline(); }; lobby = null;
  for (let k = 0; k < tries; k++) { try { await Net.join(code); if (n !== joining) return; Net.send({ t: 'hello', v: Net.VERSION, chars: [myChar()], card: myCard(), cid: cid(), uid: myUid(), pass, was }); return; } catch (e) { if (n !== joining) return; if (k === tries - 1) return openOnline(/No match/.test(e.message) ? 'That room has closed.' : e.message); await new Promise(r => setTimeout(r, 900)); } }
}
function roomForm(make) {                                    // the same form creates a room and changes one
  const d = make ? { name: plainOf(save.team[0][0]).name + '’s room', pass: '', kind: ['1v1', '2v2', 'co'].includes(room.ch) ? room.ch : '1v1', look: save.look, to: 15, ranked: true, lvl: save.level === 'easy' ? 'easy' : save.level } : { name: lobby.name, pass: lobby.pass, kind: roomKind(), look: lobby.look, to: lobby.to, ranked: lobby.ranked, lvl: lobby.lvl };
  const ppl = make ? 1 : lobby.players.length, RI = { home: '<path d="M3 11l9-8 9 8v2h-2v8h-5v-6h-4v6H5v-8H3z"/>', key: '<path fill-rule="evenodd" d="M15 3a6 6 0 0 0-5.700 7.800L3 17v4h4v-2h2v-2h2l1.700-1.700A6 6 0 1 0 15 3zm2 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/>', pad: '<path fill-rule="evenodd" d="M7 6h10a5 5 0 0 1 5 4.500l.5 6A2.500 2.500 0 0 1 18 18l-2-3H8l-2 3a2.500 2.500 0 0 1-4.500-1.500l.5-6A5 5 0 0 1 7 6zm0 2.500V10H5.500v1.500H7V13h1.500v-1.500H10V10H8.500V8.500zM16 9a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm2 2.500a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/>', cup: '<path fill-rule="evenodd" d="M6 3h12v2h4v3a4 4 0 0 1-4.400 4A6 6 0 0 1 13 14.900V18h4v3H7v-3h4v-3.100A6 6 0 0 1 6.400 12 4 4 0 0 1 2 8V5h4zm0 4H4v1a2 2 0 0 0 2 2zm12 0v3a2 2 0 0 0 2-2V7z"/>', bag: '<path d="M4 8l9-5 8 8-9 10-9-7z"/>', ball: '<path fill-rule="evenodd" d="M12 4c6 0 10 3.500 10 8s-4 8-10 8-10-3.500-10-8 4-8 10-8zm0 2.500c-4.500 0-7.500 2.400-7.500 5.500s3 5.500 7.500 5.500 7.500-2.400 7.500-5.500-3-5.500-7.500-5.500zM12 9c2.500 0 4.500 1.300 4.500 3S14.500 15 12 15s-4.500-1.300-4.500-3S9.500 9 12 9z"/>', cpu: PEOPLE.replace(/<\/?svg[^>]*>/g, ''), pen: '<path d="M3 21l1.200-5.500L15.500 4.200a2 2 0 0 1 2.800 0l1.500 1.500a2 2 0 0 1 0 2.800L8.500 19.800z"/>', lock: '<path d="M7 11V8a5 5 0 0 1 10 0v3h2v10H5V11zm2.500 0h5V8a2.500 2.500 0 0 0-5 0z" fill-rule="evenodd"/>' };
  const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${RI[k]}</svg>`, SPK = '<svg class="spk" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0l2.500 9.500L24 12l-9.500 2.500L12 24l-2.500-9.500L0 12l9.500-2.500z"/></svg>';
  const TICK = '<svg class="orn" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 1l5 4 6-1 2 6 6 3-1 7 1 6-6 3-2 6-6-1-5 5-5-5-6 1-2-6-6-3 1-6-1-7 6-3 2-6 6 1z" fill="#f5a623" stroke="#8a5206" stroke-width="2"/><path d="M12 20l6 6 11-12" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg>', OKAY = '<svg class="orn" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#2fae4a" stroke="#fff" stroke-width="3"/><path d="M12 20l6 6 11-12" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg>', STARS = '<svg class="orn wide2" viewBox="0 0 56 40" aria-hidden="true"><g fill="#ffd34d" stroke="#8a5206" stroke-width="2" stroke-linejoin="round"><path d="M12 5l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/><path d="M38 8l5 9 10 1-7 7 2 11-10-5-10 5 2-11-7-7 10-1z"/></g></svg>', LEAF = '<svg class="orn" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 36C4 30 2 16 4 8c12 0 18 8 17 20 1-12 6-18 16-19 1 12-4 22-17 27z" fill="#57c65a" stroke="#1c6a2c" stroke-width="2.500" stroke-linejoin="round"/><path d="M8 13l11 18M33 14L21 31" stroke="#1c6a2c" stroke-width="2" fill="none"/></svg>', FIRE = '<svg class="orn hot" viewBox="0 0 44 48" aria-hidden="true"><path d="M8 40C0 28 6 20 9 14c2 4 4 5 5 5 0-8 5-13 9-17 0 7 5 9 7 15 2-1 3-3 3-6 7 8 9 19 3 29z" fill="#ff7a1c" stroke="#a8320a" stroke-width="2"/><path d="M6 24l8 6 8-10 8 10 8-6-3 18H9z" fill="#ffd34d" stroke="#8a5206" stroke-width="2.500" stroke-linejoin="round"/></svg>';
  const RIB = '<svg class="gl" viewBox="0 0 48 40" aria-hidden="true"><path d="M2 8c7 1 11 3 14 7l-2 7C8 21 3 16 2 8zM46 8c-7 1-11 3-14 7l2 7c6-1 11-6 12-14z" fill="#f5b52e" stroke="#8a5206" stroke-width="2"/><path d="M17 24l-4 14 7-3 4 4 4-4 7 3-4-14z" fill="#d9382e" stroke="#7a1410" stroke-width="2"/><path d="M24 2l11 6v12l-11 7-11-7V8z" fill="#ffc93d" stroke="#8a5206" stroke-width="2.500"/><path d="M24 8l2 4.500 5 .5-3.700 3.300 1 4.700-4.300-2.500-4.300 2.500 1-4.700L17 13l5-.5z" fill="#fff3b0"/></svg>', SHAKE = '<svg class="gl" viewBox="0 0 48 32" aria-hidden="true"><g stroke="#6b3c12" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"><path d="M1 7l9-4 8 4 6-2 9 2 5-4 9 4-5 16-6 1-10 7c-3 2-5 1-7-1L8 22l-3 1z" fill="#f0b98e"/><path d="M24 5l-8 8c2 3 5 3 8 0l12 11M20 27l-4-4M26 27l-5-6M32 25l-7-7" fill="none"/></g></svg>', BAGS = '<svg class="bgs" viewBox="0 0 60 48" aria-hidden="true"><g stroke="#14204a" stroke-width="2.500" stroke-linejoin="round"><path d="M6 12q14 2 24-6 2 12 8 22-14 1-24 10Q12 24 6 12z" fill="#e9eef7"/><path d="M26 22q12 2 22-6 1 12 8 20-13 1-21 9-2-12-9-23z" fill="#f2a83a"/></g></svg>';
  const pick = (k, o, cls = '') => `<div class="opts ${cls}" data-g="${k}" style="--n:${o.length}">${o.map(([v, l, orn, gl]) => { const on = String(d[k]) === String(v); return `<button data-v="${v}" aria-pressed="${on}">${gl || ''}<span>${l}</span>${on && orn !== FIRE ? orn || TICK : orn === FIRE ? FIRE : ''}${on ? SPK : ''}</button>`; }).join('')}</div>`, hd = (i, t) => `<h3>${ic(i)}${t}</h3>`;
  const draw = () => { const co = d.kind === 'co'; sheet('roomf', `<div class="crf"><header><h2>${make ? 'Create room' : 'Room options'}${SPK}${SPK}</h2><button id="fX">${make ? 'Cancel' : 'Back'}</button></header>
  <div><label for="fN">${hd('home', 'Room name')}</label><div class="inp hot">${ic('pen')}<input type="text" id="fN" maxlength="24" autocomplete="off" value="${esc(d.name)}"></div></div>
  <div><label for="fP">${hd('key', 'Password, if you want one')}</label><div class="inp">${ic('lock')}<input type="text" id="fP" maxlength="12" autocomplete="off" value="${esc(d.pass)}" placeholder="Leave empty so anyone can join"></div></div>
  <div>${hd('pad', 'Game')}${pick('kind', [['1v1', '1 v 1'], ['2v2', '2 v 2'], ['co', '18 stages']])}<p>${co ? 'You and one other player against two computer players, stage by stage.' : d.kind === '2v2' ? 'Two teams of two. Empty spots can be filled with CPUs.' : 'One against one.'}</p></div>
  ${co ? '' : `<div>${hd('cup', 'Match type')}${pick('ranked', [[true, 'Ranked', '', RIB], [false, 'Friendly', '', SHAKE]], 'tick0')}<p>${d.ranked ? 'Moves everyone’s rank up or down. A room with a CPU in it is always friendly.' : 'Your rank stays where it is.'}</p></div><div>${hd('bag', 'Play to')}${pick('to', [[11, '11', STARS], [15, '15', STARS], [21, '21', STARS]], 'gold')}</div>`}
  <div>${hd('ball', 'Arena')}<div class="ars" data-g="look">${Object.entries(Arena.LOOKS).map(([k, t]) => `<button data-v="${k}" class="a-${k}" aria-pressed="${d.look === k}"><i style="background-image:url(people/look_${k}.webp)"></i><b>${t.label}</b>${d.look === k ? OKAY + SPK : ''}</button>`).join('')}</div></div>
  ${co ? '' : `<div>${hd('cpu', 'Computer players')}${pick('lvl', [['easy', 'Easy', LEAF], ['pro', 'Pro'], ['legend', 'Legend', FIRE]], 'sky')}</div>`}<button id="fGo" class="mkr">${BAGS}<span>${make ? 'Create room' : 'Save'}</span>${BAGS}</button><i class="cn l"></i><i class="cn r"></i></div>`);
    const keep = () => { d.name = $('fN').value; d.pass = $('fP').value; }; $('sheetIn').querySelectorAll('[data-g]').forEach(g => g.onclick = e => { const b = e.target.closest('button'); if (!b) return; keep(); const v = b.dataset.v; if (g.dataset.g === 'kind' && (v !== '2v2' && ppl > 2)) return call('Too many players', 'That game is for two', 1300); d[g.dataset.g] = v === 'true' ? true : v === 'false' ? false : g.dataset.g === 'to' ? +v : v; SND.tap(); keepScroll(draw); });
    $('fX').onclick = () => make ? openOnline() : drawLobby(); $('fGo').onclick = async () => {
      keep(); const set = { name: Lobby.clean(d.name, 24, 'Cornhole room'), pass: d.pass.trim().slice(0, 12), look: d.look, co: d.kind === 'co' ? 1 : 0, fmt: d.kind === '1v1' ? 1 : 2, to: d.to, ranked: d.kind !== 'co' && d.ranked, lvl: d.lvl }; if (!make) { Object.assign(lobby, set); lobby.players.slice(1).forEach(p => p.ready = false); fixPlaces(); lobby.view = ''; sheetName = ''; tellLobby(); if (sheetName !== 'lobby') drawLobby(); return; }
      wake(); $('fGo').disabled = true; $('fGo').querySelector('span').textContent = 'Opening the room…'; const used = new Set(Lobby.rooms.map(r => r.num)); let n = 1; while (used.has(n)) n++; try { await Net.host(); lobby = Object.assign({ view: '', num: n, stage: duoAt(), slots: [null, null, null, null], players: [] }, set); openRoom(); } catch (e) { Net.leave(); if (sheetName === 'roomf') openOnline(e.message); }
    }; }; draw();
}
const newRoom = () => { wake(); roomForm(true); };
const face = c => c.face ? esc(c.face) : thumb(Object.assign({}, c, { id: 'net' + JSON.stringify(c), at: 0 }));

/* ---------- inside a room ---------- */
function drawLobby() {
  if (!lobby) return; const H = Net.hosting, L = lobby.players, me = L.find(p => p.idx === Net.me) || L[0], y = sheetName === 'lobby' ? $('sheet').scrollTop : 0, st = lobby.stage | 0, err = startErr(), P = places(), mine = placeOf(me.idx);
  if (lobby.view === 'pick') return drawPick(me);
  const card = i => { const s = lobby.slots[i], t = i > 1 ? 'B' : 'A', p = person(i); if (!s) return `<div class="sl2 open"><i class="ab ${t}">${t}</i><b class="os">Open slot</b><div class="lst2">${mine !== i ? `<button data-mv="${i}">Move here</button>` : ''}${H ? `<button data-inv class="vi">+ Invite</button><button data-cpu="${i}" class="te">+ Add CPU</button>` : ''}</div></div>`;
    const c = p ? p.chars[0] : preset(s.c), lead = p && p.idx === L[0].idx; return `<div class="sl2${p === me ? ' me' : ''}"><i class="ab ${t}">${t}</i>${lead ? '<svg class="crown" viewBox="0 0 48 32" role="img" aria-label="Room leader"><path d="M4 28L1 8l12 8L24 2l11 14 12-8-3 20z" fill="#ffd34d" stroke="#8a5a0c" stroke-width="2.500" stroke-linejoin="round"/></svg>' : ''}${body(c, t === 'A' ? 'blue' : 'gold')}<span class="rd ${!p || lead || p.ready ? 'y' : ''}">${!p ? 'CPU' : lead || p.ready ? 'Ready' : 'Not ready'}</span><b class="nm">${esc(c.name)}</b><small class="rl">${p ? badge(p.card.rk.t) + rankName(p.card.rk) + ', level ' + p.card.lv : lobby.lvl[0].toUpperCase() + lobby.lvl.slice(1) + ' computer'}</small><div class="ac">${p === me ? '<button data-pick class="bl">Change player</button>' : p ? `<button data-pk="${p.idx}">Profile</button>` : ''}${H && p && p !== me ? `<button data-kick="${p.idx}" class="rd2">Kick</button><button data-lead="${p.idx}" class="ye">Make leader</button>` : ''}${H && !p ? `<button data-swap="${i}">Swap</button><button data-rm="${i}" class="rd2">Remove</button>` : ''}</div></div>`; };
  const foes = () => duoFoes(st).map(c => `<div class="sl2"><i class="ab B">B</i>${body(cleanChar(c), 'gold')}<span class="rd y">CPU</span><b class="nm">${esc(c.name)}</b><small class="rl">Stage ${st + 1}</small></div>`).join('');
  sheet('lobby', `<header class="gh rmh"><h2>${esc(lobby.name)}${lobby.pass ? LOCK : ''}</h2>${H ? '<button id="lEd" aria-label="Room options"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200"><path d="M4 20l1-5L16 4l4 4L9 19z"/></svg></button>' : ''}<span class="np">${PEOPLE}${P.filter(i => lobby.slots[i]).length} / ${P.length} players</span><button id="lOut">Leave</button></header>
  <div class="arena"><section class="gp tm A"><h4>Team A</h4><div>${P.filter(i => i < 2).map(card).join('')}</div></section>
  <section class="mid"><div class="seg" data-kd><button data-v="1v1" aria-pressed="${roomKind() === '1v1'}" ${H && L.length < 3 ? '' : 'disabled'}>1 v 1</button><button data-v="2v2" aria-pressed="${roomKind() === '2v2'}" ${H ? '' : 'disabled'}>2 v 2</button><button data-v="co" aria-pressed="${!!lobby.co}" ${H && L.length < 3 ? '' : 'disabled'}>Stages</button></div><div class="pic" style="background-image:url(people/look_${lobby.look}.webp)"><b>${lobby.co ? `Stage ${st + 1} of ${STAGES}` : Arena.LOOKS[lobby.look].label}</b><small>${lobby.co ? `First to ${stageTo(st)}, ${stagePPR(st).toFixed(1)} PPR` : `${rankedNow() ? 'Ranked' : lobby.ranked ? 'Friendly with a CPU' : 'Friendly'}, first to ${lobby.to}`}</small></div>
  ${lobby.co ? `<div class="duo"><button id="dDn" aria-label="Earlier stage" ${H && st > 0 ? '' : 'disabled'}>−</button><small>${duoDone(st) ? 'Cleared' : `First clear pays ${60 + 15 * st} extra Zello`}</small><button id="dUp" aria-label="Later stage" ${H && st < duoAt() ? '' : 'disabled'}>+</button></div>` : ''}${H ? `<div class="two"><button id="lOpt" class="bl">Room options</button><button id="lCpu" class="te" ${P.some(i => !lobby.slots[i]) ? '' : 'disabled'}>Add CPU</button></div>` : ''}<p class="tip2" role="status">${H ? err || 'Everyone is ready. Start the game!' : me.ready ? 'You’re ready. Waiting for the host to start.' : 'Press Ready when you want to play.'}</p>${H ? `<button id="lGo" class="go" ${err ? 'disabled' : ''}>Start</button>` : `<button id="lRd" class="go ${me.ready ? 'on' : ''}" aria-pressed="${me.ready}">${me.ready ? 'Cancel ready' : 'Ready'}</button>`}</section>
  <section class="gp tm B"><h4>Team B</h4><div>${lobby.co ? foes() : P.filter(i => i > 1).map(card).join('')}</div></section></div>`); $('sheetIn').classList.add('wide'); $('sheet').scrollTop = y;
  const say = (m, f) => { SND.tap(); if (H) { f(); tellLobby(); } else Net.send(m); }, cpu = i => { const used = new Set([...P.map(k => lobby.slots[k] && lobby.slots[k].c), ...L.map(p => (Character.PRESETS.find(q => q.name === p.chars[0].name) || {}).id)]), F = Character.PRESETS.filter(q => !used.has(q.id)); lobby.slots[i] = { c: F[Math.random() * F.length | 0].id }; };
  $('sheetIn').querySelector('.arena').onclick = async e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; wake(); const D = b.dataset;
    if (D.mv) return say({ t: 'move', to: +D.mv }, () => { lobby.slots[mine] = null; lobby.slots[+D.mv] = { p: 0 }; }); if (D.cpu || D.swap) return say(0, () => cpu(+(D.cpu || D.swap))); if (D.rm) return say(0, () => lobby.slots[+D.rm] = null);
    if ('pick' in D) { lobby.view = 'pick'; return drawLobby(); } if (D.pk) { const p = L.find(q => q.idx === +D.pk); return p && peek(p, () => { sheetName = ''; lobby ? drawLobby() : openOnline(); }); } if ('inv' in D) return invite(b);
    if (D.kick || D.lead) { if (b.dataset.ok) { const id = +(D.kick || D.lead), p = L.find(q => q.idx === id); if (!p) return; if (D.lead) return makeLead(id); kicked.add(p.cid); Net.kick(id, 'The host removed you from the room.'); return; } b.dataset.ok = 1; b.textContent = 'Tap to confirm'; return; }
  };
  $('sheetIn').querySelector('[data-kd]').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled || !H) return; const v = b.dataset.v; SND.tap(); lobby.co = v === 'co' ? 1 : 0; lobby.fmt = v === '1v1' ? 1 : 2; L.slice(1).forEach(p => p.ready = false); fixPlaces(); tellLobby(); };
  $('lOut').onclick = () => { if (M.mode === 'net') goHome(); Net.leave(); Lobby.room(null); lobby = null; openOnline(); }; if ($('lRd')) $('lRd').onclick = () => { wake(); SND.tap(); Net.send({ t: 'ready', v: !me.ready }); }; if (!H) return;
  $('lEd').onclick = $('lOpt').onclick = () => { roomForm(false); }; $('lGo').onclick = () => { wake(); startNet(); }; $('lCpu').onclick = () => { const i = P.find(k => !lobby.slots[k]); if (i !== undefined) say(0, () => cpu(i)); }; for (const [id, d] of [['dDn', -1], ['dUp', 1]]) if ($(id)) $(id).onclick = () => { lobby.stage = clamp(st + d, 0, duoAt()); SND.tap(); tellLobby(); };
}
async function invite(b) { const url = location.href.split('#')[0] + '#join=' + Net.code; try { if (navigator.share) await navigator.share({ title: 'No Visual Cornhole', text: 'Join my cornhole room.', url }); else { await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; } } catch (e) { if (e.name !== 'AbortError') b.textContent = 'Could not copy'; } }
function drawPick(me) {
  const id = save.team[0][0], y = sheetName === 'lobby' ? $('sheet').scrollTop : 0, taken = new Set(lobby.players.filter(p => p !== me).map(p => p.chars[0].name));
  sheet('lobby', `<header><h2>Pick your player</h2><button id="pkOk" class="primary">Done</button></header>${stageHTML(charOf(id))}${lvPanel(id)}${rankCard(rankOf(id))}${fitRow(charOf(id))}<div class="picks" id="lPick">${roster().map(c => { const lk = locked(c.id), no = lk || c.id !== id && taken.has(c.name); return `<button data-id="${esc(c.id)}" aria-pressed="${c.id === id}" ${no ? 'disabled' : ''}><img alt="" ${Art.has(c) ? `class="art" data-k="${esc(Art.lookKey(Object.assign({}, c, { fit: 0 })))}"` : ''} src="${c.face ? esc(c.face) : thumb(c)}">${lk ? esc(c.name) + `<small>${holder(c.id) ? esc(whose(c.id)) : 'Not picked'}</small>` : no ? 'Taken' : esc(c.name)}</button>`; }).join('')}${M.mode === 'net' ? '' : `<button id="lMake">${ico('<path d="M12 5v14M5 12h14"/>')}Create your own</button>`}</div>`); $('sheet').scrollTop = y;
  fitBind(id, () => pickNet(0, id)); $('pkOk').onclick = () => { lobby.view = ''; stageOff(); drawLobby(); }; $('lPick').onclick = e => { const b = e.target.closest('button'); if (b && b.id === 'lMake') { startEdit(null); S.room = true; return; } if (b && !b.disabled) pickNet(0, b.dataset.id); };
}
/* ---------- start ---------- */
$('bMode').onclick = () => S.phase !== 'edit' && (M.mode === 'net' ? openMenu() : M.ppr ? openStages() : openModes()); $('bMenu').onclick = () => S.phase !== 'edit' && openMenu(); $('bChars').onclick = () => { if (M.mode === 'net') return call('Match on', 'Change players after it ends', 1200); if (S.phase === 'aim' || S.phase === 'cpu') openChars(); };
document.querySelectorAll('[data-fmt]').forEach(b => b.onclick = () => { wake(); save.fmt = +b.dataset.fmt; store(); openModes(); }); $('hPrac').onclick = () => { wake(); newMatch('practice'); }; $('hSolo').onclick = openStages; $('hShop').onclick = () => { shop.who = save.team[0][0]; openShop(); }; $('hChars').onclick = openChars; $('hMake').onclick = () => { wake(); firstEdit(); }; $('hProf').onclick = () => openProfile(save.team[0][0]); $('hHow').onclick = openHow; $('hAcct').onclick = () => { acct.state !== 'err' && (acct.msg = ''); acct.user ? openAcct() : showLogin(); }; $('hNet').hidden = !Net.available; $('hNet').onclick = () => { wake(); openOnline(); };
async function boot(kept) {
  try { R = new T.WebGLRenderer({ canvas: gl, antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('load').textContent = 'This browser could not start 3D graphics. Try the page in Chrome or Safari.'; return; }
  PR = LV[save.gfx] || 2; R.setScissorTest(true); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping; cam = new T.PerspectiveCamera(46, 1, 0.05, 800); cam2 = new T.PerspectiveCamera(30, 1, 0.05, 800);
  try { const drawn = Promise.all([Art.load(save.team.flat().map(id => plainOf(id).art)), Art.loadFits(), document.fonts ? document.fonts.load('800 40px Barlow') : 0]); await Character.load(f => $('load').textContent = `Loading players ${Math.round(f * 100)}%`); await drawn; } catch (e) { console.error(e); $('load').textContent = 'The player models did not load. Check your connection and reopen the game.'; return; }
  $('load').textContent = 'Filling the stands…'; await new Promise(r => setTimeout(r, 30)); W = Arena.build(R); Arena.setLook(W, save.look); $('load').hidden = true; $('hBtns').hidden = false;
  if (kept && kept.mode) newMatch(kept.mode, kept); else goHome(); const fresh = !save.met && !(kept && kept.mode); claimCache(); fixTeam(); claimSync().then(() => maybeClaim()); if (save.pend) { const d = quitLoss(); if (d) call('Ranked loss', 'You left a ranked match', 2500); } if (!fresh) lateJoin(); gate.booted = true; enter();
  self.claude?.hot?.snapshot(() => !M || M.mode === 'net' || S.phase === 'home' ? {} : { mode: M.mode, fmt: M.fmt, mates: M.mates, round: M.round, first: M.first, pl: M.pl.map(p => ({ score: p.score, charge: p.charge })) });
  self.__game = { recolor: () => recolor(), kit: (t, i) => kit(t, i), syncBags: () => syncBags(), cl: clm, claimSync, openClaim, locked, rankStep, Lobby, get lobby() { return lobby; }, look: k => Arena.setLook(W, k), get W() { return W; }, stageDraw0: 0, pods: d => podsDraw(d), openProfile, zone: () => zone(), hud: () => hud(), stage: d => { resize(); stageDraw(d); }, runMeter, comboW: () => comboW(), S, cam, step, draw, newMatch, acct, get M() { return M; }, go, startEdit, startBump, startTaunt, startSad, get R() { return R; }, get actors() { return actors; }, mk: (o, w) => { const s = shotSpec(o), b = s.bag(); Phys.launch(b, { from: from(), vel: s.vel, spin: s.spin, bank: s.bank, nose: s.nose }); w.bags.push(b); return b; }, roll: aim => { const o = { aim, loft: 40, curve: 0, stick: true, type: 'roll' }, j = startSim(o, Phys.world()); let v = null, P = [], x0 = 0, s0 = 0; for (let i = 0; i < 1700; i++) { Phys.step(j.w); const [x, q] = Phys.toBoard(...j.b.c); if (j.b.landed && !v) { v = Math.atan2(j.b.vc[0], -j.b.vc[2]); x0 = x; s0 = q; } if (v !== null && q > 0.7 && !P.length) P.push('at s.7 off line cm ' + ((x - x0 - Math.tan(v) * (q - s0)) * 100).toFixed(1)); if (i > 500 && Phys.settled(j.w)) break; } const [x, q] = Phys.toBoard(...j.b.c); return P + ' end ' + (j.b.inHole ? 'IN' : 's' + q.toFixed(2) + ' x' + x.toFixed(2) + ' off line cm ' + ((x - x0 - Math.tan(v) * (q - s0)) * 100).toFixed(1)); }, pickType, lock, powErr, aimCache, sim: simulate, track: o => { const j = startSim(o, Phys.world()); let v = 0; for (let i = 0; i < 1700; i++) { Phys.step(j.w); const [x, q] = Phys.toBoard(...j.b.c); if (!v && j.b.landed && B.holeS - q < 0.12) v = j.b.sp; if (i > 500 && Phys.settled(j.w)) break; } return [j.b.inHole, v, Phys.toBoard(...j.b.c)[1]]; }, TYPES, W, save, POW, openChars, openOnline, get lobby() { return lobby; } }; requestAnimationFrame(frame); const up = connect(); if (fresh) Promise.race([up, new Promise(r => setTimeout(r, 2500))]).then(() => { homeBtns(); if (S.phase !== 'home' || !$('sheet').hidden) return; if (ownChars().length) { met(); lateJoin(); } else welcome(); }); up.then(() => { homeBtns(); if (sheetName === 'welcome' && ownChars().length) { closeSheet(); met(); lateJoin(); } });
}
const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load('italic 900 40px "Barlow Condensed"'), document.fonts.load('800 40px Barlow')]).catch(() => 0), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve();
fonts.then(() => self.claude?.hot?.ready ? claude.hot.ready(boot) : boot(self.claude?.hot?.data));
}

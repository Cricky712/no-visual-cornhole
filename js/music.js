/* The soundtrack: six original songs made for this game. Five are recordings in music/, streamed one at a time; "Backyard Funk" is a
   16-bar loop written as note lists and rendered once on the phone, so there is music even if a recording cannot load. */
const Music = (() => {
  const BPM = 112, BEAT = 60 / BPM, BARS = 16, LEN = BARS * 4 * BEAT, TAIL = 1.2, RATE = 32000, hz = n => 440 * 2 ** ((n - 69) / 12);
  const CH = { Am: [57, [60, 64, 67, 71]], F: [53, [60, 64, 65, 69]], C: [48, [60, 64, 67, 71]], G: [55, [59, 62, 65, 67]], Dm: [50, [60, 62, 65, 69]], E: [52, [59, 62, 64, 68]], Em: [52, [59, 62, 64, 67]] };
  const SONG = ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E', 'F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'E'];
  const LEAD = {                                             // bar: [beat, note, length in beats]
    0: [[0, 76, .5], [.75, 79, .5], [1.5, 81, 1], [3, 79, .5], [3.5, 76, .5]], 1: [[0, 77, .75], [1, 76, .5], [1.5, 72, 1.5]], 2: [[0, 76, .5], [.75, 79, .5], [1.5, 84, 1], [3, 83, .5], [3.5, 79, .5]], 3: [[0, 81, .75], [1, 79, .5], [1.5, 74, 1.5]],
    4: [[0, 76, .5], [.75, 79, .5], [1.5, 81, 1], [3, 84, .5], [3.5, 81, .5]], 5: [[0, 79, .5], [.5, 77, .5], [1, 76, .5], [1.5, 72, 1.5]], 6: [[0, 74, .5], [.75, 77, .5], [1.5, 81, .75], [2.5, 79, .5], [3, 77, .75]], 7: [[0, 76, 1], [1.5, 80, .5], [2, 83, 1.25]],
    8: [[0, 84, 1], [1.5, 81, .5], [2, 77, 1]], 9: [[0, 83, 1], [1.5, 79, .5], [2, 74, 1]], 10: [[0, 79, .5], [.75, 83, .5], [1.5, 88, 1], [3, 86, .75]], 11: [[0, 84, .75], [1, 83, .5], [1.5, 81, 1.75]],
    12: [[0, 84, 1], [1.5, 81, .5], [2, 77, 1]], 13: [[0, 83, .5], [.5, 84, .5], [1, 86, 1], [2.5, 83, 1]], 14: [[0, 88, 1.5], [2, 84, .5], [2.5, 79, 1]], 15: [[0, 80, .5], [.5, 83, .5], [1, 86, .5], [1.5, 88, 1.5]] };
  async function render() {
    const X = new (self.OfflineAudioContext || webkitOfflineAudioContext)(2, (LEN + TAIL) * RATE | 0, RATE), out = X.createGain(); out.gain.value = 0.6; out.connect(X.destination);
    const nb = X.createBuffer(1, RATE, RATE), nd = nb.getChannelData(0); for (let i = 0; i < RATE; i++) nd[i] = Math.random() * 2 - 1;
    const pan = p => { const n = X.createStereoPanner ? X.createStereoPanner() : X.createGain(); if (n.pan) n.pan.value = p; n.connect(out); return n; }, L = pan(-0.35), Rr = pan(0.35), mid = pan(0);
    const voice = (t, f, len, vol, type, cut, to, att = 0.006, det = 0, f2) => { const o = X.createOscillator(), g = X.createGain(), q = X.createBiquadFilter(); o.type = type; o.detune.value = det; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + 0.09); q.type = 'lowpass'; q.frequency.setValueAtTime(cut, t); q.frequency.exponentialRampToValueAtTime(Math.max(200, cut * 0.4), t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.setTargetAtTime(vol * 0.55, t + att, 0.09); g.gain.setTargetAtTime(0.0001, t + len, 0.045); o.connect(q).connect(g).connect(to); o.start(t); o.stop(t + len + 0.3); };
    const hit = (t, len, vol, type, f, q, to) => { const s = X.createBufferSource(), b = X.createBiquadFilter(), g = X.createGain(); s.buffer = nb; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); s.connect(b).connect(g).connect(to); s.start(t, Math.random() * 0.6, len + 0.02); };
    for (let b = 0; b < BARS; b++) {
      const T = b * 4 * BEAT, at = x => T + (x + ((x * 4) % 2 === 1 ? 0.045 : 0)) * BEAT, [root, ch] = CH[SONG[b]], B2 = b >= 8, fill = b % 8 === 7, r = root > 52 ? root - 24 : root - 12;
      for (const x of B2 ? [0, 1, 2, 3] : [0, 1.5, 2, 3.25]) voice(at(x), 150, 0.16, 0.95, 'sine', 900, mid, 0.002, 0, 46);
      for (const x of [1, 3]) { hit(at(x), 0.17, 0.42, 'bandpass', 1900, 0.6, mid); voice(at(x), 210, 0.07, 0.24, 'triangle', 1500, mid, 0.002, 0, 150); }
      for (let i = 0; i < 8; i++) hit(at(i / 2), i % 4 === 3 ? 0.13 : 0.045, i % 2 ? 0.15 : 0.1, 'highpass', 7600, 0.7, Rr); if (fill) for (const x of [2.5, 2.75, 3.25, 3.5, 3.75]) hit(at(x), 0.1, 0.27, 'bandpass', 1500 + x * 220, 0.8, L);
      for (const [x, n, l] of [[0, 0, .4], [.75, 0, .2], [1.5, 12, .25], [2, 0, .4], [2.75, 7, .2], [3.25, 10, .2], [3.5, 12, .25]]) voice(at(x), hz(r + n), l * BEAT, 0.42, 'sawtooth', 620, mid, 0.004), voice(at(x), hz(r + n), l * BEAT, 0.3, 'sine', 900, mid);
      for (const x of B2 ? [0, 1.5, 3] : [.5, 1.75, 2.5]) ch.forEach((n, i) => { voice(at(x), hz(n), (B2 ? 0.7 : 0.3) * BEAT, 0.062, 'square', 1900, i % 2 ? L : Rr, 0.005, i % 2 ? 6 : -6); });
      for (const [x, n, l] of LEAD[b] || []) { voice(at(x), hz(n), l * BEAT, 0.15, 'triangle', 3800, mid, 0.01, 4); voice(at(x), hz(n), l * BEAT, 0.052, 'square', 2600, L, 0.01, -5); voice(at(x) + BEAT * 0.75, hz(n), l * BEAT * 0.7, 0.036, 'triangle', 2200, Rr, 0.01); }
    }
    const raw = await X.startRendering(), n = LEN * RATE | 0, buf = new (self.AudioBuffer)({ numberOfChannels: 2, length: n, sampleRate: RATE }); let pk = 0;
    for (let c = 0; c < 2; c++) { const s = raw.getChannelData(c), d = buf.getChannelData(c); for (let i = 0; i < n; i++) d[i] = s[i]; for (let i = n; i < s.length; i++) d[i - n] += s[i]; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i])); } for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) d[i] *= 0.9 / pk; } return buf;   // the last echoes wrap round, so the loop has no gap
  }
  const SONGS = [['festival', 'Festival Lights', 'Progressive house'], ['neon', 'Neon Boards', 'Future bass'], ['airmail', 'Airmail Special', 'Trance'], ['tropic', 'Sunset Slide', 'Tropical house'], ['bagger', 'Four Bagger', 'Drum and bass'], ['desert', 'Across the Desert', 'Rap and R&amp;B'], ['side', 'By My Side', 'R&amp;B'], ['funk', 'Backyard Funk', 'Funk']];
  const LOUD = 0.6, MENU = 'neon', bad = new Set(); let atMenu = true, AC, gain, el, loop, loopBuf, want = 0, pick = 'mix', cur = '', queue = [], turn = 0, tm = 0, ready = '', wired = false, tell = () => {};
  let mine = [];                                             // songs a player added from their own device: [id, name, local address]. They never leave it.
  const all = () => SONGS.concat(mine), srcOf = id => (mine.find(q => q[0] === id) || [])[2] || 'music/' + id + '.mp3', title = id => (all().find(q => q[0] === id) || ['', ''])[1];
  const upNext = () => atMenu ? bad.has(MENU) ? 'funk' : MENU : pick !== 'mix' && !bad.has(pick) ? pick : deal();      // the menu has its own song
  function deal() {                                           // shuffle: every song once before any comes round again; the menu song stays on the menu
    queue = queue.filter(q => !bad.has(q)); if (!queue.length) { queue = all().map(q => q[0]).filter(q => !bad.has(q) && q !== cur && q !== MENU); for (let i = queue.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [queue[i], queue[j]] = [queue[j], queue[i]]; } } return queue.shift() || 'funk';
  }
  function halt() { clearTimeout(tm); if (loop) { try { loop.stop(); } catch (e) {} loop = null; } if (el) el.pause(); }
  function player() { if (el) return; el = new Audio(); el.preload = 'auto'; el.onended = () => play(upNext()); el.onerror = () => { if (el.dataset.id !== cur) return; bad.add(cur); play(upNext()); }; }
  /* While the opening film plays: pick the first song and load it. A tap during the film also unlocks the player, silently, so the song can start by itself the moment the film ends. */
  function prime(tap) {
    if (turn) return; if (!ready) { const id = upNext(); if (id === 'funk') { queue.unshift(id); return; } ready = id; player(); el.dataset.id = id; el.src = srcOf(id); }
    if (tap && el.paused) { el.muted = true; const p = el.play(); if (p) p.then(() => { if (!turn) { el.pause(); el.currentTime = 0; } }, () => {}); }
  }
  async function play(id) {
    const me = ++turn; halt(); cur = id; tell();
    if (id === 'funk') { try { loopBuf = loopBuf || await render(); } catch (e) { console.warn('music', e); return; } if (me !== turn || want <= 0) return; loop = AC.createBufferSource(); loop.buffer = loopBuf; loop.loop = true; loop.connect(gain); loop.start(); if (pick === 'mix') tm = setTimeout(() => me === turn && play(upNext()), loopBuf.duration * 3000); return; }
    player(); if (!wired) { wired = true; AC.createMediaElementSource(el).connect(gain); }
    if (ready === id && !el.error) { el.currentTime = 0; el.muted = false; } else { el.muted = false; el.dataset.id = id; el.src = srcOf(id); } ready = ''; el.loop = false; try { await el.play(); } catch (e) { if (me === turn && e && e.name === 'NotAllowedError') cur = ''; }      // not allowed until the next tap; wake() tries again
  }
  function start(ac) { if (!gain) { AC = ac; gain = AC.createGain(); gain.gain.value = 0; gain.connect(AC.destination); level(want); } if (want > 0 && !cur) play(ready || upNext()); }
  function level(v) { const was = want; want = v; if (!gain) return; gain.gain.setTargetAtTime(v * v * LOUD, AC.currentTime, 0.25); if (v <= 0 && was > 0) { turn++; const t = turn; setTimeout(() => { if (t === turn) { halt(); cur = ''; tell(); } }, 700); } }
  function choose(id) { pick = id === 'mix' || all().some(q => q[0] === id) ? id : 'mix'; queue = []; if (!gain || want <= 0) return; if (pick !== 'mix') { if (pick !== cur) play(pick); } else if (atMenu && cur !== MENU) play(upNext()); }
  function scene(menu) { if (menu === atMenu) return; atMenu = menu; ready = ''; if (!gain || want <= 0) return; const id = upNext(); if (id !== cur) play(id); }      // called as you move between the menu and a match
  const next = () => { if (!gain || want <= 0) return; if (pick === 'mix') return play(deal()); const L = all().map(q => q[0]), i = L.indexOf(cur); pick = L[(i + 1) % L.length]; play(pick); };
  function setMine(L) { mine = L; bad.clear(); queue = []; if (cur && cur.startsWith('u') && !L.some(q => q[0] === cur)) { pick = 'mix'; if (gain && want > 0) play(upNext()); } }
  const rest = off => { if (!el || !cur || !turn || cur === 'funk') return; off ? el.pause() : want > 0 && el.play().catch(() => {}); };   // the app was hidden or came back
  return { scene, start, prime, level, render, LEN, SONGS, setMine, get mine() { return mine; }, choose, next, rest, get pick() { return pick; }, get cur() { return cur; }, now: () => title(cur), watch: f => { tell = f; } };
})();

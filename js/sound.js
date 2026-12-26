/* Sound effects. snd/ holds mixes of real recordings: wood, cloth and soft impacts for the bags, and crowds of real people (see CREDITS.txt).
   Until those have loaded, or if they cannot, a modeled version of each sound plays instead, built from how the thing makes noise.
   A bag on a board = a soft cloth slap, a hollow plywood box ringing for a moment, and resin beads settling. */
const Sound = (() => {
  let AC, out, wet, bank = null, real = {}, on = () => true, scrape, voice = null, arena = null;
  const FILES = { board: 6, bag: 4, drop: 4, floor: 3, cheer: 4, boo: 3, clap: 3, aww: 3, roar: 2, ooh: 2, arena: 1 }, HITS = ['board', 'bag', 'drop', 'floor'], STAND = { roar: 'cheer', clap: 'cheer', ooh: 'cheer', aww: 'boo' };
  const make = (rate, len, f) => { const n = rate * len | 0, d = new Float32Array(n); f(d, rate, n); let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); const fade = Math.min(n, rate * 0.02 | 0); for (let i = 0; i < n; i++) { d[i] = d[i] / (pk || 1) * 0.92; if (i > n - fade) d[i] *= (n - i) / fade; } return d; };
  const R = Math.random, vary = (v, k) => v * (1 + (R() * 2 - 1) * k);
  // struck wood: damped modes [hz, seconds to fade, level]
  function modes(d, r, at, list, amp) { for (const [f0, t0, a0] of list) { const f = vary(f0, 0.035), t = vary(t0, 0.15), a = vary(a0, 0.2) * amp, w = 2 * Math.PI * f / r, k = Math.exp(-1 / (t * r)), s = at * r | 0; let e = 1; const ph = R() * 0.6; for (let i = s; i < d.length && e > 0.0006; i++) { const x = (i - s) / r, on = x < 0.004 ? Math.sin(x / 0.004 * Math.PI / 2) : 1; d[i] += Math.sin(w * (i - s) + ph) * e * a * on; e *= k; } } }
  // cloth: noise through a two-pole low-pass, quick attack, soft tail
  function cloth(d, r, at, cut, att, tail, amp, lo = 0) { const s = at * r | 0, k = 1 - Math.exp(-2 * Math.PI * cut / r), h = lo ? 1 - Math.exp(-2 * Math.PI * lo / r) : 0; let a = 0, b = 0, c = 0; for (let i = s; i < d.length; i++) { const x = (i - s) / r, e = x < att ? x / att : Math.exp(-(x - att) / tail); if (x > att && e < 0.0008) break; a += (R() * 2 - 1 - a) * k; b += (a - b) * k; c += (b - c) * h; d[i] += (b - c) * e * amp * 3; } }
  // beads: many tiny clicks, thick at first and thinning out
  function beads(d, r, at, count, spread, amp, lo = 1500, hi = 4600) { for (let q = 0; q < count; q++) { const s = (at - Math.log(1 - R() * 0.995) * spread) * r | 0, f = lo + R() * R() * (hi - lo), w = 2 * Math.PI * f / r, a = amp * R() * R(), k = Math.exp(-1 / ((0.0006 + R() * 0.0016) * r)); let e = a; for (let i = s; i < d.length && e > a * 0.01; i++) { d[i] += Math.sin(w * (i - s)) * e; e *= k; } } }
  const DECK = [[124, 0.045, 0.5], [181, 0.042, 0.75], [268, 0.032, 0.9], [384, 0.025, 1], [545, 0.018, 0.95], [768, 0.012, 0.75], [1090, 0.008, 0.5], [1480, 0.005, 0.3]];
  const MAKE = {
    board: (d, r) => { cloth(d, r, 0, 2600, 0.0018, 0.012, 1.9, 260); modes(d, r, 0.001, DECK, 0.5); beads(d, r, 0.003, 260, 0.016, 0.16); const b = 0.032 + R() * 0.014; cloth(d, r, b, 900, 0.004, 0.018, 0.34, 90); modes(d, r, b, DECK, 0.11); beads(d, r, b, 120, 0.028, 0.07); },
    bag: (d, r) => { cloth(d, r, 0, 760, 0.004, 0.022, 1, 80); modes(d, r, 0.002, DECK, 0.12); beads(d, r, 0.002, 340, 0.022, 0.15, 1200, 3600); },
    floor: (d, r) => { cloth(d, r, 0, 1300, 0.0025, 0.017, 1.6, 200); modes(d, r, 0.001, [[92, 0.028, 0.6], [150, 0.02, 0.6], [240, 0.013, 0.5], [420, 0.008, 0.35]], 0.42); beads(d, r, 0.003, 240, 0.024, 0.13, 1300, 3800); },
    drop: (d, r) => { cloth(d, r, 0, 1700, 0.02, 0.045, 0.5, 300); beads(d, r, 0, 160, 0.04, 0.07); const t = 0.15; cloth(d, r, t, 1200, 0.003, 0.02, 1.5, 180); modes(d, r, t, [[112, 0.075, 0.6], [168, 0.065, 0.8], [251, 0.05, 0.8], [362, 0.034, 0.65], [520, 0.02, 0.4]], 0.45); beads(d, r, t, 260, 0.03, 0.13, 1200, 3400); },
    fist: (d, r) => { cloth(d, r, 0, 1100, 0.0012, 0.009, 1, 140); modes(d, r, 0, [[190, 0.014, 0.8], [330, 0.009, 0.5]], 0.5); },
    toss: (d, r, n) => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const x = i / n, k = 0.05 + 0.13 * Math.sin(x * Math.PI); a += (R() * 2 - 1 - a) * k; b += (a - b) * 0.02; d[i] = (a - b) * Math.sin(x * Math.PI) ** 2; } },
    slide: (d, r, n) => { let a = 0, b = 0, g = 0.6, gt = 0.6; for (let i = 0; i < n; i++) { if (i % 420 === 0) gt = 0.35 + R() * 0.65; g += (gt - g) * 0.004; a += (R() * 2 - 1 - a) * 0.3; b += (a - b) * 0.045; d[i] = (a - b) * g; } const f = r * 0.06 | 0; for (let i = 0; i < f; i++) { const k = i / f; d[i] = d[i] * k + d[n - f + i] * (1 - k); } },
    cheer: (d, r, n) => {
      const rs = (f, q) => { const w = 2 * Math.PI * f / r, p = Math.exp(-Math.PI * f / q / r); return { a: 2 * p * Math.cos(w), b: -p * p, x: 0, y: 0, g: 1 - p }; };
      for (let v = 0; v < 22; v++) { const s = R() * 0.45 * r | 0, L = (0.8 + R() * 1.1) * r, f0 = R() < 0.5 ? vary(165, 0.25) : vary(290, 0.25), up = 1.2 + R() * 0.6, F = [rs(vary(720, 0.2), 6), rs(vary(1180, 0.15), 8), rs(vary(2600, 0.1), 9)], am = 0.4 + R() * 0.6; let ph = R(); const vb = 4.5 + R() * 2; for (let i = s; i < n && i < s + L; i++) { const x = (i - s) / L, e = Math.sin(Math.min(1, x * 5) * Math.PI / 2) * (1 - x) ** 0.7; ph += f0 * (1 + (up - 1) * Math.sin(Math.min(1, x * 2.2) * Math.PI / 2) + 0.012 * Math.sin(vb * 6.28 * i / r)) / r; if (ph > 1) ph -= 1; const src = (ph < 0.12 ? 1 - ph / 0.12 : 0) + (R() - 0.5) * 0.35; let o = 0; F.forEach((q, j) => { const y = src * q.g + q.a * q.x + q.b * q.y; q.y = q.x; q.x = y; o += y * [1, 0.8, 0.5][j]; }); d[i] += o * e * am * 6; } }
      for (let c = 0; c < 210; c++) { const s = (0.1 + R() ** 0.8 * (n / r - 0.2)) * r | 0, f = 900 + R() * 1500, w = 2 * Math.PI * f / r, a = 0.1 + R() * 0.28; for (let i = 0; i < r * 0.016 && s + i < n; i++) { const e = Math.exp(-i / (r * 0.0032)); d[s + i] += (Math.sin(w * i) * 0.5 + (R() * 2 - 1) * 0.6) * e * a * (1 - s / n * 0.6); } }
    },
    boo: (d, r, n) => { for (let v = 0; v < 16; v++) { const f0 = vary(118, 0.22), s = R() * 0.3 * r | 0; let ph = R(), y1 = 0, y2 = 0; const f = vary(330, 0.12), p = Math.exp(-Math.PI * f / 5 / r), a = 2 * p * Math.cos(2 * Math.PI * f / r), b = -p * p; for (let i = s; i < n; i++) { const x = (i - s) / (n - s); ph += f0 * (1 - 0.16 * x) / r; if (ph > 1) ph -= 1; const y = ((ph < 0.15 ? 1 : 0) + (R() - 0.5) * 0.12) * (1 - p) + a * y1 + b * y2; y2 = y1; y1 = y; d[i] += y * Math.sin(Math.min(1, x * 4) * Math.PI / 2) * (1 - x) ** 0.6; } } }
  };
  const LEN = { board: 0.42, bag: 0.3, floor: 0.32, drop: 0.7, fist: 0.12, toss: 0.3, slide: 1.4, cheer: 2.4, boo: 1.7 }, TAKES = { board: 6, bag: 4, floor: 3, drop: 3 }, LOW = { cheer: 22050, boo: 22050 };
  const render = (k, rate) => make(rate, LEN[k], MAKE[k]);
  function start(ctx, enabled) {
    if (AC === ctx) return; AC = ctx; on = enabled; out = AC.createDynamicsCompressor(); out.threshold.value = -12; out.ratio.value = 3.5; out.attack.value = 0.002; out.release.value = 0.12; out.connect(AC.destination);
    wet = AC.createConvolver(); const n = AC.sampleRate * 0.9 | 0, ir = AC.createBuffer(2, n, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let a = 0; for (let i = 0; i < n; i++) { const x = i / n; a += (R() * 2 - 1 - a) * (0.42 - 0.3 * x); d[i] = i < AC.sampleRate * 0.014 ? 0 : a * Math.exp(-x * 6.2) * 0.5; } } wet.buffer = ir; const g = AC.createGain(); g.gain.value = 0.55; wet.connect(g).connect(out);     // the arena answering back
    bank = {}; const todo = Object.keys(MAKE).flatMap(k => Array.from({ length: TAKES[k] || 1 }, () => k)); (function next() { const k = todo.shift(); if (!k) return; const hz = LOW[k] || AC.sampleRate, d = render(k, hz), b = AC.createBuffer(1, d.length, hz); b.copyToChannel(d, 0); (bank[k] = bank[k] || []).push(b); setTimeout(next, 4); })(); load();
  }
  /* the recordings, hits first. A hit starts at its first sample of sound, so it lands exactly with the bag. */
  async function load() {
    for (const [k, n] of Object.entries(FILES)) for (let i = 1; i <= n; i++) try {
      const a = await (await fetch(`snd/${k}${k === 'arena' ? '' : i}.mp3`)).arrayBuffer(), b = await new Promise((y, z) => { const p = AC.decodeAudioData(a, y, z); if (p && p.catch) p.catch(z); }), d = b.getChannelData(0); let s = 0; if (HITS.includes(k)) while (s < d.length && Math.abs(d[s]) < 0.012) s++;
      if (k === 'arena') { arena = loop(b); continue; } (real[k] = real[k] || []).push({ b, at: Math.max(0, s - 20) / b.sampleRate });
    } catch (e) { console.warn('sound', k, i, e); return; }
  }
  function loop(b) {                                         // the murmur between throws, joined end to start without a seam
    const r = b.sampleRate, n = r * 0.8 | 0, p = r * 0.08 | 0, x = b.getChannelData(0).subarray(p, b.length - p), L = x.length - n, o = AC.createBuffer(1, L, r), d = o.getChannelData(0); d.set(x.subarray(0, L)); for (let i = 0; i < n; i++) { const k = i / n; d[i] = x[i] * Math.sqrt(k) + x[L + i] * Math.sqrt(1 - k); }
    const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = o; s.loop = true; g.gain.value = 0; s.connect(g).connect(out); s.start(); return g;
  }
  let bedAt = -1; const bed = v => { v = on() && !document.hidden ? v : 0; if (!arena || Math.abs(v - bedAt) < 0.004 && v !== 0 || v === bedAt) return; bedAt = v; arena.gain.setTargetAtTime(v, AC.currentTime, v > 0 ? 0.5 : 0.2); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { bed(0); if (voice) voice.gain.setTargetAtTime(0, AC.currentTime, 0.1); } });
  const last = {}, pick = k => { const L = real[k]; let i = R() * L.length | 0; if (L.length > 1 && i === last[k]) i = (i + 1) % L.length; last[k] = i; return L[i]; };      // never the same take twice in a row
  /* The crowd has one voice: a new reaction takes over from the one before it. */
  function crowd(k, vol = 0.5, delay = 0) {
    if (!AC || !on() || document.hidden) return; if (!real[k]) { const m = real[STAND[k]] ? 0 : MAKE[k] ? k : STAND[k]; if (m) play(m, vol * 0.7, { room: 0.5, delay }); return; }
    const t = AC.currentTime + delay, q = pick(k), s = AC.createBufferSource(), g = AC.createGain(), w = AC.createGain(); s.buffer = q.b; s.playbackRate.value = 0.96 + R() * 0.08; g.gain.value = vol; w.gain.value = 0.16; s.connect(g).connect(out); g.connect(w).connect(wet); s.start(t);
    if (voice) { voice.gain.cancelScheduledValues(t); voice.gain.setTargetAtTime(0, t, 0.22); } voice = g;
  }
  function play(k, vol = 1, { bright = 1, rate = 1, room = 0.2, delay = 0 } = {}) {
    if (!AC || !on() || !bank || !real[k] && !bank[k]) return; const q = real[k] && pick(k), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = q ? q.b : bank[k][R() * bank[k].length | 0]; s.playbackRate.value = rate * (0.96 + R() * 0.08); f.type = 'lowpass'; f.frequency.value = 900 + 9000 * bright; g.gain.value = vol; s.connect(f).connect(g); g.connect(out); if (room) { const r = AC.createGain(); r.gain.value = room; g.connect(r).connect(wet); } s.start(AC.currentTime + delay, q ? q.at : 0);
  }
  function slide(v) {                                        // v: how fast a bag is dragging across the deck, meters a second
    if (!AC || !bank || !bank.slide) return; if (!scrape) { if (v <= 0) return; const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = bank.slide[0]; s.loop = true; f.type = 'bandpass'; f.Q.value = 0.55; g.gain.value = 0; s.connect(f).connect(g).connect(out); s.start(); scrape = { s, f, g }; }
    const t = AC.currentTime, k = on() ? Math.min(1, v / 3.2) : 0; scrape.g.gain.setTargetAtTime(k ** 0.8 * 0.34, t, 0.025); scrape.f.frequency.setTargetAtTime(700 + k * 1700, t, 0.03); scrape.s.playbackRate.setTargetAtTime(0.75 + k * 0.45, t, 0.03);
  }
  return { start, play, crowd, bed, slide, render, get real() { return real; }, get arena() { return arena; } };
})();

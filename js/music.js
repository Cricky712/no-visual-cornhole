/* The soundtrack: an original 16-bar funk-pop loop, written as note lists and rendered once on the phone. */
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
  let gain, busy = false, want = 0;
  async function start(AC) { if (gain || busy) return; busy = true; try { const b = await render(), s = AC.createBufferSource(); gain = AC.createGain(); gain.gain.value = 0; s.buffer = b; s.loop = true; s.connect(gain).connect(AC.destination); s.start(); level(want); } catch (e) { console.warn('music', e); } busy = false; }
  function level(v) { want = v; if (gain) gain.gain.setTargetAtTime(v * v * 0.6, gain.context.currentTime, 0.25); }
  return { start, level, render, LEN };
})();

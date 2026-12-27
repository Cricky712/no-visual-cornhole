/* The indoor arena: court, stands, crowd, screens, boards, bag meshes and particles. */
const Arena = (() => {
  const T = THREE, B = Phys.B, MID = B.z0 / 2;
  const LOOKS = {
    finals: { label: 'Blue and white', note: 'Home court', main: '#1668f5', dark: '#123a9c', room: ['#2f74dc', '#4b93f2', '#1a4cb4', '#8fcbff', '#e3f3ff'], tile: [44, 116, 232], rail: '#ffffff', beam: '#d5e6ff', key: 2.7, hemi: 0.6, crowd: 1.06 },
    prime: { label: 'Red', note: 'Finals night', main: '#e8303a', dark: '#5a1024', room: ['#b8323a', '#e0605c', '#7c1a2c', '#ffb49a', '#fff0df'], tile: [214, 74, 74], rail: '#ffffff', beam: '#ffd9d2', key: 2.6, hemi: 0.6, crowd: 1.04 },
    night: { label: 'Gold', note: 'Lights low', main: '#f0a91e', dark: '#3a2a6c', room: ['#5a45a8', '#7a62cc', '#38297a', '#6a5cc8', '#ffcf8a'], tile: [92, 74, 168], rail: '#ffd45e', beam: '#ffe9c0', key: 2.4, hemi: 0.5, crowd: 0.86 }
  };
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const tex = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const std = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: 0.85, envMapIntensity: 0.22 }, o));
  const add = (p, g, m, x = 0, y = 0, z = 0, shadow = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; p.add(o); return o; };
  const F = 'px "Barlow Condensed", Impact, sans-serif';

  const slab = (g, x, y, w, h, k, c) => { g.fillStyle = c; g.beginPath(); [[x + k, y], [x + w + k, y], [x + w - k, y + h], [x - k, y + h]].forEach(p => g.lineTo(...p)); g.fill(); };
  function mark(g, x, y, z, L, sub) {                        // house logo: slanted plate, NV, colored strip
    g.save(); g.translate(x, y); g.scale(z, z); slab(g, -92, -50, 184, 84, 9, L.dark); g.lineWidth = 4; g.strokeStyle = '#fff'; g.beginPath(); [[-76, -43], [94, -43], [78, 27], [-92, 27]].forEach(p => g.lineTo(...p)); g.closePath(); g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = 86 + F; g.fillText('NV', 1, -5);
    if (sub) { slab(g, -92, 42, 184, 26, 3, L.main); g.fillStyle = '#fff'; g.font = 24 + F; g.fillText('CORNHOLE', 0, 56); } g.restore();
  }
  function boardArt(L) {                                    // pale maple, dark ring, lane lines running up to the hole
    return cv(1024, 2048, (g, w, h) => {
      g.fillStyle = '#efcf9d'; g.fillRect(0, 0, w, h); seed = 5; for (let i = 0; i < 1500; i++) { g.strokeStyle = i % 2 ? 'rgba(190,140,80,.17)' : 'rgba(255,244,220,.3)'; g.lineWidth = 1 + rnd() * 3.5; const x = rnd() * w, y = rnd() * h, l = 60 + rnd() * 330; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rnd() * 8 - 4, y + l / 2, x + rnd() * 6 - 3, y + l); g.stroke(); }
      const cx = w / 2, cy = h * (1 - B.holeS / B.L), u = w / B.W, ink = '#23262f'; g.strokeStyle = ink; g.lineWidth = 15; g.beginPath(); g.roundRect ? g.roundRect(30, 30, w - 60, h - 60, 40) : g.rect(30, 30, w - 60, h - 60); g.stroke();
      g.fillStyle = ink; g.beginPath(); g.arc(cx, cy, B.holeR * u * 1.42, 0, 7); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 76 + F; g.fillText('NO VISUAL', cx, cy - B.holeR * u * 1.42 - 52);
      for (const s of [-1, 1]) { g.fillStyle = ink; g.beginPath(); [[cx + s * 118, h * 0.4], [cx + s * 152, h * 0.47], [cx + s * 408, h - 38], [cx + s * 330, h - 38]].forEach(p => g.lineTo(...p)); g.fill(); g.fillStyle = L.main; g.beginPath(); [[cx + s * 170, h * 0.5], [cx + s * 184, h * 0.53], [cx + s * 440, h - 38], [cx + s * 422, h - 38]].forEach(p => g.lineTo(...p)); g.fill(); }
      const lg = Character.logo(); if (lg) { const lw = 690, lh = lw * lg.height / lg.width; g.save(); g.shadowColor = 'rgba(60,35,10,.35)'; g.shadowBlur = 18; g.drawImage(lg, cx - lw / 2, h * 0.735 - lh / 2, lw, lh); g.restore(); } else mark(g, cx, h * 0.8, 2.3, L, true);
    });
  }
  function courtArt(L) {
    return cv(1024, 2048, (g, w, h) => {
      const u = w / 7.2, X = m => w / 2 + m * u, Z = m => h / 2 + m * u; const [tr, tg, tb] = L.tile; g.fillStyle = L.dark; g.fillRect(0, 0, w, h); seed = 12;
      for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { const v = ((x + y) / 32) % 2 ? 0.95 : 1.05; g.fillStyle = `rgb(${tr * v},${tg * v},${tb * v})`; g.fillRect(x + 1, y + 1, 30, 30); g.strokeStyle = 'rgba(255,255,255,.035)'; g.lineWidth = 2; for (let k = 6; k < 30; k += 8) { g.beginPath(); g.moveTo(x + 2, y + k); g.lineTo(x + 16, y + k - 5); g.lineTo(x + 30, y + k); g.stroke(); } }
      g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(X(-0.36), 0, 0.72 * u, h);
      for (const s of [-1, 1]) {                                // red lane rails, and lettering down both sides
        g.fillStyle = L.rail; g.fillRect(X(s * 1.36) - 0.085 * u, 0, 0.17 * u, h);
        g.save(); g.translate(X(s * 2.42), Z(0)); g.rotate(s > 0 ? Math.PI / 2 : -Math.PI / 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(232,234,238,.86)'; g.font = 262 + F; const t = 'NO VISUAL CORNHOLE'; g.scale(1890 / g.measureText(t).width, 1); g.fillText(t, 0, 12); g.restore();
        const e = s * 4.115; g.fillStyle = L.main; g.fillRect(X(-1.36), Z(e + s * 1.42) - 0.16 * u, 2.72 * u, 0.32 * u); g.save(); g.translate(X(0), Z(e + s * 1.42)); if (s > 0) g.rotate(0); else g.rotate(Math.PI); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = 46 + F; g.fillText('NO VISUAL CORNHOLE', 0, 3); g.restore();
        g.fillStyle = L.main; g.fillRect(X(-1.36), Z(e - s * 0.02) - 0.03 * u, 2.72 * u, 0.06 * u);
        for (const q of [-1, 1]) { g.fillStyle = L.dark; g.fillRect(X(q * 0.83) - 0.44 * u, s > 0 ? Z(e + 0.05) : Z(e - 1.24), 0.88 * u, 1.19 * u); g.save(); g.translate(X(q * 0.83), Z(e + s * 0.63)); if (s < 0) g.rotate(Math.PI); mark(g, 0, 0, 0.5, L, false); g.restore(); }
      }
    });
  }
  const wallArt = L => cv(2048, 224, (g, w, h) => {            // black and white barrier panels
    const n = 6, p = w / n; for (let i = 0; i < n; i++) { const x = i * p, lt = i % 3 === 1; g.fillStyle = lt ? '#f3f5f9' : i % 3 ? L.main : L.dark; g.fillRect(x, 0, p, h); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x, 0, 3, h); g.textAlign = 'center'; g.textBaseline = 'middle'; const cx = x + p / 2;
      if (i % 3 === 0) { mark(g, cx - 82, h / 2 + 4, 0.85, L, false); g.fillStyle = '#fff'; g.font = 62 + F; g.fillText('NO', cx + 72, h / 2 - 28); g.fillText('VISUAL', cx + 72, h / 2 + 32); }
      if (i % 3 === 1) { g.fillStyle = L.main; g.font = 84 + F; g.fillText('NO VISUAL', cx, h / 2 - 22); g.fillStyle = L.dark; g.font = 46 + F; g.fillText('CORNHOLE LEAGUE NIGHT', cx, h / 2 + 48, p * 0.9); }
      if (i % 3 === 2) { g.strokeStyle = '#fff'; g.lineWidth = 7; g.strokeRect(cx - 128, 40, 256, h - 80); g.fillStyle = '#fff'; g.font = 76 + F; g.fillText('27 FEET', cx, h / 2 - 12); g.fillStyle = '#ffffff'; g.font = 34 + F; g.fillText('4 BAGS. NO EXCUSES.', cx, h / 2 + 46); } } });
  const signArt = L => cv(1024, 160, (g, w, h) => { g.fillStyle = L.dark; g.fillRect(0, 0, w, h); slab(g, 190, 14, w - 380, h - 28, 18, '#ececee'); slab(g, 206, 26, w - 412, h - 52, 14, L.main); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = 104 + F; g.fillText('NO VISUAL', w / 2, h / 2 + 5); });

  function makeBoard(topTex, R) {
    const g = new T.Group(), W = B.W, L = B.L;
    const sh = new T.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(W / 2, L); sh.lineTo(-W / 2, L); sh.lineTo(-W / 2, 0);
    const ho = new T.Path(); ho.absarc(0, B.holeS, R, 0, Math.PI * 2, true); sh.holes.push(ho);
    const geo = new T.ExtrudeGeometry(sh, { depth: B.T, bevelEnabled: false, curveSegments: 40 }), uv = geo.attributes.uv, p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + 0.5, p.getY(i) / L);
    const wood = std({ color: '#d9ae70' }); const top = add(g, geo, [std({ map: topTex, roughness: 0.42 }), wood], 0, 0, -B.T);
    add(g, new T.BoxGeometry(0.02, L, 0.08), wood, -W / 2 + 0.01, L / 2, -B.T - 0.04); add(g, new T.BoxGeometry(0.02, L, 0.08), wood, W / 2 - 0.01, L / 2, -B.T - 0.04);
    add(g, new T.BoxGeometry(W, 0.02, 0.08), wood, 0, 0.01, -B.T - 0.04); add(g, new T.BoxGeometry(W, 0.02, 0.08), wood, 0, L - 0.01, -B.T - 0.04);
    for (const s of [-1, 1]) { const l = add(g, new T.BoxGeometry(0.03, 0.05, 0.25), wood, s * (W / 2 - 0.045), L - 0.07, -B.T - 0.13); l.rotation.x = 0.16; }
    { const hull = new T.Mesh(new T.BoxGeometry(W + 0.022, L + 0.022, 0.13), new T.MeshBasicMaterial({ color: '#14204a', side: T.BackSide })); hull.position.set(0, L / 2, -0.06); g.add(hull); }
    const inner = new T.Mesh(new T.CircleGeometry(R * 1.02, 30), new T.MeshBasicMaterial({ color: '#1a1210' })); inner.position.set(0, B.holeS, -0.17); g.add(inner);
    const m = new T.Matrix4().makeBasis(new T.Vector3(1, 0, 0), new T.Vector3(0, B.sin, -B.cos), new T.Vector3(0, B.cos, B.sin)); g.quaternion.setFromRotationMatrix(m);
    g.position.set(0, B.y0, B.z0); g.userData.inner = inner; return g;
  }

  /* ---------- bags ---------- */
  const M = 15, V = M * M, N = Phys.N, WTS = [], UVS = [], PUFF = [];
  const cat = x => { const f = Math.max(0, Math.min(N - 1, x)), i = Math.min(N - 2, Math.floor(f)), t = f - i, w = {}; [-0.5 * t + t * t - 0.5 * t ** 3, 1 - 2.5 * t * t + 1.5 * t ** 3, 0.5 * t + 2 * t * t - 1.5 * t ** 3, -0.5 * t * t + 0.5 * t ** 3].forEach((v, k) => { const q = Math.max(0, Math.min(N - 1, i + k - 1)); w[q] = (w[q] || 0) + v; }); return Object.entries(w); };
  for (let a = 0; a < M; a++) for (let b = 0; b < M; b++) {   // a rounded-corner bag laid over the 6x6 cloth
    const ease = t => Math.sin(t * 1.44) / Math.sin(1.44); let u = ease(b / (M - 1) * 2 - 1), v = ease(a / (M - 1) * 2 - 1); const m = Math.max(Math.abs(u), Math.abs(v)), RAD = 0.44;
    if (m > 0) { const x = Math.abs(u) / m, y = Math.abs(v) / m, c = 1 - RAD; let k = 1; if (Math.min(x, y) > c) { const A = x * x + y * y, Bq = -2 * c * (x + y), C = 2 * c * c - RAD * RAD; k = (-Bq + Math.sqrt(Math.max(0, Bq * Bq - 4 * A * C))) / (2 * A); } k = 1 + (k - 1) * m * m; u *= k; v *= k; }
    const wa = cat((v + 1) / 2 * (N - 1)), wb = cat((u + 1) / 2 * (N - 1)), l = []; for (const [i, p] of wa) for (const [j, q] of wb) if (Math.abs(p * q) > 1e-6) l.push((+i * N + +j) * 3, p * q); WTS.push(new Float64Array(l)); UVS.push([(u + 1) / 2, 1 - (v + 1) / 2]); PUFF.push(Math.sqrt(Math.max(0, 1 - m ** 3.6)));   // full, round-edged pillow
  }
  const IDX = [], IDX2 = [], SIDE = [];
  for (let a = 0; a < M - 1; a++) for (let b = 0; b < M - 1; b++) { const i = a * M + b, j = i + 1, k = i + M, l = k + 1; IDX.push(i, k, j, j, k, l); IDX2.push(V + i, V + j, V + k, V + j, V + l, V + k); }
  const ring = []; for (let b = 0; b < M; b++) ring.push(b); for (let a = 1; a < M; a++) ring.push(a * M + M - 1); for (let b = M - 2; b >= 0; b--) ring.push((M - 1) * M + b); for (let a = M - 2; a > 0; a--) ring.push(a * M);
  ring.forEach((r, i) => { const s = ring[(i + 1) % ring.length]; SIDE.push(r, s, V + r, s, V + s, V + r); });

  function emblem(g, kind, col) {
    g.fillStyle = g.strokeStyle = col; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; g.save(); g.translate(128, 128); g.beginPath();
    if (kind === 0) { g.arc(0, 0, 28, 0, 7); g.fill(); for (let i = 0; i < 10; i++) { g.rotate(Math.PI / 5); g.beginPath(); g.moveTo(0, 42); g.lineTo(0, 58); g.stroke(); } }
    if (kind === 1) { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 24 : 58; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }
    if (kind === 2) { [[12, -62], [-34, 10], [-4, 10], [-14, 62], [36, -14], [4, -14]].forEach(p => g.lineTo(...p)); g.fill(); }
    if (kind === 3) { g.arc(0, -42, 13, 0, 7); g.moveTo(0, -28); g.lineTo(0, 50); g.moveTo(-26, -12); g.lineTo(26, -12); g.moveTo(-46, 16); g.quadraticCurveTo(-38, 50, 0, 52); g.quadraticCurveTo(38, 50, 46, 16); g.stroke(); }
    if (kind === 4) for (let i = -1; i < 2; i++) { g.fillRect(-60, i * 34 - 9, 120, 18); }
    g.restore();
  }
  const hexOf = (c, k) => '#' + Character.shade(c, k).getHexString();
  const PATTERNS = [                                       // original artwork: (g, base, second) on a 512 px square
    g => {},
    (g, a, b) => { for (let i = 0; i < 95; i++) { const x = rnd() * 512, y = rnd() * 512, r = 40 + rnd() * 95; g.fillStyle = `hsla(${(x * 0.45 + y * 0.35 + rnd() * 60) % 360},80%,${52 + rnd() * 24}%,.34)`; g.beginPath(); for (let k = 0; k < 3; k++) { const t = rnd() * 6.3; g.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); } g.fill(); } },
    (g, a, b) => { g.fillStyle = b; g.beginPath(); [[512, 0], [512, 512], [0, 512], [150, 330], [215, 350], [330, 190], [390, 205]].forEach(p => g.lineTo(...p)); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); [[0, 512], [150, 330], [215, 350], [330, 190], [390, 205], [512, 0]].forEach(p => g.lineTo(...p)); g.stroke(); },
    (g, a, b) => { const r = 32, w = r * Math.sqrt(3); for (let y = 0; y < 13; y++) for (let x = -1; x < 11; x++) { const cx = x * w + (y % 2) * w / 2, cy = y * r * 1.5; g.fillStyle = rnd() < 0.35 ? b : hexOf(a, 0.75 + rnd() * 0.6); g.beginPath(); for (let k = 0; k < 6; k++) { const t = k * Math.PI / 3 + Math.PI / 6; g.lineTo(cx + Math.cos(t) * (r - 3), cy + Math.sin(t) * (r - 3)); } g.fill(); } },
    (g, a, b) => { for (const c of [hexOf(a, 0.6), b, hexOf(a, 1.35), hexOf(b, 0.7)]) { g.fillStyle = c; for (let i = 0; i < 13; i++) { let x = rnd() * 512, y = rnd() * 512; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x, y, 20 + rnd() * 30, 12 + rnd() * 18, rnd() * 3, 0, 7); g.fill(); x += rnd() * 50 - 25; y += rnd() * 36 - 18; } } } },
    (g, a, b) => { for (let i = 0; i < 26; i++) { const x = rnd() * 512, y = rnd() * 512, r = 8 + rnd() * 34; g.fillStyle = [b, '#ffffff', hexOf(a, 1.4), '#101216'][i % 4]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); for (let k = 0; k < 14; k++) { const t = rnd() * 6.3, d = r * (1.1 + rnd() * 1.6); g.beginPath(); g.arc(x + Math.cos(t) * d, y + Math.sin(t) * d, 1.5 + rnd() * r * 0.2, 0, 7); g.fill(); } } },
    (g, a, b) => { g.lineWidth = 15; for (let x = 0; x < 9; x++) for (let y = -2; y < 20; y++) { g.strokeStyle = y % 2 ? b : hexOf(a, 1.3); const d = x % 2 ? 1 : -1; g.beginPath(); g.moveTo(x * 64, y * 30 + d * 22); g.lineTo(x * 64 + 64, y * 30 - d * 22); g.stroke(); } },
    (g, a, b) => { [[b, 330, 92], [hexOf(b, 1.35), 390, 74], ['#fff3c4', 452, 50]].forEach(([c, y0, h], q) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 512; x += 64) { const t = h * (1.1 + rnd() * 1.7); g.bezierCurveTo(x + 6, y0 - 10, x + 30 - rnd() * 34, y0 - t * 0.6, x + 34, y0 - t); g.bezierCurveTo(x + 22, y0 - t * 0.3, x + 58, y0 - 14, x + 64, y0 + 14); } g.lineTo(512, 512); g.fill(); }); },
    (g, a, b) => { for (let y = 0; y < 512; y += 8) for (let x = 0; x < 512; x += 8) { const row = Math.floor(y / 8), c = x / 8, z = row % 32; let on = z < 2 ? c % 2 === row % 2 : z === 5 || z === 27 ? c % 4 < 2 : false; const dx = Math.abs(c % 16 - 8), dy = Math.abs(z - 16); if (dy < 9 && (dx === 0 || dy === 0 && dx < 8 || dx === dy && dx < 7 || dx + dy === 7 && Math.abs(dx - dy) < 4)) on = true; if (on) { g.fillStyle = z < 2 ? b : '#ffffff'; g.fillRect(x, y, 7, 7); } } },
    (g, a, b) => { for (let i = 0; i < 16; i++) { const x = rnd() * 512, y = rnd() * 512, r = 70 + rnd() * 120, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, i % 2 ? b : hexOf(a, 1.7)); q.addColorStop(1, 'transparent'); g.globalAlpha = 0.5; g.fillStyle = q; g.fillRect(0, 0, 512, 512); } g.globalAlpha = 1; g.fillStyle = '#fff'; for (let i = 0; i < 210; i++) { g.beginPath(); g.arc(rnd() * 512, rnd() * 512, rnd() ** 4 * 5 + 0.7, 0, 7); g.fill(); } },
    (g, a, b) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const v = (x + y) % 4 < 2, q = g.createLinearGradient(x * 16, y * 16, x * 16 + (v ? 16 : 0), y * 16 + (v ? 0 : 16)); q.addColorStop(0, hexOf(a, 0.65)); q.addColorStop(0.5, hexOf(a, 1.35)); q.addColorStop(1, hexOf(a, 0.65)); g.fillStyle = q; g.fillRect(x * 16, y * 16, 16, 16); } g.fillStyle = b; g.beginPath(); [[0, 400], [512, 250], [512, 300], [0, 450]].forEach(p => g.lineTo(...p)); g.fill(); },
    (g, a, b) => { g.strokeStyle = b; for (let i = 0; i < 9; i++) { let x = rnd() * 512, y = -10; g.lineWidth = 3 + rnd() * 7; g.beginPath(); g.moveTo(x, y); while (y < 520) { x += rnd() * 84 - 42; y += 16 + rnd() * 34; g.lineTo(x, y); if (rnd() < 0.3) { g.lineTo(x + rnd() * 90 - 45, y + 20 + rnd() * 26); g.moveTo(x, y); } } g.stroke(); } }
  ];
  function fabric(cfg, slick, plain) {
    const color = cfg.bag, second = cfg.bag2 || '#ffffff', pat = plain ? 0 : cfg.pattern || 0;
    return tex(cv(512, 512, g => {
      g.fillStyle = hexOf(color, 1.05); g.fillRect(0, 0, 512, 512); seed = 77; g.lineJoin = 'round'; PATTERNS[pat](g, color, second);
      if (!plain) {
        // paint: dark middle, bright brush strokes of both colors tearing in from the edges
        const q0 = g.createRadialGradient(256, 256, 40, 256, 256, 330); q0.addColorStop(0, 'rgba(8,7,18,.97)'); q0.addColorStop(0.55, 'rgba(8,7,18,.84)'); q0.addColorStop(1, 'rgba(10,9,20,.12)'); g.fillStyle = q0; g.fillRect(0, 0, 512, 512);
        const vivid = (h, k) => { const c = new T.Color(h), o = {}; c.getHSL(o); c.setHSL(o.h, o.s < 0.12 ? o.s : Math.max(0.85, o.s), Math.min(0.78, Math.max(0.5, o.l) * k)); return '#' + c.getHexString(); }, A = vivid(color, 1.05), Bc = vivid(second, 1.1), W = '#ffffff'; g.lineCap = 'round';
        for (let i = 0; i < 230; i++) { const e = rnd() * 6.283, d = 170 + rnd() * 150, x = 256 + Math.cos(e) * d, y = 256 + Math.sin(e) * d, t = -0.75 + (rnd() - 0.5) * 0.5, l = 14 + rnd() * 74; g.globalAlpha = 0.28 + rnd() * 0.55; g.strokeStyle = i % 9 === 0 ? W : x + y + (rnd() - 0.5) * 240 < 512 ? A : Bc; g.lineWidth = 1.5 + rnd() * rnd() * 24; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(t) * l * 0.5 + 6, y + Math.sin(t) * l * 0.5, x + Math.cos(t) * l, y + Math.sin(t) * l); g.stroke(); }
        for (let i = 0; i < 150; i++) { const e = rnd() * 6.283, d = 130 + rnd() * 170; g.globalAlpha = 0.5 + rnd() * 0.5; g.fillStyle = i % 5 === 0 ? W : i % 2 ? A : Bc; g.beginPath(); g.arc(256 + Math.cos(e) * d, 256 + Math.sin(e) * d, 0.8 + rnd() * rnd() * 7, 0, 7); g.fill(); } g.globalAlpha = 1;
        // house monogram: an N and a V cut from one folded band
        const N1 = [[96, 372], [96, 128], [158, 128], [246, 262], [246, 128], [306, 128], [306, 372], [250, 372], [156, 232], [156, 372]], V1 = [[262, 214], [326, 214], [362, 318], [400, 152], [462, 152], [396, 404], [328, 404]];
        const band = (pts, c1, c2) => { const G = g.createLinearGradient(90, 130, 420, 400); G.addColorStop(0, c1); G.addColorStop(1, c2); g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.closePath(); g.lineJoin = 'miter'; g.strokeStyle = 'rgba(8,7,18,.95)'; g.lineWidth = 26; g.stroke(); g.fillStyle = 'rgba(10,9,22,.92)'; g.fill(); g.save(); g.clip(); g.globalAlpha = 0.94; g.fillStyle = G; g.fillRect(0, 0, 512, 512); g.globalAlpha = 0.5; for (let i = 0; i < 40; i++) { g.strokeStyle = i % 3 ? 'rgba(8,7,18,.8)' : W; g.lineWidth = 1 + rnd() * 7; const x = rnd() * 512, y = rnd() * 512, l = 20 + rnd() * 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - l * 0.75); g.stroke(); } g.restore(); g.strokeStyle = W; g.lineWidth = 5; g.stroke(); };
        g.save(); g.translate(256, 262); g.rotate(-0.07); g.translate(-272, -262); band(N1, A, Bc); band(V1, Bc, A); g.fillStyle = '#0b0a18'; g.font = 27 + F; g.textAlign = 'center'; g.save(); g.translate(126, 254); g.rotate(-Math.PI / 2); g.fillText((cfg.name || 'NO VISUAL').toUpperCase().slice(0, 12), 0, 9, 190); g.restore(); g.restore();
        g.save(); g.translate(400, 60); g.scale(0.38, 0.38); emblem(g, cfg.emblem || 0, W); g.restore(); g.fillStyle = W; g.font = 25 + F; g.textAlign = 'left'; g.fillText('NO VISUAL', 84, 456);
      }
      if (!slick) {                                           // stick side: one solid color of woven cloth with a small tag
        g.fillStyle = hexOf(color, 0.92); g.fillRect(0, 0, 512, 512); const n = 5; for (let y = 0; y < 512; y += n) for (let x = 0; x < 512; x += n) { const k = ((x / n | 0) + (y / n | 0)) % 2; g.fillStyle = k ? `rgba(255,255,255,${0.05 + rnd() * 0.13})` : `rgba(0,0,0,${0.1 + rnd() * 0.17})`; g.fillRect(x, y, n - 1, n - 1); }
        for (let i = 0; i < 260; i++) { g.strokeStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.1)'; g.lineWidth = 1 + rnd() * 2; const x = rnd() * 512, y = rnd() * 512; g.beginPath(); g.moveTo(x, y); if (i % 4 < 2) g.lineTo(x + 40 + rnd() * 90, y); else g.lineTo(x, y + 40 + rnd() * 90); g.stroke(); }
        if (!plain) { g.fillStyle = 'rgba(12,11,24,.85)'; g.fillRect(382, 418, 74, 38); g.fillStyle = '#fff'; g.font = 32 + F; g.textAlign = 'center'; g.fillText('NV', 419, 449); }
      }
      else { const s = g.createLinearGradient(60, 0, 420, 512); s.addColorStop(0.1, 'rgba(255,255,255,0)'); s.addColorStop(0.3, 'rgba(255,255,255,.2)'); s.addColorStop(0.36, 'rgba(255,255,255,.05)'); s.addColorStop(0.5, 'rgba(255,255,255,0)'); g.fillStyle = s; g.fillRect(0, 0, 512, 512); }                                                             // slick side sheen
    }));
  }
  const skins = {}, bagMat = o => { const m = std(o); m.defines.TOON_BAG = 1; return m; };
  const LOOK = { push: ['#ff7a1c', 0.5, 0], knockout: ['#e0202e', 0.5, 0], grease: ['#e6b422', 0.12, 0.1], glue: ['#5dbb46', 0.25, 0], magnet: ['#d02f45', 0.35, 0.5], boom: ['#2a2230', 0.6, 0.1] };
  const pics = {}, photo = (n, slick, col, alt) => {           // a bag from the shop: picture on the sticky side, which faces up on a slide, and solid color on the slick side
    const c = cv(512, 512, g => { g.fillStyle = col; g.fillRect(0, 0, 512, 512); }), t = tex(c), im = pics[n] || (pics[n] = new Image()), g = c.getContext('2d');
    const draw = () => { g.drawImage(im, slick ? 512 : 0, 0, 512, 512, 0, 0, 512, 512); if (alt) { g.globalCompositeOperation = 'color'; g.fillStyle = alt; g.fillRect(0, 0, 512, 512); g.globalCompositeOperation = 'source-over'; if (slick) { g.globalAlpha = 0.55; g.fillRect(0, 0, 512, 512); g.globalAlpha = 1; } g.strokeStyle = alt === '#e9e6df' ? '#1b2a55' : '#ffffff'; g.lineWidth = 30; g.strokeRect(12, 12, 488, 488); } t.needsUpdate = true; };
    if (im.complete && im.naturalWidth) draw(); else { im.addEventListener('load', draw, { once: true }); if (!im.src) im.src = 'people/bag_' + n + '.webp'; } return t;
  };
  function skin(cfg, power) {
    const L = LOOK[power], key = L ? power : [cfg.bag, cfg.bag2, cfg.pattern || 0, cfg.emblem || 0, cfg.gb || 0, cfg.alt || ''].join(), foil = !cfg.gb && cfg.pattern === 1;
    if (!skins[key]) skins[key] = [false, true].map(s => bagMat({ map: !L && cfg.gb ? photo(cfg.gb, s, cfg.bag, cfg.alt) : fabric(L ? { bag: L[0] } : cfg, s, !!L), roughness: L ? L[1] : s ? (foil ? 0.2 : 0.42) : 0.95, metalness: L ? L[2] : s && foil ? 0.25 : 0 }));
    return skins[key];
  }
  function bagMesh(cfg, stickDown = true, power = null) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(V * 6), 3));
    const uv = new Float32Array(V * 4); for (let a = 0; a < M; a++) for (let b = 0; b < M; b++) { const i = (a * M + b) * 2; const [x, y] = UVS[a * M + b]; uv[i] = x; uv[i + 1] = y; uv[V * 2 + i] = 1 - x; uv[V * 2 + i + 1] = y; }
    g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex([...IDX, ...SIDE, ...IDX2]); g.addGroup(0, IDX.length + SIDE.length, 0); g.addGroup(IDX.length + SIDE.length, IDX2.length, 1);
    const [st, sl] = skin(cfg, power), m = new T.Mesh(g, stickDown ? [sl, st] : [st, sl]); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; Toon.outline(m, '#120f24', 0.55); return m;
  }
  const mid = new Float64Array(V * 3);
  function drape(m, p, load = 0) {                           // load: how much of the fill has slid to the back
    let lu = 0, lv = 0; if (load) { const q = (N - 1) * 3, r = (N - 1) * N * 3, d = (k) => (0.35 * -(p[k + 1] - p[1]) + 0.94 * (p[k + 2] - p[2])) / 0.152; lu = d(q) * load; lv = d(r) * load; }
    for (let q = 0; q < V; q++) { const w = WTS[q]; let x = 0, y = 0, z = 0; for (let k = 0; k < w.length; k += 2) { const i = w[k], f = w[k + 1]; x += p[i] * f; y += p[i + 1] * f; z += p[i + 2] * f; } mid[q * 3] = x; mid[q * 3 + 1] = y; mid[q * 3 + 2] = z; }
    const o = m.geometry.attributes.position.array;
    for (let a = 0; a < M; a++) for (let b = 0; b < M; b++) {
      const i = (a * M + b) * 3, a0 = (Math.max(0, a - 1) * M + b) * 3, a1 = (Math.min(M - 1, a + 1) * M + b) * 3, b0 = (a * M + Math.max(0, b - 1)) * 3, b1 = (a * M + Math.min(M - 1, b + 1)) * 3;
      const ax = mid[a1] - mid[a0], ay = mid[a1 + 1] - mid[a0 + 1], az = mid[a1 + 2] - mid[a0 + 2], bx = mid[b1] - mid[b0], by = mid[b1 + 1] - mid[b0 + 1], bz = mid[b1 + 2] - mid[b0 + 2];
      let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const l = Math.hypot(x, y, z) || 1, h = PUFF[a * M + b] * (load ? Math.max(0.3, 1 + (b / (M - 1) * 2 - 1) * lu + (a / (M - 1) * 2 - 1) * lv) : 1) / l; const up = y / l, hu = h * (0.0192 + 0.0046 * up), hd = h * (0.0192 - 0.0046 * up), X = x, Y = y, Zz = z; x *= hu; y *= hu; z *= hu;   /* about an inch and a half thick; the underside sits flat on whatever holds it up */
      o[i] = mid[i] + x; o[i + 1] = mid[i + 1] + y; o[i + 2] = mid[i + 2] + z; const k = V * 3 + i; o[k] = mid[i] - X * hd; o[k + 1] = mid[i + 1] - Y * hd; o[k + 2] = mid[i + 2] - Zz * hd;
    }
    m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals();
  }
  const FLAT = new Float64Array(Phys.NP * 3); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const k = (i * N + j) * 3, a = (j - 2.5) / 2.5, b = (i - 2.5) / 2.5; FLAT[k] = a * 0.074; FLAT[k + 2] = b * 0.074; FLAT[k + 1] = -0.012 * (a * a + b * b) * 0.6; }
  let blot; function ground(m, b) {                           // soft dark patch where a bag rests on the wood
    let s = m.userData.sh; if (!s) { if (!blot) blot = tex(cv(128, 128, g => { for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(30,16,8,.075)'; const p = 6 + i * 2.3; g.beginPath(); g.roundRect ? g.roundRect(p, p, 128 - 2 * p, 128 - 2 * p, 30) : g.rect(p, p, 128 - 2 * p, 128 - 2 * p); g.fill(); } })); s = m.userData.sh = new T.Mesh(new T.PlaneGeometry(0.215, 0.215), new T.MeshBasicMaterial({ map: blot, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); s.rotation.order = 'YXZ'; m.add(s); }
    const [x, t, h] = Phys.toBoard(...b.c); s.visible = b.landed && !b.ground && !b.inHole && h > 0 && h < 0.16 && Math.abs(x) < B.W / 2 - 0.02 && t > 0.05 && t < B.L - 0.02 && Math.hypot(x, t - B.holeS) > 0.15; if (!s.visible) return;
    const p = b.p; s.position.set(...Phys.toWorld(x + 0.008, t - 0.01, 0.0025)); s.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(1, 0, 0), new T.Vector3(0, B.sin, -B.cos), new T.Vector3(0, B.cos, B.sin))); s.rotateZ(-Math.atan2(p[17] - p[2], p[15] - p[0])); s.material.opacity = 1 - h / 0.2;
  }
  /* hand to air: the bag leaves exactly where the fingers had it, then eases onto its flight path */
  const hv = new T.Vector3(), hq = new T.Quaternion(), hq2 = new T.Quaternion(), hs = new T.Vector3(), hm = new T.Matrix4(), hx = new T.Vector3(), hy = new T.Vector3(), hz = new T.Vector3(), ID = new T.Quaternion(), tmpP = new Float64Array(Phys.NP * 3);
  function handoff(held, b) {
    held.updateWorldMatrix(true, false); held.matrixWorld.decompose(hv, hq, hs); const p = b.p, n = (N - 1) * 3, r = (N - 1) * N * 3; hx.set(p[n] - p[0], p[n + 1] - p[1], p[n + 2] - p[2]).normalize(); hz.set(p[r] - p[0], p[r + 1] - p[1], p[r + 2] - p[2]).normalize(); hy.crossVectors(hz, hx).normalize(); hz.crossVectors(hx, hy);
    hq2.setFromRotationMatrix(hm.makeBasis(hx, hy, hz)).invert(); return { off: [hv.x - b.c[0], hv.y - b.c[1], hv.z - b.c[2]], q: hq.clone().multiply(hq2) };
  }
  function carried(p, h, w) {                                // w: 1 in the fingers, 0 fully in flight
    let x = 0, y = 0, z = 0; const n = Phys.NP; for (let i = 0; i < n; i++) { x += p[i * 3]; y += p[i * 3 + 1]; z += p[i * 3 + 2]; } x /= n; y /= n; z /= n; hq.copy(ID).slerp(h.q, w);
    for (let i = 0; i < n; i++) { hv.set(p[i * 3] - x, p[i * 3 + 1] - y, p[i * 3 + 2] - z).applyQuaternion(hq); tmpP[i * 3] = hv.x + x + h.off[0] * w; tmpP[i * 3 + 1] = hv.y + y + h.off[1] * w; tmpP[i * 3 + 2] = hv.z + z + h.off[2] * w; } return tmpP;
  }
  function loadHeld(m, load) {                               // fill settled toward the wrist, ready to roll
    drape(m, FLAT); if (!load) return; const o = m.geometry.attributes.position; for (let i = 0; i < o.count; i++) { const x = o.getX(i) / 0.074; o.setY(i, o.getY(i) * Math.max(0.35, 1 + load * x)); } o.needsUpdate = true; m.geometry.computeVertexNormals();
  }
  const heldBag = cfg => { const m = bagMesh(cfg, !cfg.gb); drape(m, FLAT); return m; };

  /* ---------- crowd: drawn fans on cards, six across and four down in people/crowd.webp ---------- */
  const FANS = 24;
  function crowdMesh(seats, map) {                            // seats: x, y, z
    const g = new T.InstancedBufferGeometry(), h = 1.5, w = h * 256 / 288; g.setAttribute('position', new T.BufferAttribute(new Float32Array([-w / 2, 0, 0, w / 2, 0, 0, w / 2, h, 0, -w / 2, h, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
    const recent = [], look = seats.flatMap(() => { let k, c = 0; do k = Math.random() * FANS | 0; while (recent.some(q => q % 12 === k % 12) && c++ < 60); recent.push(k); if (recent.length > 8) recent.shift(); return [k, Math.random() * 6.28, 0.94 + Math.random() * 0.1, 0.94 + Math.random() * 0.12]; });
    g.setAttribute('seat', new T.InstancedBufferAttribute(new Float32Array(seats.flatMap(q => q.slice(0, 3))), 3)); g.setAttribute('look', new T.InstancedBufferAttribute(new Float32Array(look), 4)); g.instanceCount = seats.length;
    const m = new T.ShaderMaterial({ uniforms: { map: { value: map }, time: { value: 0 }, cheer: { value: 0 }, light: { value: 0.5 }, tint: { value: new T.Color('#fff') }, haze: { value: new T.Color('#8fcbff') } }, side: T.DoubleSide, alphaToCoverage: true,
      vertexShader: `attribute vec3 seat; attribute vec4 look; uniform float time, cheer; varying vec2 vUv; varying float vL, vD, vH;
        void main(){ float on = step(0.12 + 0.6 * fract(look.y * 7.3), cheer * 1.15 + 0.001); float mood = step(0.72, fract(look.y * 3.7 + floor(time * 0.25 + look.y) * 0.37)); float go = max(on, mood * 0.4);
          float t = time * (7.0 + fract(look.y * 2.9) * 2.0) + look.y * 3.0, b = abs(sin(t)), sq = 1.0 + go * (b - 0.5) * 0.09 + sin(time * 1.6 + look.y * 5.0) * 0.008; vec3 c = (modelMatrix * vec4(seat, 1.0)).xyz; c.y += go * b * 0.17;
          vec3 d = cameraPosition - c; d.y = 0.0; d = normalize(d); vec3 r = vec3(d.z, 0.0, -d.x); float a = (sin(time * 0.9 + look.y * 5.0) * 0.02 + go * sin(t) * 0.07); vec2 p = vec2(position.x * (2.0 - sq), position.y * sq); p = vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a));
          float k = floor(look.x + 0.5); vUv = vec2((mod(k, 6.0) + 0.004 + uv.x * 0.992) / 6.0, 1.0 - (floor(k / 6.0) + 1.0 - (0.004 + uv.y * 0.992)) / 4.0); vec3 w = c + (r * p.x + vec3(0.0, p.y, 0.0)) * look.z; vL = look.w; vH = position.y; vec4 mv = viewMatrix * vec4(w, 1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D map; uniform float light; uniform vec3 tint, haze; varying vec2 vUv; varying float vL, vD, vH;
        void main(){ vec4 c = texture2D(map, vUv); float a = clamp((c.a - 0.5) / max(fwidth(c.a), 0.0001) + 0.5, 0.0, 1.0); if (a < 0.05) discard; vec3 k = c.rgb / max(c.a, 0.05); k *= light * vL * mix(vec3(1.0), tint, 0.2) * mix(0.82, 1.0, smoothstep(0.0, 0.5, vH)); k = mix(k, haze, clamp((vD - 7.0) / 40.0, 0.0, 0.4)); gl_FragColor = vec4(k, a); }` });
    const o = new T.Mesh(g, m); o.frustumCulled = false; return o;
  }
  function studio(R) {                                       // soft arena lights, used for reflections and fill
    const sc = new T.Scene(), box = (c, k, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); sc.add(m); };
    box('#1c2740', 0.35, 0, 0, 0, 20, 12, 20); for (const x of [-4, 0, 4]) for (const z of [-5, 0, 5]) box('#ffffff', 9, x, 5.6, z, 1.6, 0.1, 2.4); box('#bcd4ff', 2.2, 9.6, 1, 0, 0.1, 3, 12); box('#fff0de', 2.2, -9.6, 1, 0, 0.1, 3, 12); box('#30405f', 0.5, 0, -5.8, 0, 19, 0.1, 19);
    const p = new T.PMREMGenerator(R), t = p.fromScene(sc, 0.03).texture; p.dispose(); return t;
  }

  /* ---------- world ---------- */
  function build(R) {
    const sc = new T.Scene(), S = { sc }; sc.background = new T.Color('#060a14'); S.env = sc.environment = studio(R); sc.fog = new T.Fog('#8fcbff', 9, 60);
    const A = S.arena = new T.Group(); A.position.z = MID; sc.add(A);       // spins half a turn when play moves to the other end
    S.hemi = new T.HemisphereLight('#f3f5ff', '#4a4048', 1.1); sc.add(S.hemi); S.key = new T.DirectionalLight('#fff6ea', 2.5); S.key.position.set(2.2, 9, MID + 1.8); S.key.target.position.set(0, 0, MID); S.key.castShadow = true; S.key.shadow.mapSize.set(1024, 1024);
    const c = S.key.shadow.camera; c.left = -3.4; c.right = 3.4; c.top = 7.4; c.bottom = -7.4; c.near = 2; c.far = 14; S.key.shadow.bias = -0.0005; S.key.shadow.normalBias = 0.012; sc.add(S.key, S.key.target);
    S.front = new T.DirectionalLight('#dfe8ff', 0.75); S.front.position.set(-2.5, 3.2, -9); sc.add(S.front); S.back = new T.DirectionalLight('#ffe9dc', 0.7); S.back.position.set(3, 4.5, 7); sc.add(S.back);
    // floor and court
    const fl = add(A, new T.PlaneGeometry(60, 60), S.rFloor = std({ color: '#0e1526' }), 0, -0.012, 0, false); fl.rotation.x = -Math.PI / 2;
    S.court = add(A, new T.PlaneGeometry(7.2, 14.4), std({ roughness: 0.82 }), 0, 0, 0, false); S.court.rotation.x = -Math.PI / 2;
    // boards
    S.artMat = []; const blank = new T.Texture(); const grab = b => { S.artMat.push(b.children[0].material[0]); return b; };
    S.board = grab(makeBoard(blank, B.holeR)); S.bigBoard = grab(makeBoard(blank, B.holeR * 1.6)); S.bigBoard.visible = false; sc.add(S.board, S.bigBoard);
    const nb = S.near = new T.Group(); nb.rotation.y = Math.PI; const n = grab(makeBoard(blank, B.holeR)); n.position.z = 0; nb.add(n); sc.add(nb);
    // barriers round the court
    S.led = std({ roughness: 0.7 }); S.led2 = std({ roughness: 0.7 }); const box = S.rBox = std({ color: '#0a1020' });
    for (const s of [-1, 1]) { const w = add(A, new T.PlaneGeometry(17.4, 0.95), S.led, s * 3.72, 0.475, 0, false); w.rotation.y = -s * Math.PI / 2; add(A, new T.BoxGeometry(0.1, 0.97, 17.4), box, s * 3.79, 0.48, 0, false); const e = add(A, new T.PlaneGeometry(7.4, 0.95), S.led2, 0, 0.475, s * 8.2, false); e.rotation.y = s > 0 ? Math.PI : 0; add(A, new T.BoxGeometry(7.6, 0.97, 0.1), box, 0, 0.48, s * 8.27, false); }
    // stands: seven rows each side, plus a covered lounge at each end
    const step = S.rStep = std({ color: '#141c30' }), lip = std({ color: '#ffffff' }), seats = []; seed = 31;
    for (const s of [-1, 1]) for (let r = 0; r < 7; r++) { const x = 4.55 + r * 0.85, y = 0.28 + r * 0.42; add(A, new T.BoxGeometry(0.85, y, 19), step, s * x, y / 2, 0, false); add(A, new T.BoxGeometry(0.04, 0.05, 19), lip, s * (x - 0.42), y, 0, false); for (let z = -9.1; z <= 9.1; z += 0.86) if (rnd() > 0.05 && Math.abs(Math.abs(z) - 4.6) > 0.35) seats.push([s * (x + 0.12 + rnd() * 0.1), y, z + (rnd() - 0.5) * 0.2, -s, 0, 1]); }
    S.rBack = std({ color: '#0d0e11', side: T.BackSide }); S.sign = std({ roughness: 0.8 }); S.sign2 = std({ roughness: 0.8 }); S.wall1 = std({ transparent: true, roughness: 0.9, visible: false }); S.wall2 = std({ transparent: true, roughness: 0.9, visible: false }); const tarp = S.tarp = std({ color: '#fff', side: T.DoubleSide, roughness: 1 }), pole = std({ color: '#ffffff' });
    for (const s of [-1, 1]) for (const c of [-1, 1]) {
      const g = new T.Group(); g.position.set(c * 2.35, 0, s * 10.9); if (s > 0) g.rotation.y = Math.PI; A.add(g);   // tent faces the court
      const roof = add(g, new T.ConeGeometry(3.18, 0.95, 4, 1, true), tarp, 0, 3.62, 0, false); roof.rotation.y = Math.PI / 4; add(g, new T.PlaneGeometry(4.5, 0.7), c * -s > 0 ? S.sign2 : S.sign, 0, 2.82, 2.26, false); { const lg = add(g, new T.PlaneGeometry(2.6, 1.68), c * -s > 0 ? S.wall2 : S.wall1, 0, 1.86, -2.17, false); lg.castShadow = false; } add(g, new T.BoxGeometry(4.5, 0.72, 4.45), S.rBack, 0, 2.82, 0, false);
      for (const x of [-2.2, 2.2]) for (const z of [-2.2, 2.2]) add(g, new T.CylinderGeometry(0.035, 0.035, 2.6, 8), pole, x, 1.3, z, false);
      add(g, new T.BoxGeometry(3.6, 0.95, 0.4), box, 0, 0.48, 0.9, false); add(g, new T.PlaneGeometry(4.5, 2.6), box, 0, 1.3, -2.2, false);
    }
    for (const s of [-1, 1]) for (let x = -4; x <= 4; x += 0.86) if (rnd() > 0.1) seats.push([x + (rnd() - 0.5) * 0.2, 0.5, s * (9.1 + rnd() * 0.5), 0, -s, 0]);
    S.crowd = crowdMesh(seats, Character.picture('crowd.webp', t => { t.premultiplyAlpha = true; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; })); A.add(S.crowd);
    // walls, screens, rig
    const wall = S.rWall = new T.MeshBasicMaterial({ side: T.BackSide, fog: false }); add(A, new T.BoxGeometry(27, 13, 34), wall, 0, 6.4, 0, false);
    S.scr = cv(1024, 512, () => {}); S.scrTex = tex(S.scr); const sm = new T.MeshBasicMaterial({ map: S.scrTex, toneMapped: false, fog: false });
    for (const s of [-1, 1]) { const p = add(A, new T.PlaneGeometry(6.4, 3.2), sm, 0, 6.3, s * 14.6, false); p.rotation.y = s > 0 ? Math.PI : 0; add(A, new T.BoxGeometry(6.7, 3.5, 0.3), box, 0, 6.3, s * 14.8, false); }
    S.banner = std({ side: T.DoubleSide, roughness: 1 }); for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) { const b = add(A, new T.PlaneGeometry(1.5, 2.9), S.banner, s * 12.9, 6.6, i * 4.4, false); b.rotation.y = -s * Math.PI / 2; }
    const tr = std({ color: '#f2f6ff' }), bars = [], bar = (...v) => bars.push(v);
    for (const x of [-3.4, 3.4]) { for (const [dx, dy] of [[-0.15, 0], [0.15, 0], [0, 0.26]]) bar(x + dx, 6.4 + dy, -9, x + dx, 6.4 + dy, 9); } for (const z of [-8, -2.7, 2.7, 8]) for (const dy of [0, 0.26]) bar(-3.4, 6.4 + dy, z, 3.4, 6.4 + dy, z);
    // truss towers at the corners
    for (const x of [-4.05, 4.05]) for (const z of [-8.75, 8.75]) { const k = 0.17; for (const [dx, dz] of [[-k, -k], [k, -k], [k, k], [-k, k]]) bar(x + dx, 0, z + dz, x + dx, 6.4, z + dz, 0.026); for (let y = 0; y < 6.2; y += 0.42) { const f = (y / 0.42 | 0) % 2 ? 1 : -1; bar(x - k * f, y, z - k, x + k * f, y + 0.42, z - k, 0.012); bar(x - k * f, y, z + k, x + k * f, y + 0.42, z + k, 0.012); bar(x - k, y, z - k * f, x - k, y + 0.42, z + k * f, 0.012); bar(x + k, y, z - k * f, x + k, y + 0.42, z + k * f, 0.012); } add(A, new T.BoxGeometry(0.6, 0.06, 0.6), pole, x, 0.03, z, false); }
    const bi = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 6), tr, bars.length), bq = new T.Quaternion(), up = new T.Vector3(0, 1, 0); bars.forEach(([x1, y1, z1, x2, y2, z2, r = 0.035], i) => { const a = new T.Vector3(x1, y1, z1), d = new T.Vector3(x2, y2, z2).sub(a), l = d.length(); bi.setMatrixAt(i, new T.Matrix4().compose(a.addScaledVector(d, 0.5), bq.setFromUnitVectors(up, d.normalize()), new T.Vector3(r, l, r))); }); A.add(bi);
    S.beam = new T.MeshBasicMaterial({ transparent: true, opacity: 0.045, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }); S.lamp = new T.MeshBasicMaterial({ color: '#fff', toneMapped: false, fog: false }); S.cones = [];
    for (const x of [-3.4, 3.4]) for (let i = 0; i < 6; i++) { const z = -7.5 + i * 3, l = add(A, new T.CylinderGeometry(0.13, 0.17, 0.26, 14), box, x, 6.2, z, false), e = add(A, new T.CircleGeometry(0.13, 16), S.lamp, x, 6.06, z, false); e.rotation.x = Math.PI / 2; const h = 6, k = new T.Mesh(new T.CylinderGeometry(0.13, 1.1, h, 20, 1, true).translate(0, -h / 2, 0), S.beam); k.position.set(x, 6.1, z); k.rotation.z = -Math.sign(x) * 0.42; k.renderOrder = 5; A.add(k); S.cones.push(k); l.rotation.z = k.rotation.z; }
    // aim markers live in board space
    const mk = (r1, r2, col, op) => { const m = new T.Mesh(new T.RingGeometry(r1, r2, 40), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthTest: false, side: T.DoubleSide, toneMapped: false, fog: false })); m.quaternion.copy(S.board.quaternion); m.renderOrder = 9; sc.add(m); return m; };
    S.aim = mk(0.105, 0.128, '#1d7bff', 0.95); S.aimIn = mk(0, 0.015, '#7fd0ff', 1); S.aimOut = mk(0.128, 0.137, '#0b5fb0', 0.7); S.stopO = mk(0.04, 0.074, '#071a3a', 1); S.stopO.renderOrder = 12; S.stop = mk(0.048, 0.066, '#3dff7c', 1); S.stop.renderOrder = 13; S.ko = mk(Phys.BLAST - 0.016, Phys.BLAST, '#ff3b30', 1); S.koIn = mk(0, Phys.BLAST - 0.016, '#ff3b30', 0.24); { const z = Phys.B, h = z.L - z.holeS; S.clr = new T.Mesh(new T.PlaneGeometry(z.W, h), S.koIn.material); S.clr.quaternion.copy(S.board.quaternion); S.clr.position.set(...Phys.toWorld(0, z.holeS + h / 2, 0.004)); S.clr.renderOrder = 9; sc.add(S.clr); S.clr.visible = false; } S.ko.visible = S.koIn.visible = false;
    const dots = n => { const p = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: '#fff', size: 0.05, transparent: true, opacity: 0.9, toneMapped: false })); p.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); p.frustumCulled = false; sc.add(p); return p; };
    S.arc = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#d8f0ff', transparent: true, opacity: 0.92, toneMapped: false, fog: false })); S.arc.frustumCulled = false; sc.add(S.arc);
    S.setArc = pts => { S.arc.geometry.dispose(); S.arc.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 48, 0.0115, 6); }; S.path = dots(9); S.path.material.size = 0.028; S.path.material.color.set('#ffd23f'); S.path.material.depthTest = false; S.path.renderOrder = 8;
    effects(S);
    const P = 260, pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(new Float32Array(P * 3).fill(-9), 3)); pg.setAttribute('color', new T.BufferAttribute(new Float32Array(P * 3), 3));
    S.fx = new T.Points(pg, new T.PointsMaterial({ size: 0.04, vertexColors: true })); S.fx.frustumCulled = false; sc.add(S.fx); S.ps = Array.from({ length: P }, () => ({ life: 0, v: [0, 0, 0] })); S.pi = 0; S.cheer = 0; return S;
  }
  function setLook(S, key) {
    const L = S.L = LOOKS[key] || LOOKS.finals, rep = (m, t) => { if (m.map) m.map.dispose(); m.map = t; m.needsUpdate = true; }; const pic = (n, x = 0, y = 0, w = 1, h = 1, rx = 1) => Character.picture(n, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = rx === 1 ? T.ClampToEdgeWrapping : T.RepeatWrapping; t.repeat.set(w * rx, h); t.offset.set(x, y); }), own = L === LOOKS.finals && pic('court.webp'); rep(S.court.material, own || tex(courtArt(L))); const art = tex(boardArt(L)); S.artMat.forEach(m => { m.map = art; m.needsUpdate = true; }); if (own) { rep(S.led, pic('sign_side.webp', 0, 0, 1, 1, 2)); rep(S.led2, pic('sign_end.webp')); rep(S.sign, pic('sign_tent.webp', 0, 0.5, 1, 0.5)); rep(S.sign2, pic('sign_tent.webp', 0, 0, 1, 0.5)); rep(S.wall1, pic('sign_wall.webp', 0, 0, 0.5, 1)); rep(S.wall2, pic('sign_wall.webp', 0.5, 0, 0.5, 1)); }
    else { const wa = wallArt(L); rep(S.led, tex(wa, [1.18, 1])); rep(S.led2, tex(wa, [0.5, 1])); rep(S.sign, tex(signArt(L))); rep(S.sign2, tex(signArt(L))); } S.wall1.visible = S.wall2.visible = !!own;
    { const [fl, st, bx, sky, glow] = L.room; S.rFloor.color.set(fl); S.rStep.color.set(st); S.rBox.color.set(bx); S.rBack.color.set(bx); S.sc.fog.color.set(sky); S.sc.background.set(sky); S.crowd.material.uniforms.haze.value.set(sky);
      rep(S.rWall, tex(cv(1024, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, bx); q.addColorStop(0.5, sky); q.addColorStop(1, glow); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; g.beginPath(); g.moveTo(w / 2, h * 0.72); g.lineTo(w / 2 + Math.cos(a) * 900, h * 0.72 + Math.sin(a) * 900); g.lineTo(w / 2 + Math.cos(a + 0.157) * 900, h * 0.72 + Math.sin(a + 0.157) * 900); g.fill(); } }))); }
    rep(S.banner, tex(cv(128, 256, (g, w, h) => { g.fillStyle = L.main; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 58 + F; g.fillText('NV', w / 2, 118); g.fillRect(18, 140, w - 36, 6); g.font = 17 + F; g.fillText('CORNHOLE', w / 2, 172); })));
    S.beam.color.set(L.beam); S.tarp.color.set('#ffffff'); S.key.intensity = L.key; S.hemi.intensity = L.hemi; S.crowd.material.uniforms.light.value = L.crowd; S.crowd.material.uniforms.tint.value.set(L.beam); S.back.color.set(L.beam).lerp(new T.Color('#fff'), 0.55); return L;
  }
  function screen(S, a, b, line) {                           // the big screens show the live score
    const key = JSON.stringify([a, b, line, S.L.main]); if (S.scrKey === key) return; S.scrKey = key; const g = S.scr.getContext('2d'), w = 1024, h = 512; g.fillStyle = S.L.dark; g.fillRect(0, 0, w, h); g.fillStyle = S.L.main; g.fillRect(0, 0, w, 92); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 46 + F; g.fillText(line, w / 2, 50);
    [a, b].forEach((p, i) => { if (!p) return; const x = b ? (i ? 768 : 256) : 512; g.fillStyle = p[2]; g.fillRect(x - 220, 400, 440, 14); g.fillStyle = '#fff'; let z = 50; g.font = z + F; while (g.measureText(p[0]).width > 440 && z > 20) { z -= 2; g.font = z + F; } g.fillText(p[0], x, 454); g.font = 210 + F; g.fillText(p[1], x, 252); }); S.scrTex.needsUpdate = true;
  }
  function burst(S, at, n, cols, sp, up = 1) {
    for (let i = 0; i < n; i++) { const k = S.pi = (S.pi + 1) % S.ps.length, a = Math.random() * 6.28, r = Math.random() * sp; S.ps[k] = { life: 0.7 + Math.random() * 0.9, v: [Math.cos(a) * r, up * (0.6 + Math.random()) * sp, Math.sin(a) * r] }; S.fx.geometry.attributes.position.setXYZ(k, ...at); const c = new T.Color(cols[i % cols.length]); S.fx.geometry.attributes.color.setXYZ(k, c.r, c.g, c.b); }
    S.fx.geometry.attributes.color.needsUpdate = true;
  }
  /* ribbon behind the bag, and the flash when a throw is struck perfectly */
  const TN = 20;
  /* the golden aura around someone charging an Ultimate: a hard-edged flame behind them, a thin one in front, and pebbles lifting off the floor */
  const FLAME = `varying vec2 q; uniform float t, pw, fr, seed, zap, rk; uniform vec3 cA, cB, cC; float h(float n) { return fract(sin(n * 91.7) * 43758.5); } float ns(float n) { float i = floor(n), f = fract(n); return mix(h(i), h(i + 1.), f * f * (3. - 2. * f)); }
  void main() { float x = (q.x - .5) * 2., y = q.y, sd = x < 0. ? 0. : .43, base = mix(.66, 0., pow(clamp((y - .12) / .88, 0., 1.), 1.7)) * smoothstep(-.12, .14, y);
    float a = fract(y * 2.7 - abs(x) * 1.9 - t * 2.3 + sd + seed), b = fract(y * 4.6 - abs(x) * 2.6 - t * 3.7 + sd * 2.1), w = base * (.6 + .36 * a * a + .2 * b * b + .06 * sin(t * 23.)) * mix(.45 + .55 * pw, .82 + .3 * pw, rk), d = w - abs(x + (ns(y * 5. - t * 5.) - .5) * .09);
    float in_ = smoothstep(0., .02, d), core = smoothstep(.02, .2, d); vec3 c = mix(cA, cB, smoothstep(.0, mix(.06, .5, rk), d)); c = mix(c, cC, smoothstep(.9, 1., a) * .8);
    float al = in_ * mix(mix(.95, fr > .5 ? .0 : .4, core) * (fr > .5 ? .5 : 1.), .5 + .34 * pw, rk);
    float k = floor((x + 1.) * 17.), n = h(k + floor(seed * 9.)), ln = step(.62, n) * smoothstep(.5, .1, abs(fract((x + 1.) * 17.) - .5) * 1.6) * smoothstep(.42, .0, abs(fract(y * .8 - t * (1.1 + n * 1.6) + n * 9.) - .5)) * smoothstep(1., .7, abs(x)) * smoothstep(1., .75, y) * pw; if (ln * .8 > al) { al = ln * .8; c = cB; }
    float g = floor(t * 11.), on = step(.45, h(g + seed * 7.)) * pw * zap, z = (ns(y * 9. + g * 13.) - .5) * .9 + (ns(y * 27. + g * 5.) - .5) * .3 + (h(g) - .5) * .7, bolt = on * smoothstep(.022, .006, abs(x - z)) * smoothstep(.0, .1, y) * smoothstep(.85, .7, y); if (bolt > .05) { c = mix(c, vec3(.93, 1., 1.), bolt); al = max(al, bolt); }
    if (al < .01) discard; gl_FragColor = vec4(c, al * min(1., pw * 1.6)); }`;
  const FLV = 'varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', v3 = h => { const c = new T.Color(); c.set(h); const n = parseInt(h.slice(1), 16); return new T.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
  /* the same flame in the colors of a rank. q: { c: edge, h: heart }, lv 1 to 4; lightning is for the top tier only */
  function flame(q, lv, seed = Math.random()) { const m = new T.Mesh(new T.PlaneGeometry(2.1, 2.2).translate(0, 1.03, 0), new T.ShaderMaterial({ uniforms: { t: { value: seed * 40 }, pw: { value: 0 }, fr: { value: 0 }, seed: { value: seed }, zap: { value: lv > 3 ? 1 : lv > 2 ? 0.45 : 0 }, rk: { value: 1 }, cA: { value: v3(q.c) }, cB: { value: v3(q.h) }, cC: { value: new T.Vector3(1, 1, 1) } }, vertexShader: FLV, fragmentShader: FLAME, transparent: true, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 1; m.userData.lv = lv; return m; }
  function flames(S, L, C, cam, dt) {
    const g = S.flm || (S.flm = (() => { const q = new T.Group(); S.sc.add(q); return q; })()); L.forEach((q, i) => { let m = g.children[i]; if (!m || m.userData.lv !== q.lv) { const n = flame(C[q.lv], q.lv); if (m) { g.remove(m); m.geometry.dispose(); m.material.dispose(); g.add(n); g.children.splice(g.children.indexOf(n), 1); g.children.splice(i, 0, n); } else g.add(n); m = n; }
      const y = Math.atan2(cam.position.x - q.at.x, cam.position.z - q.at.z); m.visible = true; m.position.set(q.at.x - Math.sin(y) * 0.2, 0, q.at.z - Math.cos(y) * 0.2); m.rotation.y = y; m.scale.set(q.k * 0.74, q.k * 0.84, q.k); const u = m.material.uniforms; u.t.value = (u.t.value + dt) % 600; u.pw.value += (q.pw - u.pw.value) * Math.min(1, dt ? dt * 6 : 1); });
    for (let i = L.length; i < g.children.length; i++) g.children[i].visible = false;
  }
  function auraMake(S) {
    const g = S.aura = new T.Group(), rk = new T.DodecahedronGeometry(0.028, 0), rm = new T.MeshLambertMaterial({ color: '#c9a25a', emissive: '#6a4a10' }); g.visible = false; S.sc.add(g);
    const mk = (fr, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h).translate(0, h / 2 - 0.07, 0), new T.ShaderMaterial({ uniforms: { t: { value: 0 }, pw: { value: 0 }, fr: { value: fr }, seed: { value: fr * 0.37 }, zap: { value: 1 }, rk: { value: 0 }, cA: { value: new T.Vector3(1, 0.72, 0.05) }, cB: { value: new T.Vector3(1, 0.96, 0.45) }, cC: { value: new T.Vector3(1, 1, 0.8) } }, vertexShader: FLV, fragmentShader: FLAME, transparent: true, depthWrite: false, side: T.DoubleSide })); m.renderOrder = fr ? 6 : 1; g.add(m); return m; };
    S.auB = mk(0, 2.5, 2.25); S.auF = mk(1, 2.1, 1.9); S.auR = Array.from({ length: 12 }, (_, i) => { const m = new T.Mesh(rk, rm); m.scale.setScalar(0.5 + (i * 7 % 5) * 0.28); g.add(m); return m; });
  }
  function aura(S, at, pw, cam, dt) {                          // at: where they stand, or nothing to put it out
    const g = S.aura; g.visible = !!at && pw > 0.02; if (!g.visible) return; const y = Math.atan2(cam.position.x - at.x, cam.position.z - at.z), nx = Math.sin(y), nz = Math.cos(y); g.position.set(at.x, 0, at.z);
    [[S.auB, -0.22], [S.auF, 0.2]].forEach(([m, o]) => { m.position.set(nx * o, 0, nz * o); m.rotation.y = y; m.material.uniforms.t.value = (m.material.uniforms.t.value + dt) % 600; m.material.uniforms.pw.value = pw; });
    const t = S.auB.material.uniforms.t.value; S.auR.forEach((m, i) => { const k = (t * (0.55 + i % 4 * 0.12) + i * 0.137) % 1, a = i * 2.4; m.visible = pw > 0.7; m.position.set(Math.cos(a) * (0.38 + i % 3 * 0.13), k * 1.15, Math.sin(a) * (0.3 + i % 3 * 0.1)); m.rotation.set(t * 3 + i, t * 2, 0); });
  }
  function effects(S) {
    auraMake(S);
    const g = new T.BufferGeometry(), idx = []; for (let i = 0; i < TN - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute('position', new T.BufferAttribute(new Float32Array(TN * 6), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(TN * 8), 4)); g.setIndex(idx);
    S.trail = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })); S.trail.frustumCulled = false; S.trail.visible = false; S.sc.add(S.trail); S.tp = [];
    const mat = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }), f = S.pow = new T.Group(); f.visible = false; S.sc.add(f); f.userData.t = 9;
    const pil = [[0.05, '#ffffff'], [0.11, '#ffe27a'], [0.2, '#ff9d2e']].map(([r, c]) => { const m = new T.Mesh(new T.CylinderGeometry(r * 0.35, r, 1, 18, 1, true).translate(0, 0.5, 0), mat(c, 0.5)); f.add(m); return m; });
    const ring = [0, 1].map(i => { const m = new T.Mesh(new T.RingGeometry(0.86, 1, 48), mat(i ? '#ffe27a' : '#ffffff', 0.8)); m.rotation.x = -Math.PI / 2; m.position.y = 0.02; f.add(m); return m; });
    const v = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + Math.random() * 0.2, e = 0.25 + Math.random() * 1.0, l = 0.55 + Math.random() * 0.6, d = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)], w = 0.012; v.push(d[0] * 0.2 - d[2] * w, d[1] * 0.2, d[2] * 0.2 + d[0] * w, d[0] * 0.2 + d[2] * w, d[1] * 0.2, d[2] * 0.2 - d[0] * w, d[0] * l, d[1] * l, d[2] * l); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); const rays = new T.Mesh(sg, mat('#ffd34d', 0.95)); f.add(rays); f.userData.run = dt => { const u = f.userData; u.t += dt; const k = u.t / 0.75; f.visible = k < 1; if (k >= 1) return; const out = 1 - (1 - k) ** 3, fade = (1 - k) ** 1.5; pil.forEach((m, i) => { m.scale.set(1 - k * 0.6, u.h * out, 1 - k * 0.6); m.material.opacity = fade * [0.9, 0.55, 0.35][i]; }); ring.forEach((m, i) => { m.scale.setScalar(0.1 + out * (i ? 1.0 : 0.7)); m.material.opacity = fade * 0.8; }); rays.scale.setScalar(0.3 + out * 0.9); rays.material.opacity = fade; };
  }
  function flash(S, x, y, z, h = 1.8) { S.pow.position.set(x, y, z); S.pow.userData.t = 0; S.pow.userData.h = h; }
  const tv = new T.Vector3(), tw = new T.Vector3();
  function trail(S, c, cam, gold) {                            // c: bag center, or nothing to let the ribbon run out
    const q = S.tp; if (c) q.unshift(c.slice()); else q.pop(); if (q.length > TN) q.length = TN; S.trail.visible = q.length > 2; if (!S.trail.visible) { if (!c) q.length = 0; return; }
    const p = S.trail.geometry.attributes.position, k = S.trail.geometry.attributes.color, head = gold ? [1, 0.78, 0.16] : [0.75, 0.93, 1]; for (let i = 0; i < TN; i++) { const a = q[Math.min(i, q.length - 1)], b = q[Math.min(i + 1, q.length - 1)], z = q[Math.max(0, Math.min(i, q.length - 1) - 1)], f = Math.max(0, 1 - i / (q.length - 1)); tv.set(z[0] - b[0], z[1] - b[1], z[2] - b[2]); tw.set(cam.position.x - a[0], cam.position.y - a[1], cam.position.z - a[2]); tv.cross(tw).normalize().multiplyScalar(0.062 * f); p.setXYZ(i * 2, a[0] + tv.x, a[1] + tv.y, a[2] + tv.z); p.setXYZ(i * 2 + 1, a[0] - tv.x, a[1] - tv.y, a[2] - tv.z); for (const j of [0, 1]) k.setXYZW(i * 2 + j, ...head, f * 0.6); } p.needsUpdate = k.needsUpdate = true;
  }
  function tick(S, dt, t, cheer) { S.pow.userData.run(dt);
    const p = S.fx.geometry.attributes.position; let any = false;
    S.ps.forEach((q, i) => { if (q.life <= 0) return; any = true; q.life -= dt; if (q.life <= 0) { p.setY(i, -9); return; } q.v[1] -= 6 * dt; p.setXYZ(i, p.getX(i) + q.v[0] * dt, Math.max(0.01, p.getY(i) + q.v[1] * dt), p.getZ(i) + q.v[2] * dt); }); if (any) p.needsUpdate = true;
    S.cheer += ((cheer ? 1 : 0) - S.cheer) * Math.min(1, dt * (cheer ? 6 : 1.4)); const u = S.crowd.material.uniforms; u.time.value = t; u.cheer.value = S.cheer;
    S.cones.forEach((k, i) => k.rotation.x = Math.sin(t * (0.5 + S.cheer * 2) + i) * (0.12 + S.cheer * 0.25)); S.beam.opacity = 0.012 + S.cheer * 0.035;
  }
  return { build, setLook, screen, LOOKS, bagMesh, heldBag, loadHeld, drape, handoff, carried, ground, flash, aura, flame, flames, trail, burst, tick, cv };
})();

/* Heads for the players and the crowd: a smooth sculpted head, a drawn face that can change expression, and hair built from chunky locks.
   Sizes are in meters, with the origin at the middle of the skull. Faces look toward -z. */
const Chibi = (() => {
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI, S = Math.sin, C = Math.cos;
  const RX = 0.1115, UP = 0.126, DN = 0.165, RZ = 0.118;
  const EX = 0.0565, EY = -0.03, NY = -0.066, MY = -0.1, SPAN = 0.29, TOPY = 0.122;
  const FACES = [[1, 1, 1], [1.04, 0.86, 0.97], [0.96, 1.12, 1.03], [1.03, 0.78, 1.02], [1.06, 0.95, 0.95], [1.08, 0.72, 0.96]];   // width, jaw taper, chin length
  const shapeOf = cfg => { const [w, j, c] = FACES[cfg.faceType || 0]; return { w: w * (cfg.sex ? 0.98 : 1), j: j * (cfg.sex ? 0.17 : 0.1), c }; };
  const bump = (x, y, cx, cy, w, h) => Math.exp(-(((x - cx) / w) ** 2 + ((y - cy) / h) ** 2));
  function surf(q, az, el, lift = 1) {                         // a point on the head: az 0 is the nose, el up from the middle
    const x = S(az) * C(el), y = S(el), z = -C(az) * C(el), t = Math.max(0, -y);
    const ce = Math.max(0.02, C(el)), full = y < 0 ? Math.max(0, 1 - t ** (5.6 - q.j * 9)) ** 0.5 / ce : 1, deep = y < 0 && z < 0 ? 1 + (Math.max(0, 1 - t ** 3.2) ** 0.5 / ce - 1) * 0.75 : 1;   /* straight cheeks, then a jaw and a soft chin */ let X = x * full * RX * q.w * (1 - q.j * t * t * (1 + 0.35 * t)) * (1 + 0.025 * Math.exp(-(((y + 0.42) / 0.26) ** 2))), Y = y > 0 ? y * UP : y * DN * q.c, Z = z * deep * RZ * (1 - (z < 0 ? 0.1 : 0.46) * t * t);
    if (z < 0 && lift === 1) {                                 // face relief: soft eye hollows, a button nose, lips and chin
      const a = Math.abs(X), f = Math.min(1, -z * 1.6); Z += f * (0.0055 * bump(a, Y, EX, EY + 0.002, 0.024, 0.02) - 0.0035 * bump(a, Y, 0.07, -0.085, 0.026, 0.022) - 0.0065 * bump(X, Y, 0, NY, 0.0075, 0.0075) - 0.003 * bump(X, Y, 0, MY, 0.028, 0.014));
    }
    return V(X * lift, Y * lift, Z * lift);
  }
  class Kit {                                                // gathers shapes into one mesh
    constructor() { this.p = []; this.u = []; this.i = []; }
    grid(nu, nv, f, uv) { const b = this.p.length / 3; for (let a = 0; a <= nu; a++) for (let c = 0; c <= nv; c++) { const v = f(a / nu, c / nv); this.p.push(v.x, v.y, v.z); this.u.push(...uv(a / nu, c / nv, v)); } for (let a = 0; a < nu; a++) for (let c = 0; c < nv; c++) { const k = b + a * (nv + 1) + c, l = k + nv + 1; this.i.push(k, l, k + 1, l, l + 1, k + 1); } }
    lock(path, w, th, n = 7, tip = 2.4) {                      // one lump of hair: fat at the root, pointed at the end
      const m = 7, off = (this.n = ((this.n || 0) * 0.37 + 0.31) % 0.76), out = V(0, 0, 0), tan = V(0, 0, 0), side = V(0, 0, 0); this.grid(n, m, (t, a) => { const c = path(t), d = path(Math.min(1, t + 0.04)), e = path(Math.max(0, t - 0.04)); tan.copy(d).sub(e).normalize(); out.set(c.x, c.y * 0.55, c.z).normalize(); side.crossVectors(tan, out).normalize(); out.crossVectors(side, tan).normalize(); const k = Math.max(0.02, (1 - t ** tip) ** 0.75 * (0.5 + 0.5 * Math.min(1, t * 3.2))), h = a * PI * 2; return c.clone().addScaledVector(side, C(h) * w * k).addScaledVector(out, S(h) * th * k); }, (t, a) => [a * 0.24 + off, 1 - t]);
    }
    ball(c, r) { this.grid(10, 7, (a, b) => { const h = a * PI * 2, e = (b - 0.5) * PI; return V(c.x + C(h) * C(e) * r, c.y + S(e) * r, c.z - S(h) * C(e) * r); }, (a, b) => [0.5, 0.25 + b * 0.6]); }
    geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(this.u), 2)); g.setIndex(this.i); g.computeVertexNormals(); const n = g.attributes.normal.array, m = new Map(), p = this.p; for (let i = 0; i < p.length; i += 3) { const k = p[i].toFixed(5) + p[i + 1].toFixed(5) + p[i + 2].toFixed(5), o = m.get(k); if (o) o.push(i); else m.set(k, [i]); } for (const l of m.values()) if (l.length > 1) { let x = 0, y = 0, z = 0; for (const i of l) { x += n[i]; y += n[i + 1]; z += n[i + 2]; } const d = Math.hypot(x, y, z) || 1; for (const i of l) { n[i] = x / d; n[i + 1] = y / d; n[i + 2] = z / d; } } return g; }
  }

  /* ---------- face ---------- */
  const css = (c, k = 1) => '#' + Character.shade(c, k).getHexString();
  function draw(cfg, look, N, photo) {
    const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), k = N / SPAN; g.fillStyle = cfg.skin; g.fillRect(0, 0, N, N); g.setTransform(k, 0, 0, -k, N / 2, TOPY * k); g.lineCap = g.lineJoin = 'round';   // now drawing in meters, y up
    const hair = cfg.hair ? cfg.hairColor : '#3a2417', dark = '#1d1626', warm = css(cfg.skin, 0.72), fem = !!cfg.sex, W = fem ? 0.0295 : 0.0325, H = fem ? 0.031 : 0.0262;
    if (photo) { g.save(); g.scale(1, -1); const o = document.createElement('canvas'); o.width = o.height = 256; const q = o.getContext('2d'); q.drawImage(photo, 0, 0, 256, 256); q.globalCompositeOperation = 'destination-in'; const r = q.createRadialGradient(128, 128, 84, 128, 128, 126); r.addColorStop(0, '#000'); r.addColorStop(1, 'transparent'); q.fillStyle = r; q.fillRect(0, 0, 256, 256); g.drawImage(o, -0.108, -0.078, 0.216, 0.216); g.restore(); return c; }
    for (const s of [-1, 1]) { const q = g.createRadialGradient(s * 0.074, -0.079, 0, s * 0.074, -0.079, 0.026); q.addColorStop(0, fem ? 'rgba(255,96,96,.36)' : 'rgba(255,96,80,.22)'); q.addColorStop(1, 'rgba(255,96,96,0)'); g.fillStyle = q; g.fillRect(s * 0.076 - 0.034, -0.113, 0.068, 0.068); }
    { const q = g.createRadialGradient(0, 0.03, 0.01, 0, 0.0, 0.135); q.addColorStop(0, 'rgba(255,232,196,.42)'); q.addColorStop(0.55, 'rgba(255,222,180,.14)'); q.addColorStop(0.78, 'rgba(200,100,50,0)'); q.addColorStop(1, 'rgba(170,80,35,.2)'); g.fillStyle = q; g.fillRect(-0.14, -0.16, 0.28, 0.28); }   // brighter in the middle, warmer toward the edges
    // beard
    if (cfg.beard) {
      g.fillStyle = css(hair, 0.92); g.save(); g.translate(0, -0.0045); if (cfg.beard === 1) g.globalAlpha = 0.18;
      if (cfg.beard < 3) { g.beginPath(); g.moveTo(-0.15, -0.02); g.bezierCurveTo(-0.112, -0.045, -0.094, -0.08, -0.06, -0.081); g.bezierCurveTo(-0.036, -0.081, -0.028, -0.0765, 0, -0.078); g.bezierCurveTo(0.028, -0.0765, 0.036, -0.081, 0.06, -0.081); g.bezierCurveTo(0.094, -0.08, 0.112, -0.045, 0.15, -0.02); g.lineTo(0.15, -0.17); g.lineTo(-0.15, -0.17); g.fill(); }
      if (cfg.beard === 3) { g.beginPath(); g.ellipse(0, -0.141, 0.018, 0.014, 0, 0, 7); g.fill(); }
      if (cfg.beard === 3 || cfg.beard === 4) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -0.0775); g.bezierCurveTo(s * 0.014, -0.0735, s * 0.027, -0.079, s * 0.036, -0.0905); g.bezierCurveTo(s * 0.023, -0.0885, s * 0.011, -0.088, 0, -0.0865); g.fill(); }
      if (cfg.beard === 6) {                                    // thin moustache and a patch under the lip, hair by hair
        g.strokeStyle = css(hair, 1); g.lineWidth = 0.0011; for (let i = 0; i < 46; i++) { const u = i / 45 * 2 - 1, x = u * 0.038, y = -0.0735 - Math.abs(u) ** 1.7 * 0.0105 + ((i * 7) % 5) * 0.0004, k = Math.abs(u) < 0.06 ? 0 : 1; g.globalAlpha = k * (0.6 + ((i * 5) % 4) * 0.12); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sign(u) * 0.0032, y - 0.0058); g.stroke(); }
        for (let i = 0; i < 44; i++) { const x = (i / 43 - 0.5) * 0.066, y = -0.139 + x * x * 9 - ((i * 13) % 7) * 0.0008; g.globalAlpha = 0.5 + ((i * 5) % 4) * 0.12; g.beginPath(); g.moveTo(x, y); g.lineTo(x * 0.9, y - 0.0085); g.stroke(); }
      }
      if (cfg.beard === 5) { g.strokeStyle = css(hair, 1); g.lineWidth = 0.0011; for (let i = 0; i < 26; i++) { const x = (i / 25 - 0.5) * 0.034 + ((i * 7) % 5 - 2) * 0.0005, y = -0.137 - ((i * 13) % 7) * 0.0009 + x * x * 8; g.globalAlpha = 0.45 + ((i * 5) % 4) * 0.12; g.beginPath(); g.moveTo(x, y); g.lineTo(x * 0.93, y - 0.0065); g.stroke(); } }
      g.restore();
    }
    // mouth
    const grin = cfg.mood === 4 && look !== 'sad' && look !== 'smile', my = grin ? MY + 0.003 : cfg.beard >= 2 && cfg.beard < 5 ? MY - 0.0035 : MY, open = look === 'smile' ? 1.3 : look === 'sad' ? 0 : cfg.mood === 0 && look !== 'aim' ? 0.85 : 0, lip = cfg.beard === 2 ? '#2a1016' : css(cfg.skin, 0.45); g.lineWidth = 0.0021; g.strokeStyle = lip;
    if (grin) { const w = 0.0395, h = 0.0235; g.beginPath(); g.moveTo(-w, my + 0.0055); g.quadraticCurveTo(0, my - 0.0005, w, my + 0.0055); g.bezierCurveTo(w * 0.9, my - h * 0.55, w * 0.5, my - h, 0, my - h); g.bezierCurveTo(-w * 0.5, my - h, -w * 0.9, my - h * 0.55, -w, my + 0.0055); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(120,130,170,.28)'; g.fillRect(-w, my - h, w * 2, h * 0.42); g.restore(); g.lineWidth = 0.0024; g.stroke(); g.lineWidth = 0.0009; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(-w * 0.84, my - 0.0045); g.quadraticCurveTo(0, my - 0.0115, w * 0.84, my - 0.0045); g.stroke(); g.globalAlpha = 0.5; g.lineWidth = 0.0018; g.beginPath(); g.moveTo(-0.007, my - h - 0.0065); g.quadraticCurveTo(0, my - h - 0.0085, 0.007, my - h - 0.0065); g.stroke(); g.globalAlpha = 1; }
    else if (open) { const w = 0.0235 * (0.8 + open * 0.2), h = 0.0155 * open; g.beginPath(); g.moveTo(-w, my + 0.0035); g.quadraticCurveTo(0, my - 0.0005, w, my + 0.0035); g.bezierCurveTo(w * 0.86, my - h * 0.7, w * 0.5, my - h, 0, my - h); g.bezierCurveTo(-w * 0.5, my - h, -w * 0.86, my - h * 0.7, -w, my + 0.0035); g.closePath(); g.save(); g.fillStyle = '#6d1f26'; g.fill(); g.clip(); g.fillStyle = '#e2727a'; g.beginPath(); g.ellipse(0, my - h * 1.05, w * 0.66, h * 0.5, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(-w * 0.72, my - 0.0012, w * 1.44, 0.0036); g.restore(); g.lineWidth = 0.0012; g.stroke(); }
    else { g.beginPath(); if (look === 'sad') { g.moveTo(-0.012, my - 0.005); g.quadraticCurveTo(0, my + 0.004, 0.012, my - 0.005); } else if (cfg.mood === 2) { g.moveTo(-0.014, my - 0.001); g.quadraticCurveTo(0.004, my - 0.007, 0.017, my + 0.005); } else { { const w = cfg.mood === 3 ? 0.024 : 0.0165; g.moveTo(-w, my + 0.0015); g.quadraticCurveTo(0, my - 0.0055, w, my + 0.0015); } } g.stroke(); }
    // eyes
    const ir = [['#1f1411', '#5f4336', '#b8937c'], ['#123c9e', '#3f9bff', '#c4ecff'], ['#0f5a34', '#3fbf6b', '#d2ffc9']][cfg.eyes || 0];
    for (const s of [-1, 1]) {
      g.save(); g.translate(s * EX, EY); g.scale(s, 1);          // +x now runs toward the ear
      const lid = cfg.mood === 1 || look === 'aim' ? 0.8 : cfg.mood === 2 ? 0.84 : cfg.mood === 4 ? 0.93 : 1;
      if (look === 'blink' || look === 'smile') { g.strokeStyle = dark; g.lineWidth = 0.0048; g.beginPath(); if (look === 'smile') { g.moveTo(-W * 0.95, -0.006); g.quadraticCurveTo(0, H * 0.75, W * 1.05, -0.006); } else { g.moveTo(-W * 0.95, -0.004); g.quadraticCurveTo(0, -0.0165, W * 1.08, -0.002); } g.stroke(); }
      else {
        const eye = () => { g.beginPath(); g.moveTo(-W, H * 0.16); g.bezierCurveTo(-W * 0.9, H * 1.02 * lid, W * 0.55, H * 1.28 * lid, W * 1.04, H * 0.36); g.bezierCurveTo(W * 1.08, -H * 0.38, W * 0.62, -H, 0, -H); g.bezierCurveTo(-W * 0.72, -H, -W * 1.02, -H * 0.42, -W, H * 0.16); g.closePath(); };
        eye(); g.fillStyle = '#fff'; g.fill(); g.save(); g.clip(); const ix = -W * 0.06, iy = -H * 0.06, iw = W * (fem ? 0.76 : 0.655), ih = H * 0.9, q = g.createLinearGradient(0, iy + ih, 0, iy - ih); q.addColorStop(0, ir[0]); q.addColorStop(0.5, ir[1]); q.addColorStop(1, ir[2]); g.fillStyle = css(ir[0], 0.6); g.beginPath(); g.ellipse(ix, iy, iw, ih, 0, 0, 7); g.fill(); g.fillStyle = q; g.beginPath(); g.ellipse(ix, iy, iw * 0.9, ih * 0.92, 0, 0, 7); g.fill();
        g.fillStyle = '#120c18'; g.beginPath(); g.ellipse(ix, iy + ih * 0.06, iw * 0.42, ih * 0.44, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(30,24,60,.34)'; g.fillRect(-W * 1.2, H * 0.5 * lid, W * 2.4, H); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - s * iw * 0.34, iy + ih * 0.4, iw * 0.3, ih * 0.23, 0, 0, 7); g.fill(); g.globalAlpha = 0.85; g.beginPath(); g.ellipse(ix + s * iw * 0.36, iy - ih * 0.46, iw * 0.15, ih * 0.12, 0, 0, 7); g.fill(); g.restore();
        g.fillStyle = dark; g.beginPath(); g.moveTo(-W * 1.06, H * 0.08); g.bezierCurveTo(-W * 0.95, H * 1.16 * lid, W * 0.55, H * 1.5 * lid, W * (fem ? 1.42 : 1.2), H * (fem ? 0.62 : 0.4)); g.bezierCurveTo(W * 0.62, H * 1.14 * lid, -W * 0.72, H * 0.86 * lid, -W * 0.9, H * 0.1); g.closePath(); g.fill(); if (fem) { g.strokeStyle = dark; g.lineWidth = 0.0019; for (const [x, y, dx, dy] of [[1.12, 0.6, 0.24, 0.16], [0.86, 0.98, 0.18, 0.2], [1.12, 0.3, 0.24, 0.02]]) { g.beginPath(); g.moveTo(W * x, H * y); g.lineTo(W * (x + dx), H * (y + dy)); g.stroke(); } } g.strokeStyle = css(cfg.skin, 0.5); g.lineWidth = 0.0012; g.beginPath(); g.moveTo(-W * 0.4, -H * 1.02); g.quadraticCurveTo(W * 0.4, -H * 1.1, W * 0.82, -H * 0.62); g.stroke();
      }
      const up = look === 'smile' ? 0.006 : cfg.mood === 2 && s > 0 ? 0.006 : 0, tilt = look === 'sad' ? 0.009 : cfg.mood === 1 || look === 'aim' ? -0.007 : cfg.mood === 2 || cfg.mood === 4 ? -0.0035 : 0.002, by = (fem ? H * 1.25 + 0.004 : 0.0415) + up, t = fem ? 0.0015 : 0.0056;   // brows
      if (fem) { g.fillStyle = css(hair, 0.85); g.beginPath(); g.moveTo(-W * 0.86, by + tilt - t); g.quadraticCurveTo(W * 0.15, by + 0.009 - t * 0.4, W * 1.12, by - tilt * 0.6 - 0.001); g.quadraticCurveTo(W * 0.15, by + 0.009 + t * 1.3, -W * 0.9, by + tilt + t); g.closePath(); g.fill(); }
      else {                                                 // a bold, solid brow: square at the nose, arched, pointed at the ear
        const y0 = by + tilt; g.fillStyle = css(hair, 0.8); g.beginPath(); g.moveTo(-W * 0.86, y0 - 0.0045); g.quadraticCurveTo(-W * 0.98, y0 + 0.002, -W * 0.8, y0 + 0.0075); g.quadraticCurveTo(W * 0.05, by + 0.0185, W * 0.5, by + 0.0165); g.quadraticCurveTo(W * 0.92, by + 0.0135, W * 1.08, by - 0.003 - tilt * 0.4); g.quadraticCurveTo(W * 0.62, by + 0.0045, W * 0.2, by + 0.004); g.quadraticCurveTo(-W * 0.3, by + 0.002, -W * 0.86, y0 - 0.0045); g.closePath(); g.fill(); g.strokeStyle = css(hair, 1.5); g.lineWidth = 0.0008; g.globalAlpha = 0.45; for (let i = 0; i < 6; i++) { const x = -W * 0.7 + i * W * 0.27; g.beginPath(); g.moveTo(x, by + tilt * (1 - i / 5) + 0.001 + i * 0.0006); g.lineTo(x + W * 0.24, by + tilt * (1 - i / 5) + 0.0062 + i * 0.0004); g.stroke(); } g.globalAlpha = 1;
      } g.restore();
    }
    { const q = g.createRadialGradient(0, NY - 0.008, 0, 0, NY - 0.008, 0.011); q.addColorStop(0, css(cfg.skin, 0.66)); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = 0.28; g.save(); g.translate(0, NY - 0.008); g.scale(1, 0.45); g.translate(0, -(NY - 0.008)); g.fillStyle = q; g.fillRect(-0.012, NY - 0.02, 0.024, 0.024); g.restore(); g.globalAlpha = 0.8; g.strokeStyle = css(cfg.skin, 0.5); g.lineWidth = 0.0017; g.beginPath(); g.moveTo(0.0012, NY + 0.0055); g.quadraticCurveTo(0.0032, NY + 0.001, 0.0008, NY - 0.001); g.stroke(); g.globalAlpha = 0.55; g.fillStyle = '#fff3e0'; g.beginPath(); g.ellipse(-0.0035, NY + 0.005, 0.0016, 0.003, 0, 0, 7); g.fill(); g.globalAlpha = 1; } return c;
  }

  /* ---------- hair ---------- */
  function hair(q, cfg, hat) {
    const K = new Kit(), st = cfg.hair, D = PI / 180; let seed = 11 + st * 7; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647, mix = (a, b, t) => a + (b - a) * t;
    const line = az => { const a = Math.abs(Math.atan2(S(az), C(az))) / D; return (a < 55 ? 37 - a * 0.08 : a < 82 ? mix(32, 6, (a - 55) / 27) : a < 108 ? mix(6, -4, (a - 82) / 26) : mix(-4, -40, Math.min(1, (a - 108) / 30))) * D; };   // where the hair starts, all the way round
    const cap = l => K.grid(40, 12, (u, v) => { const az = -u * PI * 2; return surf(q, az, mix(line(az), PI / 2, v), v < 0.01 ? 1.0 : l + 0.012 * S(v * PI)); }, (u, v) => [0.5, 0.35 + v * 0.65]);
    const lk = (a0, e00, a1, e1, w, th, l0 = 1.05, l1 = 1.1, l2 = 1.06, drop = 0, n = 7, tip = 2.4, e0 = hat ? Math.min(e00, Math.abs(a0) > 62 ? 7 : 14) : e00) => K.lock(t => { const p = surf(q, mix(a0, a1, t) * D, Math.max(-0.75, mix(e0, e1, t) * D), (hat ? mix(0.76, 1, Math.min(1, t * 1.5)) : 1) * mix(mix(l0, l1, Math.min(1, t * 2)), l2, Math.max(0, t * 2 - 1))); if (drop) { const f = Math.max(0, (t - 0.35) / 0.65); p.y -= drop * f; } return p; }, w, th, n, tip);
    const bangs = (list, w = 0.026, e0 = 74) => { if (hat) return list.forEach(([a, e]) => { if (Math.abs(a) < 62 && !st4) lk(a, 14, a * 1.06, 1 - (a * a) % 5, w * 0.85, 0.008, 1.02, 1.05, 1.04); }); list.forEach(([a, e, f = 0]) => { lk(a * 0.45 + f, e0, a, e - 8, w * 0.92, 0.0125, 1.05, 1.12, 1.055); lk(a * 0.5 + f + 6, e0 - 4, a + 9, e + 3, w * 0.62, 0.012, 1.05, 1.13, 1.075); }); };
    const back = (to, w = 0.034, from = 98, step = 21, l2 = 1.05) => { for (let a = from; a <= 360 - from; a += step) { lk(a, hat ? 14 : 48, a + (r() - 0.5) * 8, to + (r() - 0.5) * 9, w, 0.015, 1.03, 1.11, l2); lk(a + step / 2, hat ? 10 : 30, a + step / 2 + (r() - 0.5) * 16, to - 7 + (r() - 0.5) * 9, w * 0.6, 0.012, 1.04, 1.12, l2 + 0.025); }; };
    const st4 = false;
    if (st === 0) return null;
    if (st === 1) { if (!hat) cap(1.022); else back(-24, 0.034, 94, 20, 1.01); return K.geo(); }
    if (st === 6) {                                          // curls
      const n = 92; for (let i = 0; i < n; i++) { const e = Math.asin(1 - 1.62 * (i + 0.5) / n), a = i * 2.39996, lim = line(a) + 0.12; if (e < lim || hat && e > 0.32) continue; const p = surf(q, a, e, 1.09 + r() * 0.05); K.ball(p, 0.027 + r() * 0.007); } if (!hat) cap(1.03); return K.geo();
    }
    if (!hat && st !== 11) cap(1.045);
    if (st === 2) {                                          // short and choppy
      bangs([[-58, 14], [-40, 22, -8], [-21, 27, -6], [-3, 21, -4], [17, 29, 4], [36, 20, 6], [56, 13, 4]]); back(-34); for (const s of [-1, 1]) { lk(s * 70, hat ? 20 : 46, s * 76, -6, 0.024, 0.011); lk(s * 88, hat ? 18 : 46, s * 90, 2, 0.026, 0.012); } if (!hat) for (const [a, e] of [[20, 66], [140, 60], [215, 62], [300, 66], [180, 74], [75, 58], [260, 56]]) lk(a, 86, a + 24, e - 18, 0.03, 0.014, 1.06, 1.16, 1.2);
    }
    if (st === 3) {                                          // swept up and over
      if (hat) bangs([[-40, 22], [-18, 24], [8, 26], [34, 22]]); else for (const [a, h] of [[-46, 0.9], [-30, 1.05], [-14, 1.15], [3, 1.2], [20, 1.12], [37, 1]]) K.lock(t => { const p = surf(q, (a + t * 58) * D, mix(44, 72, Math.sin(Math.min(1, t * 1.25) * PI / 2)) * D, 1.03 + S(t * PI * 0.8) * 0.21 * h); return p; }, 0.026, 0.017, 9, 3);
      if (!hat) for (const [a0, a1, e, w] of [[-4, -27, 15, 0.021], [6, -9, 23, 0.018], [26, 44, 14, 0.019]]) lk(a0, 58, a1, e, w, 0.012, 1.06, 1.15, 1.06);
      back(-34); for (const s of [-1, 1]) { lk(s * 72, hat ? 20 : 48, s * 80, -2, 0.026, 0.011); lk(s * 92, hat ? 18 : 48, s * 98, -4, 0.028, 0.012); }
    }
    if (st === 4) {                                          // long
      for (const s of [-1, 1]) for (const [a0, a1, e, w] of [[8, 38, 22, 0.026], [10, 57, 4, 0.028]]) if (hat) lk(s * a1, 38, s * (a1 + 6), a1 > 50 ? -14 : 0, 0.022, 0.008, 1.02, 1.05, 1.05); else lk(s * a0, 80, s * a1, e, w, 0.014, 1.05, 1.13, 1.05);
      for (const s of [-1, 1]) lk(s * 68, hat ? 26 : 62, s * 76, -40, 0.027, 0.014, 1.05, 1.1, 1.06, 0.035, 10, 3); for (let a = 88; a <= 272; a += 20.4) lk(a, hat ? 20 : 58, a, -40, 0.037, 0.018, 1.04, 1.12, 1.12, 0.085 + r() * 0.03, 11, 3.4);
    }
    if (st === 5) {                                          // ponytail
      bangs([[-60, 2], [-42, 17, -6], [-20, 25, -4], [2, 29], [24, 23, 4], [45, 15, 6], [62, 0]]); for (const s of [-1, 1]) lk(s * 74, hat ? 24 : 52, s * 80, -34, 0.017, 0.009, 1.04, 1.09, 1.06, 0.02); back(-22, 0.036, 100, 20, 1.02);
      const by = hat ? 0.02 : 0.085, z = RZ * 1.02; K.ball(V(0, by, z + 0.012), 0.027); for (const [x, w, l] of [[0, 0.04, 1], [-0.022, 0.03, 0.86], [0.022, 0.03, 0.9], [0, 0.03, 1.14]]) K.lock(t => V(x + S(t * 3) * x * 1.5, by + S(t * PI * 0.55) * 0.05 - t * t * 0.27 * l, z + 0.02 + S(Math.min(1, t * 1.4) * PI / 2) * 0.085 - t * t * 0.02), w, 0.026, 11, 3);
    }
    if (st === 8) {                                          // messy spikes, falling over a headband
      for (const [a0, a1, e, w] of [[-6, -20, 25, 0.021], [6, 14, 27, 0.02], [-22, -38, 9, 0.027], [20, 34, 12, 0.026], [-40, -55, -2, 0.028], [38, 53, 0, 0.028], [-58, -69, -12, 0.026], [56, 68, -10, 0.026]]) lk(a0, 68, a1, e, w, 0.015, 1.06, 1.2, 1.17);
      for (const s of [-1, 1]) for (const [a, e, w] of [[76, -22, 0.022], [92, -14, 0.03], [110, -26, 0.032]]) lk(s * a, 44, s * (a + 6), e, w, 0.016, 1.05, 1.2, 1.3);
      for (let a = 124; a <= 236; a += 16) lk(a, 40, a + (r() - 0.5) * 14, -34 - r() * 10, 0.034, 0.017, 1.05, 1.15, 1.2);
      for (const [a, e, l] of [[-70, 34, 1.32], [70, 36, 1.3], [-35, 52, 1.3], [30, 58, 1.34], [-100, 46, 1.3], [105, 44, 1.32], [150, 48, 1.32], [-150, 50, 1.3], [180, 62, 1.32], [0, 74, 1.36], [-60, 66, 1.32], [70, 68, 1.34]]) lk(a - 30, 80, a, e, 0.04, 0.023, 1.02, 1.2, l + 0.12, 0, 8, 1.7);
    }
    if (st === 11) {                                         // short faded sides, pointed tufts swept up; tips follow the design sheet's outline
      if (hat) { back(-26, 0.034, 94, 20, 1.01); return K.geo(); }
      const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, HL = az => (45 - 9 * (1 - Math.max(0, C(az))) ** 1.2) * D, vol = el => 1.03 + 0.3 * sm(38 * D, 72 * D, el);
      K.grid(44, 12, (u, v) => { const az = -u * PI * 2, l = HL(az), e = l + (PI / 2 - l) * v; return surf(q, az, e, v < 0.01 ? 0.99 : vol(e) - 0.015); }, (u, v) => [u * 0.9, 0.82 - v * 0.3]);
      const lay = (a, da, e0, e1, w, up = 0.06, th = 0.012) => K.lock(t => { const e = mix(e0, e1, t ** 0.85) * D; return surf(q, (a + da * t * t) * D, e, mix(0.95, vol(e) + 0.015, Math.min(1, t * 5)) + up * t ** 3); }, w, th, 11, 1.5);   // a long flat tuft that follows the shape and lifts at the tip
      // silhouette: a few pointed tips poking out past the volume
      for (const [a, e0, x, y, z, w] of [[62, 30, 0.142, 0.094, 0.0, 0.03], [56, 38, 0.137, 0.127, 0.005, 0.034], [48, 48, 0.117, 0.157, 0.0, 0.038], [36, 60, 0.082, 0.18, 0.005, 0.042], [10, 66, 0.036, 0.194, 0.0, 0.044], [-14, 66, -0.022, 0.192, 0.01, 0.044], [-38, 60, -0.07, 0.181, 0.0, 0.042], [-50, 48, -0.108, 0.157, 0.005, 0.038], [-58, 38, -0.134, 0.126, 0.0, 0.034], [-64, 30, -0.141, 0.092, 0.004, 0.03]]) { const r = surf(q, a * D, e0 * D, 0.98), m = surf(q, a * 1.15 * D, (e0 + 8) * D, vol((e0 + 8) * D) + 0.03); K.lock(t => { const b = 1 - t; return V(b * b * r.x + 2 * b * t * m.x + t * t * x, b * b * r.y + 2 * b * t * m.y + t * t * y, b * b * r.z + 2 * b * t * m.z + t * t * z); }, w, 0.02, 10, 1.25); }
      // top, swept back and out from a parting just off center
      for (const [a, da, e1, w] of [[-60, -16, 62, 0.034], [-44, -20, 70, 0.038], [-26, -22, 76, 0.04], [-6, -20, 80, 0.04], [16, 24, 79, 0.04], [36, 22, 73, 0.039], [54, 18, 64, 0.035]]) lay(a, da, 47 - Math.abs(a) * 0.05, e1, w, 0.1);
      // front row, starting right at the hairline
      for (const [a, da, e1, w] of [[-66, -16, 50, 0.026], [-52, -20, 60, 0.03], [-38, -20, 66, 0.032], [-23, -22, 69, 0.032], [-8, -22, 68, 0.03], [6, 24, 67, 0.029], [20, 26, 68, 0.032], [35, 22, 64, 0.032], [50, 20, 58, 0.03], [65, 16, 49, 0.026]]) lay(a, da, HL(a * D) / D - 1.5, e1, w, 0.085);
      for (let i = 0; i < 9; i++) { const a = 86 + i * 23.5; lay(a, 12, 28, 56 + (i % 2) * 8, 0.038, 0.1, 0.014); lay(a + 11, 14, 46, 74, 0.04, 0.1, 0.014); }
      return K.geo();
    }
    if (st === 10) {                                         // parted in the middle, swept out to both sides
      for (const s of [-1, 1]) {
        for (const [a0, e0, a1, e1, w, l] of [[1, 62, 9, 27, 0.018, 1.1], [2, 68, 24, 21, 0.022, 1.1], [3, 72, 35, 3, 0.025, 1.1], [5, 74, 46, -4, 0.027, 1.12], [9, 75, 58, -9, 0.028, 1.13], [20, 72, 70, -14, 0.027, 1.13]]) K.lock(t => { const k = S(Math.min(1, t * 1.15) * PI / 2); return surf(q, s * mix(a0, a1, k) * D, mix(e0, e1, t ** 1.35) * D, mix(1.07, l, t) + 0.085 * S(t * PI)); }, w, 0.0155, 10, 2.6);
        lk(s * 34, 72, s * 72, 14, 0.03, 0.017, 1.06, 1.2, 1.3, 0, 8, 1.9); lk(s * 60, 62, s * 88, 2, 0.032, 0.017, 1.05, 1.18, 1.27, 0, 8, 2); lk(s * 78, 50, s * 84, -24, 0.024, 0.013, 1.05, 1.13, 1.09); lk(s * 96, 48, s * 102, -20, 0.032, 0.015, 1.05, 1.15, 1.16);
        lk(s * 10, 84, s * 58, 40, 0.036, 0.018, 1.05, 1.18, 1.17, 0, 8, 2.2);
      }
      for (let a = 118; a <= 242; a += 15.5) lk(a, 52, a + (r() - 0.5) * 12, -36 - r() * 8, 0.034, 0.017, 1.05, 1.15, 1.13); for (const a of [120, 150, 180, 210, 240]) lk(a, 80, a + 8, 30, 0.038, 0.018, 1.04, 1.16, 1.18, 0, 7, 2);
    }
    if (st === 9) {                                          // blunt fringe and two buns
      for (const a of [-54, -42, -30, -18, -6, 6, 18, 30, 42, 54]) lk(a * 0.5, 78, a, -3 - Math.abs(a) * 0.12 + r() * 3, 0.023, 0.013, 1.05, 1.13, 1.07, 0, 8, 6);
      for (const s of [-1, 1]) { lk(s * 62, 50, s * 70, -40, 0.022, 0.012, 1.05, 1.12, 1.08, 0.012, 9, 3); lk(s * 74, 48, s * 80, -44, 0.018, 0.011, 1.05, 1.11, 1.1, 0.03, 9, 2.4); lk(s * 90, 46, s * 96, -8, 0.03, 0.012, 1.04, 1.08, 1.03); }
      back(-32, 0.036, 104, 19, 1.02);
      for (const s of [-1, 1]) { const c = V(s * 0.11, 0.118, 0.012); K.ball(c, 0.05); for (let i = 0; i < 4; i++) K.lock(t => { const h = i * 1.6 + t * 2.6, q = 0.046 - t * 0.012; return V(c.x + S(h) * q, c.y + C(h) * q, c.z - 0.022 + (i % 2) * 0.044); }, 0.017, 0.012, 9, 4); K.lock(t => V(c.x + s * t * 0.012, c.y + 0.045 + t * 0.03, c.z - t * 0.01), 0.01, 0.007, 5, 2); }
    }
    if (st === 7) {                                          // bob
      bangs([[-52, 8], [-34, 16, -4], [-15, 20, -2], [5, 17], [25, 20, 2], [44, 13, 4]], 0.027); for (let a = 64; a <= 296; a += 19.4) lk(a, hat ? 24 : 60, a + (a < 180 ? -5 : 5), -42, 0.034, 0.018, 1.05, 1.17, 1.1, 0.028, 9, 4);
    }
    return K.geo();
  }
  const mixc = (a, b, k) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString(), ramps = {};
  function ramp(col) {                                       // painted hair: dark at the root and tip, with sharp light streaks across the bend
    return ramps[col] || (ramps[col] = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 256), l = {}; new T.Color(col).getHSL(l); const lit = mixc(col, l.l < 0.3 ? '#d9cfc8' : '#fff6dc', l.l < 0.3 ? 0.3 : 0.42), mid = mixc(col, l.l < 0.3 ? '#a89a92' : '#fff0c8', 0.16);
      q.addColorStop(0, css(col, 0.66)); q.addColorStop(0.25, css(col, 0.98)); q.addColorStop(0.5, css(col, 1.12)); q.addColorStop(1, css(col, 0.86)); g.fillStyle = q; g.fillRect(0, 0, 512, 256); let r = 7; const R = () => (r = r * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < 70; i++) { const x = i * 7.4, w = 1.2 + R() * 2; g.fillStyle = css(col, 0.62); g.globalAlpha = 0.5; g.beginPath(); g.moveTo(x, 20 + R() * 60); g.lineTo(x + w, 256); g.lineTo(x - w, 256); g.fill(); }
      for (const [cl, a, n] of [[mid, 0.85, 40], [lit, 0.95, 30]]) { g.fillStyle = cl; g.globalAlpha = a; for (let i = 0; i < n; i++) { const x = (i + R() * 0.7) * 512 / n, y = (cl === lit ? 74 : 60) + R() * 26, h = (cl === lit ? 34 : 66) + R() * 40, w = 2 + R() * 3.4; g.beginPath(); g.moveTo(x, y - h * 0.4); g.lineTo(x + w, y + h * 0.1); g.lineTo(x + w * 0.3, y + h); g.lineTo(x - w * 0.6, y + h * 0.2); g.closePath(); g.fill(); } }
      g.globalAlpha = 1; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData = { shared: 1 }; return t; })());
  }
  function fadeTex(col, skin) {                              // clipped sides: skin shows through near the ear
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.fillStyle = css(col, 0.9); g.fillRect(0, 0, 64, 128); const q = g.createLinearGradient(0, 128, 0, 62); q.addColorStop(0, mixc(col, skin, 0.62)); q.addColorStop(0.35, mixc(col, skin, 0.3)); q.addColorStop(1, css(col, 0.9)); g.fillStyle = q; g.fillRect(24, 0, 40, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.userData = { shared: 0 }; return t;
  }

  /* ---------- assemble ---------- */
  function build(cfg, std, opt) {
    const q = shapeOf(cfg), G = new T.Group(), N = opt.size, ink = opt.ink, maps = {}; let photo = null;
    const K = new Kit(); K.grid(cfg.plain ? 40 : 84, cfg.plain ? 28 : 64, (u, v) => surf(q, PI - u * PI * 2, (v - 0.5) * PI), (u, v, p) => [p.z < 0.004 ? 0.5 - p.x / SPAN : p.x > 0 ? 0.004 : 0.996, (p.y - TOPY + SPAN) / SPAN]);
    const headG = K.geo(), face = std({ roughness: 0.8 }), plain = std({ color: cfg.skin, roughness: 0.8 }), inner = std({ color: css(cfg.skin, 0.84), roughness: 0.9 }); face.defines.TOON_SKIN = plain.defines.TOON_SKIN = inner.defines.TOON_SKIN = 1; const mesh = (g, m, o = 1) => { const h = new T.Mesh(g, m); h.castShadow = true; G.add(h); if (o && ink) opt.inks.push(Toon.outline(h, (m === face || m === plain) && opt.skinInk || opt.inkColor, (m === face || m === plain) && !cfg.plain ? ink * 1.5 : ink)); return h; };
    const get = l => maps[l] || (maps[l] = (() => { const t = new T.CanvasTexture(draw(cfg, l, N, photo)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData = { shared: 0 }; return t; })());
    let now = ''; const set = l => { if (photo) l = 'open'; if (l === now) return; now = l; face.map = get(l); }; face.map = get('open'); now = 'open'; 
    { const n = headG.attributes.normal, p = headG.attributes.position, v = new T.Vector3(); for (let i = 0; i < n.count; i++) { const f = Math.min(1, Math.max(0, (0.03 - p.getZ(i)) / 0.05)); v.fromBufferAttribute(n, i); v.set(v.x * (1 - f * 0.22), v.y * (1 - f * 0.55) + f * 0.2, v.z).normalize(); n.setXYZ(i, v.x, v.y, v.z); } }   // light the face as one clean plane
    mesh(headG, face);
    if (cfg.face) { const im = new Image(); im.onload = () => { photo = im; for (const k in maps) maps[k].dispose(), delete maps[k]; now = ''; set('open'); }; im.src = cfg.face; }
    if (![4, 7].includes(cfg.hair)) for (const s of [-1, 1]) { const e = mesh(new T.SphereGeometry(1, 14, 12), plain); e.scale.set(0.0225, 0.036, 0.018); e.position.copy(surf(q, s * PI / 2 * 1.0, -0.4, 1.06)); e.rotation.set(0, -s * 0.5, -s * 0.16); const n = mesh(new T.SphereGeometry(1, 14, 12), inner, 0); n.scale.set(0.0125, 0.023, 0.008); n.position.copy(e.position).add(V(s * 0.0035, 0.001, -0.0135)); n.rotation.copy(e.rotation); }
    const hg = hair(q, cfg, cfg.hat && cfg.hat !== 5 && cfg.hat !== 7), hm = std({ map: ramp(cfg.hairColor), roughness: 0.6 }); if (hg) mesh(hg, hm);
    if (cfg.hair === 11) { const F = new Kit(), ln = az => { const a = Math.abs(Math.atan2(S(az), C(az))) * 180 / PI; return (a < 55 ? 37 - a * 0.08 : a < 74 ? 32 + (a - 55) / 19 * -10 : a < 84 ? 22 - (a - 74) * 3.7 : a < 108 ? -15 + (a - 84) * 0.45 : -4 - Math.min(1, (a - 108) / 30) * 36) * PI / 180; }; F.grid(56, 14, (u, v) => { const az = -u * PI * 2, l = ln(az); return surf(q, az, l + (PI / 2 - l) * v, v < 0.01 ? 1.0 : 1.028 + 0.012 * S(v * PI)); }, (u, v) => { const a = Math.abs(Math.atan2(S(-u * PI * 2), C(-u * PI * 2))); return [Math.min(0.95, Math.max(0.05, (a - 0.95) / 0.5)), v * 1.25]; }); mesh(F.geo(), std({ map: fadeTex(cfg.hairColor, cfg.skin), roughness: 0.8 })); }
    if (cfg.hair === 9 && !(cfg.hat && cfg.hat < 5)) {         // ribbons under each bun
      const B = new Kit(); for (const s of [-1, 1]) { const c = V(s * 0.125, 0.062, 0.012); for (const [dx, dy, l, w] of [[0.036, 0.022, 1, 0.014], [0.044, -0.008, 1, 0.014]]) B.lock(t => V(c.x + s * dx * S(t * 2.4), c.y + dy * S(t * 2.4) - t * 0.004, c.z - 0.012 + t * 0.024), w, 0.004, 8, 9); B.lock(t => V(c.x + s * (0.008 + t * 0.03), c.y - t * 0.082, c.z - 0.012 + t * 0.004), 0.0125, 0.003, 7, 14); B.lock(t => V(c.x + s * (0.004 + t * 0.008), c.y - t * 0.092, c.z + 0.012), 0.0125, 0.003, 7, 14); B.ball(c, 0.011); B.grid(24, 4, (u, v) => { const h = u * PI * 2; return V(s * (0.094 + v * 0.012) + C(h) * 0.044 * (s > 0 ? 0.75 : -0.75), 0.092 + C(h) * 0.028 + v * 0.008, 0.012 + S(h) * 0.047); }, () => [0.5, 0.5]); } mesh(B.geo(), std({ color: cfg.hatColor, roughness: 0.8, side: T.DoubleSide }));
    }
    if (cfg.hat === 7) {                                     // headband with the house mark, tied at the back
      const B = new Kit(); B.grid(72, 5, (u, v) => { const az = PI - u * PI * 2, k = (1 - C(az)) / 2, p = surf(q, az, (5 + v * 21 - k * 9) * PI / 180, 1.075 + 0.02 * S(v * PI)); return p; }, (u, v) => [u, v]);
      const c = document.createElement('canvas'); c.width = 2048; c.height = 128; const g = c.getContext('2d'); g.fillStyle = cfg.hatColor; g.fillRect(0, 0, 2048, 128); g.fillStyle = 'rgba(0,10,50,.16)'; g.fillRect(0, 0, 2048, 10); g.fillRect(0, 112, 2048, 16); g.fillStyle = '#fff'; g.font = '100px "Barlow Condensed", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NV', 1024, 68); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = std({ map: t, roughness: 0.85, side: T.DoubleSide }); mesh(B.geo(), m);
      const K2 = new Kit(), o = surf(q, PI, 6 * PI / 180, 1.12); K2.ball(o, 0.017); for (const [dx, dy, l] of [[0.05, 0.004, 1], [0.03, -0.045, 1.05], [-0.034, -0.03, 0.9]]) K2.lock(t => V(o.x + dx * t * 1.7, o.y + dy * t * 1.6 + S(t * 3) * 0.008, o.z + 0.008 + t * 0.05 * l), 0.016, 0.004, 8, 10); mesh(K2.geo(), std({ color: cfg.hatColor, roughness: 0.85, side: T.DoubleSide }));
    }
    if (cfg.beard === 2 && !cfg.face) { const B = new Kit(); for (const [a, w, d] of [[-52, 0.022, 0.004], [-32, 0.024, 0.012], [-11, 0.025, 0.019], [11, 0.025, 0.019], [32, 0.024, 0.012], [52, 0.022, 0.004]]) B.lock(t => { const p = surf(q, a * PI / 180 * (1 - t * 0.35), -0.86 - t * 0.4, 1.0 + S(t * PI * 0.7) * 0.05); p.y -= d * 0.8 * t * t; return p; }, w, 0.011, 6, 3); mesh(B.geo(), std({ color: css(cfg.hairColor, 0.92), roughness: 0.9 })); }
    if (cfg.beard === 3 && !cfg.face) { const B = new Kit(); for (const a of [-7, 7, 0]) B.lock(t => { const p = surf(q, a * PI / 180, -1.12 - t * 0.3, 1.0 + S(t * PI * 0.8) * 0.045); p.y -= 0.014 * t * t; return p; }, 0.013, 0.009, 6, 3); mesh(B.geo(), std({ color: css(cfg.hairColor, 0.92), roughness: 0.9 })); }
    return { group: G, set, dispose: () => { for (const k in maps) maps[k].dispose(); } };
  }
  return { build, EX, EY, RX, RZ, UP };
})();

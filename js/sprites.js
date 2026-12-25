/* Hand-drawn players: a set of drawn poses that stands in the arena and always faces the camera.
   Poses that start with b_ are the same pose seen from behind. */
const Art = (() => {
  const T = THREE, SETS = {"1": {"name": "cricky", "cols": 5, "rows": 5, "w": 540, "h": 648, "foot": 12, "tall": 587, "poses": {"idle": [0, 0], "idle2": [1, 0], "ready": [2, 0], "aim": [3, 0], "wind": [4, 0], "swing": [0, 1], "release": [1, 1], "cheer": [2, 1], "jump": [3, 1], "sad": [4, 1], "clap": [0, 2], "b_idle": [1, 2], "b_idle2": [2, 2], "b_ready": [3, 2], "b_aim": [4, 2], "b_wind": [0, 3], "b_swing": [1, 3], "b_release": [2, 3], "b_follow": [3, 3], "b_jump": [4, 3], "b_sad": [0, 4]}}, "2": {"name": "hoshi", "cols": 5, "rows": 4, "w": 608, "h": 648, "foot": 12, "tall": 584, "poses": {"idle": [0, 0], "idle2": [1, 0], "ready": [2, 0], "aim": [3, 0], "wind": [4, 0], "swing": [0, 1], "release": [1, 1], "cheer": [2, 1], "sad": [3, 1], "b_idle": [4, 1], "b_idle2": [0, 2], "b_ready": [1, 2], "b_aim": [2, 2], "b_wind": [3, 2], "b_swing": [4, 2], "b_release": [0, 3], "b_follow": [1, 3], "b_jump": [2, 3], "b_sad": [3, 3]}}, "3": {"name": "leelo", "cols": 5, "rows": 4, "w": 608, "h": 648, "foot": 12, "tall": 586, "poses": {"idle": [0, 0], "idle2": [1, 0], "ready": [2, 0], "aim": [3, 0], "wind": [4, 0], "swing": [0, 1], "release": [1, 1], "cheer": [2, 1], "sad": [3, 1], "b_idle": [4, 1], "b_idle2": [0, 2], "b_ready": [1, 2], "b_aim": [2, 2], "b_wind": [3, 2], "b_swing": [4, 2], "b_release": [0, 3], "b_follow": [1, 3], "b_jump": [2, 3], "b_sad": [3, 3]}}, "4": {"name": "nahzty", "cols": 5, "rows": 4, "w": 608, "h": 648, "foot": 12, "tall": 591, "poses": {"idle": [0, 0], "idle2": [1, 0], "ready": [2, 0], "aim": [3, 0], "wind": [4, 0], "swing": [0, 1], "release": [1, 1], "cheer": [2, 1], "sad": [3, 1], "b_idle": [4, 1], "b_idle2": [0, 2], "b_ready": [1, 2], "b_aim": [2, 2], "b_wind": [3, 2], "b_swing": [4, 2], "b_release": [0, 3], "b_follow": [1, 3], "b_jump": [2, 3], "b_sad": [3, 3]}}}, DIR = 'people/', tex = {};
  const load = () => Promise.all(Object.values(SETS).map(s => new Promise(r => { const i = new Image(); i.onload = () => { const t = tex[s.name] = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; t.userData = { shared: 1 }; r(); }; i.onerror = r; i.src = DIR + 'art_' + s.name + '.webp'; })));
  const has = c => !!(c && !c.face && SETS[c.art] && tex[SETS[c.art].name]), icon = c => DIR + 'art_' + SETS[c.art].name + '_icon.webp';
  function add(root, body, cfg, tall) {                      // tall: height of the 3D model, so both versions are the same size
    const s = SETS[cfg.art], k = tall / s.tall, g = new T.PlaneGeometry(s.w * k, s.h * k); g.translate(0, (s.h / 2 - s.foot) * k, 0);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: tex[s.name], transparent: true, alphaTest: 0.3, toneMapped: false, side: T.DoubleSide })), h = new T.Group(); m.renderOrder = 2; h.add(m); h.visible = false; root.add(h);
    root.userData.art = { s, h, m, body, name: '', t: 0, at: '' }; show(root.userData.art, 'idle');
  }
  function show(a, p) { if (a.at === p) return; a.at = p; const [c, r] = a.s.poses[p], uv = a.m.geometry.attributes.uv, x0 = c / a.s.cols, x1 = (c + 1) / a.s.cols, y1 = 1 - r / a.s.rows, y0 = 1 - (r + 1) / a.s.rows; uv.setXY(0, x0, y1); uv.setXY(1, x1, y1); uv.setXY(2, x0, y0); uv.setXY(3, x1, y0); uv.needsUpdate = true; }
  const SAME = { sad: 'sad', stand: 'idle', hold: 'idle', point: 'swing', wave: 'release', shush: 'ready', brush: 'ready', look: 'idle2', shrug: 'idle2', yawn: 'sad', bow: 'sad', nope: 'sad', laugh: 'cheer', bump: 'swing', walk: 'ready' };
  const BACK = { cheer: 'b_jump', clap: 'b_idle2' };
  function pose(root, name, dt, k) {
    const a = root.userData.art; if (!a) return; if (a.name !== name) { a.name = name; a.t = 0; } a.t += dt; const t = a.t, beat = (n, d) => (t / d | 0) % n; let p = SAME[name] || 'idle', hop = 0, sq = 1 + Math.sin(root.userData.t * 2) * 0.006;
    if (name === 'stand' || name === 'hold') p = beat(5, 1.3) === 4 ? 'idle2' : 'idle';
    else if (name === 'aim') { p = 'aim'; sq = 1 + Math.sin(t * 3) * 0.008; }
    else if (name === 'throw') p = k < 0.84 ? 'wind' : k < 0.99 ? 'swing' : k < 1.4 ? 'release' : 'follow';
    else if (name.startsWith('party')) { const u = t % 1.5; if (u < 0.85) { p = 'jump'; hop = Math.abs(Math.sin(u / 0.85 * Math.PI * 2)) * 0.13; } else p = 'cheer'; }
    else if (name === 'walk') { p = beat(2, 0.2) ? 'ready' : 'idle2'; hop = Math.abs(Math.sin(t * 8)) * 0.03; }
    else if (name === 'clap') { p = 'clap'; hop = Math.abs(Math.sin(t * 9)) * 0.012; }
    else if (name === 'laugh') hop = Math.abs(Math.sin(t * 10)) * 0.018;
    let lean = 0; if (p === 'sad') { lean = Math.sin(t * 5) * 0.045 * Math.max(0.35, 1 - t * 0.35); sq = t < 0.25 ? 1 - 0.09 * Math.sin(t / 0.25 * Math.PI) : 1 + Math.sin(t * 5) * 0.012; } if (name === 'party:0' || p === 'cheer') lean = Math.sin(t * 9) * 0.035;
    a.want = p; a.m.position.y = hop; a.sq = sq; a.m.rotation.z = lean;
  }
  function face(root, cam) {                                 // turn the drawing to this camera and pick its front or back
    const a = root.userData.art; if (!a) return; const dx = cam.position.x - root.position.x, dz = cam.position.z - root.position.z, l = Math.hypot(dx, dz) || 1, r = root.rotation.y, front = (-Math.sin(r) * dx - Math.cos(r) * dz) / l, side = (-Math.sin(r) * dz + Math.cos(r) * dx) / l, P = a.s.poses, w = a.want || 'idle';
    a.h.visible = true; a.body.visible = false; a.h.rotation.y = Math.atan2(dx, dz) - r; const flip = (a.name === 'bump' || a.name === 'walk') && side < -0.5 ? -1 : 1; a.m.scale.set(flip * (2 - (a.sq || 1)), a.sq || 1, 1);
    const f = P[w] ? w : { follow: 'swing' }[w] || 'cheer', b = BACK[w] || 'b_' + w; show(a, front > -0.1 ? f : P[b] ? b : 'b_idle');
  }
  const trim = used => { for (const k in SETS) if (!used.includes(+k) && tex[SETS[k].name]) tex[SETS[k].name].dispose(); };   // only the players on court stay in graphics memory
  return { trim, SETS, load, has, icon, add, pose, face };
})();

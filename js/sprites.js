/* Hand-drawn players: a set of drawn poses that stands in the arena and always faces the camera.
   There is no drawing of the back yet, so from behind the 3D model is shown instead. */
const Art = (() => {
  const T = THREE, SETS = {"1": {"name": "cricky", "cols": 4, "rows": 4, "w": 608, "h": 672, "foot": 14, "tall": 611, "poses": {"idle": [0, 0], "idle2": [1, 0], "ready": [2, 0], "ready2": [3, 0], "wind": [0, 1], "reach": [1, 1], "release": [2, 1], "follow": [3, 1], "reset": [0, 2], "cheer": [1, 2], "jump": [2, 2], "sad": [3, 2], "clap": [0, 3]}}}, DIR = 'people/', tex = {};
  const load = () => Promise.all(Object.values(SETS).map(s => new Promise(r => { const i = new Image(); i.onload = () => { const t = tex[s.name] = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; t.userData = { shared: 1 }; r(); }; i.onerror = r; i.src = DIR + 'art_' + s.name + '.webp'; })));
  const has = c => !!(c && !c.face && SETS[c.art] && tex[SETS[c.art].name]), icon = c => DIR + 'art_' + SETS[c.art].name + '_icon.webp';
  function add(root, body, cfg, tall) {                      // tall: height of the 3D model, so both versions are the same size
    const s = SETS[cfg.art], k = tall / s.tall, g = new T.PlaneGeometry(s.w * k, s.h * k); g.translate(0, (s.h / 2 - s.foot) * k, 0);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: tex[s.name], transparent: true, alphaTest: 0.3, toneMapped: false, side: T.DoubleSide })), h = new T.Group(); m.renderOrder = 2; h.add(m); h.visible = false; root.add(h);
    root.userData.art = { s, h, m, body, name: '', t: 0, at: '' }; show(root.userData.art, 'idle');
  }
  function show(a, p) { if (a.at === p) return; a.at = p; const [c, r] = a.s.poses[p], uv = a.m.geometry.attributes.uv, x0 = c / a.s.cols, x1 = (c + 1) / a.s.cols, y1 = 1 - r / a.s.rows, y0 = 1 - (r + 1) / a.s.rows; uv.setXY(0, x0, y1); uv.setXY(1, x1, y1); uv.setXY(2, x0, y0); uv.setXY(3, x1, y0); uv.needsUpdate = true; }
  const SAME = { stand: 'idle', hold: 'idle', point: 'follow', wave: 'release', shush: 'ready', brush: 'ready2', look: 'idle2', shrug: 'idle2', yawn: 'sad', bow: 'sad', nope: 'sad', laugh: 'cheer', sit: 'idle', sitlean: 'idle' };
  function pose(root, name, dt, k) {
    const a = root.userData.art; if (!a) return; if (a.name !== name) { a.name = name; a.t = 0; } a.t += dt; const t = a.t, beat = (n, d) => (t / d | 0) % n; let p = SAME[name] || 'idle', hop = 0, sq = 1 + Math.sin(root.userData.t * 2) * 0.006, lean = 0;
    if (name === 'stand' || name === 'hold') p = beat(5, 1.3) === 4 ? 'idle2' : 'idle';
    else if (name === 'aim') { p = 'ready'; sq = 1 + Math.sin(t * 3) * 0.008; }
    else if (name === 'throw') p = k < 0.45 ? 'wind' : k < 0.97 ? 'reach' : k < 1.35 ? 'release' : 'follow';
    else if (name.startsWith('party')) { const u = t % 1.5; if (u < 0.85) { p = 'jump'; hop = Math.abs(Math.sin(u / 0.85 * Math.PI * 2)) * 0.13; } else p = 'cheer'; }
    else if (name === 'clap') { p = 'clap'; hop = Math.abs(Math.sin(t * 9)) * 0.012; }
    else if (name === 'laugh') hop = Math.abs(Math.sin(t * 10)) * 0.018;
    show(a, p); a.m.position.y = hop; a.m.scale.set(2 - sq, sq, 1); a.m.rotation.z = lean;
  }
  const v = new T.Vector3(); function face(root, cam) {      // turn the drawing to this camera, or use the model when it is seen from behind
    const a = root.userData.art; if (!a) return; const dx = cam.position.x - root.position.x, dz = cam.position.z - root.position.z, l = Math.hypot(dx, dz) || 1, r = root.rotation.y, front = (-Math.sin(r) * dx - Math.cos(r) * dz) / l, on = front > -0.1 && a.name !== 'bump' && a.name !== 'walk';
    a.h.visible = on; a.body.visible = !on; if (on) a.h.rotation.y = Math.atan2(dx, dz) - r;
  }
  return { SETS, load, has, icon, add, pose, face };
})();

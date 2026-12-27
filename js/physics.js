/* Cornhole physics. Units: metres, seconds, kilograms.
   Each bag is a 6x6 cloth of linked masses (position-based dynamics), so it bends,
   drapes over edges, shoves other bags and folds through the hole.
   Thrower faces -z. Regulation sizes: 27 ft between boards, 2x4 ft deck, 6 in hole, 16 oz bags. */
const Phys = (() => {
  const N = 6, NP = N * N, SIZE = 0.152, GAP = SIZE / (N - 1);
  const H = 1 / 480, G = 9.81, R = 0.016, D = 0.0325;
  const DRAG = 0.0105;                       // 0.5*rho*Cd*A/m for a flat 16 oz bag
  const TH = Math.asin(0.205 / 1.22);
  const B = { L: 1.22, W: 0.61, z0: -8.23, y0: 0.1, sin: Math.sin(TH), cos: Math.cos(TH),
    holeS: 1.22 - 0.2286, holeR: 0.0762, T: 0.019 };
  const MU = { stick: 0.57, slick: 0.46, ground: 0.9, bag: 0.6 };
  const TWO = 0.93, CARRY = 1, AIR = 0.35, HOPK = 0.8, SKIP = 1.4, KEEP = 0.19, DRAG_T = 0.8, DRAG_MU = 0.3, DRAG_PULL = 9, DRAG_R = 0.42;   // a bag being dragged slips on the deck and is drawn to a nearby hole

  // links: [a, b, rest, stiffness]
  const LINKS = [];
  const id = (i, j) => i * N + j;
  const link = (a, b, r, k) => LINKS.push([a, b, r, k]);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    if (i + 1 < N) link(id(i, j), id(i + 1, j), GAP, 0.9);
    if (j + 1 < N) link(id(i, j), id(i, j + 1), GAP, 0.9);
    if (i + 1 < N && j + 1 < N) {
      link(id(i, j), id(i + 1, j + 1), GAP * Math.SQRT2, 0.25);
      link(id(i + 1, j), id(i, j + 1), GAP * Math.SQRT2, 0.25);
    }
    if (i + 2 < N) link(id(i, j), id(i + 2, j), GAP * 2, 0.012);
    if (j + 2 < N) link(id(i, j), id(i, j + 2), GAP * 2, 0.012);
  }

  // board coordinates: s = distance up the deck, h = height above the deck
  const toBoard = (x, y, z) => {
    const dy = y - B.y0, dz = z - B.z0;
    return [x, dy * B.sin - dz * B.cos, dy * B.cos + dz * B.sin];
  };
  const toWorld = (x, s, h) => [x, B.y0 + s * B.sin + h * B.cos, B.z0 - s * B.cos + h * B.sin];

  function makeBag(o) {
    return Object.assign({ owner: 0, p: new Float64Array(NP * 3), q: new Float64Array(NP * 3), v: new Float64Array(NP * 3),
      stickDown: true, mu: 0, mass: 1, power: null, curve: 0, landed: false, ground: false, asleep: false, still: 0,
      inHole: false, age: 0, c: [0, 0, 0], sp: 0, up: 1, hit: 0, tow: 0 }, o);
  }

  /* throw spec: {from:[x,y,z], vel:[x,y,z], bank, nose, spin} */
  function launch(bag, t) {
    const [vx, , vz] = t.vel, yaw = Math.atan2(-vx, -vz);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cb = Math.cos(t.bank || 0), sb = Math.sin(t.bank || 0);
    const cn = Math.cos(t.nose || 0), sn = Math.sin(t.nose || 0), w = t.spin || 0, tb = t.tumble || 0;      // tumble: end-over-end topspin, rad/s
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const k = id(i, j) * 3;
      const place = (x, z) => {
        let y = -z * sn, zz = z * cn;                       // nose up
        const x2 = x * cb - y * sb, y2 = x * sb + y * cb;   // bank
        return [x2 * cy + zz * sy, y2, -x2 * sy + zz * cy];
      };
      const lx = (j - (N - 1) / 2) * GAP, lz = (i - (N - 1) / 2) * GAP;
      const a = place(lx, lz), s = place(lz * w, -lx * w);
      if (tb) { const ux = -tb * cy, uz = tb * sy; s[0] += -uz * a[1]; s[1] += uz * a[0] - ux * a[2]; s[2] += ux * a[1]; }
      for (let d = 0; d < 3; d++) {
        bag.p[k + d] = bag.q[k + d] = t.from[d] + a[d];
        bag.v[k + d] = t.vel[d] + s[d];
      }
    }
    measure(bag);
  }

  function measure(b) {
    let x = 0, y = 0, z = 0, vx = 0, vy = 0, vz = 0;
    for (let i = 0; i < NP * 3; i += 3) { x += b.p[i]; y += b.p[i + 1]; z += b.p[i + 2]; vx += b.v[i]; vy += b.v[i + 1]; vz += b.v[i + 2]; }
    b.c = [x / NP, y / NP, z / NP]; b.vc = [vx / NP, vy / NP, vz / NP]; b.sp = Math.hypot(...b.vc);
    // which face looks up: diagonal cross product
    const p = b.p, A = 0, C = id(N - 1, N - 1) * 3, E = id(0, N - 1) * 3, F = id(N - 1, 0) * 3;
    const ax = p[C] - p[A], az = p[C + 2] - p[A + 2], bx = p[E] - p[F], bz = p[E + 2] - p[F + 2];
    b.up = az * bx - ax * bz >= 0 ? 1 : -1;
  }

  function world() { return { bags: [], wind: [0, 0, 0], holeR: B.holeR, t: 0, events: [] }; }
  function clone(w) {
    return { wind: w.wind.slice(), holeR: w.holeR, t: 0, events: [], bags: w.bags.map(b => Object.assign({}, b,
      { p: b.p.slice(), q: b.q.slice(), v: b.v.slice(), c: b.c.slice() })) };
  }

  const n = [0, 0, 0];
  function contact(b, k, depth, mu) {          // push out along n, then Coulomb friction
    const p = b.p, q = b.q;
    p[k] += n[0] * depth; p[k + 1] += n[1] * depth; p[k + 2] += n[2] * depth;
    let dx = p[k] - q[k], dy = p[k + 1] - q[k + 1], dz = p[k + 2] - q[k + 2];
    const dn = dx * n[0] + dy * n[1] + dz * n[2];
    dx -= dn * n[0]; dy -= dn * n[1]; dz -= dn * n[2];
    const l = Math.hypot(dx, dy, dz); if (l < 1e-9) return;
    const f = Math.min(1, mu * depth / l);
    p[k] -= dx * f; p[k + 1] -= dy * f; p[k + 2] -= dz * f;
  }

  function collideStatic(w, b) {
    const p = b.p, q = b.q, W2 = B.W / 2, face = (b.up > 0) === b.stickDown;
    const mu = b.collect ? 0.12 : b.ahead && !b.inHole && b === w.bags[w.bags.length - 1] ? Math.max(b.mu || 0, w.t - b.leanT < 0.05 && !b.ahead.inHole ? (b.drive ? 0.31 : LEAN) : b.drive ? 0.6 : SPENT) : (b.mu || (face ? MU.stick : MU.slick)) * (w.t < b.tow && b.mu < 2 ? DRAG_MU : 1);
    for (let k = 0; k < NP * 3; k += 3) {
      if (p[k + 1] < R) {
        if (!b.ground && !b.inHole) { b.ground = true; w.events.push({ type: 'ground', bag: b, v: b.sp }); }
        n[0] = 0; n[1] = 1; n[2] = 0; contact(b, k, R - p[k + 1], MU.ground);
      }
      if (p[k + 2] > B.z0 + 0.1 || p[k + 1] > 0.5) continue;
      const x = p[k], dy = p[k + 1] - B.y0, dz = p[k + 2] - B.z0;
      const s = dy * B.sin - dz * B.cos, h = dy * B.cos + dz * B.sin;
      if (Math.abs(x) > W2 + R || s < -R || s > B.L + R || h > R) continue;
      const qy = q[k + 1] - B.y0, qz = q[k + 2] - B.z0, qs = qy * B.sin - qz * B.cos, qh = qy * B.cos + qz * B.sin, qx = q[k];
      const inside = Math.abs(qx) <= W2 && qs >= 0 && qs <= B.L;
      if (qh > -B.T / 2 && inside) {                       // on the deck
        const hx = x, hs = s - B.holeS, rd = Math.hypot(hx, hs);
        if (rd >= w.holeR) {
          n[0] = 0; n[1] = B.cos; n[2] = B.sin;
          if (!b.landed) { b.landed = true; if (b.grab) b.kill = b.grab; b.touch = !!(b.flip || b.kick || b.veer || b.drive); w.events.push({ type: 'land', bag: b, v: b.sp }); }
          contact(b, k, R - h, mu);
        } else {                                           // rounded rim of the hole
          const dr = rd - w.holeR, l = Math.hypot(dr, h);
          if (l < R && l > 1e-6) {
            const a = dr / l, c = h / l, ux = rd > 1e-6 ? hx / rd : 0, us = rd > 1e-6 ? hs / rd : 0;
            n[0] = a * ux; const ns = a * us;
            n[1] = ns * B.sin + c * B.cos; n[2] = -ns * B.cos + c * B.sin;
            contact(b, k, (R - l) * 0.8, 0.22);
          }
        }
      } else if (h < 0) {
        if (inside) {                                      // underneath: stay in the box
          const rd = Math.hypot(x, s - B.holeS);
          if (h > -B.T - R && rd > w.holeR - R) {
            if (rd < w.holeR + 0.03) {                     // throat of the hole
              const e = rd - (w.holeR - R), ux = x / rd, us = (s - B.holeS) / rd;
              n[0] = -ux; n[1] = -us * B.sin; n[2] = us * B.cos; contact(b, k, e, 0.15);
            } else { n[0] = 0; n[1] = -B.cos; n[2] = -B.sin; contact(b, k, h + B.T + R, 0.2); }
          }
          if (Math.abs(x) > W2 - 0.03) { n[0] = -Math.sign(x); n[1] = n[2] = 0; contact(b, k, Math.abs(x) - W2 + 0.03, 0.4); }
          if (s > B.L - 0.03) { n[0] = 0; n[1] = -B.sin; n[2] = B.cos; contact(b, k, s - B.L + 0.03, 0.4); }
        } else if (h < -0.004) {                           // outside faces of the frame
          if (qs < 0) { n[0] = 0; n[1] = -B.sin; n[2] = B.cos; contact(b, k, s + R, 0.5); }
          else if (Math.abs(qx) > W2) { n[0] = Math.sign(qx); n[1] = n[2] = 0; contact(b, k, W2 + R - Math.abs(x), 0.5); }
          else if (qs > B.L) { n[0] = 0; n[1] = B.sin; n[2] = -B.cos; contact(b, k, B.L + R - s, 0.5); }
        }
      }
    }
  }

  /* A hit on the side of a bag: it goes away from the point of contact and the bag that hit it comes off the other way, like the real thing.
     A square hit from a slide is left to the push further down. Returns the hit while the two are still in contact. */
  const BOUNCE = 0.42, SQUARE = 0.055, moves = q => q.landed && !q.inHole && !q.ground && !q.gone && !q.power && !q.roll && !q.sat && !q.perch && !q.under && !q.collect && !q.keep && !q.imp && !q.air2;
  function glance(w, a, b) {
    if (a.gl === b || b.gl === a) return { old: true }; const last = w.bags[w.bags.length - 1], m = (a === last || a.struck) && moves(a) && a.sp > b.sp ? a : (b === last || b.struck) && moves(b) ? b : null; if (!m || m.sp < 0.35) return null;
    const o = m === a ? b : a; if (!moves(o) || o.shoved || o.sp > m.sp * 0.6 || m.shoved || m.n && !m.gl) return null;
    const [mx, ms, mh] = toBoard(...m.c), [ox, os, oh] = toBoard(...o.c); if (Math.abs(mh - oh) > 0.02) return null;
    const vx = m.vc[0] - o.vc[0], vs = (m.vc[1] - o.vc[1]) * B.sin - (m.vc[2] - o.vc[2]) * B.cos, v = Math.hypot(vx, vs), dx = ox - mx, ds = os - ms; if (v < 0.35 || dx * vx + ds * vs <= 0) return null;
    const off = (dx * vs - ds * vx) / v; if (m.plow === 1 && !m.struck && Math.abs(off) < (m.drive ? 0.07 : SQUARE)) return null;
    const sn = Math.max(-0.94, Math.min(0.94, off / 0.155)), cn = Math.sqrt(1 - sn * sn), ux = vx / v, us = vs / v;
    return { m, o, nx: ux * cn + us * sn, ns: us * cn - ux * sn, vn: v * cn, sn };
  }
  function kickTo(b, ax, as, spin) {                          // a change of speed across the deck, with a little turn
    for (let i = 0; i < NP * 3; i += 3) { const x = b.p[i] - b.c[0], z = b.p[i + 2] - b.c[2], vx = b.vc[0] + ax - z * spin, vy = b.vc[1] + as * B.sin, vz = b.vc[2] - as * B.cos + x * spin; b.q[i] = b.p[i] - vx * H; b.q[i + 1] = b.p[i + 1] - vy * H; b.q[i + 2] = b.p[i + 2] - vz * H; }
    b.asleep = false; b.still = 0;
  }
  const hanging = b => { let k = 0; for (let i = 0; i < NP * 3; i += 3) { const [x, s] = toBoard(b.p[i], b.p[i + 1], b.p[i + 2]); if (Math.hypot(x, s - B.holeS) < B.holeR * 0.95) k++; } return k > 4; };
  function collideBags(w, a, b) {
    const dx = a.c[0] - b.c[0], dy = a.c[1] - b.c[1], dz = a.c[2] - b.c[2];
    if (dx * dx + dy * dy + dz * dz > 0.0625) return;
    const un = a.under && !a.inHole ? a : b.under && !b.inHole ? b : null;         // Bar of soap: slips underneath whatever is in the way and never slows down
    if (un) {
      const o = un === a ? b : a; if (o.under || o.inHole || o.gone || o.slipped || Math.hypot(dx, dz) > 0.15 || Math.abs(dy) > 0.075) return;
      o.slipped = true; o.asleep = false; o.still = 0;
      if (!un.spent && (un.any || o.owner !== un.owner)) { const ex = o.c[0] - un.c[0], sd = Math.abs(ex) > 0.02 ? Math.sign(ex) : o.c[0] < 0 ? -1 : 1; un.spent = true; o.imp = [sd * 2.7, 2.7, 0.7]; o.ghost = w.t + 0.45; w.events.push({ type: 'under', bag: un, other: o, v: 5 }); }
      else o.hop = 0.95; return;
    }
    const pl = q => q.plow && (q.landed || q.plow === 1 && q.hit) && !q.inHole && !q.keep, pw = pl(a) && a.plow === 1 ? a : pl(b) && b.plow === 1 ? b : pl(a) && pl(b) ? (a.c[2] > b.c[2] ? a : b) : pl(a) ? a : pl(b) ? b : null, po = pw === a ? b : a;   // a slick slide shoves bags straight ahead of it
    const mg = a.power === 'magnet' && !a.inHole ? a : b.power === 'magnet' && !b.inHole ? b : null, mo = mg === a ? b : a;   // Magnet pulls its own bag only: it slips past a bag off to the side, and pushes one only when it sits squarely in the lane
    let slip = false; if (mg && !mo.shoved && !mo.inHole) { const [mx, ms] = toBoard(...mg.c), [ox, os] = toBoard(...mo.c); slip = mo.brush || !(Math.abs(ox) < 0.1 && Math.abs(ox - mx) < 0.075 && os > ms); if (slip) mo.brush = true; }
    const gl = !mg && !un ? glance(w, a, b) : null, plow = !gl && !slip && pw && pw.sp > 0.12 && (po.shoved || pw.sp > 0.4);
    const rl = (a.roll || a.sat) && !a.inHole ? a : (b.roll || b.sat) && !b.inHole ? b : null, ro = rl && (rl === a ? b : a), pin = !!rl && !ro.inHole;   /* the bag underneath holds still */          // a rolling bag climbs over the one in its way instead of shoving it
    const p = a.p, r = b.p, wa = 1 / a.mass / (rl === b ? 4000 : 1) / (plow && pw === a ? 40 : slip && mo === a ? 14 : 1), wb = 1 / b.mass / (rl === a ? 4000 : 1) / (plow && pw === b ? 40 : slip && mo === b ? 14 : 1), sa = wa / (wa + wb), sb = wb / (wa + wb);
    const mu = Math.min(a.mu || 1, b.mu || 1, 1) * MU.bag * (rl ? rl.sat || rl.perch ? 1 : 0.2 : plow || slip ? 0 : gl ? 0.15 : 1); let touched = false;
    for (let i = 0; i < NP * 3; i += 3) {
      const x = p[i], y = p[i + 1], z = p[i + 2];
      if (Math.abs(x - b.c[0]) > 0.14 || Math.abs(z - b.c[2]) > 0.14) continue;
      for (let j = 0; j < NP * 3; j += 3) {
        const ex = p[i] - r[j]; if (ex > D || ex < -D) continue;
        const ez = p[i + 2] - r[j + 2]; if (ez > D || ez < -D) continue;
        const ey = p[i + 1] - r[j + 1], d2 = ex * ex + ey * ey + ez * ez;
        if (d2 >= D * D || d2 < 1e-12) continue;
        let d = Math.sqrt(d2), pen = (D - d) * 0.5, nx = ex / d, ny = ey / d, nz = ez / d; if (plow) { const f = Math.hypot(ex, ez) || 1e-6; nx = ex / f; ny = 0; nz = ez / f; }
        if (pin) { const u = (rl === a ? 1 : -1), f = Math.hypot(nx * 0.25, 1, nz * 0.25); nx = nx * 0.25 / f; nz = nz * 0.25 / f; ny = u / f; }      // lifted up and over, never into its side
        touched = true;
        // relative slip
        let tx = (p[i] - a.q[i]) - (r[j] - b.q[j]), ty = (p[i + 1] - a.q[i + 1]) - (r[j + 1] - b.q[j + 1]), tz = (p[i + 2] - a.q[i + 2]) - (r[j + 2] - b.q[j + 2]);
        const tn = tx * nx + ty * ny + tz * nz; tx -= tn * nx; ty -= tn * ny; tz -= tn * nz;
        const tl = Math.hypot(tx, ty, tz), f = tl > 1e-9 ? Math.min(1, mu * pen / tl) : 0;
        p[i] += (nx * pen - tx * f) * sa; p[i + 1] += (ny * pen - ty * f) * sa; p[i + 2] += (nz * pen - tz * f) * sa;
        r[j] -= (nx * pen - tx * f) * sb; r[j + 1] -= (ny * pen - ty * f) * sb; r[j + 2] -= (nz * pen - tz * f) * sb;
      }
    }
    if (touched) for (const [m, o] of [[a, b], [b, a]]) {
      if (m.spent || o.inHole || o.gone || m.inHole) continue;
      if (m.power === 'push') { m.spent = true; m.collect = o.collect = w.t; w.events.push({ type: 'collect', bag: m, other: o, v: 3 }); }           // Push: gathers the bag it hits, and both ride into the hole
      if (m.power === 'knockout') blast(w, m);                  // it came down on a bag
    }
    if (touched && gl && !gl.old) {
      const { m, o, nx: gx, ns: gs, vn, sn } = gl, j = Math.min(1.25, vn * (1 + BOUNCE) / 2); kickTo(o, gx * j, gs * j, sn * 3.5); { const ax = -gx * j, as = -gs * j, l = m.sp || 1, tx = m.vc[0] / l, ts = (m.vc[1] * B.sin - m.vc[2] * B.cos) / l, f = -(ax * tx + as * ts) * 0.35; kickTo(m, ax + tx * f, as + ts * f, sn * 2.5); m.mu = Math.min(m.mu || 0.4, 0.4); }   /* it keeps some of its run, so a bag can be banked in off another */ o.gl = m; o.struck = true; o.mu = Math.min(o.mu || 0.44, 0.44); m.bounced = true;
      const p1 = toBoard(...m.c), p2 = toBoard(...o.c); w.events.push({ type: 'glance', bag: m, other: o, v: vn, at: [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2] });
    }
    if (touched && slip) { const [mx, ms] = toBoard(...mg.c), [ox, os] = toBoard(...mo.c); mg.by = [mx - ox, ms - os, w.t]; }
    if (touched && pin) rl.lift = w.t;
    if (touched && pin && rl.roll && !rl.hopped && !rl.perch) { const f = rl.vc[1] * B.sin - rl.vc[2] * B.cos; if (f < (rl.soft ? 5.6 : rl.tidy ? 0.25 : 1.7) && toBoard(...ro.c)[2] > -0.02 && ro.landed && !ro.ground) { rl.perch = ro; rl.perchT = w.t; rl.stiff = 0; } }   // not enough on it to get over: it rolls up and stays on top
    if (touched && rl && !rl.perch && !rl.sat) { if (!rl.hopped && rl.sp > 0.5) { rl.hopped = w.t; { const s0 = toBoard(...rl.c)[1], f = Math.max(0.8, rl.vc[1] * B.sin - rl.vc[2] * B.cos); rl.hop = Math.max(0.75, Math.min(rl.roll, HOPK * G * Math.max(0, B.holeS - s0) / f / 2)); } { const s0 = toBoard(...rl.c)[1], f = Math.max(0.8, rl.vc[1] * B.sin - rl.vc[2] * B.cos), g = Math.min(1, Math.max(0, B.holeS - s0) / AIR / f); rl.carry = [rl.vc[0] * g, f * g]; } } }
    if (touched && rl && rl.hopped && !rl.sat) { rl.over2 = w.t; }
    if (touched && plow) { po.pace = pw.sp; po.paceT = w.t; po.lead = pw; if (plain(pw)) { pw.leanT = w.t; pw.ahead = po; } }
    if (touched && plow && !po.shoved && po !== w.bags[w.bags.length - 1]) {   // one bag rides along; each one after that is a lot more to push
      const m = w.bags[w.bags.length - 1]; po.shoved = true; po.plow = 2; po.mu = Math.min(po.mu || 0.42, 0.42);   /* once it is moving, a parked bag loses its grip */ po.asleep = false; po.still = 0; m.n = (m.n || 0) + 1; if (m.drive && m.n === 1) m.gate = Math.sqrt(HOT * HOT + DEC * Math.max(0, B.holeS - toBoard(...m.c)[1]));   // the hit takes the extra speed out of it
     
      if (m.n > 1 && !m.greased) for (const q of w.bags) if (!q.inHole && (q === m || q.shoved && q !== po)) { for (let i = 0; i < NP * 3; i++) q.v[i] *= TWO; for (let i = 0; i < NP * 3; i++) q.q[i] = q.p[i] - (q.p[i] - q.q[i]) * TWO; measure(q); }
    }
    if (touched) {                                         // near the hole: a touched bag is shoved clear, unless it hangs over the hole and an airmail lands on it
      const m = w.bags[w.bags.length - 1];
      for (const [o, t] of [[a, b], [b, a]]) {
        if (o === m || gl || slip && o === mo || pin && o === ro || o.shoved || o.keep || o.collect || o.inHole || o.ground || o.gone || o.imp || t.power === 'push' || t.power === 'knockout') continue;
        const [x, s, h] = toBoard(...o.c), l = Math.hypot(x, s - B.holeS); if (l > 0.3 || h > 0.12 || h < -0.03) continue;
        if (t === m && m.air && (!m.landed || m.slid < 0.05) && hanging(o) && !(m.clear && behind(o))) { o.collect = m.collect = w.t; continue; }
        const [tx] = toBoard(...t.c), d = x - tx, sd = Math.abs(x) > 0.05 ? Math.sign(x) : Math.abs(d) > 0.012 ? Math.sign(d) : 1;
        o.keep = sd; o.asleep = false; o.still = 0;
      }
    }
    if (touched) {
      if (b.asleep && a.sp > 0.06 && !(pin && b === ro)) { b.asleep = false; b.still = 0; }
      if (a.asleep && b.sp > 0.06 && !(pin && a === ro)) { a.asleep = false; a.still = 0; }
      const rel = Math.hypot(a.vc[0] - b.vc[0], a.vc[2] - b.vc[2]);
      if (rel > 0.7 && w.t - Math.max(a.hit, b.hit) > 0.25) { a.hit = b.hit = w.t; w.events.push({ type: 'knock', bag: a, other: b, v: rel }); }
    }
  }

  // A plain slide that pushes a bag spends itself doing it: the bag ahead takes the ride and the thrown one stops close behind it.
  const HOT = 0.9, DEC = 9.5, LEAN = 0.45, SPENT = 1.15, plain = q => q.plow === 1 && !q.power && !q.greased;
  const SK = globalThis.__SK || [3, 0.95, 1.1, 2.7];           // how fast a block skids after it lands: less the more steeply it came down; slowest, fastest
  function step(w) {
    w.t += H;
    const live = w.bags;
    for (const b of live) {
      if (b.asleep || b.gone || b.sunk) continue;
      const v = b.v, p = b.p, q = b.q; b.age += H;
      const flying = !b.landed && !b.ground && !b.hit;
      let ax = 0, ay = -G, az = 0;
      if (flying) {
        const rx = b.vc[0] - w.wind[0], ry = b.vc[1], rz = b.vc[2] - w.wind[2], m = DRAG * Math.hypot(rx, ry, rz) / Math.sqrt(b.mass);
        ax = -m * rx + b.curve; ay -= m * ry; az = -m * rz;
      } else if (b.power === 'magnet' && !b.inHole) {
        const [x, s, h] = toBoard(...b.c), dx = -x, ds = B.holeS - s, l = Math.hypot(dx, ds);
        if (l < (b.by ? 0.85 : 0.6) && l > 0.004 && h > -0.03 && h < 0.2) {
          const a = 11.5, k = 5; let ux = dx / l, us = ds / l;
          if (b.by && w.t - b.by[2] < 0.06) {                 // a bag is in the way: go around it on the side nearer the hole
            const ol = Math.hypot(b.by[0], b.by[1]) || 1e-6, ox = b.by[0] / ol, os = b.by[1] / ol; if (ux * ox + us * os < 0.35) { b.side = b.side || (-os * ux + ox * us >= 0 ? 1 : -1); ux = -os * b.side * 1.1 + ox * 0.45; us = ox * b.side * 1.1 + os * 0.45; }
          }
          ax += ux * a - b.vc[0] * k;
          const as = us * a, vs = b.vc[1] * B.sin - b.vc[2] * B.cos;
          ay += (as - vs * k) * B.sin; az -= (as - vs * k) * B.cos;
        }
      }
      if (w.t < b.tow && b.mu < 2 && !b.inHole && !flying) {
        const [x, s, h] = toBoard(...b.c), dx = -x, ds = B.holeS - s, l = Math.hypot(dx, ds); if (l < DRAG_R && l > 0.004 && h > -0.03 && h < 0.12) { ax += dx / l * DRAG_PULL; ay += ds / l * DRAG_PULL * B.sin; az -= ds / l * DRAG_PULL * B.cos; }
      }
      if (b.power === 'push' && !b.collect && b.landed && !b.inHole) { const [x, s, h] = toBoard(...b.c); if (h < 0.1 && s > B.holeS - 0.42 && Math.abs(x) < 0.17) b.collect = w.t; }   // never sails past the hole
      const easy = w.bags[w.bags.length - 1], hard = plain(easy);
      if ((b.shoved || b.plow === 1 && b.n && (!hard || b.drive)) && !b.keep && !b.collect && !b.inHole && !flying && b.sp > 0.22) {   // a push that is still moving when it reaches the hole falls in: the rim gives way and the bags line up with it
        const [x, s, h] = toBoard(...b.c), dx = -x, ds = B.holeS - s, l = Math.hypot(dx, ds) || 1e-6, mv = easy.n || 1;
        if (h > -0.03 && h < 0.09 && l < (hard ? 0.2 : 0.26) && Math.abs(x) < (hard ? 0.11 : 0.17) && b.sp < 2.3) { const sp = Math.min(1.35, 0.4 + 4.4 * l), k = mv > 1 ? 7 : 12, vs = b.vc[1] * B.sin - b.vc[2] * B.cos, fx = (dx / l * sp - b.vc[0]) * k, fs = (ds / l * sp - vs) * k; ax += fx; ay += fs * B.sin; az -= fs * B.cos; }
      }
      if (b.tidy && b.landed && !b.inHole && !b.collect && !b.ground) {   // a perfect roll arrives with just enough left to reach the hole; it is never steered left or right
        const [x, s, h] = toBoard(...b.c), d = B.holeS - s, vs = b.vc[1] * B.sin - b.vc[2] * B.cos, m = d > 0 ? Math.sqrt(1.4 + 11 * d) : 0.35; if (h < 0.09 && vs > m) { const f = (vs - m) * 26; ay -= f * B.sin; az += f * B.cos; if (d < 0) ax -= b.vc[0] * 10; }
        if (h < 0.09 && Math.abs(x) > 0.13 && b.vc[0] * x > 0) ax -= b.vc[0] * 14;       // drifting toward the edge: it digs in and stays on the board
      }
      if (b.keep && !b.collect && !b.inHole && !flying) {  // slides off to the side of the hole instead of into it
        const [x, s, h] = toBoard(...b.c), l = Math.hypot(x, s - B.holeS) || 1e-6; if (h > -0.02 && h < 0.12 && l < KEEP) { const f = Math.min(1, (KEEP - l) / 0.05), ux = x / l * 0.5 + b.keep * 0.85, us = (s - B.holeS) / l * 0.6, k = 14, vs = b.vc[1] * B.sin - b.vc[2] * B.cos, fx = (ux * 0.85 * f - b.vc[0]) * k, fs = (us * 0.85 * f - vs) * k; ax += fx; ay += fs * B.sin; az -= fs * B.cos; }
      }
      if (b.under && b.landed && !b.collect && !b.inHole) {   // go under the best-placed bag on the way, then straight into the hole
        b.collect = w.t; let near = 9; const s0 = toBoard(...b.c)[1]; for (const o of live) { if (o === b || o.gone || o.inHole || o.ground || !o.landed || !(b.any || o.owner !== b.owner)) continue; const [x, s] = toBoard(...o.c), l = Math.hypot(x, s - B.holeS); if (s > s0 - 0.06 && l < near) { near = l; b.seek = live.indexOf(o) + 1; } }
      }
      if (b.collect && !b.inHole && !flying) {               // steer to the hole, easing off so the bag drops in instead of skipping over
        const [x, s, h] = toBoard(...b.c), tg = b.seek && !b.spent && w.t - b.collect < 1.2 ? toBoard(...live[b.seek - 1].c) : null, dx = (tg ? tg[0] : 0) - x, ds = (tg ? tg[1] : B.holeS) - s, l = Math.hypot(dx, ds) || 1e-6; if (h > -0.03 && h < 0.16) { const sp = tg ? 1.75 : Math.min(1.75, 0.35 + 4.2 * l), k = 16, vs = b.vc[1] * B.sin - b.vc[2] * B.cos, fx = (dx / l * sp - b.vc[0]) * k, fs = (ds / l * sp - vs) * k; ax += fx; ay += fs * B.sin; az -= fs * B.cos; }
      }
      if (b.perch && !b.inHole) {                            // settling on top of the bag it rolled onto
        const [x, s, h] = toBoard(...b.c), [px, ps, ph] = toBoard(...b.perch.c), dx = px - x, ds = ps - s, l = Math.hypot(dx, ds) || 1e-6, sp = Math.min(1.3, 5 * l), k = 22, vs = b.vc[1] * B.sin - b.vc[2] * B.cos, fx = (dx / l * sp - b.vc[0]) * k, fs = (ds / l * sp - vs) * k, up = l > 0.05 && h < ph + 0.045 ? 14 : 0;
        ax += fx; ay += fs * B.sin + up; az -= fs * B.cos; if (l < 0.035 && b.sp < 0.35 || w.t - b.perchT > 1.2) { b.perch = null; b.roll = 0; b.sat = true; }
      }
      if (b.stiff && !flying) b.stiff = Math.max(0, b.stiff - H * (b.sp < 0.7 ? 6 : 0.55));   // a rolling bag slumps as it slows
      if (b.skid && !b.greased && b.landed && !b.inHole && !b.collect && !b.keep && b.power !== 'magnet' && b.sp > SKIP) { const [x, s, h] = toBoard(...b.c); if (h > -0.01 && Math.hypot(x, s - B.holeS) < 0.2) ay += G * 0.85 * Math.min(1, (b.sp - SKIP) / 0.7); }   // too hot: a fast slide skips across the hole
      if (b.skate && flying) b.skate = [b.vc[1] * B.sin - b.vc[2] * B.cos, -(b.vc[1] * B.cos + b.vc[2] * B.sin), b.vc[0]];
      const damp = flying ? 0 : b.stiff ? 0.0008 : 0.012;               // fill shifting inside the bag soaks up energy
      for (let i = 0; i < NP * 3; i += 3) {
        v[i] += ax * H; v[i + 1] += ay * H; v[i + 2] += az * H;
        if (damp) for (let d = 0; d < 3; d++) v[i + d] += (b.vc[d] - v[i + d]) * damp;
        q[i] = p[i]; q[i + 1] = p[i + 1]; q[i + 2] = p[i + 2];
        p[i] += v[i] * H; p[i + 1] += v[i + 1] * H; p[i + 2] += v[i + 2] * H;
      }
      if (!flying && !b.inHole && b.landed) {           // most of the bag is over the hole: let it fold up and drop instead of hanging on the rim
        const [x, s, h] = toBoard(...b.c), l = Math.hypot(x, s - B.holeS); b.over = !b.keep && l < w.holeR * 0.92 && h < 0.09 && b.sp < 1.6 ? (b.over || 0) + H : 0;
        if (b.over > 0.05) { for (let i = 0; i < NP * 3; i += 3) { p[i] += -x * 6 * H * H * 60; p[i + 1] -= 9 * H * H; } b.sq = Math.max(0.55, (b.sq || 1) - H * 2.2); } else if (b.sq < 1) b.sq = Math.min(1, b.sq + H * 3);
      } else if (b.sq < 1 && b.sunk) b.sq = 1;
      if (!flying && b.landed && !b.inHole && !b.stiff && !b.keep && !(b.skid && !b.greased && b.sp > SKIP)) {    // cloth with nothing under it droops into the hole
        const [cx, cs] = toBoard(...b.c); if (Math.hypot(cx, cs - B.holeS) < 0.19) for (let i = 0; i < NP * 3; i += 3) { const [x, s, h] = toBoard(p[i], p[i + 1], p[i + 2]); if (h < 0.06 && Math.hypot(x, s - B.holeS) < w.holeR * 0.92) p[i + 1] -= 9 * H * H; }
      }
      const sq = b.sq || 1;
      for (let it = 0; it < 2; it++) for (const [a, c, rest, k] of LINKS) {
        const i = a * 3, j = c * 3, dx = p[i] - p[j], dy = p[i + 1] - p[j + 1], dz = p[i + 2] - p[j + 2];
        const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9, g = (l - rest * sq) / l * 0.5 * (b.stiff && k < 0.5 ? k + (0.8 - k) * b.stiff : k);
        p[i] -= dx * g; p[i + 1] -= dy * g; p[i + 2] -= dz * g; p[j] += dx * g; p[j + 1] += dy * g; p[j + 2] += dz * g;
      }
    }
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const a = live[i], b = live[j];
      if ((a.ghost > w.t || b.ghost > w.t)) continue;
      if (!(a.asleep && b.asleep) && !a.gone && !b.gone && !a.sunk && !b.sunk) collideBags(w, a, b);
    }
    for (const b of live) {
      if (b.gone || b.sunk) continue;
      if (b.inHole && (b.sink = (b.sink || 0) + H) > 0.55) { b.sunk = b.asleep = true; b.q.set(b.p); b.v.fill(0); b.vc = [0, 0, 0]; b.sp = 0; continue; }   // clears the hole for the next bag
      if (b.asleep) { b.p.set(b.q); continue; }
      collideStatic(w, b);
      const v = b.v, p = b.p, q = b.q;
      for (let i = 0; i < NP * 3; i++) { v[i] = (p[i] - q[i]) / H; if (v[i] > 14) v[i] = 14; else if (v[i] < -14) v[i] = -14; }
      measure(b);
      if (b.shoved && !b.inHole) {                         // rides straight ahead of the bag pushing it: same direction, never faster, and without picking up its spin
        const f = b.sp > b.pace ? b.pace / b.sp : 1, near = w.t - b.paceT < 0.04 && b.lead && !b.lead.inHole, lx = near ? b.lead.vc[0] : b.vc[0]; for (let i = 0; i < NP * 3; i += 3) for (let d = 0; d < 3; d++) { const c = (d ? b.vc[d] : lx) * f; v[i + d] = c + (v[i + d] - b.vc[d]) * f * 0.9; } measure(b);
      }
      if (b.carry && !b.inHole && w.t - b.over2 < 0.05 && w.t - b.hopped < 0.6) {   // rolling over a bag: keeps its line and speed instead of being stopped by it
        const [cx, cs] = b.carry, vx = b.vc[0], vs = b.vc[1] * B.sin - b.vc[2] * B.cos, dx = (cx * CARRY - vx) * 0.12, ds = (cs * CARRY - vs) * 0.12; for (let i = 0; i < NP * 3; i += 3) { v[i] += dx; v[i + 1] += ds * B.sin; v[i + 2] -= ds * B.cos; } measure(b);
      }
      if (b.by && b.power === 'magnet' && !b.inHole && w.t - b.by[2] < 0.03) {      // a soft brush: no bouncing back off the bag it is passing
        const ol = Math.hypot(b.by[0], b.by[1]) || 1e-6, ox = b.by[0] / ol, os = b.by[1] / ol, vs = b.vc[1] * B.sin - b.vc[2] * B.cos, out = b.vc[0] * ox + vs * os, d = out > 0.12 ? 0.12 - out : 0; for (let i = 0; i < NP * 3; i += 3) { v[i] += ox * d; v[i + 1] += os * d * B.sin; v[i + 2] -= os * d * B.cos; for (let e = 0; e < 3; e++) v[i + e] = b.vc[e] + (v[i + e] - b.vc[e]) * 0.9 + (e === 0 ? ox * d * 0.1 : e === 1 ? os * d * B.sin * 0.1 : -os * d * B.cos * 0.1); } measure(b);
      }
      if (b.lift && w.t - b.lift < 0.02 && !b.inHole) { const h = b.vc[1] * B.cos + b.vc[2] * B.sin, d = h > 0.8 ? 0.8 - h : 0; if (d) { for (let i = 0; i < NP * 3; i += 3) { v[i + 1] += d * B.cos; v[i + 2] += d * B.sin; } measure(b); } }   // climbs over without popping into the air
      if (b.kill) { for (let i = 0; i < NP * 3; i++) v[i] = b.vc[i % 3] + (v[i] - b.vc[i % 3]) * (1 - b.kill); b.kill = 0; }   // the deck grabs the edge and eats some spin
      if (b.skate && b.landed && !b.inHole) {              // a block shot: the fill takes the hit, the bag keeps some of its speed and skids forward until the cloth grabs. A flat throw skids farther than a high one
        const vs = b.vc[1] * B.sin - b.vc[2] * B.cos, vn = b.vc[1] * B.cos + b.vc[2] * B.sin, d = b.skate, vt = d[0], to = Math.max(SK[2], Math.min(SK[3], SK[0] - SK[1] * d[1] / Math.max(0.5, vt))), f = vt > 0.1 ? Math.min(1, to / vt) : 1, ts = vt * f, tx = d[2] * f, un = Math.max(vn, -0.35);
        for (let i = 0; i < NP * 3; i += 3) { const wx = (v[i] - b.vc[0]) * 0.4, wy = (v[i + 1] - b.vc[1]) * 0.4, wz = (v[i + 2] - b.vc[2]) * 0.4; v[i] = tx + wx; v[i + 1] = ts * B.sin + un * B.cos + wy; v[i + 2] = -ts * B.cos + un * B.sin + wz; } b.skate = 0; measure(b);
      }
      if (b.touch) {                                       // the loaded back edge (or the low side of a cut) digs in
        if (b.veer) { const vs = b.vc[1] * B.sin - b.vc[2] * B.cos, dv = vs * b.veer; for (let i = 0; i < NP * 3; i += 3) v[i] += dv; }   // an angled slide turns across the board as it lands
        if (b.drive) { const vs = b.vc[1] * B.sin - b.vc[2] * B.cos, dv = vs * 0.3 * b.drive; for (let i = 0; i < NP * 3; i += 3) { v[i] += b.vc[0] * 0.3 * b.drive; v[i + 1] += dv * B.sin; v[i + 2] -= dv * B.cos; } }   // thrown over 100: it drives through whatever is in front of it
        b.touch = false; const f = b.flip || 0, kx = b.kick || 0; for (let i = 0; i < NP * 3; i += 3) { v[i] += kx; v[i + 1] += f * (p[i + 2] - b.c[2]); v[i + 2] -= f * (p[i + 1] - b.c[1]); }
      }
      if (b.gate && w.t - b.landT > 0.03) { const f = Math.min(2.2, b.gate / Math.max(0.3, b.sp)); for (let i = 0; i < NP * 3; i++) v[i] *= f; b.gate = 0; measure(b); if (b.ahead) b.ahead.pace = b.sp; }   // a drive settles to the speed that carries both bags to the hole
      if (b.imp) { const [ix, iy, iz] = b.imp, sp = ix || iz ? 8 : 0; for (let i = 0; i < NP * 3; i += 3) { v[i] = ix - (p[i + 2] - b.c[2]) * sp; v[i + 1] = iy; v[i + 2] = iz + (p[i] - b.c[0]) * sp; } b.imp = null; measure(b); }
      if (b.hop) { for (let i = 1; i < NP * 3; i += 3) v[i] += b.hop; b.hop = 0; }
      if (b.clear && b.inHole) { b.clear = false; const L = w.bags.filter(o => o !== b && behind(o)); fling(w, b, L); if (L.length) w.events.push({ type: 'clear', bag: b, others: L, v: 9 }); }      // And 1: in it goes, and everything behind the hole is knocked off
      if (b.power === 'knockout' && !b.spent && b.landT) blast(w, b);
      if (b.fire && !b.burnt && b.landT) ember(w, b);
      if (b.power === 'boom' && !b.boomed && b.landT && w.t - b.landT > 0.15) { b.boomed = true; boom(w, b); w.events.push({ type: 'boom', bag: b, v: 6 }); }
      if (!b.inHole) {
        const [x, s, h] = toBoard(...b.c);
        if (h < -0.03 && Math.abs(x) < B.W / 2 && s > 0.3 && s < B.L && b.landed) { b.inHole = true; w.events.push({ type: 'hole', bag: b, v: b.sp, clean: b.slid < 0.12 }); }
        if (b.landed && b.at === undefined) { b.at = s; b.slid = 0; b.landT = w.t; }
        if (b.landed) b.slid = Math.abs(s - b.at);
      }
      if (b.age > 0.3 && b.sp < 0.018 && (b.landed || b.ground || b.hit)) { b.still += H; if (b.still > 0.3) { b.asleep = true; b.q.set(b.p); b.v.fill(0); b.vc = [0, 0, 0]; b.sp = 0; } } else b.still = 0;
      if (b.c[1] < -1 || Math.abs(b.c[0]) > 12) b.gone = true;
    }
  }

  const settled = w => w.bags.every(b => b.asleep || b.gone || b.sunk);

  /* Solve the release velocity that lands on deck point (x, s) at a given loft. */
  function solve(from, tx, ts, loft, curve = 0, mass = 1) {
    const [, gy, gz] = toWorld(0, ts, R), tan = Math.tan(loft), K = DRAG / Math.sqrt(mass);
    let v = 9, vx = 0, out;
    for (let it = 0; it < 14; it++) {
      const fly = (sp, side) => {
        let x = from[0], y = from[1], z = from[2], a = side, c = -sp * Math.cos(loft), b = sp * Math.sin(loft);
        for (let i = 0; i < 1500; i++) {
          const m = K * Math.hypot(a, b, c);
          a += (-m * a + curve) * H; b += (-G - m * b) * H; c += -m * c * H; x += a * H; y += b * H; z += c * H;
          if (b < 0 && y <= gy + (gz - z) * Math.tan(TH)) return [x, z, i * H];
        }
        return [x, z, 3];
      };
      const [x, z, T] = fly(v, vx), z2 = fly(v + 0.02, vx)[1];
      const dv = (gz - z) / ((z2 - z) / 0.02 || -1);
      v = Math.max(5, Math.min(16, v + Math.max(-2, Math.min(2, dv)))); vx += (tx - x) / T * 1.03;
      out = T; if (Math.abs(gz - z) < 0.002 && Math.abs(tx - x) < 0.002) break;
    }
    return { vel: [vx, v * Math.sin(loft), -v * Math.cos(loft)], T: out };
  }
  function arc(from, vel, curve, T, count) {
    const pts = []; let [x, y, z] = from, [a, b, c] = vel; const every = Math.max(1, Math.floor(T / H / count));
    for (let i = 0; i * H < T; i++) {
      if (i % every === 0) pts.push([x, y, z]);
      const m = DRAG * Math.hypot(a, b, c); a += (-m * a + curve) * H; b += (-G - m * b) * H; c += -m * c * H; x += a * H; y += b * H; z += c * H;
    }
    return pts;
  }
  const points = b => b.inHole ? 3 : (b.landed && !b.ground && !b.gone) ? 1 : 0;
  /* Knockout: where it lands, every bag inside the circle is thrown off the board, whoever's it is. The thrown bag stops dead. */
  const BLAST = 0.22, near = (x, s, o) => { if (!o.landed || o.inHole || o.ground || o.gone) return false; const [a, b] = toBoard(...o.c); return Math.hypot(a - x, b - s) < BLAST + 0.05; };   // a bag counts once a good part of it is inside
  function blast(w, m) {
    if (m.spent) return; let [x, s] = toBoard(...m.c); if (m.spot && Math.hypot(m.spot[0] - x, m.spot[1] - s) < 0.25) [x, s] = m.spot;   // the circle is where it was drawn
    const hit = w.bags.filter(o => o !== m && near(x, s, o)); m.spent = true; m.imp = [0, -0.4, 0]; m.mu = 3;
    fling(w, m, hit); w.events.push({ type: 'blast', bag: m, others: hit, v: 9 });
  }
  const behind = o => o.landed && !o.inHole && !o.ground && !o.gone && toBoard(...o.c)[1] > B.holeS;
  function fling(w, m, hit) {
    hit.forEach((o, i) => { const dx = o.c[0] - m.c[0], sd = Math.abs(dx) > 0.02 ? Math.sign(dx) : o.c[0] < 0 ? -1 : 1; o.collect = null; o.shoved = false; o.plow = 0; o.ahead = null; o.imp = [sd * (2.3 + i * 0.15) + dx * 6, 3 + i * 0.2, -4.4 - i * 0.25]; o.ghost = w.t + 0.35 + i * 0.03; o.asleep = false; o.still = 0; });
  }
  /* A burning bag: the first time it is close to one of the other side's bags, or as it drops in, it blasts those bags away. They are thrown away from the hole, never into it. */
  function ember(w, m) {
    const L = w.bags.filter(o => o !== m && o.owner !== m.owner && o.landed && !o.inHole && !o.ground && !o.gone).map(o => [o, Math.hypot(o.c[0] - m.c[0], o.c[2] - m.c[2])]); if (!L.some(q => q[1] < (m.inHole ? 0.3 : 0.23))) { if (m.inHole) m.burnt = true; return; }
    m.burnt = true; const [hx, , hz] = toWorld(0, B.holeS, 0), hit = L.filter(q => q[1] < 0.33); hit.forEach(([o, l]) => {
      const u = (x, z) => { const d = Math.hypot(x, z) || 0.01; return [x / d, z / d]; }, a = u(o.c[0] - m.c[0], o.c[2] - m.c[2]), h = u(o.c[0] - hx, o.c[2] - hz), d = u(a[0] * 0.5 + h[0] + (Math.abs(h[0]) < 0.15 ? (o.c[0] < m.c[0] ? -0.5 : 0.5) : 0), a[1] * 0.5 + h[1]), f = 1.9 - 2.2 * l;
      o.collect = null; o.shoved = false; o.plow = 0; o.ahead = null; o.imp = [d[0] * f, 1.3 - l, d[1] * f]; o.ghost = w.t + 0.3; o.asleep = false; o.still = 0; });
    w.events.push({ type: 'ember', bag: m, others: hit.map(q => q[0]), v: 8 });
  }
  function boom(w, src) {
    for (const b of w.bags) if (b !== src && !b.inHole && !b.gone) {
      const dx = b.c[0] - src.c[0], dz = b.c[2] - src.c[2], l = Math.hypot(dx, dz) || 0.01;
      if (l > 0.55) continue;
      const f = 3.4 * (1 - l / 0.75); b.asleep = false; b.still = 0;
      for (let i = 0; i < NP * 3; i += 3) { b.v[i] += dx / l * f; b.v[i + 1] += 1.5 * f / 2; b.v[i + 2] += dz / l * f; }
      measure(b);
    }
  }
  return { N, NP, H, B, R, MU, SIZE, world, clone, makeBag, launch, step, solve, arc, settled, toBoard, toWorld, points, boom, measure, BLAST, near, behind };
})();
if (typeof module !== 'undefined') module.exports = Phys;

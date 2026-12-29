/* Realistic, posable people. Loads baked human meshes (people/mesh.json), then builds a
   skinned figure from a plain settings object. Faces -z, feet at y = 0.
   Body, clothing and hair meshes come from the CC0 asset set of the MakeHuman project. */
const Character = (() => {
  const T = THREE, DIR = 'people/';
  const SIZE = 0.9, HEAD = 2.2;                                 // chibi build: a little over two heads tall
  const INK = '#0f1a40', SKINK = '#4d2113';
  const OPTIONS = {
    sex: ['Man', 'Woman'],
    faceType: ['Face 1', 'Face 2', 'Face 3', 'Face 4', 'Face 5', 'Face 6'],
    eyes: ['Brown', 'Blue', 'Green'],
    hair: ['Bald', 'Buzz', 'Short', 'Swept', 'Long', 'Ponytail', 'Curly', 'Bob', 'Spiky', 'Twin buns', 'Curtains', 'Spiky crop'],
    beard: ['None', 'Stubble', 'Full', 'Goatee', 'Moustache', 'Chin stubble', 'Light goatee'],
    hat: ['None', 'Cap', 'Backwards', 'Cowboy', 'Bucket', 'Visor', 'Beanie', 'Headband'],
    glasses: ['None', 'Round', 'Shades', 'Square frames'],
    legs: ['Shorts', 'Long pants', 'Skirt'],
    mood: ['Happy', 'Focused', 'Cocky', 'Calm', 'Grin'],
    emblem: ['Sun', 'Star', 'Bolt', 'Anchor', 'Stripes'],
    pattern: ['Solid', 'Foil', 'Split', 'Honeycomb', 'Camo', 'Splatter', 'Herringbone', 'Flames', 'Holiday knit', 'Galaxy', 'Carbon', 'Lightning'],
    special: ['None', 'Slide', 'Airmail', 'Roll bag', 'Block', 'Bar of soap', 'Cut shot', 'Airmail and Roll bag'], fit: ['Team jersey', ...Art.FITS.map(f => f.n)], tone: Art.SKIN, hcol: Art.HAIR, art: [null, ...Object.keys(Art.SETS)], jersey: [0, 1], gh: Array(49), ge: Array(35), ga: Array(30), gb: Array(22), gx: Array(10), hr: Array(33), ec: Array(12), gs: Array(40),
    move: ['Boot scoot', 'Flex', 'Robot', 'Raise the roof', 'Air guitar']
  };
  const HAIRS = [[null, 'short04', 'short02', 'short01', 'long01', 'ponytail01', 'afro01', 'short03'], [null, 'short04', 'short02', 'bob02', 'long01', 'ponytail01', 'afro01', 'bob01']];
  const DEFAULT = { name: 'New player', number: '7', sex: 0, faceType: 0, eyes: 0, skin: '#c98d63', hairColor: '#3a2417', hair: 2, beard: 0, hat: 0, glasses: 0, mood: 0,
    shirt: '#d8352a', trim: '#ffffff', hatColor: '#1d2733', pants: '#23324a', legs: 0, shoes: '#e9e6df', build: 1, height: 1, bag: '#d8352a', bag2: '#ffffff', pattern: 0, emblem: 0, move: 0, touch: 3, aim: 3, luck: 3, special: 0, art: 0, fit: 0, tone: 0, hcol: 0, jersey: 0, gh: 0, ge: 0, ga: 0, gb: 0, hr: 0, ec: 0, gs: 0, gx: 0, face: null };
  const PRESETS = [
    { id: 'p-dusty', special: 3, art: 7, artAt: 1798186786010, name: 'Dotion', number: '69', skin: '#d3935f', faceType: 0, eyes: 0, mood: 0, hair: 2, hairColor: '#26252b', beard: 2, glasses: 3, hat: 1, hatColor: '#4a4d54', shirt: '#ffffff', trim: '#2560ad', pants: '#2358a6', shoes: '#2f6fc4', legs: 1, build: 1.04, height: 1.03, bag: '#3f6db5', bag2: '#6db8ff', pattern: 7, emblem: 1, move: 0 },
    { id: 'p-hoshi', art: 2, artAt: 1798186786010, special: 3, name: 'Hoshi', number: '67', skin: '#d3935f', faceType: 5, hair: 10, hairColor: '#26252b', beard: 5, mood: 3, eyes: 0, shirt: '#ffffff', trim: '#2560ad', pants: '#2358a6', shoes: '#2f6fc4', build: 1.02, height: 1.02, bag: '#3f6db5', bag2: '#d94fc0', pattern: 9, emblem: 1, move: 3, touch: 3, aim: 4, luck: 2 },
    { id: 'p-nahzty', art: 4, artAt: 1798187077041, special: 6, art: 4, artAt: 1798187077041, name: 'Nahz-ty', number: '18', skin: '#d3935f', faceType: 0, hair: 10, hairColor: '#26252b', hat: 2, hatColor: '#1c1c20', mood: 0, eyes: 0, shirt: '#ffffff', trim: '#2560ad', pants: '#2358a6', shoes: '#2f6fc4', build: 1.06, height: 1.03, bag: '#3f6db5', bag2: '#f7e948', pattern: 5, emblem: 2, move: 4, touch: 3, aim: 2, luck: 4 },
    { id: 'p-blade', special: 1, art: 8, artAt: 1798185456077, name: 'Blade', number: '16', skin: '#b87a4e', faceType: 0, hair: 10, hairColor: '#26252b', mood: 0, eyes: 0, shirt: '#ffffff', trim: '#2560ad', pants: '#2358a6', shoes: '#2f6fc4', build: 1.02, height: 1.06, bag: '#3f6db5', bag2: '#4cc3e8', pattern: 1, emblem: 4, move: 1, touch: 2, aim: 5, luck: 2 },
    { id: 'p-cizzor', art: 5, artAt: 1798184271226, special: 7, name: 'Airmail Cizzor', number: '42', skin: '#d3935f', faceType: 0, hair: 10, hairColor: '#26252b', hat: 2, hatColor: '#2f8fd0', mood: 0, eyes: 0, shirt: '#ffffff', trim: '#2560ad', pants: '#2358a6', shoes: '#2f6fc4', build: 0.92, height: 1.05, bag: '#3f6db5', bag2: '#e9edf5', pattern: 11, emblem: 2, move: 3, touch: 4, aim: 4, luck: 1 },
    { id: 'p-steve', special: 6, art: 6, artAt: 1798184271248, name: 'Steve', number: '42', skin: '#e2a884', faceType: 0, hair: 4, hairColor: '#4a2f22', beard: 2, hat: 2, hatColor: '#2f8fd0', mood: 0, eyes: 0, shirt: '#ffffff', trim: '#2560ad', pants: '#2358a6', shoes: '#2f6fc4', build: 1.02, height: 1.03, bag: '#3f6db5', bag2: '#ffb347', pattern: 7, emblem: 2, move: 1, touch: 3, aim: 3, luck: 3 },
    { id: 'p-cricky', art: 1, artAt: 1798186786010, special: 2, name: 'Cricky', number: '17', skin: '#e2a675', faceType: 0, eyes: 0, hair: 11, hairColor: '#2e2828', beard: 6, glasses: 3, mood: 4, shirt: '#ffffff', trim: '#2560ad', pants: '#2358a6', shoes: '#2f6fc4', build: 1.05, height: 0.99, bag: '#34548c', bag2: '#ff9a3c', pattern: 4, emblem: 3, move: 2, touch: 2, aim: 4, luck: 3 },
    { id: 'p-chloe', art: 9, artAt: 1798188180979, special: 1, sex: 1, name: 'Chloe', number: '14', skin: '#f6c9a8', faceType: 2, hair: 9, hairColor: '#6b4527', glasses: 1, mood: 0, eyes: 0, shirt: '#2f6fc4', trim: '#ffffff', pants: '#1f5397', shoes: '#2f6fc4', build: 0.95, height: 0.97, bag: '#3f6db5', bag2: '#8fc4ff', pattern: 1, emblem: 2, move: 1, touch: 4, aim: 2, luck: 3 },
    { id: 'p-mei', art: 3, artAt: 1798182393871, special: 6, sex: 1, name: 'Leelo', number: '07', skin: '#f8d3b6', faceType: 2, hair: 9, hairColor: '#29272e', hatColor: '#3a86dc', mood: 0, eyes: 0, shirt: '#3a86d0', trim: '#ffffff', pants: '#2a62ac', legs: 2, shoes: '#3f86d6', build: 0.94, height: 0.96, bag: '#5b8fd6', bag2: '#ffffff', pattern: 2, emblem: 1, move: 3, touch: 2, aim: 5, luck: 2 },
    { id: 'p-aly', art: 60, artAt: 1798330084766, special: 4, name: 'Aly', number: '10', sex: 0, skin: '#e2a675', hair: 10, hairColor: '#26252b', eyes: 0, mood: 0, shirt: '#b9d5f4', trim: '#1f3b78', pants: '#cbb287', shoes: '#6b4226', build: 1, height: 1, bag: '#3f6db5', bag2: '#cbb287', pattern: 2, emblem: 1, move: 2, touch: 4, aim: 3, luck: 2 },
    { id: 'p-thomas', art: 61, artAt: 1798560000000, special: 5, name: 'Thomas', number: '77', sex: 0, skin: '#e2a675', hair: 10, hairColor: '#2b2523', beard: 6, glasses: 3, hat: 1, hatColor: '#4a5564', eyes: 0, mood: 0, shirt: '#a83a72', trim: '#f2b6d2', pants: '#4c7aa3', shoes: '#2c2e33', build: 1, height: 1, bag: '#3f6db5', bag2: '#d1488b', pattern: 5, emblem: 3, move: 0, touch: 3, aim: 4, luck: 2 },
    { id: 'p-aime', art: 62, artAt: 1798560000000, special: 1, name: 'Aime', number: '03', sex: 1, skin: '#e2a675', hair: 9, hairColor: '#26252b', eyes: 0, mood: 0, shirt: '#f4f1ea', trim: '#2b2c30', pants: '#2b2c30', shoes: '#f4f4f4', build: 0.95, height: 0.97, bag: '#3f6db5', bag2: '#f4f1ea', pattern: 9, emblem: 1, move: 4, touch: 4, aim: 2, luck: 3 },
    { id: 'p-skeeter', art: 10, artAt: 1798217914585, special: 5, name: 'Skeeter', number: '09', sex: 0, skin: '#e2a675', hair: 2, eyes: 0, mood: 0, shirt: '#d9362c', trim: '#f2b233', pants: '#62734a', shoes: '#b52f2a', build: 1, height: 1, bag: '#d9362c', bag2: '#f2b233', pattern: 7, emblem: 0, move: 0, touch: 2, aim: 3, luck: 4 },
    { id: 'p-kimmy', art: 11, artAt: 1798217914585, special: 1, name: 'Kimmy', number: '33', sex: 1, skin: '#e2a675', hair: 2, eyes: 0, mood: 0, shirt: '#a98be0', trim: '#f8f3ff', pants: '#f9b4d3', shoes: '#b79be8', build: 1, height: 1, bag: '#a98be0', bag2: '#ffd1e6', pattern: 2, emblem: 1, move: 1, touch: 4, aim: 3, luck: 2 },
    { id: 'p-chief', art: 12, artAt: 1798217914585, special: 3, name: 'Chief', number: '77', sex: 0, skin: '#e2a675', hair: 2, eyes: 0, mood: 0, shirt: '#5680ab', trim: '#a52f33', pants: '#5680ab', shoes: '#8a5a30', build: 1, height: 1, bag: '#a52f33', bag2: '#5680ab', pattern: 6, emblem: 2, move: 2, touch: 5, aim: 3, luck: 1 },
    { id: 'p-nix', art: 13, artAt: 1798217914585, special: 2, name: 'Nix', number: '13', sex: 0, skin: '#e2a675', hair: 2, eyes: 0, mood: 0, shirt: '#25282e', trim: '#8ee02e', pants: '#25282e', shoes: '#8ee02e', build: 1, height: 1, bag: '#25282e', bag2: '#8ee02e', pattern: 10, emblem: 3, move: 3, touch: 2, aim: 5, luck: 2 },
    { id: 'p-zelda', art: 14, artAt: 1798217914585, special: 5, name: 'Zelda', number: '04', sex: 1, skin: '#e2a675', hair: 2, eyes: 0, mood: 0, shirt: '#28c6c0', trim: '#ef4fb4', pants: '#9a54e0', shoes: '#ef4fb4', build: 1, height: 1, bag: '#28c6c0', bag2: '#ef4fb4', pattern: 9, emblem: 4, move: 4, touch: 3, aim: 2, luck: 4 },
    { id: 'p-jax', art: 15, artAt: 1798217914585, special: 2, name: 'Jax', number: '21', sex: 0, skin: '#e2a675', hair: 2, eyes: 0, mood: 0, shirt: '#e3ab36', trim: '#26272d', pants: '#26272d', shoes: '#c99a2e', build: 1, height: 1, bag: '#e3ab36', bag2: '#26272d', pattern: 11, emblem: 0, move: 0, touch: 3, aim: 4, luck: 2 },
    { id: 'p-dawson', art: 16, artAt: 1798217914585, special: 3, name: 'Dawson', number: '38', sex: 0, skin: '#e2a675', hair: 2, eyes: 0, mood: 0, shirt: '#2f9f8c', trim: '#f0874e', pants: '#c2a26a', shoes: '#3f7fc0', build: 1, height: 1, bag: '#2f9f8c', bag2: '#f0874e', pattern: 5, emblem: 1, move: 1, touch: 4, aim: 2, luck: 3 },
    { id: 'p-trixie', art: 17, artAt: 1798217914585, special: 1, name: 'Trixie', number: '19', sex: 1, skin: '#e2a675', hair: 2, eyes: 0, mood: 0, shirt: '#f6c02c', trim: '#ffffff', pants: '#f6c02c', shoes: '#2f5fb0', build: 1, height: 1, bag: '#f6c02c', bag2: '#1f3b78', pattern: 1, emblem: 2, move: 2, touch: 3, aim: 3, luck: 3 },
    { id: 'p-monty', art: 18, artAt: 1798217914585, special: 6, name: 'Monty', number: '10', sex: 0, skin: '#e2a675', hair: 2, eyes: 0, mood: 0, shirt: '#2f7a45', trim: '#b9d5f4', pants: '#cbb287', shoes: '#6b4226', build: 1, height: 1, bag: '#2f7a45', bag2: '#cbb287', pattern: 3, emblem: 3, move: 3, touch: 3, aim: 5, luck: 1 },
  ].map(p => Object.assign({}, DEFAULT, p, { preset: true }));
  const shade = (hex, k) => { const c = new T.Color(hex), h = {}; c.getHSL(h); c.setHSL(h.h, h.s, Math.min(0.96, Math.max(0.03, h.l * k))); return c; };

  /* ---------- loading ---------- */
  let M, BIN; const IMG = {}, TEX = {};
  const image = n => IMG[n] || (IMG[n] = new Promise(r => { const i = new Image(); i.onload = () => { IMG[n].img = i; r(i); }; i.onerror = () => r(null); i.src = DIR + n; }));
  async function load(progress = () => {}) {
    const j = await fetch(DIR + 'people.json'); M = await j.json();
    const r = await fetch(DIR + 'mesh.json'); if (!r.ok) throw new Error('people data ' + r.status);
    const total = 7856740, rd = r.body && r.body.getReader ? r.body.getReader() : null, td = new TextDecoder(); let txt = '';
    if (rd) { const parts = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(td.decode(value, { stream: true })); n += value.length; progress(Math.min(1, n / total)); } txt = parts.join(''); } else txt = await r.text();
    const raw = atob(JSON.parse(txt).mesh), u = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) u[i] = raw.charCodeAt(i); BIN = u.buffer;
    const hairs = [...new Set(HAIRS.flat().filter(Boolean))].map(h => 'hair_' + h + '.webp');
    await Promise.all(['skin_male_light.jpg', 'skin_male_dark.jpg', 'skin_female_light.jpg', 'skin_female_dark.jpg', 'beard_male.jpg', 'beard_female.jpg', 'cloth_male.jpg', 'cloth_female.jpg', 'cloth_male_n.jpg', 'cloth_female_n.jpg', 'denim_male.jpg', 'denim_female.jpg', 'shoe.jpg', 'logo.webp', 'court.webp', 'sign_end.webp', 'sign_side.webp', 'sign_tent.webp', 'sign_wall.webp', 'crowd.webp', 'brow_male.webp', 'brow_female.webp', 'lash_male.webp', 'lash_female.webp', 'eye_brown.jpg', 'eye_blue.jpg', 'eye_green.jpg', ...hairs].map(image));
  }
  const shared = (n, srgb = true) => { if (!TEX[n]) { const t = TEX[n] = new T.Texture(IMG[n].img); t.flipY = false; if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; t.userData = { shared: 1 }; } return TEX[n]; };
  const picture = (n, f) => { const i = IMG[n] && IMG[n].img; if (!i) return null; const t = new T.Texture(i); f(t); t.needsUpdate = true; return t; };
  const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; };
  // skin that lets light bleed softly past the shadow line, with fine pores
  function skinMat(map, bump) {
    const m = new T.MeshStandardMaterial({ map, roughness: 0.6, envMapIntensity: 0.3 }); m.defines.TOON_RIM = 1; m.defines.TOON_SKIN = 1;
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_pars_fragment>', T.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', 'vec3 irradiance = dotNL * directLight.color; vec3 wrap = vec3(0.34, 0.15, 0.1); vec3 soft = clamp((vec3(dot(geometryNormal, directLight.direction)) + wrap) / (1.0 + wrap), 0.0, 1.0) * directLight.color;').replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\nvoid RE_IndirectDiffuse_Physical', 'reflectedLight.directDiffuse += soft * BRDF_Lambert( material.diffuseColor );\n}\nvoid RE_IndirectDiffuse_Physical')); };
    m.customProgramCacheKey = () => 'softskin'; return m;
  }
  const ctex = (c, flip = false) => { const t = new T.CanvasTexture(c); t.flipY = flip; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const arr = (K, [o, n]) => new K(BIN, o, n);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };

  /* ---------- textures ---------- */
  function skinTex(cfg, sx, S) {
    const t = rgb(cfg.skin), lum = t[0] * 0.3 + t[1] * 0.59 + t[2] * 0.11, base = lum < 104 ? 'dark' : 'light', tone = M.tone[sx + '_' + base], m = t.map((v, i) => v / tone[i]);
    return canvas(S, S, (g) => {
      const im = IMG[`skin_${sx}_${base}.jpg`].img; g.imageSmoothingQuality = 'high'; g.filter = `blur(${S / 340}px)`; g.drawImage(im, 0, 0, S, S); g.filter = 'none'; g.globalAlpha = 0.9; g.fillStyle = `rgb(${tone.map(v => v | 0)})`; g.fillRect(0, 0, S, S); g.globalAlpha = 1; const d = g.getImageData(0, 0, S, S), a = d.data;
      for (let i = 0; i < a.length; i += 4) { const n = 0; a[i] = a[i] * m[0] + n; a[i + 1] = a[i + 1] * m[1] + n; a[i + 2] = a[i + 2] * m[2] + n; } g.putImageData(d, 0, 0);
      const hx = 0.625 * S, hy = 0.1875 * S, hw = 0.375 * S, hh = 0.8125 * S;
      if (false && cfg.beard && !cfg.face) {
        const w = hw | 0, h = hh | 0, bm = canvas(w, h, q => q.drawImage(IMG[`beard_${sx}.jpg`].img, 0, 0, w, h)).getContext('2d').getImageData(0, 0, w, h).data, hc = rgb(cfg.hairColor), ch = [0, 0, 0, 1, 2, 1][cfg.beard], full = cfg.beard > 1, o = canvas(w, h, q => {
          const e = q.createImageData(w, h), p = e.data; let row = new Float32Array(w);
          for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, v = bm[i + ch] / 255; row[x] = y % 3 === 0 || Math.random() < 0.35 ? Math.random() : row[x]; const n = 0.5, k = 0.95; p[i] = hc[0] * k; p[i + 1] = hc[1] * k; p[i + 2] = hc[2] * k; p[i + 3] = 255 * Math.min(0.97, full ? Math.min(1, Math.max(0, (v - 0.22) * 5)) : Math.min(1, Math.max(0, (v - 0.25) * 4)) * 0.3); }
          q.putImageData(e, 0, 0); });
        g.drawImage(o, hx, hy);
      }
    });
  }
  function casualTex(cfg, sx, S) {                          // everyday clothes for the stands
    return canvas(S, S, g => {
      const u = S / 400, k = cfg.plain; g.fillStyle = cfg.shirt; g.fillRect(0, 0, S, S); g.fillStyle = cfg.trim;
      if (k === 2) for (let y = 0; y < 400; y += 16) g.fillRect(sx === 'male' ? 0 : y * u, sx === 'male' ? y * u : 0, sx === 'male' ? S : 6 * u, sx === 'male' ? 6 * u : S);
      if (k === 3) { g.globalAlpha = 0.45; for (let y = 0; y < 400; y += 18) { g.fillRect(0, y * u, S, 8 * u); g.fillRect(y * u, 0, 8 * u, S); } g.globalAlpha = 0.5; g.fillStyle = '#0b1020'; for (let y = 5; y < 400; y += 18) { g.fillRect(0, y * u, S, 1.5 * u); g.fillRect(y * u, 0, 1.5 * u, S); } g.globalAlpha = 1; }
      if (k === 4) { g.save(); g.translate((sx === 'male' ? 71 : 325) * u, (sx === 'male' ? 62 : 90) * u); g.rotate(sx === 'male' ? 0 : Math.PI / 2); g.textAlign = 'center'; g.font = 34 * u + 'px "Barlow Condensed", Impact, sans-serif'; g.fillText('NV', 0, 0); g.font = 12 * u + 'px "Barlow Condensed", Impact, sans-serif'; g.fillText('CORNHOLE', 0, 15 * u); g.restore(); }
      if (k === 5) { if (sx === 'male') g.fillRect(272 * u, 40 * u, 120 * u, 130 * u); else g.fillRect(286 * u, 225 * u, 114 * u, 120 * u); }
      for (let i = 0; i < S * 12; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.05)'; g.fillRect(Math.random() * S, Math.random() * S, 2, 2); }
      g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.25; g.drawImage(IMG[`cloth_${sx}.jpg`].img, 0, 0, S, S);
    });
  }
  function shirtTex(cfg, sx, S = 1024) {                     // pro-style jersey: black body, colored shoulders and plate
    const lum = h => { const c = rgb(h); return c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; }, light = lum(cfg.shirt) > 200, col = light ? (lum(cfg.trim) > 190 ? '#1459d9' : cfg.trim) : lum(cfg.shirt) < 42 ? (lum(cfg.trim) > 60 ? cfg.trim : '#8d939c') : cfg.shirt, on = lum(col) > 165 ? '#101b38' : '#ffffff', base = light ? '#ffffff' : col, side = light ? col : '#' + shade(col, 0.8).getHexString(), ink = light ? (lum(col) > 150 ? '#1c3a8c' : col) : lum(base) > 165 ? '#101b38' : '#ffffff', line = '#ffffff';
    return canvas(S, S, g => {
      const u = S / 400, f = 'px Barlow, "Arial Black", sans-serif'; g.fillStyle = cfg.fit ? cfg.shirt : base; g.fillRect(0, 0, S, S);
      const panel = (x, y, rot, w, h, back) => {                // drawn as if upright, w x h, origin at the collar
        g.save(); g.translate(x * u, y * u); g.rotate(rot); g.scale(u, u); g.beginPath(); g.rect(-w / 2, -4, w, h + 8); g.clip();
        for (const s of [-1, 1]) { g.fillStyle = side; g.beginPath(); [[s * w * 0.56, -6], [s * w * 0.2, -6], [s * w * 0.3, 22], [s * w * 0.56, 58]].forEach(p => g.lineTo(...p)); g.fill(); g.strokeStyle = line; g.lineWidth = 3.4; g.beginPath(); g.moveTo(s * w * 0.2, -6); g.lineTo(s * w * 0.3, 22); g.lineTo(s * w * 0.56, 58); g.stroke(); g.fillStyle = side; g.beginPath(); [[s * w * 0.56, h * 0.7], [s * w * 0.4, h], [s * w * 0.56, h + 8]].forEach(p => g.lineTo(...p)); g.fill(); }
        if (cfg.fit) { g.drawImage(Art.swatch(cfg.fit, back), -w / 2, -4, w, h + 8); g.restore(); return; }
        g.textAlign = 'center'; g.textBaseline = 'middle';
        if (back) {
          let z = 30; const nm = (cfg.name || '').toUpperCase().slice(0, 16); g.font = '800 ' + z + f; while (g.measureText(nm).width > w * 0.6 && z > 9) { z -= 1; g.font = '800 ' + z + f; } g.fillStyle = ink; g.fillText(nm, 0, 41);
          g.fillStyle = side; g.strokeStyle = line; g.lineWidth = 1.8; g.beginPath(); [[-w * 0.29, 59], [w * 0.32, 55], [w * 0.29, 100], [-w * 0.32, 104]].forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); g.stroke(); g.fillStyle = on; g.font = '800 ' + 40 + f; g.fillText((cfg.number || '').slice(0, 2), 0, 81);
          g.fillStyle = ink; g.font = '800 ' + 7.5 + f; g.fillText('NO VISUAL CORNHOLE', 0, 114, w * 0.56);
        } else { const lg = IMG['logo.webp'] && IMG['logo.webp'].img, lw = Math.min(128, w * 0.66); if (lg) g.drawImage(lg, -lw / 2, 84 - lw * lg.height / lg.width / 2, lw, lw * lg.height / lg.width); else { g.fillStyle = ink; g.font = '800 ' + 50 + f; g.fillText('NV', 0, 84); } }
        g.restore();
      };
      const sleeve = (x, y, w, h, band) => { g.fillStyle = side; g.fillRect(x * u, y * u, w * u, h * u); g.fillStyle = '#fff'; if (band) g.fillRect(x * u, (y + h * 0.62) * u, w * u, h * 0.09 * u); };
      if (sx === 'male') { panel(71, 8, 0, 134, 156, false); panel(215, 8, 0, 106, 156, true); sleeve(272, 40, 120, 60, 1); sleeve(272, 104, 120, 66, 1); }
      else { panel(386, 90, Math.PI / 2, 152, 178, false); panel(194, 90, Math.PI / 2, 152, 186, true); sleeve(286, 225, 114, 60, 1); sleeve(286, 285, 114, 60, 1); }
      g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.22; g.drawImage(IMG[`cloth_${sx}.jpg`].img, 0, 0, S, S);
    });
  }
  const tinted = (n, col, S = 512, k = 0.3) => canvas(S, S, g => { g.fillStyle = col; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'multiply'; g.globalAlpha = k; g.drawImage(IMG[n].img, 0, 0, S, S); });

  /* ---------- geometry ---------- */
  const mixer = v => slim(0.9 + (v - 0.8) * 0.62), slim = b => b >= 1 ? ['big', Math.min(1, (b - 1) / 0.35)] : ['thin', Math.min(1, (1 - b) / 0.2)];
  const eyeTex = i => TEX['toonEye' + i] || (() => { const t = TEX['toonEye' + i] = ctex(canvas(256, 256, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); const [a, b] = [['#5a2f14', '#b06a30'], ['#1457c9', '#58b4ff'], ['#1c7a3c', '#6fd07c']][i], dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, q = g.createLinearGradient(0, 70, 0, 200); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = 'rgba(90,110,170,.35)'; g.fillRect(0, 0, 256, 62); dot(128, 134, 80, '#10172e'); dot(128, 134, 71, q); dot(128, 134, 40, '#0a0f20'); dot(102, 104, 20, '#fff'); dot(154, 164, 10, '#fff'); g.fillStyle = '#10172e'; g.fillRect(0, 0, 256, 34); }), true); t.userData = { shared: 1 }; return t; })();
  const softHair = n => TEX['soft' + n] || (() => { const im = IMG[n].img, t = TEX['soft' + n] = ctex(canvas(im.width, im.height, g => { g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.62; g.fillStyle = '#b4b4b4'; g.fillRect(0, 0, im.width, im.height); })); t.userData = { shared: 1 }; return t; })();
  function geometry(sx, name, cfg, cut, mv0) {
    const P = M.sex[sx].parts[name], n = P.n, [vk, k] = mixer(cfg.build), a = arr(Int16Array, P.avg), b = arr(Int16Array, P[vk]), p = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i++) p[i] = (a[i] + (b[i] - a[i]) * k) / 16000;
    if (P.mv) { const mv = arr(Uint16Array, P.mv), md = arr(Int16Array, P.md), L = mv.length, f = (cfg.faceType || 0) * L * 3, q = (6 + (cfg.mood || 0) % 3) * L * 3; for (let i = 0; i < L; i++) for (let d = 0; d < 3; d++) p[mv[i] * 3 + d] += (md[f + i * 3 + d] + md[q + i * 3 + d]) / 16000; }
    if (mv0) mv0(p, arr(Uint8Array, P.si), arr(Uint8Array, P.sw));
    let idx = arr(Uint16Array, P.idx); if (cut) { const o = []; for (let i = 0; i < idx.length; i += 3) { let c = 0, t = 0; for (let d = 0; d < 3; d++) if (cut(p[idx[i + d] * 3], p[idx[i + d] * 3 + 1], p[idx[i + d] * 3 + 2])) c++; if (!c) o.push(idx[i], idx[i + 1], idx[i + 2]); } idx = o; }
    const g = new T.BufferGeometry(); if (P.mv && !cfg.plain && (name === 'skin' || name === 'lashes')) { const mv = arr(Uint16Array, P.mv), md = arr(Int16Array, P.md), L = mv.length, o = 9 * L * 3, b = new Float32Array(n * 3); for (let i = 0; i < L; i++) for (let d = 0; d < 3; d++) b[mv[i] * 3 + d] = md[o + i * 3 + d] / 16000; g.morphAttributes.position = [new T.BufferAttribute(b, 3)]; g.morphTargetsRelative = true; }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('uv', new T.BufferAttribute(arr(Uint16Array, P.uv), 2, true)); g.setIndex(idx.length ? new T.BufferAttribute(idx instanceof Uint16Array ? idx : new Uint16Array(idx), 1) : []);
    g.setAttribute('skinIndex', new T.BufferAttribute(arr(Uint8Array, P.si), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(arr(Uint8Array, P.sw), 4, true)); g.computeVertexNormals(); weld(g, p); return g;
  }
  // Rebuilds the body in new proportions: every bone gets its own length and thickness, and the skin follows by weight.
  const LONG = { hips: [0.72, 1], spine: [0.72, 1], chest: [0.66, 0.98], neck: [0.5, 1], head: [1, 1], cl: [0.86, 0.95], sh: [0.62, 1.06], el: [0.56, 1.06], ha: [1.0, 1.0], f1: [1, 1.0], f2: [1, 1.0], th: [1, 1.0], hp: [0.44, 1.0], kn: [0.46, 0.98], ft: [1.12, 1.1], to: [1.12, 1.12] };
  function mold(old) {                                       // old joint places -> new places plus a function that moves any vertex
    const nw = {}, S = []; M.bones.forEach(([n, p], i) => {
      const L = LONG[n] || LONG[n.slice(0, -1)], kid = { hips: 'spine', spine: 'chest', chest: 'neck', neck: 'head' }[n] || ({ cl: 'sh', sh: 'el', el: 'ha', hp: 'kn', kn: 'ft' }[n.slice(0, -1)] || '') + n.slice(-1), ax = L[0] !== L[1] && old[kid] ? V(old[kid]).sub(V(old[n])).normalize() : V([0, 1, 0]);
      const f = v => { const a = v.dot(ax); return v.multiplyScalar(L[1]).addScaledVector(ax, (L[0] - L[1]) * a); }, o = V(old[n]); S[i] = { o, f }; if (p < 0) nw[n] = o.clone(); else nw[n] = nw[M.bones[p][0]].clone().add(S[p].f(o.clone().sub(S[p].o))); S[i].n = nw[n];
    });
    for (const k in old) if (!nw[k]) { const b = M.bones.findIndex(([n]) => n === 'ha' + k.slice(-1)); nw[k] = S[b].n.clone().add(S[b].f(V(old[k]).sub(S[b].o))); }
    const v = new T.Vector3(), out = new T.Vector3(); let low = 9; const move = (p, si, sw) => { for (let i = 0; i < p.length / 3; i++) { out.set(0, 0, 0); let t = 0; for (let d = 0; d < 4; d++) { const w = sw[i * 4 + d]; if (!w) continue; const q = S[si[i * 4 + d]]; v.set(p[i * 3] - q.o.x, p[i * 3 + 1] - q.o.y, p[i * 3 + 2] - q.o.z); q.f(v).add(q.n); out.addScaledVector(v, w); t += w; } if (t) { p[i * 3] = out.x / t; p[i * 3 + 1] = out.y / t; p[i * 3 + 2] = out.z / t; } } };
    const foot = nw.ftL.y - old.ftL[1] * 1.12; for (const k in nw) nw[k].y -= foot; return { jp: nw, move };
  }
  function paint(g, cv, f, y0 = -9, y1 = 9) {                                 // color a texture by where each texel ends up on the body
    const W = cv.width, H = cv.height, c = cv.getContext('2d'), im = c.getImageData(0, 0, W, H), d = im.data, p = g.attributes.position, uv = g.attributes.uv, ix = g.index.array;
    for (let t = 0; t < ix.length; t += 3) { const q = [0, 1, 2].map(k => ix[t + k]), X = q.map(i => uv.getX(i) * W), Y = q.map(i => uv.getY(i) * H), py = q.map(i => p.getY(i)), det = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2]); if (Math.abs(det) < 1e-9 || Math.max(...py) < y0 || Math.min(...py) > y1) continue;
      for (let y = Math.max(0, Math.floor(Math.min(...Y)) - 1); y <= Math.min(H - 1, Math.max(...Y) + 1); y++) for (let x = Math.max(0, Math.floor(Math.min(...X)) - 1); x <= Math.min(W - 1, Math.max(...X) + 1); x++) {
        const a = ((Y[1] - Y[2]) * (x + 0.5 - X[2]) + (X[2] - X[1]) * (y + 0.5 - Y[2])) / det, b = ((Y[2] - Y[0]) * (x + 0.5 - X[2]) + (X[0] - X[2]) * (y + 0.5 - Y[2])) / det, e = 1 - a - b, m = -0.04; if (a < m || b < m || e < m) continue;
        const r = f(p.getX(q[0]) * a + p.getX(q[1]) * b + p.getX(q[2]) * e, p.getY(q[0]) * a + p.getY(q[1]) * b + p.getY(q[2]) * e, p.getZ(q[0]) * a + p.getZ(q[1]) * b + p.getZ(q[2]) * e); if (r) { const k = (y * W + x) * 4; d[k] = r[0]; d[k + 1] = r[1]; d[k + 2] = r[2]; } } } c.putImageData(im, 0, 0);
  }
  function weld(g, p) {                                     // one normal per place, so texture seams do not show
    const N = g.attributes.normal.array, m = new Map(); for (let i = 0; i < p.length; i += 3) { const k = (Math.round(p[i] * 8000) + 40000) * 2 ** 34 + (Math.round(p[i + 1] * 8000) + 40000) * 2 ** 17 + Math.round(p[i + 2] * 8000) + 40000; const o = m.get(k); if (o) o.push(i); else m.set(k, [i]); }
    for (const l of m.values()) if (l.length > 1) { let x = 0, y = 0, z = 0; for (const i of l) { x += N[i]; y += N[i + 1]; z += N[i + 2]; } const d = Math.hypot(x, y, z) || 1; for (const i of l) { N[i] = x / d; N[i + 1] = y / d; N[i + 2] = z / d; } }
  }

  // rounder normals, so cartoon shadows fall in big clean shapes instead of following every crease
  function smooth(g, c, eye) {
    const p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), q = new T.Vector3(); for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = c ? Math.min(1, Math.max(0, (y - eye + 0.15) / 0.05)) * 0.72 : Math.min(1, Math.max(0, (0.24 - Math.abs(x)) / 0.06)) * 0.75; if (!w) continue; if (c) q.set(x - c[0], (y - c[1] + 0.02) * 0.7, z - c[2]); else q.set(x * 1.1, 0.02, z); q.normalize(); v.fromBufferAttribute(n, i).lerp(q, w).normalize(); n.setXYZ(i, v.x, v.y, v.z); } n.needsUpdate = true;
  }
  /* ---------- build ---------- */
  const V = a => new T.Vector3(...a), DOWN = new T.Vector3(0, -1, 0);
  function build(cfg, opt = {}) {
    cfg = Object.assign({}, DEFAULT, cfg); const sx = cfg.sex ? 'female' : 'male', D = M.sex[sx], [vk, k] = mixer(cfg.build), j0 = {};
    for (const n in D.joints.avg) j0[n] = V(D.joints.avg[n]).lerp(V(D.joints[vk][n]), k).toArray(); const { jp, move } = mold(j0);
    const root = new T.Group(), body = new T.Group(); root.add(body);
    const J = {}, R = {}, O = {}, bones = M.bones.map(([n, p]) => { const b = new T.Bone(); b.name = n; b.position.copy(jp[n]); if (p >= 0) { b.position.sub(jp[M.bones[p][0]]); J[M.bones[p][0]].add(b); } else body.add(b); J[n] = b; R[n] = { x: 0, y: 0, z: 0 }; O[n] = new T.Quaternion(); return b; });
    J.head.position.multiplyScalar(cfg.sex ? 0.62 : 0.7); J.neck.position.y -= cfg.sex ? 0.008 : 0.004;
    // the mesh rests with arms out; these offsets make every pose start from arms hanging at the sides
    for (const s of 'LR') {
      const f = jp['f1' + s].clone().sub(jp['ha' + s]).normalize(), w = jp['p1' + s].clone().sub(jp['i1' + s]); w.addScaledVector(f, -w.dot(f)).normalize();
      const rest = new T.Matrix4().makeBasis(f, w, f.clone().cross(w)), can = new T.Matrix4().makeBasis(DOWN, V([0, 0, 1]), DOWN.clone().cross(V([0, 0, 1])));
      const hq = new T.Quaternion().setFromRotationMatrix(can.multiply(rest.transpose()));
      const dir = (a, b) => new T.Quaternion().setFromUnitVectors(jp[b + s].clone().sub(jp[a + s]).normalize(), DOWN);
      const sh = dir('sh', 'el'), el = dir('el', 'ha'), tw = hq.clone().multiply(el.clone().invert()), an = 2 * Math.atan2(tw.y, tw.w), a = Math.atan2(Math.sin(an), Math.cos(an));
      O['el' + s] = new T.Quaternion().setFromAxisAngle(V([0, 1, 0]), a * 0.5).multiply(el); O['sh' + s] = new T.Quaternion().setFromAxisAngle(V([0, 1, 0]), a * 0.12).multiply(sh);
      for (const n of ['ha', 'f1', 'f2', 'th']) O[n + s] = hq.clone();
      const lg = jp['ft' + s].clone().sub(jp['hp' + s]), sp = Math.atan2(lg.x, -lg.y); O['hp' + s].setFromAxisAngle(V([0, 0, 1]), -sp + Math.sign(sp) * 0.045); O['kn' + s].copy(O['hp' + s]);
    }
    const inv = bones.map(b => new T.Matrix4().makeTranslation(-jp[b.name].x, -jp[b.name].y, -jp[b.name].z)); body.updateMatrixWorld(true); const skel = new T.Skeleton(bones, inv), S = opt.tex || 1024;
    const std = o => { const m = new T.MeshStandardMaterial(o); m.defines.TOON_RIM = 1; return m; }, own = [], inks = [];
    const add = (name, mat, o = {}) => { const m = new T.SkinnedMesh(o.geo || geometry(sx, name, cfg, o.cut, move), mat); m.bind(skel, new T.Matrix4()); m.castShadow = o.shadow !== false; m.receiveShadow = false; m.frustumCulled = false; if (o.order) m.renderOrder = o.order; body.add(m); own.push(m); if (['skin', 'legs', 'shirt', 'pants', 'shorts', 'shoes'].includes(name)) inks.push(Toon.outline(m, name === 'skin' || name === 'legs' ? SKINK : INK, cfg.plain ? 1.5 : 1.3)); return m; };
    const skin = skinMat(ctex(skinTex(cfg, sx, S))), sg = geometry(sx, 'skin', cfg, (x, y, z) => y > jp.neck.y - 0.016 && Math.abs(x) < 0.12, move);
    { // tuck shoulders and chest in under the jersey
      const p = sg.attributes.position, n = sg.attributes.normal, si = sg.attributes.skinIndex.array, sw = sg.attributes.skinWeight.array, ci = {}; M.bones.forEach(([b], i) => ci[i] = b === 'chest' || b.startsWith('cl') ? 1 : b.startsWith('sh') ? 0.7 : 0);
      for (let i = 0; i < p.count; i++) { let w = 0; for (let d = 0; d < 4; d++) w += ci[si[i * 4 + d]] * sw[i * 4 + d] / 255; if (w > 0.02) p.setXYZ(i, p.getX(i) - n.getX(i) * 0.011 * w, p.getY(i) - n.getY(i) * 0.011 * w, p.getZ(i) - n.getZ(i) * 0.011 * w); }
    }
    add('skin', skin, { geo: sg }); if (cfg.legs !== 1) {                                      // sturdy, straight legs
      const lg = geometry(sx, 'legs', cfg, null, move), p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), sd = x < 0 ? 'R' : 'L', q = Math.sign(jp.hpL.x) === Math.sign(x) ? 'L' : 'R', a = jp['ft' + q], b = jp['hp' + q], t = Math.min(1.1, Math.max(0, (y - a.y) / (b.y - a.y))), cx = a.x + (b.x - a.x) * t, cz = a.z + (b.z - a.z) * t, dx = x - cx, dz = z - cz, r = Math.hypot(dx, dz) || 1e-6, w = 0.8 * Math.min(1, Math.max(0, (y - a.y - 0.02) / 0.05)), k = 1 + ((0.05 + t * 0.014) * (cfg.sex ? 0.88 : 1) * (0.7 + cfg.build * 0.3) / r - 1) * w; p.setXYZ(i, cx + dx * k, y, cz + dz * k); } lg.computeVertexNormals(); weld(lg, p.array); add('legs', skin, { geo: lg });
    }
    const cn = shared(`cloth_${sx}_n.jpg`, false), ns = new T.Vector2(0.16, 0.16);
    const shCv = cfg.plain ? casualTex(cfg, sx, S) : shirtTex(cfg, sx, S), shirt = add('shirt', std({ map: ctex(shCv), normalMap: cn, normalScale: ns, roughness: 0.72, envMapIntensity: 0.6, side: T.DoubleSide })); smooth(shirt.geometry);
    if (!cfg.plain) {                                        // V-neck collar
      const p = shirt.geometry.attributes.position, near = (x, z) => Math.hypot(x, z - jp.neck.z); let c = -9; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) < 0.02 && p.getZ(i) < jp.neck.z) c = Math.max(c, p.getY(i)); const L = h => { const k = rgb(h); return k[0] * 0.3 + k[1] * 0.59 + k[2] * 0.11; }, col = rgb(L(cfg.shirt) > 200 ? L(cfg.trim) > 190 ? '#1459d9' : cfg.trim : '#' + shade(cfg.shirt, 0.62).getHexString());
      paint(shirt.geometry, shCv, (x, y, z) => { const a = Math.abs(x); if (z < jp.neck.z && a < 0.085) return y > c - 0.05 + a * 0.62 ? col : null; return near(x, z) < 0.098 && y > c - 0.012 ? col : null; }, c - 0.07); shirt.material.map.needsUpdate = true;
    }
    const lowCv = tinted(cfg.legs === 1 ? `denim_${sx}.jpg` : `cloth_${sx}.jpg`, cfg.pants), low = add(cfg.legs === 1 ? 'pants' : 'shorts', std({ map: ctex(lowCv), normalMap: cn, normalScale: ns, roughness: 0.88, side: T.DoubleSide }));
    if (!cfg.legs && !cfg.plain) {                           // side stripes, and the number on one leg
      const g = low.geometry, p = g.attributes.position, cx = Math.abs(jp.hpL.x + jp.knL.x) / 2, cz = jp.hpL.z; let hem = 9, top = -9; for (let i = 0; i < p.count; i++) { hem = Math.min(hem, p.getY(i)); top = Math.max(top, p.getY(i)); }
      const N = 64, nd = canvas(N, N, q => { q.fillStyle = '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '800 46px Barlow, "Arial Black", sans-serif'; q.fillText((cfg.number || '').slice(0, 2), 32, 35); }).getContext('2d').getImageData(0, 0, N, N).data, rgb0 = [255, 255, 255], sz = 0.085;
      paint(g, lowCv, (x, y, z) => { const side = x < 0 ? -1 : 1, o = (x - side * cx) * side; if (o > 0.03 && Math.abs(z - cz) < 0.0085) return rgb0; if (y < hem + 0.008) return null; if (x < 0 && z < cz) { const u = (-cx - 0.012 - x) / sz + 0.5, v = (hem + 0.018 + sz - y) / sz; if (u > 0 && u < 1 && v > 0 && v < 1 && nd[((v * N | 0) * N + (u * N | 0)) * 4 + 3] > 110) return rgb0; } return null; }); low.material.map.needsUpdate = true;
    }
    if (cfg.legs === 2) {                                     // pleated skirt with a white band near the hem
      const N = 112, g = new T.CylinderGeometry(1, 1, 1, N, 5, true), p = g.attributes.position, y0 = jp.spine.y - jp.hips.y - 0.02; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), t = 0.5 - p.getY(i), f = (a / (Math.PI * 2) * 16 % 1 + 1) % 1, r = 0.152 + t * 0.085 + t * 0.024 * (f < 0.82 ? f / 0.82 : (1 - f) / 0.18) - 0.012 * t; p.setXYZ(i, Math.sin(a) * r * 1.06, y0 - t * 0.155, Math.cos(a) * r * 0.9 + 0.006); } g.computeVertexNormals();
      const m = new T.Mesh(g, std({ side: T.DoubleSide, roughness: 0.85, map: ctex(canvas(512, 64, q => { q.fillStyle = cfg.pants; q.fillRect(0, 0, 512, 64); q.fillStyle = 'rgba(0,0,20,.28)'; for (let i = 0; i <= 16; i++) q.fillRect(i * 32 - 5, 0, 5, 64); q.fillStyle = '#fff'; q.fillRect(0, 50, 512, 5); }), true) })); m.castShadow = true; J.hips.add(m); inks.push(Toon.outline(m, INK, cfg.plain ? 1.5 : 1.3));
    }
    const fCv = tinted('shoe.jpg', cfg.shoes, 512, 0.4), feet = add('shoes', std({ map: ctex(fCv), roughness: 0.6 }));
    { const w = [250, 251, 255], k = [205, 214, 232]; paint(feet.geometry, fCv, (x, y, z) => { if (y < 0.02) return w; if (y > 0.112) return y > 0.112 && y < 0.117 ? k : w; const f = jp.ftL.z - 0.05 - z, side = x < 0 ? -1 : 1, o = Math.abs(x - side * Math.abs(jp.toL.x)); return y > 0.05 && f > 0 && f < 0.075 && o < 0.03 && f % 0.022 < 0.008 ? w : null; }); feet.material.map.needsUpdate = true; }
    // things worn on the head
    const H = Chibi.build(cfg, std, { size: cfg.plain ? 256 : S >= 1024 ? 1024 : 512, ink: cfg.plain ? 1.5 : 1.0, inkColor: '#17131b', skinInk: SKINK, inks }); H.group.position.set(0, 0.314, -0.02); J.head.add(H.group); H.group.scale.setScalar(HEAD);
    { const r = cfg.sex ? 0.043 : 0.05 + (cfg.build - 1) * 0.03, g = new T.LatheGeometry([[r * 1.25, -0.042], [r * 1.18, -0.024], [r * 1.04, -0.004], [r, 0.03], [r, 0.13]].map(q => new T.Vector2(...q)), 20), n = new T.Mesh(g, std({ color: cfg.skin, roughness: 0.8 })); n.material.defines.TOON_SKIN = 1; n.position.set(0, 0.0, 0.004); J.neck.add(n); inks.push(Toon.outline(n, SKINK, cfg.plain ? 1.5 : 1.3)); }
    const top = new T.Group(), ts = 1.5; top.position.set(0, 0.03, 0.002); top.scale.set(ts * 0.945, ts, ts); H.group.add(top); const hr = 0.0885, hz = 0.0865, crown = 0.078;   // hats are modeled small, then sized to the big head
    const hatM = std({ color: cfg.hatColor, roughness: 0.85, side: T.DoubleSide }), trimM = std({ color: cfg.trim, roughness: 0.8 }), dark = std({ color: '#121216', roughness: 0.25, metalness: 0.2 }), frame = std({ color: '#33323a', roughness: 0.3 });
    const rig = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; top.add(o); if (m === hatM) inks.push(Toon.outline(o, INK, cfg.plain ? 1.5 : 0.55)); return o; };
    const dome = (h, low = 0, sq = 2.35) => { const pts = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI / 2, r = Math.cos(a) ** (2 / sq), y = Math.sin(a) ** (2 / sq); pts.push(new T.Vector2(Math.max(0.0001, r), y * h)); } if (low) pts.unshift(new T.Vector2(1, -low)); const g = new T.LatheGeometry(pts, 36); g.scale(hr, 1, hz); g.computeVertexNormals(); return g; };
    const brim = (len, curve, dir, wd = 0.94) => { const g = new T.PlaneGeometry(1, 1, 18, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) * 2.15, t = p.getY(i) + 0.5, s = Math.sin(a), c = Math.cos(a), e = 1 - Math.abs(p.getX(i) * 2) ** 3; p.setXYZ(i, s * hr * (wd + 0.1 * t), 0.004 - (s * s) * curve - t * 0.014, dir * (c * hz * 0.985 + t * len * Math.max(0, e))); } g.computeVertexNormals(); return g; };
    const button = y => rig(new T.SphereGeometry(0.006, 10, 8), hatM, 0, y, 0);
    if (cfg.hat === 1 || cfg.hat === 2) {
      const back = cfg.hat === 2 ? 1 : -1; rig(dome(crown + 0.012, 0.012), hatM); button(crown + 0.013); rig(brim(0.07, 0.022, back), hatM); const e = canvas(128, 96, g => { g.fillStyle = cfg.trim; g.font = '64px "Barlow Condensed", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((cfg.name || 'N')[0].toUpperCase(), 64, 50); });
      const q = new T.LatheGeometry(Array.from({ length: 6 }, (_, i) => { const a = (0.12 + i * 0.1) * Math.PI / 2; return new T.Vector2(Math.cos(a) ** (2 / 2.35) + 0.012, Math.sin(a) ** (2 / 2.35) * (crown + 0.012)); }), 12, back > 0 ? -0.36 : Math.PI - 0.36, 0.72); q.scale(hr, 1, hz); rig(q, std({ map: ctex(e, true), transparent: true, roughness: 0.8 }));
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.52, l = new T.CatmullRomCurve3(Array.from({ length: 9 }, (_, j) => { const b = j / 8 * Math.PI / 2, r = Math.cos(b) ** (2 / 2.35); return new T.Vector3(Math.sin(a) * r * hr * 1.003, Math.sin(b) ** (2 / 2.35) * (crown + 0.0125), Math.cos(a) * r * hz * 1.003); })); rig(new T.TubeGeometry(l, 12, 0.0009, 4), std({ color: shade(cfg.hatColor, 0.7), roughness: 1 })); }
    } else if (cfg.hat === 3) {
      const g = new T.RingGeometry(0.95, 1.95, 48, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getY(i), r = Math.hypot(x, z) - 0.95; p.setXYZ(i, x * hr * (1 - r * 0.06), 0.004 + r * r * 0.052 * (x / Math.hypot(x, z)) ** 2 * 1.5 - r * 0.012 * (z / Math.hypot(x, z)) ** 2, z * hz); } g.computeVertexNormals(); rig(g, hatM);
      const c = dome(0.118, 0.004, 3.4), cp = c.attributes.position; for (let i = 0; i < cp.count; i++) { const y = cp.getY(i) / 0.118, x = cp.getX(i) / hr, z = cp.getZ(i) / hz; if (y > 0.5) { cp.setY(i, cp.getY(i) - 0.032 * Math.exp(-((x / 0.28) ** 2)) * (y - 0.5) * 2); cp.setX(i, cp.getX(i) * (1 - 0.22 * (y - 0.5) * 2 * (z < 0 ? 1.4 : 0.6))); } } c.computeVertexNormals(); rig(c, hatM); const b = new T.CylinderGeometry(1.012, 1.02, 0.02, 40, 1, true); b.scale(hr, 1, hz); rig(b, trimM, 0, 0.012, 0);
    } else if (cfg.hat === 4) { rig(dome(crown + 0.012, 0, 3), hatM); const b = new T.CylinderGeometry(1.0, 1.5, 0.034, 40, 3, true); b.scale(hr, 1, hz); rig(b, hatM, 0, -0.006, 0); }
    else if (cfg.hat === 5) { const b = new T.CylinderGeometry(1.03, 1.03, 0.034, 40, 1, true); b.scale(hr, 1, hz); rig(b, hatM, 0, 0.006, 0); rig(brim(0.066, 0.012, -1, 1.02), hatM, 0, -0.006, 0); }
    else if (cfg.hat === 6) { rig(dome(crown + 0.022, 0.03), hatM); const b = new T.CylinderGeometry(1.05, 1.05, 0.045, 40, 1, true); b.scale(hr, 1, hz); rig(b, trimM, 0, -0.012, 0); }
    if (cfg.glasses) {
      const ey = (Chibi.EY - 0.03) / ts, ez = -0.0765, ex = Chibi.EX / (ts * 0.945) + 0.0005; for (const s of [-1, 1]) {
        if (cfg.glasses === 1) { const g = rig(new T.TorusGeometry(0.0245, 0.002, 8, 30), dark, s * ex, ey, ez); g.rotation.y = -s * 0.16; g.scale.set(1.08, 0.95, 1); } else if (cfg.glasses === 3) { const rr = (p, wt, wb, up, dn, r) => { p.moveTo(-wb + r, -dn); p.lineTo(wb - r, -dn); p.quadraticCurveTo(wb, -dn, wb + (wt - wb) * 0.25, -dn + r); p.lineTo(wt, up - r * 0.7); p.quadraticCurveTo(wt, up, wt - r * 0.7, up); p.lineTo(-wt + r * 0.7, up); p.quadraticCurveTo(-wt, up, -wt, up - r * 0.7); p.lineTo(-wb - (wt - wb) * 0.25, -dn + r); p.quadraticCurveTo(-wb, -dn, -wb + r, -dn); return p; }, sh = rr(new T.Shape(), 0.0362, 0.031, 0.0232, 0.0232, 0.0135); sh.holes.push(rr(new T.Path(), 0.0325, 0.0279, 0.0182, 0.0204, 0.0115)); const g = rig(new T.ExtrudeGeometry(sh, { depth: 0.003, bevelEnabled: true, bevelSize: 0.0009, bevelThickness: 0.0009, bevelSegments: 3, curveSegments: 8 }), frame, s * (ex + 0.0008), ey - 0.0005, ez - 0.0015); g.rotation.y = -s * 0.3; } else { const g = rig(new T.SphereGeometry(0.027, 22, 14), dark, s * ex, ey - 0.001, ez + 0.002); g.scale.set(1.1, 0.8, 0.2); g.rotation.y = -s * 0.2; }
        const p0 = new T.Vector3(s * (ex + (cfg.glasses === 3 ? 0.0342 : 0.0245)), ey + (cfg.glasses === 3 ? 0.015 : 0.004), ez + (cfg.glasses === 3 ? 0.0125 : 0.006)), p1 = new T.Vector3(s * 0.0805, ey + (cfg.glasses === 3 ? 0.008 : 0.004), 0.006), dv = p1.clone().sub(p0), a = rig(new T.CapsuleGeometry(cfg.glasses === 3 ? 0.0032 : 0.002, dv.length(), 4, 6), cfg.glasses === 3 ? frame : dark, (p0.x + p1.x) / 2, (p0.y + p1.y) / 2, (p0.z + p1.z) / 2); a.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dv.normalize());
      } if (cfg.glasses === 3) { const c = new T.CatmullRomCurve3([[-0.0085, 0.0165, 0.001], [-0.0045, 0.0155, -0.002], [0, 0.015, -0.003], [0.0045, 0.0155, -0.002], [0.0085, 0.0165, 0.001]].map(q => new T.Vector3(...q))), b = rig(new T.TubeGeometry(c, 14, 0.0037, 8), frame, 0, ey, ez - 0.004); b.scale.y = 1.05; }   // one arched bridge joins both lenses
      else { const b = rig(new T.CapsuleGeometry(0.0014, 0.018, 4, 6), dark, 0, ey + 0.003, ez - 0.001); b.rotation.z = Math.PI / 2; }
    }
    const grip = {}; for (const s of 'LR') { const g = new T.Group(); g.quaternion.copy(O['ha' + s]).invert(); J['ha' + s].add(g); grip[s] = g; }
    if (!cfg.plain) { if (!TEX.blob) { TEX.blob = new T.CanvasTexture(canvas(128, 128, g => { const q = g.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, 'rgba(0,0,0,.62)'); q.addColorStop(0.5, 'rgba(0,0,0,.26)'); q.addColorStop(1, 'transparent'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); })); TEX.blob.userData = { shared: 1 }; } const b = new T.Mesh(new T.PlaneGeometry(0.95, 0.75), new T.MeshBasicMaterial({ map: TEX.blob, transparent: true, depthWrite: false })); b.rotation.x = -Math.PI / 2; b.position.y = 0.006; root.add(b); }   // soft shadow where the feet meet the floor
    root.scale.setScalar(cfg.height * SIZE); const leg = [jp.hpL.y - jp.knL.y, jp.knL.y - jp.ftL.y];
    root.userData = { head: H, inks, next: 1 + Math.random() * 3, J, R, O, cfg, grip, skel, leg, t: Math.random() * 9, reach: jp.shR.y - jp.elR.y }; pose(root, 'stand', 10); if (Art.has(cfg)) { root.updateMatrixWorld(true); Art.add(root, body, cfg, new T.Box3().setFromObject(H.group).max.y / root.scale.y); } return root;
  }

  /* ---------- poses: joint -> [x, y, z] turns from arms-at-sides. +x swings an arm or thigh forward ---------- */
  const NAMES = ['hips', 'spine', 'chest', 'neck', 'head', ...['L', 'R'].flatMap(s => ['cl', 'sh', 'el', 'ha', 'f1', 'f2', 'th', 'hp', 'kn', 'ft', 'to'].map(b => b + s))];
  const fing = (p, s, a, b = a) => { const k = s === 'L' ? 1 : -1; p['f1' + s] = [0, 0, k * a]; p['f2' + s] = [0, 0, k * b]; p['th' + s] = [0, 0, k * Math.min(0.5, a * 0.4)]; };
  const pinch = (p, s) => { const k = s === 'L' ? 1 : -1; p['f1' + s] = [0, 0, k * -0.04]; p['f2' + s] = [0, 0, k * 0.2]; p['th' + s] = TH.map((v, i) => i ? v * k : v); };   // fingers flat underneath, thumb on top
  const TH = [-1.2, 0, 0];
  function target(name, t, k, cfg) {
    const p = {}, s = Math.sin; for (const j of NAMES) p[j] = [0, 0, 0]; let y = 0, turn = 0; const b = s(t * 1.8), move = name.startsWith('party:') ? +name[6] : cfg.move, arm = 0.1 + Math.max(0, cfg.build - 1) * 0.3;
    p.shL = [0.04, 0, -arm]; p.shR = [0.04, 0, arm]; p.elL = [0.22, 0, 0]; p.elR = [0.22, 0, 0]; fing(p, 'L', 0.38, 0.45); fing(p, 'R', 0.38, 0.45); p.clL[2] = -0.02; p.clR[2] = 0.02; p.chest[0] = 0.02 + b * 0.012;  p.head[1] = s(t * 0.43) * 0.12; p.hips[2] = s(t * 0.5) * 0.015;
    const palmUp = q => { p.elR[1] = -0.75 * q; p.haR[1] = -0.75 * q; }, palmUpL = q => { p.elL[1] = 0.75 * q; p.haL[1] = 0.75 * q; };
    if (name === 'hold' || name === 'aim') { p.shR = [0.03, 0, arm + 0.02]; p.elR = [0.2, -0.22, 0]; p.haR[1] = -0.2; pinch(p, 'R'); p.shL = [0.06, 0, -arm - 0.04]; p.elL = [0.24, 0.6, 0]; p.haL[1] = 0.6; p.clL[2] = p.clR[2] = 0; fing(p, 'L', 0.3, 0.45); p.head[0] = -0.02; p.head[1] *= 0.4; }   // arms down, bags at the sides
    if (name === 'aim') { p.shR = [0.62, 0, 0.04]; p.elR = [1.3, 0, -0.12]; p.haR = [0, 0, 0]; palmUp(1); pinch(p, 'R'); p.shL = [0.32, 0, -0.08 - arm * 0.5]; p.elL = [1.2, 0, 0.1]; p.haL = [0, 0, 0]; palmUpL(1); fing(p, 'L', 0.2, 0.35); p.spine[0] = -0.07; p.chest[0] = -0.06; p.head = [0.08, 0, 0]; p.hpL[0] = 0.12; p.knL[0] = -0.14; p.hpR[0] = -0.05; p.knR[0] = -0.12; }   // set and still, bag up, eyes on the board
    if (name === 'throw') {                                 // compact pitch: drop to the hip, step, sweep through, flick, hold the finish
      const mix = (...v) => { const x = Math.min(1.999, k) , i = x < 0.42 ? 0 : x < 1 ? 1 : 2, q = i === 0 ? x / 0.42 : i === 1 ? (x - 0.42) / 0.58 : x - 1, e = i === 1 ? Math.pow(q, 2.3) : i === 2 ? 1 - (1 - q) * (1 - q) : q * q * (3 - 2 * q); return v[i] + (v[i + 1] - v[i]) * e; }, f = mix(0, 0.35, 1, 1);
      p.shR = [mix(0.62, -0.62, 1.08, 1.62), 0, mix(0.04, 0.08, 0.02, -0.06)]; p.elR = [mix(1.3, 0.36, 0.22, 0.1), mix(-0.75, -0.4, -0.8, -0.55), mix(-0.12, 0, 0, 0)]; p.haR = [mix(0, -0.3, 0.12, 0.42), mix(-0.75, -0.35, -0.7, -0.1), 0]; if (k < 0.97) pinch(p, 'R'); else fing(p, 'R', 0.06, 0.1); p.clR = [0, 0, mix(0, 0.03, 0.12, 0.2)];
      p.shL = [mix(0.32, 0.3, 0.1, -0.05), 0, -0.08 - arm * 0.5]; p.elL = [mix(1.2, 1.1, 0.85, 0.7), 0.75, 0.1]; p.haL[1] = 0.75; fing(p, 'L', 0.2, 0.35);
      p.spine = [mix(-0.07, -0.13, -0.12, -0.08), mix(0, -0.1, 0.06, 0.1), 0]; p.chest = [mix(-0.06, -0.12, -0.1, -0.05), mix(0, -0.12, 0.08, 0.14), 0]; p.head = [mix(0.08, 0.2, 0.18, 0.1), mix(0, 0.18, -0.1, -0.18), 0];
      p.hpL[0] = mix(0.12, 0.4, 0.5, 0.42); p.knL[0] = mix(-0.14, -0.5, -0.34, -0.2); p.hpR[0] = mix(-0.05, -0.02, -0.3, -0.36); p.knR[0] = mix(-0.12, -0.24, -0.3, -0.34); p.ftR[0] = -0.42 * f; p.toR[0] = 0.4 * f;
    }
    if (name === 'sit' || name === 'sitlean') { const l = name === 'sitlean' ? 1 : 0; for (const [q, m] of [['L', -1], ['R', 1]]) { p['hp' + q] = [1.48, 0, m * 0.14]; p['kn' + q] = [-1.42, 0, 0]; p['sh' + q] = [l ? 0.75 : 0.42, 0, m * 0.1]; p['el' + q] = [l ? 1.5 : 0.95, 0, -m * (l ? 0.45 : 0.3)]; fing(p, q, 0.4, 0.5); } p.spine[0] = l ? -0.3 : -0.04; p.chest[0] = l ? -0.18 : 0.02; p.head[0] = l ? 0.34 : 0.04; }
    if (name === 'walk') { const q = t * 7.5, w = s(q), c = Math.cos(q); p.hpL[0] = w * 0.46; p.hpR[0] = -w * 0.46; p.knL[0] = -0.12 - Math.max(0, c) * 0.75; p.knR[0] = -0.12 - Math.max(0, -c) * 0.75; p.ftL[0] = -w * 0.12; p.ftR[0] = w * 0.12; p.shL[0] = -w * 0.42; p.shR[0] = w * 0.42; p.elL[0] = p.elR[0] = 0.42; p.chest[1] = w * 0.08; p.hips[1] = -w * 0.07; }
    if (name === 'bump') {                                  // k: 0 wind up, 1 contact, then pull back
      const e = Math.sin(Math.min(1, k) * Math.PI / 2); p.shR = [0.5 + e * 0.78, 0, -0.18 * e + 0.08]; p.elR = [1.7 - e * 1.28, 0.35, 0]; p.haR = [0, 0.35, 0]; fing(p, 'R', 1.45, 1.6); p.chest[1] = 0.22 * e; p.spine[0] = -0.05 * e; p.head[1] = -0.1; p.hpL[0] = 0.16; p.knL[0] = -0.14; p.hpR[0] = -0.12;
    }
    if (name === 'clap') { const c = Math.abs(s(t * 8.5)); for (const [q, m] of [['L', -1], ['R', 1]]) { p['sh' + q] = [0.75, 0, m * (0.02 + c * 0.16)]; p['el' + q] = [1.35, -m * 0.35, -m * 0.42 + m * c * 0.15]; fing(p, q, 0.08, 0.1); } p.head[0] = 0.05; }
    if (name === 'sad') { p.spine[0] = -0.12; p.chest[0] = -0.16; p.neck[0] = -0.2; p.head = [-0.28, s(t * 3) * 0.22, 0]; for (const [q, m] of [['L', -1], ['R', 1]]) { p['sh' + q] = [-0.28, 0, m * 0.62]; p['el' + q] = [1.35, 0, -m * 0.95]; fing(p, q, 0.6, 0.6); } }
    const M1 = [['L', -1], ['R', 1]];
    if (name === 'point') { p.shR = [1.42 + s(t * 9) * 0.06, 0, 0.02]; p.elR = [0.08, 0, 0]; p.haR = [0, 0.6, 0]; p.f1R = [0, 0, -0.1]; p.f2R = [0, 0, -0.25]; p.chest[1] = 0.12; p.head[0] = 0.05; p.shL = [-0.25, 0, -0.6]; p.elL = [1.3, 0, 0.95]; }
    if (name === 'shush') { p.shR = [0.95, 0, -0.12]; p.elR = [2.2, 0, -0.42]; p.haR = [0.1, -0.9, 0]; fing(p, 'R', 0.5, 0.9); p.head[0] = -0.06; p.head[1] = s(t * 2.4) * 0.12; }
    if (name === 'brush') { const w = s(t * 9); p.shL = [0.95, 0, 0.42 + w * 0.1]; p.elL = [1.75 + w * 0.16, 0, 0.75]; p.haL = [0, 0.4, 0]; fing(p, 'L', 0.15, 0.2); p.head[1] = -0.45; p.head[0] = -0.12; p.clR[2] = 0.16; }
    if (name === 'yawn') { p.shR = [1.0, 0, -0.1]; p.elR = [2.15, 0, -0.35]; fing(p, 'R', 0.25, 0.4); p.shL = [2.7, 0, -0.35]; p.elL = [0.9 + s(t * 2) * 0.2, 0, 0]; p.chest[0] = 0.2; p.neck[0] = 0.12; p.head[0] = 0.24; }
    if (name === 'wave') { p.clR[2] = 0.2; p.shR = [0.35, 0, 1.75]; p.elR = [0, 0, 0.95 + s(t * 11) * 0.38]; p.haR = [0, 1.2, 0]; fing(p, 'R', 0.05, 0.08); p.head[2] = 0.08; }
    if (name === 'bow') { const w = Math.min(1, Math.max(0, s(t * 2.1) + 0.35)); p.spine[0] = -0.4 * w; p.chest[0] = -0.4 * w; p.neck[0] = -0.2 * w; p.shR = [0.75, 0, -0.35]; p.elR = [1.45, 0, -0.5]; p.shL = [-0.45 * w, 0, -0.5]; }
    if (name === 'look') { p.shR = [1.35, 0, 0.32]; p.elR = [2.05, 0, -0.55]; p.haR = [0, -0.5, 0]; fing(p, 'R', 0.1, 0.12); p.head[1] = s(t * 2.6) * 0.5; p.chest[1] = s(t * 2.6) * 0.15; p.spine[0] = -0.12; }
    if (name === 'shrug') { const w = 0.5 + 0.5 * s(t * 5); for (const [q, m] of M1) { p['cl' + q] = [0, 0, m * (0.1 + 0.22 * w)]; p['sh' + q] = [0.28, 0, m * 0.32]; p['el' + q] = [1.35, -m * 0.75, m * 0.35]; p['ha' + q] = [-0.2, -m * 0.75, 0]; fing(p, q, 0.12, 0.2); } p.head[2] = 0.16; }
    if (name === 'laugh') { const w = Math.abs(s(t * 9)); p.shR = [0.45, 0, -0.1]; p.elR = [1.55, 0, -0.65]; p.shL = [-0.15, 0, -0.35]; p.elL = [0.5, 0, 0]; p.spine[0] = 0.06 + w * 0.05; p.chest[0] = 0.08 + w * 0.07; p.head[0] = 0.12 + w * 0.08; }
    if (name === 'nope') { p.head[1] = s(t * 6) * 0.42; p.head[0] = -0.06; for (const [q, m] of M1) { p['sh' + q] = [-0.28, 0, m * 0.62]; p['el' + q] = [1.35, 0, -m * 0.95]; fing(p, q, 0.6, 0.6); } }
    if (name === 'party' || name.startsWith('party:')) {
      const q = t * 7;
      if (move === 0) { const l = s(q / 2), u = Math.max(0, l), v = Math.max(0, -l); p.hpL = [u * 0.85, 0, -0.06]; p.knL[0] = -u * 1.15; p.hpR = [v * 0.85, 0, 0.06]; p.knR[0] = -v * 1.15; p.shL = [-0.25, 0, -0.65]; p.elL = [1.35, 0, 0.95]; p.shR = [-0.25, 0, 0.65]; p.elR = [1.35, 0, -0.95]; p.hips[2] = l * 0.1; p.chest[2] = -l * 0.1; turn = s(q / 4) * 0.6; }
      if (move === 1) { const l = Math.max(0, s(q / 2.5)); for (const [e, m] of [['L', -1], ['R', 1]]) { p['cl' + e] = [0, 0, m * 0.15]; p['sh' + e] = [0.1, 0, m * 1.42]; p['el' + e] = [0, 0, m * (1.55 + l * 0.65)]; fing(p, e, 1.4, 1.5); } p.chest[2] = s(q / 5) * 0.14; p.hpL[2] = -0.2; p.hpR[2] = 0.2; }
      if (move === 2) { const st = Math.round(s(q / 3)) > 0 ? 1 : -1, u = Math.round(Math.cos(q / 3)); p.shL = [0, 0, -1.4]; p.elL = [st * 1.5, 0, 0]; p.shR = [0, 0, 1.4]; p.elR = [-st * 1.5, 0, 0]; if (st < 0) p.elL = [0, 0, 1.4]; else p.elR = [0, 0, -1.4]; p.head[1] = u * 0.6; turn = u * 0.3; }
      if (move === 3) { const l = Math.abs(s(q / 2)); for (const [e, m] of [['L', -1], ['R', 1]]) { p['cl' + e] = [0, 0, m * 0.25]; p['sh' + e] = [2.55 + l * 0.3, 0, m * 0.3]; p['el' + e] = [0.75 - l * 0.6, 0, 0]; p['ha' + e] = [0.9 - l * 0.6, 0, 0]; fing(p, e, 0.1, 0.1); } y = l * 0.12; p.knL[0] = p.knR[0] = -0.5 * (1 - l); p.hpL[0] = p.hpR[0] = 0.25 * (1 - l); }
      if (move === 4) { p.shL = [0.95, 0, -0.62]; p.elL = [0.85, 0, 0]; palmUpL(1); fing(p, 'L', 0.8, 1); p.shR = [0.25, 0, 0.3]; p.elR = [1.3 + s(q * 1.6) * 0.25, 0, -0.85]; p.chest[0] = 0.12 + s(q) * 0.1; p.head[0] = s(q) * 0.28; p.hpL[2] = -0.25; p.hpR[2] = 0.25; p.knL[0] = p.knR[0] = -0.12; }
    }
    return { p, y, turn };
  }
  const E = new T.Euler(), Q = new T.Quaternion(), PARENT = {};
  function pose(ch, name, dt, k = 0) {
    Art.pose(ch, name, dt, k); const u = ch.userData; u.t += dt; { u.next -= dt; if (u.next < -0.16) u.next = 1.8 + Math.random() * 3.6; const v = u.next < 0 ? Math.sin(Math.min(1, -u.next / 0.16) * Math.PI) : 0; u.head.set(name.startsWith('party') || name === 'laugh' ? 'smile' : v > 0.35 ? 'blink' : name === 'sad' ? 'sad' : name === 'aim' || name === 'throw' ? 'aim' : name === 'clap' || name === 'bump' || name === 'wave' ? 'smile' : 'open'); } const { p, y, turn } = target(name, u.t, k, u.cfg), a = name === 'throw' || name === 'bump' ? 1 - Math.exp(-dt * 38) : 1 - Math.exp(-dt * 10);
    if (!PARENT.neck) M.bones.forEach(([n, q]) => PARENT[n] = q < 0 ? null : M.bones[q][0]);
    for (const j in p) { const r = u.R[j]; r.x += (p[j][0] - r.x) * a; r.y += (p[j][1] - r.y) * a; r.z += (p[j][2] - r.z) * a; const b = u.J[j].quaternion; Q.setFromEuler(E.set(r.x, r.y, r.z)); if (PARENT[j]) b.copy(u.O[PARENT[j]]).invert().multiply(Q).multiply(u.O[j]); else b.copy(Q); }
    // keep the lower foot on the floor
    const [A, B] = u.leg, drop = s => A * Math.cos(u.R['hp' + s].x) + B * Math.cos(u.R['hp' + s].x + u.R['kn' + s].x), b = ch.children[0]; u.y = (u.y || 0) + (y - (u.y || 0)) * a; b.position.y = u.y - (A + B - Math.max(drop('L'), drop('R'))); u.turn = (u.turn || 0) + (turn - (u.turn || 0)) * a; b.rotation.y = u.turn;
  }
  function dispose(ch) { ch.userData.head && ch.userData.head.dispose(); ch.traverse(o => { if (o.userData && o.userData.keep) return; if (o.geometry) o.geometry.dispose(); if (o.material && !Array.isArray(o.material)) { const m = o.material.map; if (m && !(m.userData && m.userData.shared)) m.dispose(); o.material.dispose(); } }); ch.userData.skel && ch.userData.skel.dispose(); if (ch.parent) ch.parent.remove(ch); }
  return { logo: () => IMG['logo.webp'] && IMG['logo.webp'].img, picture, load, build, pose, dispose, OPTIONS, DEFAULT, PRESETS, shade };
})();

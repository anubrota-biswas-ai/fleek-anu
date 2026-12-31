// Renders a carousel: node build.js [content.json] [outDir]  ->  slide PNGs, carousel.pdf, carousel.html
// Defaults: slides.json -> export/. Set "theme" in the content file (original | milo). Edit content there, city.json for the skyline. Geometry is in "native" units; each slide's camera zooms it.
const fs = require('fs'), path = require('path');
const at = (...p) => path.join(__dirname, ...p);
const [SRC = 'slides.json', OUT = 'export'] = process.argv.slice(2);
const data = JSON.parse(fs.readFileSync(path.resolve(__dirname, SRC))), city = JSON.parse(fs.readFileSync(at('city.json')));

// ---------- themes: same scene, different brand ----------
const THEMES = {
  original: {
    ink: '#32223f', paper: '#f8f6fb', side: '#e9e3f1', street: '#dac7f4', muteLine: '#ddd3ea', glass: '#d6cce6',
    bg: { yellow: '#f4eba6', mint: '#c9eadf', purple: '#dac7f4', pink: '#f2c5d9', paper: '#f8f6fb' },
    // top / left / right faces, arc
    pal: {
      purple: { t: '#dac7f4', l: '#cfbce6', r: '#bbadd1', arc: '#8f6dbd' }, yellow: { t: '#f6ea86', l: '#e8de7c', r: '#d1ca6f', arc: '#b8a31f' },
      mint: { t: '#c5ebdc', l: '#bbdfd1', r: '#a9cabf', arc: '#318f6d' }, pink: { t: '#f2c5d9', l: '#e5bcce', r: '#d0aab9', arc: '#cf568a' },
    },
    hq: { t: '#3a2a47', l: '#372742', r: '#31253d' }, hqGlass: '#f6ea86',
    prop: { ball: '#ee8fb4', roof: '#ee8fb4', tank: '#f2c5d9', lip: '#fae2eb', tree: '#c5ebdc', lines: '#b3a4c9', y: '#f6ea86', m: '#c5ebdc', p: '#dac7f4' },
  },
  milo: {
    ink: '#0b1a2e', paper: '#f7fcff', side: '#d9ecfb', street: '#abe0ff', muteLine: '#cfe0f0', glass: '#c3d8ec', pixel: true,
    bg: { sky: '#e0f3ff', blue: '#dbe7ff', violet: '#e6e1ff', white: '#fff' },
    ramp: {
      sky: ['#ffffff', '#f7fcff', '#edf8ff', '#e5f5ff', '#ddf2ff', '#d5f0ff', '#cfedff', '#c8ecff', '#b9e4ff', '#b3dfff', '#add9fe', '#a3cefc'],
      blue: ['#ffffff', '#f8fbff', '#f0f6ff', '#e6f0ff', '#dbe9ff', '#d0e2ff', '#c5dbff', '#bad4ff', '#aecbfd', '#a3c1fb', '#9abbf7', '#98b2f4'],
      white: ['#ffffff', '#ffffff', '#fdfeff', '#fbfdff', '#f8fcff', '#f5faff', '#f1f8ff', '#edf6ff', '#e8f3ff', '#e3f0ff', '#deedff', '#d9e9ff'],
      violet: ['#ffffff', '#fbfaff', '#f5f3ff', '#efecff', '#e8e4ff', '#e1dcff', '#dad4ff', '#d3cbff', '#cbc2ff', '#c3b8ff', '#baaaff', '#ab9cf5'],
    },
    pal: {
      blue: { t: '#8dbcff', l: '#4b8bf8', r: '#2c66f2', arc: '#2c66f2', glass: '#fff' }, violet: { t: '#b3a6ff', l: '#7f68f3', r: '#5f49dc', arc: '#5f49dc', glass: '#fff' },
      sky: { t: '#c8ecff', l: '#91d8ff', r: '#60bbff', arc: '#3aa3ee' }, lavender: { t: '#e8e4ff', l: '#cfc5ff', r: '#b5a5fb', arc: '#9783ee' },
      orchid: { t: '#ecc9ff', l: '#d39bfb', r: '#b377ff', arc: '#a35ff0' },
    },
    hq: { t: '#1d3358', l: '#10213b', r: '#0b1a2e' }, hqGlass: '#77cdff',
    prop: { ball: '#7f68f3', roof: '#4b8bf8', tank: '#c8ecff', lip: '#f0f9ff', tree: '#91d8ff', lines: '#9aa7b6', y: '#91d8ff', m: '#b3a6ff', p: '#8dbcff' },
  },
};
const T = THEMES[data.theme || 'original'], INK = T.ink, BG = T.bg, PAL = T.pal;
const N = 15, TW = 48, TH = 24, BW = 39, BH = 19.5;       // grid, tile half-size, building half-size
const CORE = { w: 96, z: 279.5, w2: 58, z2: 474 };        // central HQ: two stacked blocks
const n = v => +v.toFixed(2);
const pts = a => a.map(p => p.map(n).join(',')).join(' ');
const base = (i, j) => [(i - j) * TW, (i + j + 1 - 2 * N) * TH]; // ground centre of a cell; origin = front corner of the plate

// ---------- logos ----------
const uri = f => `data:image/${f.endsWith('svg') ? 'svg+xml' : 'png'};base64,${fs.readFileSync(at('logos', f)).toString('base64')}`;
// size = share of the badge diameter; fill = colour behind the mark; dx nudges it (first logo of a pair is part-covered)
const LOGO = {
  milo: { f: 'milo.svg', size: .62, pairSize: .52, pairDx: -.13, fill: 'url(#milo)' }, openai: { f: 'openai.svg', size: .75 }, notion: { f: 'notion.svg', size: .56 },
  gemini: { f: 'gemini.svg', size: .66 }, claude: { f: 'claude.svg', size: .72, fill: '#d97757', white: true },
  grokbot: { f: 'grokbot.svg', size: 1.06 },
  obsidian: { f: 'obsidian.svg', size: .7 },
  canva: { f: 'canva.svg', size: 1 }, apollo: { f: 'apollo.svg', size: 1.02, fill: '#ebf212' }, smartlead: { f: 'smartlead.svg', size: .9, fill: '#6e58f1' },
  fullenrich: { f: 'fullenrich.svg', size: .7 }, heyreach: { f: 'heyreach.svg', size: 1.15 }, clay: { f: 'clay.png', size: .76 }, salesfinity: { f: 'salesfinity.png', size: 1.08, fill: '#4a2bc9' },
};
const FILL = {"huddlekit": "#ff5800", "hightouch": "#034a4e", "vimcal": "#050112", "wispr": "#1a1a1a"}; // disc colour behind raster logos that are not on white
for (const f of fs.readdirSync(at('logos')).filter(f => f != 'avatar.png')) {
  const k = f.split('.')[0]; LOGO[k] ??= { f, size: f.endsWith('svg') ? .56 : 1, fill: FILL[k] || '#fff' };
}
const logo = (k, cx, cy, r, paired) => {
  const L = LOGO[k]; if (!L) throw Error('No logo file for ' + k);
  const s = 2 * r * (paired && L.pairSize || L.size), dx = paired && L.pairDx ? L.pairDx * 2 * r : 0;
  return (L.fill ? `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${L.fill}"/>` : '') +
    `<image href="${uri(L.f)}" x="${n(cx + dx - s / 2)}" y="${n(cy - s / 2)}" width="${n(s)}" height="${n(s)}"${L.white ? ' style="filter:brightness(0) invert(1)"' : ''}${L.size == 1 && L.f.endsWith('png') ? ' style="clip-path:circle(46%)"' : /^(apollo|smartlead|salesfinity)\./.test(L.f) ? ' style="clip-path:circle(49%)"' : ''}/>`;
};

// ---------- scene ----------
function box(x, y, h, w, c, stroke, sw) {
  const q = w / 2, t = y - h;
  return `<g stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"><polygon fill="${c.l}" points="${pts([[x - w, t], [x, t + q], [x, y + q], [x - w, y]])}"/>` +
    `<polygon fill="${c.r}" points="${pts([[x + w, t], [x, t + q], [x, y + q], [x + w, y]])}"/><polygon fill="${c.t}" points="${pts([[x, t - q], [x + w, t], [x, t + q], [x - w, t]])}"/></g>`;
}
function windows(x, y, h, w, col, op = 1, z0 = 24.5) {
  let d = ''; const inset = w > BW ? 7.5 : w * .17, A = inset, B = w - inset;
  for (let z = z0; z <= h - 14; z += 33) {
    d += `M${n(x - w + A)} ${n(y - z + A / 2)}L${n(x - w + B)} ${n(y - z + B / 2)}M${n(x + w - B)} ${n(y - z + B / 2)}L${n(x + w - A)} ${n(y - z + A / 2)}`;
  }
  return d && `<path d="${d}" stroke="${col}" stroke-opacity="${op}" stroke-width="3" stroke-dasharray="5 4" fill="none"/>`;
}
const S = `stroke="${INK}" stroke-width="2"`;
const PROP = {
  antenna: (x, y) => `<path d="M${x} ${y}V${n(y - 36)}" ${S}/><circle cx="${x}" cy="${n(y - 40)}" r="3.7" fill="${T.prop.ball}" ${S}/>`,
  tank: (x, y) => `<g ${S} stroke-linejoin="round" transform="translate(${x} ${n(y + 3)})"><path d="M-9 0V-15M9 0V-15" fill="none"/><path d="M-12-36V-15H12V-36" fill="${T.prop.tank}"/><ellipse cy="-36" rx="12" ry="5.3" fill="${T.prop.lip}"/><path d="M-11.4-36L0-47.5L11.4-36" fill="${T.prop.roof}"/></g>`,
  board: (x, y, c) => `<g ${S} transform="translate(${x} ${n(y)})"><path d="M-12 0V-12M12 0V-12"/><rect x="-24" y="-45" width="48" height="33" rx="4.5" fill="#fff"/><rect x="-24" y="-45" width="48" height="10.5" rx="4.5" fill="${T.prop[c]}"/><g stroke="none" fill="${INK}"><circle cx="-16.6" cy="-39.7" r="1.9"/><circle cx="-10.6" cy="-39.7" r="1.9"/></g><path d="M-16.5-25.4H16.5M-16.5-17.9H6" stroke="${T.prop.lines}" stroke-width="3"/></g>`,
  tree: (x, y) => `<path d="M${x} ${y}V${y - 12}" ${S}/><ellipse cx="${x}" cy="${y - 25}" rx="13.5" ry="15" fill="${T.prop.tree}" ${S}/>`,
};
const key = s => s.split(',').map(Number);
// Content can move winners: a tower with its own height "h" replaces whatever stood on that cell, and unused stock towers become plain buildings.
if (Object.values(data.towers).some(t => t.h)) {
  for (const [k, [h]] of Object.entries(city.towers)) if (!data.towers[k]) city.cells[k] = Math.round(h * .55);
  city.towers = {};
  for (const [k, t] of Object.entries(data.towers)) { delete city.cells[k]; city.towers[k] = [t.h]; }
  const free = c => !data.towers[String(c)];
  city.props.antenna = city.props.antenna.filter(free); city.props.tank = city.props.tank.filter(free); city.props.board = city.props.board.filter(b => free(b[0])); city.trees = city.trees.filter(free);
}
function scene(slide) {
  const full = slide.type != 'category', out = [], items = [];
  const plate = [[0, 0], [N * TW, -N * TH], [0, -2 * N * TH], [-N * TW, -N * TH]];
  const W = N * TW, Y = -N * TH, D = 69;
  // plate + hard shadow
  out.push(`<polygon fill="${INK}" points="${pts([[-W - 1, Y + 8], [0, 8], [W + 1, Y + 8], [W + 1, Y + D + 8.3], [0, D + 8.8], [-W - 1, Y + D + 8.3]])}"/>`);
  out.push(`<g stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"><polygon fill="#fff" points="${pts([[-W, Y], [0, 0], [0, D], [-W, Y + D]])}"/><polygon fill="${T.side}" points="${pts([[W, Y], [0, 0], [0, D], [W, Y + D]])}"/><polygon fill="${T.paper}" points="${pts(plate)}"/></g>`);
  let st = ''; const g = (i, j) => `${n((i - j) * TW)} ${n((i + j) * TH - 2 * N * TH)}`;
  for (const s of [3.5, 7.5, 11.5]) st += `M${g(s, 0)}L${g(s, N)}M${g(0, s)}L${g(N, s)}`;
  out.push(`<path d="${st}" stroke="${T.street}" stroke-width="2.5" stroke-dasharray="8 10" fill="none"/>`);

  const low = h => Math.max(18, h * .42);               // muted skyline on category slides
  const white = { t: '#fff', l: '#f2f2f2', r: '#dbdbdb' }, mute = { t: '#fff', l: '#fbfbfd', r: '#f3f3f3' };
  const add = (i, j, svg, o = 0) => items.push([i + j + o, svg]);
  for (const [k, h] of Object.entries(city.cells)) {
    const [i, j] = key(k), [x, y] = base(i, j);
    add(i, j, full ? box(x, y, h, BW, white, INK, 2) + windows(x, y, h, BW, T.glass) : box(x, y, low(h), BW, mute, T.muteLine, 1.6));
  }
  const badges = [], arcs = [], apex = [0, -N * TH - CORE.z2 - 110];
  const r = slide.type == 'category' ? 30 : slide.type == 'cover' ? 31 : 26.5, dy = slide.type == 'category' ? 50.5 : slide.type == 'cover' ? 52 : 47, z = slide.camera.zoom;
  for (const [k, [h]] of Object.entries(city.towers)) {
    const W = data.towers[k], [i, j] = key(k), [x, y] = base(i, j), on = W && (full || W.cat == slide.cat), P = W && PAL[data.categories[W.cat].palette];
    if (!W && full) { add(i, j, box(x, y, 126, BW, white, INK, 2) + windows(x, y, 126, BW, T.glass)); continue; }
    add(i, j, on ? box(x, y, h, BW, P, INK, 2) + windows(x, y, h, BW, P.glass || INK, P.glass ? .75 : .3) : box(x, y, low(h), BW, mute, T.muteLine, 1.6));
    if (!on) continue;
    badges.push([i + j, badge(slide.camera.x + x * z, slide.camera.y + (y - h) * z, W.logos, r, dy, (slide.blur || []).includes(k))]);
    if (full && Math.abs(x) * z >= 80) { const ex = x, ey = y - h - dy / z; arcs.push(`<path d="M${apex.map(n).join(' ')}Q${n(ex / 2)} ${n(apex[1] - (110 + .12 * Math.abs(ex) * z) / z)} ${n(ex)} ${n(ey)}" stroke="${P.arc}"/>`);
      if (T.pixel) for (const t of [.3, .62]) { const cy = apex[1] - (110 + .12 * Math.abs(ex) * z) / z, X = ex * t, Y = apex[1] * (1 - t) ** 2 + 2 * cy * t * (1 - t) + ey * t * t; arcs.push(`<rect x="${n(X - 4)}" y="${n(Y - 4)}" width="8" height="8" fill="${P.arc}" stroke="none"/>`); } }
  }
  if (full) {
    const y = -N * TH, k = T.hq;
    add(7, 7, box(0, y, CORE.z, CORE.w, k, INK, 2) + windows(0, y, CORE.z, CORE.w, T.hqGlass, 1, 15.5) + box(0, y - CORE.z, CORE.z2 - CORE.z, CORE.w2, k, INK, 2) + windows(0, y - CORE.z, CORE.z2 - CORE.z, CORE.w2, T.hqGlass) + (data.hq == 'milo' ? appIcon : medal)(0, y - CORE.z2 - 63.4), .1);
    const H = c => city.cells[c] ?? city.towers[c][0], top = c => { const [i, j] = c, [x, y] = base(i, j); return [i, j, x, n(y - H(i + ',' + j))]; };
    for (const t of ['antenna', 'tank']) for (const c of city.props[t]) { const [i, j, x, y] = top(c); add(i, j, PROP[t](x, y), .01); }
    for (const [c, col] of city.props.board) { const [i, j, x, y] = top(c); add(i, j, PROP.board(x, y, col), .01); }
    for (const [i, j] of city.trees) add(i, j, PROP.tree(...base(i, j)));
  }
  items.sort((a, b) => a[0] - b[0]); badges.sort((a, b) => a[0] - b[0]);
  out.push(...items.map(i => i[1]), `<g fill="none" stroke-width="${2.5 / z}">${arcs.join('')}</g>`);
  const cam = slide.camera;
  return { art: `<g transform="translate(${cam.x} ${cam.y}) scale(${z})">${out.join('')}</g>`, badges: badges.map(b => b[1]).join('') };
}
function badge(x, roof, logos, r, dy, blur) {
  const cy = roof - dy, off = logos.length > 1 ? r * .71 : 0;
  const pole = `<path d="M${n(x)} ${n(cy + r)}V${n(roof - 4)}" stroke="${INK}" stroke-width="2"/>`;
  const one = (k, q) => { const cx = x + (logos.length > 1 ? (q ? off : -off) : 0), o = r + 4;
    return `<circle cx="${n(cx + 4)}" cy="${n(cy + 4)}" r="${o}" fill="${INK}"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${o}" fill="#fff"/>${blur ? `<clipPath id="b${Math.round(cx)}-${Math.round(cy)}"><circle cx="${n(cx)}" cy="${n(cy)}" r="${r}"/></clipPath><g clip-path="url(#b${Math.round(cx)}-${Math.round(cy)})"><g filter="url(#blur)">${logo(k, cx, cy, r + 5, logos.length > 1 && !q)}</g></g>` : logo(k, cx, cy, r - 1, logos.length > 1 && !q)}<circle cx="${n(cx)}" cy="${n(cy)}" r="${r}" fill="none" stroke="${INK}" stroke-width="2"/>`; };
  const b = logos.map(one).join('');
  return logos.length > 1 ? pole + b : b + pole;
}
function medal(x, y) {
  const p = []; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, R = i % 2 ? 31.4 : 38.3; p.push([R * Math.sin(a), -R * Math.cos(a)]); }
  const s = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, R = i % 2 ? 5.2 : 11.6; s.push([R * Math.sin(a), -R * Math.cos(a)]); }
  const rib = m => `<path transform="scale(${m} 1)" d="M-19 28L-25 64.5L-15.4 57.3L-7 66.5L-4.6 28Z" fill="${T.prop.roof}"/>`;
  return `<g transform="translate(${x} ${y})" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M0 30V68.7" stroke-width="4"/>${rib(1)}${rib(-1)}<polygon points="${pts(p)}" fill="${T.prop.y}"/><circle r="20.7" fill="#fff" stroke-width="3.5"/><polygon points="${pts(s)}" fill="${INK}" stroke="none"/></g>`;
}
function appIcon(x, y) {
  return `<g transform="translate(${x} ${y})"><path d="M0 30V68.7" stroke="${INK}" stroke-width="4"/><rect x="-33" y="-33" width="66" height="66" rx="7" fill="url(#milo)" stroke="${INK}" stroke-width="3"/><image href="${uri('milo.svg')}" x="-24" y="-24" width="48" height="48"/></g>`;
}
// Milo's brick mosaic: 3:1 bricks, each row stepped by a third, colour picked from a ramp
function mosaic(hue, idx) {
  const R = T.ramp[hue], h = 27, w = 81, o = [], flip = idx % 2;
  for (let r = 0; r < 50; r++) for (let c = -1; c < 15; c++) {
    const x = c * w + (r * 7 % 3) * h, y = r * h, u = Math.min(1, Math.max(0, (x + w / 2) / 1080)), v = y / 1350, side = flip ? u : 1 - u;
    const f = .1 + .62 * v + .34 * side * v + .16 * (1 - v) * side + .05 * Math.sin(r * 12.9 + c * 78.2);
    o.push(`<rect x="${x}" y="${y}" width="${w + .5}" height="${h + .5}" fill="${R[Math.max(0, Math.min(R.length - 1, Math.floor(f * R.length)))]}"/>`);
  }
  return o.join('');
}
const pixelCloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-14H10V-24H20V-34H30V-44H56V-36H68V-28H78V-14H88V0Z" fill="#fff" stroke="${INK}" stroke-width="2.3"/></g>`;
const DIGIT = { 1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'], 2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'], 3: ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'], 4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'], 5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'], 6: ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'], 7: ['#####', '....#', '...#.', '...#.', '..#..', '..#..', '..#..'] };
const digit = (d, x, y, s = 13) => DIGIT[d].map((row, r) => [...row].map((c, q) => c == '#' ? `<rect x="${x + q * s}" y="${y + r * s}" width="${s - 2}" height="${s - 2}" fill="${['#91d8ff', '#60bbff', '#4698f8', '#3876ef', '#2c66f2', '#3f45d0', '#5538c8'][r]}"/>` : '').join('')).join('');
const cloud = (x, y, s) => T.pixel ? pixelCloud(x, y, s) : `<g transform="translate(${x} ${y}) scale(${s})"><path d="M3 0A17 17 0 0 1 15.2-26.3A20.6 20.6 0 0 1 53.5-33.6A16.4 16.4 0 0 1 82.4-21.4A16.2 16.2 0 0 1 80.3 0Z" fill="#fff" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/></g>`;

// ---------- slide furniture ----------
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const miniLogos = ls => `<svg class="mini" width="${ls.length > 1 ? 68 : 40}" height="40">${ls.map((k, q) => `<circle cx="${20 + 28 * q}" cy="20" r="20" fill="#fff"/>${logo(k, 20 + 28 * q, 20, 18, ls.length > 1 && !q)}<circle cx="${20 + 28 * q}" cy="20" r="19" fill="none" stroke="${INK}" stroke-width="2"/>`).join('')}</svg>`;
function render(slide, idx) {
  const { art, badges } = scene(slide), num = String(idx + 1).padStart(2, '0') + '/' + String(data.slides.length).padStart(2, '0');
  const top = slide.type == 'cover';
  const defs = `<defs><filter id="blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter><linearGradient id="fg${idx}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${top ? 455 : 1201}" y2="${top ? 557 : 1283}"><stop offset="0" stop-color="${top ? '#000' : '#fff'}"/><stop offset="1" stop-color="${top ? '#fff' : '#000'}"/></linearGradient><mask id="m${idx}" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1350"><rect width="1080" height="1350" fill="url(#fg${idx})"/></mask></defs>`;
  const layer = (inner, z) => `<svg class="layer" style="z-index:${z}" viewBox="0 0 1080 1350" width="1080" height="1350">${inner}</svg>`;
  const pal = c => PAL[data.categories[c].palette].t;
  const cards = (slide.cards || []).map(c => `<div class="card" style="left:${c.x}px;top:${c.y}px;width:${c.w}px"><div class="award" style="background:${pal(slide.cat)}">${esc(c.award)}</div><div class="win">${miniLogos(c.logos)}<b${c.winner.length < 20 ? ' class="one"' : ''}>${esc(c.winner)}</b></div></div>`).join('');
  const count = c => Object.values(data.towers).filter(t => t.cat == c).length;
  const pills = (slide.pills || []).map(p => `<div class="pill" style="left:${p.x}px;top:${p.y}px;background:${pal(p.cat)}">${esc(data.categories[p.cat].label)}<i>· ${count(p.cat)}</i></div>`).join('');
  const a = data.author;
  return `<section class="slide ${slide.type} ${data.theme || 'original'}" style="background:${BG[slide.bg]}">` +
    layer(defs + (T.pixel ? mosaic(slide.bg, idx) + (top ? '' : digit(idx + 1, 36, 1230)) : '') + `<g mask="url(#m${idx})">${top ? cloud(68.8, 622, 1) + cloud(918, 570.5, .83) : ''}${art}</g>`, 1) + layer(badges, slide.type == 'category' ? 4 : 2) +
    (top ? '' : `<div class="kick">${data.series} · ${num}</div>`) + `<h1>${slide.title.map((t, i) => i === slide.accent ? `<span>${esc(t)}</span>` : esc(t)).join('<br>')}</h1>` + (slide.aside ? `<div class="aside">${esc(slide.aside)}</div>` : '') +
    cards + pills + (top ? '' : `<footer><img src="${uri(a.photo)}" alt=""><span>${esc(a.name)}</span><em>·</em><strong>${esc(a.role)}</strong></footer>${data.note && slide.cards ? `<div class="note">${esc(data.note)}</div>` : ''}`) + `</section>`;
}
const font = (fam, f, w) => `@font-face{font-family:${fam};font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(at('fonts', f)).toString('base64')}) format("woff2")}`;
const css = [font('Fraunces', 'Fraunces.woff2', '100 900'), font('"DM Sans"', 'DMSans.woff2', '100 1000'), font('"DM Mono"', 'DMMono-400.woff2', 400), font('"DM Mono"', 'DMMono-500.woff2', 500), font('Caveat', 'Caveat-700.woff2', 700)].join('') + `
*{box-sizing:border-box;margin:0}body{background:#fff;color:${INK};-webkit-print-color-adjust:exact;print-color-adjust:exact}
.slide{position:relative;width:1080px;height:1350px;overflow:hidden;break-after:page}.slide:last-child{break-after:auto}.layer{position:absolute;inset:0}
h1,.kick,.aside,footer{position:absolute;left:0;width:100%;text-align:center;z-index:5}
h1{font:600 130px/127px Fraunces;letter-spacing:-.025em;top:100px;white-space:nowrap}
.cover h1{font-size:192px;line-height:169px;letter-spacing:-.045em;top:67px;left:-1.5px}.outro h1{font-size:120px;line-height:118px;letter-spacing:-.025em;top:99px}
.kick{font:500 18px/24px "DM Mono";letter-spacing:.08em;top:56px}.aside{font:700 75px/80px Caveat;top:419px}
footer{top:1283px;height:38px;display:flex;justify-content:center;align-items:center;font:500 19px/38px "DM Sans"}footer img{width:38px;height:38px;border-radius:50%;margin-right:10px}footer em{margin:0 14px;font:700 24px/31px "DM Sans"}footer strong{font-weight:700}
.card{position:absolute;z-index:3;border:2px solid ${INK};border-radius:10px;background:#fff;box-shadow:4px 4px 0 ${INK}}
.award{border-bottom:2px solid ${INK};border-radius:8px 8px 0 0;font:500 14px/17px "DM Mono";padding:7px 12px 8px}
.win{display:flex;align-items:center;gap:10px;padding:9px 12px 11px;min-height:60px}.mini{flex:none}.win b{font:700 21px/25px "DM Sans"}.win b.one{margin-top:-1px}
.pill{position:absolute;z-index:3;border:2px solid ${INK};border-radius:10px;box-shadow:4px 4px 0 ${INK};font:700 25.2px/48.5px "DM Sans";padding:0 14px;white-space:nowrap}.pill i{font:500 15px "DM Mono";margin-left:6px}` + (T.pixel ? font('"Host Grotesk"', 'HostGrotesk.woff2', '300 800') + `
.milo,.milo *{font-family:"Host Grotesk",sans-serif!important}
.milo h1{font-weight:500;font-size:118px;letter-spacing:-.04em;line-height:116px;top:102px}.milo h1 span{color:#2c66f2}
.milo.cover h1{font-size:162px;line-height:176px;letter-spacing:-.045em;top:52px;left:0}.milo.outro h1{font-size:112px;line-height:112px;top:98px}
.milo .aside{color:#2c66f2;font-weight:500;font-size:56px;letter-spacing:-.03em;top:420px}
.milo .kick{color:#2c66f2;font-weight:600;font-size:19px;letter-spacing:.04em}
.milo .card,.milo .pill{border-radius:2px}.milo .award{border-radius:0;font-weight:500;font-size:16px;letter-spacing:-.01em}
.milo .win b{font-weight:600;text-wrap:balance;font-size:22px;letter-spacing:-.02em}.milo .pill{font-weight:600;letter-spacing:-.02em}.milo .pill i{letter-spacing:0;font-weight:500}
.milo footer{font-weight:500;color:#3b4a5c}.milo footer img{border-radius:6px}.milo footer strong{font-weight:600;color:#0b1a2e}
.note{position:absolute;right:36px;top:1283px;font:500 15px/38px "Host Grotesk";color:#3b4a5c;z-index:5}` : '');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Awards carousel</title><style>${css}</style></head><body><svg width="0" height="0" style="position:absolute"><defs><linearGradient id="milo" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#7ba9ff"/><stop offset=".5" stop-color="#9b8cff"/><stop offset="1" stop-color="#b377ff"/></linearGradient></defs></svg>${data.slides.map(render).join('')}</body></html>`;
(async () => {
  const { chromium } = require('playwright');
  const out = f => path.resolve(__dirname, OUT, f);
  fs.mkdirSync(out(''), { recursive: true }); fs.writeFileSync(out('carousel.html'), html);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
  await p.setContent(html, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  const s = await p.$$('.slide'); for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: out(`slide-${i + 1}.png`) });
  await p.pdf({ path: out('carousel.pdf'), width: '15in', height: '18.75in', scale: 4 / 3, printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  await b.close();
})();

/* Year-in-review carousel engine. Every slide is a pure function of time, drawn on one canvas in a 720x900 space. */
const W = 720, H = 900, TAU = Math.PI * 2;
const THEMES = {
  source: { red: '#d8302d', coral: '#e67a5c', pink: '#f2b5a0', yellow: '#dba41f', blue: '#95baca', blueDeep: '#4f8ba6', paper: '#f0f0e8', ink: '#1c1d1c', green: '#4f9a6c', white: '#ffffff', name: 'source', flash: '90,0,0', night: '10,14,20', title: '#d8302d' },
  milo: { red: '#2c66f2', coral: '#9b8cff', pink: '#cfc5ff', yellow: '#60bbff', blue: '#a9d9ff', blueDeep: '#5f49dc', paper: '#f7fcff', ink: '#0b1a2e', green: '#5464d4', white: '#ffffff', name: 'milo', flash: '9,28,120', night: '9,20,44', title: '#2c66f2',
    fonts: { head: '600 $px h600', black: '700 $px h700', label: '600 $px h600', text: '500 $px h500', thin: '400 $px h400', it: '400 $px hi400', itb: '600 $px hi600', mono: '600 $px h600' }, ls: { head: -.035, black: -.045, label: -.02, text: -.025, thin: -.01, it: -.025, itb: -.025, mono: .03 }, bead: 'h800', beadW: 800,
    ramp: { paper: ['#ffffff', '#f7fcff', '#edf8ff', '#e5f5ff', '#ddf2ff', '#d5f0ff', '#cfedff', '#c8ecff', '#b9e4ff', '#b3dfff', '#add9fe', '#a3cefc'], blue: ['#ffffff', '#fbfaff', '#f5f3ff', '#efecff', '#e8e4ff', '#e1dcff', '#dad4ff', '#d3cbff', '#cbc2ff', '#c3b8ff', '#baaaff', '#ab9cf5'], red: ['#4a83f7', '#437df6', '#3d77f5', '#3771f4', '#316bf3', '#2c66f2', '#2a62eb', '#285ee4', '#265adc', '#2456d4', '#2252cc', '#204dc3'] },
    hues: [['#5f9df5', '#d5f0ff', '#6f8fe8', '#4a62c9', '#26357f'], ['#b9a8ff', '#efecff', '#8e7bf0', '#5f49dc', '#33268a'], ['#8fd6ff', '#f0faff', '#5fb0f0', '#3577cf', '#1c417f'], ['#8f86e8', '#e1dcff', '#6a5fd0', '#443b9c', '#241f5c'], ['#dcb8ff', '#f8efff', '#b98af0', '#8655cf', '#4a2c85'], ['#9db8e6', '#edf5ff', '#7390c4', '#4a6499', '#2a3d66']],
    cards: [['#ffffff', '#2c66f2'], ['#2c66f2', '#ffffff'], ['#0b1a2e', '#91d8ff'], ['#ffffff', '#0b1a2e'], ['#e1dcff', '#5f49dc'], ['#ffffff', '#b377ff'], ['#91d8ff', '#0b1a2e'], ['#5f49dc', '#ffffff']] },
};
let P, C, S = 1.5, cv, X;
const A = {};                                   // assets: src -> {kind, img | frames}
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k;
const io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const out = k => 1 - Math.pow(1 - k, 3);
const back = k => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
const mod = (a, n) => ((a % n) + n) % n;
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const cache = {};
const memo = (k, f) => cache[k] || (cache[k] = f());
function layer(w, h, f, k = S) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * k)); c.height = Math.max(1, Math.ceil(h * k)); const x = c.getContext('2d'); x.scale(k, k); f(x); c.w = w; c.h = h; return c; }
const put = (x, c, px, py, w = c.w, h = c.h) => x.drawImage(c, px, py, w, h);
function hex(c) { return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); }
function shade(c, k) { return '#' + hex(c).map(v => Math.round(k > 0 ? mix(v, 255, k) : v * (1 + k)).toString(16).padStart(2, '0')).join(''); }

/* ---------- type ---------- */
let FONT = { head: '800 $px d800', black: '900 $px d900', label: '700 $px d700', text: '600 $px t600', thin: '400 $px t400', it: '500 $px i500', itb: '700 $px i700', mono: '700 $px m700' };
let LS = { head: -.012, black: -.03, label: -.03, text: -.05, thin: 0, it: -.052, itb: -.05, mono: .02 };
function font(x, f, size, ls) { x.font = FONT[f].replace('$', size); x.letterSpacing = (ls ?? LS[f]) * size + 'px'; }
function width(x, s, f, size, ls) { font(x, f, size, ls); return x.measureText(s).width - (ls ?? LS[f]) * size; }
function type(x, s, px, py, f, size, color, align = 'left', o = {}) {
  let w = width(x, s, f, size, o.ls); if (o.max && w > o.max) { size *= o.max / w; w = o.max; font(x, f, size, o.ls); }
  x.fillStyle = color; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  if (o.shadow) { x.save(); x.shadowColor = o.shadow; x.shadowBlur = 8 * S; x.shadowOffsetY = 1 * S; }
  x.fillText(s, align === 'center' ? px - w / 2 : align === 'right' ? px - w : px, py);
  if (o.shadow) x.restore(); return w;
}
/* lines: "TEXT", or {t, size, hl, f, gap}; y is the first baseline */
function headline(x, lines, d) {
  let y = d.y; const fit = P.name === 'milo' ? Math.min(1, ...lines.map(l => { l = typeof l === 'string' ? { t: l } : l; return (d.max || 652) / width(x, l.t, l.f || 'head', l.size || d.size); })) : 1;
  lines.forEach((l, i) => {
    l = typeof l === 'string' ? { t: l } : l; const f = l.f || 'head'; let size = (l.size || d.size) * fit; const maxW = d.max || 652;
    const w0 = width(x, l.t, f, size); if (w0 > maxW) size *= maxW / w0; const w = Math.min(w0, maxW), cap = size * .728;
    if (i) y += l.gap || d.lh; const left = d.align === 'left' ? d.x : W / 2 - w / 2;
    if (l.hl) { x.fillStyle = P.red; x.fillRect(left - 11, y - cap - 7, w + 23, cap + 14); }
    type(x, l.t, left, y, f, size, l.hl ? P.paper : (l.color || d.color));
  }); return y;
}
const caption = (x, lines, y, size, lh, color, o = {}) => lines.forEach((l, i) => { l = typeof l === 'string' ? { t: l } : l; type(x, l.t, o.align === 'left' ? o.x : W / 2, y + i * lh, l.f || o.f || 'it', l.size || size, color, o.align || 'center', { max: 660, shadow: o.shadow }); });
function footer(x, n, color) {
  const f = C.footer, big = 27, a = width(x, f.lead || '', 'black', 11, 0), b = width(x, f.join || '', 'thin', 11, 0), m = width(x, f.name, 'black', big);
  if (P.name === 'milo' && color === P.title) color = P.ink;
  if (P.name === 'milo') miloFooter(x, f, color); else { let l = 360 - (a + b + m + 8) / 2; type(x, f.lead, l, 860, 'black', 11, color, 'left', { ls: 0 }); l += a + 4; type(x, f.join, l, 860, 'thin', 11, color, 'left', { ls: 0 }); l += b + 4; type(x, f.name, l, 865, 'black', big, color); }
  const total = C.slides.length, s = String(n).padStart(2, '0'), last = n === total;
  x.strokeStyle = color; x.lineWidth = 1.5; x.lineCap = 'round'; x.lineJoin = 'round';
  if (!last) { x.beginPath(); x.moveTo(657, 856); x.lineTo(670, 856); x.moveTo(665, 851); x.lineTo(670, 856); x.lineTo(665, 861); x.stroke(); }
  if (n > 1) type(x, s, last ? 671 : 650, 861.5, 'thin', 17, color, 'right');
}

/* Milo mark on its gradient tile, with stepped pixel corners */
function miloTile(x, cx, cy, s, stops = ['#7ba9ff', '#7f68f3', '#b377ff']) { const q = Math.max(1, s / 22), g = x.createLinearGradient(cx - s / 2, cy - s / 2, cx + s * .1, cy + s / 2); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); x.fillStyle = g; x.beginPath(); x.rect(cx - s / 2 + q, cy - s / 2, s - 2 * q, s); x.rect(cx - s / 2, cy - s / 2 + q, s, s - 2 * q); x.fill(); const m = A['/brand/milo.svg'].img, w = s * .62, h = w * m.height / m.width; x.imageSmoothingQuality = 'high'; x.drawImage(m, cx - w / 2, cy - h / 2, w, h); }
function miloFooter(x, f, color) { const z = 14.5, a = width(x, f.name, 'text', z), b = width(x, f.role, 'label', z), t = 23 + 9 + a + 18 + b; let l = 360 - t / 2; miloTile(x, l + 11.5, 856, 23); l += 32; x.globalAlpha = .82; type(x, f.name, l, 861, 'text', z, color); l += a; type(x, '·', l + 7, 861, 'label', z, color); x.globalAlpha = 1; type(x, f.role, l + 18, 861, 'label', z, color); }

/* ---------- surfaces ---------- */
/* source: flat colour with a fine grid. milo: 3:1 brick mosaic, rows stepped by a third */
const brickX = (r, c) => c * 54 + (r * 7 % 3) * 18;
function surface(x, kind, line) {
  if (P.name !== 'milo') return grid(x, P[kind], line); const R = P.ramp[kind];
  for (let r = 0; r < 50; r++) for (let c = -1; c < 14; c++) { const a = brickX(r, c), u = clamp((a + 27) / W), v = r * 18 / H, side = kind === 'blue' ? u : 1 - u, f = .1 + .62 * v + .34 * side * v + .16 * (1 - v) * side + .05 * Math.sin(r * 12.9 + c * 78.2); x.fillStyle = R[clamp(Math.floor(f * R.length), 0, R.length - 1)]; x.fillRect(a, r * 18, 54.4, 18.4); }
}
function grid(x, bg, line, step = 30) { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = line; for (let i = step; i < W; i += step) x.fillRect(i, 0, 1, H); for (let i = step; i < H; i += step) x.fillRect(0, i, W, 1); }
let TAGS = [];
function vignette(x, top, bottom, c = P.night) {
  let g = x.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, `rgba(${c},${top})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, W, 330);
  g = x.createLinearGradient(0, 520, 0, H); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(.75, `rgba(${c},${bottom * .8})`); g.addColorStop(1, `rgba(${c},${bottom})`); x.fillStyle = g; x.fillRect(0, 520, W, 380);
  TAGS.forEach(([m, a]) => { x.save(); x.setTransform(m); tag(x, ...a); x.restore(); }); TAGS = [];
}

/* ---------- photos, clips and their stand-ins ---------- */
const HUES = [['#6f9cc4', '#c9dcea', '#5b7d74', '#3f6157', '#2c4740'], ['#e7b48d', '#f6dcc0', '#b77a5e', '#8d5647', '#5f3a34'], ['#8fb7b0', '#dcebe4', '#5e8c86', '#3f6d6c', '#2a4d50'], ['#a9a3c9', '#e6dfee', '#7c749f', '#58517b', '#3b3659'], ['#d9c58c', '#f3ead0', '#a58f55', '#7b6a3e', '#54492d'], ['#93a7b5', '#dfe6ea', '#6c8190', '#4c606e', '#34444f']];
function standIn(id, w, h, o = {}) {
  return memo(`ph:${id}:${w}x${h}`, () => layer(w, h, x => {
    let n = 0; for (const ch of id) n = (n * 31 + ch.charCodeAt(0)) >>> 0; const r = rng(n), hue = (P.hues || HUES)[(o.hue ?? n) % 6], q = Math.max(4, Math.round(Math.min(w, h) / 42));
    for (let j = 0; j < h; j += q) { const k = Math.floor(j / h * 14) / 14; const a = hex(hue[0]), b = hex(hue[1]); x.fillStyle = `rgb(${a.map((v, i) => Math.round(mix(v, b[i], k * 1.4 > 1 ? 1 : k * 1.4))).join()})`; x.fillRect(0, j, w, q + 1); }
    if (w < W || h < H) { const sx = w * (.2 + r() * .6), sy = h * (.24 + r() * .12), sr = Math.min(w, h) * .075; x.fillStyle = shade(hue[1], .55); for (let i = -sr; i <= sr; i += q) for (let j = -sr; j <= sr; j += q) if (i * i + j * j < sr * sr) x.fillRect(Math.round((sx + i) / q) * q, Math.round((sy + j) / q) * q, q, q); }
    for (let b = 0; b < 3; b++) { const base = h * (.52 + b * .15), a1 = r() * 6, a2 = r() * 6, amp = h * (.12 - b * .025); x.fillStyle = hue[2 + b]; for (let i = 0; i < w; i += q) { const y = base - amp * (Math.sin(i / w * 4 + a1) * .6 + Math.sin(i / w * 9 + a2) * .4); const yy = Math.round(y / q) * q; x.fillRect(i, yy, q + .5, h - yy); } }
  }));
}
function tag(x, id, note, cx, cy, maxW) {
  const size = clamp(maxW / 13, 8.5, 17), sub = size * .78, t = 'PHOTO ' + id; let w = Math.max(width(x, t, 'mono', size), note ? width(x, note, 'text', sub, -.02) : 0) + size * 1.5; let k = Math.min(1, maxW / w);
  x.save(); x.translate(cx, cy); x.scale(k, k); const h = note ? size * 3.1 : size * 2; x.fillStyle = 'rgba(255,255,255,.92)'; x.fillRect(-w / 2, -h / 2, w, h); type(x, t, 0, note ? -size * .1 : size * .36, 'mono', size, P.ink, 'center'); if (note) type(x, note, 0, size * 1.02, 'text', sub, '#55585a', 'center', { ls: -.02 }); x.restore();
}
const isReady = p => p && p.src && A[p.src];
function still(p, t) { const a = A[p.src]; if (a.kind === 'clip') { const i = mod(Math.floor((t + (p.from || 0)) * 30), a.n); return a.live[i] || a.live.last; } return a.img; }
/* draws a photo slot into (0,0,w,h), cropped to fill */
function photo(x, p, w, h, t = 0, o = {}) {
  p = typeof p === 'string' ? { id: p } : p;
  if (!isReady(p)) { put(x, standIn(p.id, Math.round(w), Math.round(h), p), 0, 0, w, h); const a = [p.id, p.note, w * (o.tx ?? .5), h * (o.ty ?? .5), w * .86]; if (o.over) TAGS.push([x.getTransform(), a]); else tag(x, ...a); return; }
  const im = still(p, t); if (!im) return; const z = p.zoom || 1, k = Math.max(w / im.width, h / im.height) * z, sw = w / k, sh = h / k;
  x.imageSmoothingQuality = 'high'; x.drawImage(im, (im.width - sw) * (p.fx ?? .5), (im.height - sh) * (p.fy ?? .5), sw, sh, 0, 0, w, h);
}
/* same slot seen through big pixels: k 0 = coarse, 1 = sharp */
function photoPix(x, p, w, h, t, k) {
  if (k >= 1) return photo(x, p, w, h, t);
  const n = [5, 7, 10, 16, 26][Math.min(4, Math.floor(k * 5))], c = document.createElement('canvas'); c.width = n; c.height = Math.max(2, Math.round(n * h / w)); const y = c.getContext('2d'); y.imageSmoothingQuality = 'high';
  const full = layer(w, h, z => photo(z, p, w, h, t), .5); let m = full; while (m.width > n * 3) { const d = document.createElement('canvas'); d.width = m.width >> 1; d.height = m.height >> 1; d.getContext('2d').drawImage(m, 0, 0, d.width, d.height); m = d; } y.drawImage(m, 0, 0, c.width, c.height);
  x.save(); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, w, h); x.restore();
}
/* person cut out of the background photo, so things can pass behind them */
function cutout(x, slot, t, fallback) { if (isReady(slot)) { photo(x, slot, W, H, t); } else if (fallback) fallback(x); }
function figure(x, cx, base, h, pose = 'sit') {
  const c = memo('fig' + pose, () => { const g = pose === 'sit' ? ['....hhhh......', '...hhhhhh.....', '...hffffh.....', '...hffffh.....', '....ffff......', '.....ff.......', '...tttttt.....', '..tttttttt....', '..tttttttt....', '..ttttttftt...', '..ftttttt.f...', '..f.tttttt.f..', '..f.tttttt.f..', '..ffttttttff..', '...bbbbbbbb...', '.bbbbbbbbbbb..', 'bbbbbbbbbbbbb.', 'bbbb...bbbbbb.', 'bbb......bbbb.'] : pose === 'bust' ? ['.....hhhhhh.....', '...hhhhhhhhhh...', '..hhhhhhhhhhhh..', '..hhhffffffhhh..', '..hhffffffffhh..', '..hhffffffffhh..', '..hhkkkffkkkhh..', '..hhkkkkkkkkhh..', '..hhffffffffhh..', '..hhffffffffhh..', '..hhfffwwfffhh..', '...hhffffffhh...', '....hffffffh....', '......ffff......', '...tttfffftttt..', '.tttttttttttttt.', ...Array(12).fill('tttttttttttttttt')] : ['..hhhh..hhhh....', '.hhhhhhhhhhhh...', '.hffffhhffffh...', '.hffffhhffffh...', '..ffff..ffff....', '...ff....ff.....', '.wwwwwwtttttt...', 'wwwwwwwwtttttt..', 'wwwwwwwwtttttt..', 'wwwwwwwwtttttt..', 'wfwwwwwwttttft..', 'wfwwwwwwttttft..', 'wfwwwwwwttttft..', '.fwwwwwwttttf...', '..bbbbbbkkkkk...', '..bbbbbbkkkkk...', '..bbb.bbkk.kk...', '..bbb.bbkk.kk...', '..bbb.bbkk.kk...', '..bbb.bbkk.kk...'];
    const m = { h: '#26333d', f: '#93a4af', t: '#3b4d5a', b: '#566a77', k: '#1b242b', w: '#b9c5cc' }; const q = 12; const l = layer(g[0].length * q, g.length * q, y => g.forEach((r, j) => [...r].forEach((ch, i) => { if (m[ch]) { y.fillStyle = m[ch]; y.fillRect(i * q, j * q, q + .4, q + .4); } }))); return l; });
  const k = h / c.h; put(x, c, cx - c.w * k / 2, base - h, c.w * k, h);
}

/* ---------- lettered beads ---------- */
const ink = c => { const [r, g, b] = hex(c); return r * .3 + g * .6 + b * .1 > 140 ? 'rgba(20,24,28,.42)' : 'rgba(255,255,255,.5)'; };
function bead(c, ch, q) { return memo(`b${c}${ch}${q}`, () => layer(q, q, x => { x.fillStyle = c; x.fillRect(.35, .35, q - .7, q - .7); x.font = `700 ${q * .62}px m700`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = ink(c); x.fillText(ch, q / 2, q * .55); }, S * 2)); }
/* turn big type into bead positions */
function beadText(lines, q) {
  const cells = []; for (const l of lines) {
    const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); const k = 4; c.width = Math.ceil(W / q) * k; c.height = Math.ceil(l.size / q * 1.3) * k;
    x.font = P.bead ? `${P.beadW} ${l.size / q * k}px ${P.bead}` : `${l.w || 900} ${l.size / q * k}px d${l.w || 900}`; x.letterSpacing = (l.ls ?? (P.bead ? .03 : -.01)) * l.size / q * k + 'px'; let sx = 1; const w = x.measureText(l.t).width; const max = (l.max || 660) / q * k; if (w > max) sx = max / w;
    x.scale(sx, 1); const by = Math.round(l.size / q) * k, em = P.bead ? (l.stroke ?? 1.1) * k : 0; if (em) { x.lineWidth = em; x.lineJoin = 'miter'; x.miterLimit = 3; x.strokeText(l.t, em / 2, by - em / 2); } x.fillText(l.t, em / 2, by - em / 2); const d = x.getImageData(0, 0, c.width, c.height).data; const x0 = l.align === 'center' ? Math.round((W - Math.min(w, max) / k * q) / 2 / q) : Math.round(l.x / q);
    for (let j = 0; j < c.height / k; j++) for (let i = 0; i < c.width / k; i++) { let s = 0; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) s += d[((j * k + a) * c.width + i * k + b) * 4 + 3]; if (s / (k * k * 255) > .42) cells.push({ x: (x0 + i) * q, y: l.y - Math.round(l.size / q) * q + j * q, i, j }); }
  } return cells;
}
/* pixel art from drawing calls on a tiny canvas -> bead layer */
function beadArt(key, gw, gh, q, word, draw) {
  return memo('art' + key, () => { const c = document.createElement('canvas'); c.width = gw; c.height = gh; const x = c.getContext('2d', { willReadFrequently: true }); const R = (col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a, b, w, h); }; const E = (a, b, w = 1, h = 1) => x.clearRect(a, b, w, h);
    draw(R, E, x); const d = x.getImageData(0, 0, gw, gh).data, cells = []; for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const o = (j * gw + i) * 4; if (d[o + 3] > 127) cells.push({ i, j, c: '#' + [0, 1, 2].map(z => d[o + z].toString(16).padStart(2, '0')).join(''), ch: word[(i + j * 5) % word.length] }); }
    const l = layer(gw * q, gh * q, y => { cells.forEach(e => { y.fillStyle = shade(e.c, ink(e.c)[5] === '2' ? -.13 : .16); y.fillRect(e.i * q, e.j * q, q + .3, q + .3); }); cells.forEach(e => put(y, bead(e.c, e.ch, q), e.i * q, e.j * q)); }); l.cells = cells; l.q = q; return l; });
}
const disc = (R, c, cx, cy, r, inner = -1) => { for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) { const d = Math.hypot(i, j); if (d <= r && d > inner) R(c, cx + i, cy + j); } };

/* ---------- slide types ---------- */
const DRAW = {};

/* beads spell the words, burst into a flock of birds, fly behind the person and land again */
function flock(x, d, t, T, front) {
  const q = d.pitch || 6.55, k = 'flock' + d.key; const st = memo(k, () => {
    const cells = beadText(d.words, q), r = rng(d.seed || 7), n = cells.length, word = d.words.map(w => w.t).join('').replace(/[^A-Z0-9]/gi, '') || 'A'; const x0 = Math.min(...cells.map(c => c.x)), x1 = Math.max(...cells.map(c => c.x));
    cells.sort((a, b) => (a.x + a.y * .25) - (b.x + b.y * .25)); const per = d.per || 42, nb = Math.ceil(n / per), birds = [];
    for (let b = 0; b < nb; b++) birds.push({ y: 200 + ((b * 7) % nb) / nb * 330 + r() * 22, lead: ((b * 11) % nb) / nb * 560 + r() * 40, s: .62 + r() * .5, ph: r() * TAU, sp: 7.5 + r() * 3.5, amp: 8 + r() * 12, red: r() < .13 });
    cells.forEach((c, i) => { c.b = i % nb; c.k = Math.floor(i / nb); c.u = (c.x - x0) / (x1 - x0 || 1); c.coral = r() < .085; c.ch = word[(c.i + c.j * 3) % word.length].toUpperCase(); c.r1 = r(); c.r2 = r(); c.r3 = r(); }); return { cells, birds, per: Math.ceil(n / nb) };
  });
  const a0 = T * .262, b1 = T * .93, flyA = T * .30, flyB = T * .80;
  for (const c of st.cells) {
    const b = st.birds[c.b], leave = a0 + c.u * .62 + c.r1 * .16, land = b1 - .55 + c.u * .5 + c.r2 * .12; let px = c.x, py = c.y, s = 1, rot = 0, col = c.coral ? P.coral : P.white;
    const wave = ((t / (T * .245)) * 1.35 - .18); if (t < a0 + .1) { const w = Math.abs(c.u - wave); if (w < .13 && c.r3 < .8 - w * 3) col = c.r3 < .4 ? P.pink : shade(P.pink, .3); }
    if (t > leave && t < land) {
      const f = (t - flyA) / (flyB - flyA), m = c.k, half = st.per / 3, row = m % 3, e = (Math.floor(m / 3) - (half - 1) / 2) / (half / 2);          // e: -1..1 along the wings
      const flap = Math.sin(t * b.sp + b.ph), bx = mix(400, -400, f) + b.lead, by = b.y + Math.sin(f * 5 + b.ph) * b.amp - f * 45;
      const wx = e * half * q * .47 * b.s * (row === 2 ? .55 : 1), wy = (-flap * Math.pow(Math.abs(e), 1.15) * 25 + Math.sin(Math.abs(e) * Math.PI) * -6) * b.s + row * q * .82 * b.s;
      const up = io(seg(t, leave, leave + .95)), dn = io(seg(t, land - 1.0, land)); const X1 = bx + wx, Y1 = by + wy;
      px = mix(px, X1, up); py = mix(py, Y1, up) - Math.sin(up * Math.PI) * (26 + 60 * c.r1) + (c.r2 - .5) * 70 * Math.sin(up * Math.PI); s = mix(1, b.s * .86, up);
      if (dn > 0) { px = mix(px, c.x, dn); py = mix(py, c.y, dn) + (c.r1 - .5) * 90 * Math.sin(dn * Math.PI); px += (c.r3 - .5) * 70 * Math.sin(dn * Math.PI); s = mix(s, 1, dn); }
      rot = (c.r2 - .5) * 3 * Math.sin(up * Math.PI) + (c.r1 - .5) * 3 * Math.sin(dn * Math.PI); if (b.red && up > .5 && dn < .6) col = P.coral;
    }
    if (px < -20 || px > W + 20) continue; const im = bead(col, c.ch, q);
    if (rot) { x.save(); x.translate(px + q / 2, py + q / 2); x.rotate(rot); put(x, im, -q * s / 2, -q * s / 2, q * s, q * s); x.restore(); } else put(x, im, px, py, q * s, q * s);
  }
}
DRAW.flock = (x, d, t, T) => {
  photo(x, d.photo, W, H, t, { ty: d.tagY ?? .55, tx: d.tagX ?? .5, over: 1 }); vignette(x, d.dark?.[0] ?? .35, d.dark?.[1] ?? .8);
  if (d.behind !== false) flock(x, d, t, T); cutout(x, d.cutout, t, y => figure(y, d.figX ?? 385, d.figY ?? 585, d.figH ?? 235)); if (isReady(d.cutout)) vignette(x, 0, d.dark?.[1] ?? .8);
  (d.lines || []).forEach(l => l.hl ? headline(x, [l], { y: l.y, size: l.size, color: P.white }) : type(x, l.t, 360, l.y, l.f || 'text', l.size, P.white, 'center', { max: 640, shadow: 'rgba(0,0,0,.35)' }));
};

/* a number made of little people who wander off and come back */
function person(col, skin, legs) { return memo('p' + col + skin + legs, () => layer(8, 9, x => { x.fillStyle = skin; x.fillRect(2.6, 0, 2.8, 2.4); x.fillStyle = col; x.fillRect(.6, 2.3, 6.8, 1.9); x.fillRect(2, 2.3, 4, 3.6); x.fillStyle = P.ink; if (legs) { x.fillRect(1.6, 5.8, 1.6, 2.7); x.fillRect(4.7, 5.8, 1.6, 2.1); } else { x.fillRect(2.1, 5.8, 1.6, 2.4); x.fillRect(4.3, 5.8, 1.6, 2.4); } }, S * 2)); }
DRAW.people = (x, d, t, T) => {
  put(x, memo('gpaper', () => layer(W, H, y => surface(y, 'paper', 'rgba(28,29,28,.045)'))), 0, 0); headline(x, d.head, { y: 97, size: 66.5, lh: 64, color: P.title });
  headline(x, [d.after], { y: 562, size: 67, color: P.title }); caption(x, [d.sub], 609, 27.4, 32, P.ink);
  const q = 8, st = memo('ppl' + d.number, () => { const c = beadText([{ t: d.number, x: 6, y: 464, size: 184, ls: P.bead ? .02 : 0, w: 800, stroke: .75, max: 706, align: 'center' }], q), r = rng(11), cols = [P.red, P.red, P.ink, P.coral, P.blue, P.yellow, P.ink], sk = ['#e8b48f', '#c98a62', '#8a5a3c', '#f0c9a8']; c.forEach(e => { e.c = cols[Math.floor(r() * 7)]; e.s = sk[Math.floor(r() * 4)]; const low = r() < .42; e.ax = low ? (r() < .5 ? r() * 150 - 12 : 572 + r() * 150) : r() * 708; e.ay = low ? 655 + r() * 172 : 262 + r() * 212; e.a = r() * TAU; e.v = .6 + r(); e.d = r(); e.d2 = r(); }); return c; });
  for (const e of st) { const a = io(seg(t, 3.05 + e.d * .55, 4.5 + e.d * .7)), b = io(seg(t, 6.5 + e.d2 * .5, 7.8 + e.d2 * .6)), k = a * (1 - b); const wx = e.ax + Math.sin(t * e.v * 1.7 + e.a) * 13, wy = e.ay + Math.cos(t * e.v * 1.3 + e.a) * 6; const hop = t < 3 ? Math.max(0, Math.sin((seg(t, .15 + e.x / W * 1.7, .6 + e.x / W * 1.7)) * Math.PI)) * 10 : 0; const walk = k > .01 ? Math.abs(Math.sin(t * 9 + e.a)) * 2 : 0; const step = k > .01 && Math.sin(t * 14 + e.a) > 0; put(x, person(e.c, e.s, step), mix(e.x, wx, k), mix(e.y, wy, k) - hop - walk); }
  const tilt = (-1.7 + Math.sin(t / T * TAU) * .55 - .55) * Math.PI / 180, z = 1 + .012 * Math.sin(t / T * TAU + 1); x.save(); x.translate(360, 731); x.rotate(tilt); x.scale(z, z); put(x, memo('igcard', () => layer(480, 230, y => profile(y, d.profile))), -240, -115); x.restore(); footer(x, d.n, P.title);
};
function profile(y, p) {
  y.translate(240, 115); y.save(); y.shadowColor = 'rgba(40,40,40,.28)'; y.shadowBlur = 26 * S; y.shadowOffsetY = 9 * S; y.fillStyle = '#fff'; y.beginPath(); y.roundRect(-203, -78, 406, 156, 17); y.fill(); y.restore();
  y.strokeStyle = '#111'; y.lineWidth = 2; y.lineCap = 'round'; y.lineJoin = 'round'; y.beginPath(); y.moveTo(-155, -51); y.lineTo(-163, -43); y.lineTo(-155, -35); y.stroke(); type(y, p.handle, -130, -37, 'label', 18, '#111', 'left', { max: 200 });
  y.lineWidth = 1.7; y.beginPath(); y.moveTo(107, -38); y.lineTo(123, -38); y.quadraticCurveTo(120.5, -41, 120.5, -46); y.quadraticCurveTo(120, -53, 115, -53); y.quadraticCurveTo(110, -53, 109.5, -46); y.quadraticCurveTo(109.5, -41, 107, -38); y.moveTo(113, -35); y.quadraticCurveTo(115, -33, 117, -35); y.stroke(); y.fillStyle = '#111'; [158, 163, 168].forEach(a => { y.beginPath(); y.arc(a, -44, 1.4, 0, TAU); y.fill(); });
  const g = y.createLinearGradient(-185, 60, -100, -20); g.addColorStop(0, '#f9b52b'); g.addColorStop(.45, '#ea2f63'); g.addColorStop(1, '#a12cc4'); y.strokeStyle = g; y.lineWidth = 3.4; y.beginPath(); y.arc(-140, 20, 42, 0, TAU); y.stroke(); y.save(); y.beginPath(); y.arc(-140, 20, 37, 0, TAU); y.clip(); y.translate(-177, -17); photo(y, p.photo, 74, 74); y.restore();
  type(y, p.title, -83, -3, 'text', 13.5, '#111', 'left', { ls: -.01, max: 260 }); p.stats.forEach((s, i) => { type(y, s[0], -83 + i * 89, 24, 'label', 15, '#111', 'left', { ls: -.01 }); type(y, s[1], -83 + i * 89, 41, 'thin', 12.5, '#111'); });
}

/* a messy desktop: the pointer clicks each window to the front */
function pixFrame(x, w, h, q, fill) { x.fillStyle = fill; x.fillRect(q, 0, w - 2 * q, h); x.fillRect(0, q, w, h - 2 * q); }
function win(y, w, h, name, draw) {
  y.save(); y.globalAlpha = .22; y.translate(7, 8); pixFrame(y, w, h, 5, '#000'); y.restore(); pixFrame(y, w, h, 5, P.ink); y.save(); y.translate(5, 5); pixFrame(y, w - 10, h - 10, 4, P.paper); y.restore(); y.fillStyle = P.ink; y.fillRect(4, 42, w - 8, 4);
  type(y, name, 19, 32, 'label', 18.5, P.ink); [P.red, P.yellow, P.blue].forEach((c, i) => { const a = w - 80 + i * 23; y.fillStyle = P.ink; y.fillRect(a, 16, 18, 18); y.fillStyle = c; y.fillRect(a + 3, 19, 12, 12); });
  y.save(); y.translate(13, 55); y.beginPath(); y.rect(0, 0, w - 26, h - 68); y.clip(); draw(y, w - 26, h - 68); y.restore();
}
const pointerArt = () => beadArt('ptr', 13, 19, 6.7, 'WORK', R => { const m = ['k', 'kk', 'kwk', 'kwwk', 'kwwwk', 'kwwwwk', 'kwwwwwk', 'kwwwwwwk', 'kwwwwwwwk', 'kwwwwwwwwk', 'kwwwwwkkkkk', 'kwwkwwk', 'kwk kwwk', 'kk  kwwk', 'k    kwwk', '     kwwk', '      kk']; m.forEach((r, j) => [...r].forEach((c, i) => c !== ' ' && R(c === 'k' ? P.ink : P.white, i, j))); });
DRAW.windows = (x, d, t, T) => {
  put(x, memo('gred', () => layer(W, H, y => surface(y, 'red', 'rgba(60,0,0,.13)'))), 0, 0); const r = rng(5); for (let i = 0; i < 26; i++) { const a = Math.floor(r() * 24) * 30, b = Math.floor(r() * 30) * 30, p = r(), o = Math.max(0, Math.sin((t / T * 2 + p) * TAU)); x.fillStyle = `rgba(${P.flash},${.24 * o})`; if (P.name === 'milo') { const R = b / 30 + (i % 2) * 20; x.fillRect(brickX(R, i % 14), R * 18, 54, 18); } else x.fillRect(a, b, 30, 30); }
  headline(x, d.head, { y: 94, size: 62.6, lh: 61, color: P.paper });
  const G = [[24, 268, 288, 308, -1.6], [407, 254, 288, 336, 1.8], [58, 482, 290, 272, 1], [396, 474, 288, 286, -1.5], [187, 321, 352, 382, 0]], clicks = d.windows.map((_, i) => .95 + i * 1.75); clicks[4] = 8.05;
  const at = d.windows.map((_, i) => [G[i][0] + G[i][2] * .56, G[i][1] + G[i][3] * .56]); const order = d.windows.map((_, i) => ({ i, z: t >= clicks[i] ? 10 + i : i })).sort((a, b) => a.z - b.z);
  for (const { i } of order) { const [a, b, w, h, rot] = G[i], u = t - clicks[i], k = u >= 0 ? seg(u, 0, .28) : 1, z = u >= 0 ? mix(.86, 1, back(k)) : 1 - .02 * seg(u, -.12, 0), pk = u >= 0 && u < .95 ? clamp(u / .95) : 1; x.save(); x.translate(a + w / 2, b + h / 2); x.rotate(rot * Math.PI / 180); x.scale(z, z); x.translate(-w / 2, -h / 2); win(x, w, h, d.windows[i].name, (y, ww, hh) => photoPix(y, d.windows[i].photo, ww, hh, t, pk)); x.restore();
    if (u > 0 && u < .55) { const R0 = 16 + 34 * out(u / .55), q = 5; x.globalAlpha = 1 - u / .55; x.fillStyle = P.yellow; for (let m = 0; m < 8; m++) x.fillRect(at[i][0] + Math.cos(m / 8 * TAU) * R0 - q / 2, at[i][1] + Math.sin(m / 8 * TAU) * R0 - q / 2, q, q); x.globalAlpha = 1; } }
  const stops = [[-T + clicks[4], at[4]], ...clicks.map((c, i) => [c, at[i]]), [T + clicks[0], at[0]]]; let n = 0; while (t > stops[n + 1][0]) n++; const [ta, pa] = stops[n], [tb, pb] = stops[n + 1], k = io(seg(t, tb - 1.5, tb - .08)), press = 1 - .12 * Math.max(0, 1 - Math.abs(Math.min(Math.abs(t - ta), Math.abs(t - tb))) / .13); x.save(); x.translate(mix(pa[0], pb[0], k), mix(pa[1], pb[1], k) - Math.sin(k * Math.PI) * 26); x.scale(press, press); put(x, pointerArt(), 0, 0); x.restore();
  caption(x, [d.sub], 808, 27.7, 32, P.paper); footer(x, d.n, P.paper);
};

/* a van towing a row of photos */
const vanArt = () => beadArt('van', 51, 30, 6.5, 'ONTHEROAD', R => {
  R(P.yellow, 7, 0, 28, 2); R(P.blue, 9, 2, 23, 1); R(P.ink, 10, 3, 1, 2); R(P.ink, 22, 3, 1, 2); R(P.ink, 32, 3, 1, 2);
  for (let j = 0; j < 14; j++) { const r = Math.min(47, 39 + Math.ceil(j * .62)); R(P.white, j < 2 ? 3 - j : 1, 5 + j, r - (j < 2 ? 3 - j : 1), 1); } R(P.red, 1, 17, 48, 9); R(shade(P.red, -.12), 13, 18, 1, 8); R(shade(P.red, -.12), 27, 18, 1, 8); R(P.white, 1, 16, 47, 1);
  R(P.blue, 5, 8, 5, 6); R(P.pink, 13, 8, 4, 6); R(P.blue, 17, 8, 5, 6); R(P.blue, 25, 8, 6, 6); for (let j = 0; j < 6; j++) R(P.blue, 34, 8 + j, 5 + j, 1); R(P.yellow, 47, 18, 2, 3); R(P.white, 29, 19, 2, 1); R(P.white, 34, 19, 2, 1); R('#b9b9b2', 0, 24, 3, 1); R('#b9b9b2', 46, 24, 5, 1);
});
const wheelArt = r => beadArt('wheel' + r, 11, 11, r / 5.5, 'GO', R => { disc(R, P.ink, 5, 5, 5.3); disc(R, P.white, 5, 5, 3.2); R(P.red, 4, 5, 3, 1); R(P.red, 5, 4, 1, 3); R('#a9a9a4', 5, 2, 1, 1); R('#a9a9a4', 5, 8, 1, 1); });
function wheel(x, a, b, r, ang) { const w = wheelArt(r); x.save(); x.translate(a, b); x.rotate(Math.round(ang / (Math.PI / 12)) * Math.PI / 12); put(x, w, -r, -r, 2 * r, 2 * r); x.restore(); }
DRAW.van = (x, d, t, T) => {
  photo(x, d.photo, W, H, t, { ty: .42, over: 1 }); vignette(x, .55, .75); const n = d.train.length, cart = 231, L = 332 + n * cart + 480, v = L / T, x0 = mod(300 + v * t + n * cart + 40, L) - n * cart - 40;
  for (const off of [0, -L, L]) { const vx = x0 + off; if (vx > W + n * cart || vx < -360 - 0 * cart) continue; const bob = Math.round(Math.sin(t * 13) * 1.2);
    d.train.forEach((p, i) => { const a = vx - (i + 1) * cart + 0, b2 = Math.round(Math.sin(t * 13 + i * 1.7 + 1) * 1.4); if (a > W || a < -240) return; put(x, memo('cart', () => beadArt('cart', 36, 1, 6.5, 'ONTHEROAD', R => { R(P.red, 0, 0, 31); R(P.ink, 31, 0, 5); })), a, 656 + b2); wheel(x, a + 40, 680, 17, vx / 17); wheel(x, a + 158, 680, 17, vx / 17); x.save(); x.translate(a + 100, 528 + b2); x.rotate([.012, -.02, .016, -.012, .02][i % 5]); x.shadowColor = 'rgba(0,0,0,.3)'; x.shadowBlur = 10; x.fillStyle = '#fff'; x.fillRect(-100, -128, 200, 254); x.shadowColor = 'transparent'; x.translate(-92, -120); x.beginPath(); x.rect(0, 0, 184, 228); x.clip(); photo(x, p, 184, 228, t); x.restore(); });
    put(x, vanArt(), vx, 512 + bob); wheel(x, vx + 78, 677, 34, vx / 34); wheel(x, vx + 268, 677, 34, vx / 34); }
  if (isReady(d.cutout)) { photo(x, d.cutout, W, H, t); vignette(x, 0, .75); }
  headline(x, d.head, { y: 111, size: 62.5, lh: 66, color: P.white }); caption(x, [d.sub], 293, 28.5, 32, P.white, { shadow: 'rgba(0,0,0,.4)' }); footer(x, d.n, P.white);
};

/* the photo flips over into a numbered calendar and back */
const NUM = { 0: ['111', '101', '101', '101', '111'], 1: ['110', '010', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '011', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'] };
DRAW.calendar = (x, d, t, T) => {
  const whole = layer(W, H, y => photo(y, d.photo, W, H, t, { ty: .32 }), S), cols = 5, rows = 6, w = W / cols, h = H / rows, bg = [P.red, P.ink, P.paper, P.coral, P.yellow, P.coral, P.yellow, P.paper, P.red, P.red, P.red, P.red, P.ink, P.paper, P.coral, P.paper, P.coral, P.yellow, P.paper, P.red]; x.fillStyle = P.name === 'milo' ? P.ink : '#120c0a'; x.fillRect(0, 0, W, H);
  for (let n = 0; n < 30; n++) { const c = n % 5, r = Math.floor(n / 5), on = 1.72 + r * .2 + c * .07, off = 5.35 + r * .2 + c * .07, a = seg(t, on, on + .5), b = seg(t, off, off + .5), k = io(a) - io(b); const s = Math.abs(Math.cos(k * Math.PI)), face = k > .5; x.save(); x.translate(c * w + w / 2, r * h + h / 2); x.scale(Math.max(.02, s), 1 + (1 - s) * .05); if (!face) { x.drawImage(whole, c * w * S, r * h * S, w * S, h * S, -w / 2 - .3, -h / 2 - .3, w + .6, h + .6); } else { const col = bg[n % 20], fg = col === P.ink || col === P.red ? P.paper : P.ink; x.fillStyle = col; x.fillRect(-w / 2 - .3, -h / 2 - .3, w + .6, h + .6); const s2 = String(n + 1), q = 5.7, dw = 6 * q, full = s2.length * dw + (s2.length - 1) * q * 1.4; [...s2].forEach((ch, z) => NUM[ch].forEach((row, j) => [...row].forEach((v, i) => { if (v === '1') for (let e = 0; e < 4; e++) put(x, bead(fg, 'DAY'[(i + j + e) % 3], q), -full / 2 + z * (dw + q * 1.4) + (i * 2 + e % 2) * q, (j * 2 + (e >> 1)) * q - 5 * q); }))); } if (s < .98) { x.fillStyle = `rgba(0,0,0,${.5 * (1 - s)})`; x.fillRect(-w / 2 - .5, -h / 2 - .5, w + 1, h + 1); } x.restore(); }
  const g = x.createLinearGradient(0, 400, 0, 760); g.addColorStop(0, `rgba(${P.name === 'milo' ? P.night : '18,14,12'},0)`); g.addColorStop(1, `rgba(${P.name === 'milo' ? P.night : '18,14,12'},.84)`); x.fillStyle = g; x.fillRect(0, 400, W, 500);
  headline(x, d.head, { y: 623, x: 48, align: 'left', size: 64.4, lh: 64, color: P.white, max: 620 }); caption(x, d.sub, 789, 24.8, 30, P.white, { align: 'left', x: 48 }); footer(x, d.n, P.white);
};

/* the title card is the weight on the bar: four slow reps */
DRAW.barbell = (x, d, t, T) => {
  x.fillStyle = P.paper; x.fillRect(0, 0, W, H); [[0, 0, 357, 393], [363, 0, 357, 393], [0, 399, 357, 501], [363, 399, 357, 501]].forEach(([a, b, w, h], i) => { x.save(); x.translate(a, b); x.beginPath(); x.rect(0, 0, w, h); x.clip(); photo(x, d.photos[i], w, h, t, { ty: i < 2 ? .35 : .66, over: 1 }); x.restore(); }); vignette(x, 0, .7);
  const rep = mod(t / T * 4, 1), k = rep < .42 ? io(rep / .42) : rep < .55 ? 1 : 1 - io((rep - .55) / .45), y = 352 - 63 * k + 22, lag = Math.cos(rep * TAU) * 5; const q = 9.3, plate = (key, c, h, w) => beadArt(key, w, h, q, 'LIFT', R => { R(c, 0, 1, w, h - 2); R(c, 1, 0, w - 2, h); });
  const cy = y + 183, bar = beadArt('bar', 74, 2, q, 'STRONGER', R => { R('#d6d6d0', 0, 0, 74); R('#94948f', 0, 1, 74); }); const N = 74; for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1; x.drawImage(bar, i * q * S, 0, q * S, 2 * q * S, 16 + i * q, cy - 8 + u * u * lag, q, 2 * q); }
  [[2, 'pk', P.ink, 19, 3], [31, 'pr', P.red, 27, 4], [651, 'pr', P.red, 27, 4], [690, 'pk', P.ink, 19, 3]].forEach(([a, key, c, h, w]) => { const l = plate(key, c, h, w); put(x, l, a, cy - h * q / 2 + lag); x.fillStyle = P.ink; if (key === 'pr') x.fillRect(a, cy - 5 + lag, w * q, 10); });
  x.save(); x.translate(82, y - 14); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 16; x.shadowOffsetY = 5; x.fillStyle = P.paper; x.fillRect(0, 0, 556, 192); x.shadowColor = 'transparent'; x.translate(-82, 0); headline(x, d.head, { y: 71, size: 63, lh: 62, color: P.red, max: 512 }); type(x, d.sub, 360, 172, 'it', 26, P.ink, 'center', { max: 500 }); x.restore(); footer(x, d.n, P.white);
};

/* logo cards orbit the person */
function mark(y, n, c) { y.fillStyle = c; y.strokeStyle = c; y.lineWidth = 9; const s = [() => { y.beginPath(); y.arc(0, 0, 27, 0, TAU); y.fill(); }, () => { y.fillRect(-26, -26, 23, 23); y.fillRect(3, -26, 23, 23); y.fillRect(-26, 3, 23, 23); y.fillRect(3, 3, 23, 23); }, () => { y.beginPath(); y.moveTo(0, -30); y.lineTo(30, 24); y.lineTo(-30, 24); y.fill(); }, () => { y.beginPath(); y.arc(-13, 0, 14, 0, TAU); y.stroke(); y.beginPath(); y.arc(16, 0, 14, 0, TAU); y.stroke(); }, () => { [-24, -8, 8, 24].forEach((a, i) => y.fillRect(a - 5, -[14, 28, 20, 10][i], 10, [14, 28, 20, 10][i] * 2)); }, () => { y.beginPath(); y.arc(0, 0, 24, .7, TAU - .7); y.stroke(); }, () => { y.rotate(Math.PI / 4); y.fillRect(-21, -21, 42, 42); }, () => { y.fillRect(-28, -7, 56, 14); y.fillRect(-7, -28, 14, 56); }][n % 8]; y.save(); s(); y.restore(); }
function logoCard(b, i) { return memo('logo' + i, () => layer(170, 206, y => { y.translate(6, 6); y.save(); y.globalAlpha = .28; y.translate(5, 7); pixFrame(y, 155, 190, 4, '#000'); y.restore(); pixFrame(y, 155, 190, 4, P.ink); const bg = b.bg || (P.cards && P.cards[i % 8][0]) || [P.white, '#4b55d6', '#0d3b57', P.white, P.paper, P.white, '#dcf95a', '#1b1c1c'][i % 8], fg = b.fg || (P.cards && P.cards[i % 8][1]) || [P.red, P.white, '#c4f3f4', P.ink, P.ink, P.coral, '#2a1a3c', P.white][i % 8]; y.fillStyle = bg; y.fillRect(6, 6, 143, 143); y.fillStyle = P.white; y.fillRect(6, 154, 143, 30); if (isReady(b)) { const im = A[b.src].img, k = Math.min(100 / im.width, 100 / im.height) * (b.scale || 1); y.imageSmoothingQuality = 'high'; y.drawImage(im, 77.5 - im.width * k / 2, 77.5 - im.height * k / 2, im.width * k, im.height * k); } else { y.save(); y.translate(77.5, 77.5); mark(y, i, fg); y.restore(); } type(y, b.name, 77.5, 175, 'label', 17.5, P.ink, 'center', { max: 132 }); })); }
DRAW.orbit = (x, d, t, T) => {
  photo(x, d.photo, W, H, t, { ty: .9, tx: .14, over: 1 }); vignette(x, .45, .75); const n = d.brands.length; const all = d.brands.map((b, i) => { const a = Math.PI / 2 - (i / n + t / T) * TAU + .32; return { b, i, a, z: Math.sin(a) }; }).sort((p, q) => p.z - q.z);
  const draw = o => { const k = (o.z + 1) / 2, s = mix(.63, 1, k), px = 358 + Math.cos(o.a) * 272, py = 515 + o.z * 172 + Math.sin(t / T * TAU * 3 + o.i) * 4, c = logoCard(o.b, o.i); const side = Math.abs(mod(o.a, TAU)), g = Math.min(Math.abs(side - .18), Math.abs(side - 3.6)); x.save(); x.translate(px, py); x.rotate(Math.cos(o.a) * .055 + Math.sin(o.i * 2.1) * .03); x.scale(s, s); if (g < .2) { const m = g < .07 ? 20 : g < .13 ? 32 : 52, e = memo(`lp${o.i}${m}`, () => { const z = document.createElement('canvas'); z.width = m; z.height = Math.round(m * c.height / c.width); const y = z.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, z.width, z.height); return z; }); x.imageSmoothingEnabled = false; x.drawImage(e, -85, -103, 170, 206); x.imageSmoothingEnabled = true; } else put(x, c, -85, -103); x.restore(); };
  all.filter(o => o.z < .12).forEach(draw); cutout(x, d.cutout, t, y => figure(y, 352, 905, 605, 'bust')); if (isReady(d.cutout)) vignette(x, 0, .75); all.filter(o => o.z >= .12).forEach(draw);
  headline(x, d.head, { y: 97, size: 61, lh: 62, color: P.white }); caption(x, [d.sub], 268, 26.5, 30, P.white, { shadow: 'rgba(0,0,0,.45)' }); footer(x, d.n, P.white);
};

/* boarding passes, with a plane that crosses each one */
function pass(y, p, i) {
  const w = 627, h = 249; y.save(); y.shadowColor = 'rgba(20,50,65,.3)'; y.shadowBlur = 14 * S; y.shadowOffsetY = 5 * S; y.fillStyle = P.paper; y.fillRect(0, 0, w, h); y.restore(); y.fillStyle = P.red; y.fillRect(0, 0, w, 43); type(y, 'BOARDING PASS', 18, 30, 'mono', 22, P.paper); type(y, p.year, 449, 30, 'mono', 22, P.paper); type(y, p.place, 247, 122, 'black', p.placeSize || 78, P.red, 'left', { max: 232, ls: -.05 }); type(y, p.kind || 'TRIP', 248, 158, 'mono', 21, P.ink); type(y, p.no || '0' + (i + 1), 247, 203, 'head', 53, P.ink);
  y.save(); y.translate(411, 184); y.rotate(-.1 + i * .035); y.strokeStyle = P.blueDeep; y.lineWidth = 3.4; y.strokeRect(-66, -24, 132, 48); type(y, p.stamp, 0, 8, 'mono', 21.5, P.blueDeep, 'center', { max: 114 }); y.restore(); y.strokeStyle = 'rgba(28,29,28,.42)'; y.lineWidth = 1.5; y.setLineDash([6, 5]); y.beginPath(); y.moveTo(504, 50); y.lineTo(504, h - 8); y.stroke(); y.setLineDash([]); y.save(); y.globalCompositeOperation = 'destination-out'; [0, h].forEach(a => { y.beginPath(); y.arc(504, a, 10, 0, TAU); y.fill(); }); y.restore();
  const r = rng(9 + i); let b = 58; y.fillStyle = P.ink; while (b < h - 20) { const k = 1.3 + Math.floor(r() * 4) * 1.4; y.fillRect(528, b, 74, k); b += k + 1.6 + r() * 3; }
}
const inside = (p, a, b) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > b) !== (p[j][1] > b) && a < (p[j][0] - p[i][0]) * (b - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const planeArt = () => beadArt('plane', 29, 27, 5.5, 'CHINA', R => {
  const shapes = [[[3, 11.6], [21, 11.4], [25, 12.2], [27.4, 13.5], [25, 14.8], [21, 15.6], [3, 15.4]], [[11, 12], [7, 1], [10.6, 1], [19, 12]], [[11, 15], [7, 26], [10.6, 26], [19, 15]], [[2.4, 12], [1, 6.6], [3.6, 6.6], [8, 12]], [[2.4, 15], [1, 20.4], [3.6, 20.4], [8, 15]]];
  const on = (i, j) => shapes.some(p => inside(p, i + .5, j + .5)); for (let j = 0; j < 27; j++) for (let i = 0; i < 29; i++) { if (on(i, j)) R(P.ink, i, j); else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) R(P.white, i, j); } });
DRAW.tickets = (x, d, t, T) => {
  put(x, memo('gblue', () => layer(W, H, y => surface(y, 'blue', 'rgba(255,255,255,.2)'))), 0, 0); headline(x, d.head, { y: 117, size: 79, lh: 74, color: P.ink });
  const pos = [[346, 368, -4], [373, 623, 3]], chg = [[2.45, 6.0, 8.95], [1.0, 3.95, 7.35]]; d.passes.forEach((p, i) => { x.save(); x.translate(pos[i][0], pos[i][1] + Math.sin(t / T * TAU + i * 2) * 2.5); x.rotate((pos[i][2] + Math.sin(t / T * TAU + i) * .35) * Math.PI / 180); x.translate(-313, -124); put(x, memo('pass' + i, () => { const l = layer(687, 309, y => { y.translate(30, 30); pass(y, p, i); }); return l; }), -30, -30); const c = chg[i], idx = t < c[0] ? 0 : t < c[1] ? 1 : t < c[2] ? 2 : 0, last = idx === 0 ? (t < c[0] ? -9 : c[2]) : c[idx - 1]; x.translate(18, 60); x.beginPath(); x.rect(0, 0, 220, 176); x.clip(); photoPix(x, p.photos[idx % p.photos.length], 220, 176, t, clamp((t - last) / .75)); x.restore(); });
  const fly = (a, b, y0, y1, arc) => { for (const o of [0, -T, T]) { const u = (t - a - o) / (b - a); if (u < -.02 || u > 1.6) continue; const at = v => [mix(-90, W + 90, v), mix(y0, y1, v) - Math.sin(v * Math.PI) * arc]; for (let m = 0; m < 34; m++) { const v = m / 34 * 1.06; if (v < u - .045 && v > (u - 1) * 1.7 - .05 && v > u - .62) { const [px, py] = at(v); put(x, bead(P.ink, '·', 8), px - 4, py - 4); } } if (u < 1.02) { const [px, py] = at(u), [qx, qy] = at(u + .01); x.save(); x.translate(px, py); x.rotate(Math.atan2(qy - py, qx - px)); put(x, planeArt(), -80, -74); x.restore(); } } };
  fly(-1.75, 1.45, 390, 330, 60); fly(2.9, 6.6, 620, 610, 55); caption(x, d.sub, 793, 27.5, 31, P.ink); footer(x, d.n, P.ink);
};

/* a pixel camera: the shutter closes, the next photo develops */
const camArt = () => beadArt('cam', 104, 82, 6.1, 'CAMPAIGN', (R, E) => { const w = P.white, k = P.ink, b = P.blue; R('#23282b', 9, 5, 13, 5); R('#23282b', 82, 5, 14, 5); R(w, 35, 0, 34, 10); R(w, 34, 1, 36, 9); R(k, 42, 3, 20, 7); R(w, 4, 9, 96, 72); R(w, 2, 10, 100, 70); R(w, 0, 12, 104, 65); R(b, 0, 23, 104, 53); R(P.red, 6, 13, 6, 6); R(shade(w, 0), 80, 13, 17, 7); disc(R, b, 52, 46, 36.4); disc(R, k, 52, 46, 36.4, 34.4); disc(R, k, 52, 46, 32.4, 30.4); disc(R, w, 52, 46, 30.4, 27.4); for (let j = -28; j <= 28; j++) for (let i = -28; i <= 28; i++) if (Math.hypot(i, j) <= 27.4) E(52 + i, 46 + j); });
DRAW.camera = (x, d, t, T) => {
  put(x, memo('gred', () => layer(W, H, y => surface(y, 'red', 'rgba(60,0,0,.13)'))), 0, 0); headline(x, d.head, { y: 92, size: 59.7, lh: 61, color: P.paper });
  const n = d.photos.length, per = T / n, i = Math.floor(mod(t + per - .82, T) / per), u = mod(t + per - .82, per), kick = u < .3 ? Math.sin(u / .3 * Math.PI) : 0, cx = 43, cy = 274 + kick * 5; x.save(); x.translate(360, cy + 250); x.rotate(kick * -.008); x.translate(-360, -cy - 250); x.fillStyle = `rgba(${P.flash},.35)`; x.fillRect(77, cy + 494, 566, 13);
  const lx = cx + 52.5 * 6.1, ly = cy + 46.5 * 6.1, r = 27.8 * 6.1, sh = u < .16 ? out(u / .16) : u < .24 ? 1 : 1 - out(clamp((u - .24) / .2)), swapped = u >= .2; x.save(); x.beginPath(); x.arc(lx, ly, r, 0, TAU); x.clip(); x.save(); x.translate(lx - r, ly - r); const cur = d.photos[swapped ? i : mod(i - 1, n)]; photoPix(x, cur, 2 * r, 2 * r, t, swapped ? clamp((u - .3) / .55) : 1); x.restore();
  if (sh > .01) { const o = r * 1.02 * (1 - sh); x.fillStyle = '#1b2023'; x.beginPath(); x.rect(lx - r, ly - r, 2 * r, 2 * r); for (let m = 7; m >= 0; m--) { const a = m / 8 * TAU + sh * .9; x.lineTo(lx + Math.cos(a) * o, ly + Math.sin(a) * o); if (m === 7) x.moveTo(lx + Math.cos(a) * o, ly + Math.sin(a) * o); } x.fill('evenodd'); x.strokeStyle = 'rgba(230,230,220,.4)'; x.lineWidth = 1.3; for (let m = 0; m < 8; m++) { const a = m / 8 * TAU + sh * .9; x.beginPath(); x.moveTo(lx + Math.cos(a) * o, ly + Math.sin(a) * o); x.lineTo(lx + Math.cos(a + .95) * r, ly + Math.sin(a + .95) * r); x.stroke(); } }
  x.fillStyle = 'rgba(255,255,255,.13)'; x.beginPath(); x.ellipse(lx - r * .42, ly - r * .5, r * .3, r * .15, -.8, 0, TAU); x.fill(); x.restore(); put(x, camArt(), cx, cy); if (u < .14) { x.fillStyle = `rgba(255,255,255,${.9 * (1 - u / .14)})`; x.fillRect(cx + 78 * 6.1, cy + 12 * 6.1, 21 * 6.1, 9 * 6.1); }
  if (u < .75) { const g = rng(31 + i); x.fillStyle = '#fff'; for (let m = 0; m < 26; m++) { const a = -Math.PI * (.05 + g() * .8), v = 60 + g() * 130, k = out(u / .75); x.globalAlpha = 1 - u / .75; x.fillRect(cx + 89 * 6.1 + Math.cos(a) * v * k, cy + 12 * 6.1 + Math.sin(a) * v * k, 5, 5); } x.globalAlpha = 1; }
  x.restore(); caption(x, [d.sub], 816, 27.6, 32, P.paper); footer(x, d.n, P.paper);
};

/* three prints behind a stitched flower bed */
const FL = { tulip: ['a..a..a', 'aa.a.aa', 'aaaaaaa', 'aaaaaaa', 'aabbbaa', '.aaaaa.', '..aaa..'], daisy: ['.aa.aa.', 'aaaaaaa', 'aabbbaa', '.abbba.', 'aabbbaa', 'aaaaaaa', '.aa.aa.'], cross: ['..aaa..', '..aaa..', 'aabbbaa', 'aabbbaa', 'aabbbaa', '..aaa..', '..aaa..'] };
DRAW.flowers = (x, d, t, T) => {
  put(x, memo('gpaper', () => layer(W, H, y => surface(y, 'paper', 'rgba(28,29,28,.045)'))), 0, 0); headline(x, d.head, { y: 99, size: 65.5, lh: 64, color: P.title });
  [[360, 441, 580, 372, -.6, .42], [174, 646, 276, 238, -1.8, .4], [557, 656, 274, 236, 2, .4]].forEach(([a, b, w, h, r, ty], i) => { x.save(); x.translate(a, b); x.rotate((r + Math.sin(t / T * TAU + i * 2) * .25) * Math.PI / 180); x.shadowColor = 'rgba(40,40,40,.3)'; x.shadowBlur = 16; x.shadowOffsetY = 5; x.fillStyle = '#fff'; x.fillRect(-w / 2, -h / 2, w, h); x.shadowColor = 'transparent'; x.translate(-w / 2 + 9, -h / 2 + 9); x.beginPath(); x.rect(0, 0, w - 18, h - 18); x.clip(); photo(x, d.photos[i], w - 18, h - 18, t, { ty }); x.restore(); });
  const q = 6.4, st = memo('bed', () => { const r = rng(21), o = [], c = [[P.red, P.coral], [P.pink, P.coral], [P.yellow, P.ink], [P.coral, P.yellow], [P.name === 'milo' ? '#3aa3ee' : P.blue, P.yellow], [P.red, P.yellow]], ks = ['tulip', 'daisy', 'cross']; for (let i = 0; i < 17; i++) { const edge = Math.min(i, 16 - i), px = 2 + i * 44.7 + (r() - .5) * 12; o.push({ x: px, top: (edge === 0 ? 590 : edge === 1 ? 688 : edge === 2 ? 742 : 748 + (i % 2) * 26 + r() * 14), k: ks[i % 3], c: c[(i * 5 + 1) % 6], ph: r() * TAU, pop: .4 + ((i * 7) % 17) / 17 * (T - 2.2), s: .92 + r() * .16, lf: r() }); } return o; });
  const base = 842; st.forEach((f, n) => { const sway = Math.sin(t / T * TAU * 2 + f.ph) * 5, u = t - f.pop, hidden = u > .05 && u < 1.05, grow = u >= 1.05 && u < 1.6 ? back(seg(u, 1.05, 1.6)) : 1; for (let y = base; y > f.top + 18; y -= q) { const k = (base - y) / (base - f.top); put(x, bead(P.green, 'GROW'[Math.floor(y / q) % 4], q), f.x - q / 2 + sway * k * k, y - q); } [[.3, 1], [.5, -1]].forEach(([k, s]) => { const ly = mix(base, f.top, k); for (let m = 1; m < 4; m++) put(x, bead(P.green, 'O', q), f.x - q / 2 + s * m * q + sway * k * k, ly - m * q * .8); });
    const g = FL[f.k], w = 8, col = c => c === 'a' ? f.c[0] : f.c[1]; if (!hidden) { x.save(); x.translate(f.x + sway, f.top + 8); x.rotate(sway * .012); x.scale(f.s * grow, f.s * grow); g.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && put(x, bead(col(c), 'BLOOM'[(i + j) % 5], w), (i - 3.5) * w, (j - 3.5) * w))); x.restore(); }
    if (u > 0 && u < 1.5) { const r = rng(100 + n); g.forEach((row, j) => [...row].forEach((c, i) => { if (c === '.') return; const a = -.2 - r() * 1.9, v = 50 + r() * 95, k = out(u / 1.5), s = 6.5; x.globalAlpha = clamp((1.5 - u) / .6); x.save(); x.translate(f.x + (i - 3.5) * w + Math.cos(a) * v * k + 26 * k, f.top + (j - 3.5) * w + Math.sin(a) * v * k + 50 * k * k); x.rotate(r() * 6 * k); put(x, bead(col(c), 'BLOOM'[(i + j) % 5], w), -s / 2, -s / 2, s, s); x.restore(); })); x.globalAlpha = 1; } });
  footer(x, d.n, P.title);
};

/* company card and five characters that scatter into beads and rebuild */
function miloPal(y, i) { const s = [92, 100, 128, 114, 116][i], st = [['#91d8ff', '#4b8bf8', '#2c66f2'], ['#c8ecff', '#91d8ff', '#3aa3ee'], ['#7ba9ff', '#7f68f3', '#b377ff'], ['#d9d2ff', '#b5a5fb', '#7f68f3'], ['#ecc9ff', '#c98bff', '#9a4df0']][i]; y.translate(85, 85); y.rotate([-.07, .05, 0, -.04, .08][i]); y.fillStyle = 'rgba(5,12,40,.35)'; pixFrameAt(y, -s / 2 + 5, -s / 2 + 7, s, s, s / 22); miloTile(y, 0, 0, s, st); y.fillStyle = 'rgba(255,255,255,.28)'; y.fillRect(-s / 2 + s / 22, -s / 2, s - s / 11, s / 22); }
const pixFrameAt = (y, a, b, w, h, q) => { y.fillRect(a + q, b, w - 2 * q, h); y.fillRect(a, b + q, w, h - 2 * q); };
function pal(y, i) {
  if (P.name === 'milo') return miloPal(y, i);
  const [c, b] = [['#3c6384', P.paper], ['#41724a', '#d9dcc4'], ['#e0683f', '#ecd9bd'], ['#9cc9d8', '#e5e0cd'], ['#a98be0', '#efe9f6']][i], [w, h] = [[118, 96], [150, 100], [112, 146], [138, 128], [136, 130]][i]; y.translate(85, 85); const sh = () => { y.beginPath(); y.roundRect(-w / 2, -h / 2, w, h, [h * .42, h * .5, h * .46, h * .44, h * .4][i]); }; y.fillStyle = shade(c, -.25); y.beginPath(); y.roundRect(-w * .2, h / 2 - 12, w * .4, 22, 6); y.fill(); sh(); y.save(); y.clip(); y.fillStyle = c; y.fillRect(-w, -h, 2 * w, 2 * h); y.fillStyle = b; y.save(); if (i === 2) y.fillRect(-w, h * .2, 2 * w, h); else { y.rotate([.12, .3, 0, .35, .25][i]); y.fillRect(-w * [.42, .8, 0, .85, .52][i], -h, w * [.13, .52, 0, .62, .16][i], 2 * h); } y.restore(); const r = rng(i + 3); for (let m = 0; m < 260; m++) { y.fillStyle = r() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.06)'; y.fillRect((r() - .5) * w, (r() - .5) * h, 3, 3); } const g = y.createRadialGradient(-w * .2, -h * .3, 4, 0, 0, w * .75); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); y.fillStyle = g; y.fillRect(-w, -h, 2 * w, 2 * h); y.restore();
  y.fillStyle = '#1b1b1d'; if (i === 1 || i === 2 || i === 3) { y.beginPath(); y.roundRect(-34, -16, 68, 28, 11); y.fill(); } const e = '#fdf6e4', ey = i === 0 || i === 4 ? '#17181a' : e; [-14, 14].forEach(a => { if (i === 0 || i === 4) { y.fillStyle = '#17181a'; y.beginPath(); y.roundRect(a - 6, -15, 12, 26, 5); y.fill(); } y.fillStyle = e; if (i === 3) y.fillRect(a - 5, -7, 10, 10); else if (i === 1) { y.beginPath(); y.arc(a, -2, 5, 0, TAU); y.fill(); } else y.fillRect(a - 2.5, -11, 5, 18); }); y.strokeStyle = '#17181a'; y.lineWidth = 2.6; y.lineCap = 'round'; y.beginPath(); y.arc(0, 14, 11, .5, Math.PI - .5); y.stroke();
}
const palLayer = i => memo('pal' + i, () => { const l = layer(170, 170, y => pal(y, i)), n = 26, c = document.createElement('canvas'); c.width = c.height = n; const y = c.getContext('2d', { willReadFrequently: true }); y.imageSmoothingQuality = 'high'; const h = document.createElement('canvas'); h.width = h.height = n * 3; h.getContext('2d').drawImage(l, 0, 0, n * 3, n * 3); y.drawImage(h, 0, 0, n, n); const d = y.getImageData(0, 0, n, n).data; l.cells = []; for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) { const o = (j * n + k) * 4; if (d[o + 3] > 130) l.cells.push({ i: k, j, c: '#' + [0, 1, 2].map(z => (Math.round(d[o + z] / 16) * 16 > 255 ? 255 : Math.round(d[o + z] / 16) * 16).toString(16).padStart(2, '0')).join('') }); } l.q = 170 / n; return l; });
DRAW.company = (x, d, t, T) => {
  photo(x, d.photo, W, H, t, { ty: .37, tx: .3, over: 1 }); x.fillStyle = 'rgba(24,14,26,.4)'; x.fillRect(0, 0, W, H); vignette(x, .35, .75, '16,10,18'); if (!isReady(d.photo)) figure(x, 340, 800, 430, 'pair');
  x.save(); x.translate(596, 387 + Math.sin(t / T * TAU * 2) * 3); x.rotate((3 + Math.sin(t / T * TAU) * .8) * Math.PI / 180); x.save(); x.translate(-92, -51); pixFrame(x, 194, 116, 5, '#111'); x.restore(); x.translate(-97, -57); pixFrame(x, 194, 116, 5, P.ink); x.fillStyle = P.paper; x.fillRect(5, 5, 184, 106); if (isReady(d.logo)) { const im = A[d.logo.src].img, k = Math.min(150 / im.width, 72 / im.height); x.imageSmoothingQuality = 'high'; x.drawImage(im, 97 - im.width * k / 2, 58 - im.height * k / 2, im.width * k, im.height * k); } else if (P.name === 'milo') { miloTile(x, 46, 58, 54); type(x, d.logo.name, 84, 70, 'label', 34, P.ink, 'left', { max: 98 }); } else { x.fillStyle = P.blueDeep; [[34, 40, 13], [34, 76, 13], [58, 58, 10]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); }); type(x, d.logo.name, 80, 68, 'label', 27, P.ink, 'left', { max: 102 }); } x.restore();
  (P.name === 'milo' ? [[72, 752, 1], [200, 742, 1.02], [350, 712, 1.1], [508, 730, 1.04], [648, 742, 1]] : [[77, 762, .92], [217, 760, 1.02], [369, 706, 1.08], [502, 718, 1.04], [648, 738, 1.02]]).forEach(([a, b, s], i) => { const l = palLayer(i), on = .85 + i * 1.12, u = t - on, D = 1.75, hop = Math.sin(seg(t, 7.2 + i * .13, 7.65 + i * .13) * Math.PI) * -20, idle = Math.sin(t / T * TAU * 2 + i) * 2; x.save(); x.translate(a, b + hop + idle); x.scale(s, s); if (u < 0 || u > D) put(x, l, -85, -85); else { const k = u < .22 ? 0 : u < 1 ? out(seg(u, .22, 1)) : 1 - io(seg(u, 1.0, 1.55)), r = rng(50 + i), q = l.q; for (const c of l.cells) { const an = r() * TAU, v = 20 + r() * 80, px = c.i * q - 85, py = c.j * q - 85; x.globalAlpha = 1 - k * .55; put(x, bead(c.c, 'TEAM'[(c.i + c.j) % 4], q), px + Math.cos(an) * v * k, py + Math.sin(an) * v * k * .8, q * (1 - .3 * k), q * (1 - .3 * k)); } x.globalAlpha = 1; } x.restore(); });
  headline(x, d.head, { y: 96, size: 64, lh: 66, color: P.white }); caption(x, [d.sub], 273, 26, 30, P.white, { shadow: 'rgba(0,0,0,.5)' }); footer(x, d.n, P.white);
};

/* ---------- host ---------- */
async function boot(content, scale) {
  C = content; S = scale; P = THEMES[C.theme || 'source']; if (P.fonts) { FONT = { ...P.fonts, b: `${P.beadW} $px ${P.bead}`, m: '700 $px m700' }; LS = P.ls; await addImage('/brand/milo.svg', '/brand/milo.svg'); } await Promise.all(Object.keys(FONT).map(k => document.fonts.load(FONT[k].replace('$', 40), 'AZaz09')));
  cv = document.getElementById('c'); cv.width = W * S; cv.height = H * S; X = cv.getContext('2d'); C.slides.forEach((s, i) => { s.key = i; s.n = i + 1; });
}
async function addImage(src, url) { const im = new Image(); im.src = url; await im.decode(); A[src] = { kind: 'still', img: im }; }
function addClip(src, urls) { A[src] = { kind: 'clip', n: urls.length, urls, live: {} }; }
async function clipFrames(t, used) { for (const [src, from] of used) { const a = A[src]; if (!a || a.kind !== 'clip') continue; const i = mod(Math.floor((t + from) * 30), a.n); const im = new Image(); im.src = a.urls[i]; await im.decode(); a.live = { [i]: im, last: im }; } }
function slots(o, out = []) { if (o && typeof o === 'object') { if (o.src) out.push([o.src, o.from || 0]); Object.values(o).forEach(v => slots(v, out)); } return out; }
async function frame(i, t) {
  const d = C.slides[i], T = d.seconds; await clipFrames(t, slots(d)); X.setTransform(S, 0, 0, S, 0, 0); X.globalAlpha = 1; X.shadowColor = 'transparent'; X.imageSmoothingEnabled = true; X.clearRect(0, 0, W, H);
  DRAW[d.type](X, d, t, T); if (d.type === 'flock') footer(X, i + 1, P.white);
}
async function jpeg(i, t) { await frame(i, t); return cv.toDataURL('image/jpeg', .94).slice(23); }

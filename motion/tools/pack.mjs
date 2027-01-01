// Shrink page recordings into motion/data/milo.json. Usage: node pack.mjs <folder of recordings>
import fs from 'fs'; import zlib from 'zlib'; import crypto from 'crypto'; import { execFileSync } from 'child_process';
const dir = process.argv[2] + '/', out = new URL('../data/', import.meta.url).pathname; fs.mkdirSync(out, { recursive: true });
const hex = v => typeof v !== 'string' ? v : v.includes('NaN') ? 'NaN' : v.replace(/rgba?\(([^()]+)\)/g, (m, a) => { const [r, g, b, o = 1] = a.split(/[ ,/]+/).filter(Boolean).map(Number); return '#' + [r, g, b].map(x => Math.round(x).toString(16).padStart(2, '0')).join('') + (o < 1 ? Math.round(o * 255).toString(16).padStart(2, '0') : ''); });
const deep = v => Array.isArray(v) ? v.map(deep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : hex(v);
/** Keep only the keyframes a straight line between neighbours cannot reproduce. */
const thin = (K, tol) => { if (K.length < 3) return K; const keep = new Uint8Array(K.length); keep[0] = keep[K.length - 1] = 1; const st = [[0, K.length - 1]]; while (st.length) { const [a, b] = st.pop(); let worst = 1, at = -1; const A = K[a], B = K[b], dt = B[0] - A[0] || 1e-6; for (let i = a + 1; i < b; i++) { const q = (K[i][0] - A[0]) / dt; for (let j = 1; j < A.length; j++) { const e = Math.abs(K[i][j] - (A[j] + (B[j] - A[j]) * q)) / tol[j - 1]; if (e > worst) { worst = e; at = i; } } } if (at > 0) { keep[at] = 1; st.push([a, at], [at, b]); } } return K.filter((_, i) => keep[i]); };
const TOL = { b: [.3, .3, .3, .3, .02], i: [.3, .3, .3, .3, .02], t: [.25, .25, .1, .02], T: [.25, .25, .02, .003, .003, .003, .003], s: [.002, .002, .002, .002, .25, .25, .02, .02, .5], c: [.3, .3, .3, .3], C: [.002, .002, .002, .002, .3, .3, .3, .3, .3, .3] };
const D = { p: [], img: [], rec: {} }, P = new Map(), I = new Map(), ref = (m, a, v) => { if (!m.has(v)) { m.set(v, a.length); a.push(v); } return m.get(v); };
/** Pictures: vectors stay vectors, small rasters become WebP, large photos are left out as slots to fill. */
/** Recordings whose photos show real customers or staff: every photo becomes a slot. */
/** Scene labels are outlines on the page. Their words, in drawing order, so they can be edited. */
const LABELS = JSON.parse(fs.readFileSync(new URL('./labels.json', import.meta.url))), INK = ['rgb(46, 59, 77)', 'rgb(23, 23, 23)', 'rgb(115, 115, 115)'];
/** A clip box lying flat on the isometric floor is a diamond. */
const flat = c => { const [, , , , , , , x, y, w, h] = c.n[0]; return c.rc && w < 60 && Math.abs(w / h - 1.732) < .03 ? { ...c, rc: 0, d: `M${x} ${y}l${w} ${h}l${-w} ${h}l${-w} ${-h}z`, n: c.n.map(k => k.slice(0, 7)) } : c; };
const REAL = ['map', 'px-careers', 'blog-hex', 'ticker']; let PEOPLE = false;
const cache = dir + '../pics/'; fs.mkdirSync(cache, { recursive: true });
const picture = (src, w) => {
  if (src.startsWith('data:image/svg') || src === 'canvas' || src === 'video') return src; const isSvg = src.startsWith('svg:'), url = src.replace(/^(svg|src):/, '');
  if (!isSvg && (w > 170 || PEOPLE) && !url.includes('JhozYHVlaX8FP5FhRkI3oLShZM')) return '~photo';
  if (src.startsWith('data:')) { if (src.length < 6000) return src; const f = cache + crypto.createHash('md5').update(src).digest('hex'); if (!fs.existsSync(f + '.webp')) { fs.writeFileSync(f, Buffer.from(src.split(',')[1], 'base64')); execFileSync('convert', [f, '-resize', '150x150>', '-quality', '82', f + '.webp']); } return 'data:image/webp;base64,' + fs.readFileSync(f + '.webp').toString('base64'); }
  const clean = url.split('?')[0], f = cache + crypto.createHash('md5').update(clean).digest('hex') + (/\.svg$/.test(clean) ? '.svg' : '.img');
  try { if (!fs.existsSync(f)) execFileSync('curl', ['-sSfL', '-m', '20', clean, '-o', f]); if (f.endsWith('.svg')) return 'data:image/svg+xml;base64,' + fs.readFileSync(f).toString('base64'); const o = f + '.webp'; if (!fs.existsSync(o)) execFileSync('convert', [f, '-resize', '150x150>', '-quality', '82', o]); return 'data:image/webp;base64,' + fs.readFileSync(o).toString('base64'); } catch (e) { return '~missing ' + clean; }
};
const num = d => d.replace(/-?\d*\.\d+(e-?\d+)?/g, n => String(+(+n).toFixed(2)));
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
  PEOPLE = REAL.includes(f.replace('.json', '')); const r = JSON.parse(fs.readFileSync(dir + f)), o = { w: r.w, h: r.h, d: r.times.at(-1), c: r.clips.map(flat).map(c => { const e = { u: c.up, n: thin(c.n, c.d || c.rc ? TOL.C : TOL.c) }; if (c.rc) e.R = 1; else if (c.d) e.d = ref(P, D.p, num(c.d)); else if (c.r) e.r = c.r; return e; }), k: (r.masks || []).map(m => m.i ? { i: ref(I, D.img, picture(m.i, 0)), r: m.r, fit: m.fit } : m.g ? { g: hex(m.g), r: m.r } : { s: m.s.map(q => ({ d: ref(P, D.p, num(q.d)), f: deep(q.f), a: q.a, m: q.m })) }), i: [] };
  const name = f.replace('.json', ''), lab = (LABELS[name] || []).slice(), outlined = it => it.t === 's' && INK.includes(it.s[0][1]) && !it.s[0][2] && it.s[0][5].length > 2500, found = lab.length ? r.items.filter(outlined).length : 0; if (found !== lab.length) console.log(`${name}: ${found} outlined labels, ${lab.length} in labels.json`);
  for (const it of r.items) {
    if (it.end != null && it.end - it.born < .03) continue;
    const e = { t: it.t, n: thin(it.n, it.svg ? TOL.T : TOL[it.t]) }; if (it.clip >= 0) e.c = it.clip; if (it.mk >= 0) e.m = it.mk + 1; if (it.born > .1) e.a = it.born; if (it.end != null) e.z = it.end; if (it.hid?.length) e.h = it.hid;
    if (it.t === 's') { if (it.lc !== 'butt') e.lc = it.lc; if (it.lj !== 'miter') e.lj = it.lj; if (it.fr !== 'nonzero') e.fr = 1; if (it.ve) e.ve = 1; if (it.pl) e.pl = it.pl; e.s = it.s.map(k => { k = deep(k); if (k[1] && k[1].src) k[1].src = ref(I, D.img, picture(k[1].src, 0)); k[5] = ref(P, D.p, num(k[5])); return k; }); if (found === lab.length && found && outlined(it)) e.l = lab.shift(); }
    if (it.t === 'b') e.s = deep(it.s);
    if (it.t === 't') { e.w = +it.w || 400; if (it.svg) { e.v = 1; e.f = it.z; } else { if (it.al !== 'start') e.al = it.al; if (it.mw) e.mw = it.mw; } if (it.it) e.it = 1; if (it.mono || /mono|code/i.test(it.ff || '')) e.mo = 1; e.s = deep(it.s); }
    if (it.t === 'i') { const src = picture(it.src || '', Math.max(...it.n.map(k => k[3]))); e.g = ref(I, D.img, src); if (it.r) e.r = it.r; if (it.fit === 'cover') e.cv = 1; }
    o.i.push(e);
  }
  D.rec[f.replace('.json', '')] = o;
}
const bad = D.img.filter(s => s.startsWith('~m')); fs.writeFileSync(dir + '../packed.json', JSON.stringify(D));
const z = zlib.gzipSync(JSON.stringify(D), { level: 9 }); fs.writeFileSync(out + 'milo.json.gz', z);
console.log(Object.keys(D.rec).length, 'recordings', Math.round(z.length / 1024) + ' KB packed; pictures to supply:', [...new Set(bad)].slice(0, 12).map(s => s.slice(0, 90)));

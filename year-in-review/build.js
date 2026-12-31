#!/usr/bin/env node
/* node build.js [content.json] [outDir] [--stills] [--only 3,7] [--at 1.5]
   Renders every slide to a looping 1080x1350 MP4, a PNG still, and one PDF of the stills. */
const fs = require('fs'), path = require('path'), os = require('os'), { spawn, execFileSync } = require('child_process'), { chromium } = require('playwright');
const argv = process.argv.slice(2), val = f => { const i = argv.indexOf(f); return i < 0 ? null : argv.splice(i, 2)[1]; };
const only = val('--only'), at = val('--at'), stillsOnly = argv.includes('--stills'), rest = argv.filter(a => !a.startsWith('--'));
const src = path.resolve(rest[0] || (fs.existsSync(path.join(__dirname, 'content.json')) ? 'content.json' : 'content.example.json')), outDir = path.resolve(rest[1] || path.join(__dirname, 'export')), root = path.dirname(src), FPS = 30, SCALE = 1.5;
const content = JSON.parse(fs.readFileSync(src, 'utf8')), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'yir-')); process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
const srcs = new Set(); (function walk(o) { if (o && typeof o === 'object') { if (o.src) srcs.add(o.src); Object.values(o).forEach(walk); } })(content);
const missing = [...srcs].filter(s => !fs.existsSync(path.resolve(root, s))); if (missing.length) { console.error('Missing files:\n  ' + missing.join('\n  ')); process.exit(1); }
const clips = {}; for (const s of srcs) if (/\.(mp4|mov|webm|m4v)$/i.test(s)) { const d = path.join(tmp, 'clip' + Object.keys(clips).length); fs.mkdirSync(d); execFileSync('ffmpeg', ['-v', 'error', '-t', '12', '-i', path.resolve(root, s), '-vf', `fps=${FPS},scale='min(1080,iw)':-2`, '-q:v', '3', path.join(d, '%04d.jpg')]); clips[s] = { d, n: fs.readdirSync(d).length }; }
const TYPES = { '.html': 'text/html', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const faces = fs.readdirSync(path.join(__dirname, 'fonts')).filter(f => f.endsWith('.woff2')).map(f => { const n = f.slice(0, -6); return `@font-face{font-family:${n};src:url(/fonts/${f});font-weight:${n.replace(/\D/g, '')}}`; }).join('');
async function open() {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.error('page error', e.message); }); 
  await p.route('http://carousel.local/**', r => { const u = decodeURIComponent(new URL(r.request().url()).pathname); if (u === '/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><meta charset=utf-8><style>${faces}</style><canvas id=c></canvas><script src=/engine.js></script>` }); const f = u.startsWith('/asset/') ? path.resolve(root, u.slice(7)) : u.startsWith('/clip/') ? path.join(tmp, u.slice(6)) : path.join(__dirname, u); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ contentType: TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  await p.goto('http://carousel.local/'); await p.evaluate(([c, s]) => boot(c, s), [content, SCALE]);
  for (const s of srcs) clips[s] ? await p.evaluate(([s, d, n]) => addClip(s, Array.from({ length: n }, (_, i) => `/clip/${d}/${String(i + 1).padStart(4, '0')}.jpg`)), [s, path.basename(clips[s].d), clips[s].n]) : await p.evaluate(s => addImage(s, '/asset/' + encodeURIComponent(s)), s); return { b, p };
}
const nn = i => String(i + 1).padStart(2, '0');
(async () => {
  const list = content.slides.map((_, i) => i).filter(i => !only || only.split(',').includes(String(i + 1))), queue = [...list].sort((a, b) => content.slides[b].seconds - content.slides[a].seconds); ['stills', 'videos'].forEach(d => fs.mkdirSync(path.join(outDir, d), { recursive: true }));
  await Promise.all(Array.from({ length: Math.min(os.cpus().length, queue.length) }, async () => {
    const { b, p } = await open(); let i;
    while ((i = queue.shift()) !== undefined) {
      const s = content.slides[i]; await p.evaluate(([i, t]) => frame(i, t), [i, at != null ? +at : s.poster || 0]); fs.writeFileSync(path.join(outDir, 'stills', nn(i) + '.png'), Buffer.from((await p.evaluate(() => cv.toDataURL('image/png'))).slice(22), 'base64'));
      if (stillsOnly) continue; const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', path.join(outDir, 'videos', nn(i) + '.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] }), done = new Promise((ok, no) => ff.on('close', c => c ? no(new Error('ffmpeg ' + c)) : ok()));
      const N = Math.round(s.seconds * FPS); for (let f = 0; f < N; f += 6) { const g = await p.evaluate(async ([i, a, b, fps]) => { const o = []; for (let f = a; f < b; f++) o.push(await jpeg(i, f / fps)); return o; }, [i, f, Math.min(N, f + 6), FPS]); for (const j of g) if (!ff.stdin.write(Buffer.from(j, 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); } ff.stdin.end(); await done; console.log('slide', nn(i), s.seconds + 's');
    } await b.close();
  }));
  if (!only) { const b = await chromium.launch(), p = await b.newPage(); await p.setContent('<style>@page{size:1080px 1350px;margin:0}*{margin:0}img{display:block;width:1080px;height:1350px;page-break-after:always}img:last-child{page-break-after:auto}</style>' + list.map(i => `<img src="data:image/png;base64,${fs.readFileSync(path.join(outDir, 'stills', nn(i) + '.png'), 'base64')}">`).join('')); await p.pdf({ path: path.join(outDir, 'carousel.pdf'), preferCSSPageSize: true, printBackground: true }); await b.close(); }
  console.log('done ->', outDir);
})().catch(e => { console.error(e); process.exit(1); });

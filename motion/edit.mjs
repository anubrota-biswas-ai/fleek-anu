#!/usr/bin/env node
// Lay an edit (graphics, captions, cut-outs) over a finished cut. The sound is copied untouched, unless the edit asks for effects or music.
//   node motion/edit.mjs motion/edit.js --src talk.mp4 --work folder --out final.mp4
//   add --still 1.5,20,61 --sheet look.jpg   to check single frames instead
//   --fps 50 for smoother motion, without --src     --from 40 --to 60    only that stretch     --crf 16   picture quality (lower is better)     --jobs 4
//   --size 4k   3840 x 2160, for a video made only of graphics. Everything is drawn again at that size, not stretched
//   leave out --src for a video made only of graphics. It lasts as long as the last part.
// The work folder holds what the edit names: words.json, cut-out masks (grey video) and repaired stretches.
import fs from 'fs'; import path from 'path'; import http from 'http'; import { spawn, execFileSync } from 'child_process'; import { createRequire } from 'module'; import { kit } from './build.mjs';
const A = process.argv.slice(2), o = {}; let file; for (let i = 0; i < A.length; i++) A[i].startsWith('--') ? o[A[i].slice(2)] = A[++i] : file = A[i];
if (!file) { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 9).join('\n')); process.exit(1); }
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/')('playwright'); }
const K = o.size === '4k' ? 2 : 1, W = 1920 * K, H = 1080 * K, FPS = +(o.fps || 25), N = W * H, work = path.resolve(o.work || '.'), code = fs.readFileSync(file, 'utf8'), src = o.src && path.resolve(o.src);
if (K > 1 && src) { console.log('--size 4k is for videos made only of graphics. This edit has a cut, which is 1920 x 1080.'); process.exit(1); }
if (src) { // frames are read raw, so a cut of any other size would come out scrambled
  const [w, h, r] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'csv=p=0', src]).toString().trim().split(','), fps = r.split('/').reduce((a, b) => a / b);
  if (+w !== W || +h !== H || Math.abs(fps - FPS) > .01) { console.log(`The cut must be ${W} x ${H} at ${FPS} frames a second. This is ${w} x ${h} at ${+fps.toFixed(2)}. Convert it first:\n  ffmpeg -i "${o.src}" -vf "scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H},fps=${FPS}" -c:v libx264 -crf 14 -c:a copy cut.mp4`); process.exit(1); }
}
const read = f => JSON.parse(fs.readFileSync(path.join(work, f), 'utf8'));
const frames = () => Math.round(+execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', src]).toString().trim());
/** Frames of a video in order, one buffer at a time. */
const reader = (f, first, fmt, bytes) => {
  const v = fmt === 'gray' ? 'format=gray' : 'scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int+full_chroma_inp+bicubic,format=rgba';
  const p = spawn('ffmpeg', ['-v', 'error', '-ss', String(Math.max(0, (first - .5) / FPS)), '-i', f, '-an', ...(f.endsWith('.mkv') && fmt !== 'gray' ? ['-vf', 'format=rgba'] : ['-vf', v]), '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', fmt, '-'], { stdio: ['ignore', 'pipe', 'inherit'] });
  const it = p.stdout[Symbol.asyncIterator](); let have = [], n = 0, at = first;
  return { next: async () => { while (n < bytes) { const q = await it.next(); if (q.done) return null; have.push(q.value); n += q.value.length; } const all = Buffer.concat(have, n), out = all.subarray(0, bytes); have = [all.subarray(bytes)]; n -= bytes; at++; return out; }, get at() { return at; }, end: () => p.kill('SIGKILL') };
};
/** The canvas measures shadows in dots, whatever the scale, so they have to grow with the picture. */
const SHADOWS = `['shadowBlur', 'shadowOffsetX', 'shadowOffsetY'].forEach(n => { const P = CanvasRenderingContext2D.prototype, d = Object.getOwnPropertyDescriptor(P, n); Object.defineProperty(P, n, { configurable: true, get() { return d.get.call(this) / __k; }, set(v) { d.set.call(this, v * __k); } }); });`;
const page = async (b, job) => {
  let body = null; const srv = http.createServer((q, r) => { if (q.method === 'POST') { const L = []; q.on('data', d => L.push(d)); q.on('end', () => { r.end('ok'); job.got(Buffer.concat(L)); }); } else if (q.url.startsWith('/f')) { r.setHeader('content-type', 'application/octet-stream'); r.end(job.frame); } else if (q.url.startsWith('/m')) r.end(job.matte); else { r.setHeader('content-type', 'text/html'); r.end('<!doctype html><meta charset="utf-8"><body></body>'); } });
  await new Promise(k => srv.listen(0, '127.0.0.1', k)); const p = await b.newPage(); p.on('pageerror', e => { console.error('page:', e.message); }); await p.goto(`http://127.0.0.1:${srv.address().port}/`);
  await p.addScriptTag({ content: `window.__fps = ${FPS}; window.__k = ${K};` + (K > 1 ? SHADOWS : '') + kit() }); await p.addScriptTag({ content: code });
  const need = await p.evaluate(() => ({ data: Edit.data || {}, mattes: Edit.mattes || [], clean: Edit.clean || [] })), D = {}; for (const k in need.data) D[k] = /\.json$/.test(need.data[k]) ? read(need.data[k]) : 'data:image/png;base64,' + fs.readFileSync(path.join(work, need.data[k])).toString('base64');
  await p.evaluate(async D => { await Motion.ready(); for (const k in D) if (typeof D[k] === 'string') { const i = new Image(); i.src = D[k]; await i.decode(); D[k] = i; } if (Edit.setup) Edit.setup(D); const W = 1920 * __k, H = 1080 * __k, S1 = 1.5 * __k, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }; const B = mk(), S = mk(), O = mk(), b = B.getContext('2d'), s = S.getContext('2d'), c = O.getContext('2d', { willReadFrequently: true });
    window.__draw = async (n, hasMatte, jpg) => { const raw = new Uint8ClampedArray(await (await fetch('/f' + n)).arrayBuffer()); b.putImageData(new ImageData(raw, W, H), 0, 0); if (hasMatte) { const m = new Uint8Array(await (await fetch('/m' + n)).arrayBuffer()), q = new Uint8ClampedArray(raw); for (let i = 0, j = 3; i < m.length; i++, j += 4) q[j] = m[i]; s.putImageData(new ImageData(q, W, H), 0, 0); }
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(B, 0, 0); c.setTransform(S1, 0, 0, S1, 0, 0); c.save(); Edit.draw(c, n / __fps + 1e-4, { bg: B, cut: hasMatte ? S : null, env: { s: S1, layer: 'all', stage: false, back: true, front: true, dur: 9 } }); c.restore();
      if (jpg) return O.toDataURL('image/jpeg', .9); // send back only the rows that changed, as runs of [first row, rows]
      const o = c.getImageData(0, 0, W, H).data, P = new Uint32Array(raw.buffer), Q = new Uint32Array(o.buffer), runs = []; for (let y = 0; y < H; y++) { let d = false; for (let i = y * W, e = i + W; i < e; i++) if (P[i] !== Q[i]) { d = true; break; } if (!d) continue; const l = runs.at(-1); if (l && l[0] + l[1] === y) l[1]++; else runs.push([y, 1]); }
      await fetch('/', { method: 'POST', body: new Blob([new Uint32Array([runs.length, ...runs.flat()]), ...runs.map(([y, h]) => o.subarray(y * W * 4, (y + h) * W * 4))]) }); }; }, D);
  return { p, need, job, close: async () => { await p.close(); srv.close(); srv.closeAllConnections(); } };
};
/** Draw frames a..b-1 with one browser page, handing each to `out`. */
const run = async (a, z, out, still) => {
  const b = await pw.chromium.launch(), job = {}; const g = await page(b, job), inR = (L, n) => L.find(m => n >= Math.round(m.from * FPS) && n < Math.round(m.to * FPS)); let main = src ? reader(src, a, 'rgba', N * 4) : { next: async () => blank, end() {} }, side = null, sideOf = null, mat = null, matOf = null;
  for (let n = a; n < z; n++) {
    const f = await main.next(); if (!f) break; const cl = inR(g.need.clean, n), m = inR(g.need.mattes, n);
    if (cl !== sideOf) { side && side.end(); sideOf = cl; side = cl ? reader(path.join(work, cl.file), n - Math.round(cl.from * FPS), 'rgba', N * 4) : null; } if (m !== matOf) { mat && mat.end(); matOf = m; mat = m ? reader(path.join(work, m.file), n - Math.round(m.from * FPS), 'gray', N) : null; }
    job.frame = side ? (await side.next()) || f : f; job.matte = mat ? await mat.next() : null; let done; const wait = new Promise(k => done = k); job.got = done;
    if (still) out(await g.p.evaluate(([n, m]) => __draw(n, m, 1), [n, !!job.matte])); else { await g.p.evaluate(([n, m]) => __draw(n, m), [n, !!job.matte]); const q = await wait, k = q.readUInt32LE(0), pic = Buffer.from(job.frame); for (let i = 0, at = 4 + k * 8; i < k; i++) { const y = q.readUInt32LE(4 + i * 8), h = q.readUInt32LE(8 + i * 8); q.copy(pic, y * W * 4, at, at + h * W * 4); at += h * W * 4; } await out(pic); }
  }
  main.end(); side && side.end(); mat && mat.end(); await g.close(); await b.close();
};
const jobs = +(o.jobs || 4), t0 = Date.now(), blank = Buffer.alloc(src ? 0 : N * 4, 255);
/** What the edit says about its length and sound, and the finished sound track as a wav file if there is one. */
const about = async out => { const b = await pw.chromium.launch(), job = {}, g = await page(b, job), A = await g.p.evaluate(() => ({ length: Edit.length || 0, sound: Edit.sound || null })), n = src ? frames() : Math.round(A.length * FPS); if (!n) throw new Error('Give a cut with --src, or an edit with an end time.');
  if (out && A.sound) { let done; const wait = new Promise(k => done = k); job.got = done; await g.p.evaluate(async len => { const s = Edit.sound; await fetch('/', { method: 'POST', body: new Blob([Motion.wav(Motion.soundtrack(s.cues, len, 48000, s.music))]) }); }, n / FPS); fs.writeFileSync(out, await wait); } await g.close(); await b.close(); return { total: n, sound: A.sound }; };
if (o.still) {
  const T = o.still.split(',').map(Number), pics = []; await Promise.all(Array.from({ length: Math.min(jobs, T.length) }, async (_, w) => { for (let i = w; i < T.length; i += jobs) { const n = Math.round(T[i] * FPS); await run(n, n + 1, u => pics[i] = Buffer.from(u.split(',')[1], 'base64'), 1); } }));
  const d = fs.mkdtempSync(path.join(work, 'still-')); pics.forEach((x, i) => fs.writeFileSync(`${d}/${String(i).padStart(3, '0')}.jpg`, x)); const cols = +(o.cols || 3); execFileSync('montage', [...T.flatMap((t, i) => ['-label', String(t), `${d}/${String(i).padStart(3, '0')}.jpg`]), '-resize', (o.width || 850) + 'x', '-tile', cols + 'x', '-geometry', '+3+3', o.sheet || path.join(work, 'sheet.jpg')]); fs.rmSync(d, { recursive: true });
} else {
  const out = path.resolve(o.out || 'edit.mp4'), wav = out + '.wav', { total, sound } = await about(wav), a = Math.round((+o.from || 0) * FPS), z = o.to ? Math.min(total, Math.round(+o.to * FPS)) : total, parts = [], step = Math.ceil((z - a) / jobs); let count = 0;
  await Promise.all(Array.from({ length: jobs }, async (_, w) => { const s = a + w * step, e = Math.min(z, s + step); if (s >= e) return; const f = `${out}.part${w}.mp4`; parts[w] = f;
    const x = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+full_chroma_inp+bicubic,format=yuv420p', '-c:v', 'libx264', '-preset', o.preset || 'medium', '-crf', o.crf || '16', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-threads', '2', f], { stdio: ['pipe', 'inherit', 'inherit'] });
    await run(s, e, buf => { if (++count % 250 === 0) console.log(`${count} of ${z - a} frames, ${Math.round((Date.now() - t0) / 1000)} s`); return x.stdin.write(buf) ? 0 : new Promise(k => x.stdin.once('drain', k)); }); x.stdin.end(); await new Promise(k => x.on('close', k)); }));
  const list = out + '.txt'; fs.writeFileSync(list, parts.filter(Boolean).map(f => `file '${f}'`).join('\n'));
  const from = a ? ['-ss', String(a / FPS)] : [], voice = src && execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', src]).toString().trim(), top = 'alimiter=limit=0.8:level=0', mix = !sound ? null : voice ? `[1:a]volume=${sound.voice}dB[v];[2:a]volume=${sound.gain}dB[s];[v][s]amix=inputs=2:duration=first:normalize=0,${top}[a]` : `[1:a]volume=${sound.gain + 8}dB,${top}[a]`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, ...(voice ? [...from, '-i', src] : []), ...(sound ? [...from, '-i', wav] : []), ...(mix ? ['-filter_complex', mix, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-aac_pns', '0', '-b:a', '320k', '-ar', '48000'] : ['-map', '0:v', ...(voice ? ['-map', '1:a'] : []), '-c', 'copy']), ...(o.to || a ? ['-t', String((z - a) / FPS)] : []), '-movflags', '+faststart', out]); parts.forEach(f => f && fs.rmSync(f)); fs.rmSync(list); if (sound) fs.rmSync(wav); console.log(out, Math.round((Date.now() - t0) / 1000) + ' s');
}

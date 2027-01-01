#!/usr/bin/env node
// Export any clip to a video file or PNG frames. Needs ffmpeg and Playwright (npm i playwright).
//   node motion/render.mjs name-tag --props '{"name":"Maya Chen"}'
import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process'; import { createRequire } from 'module'; import { kit } from './build.mjs';
const A = process.argv.slice(2), opt = {}, ids = []; const FLAGS = new Set(['stage', 'list', 'help']);
for (let i = 0; i < A.length; i++) { if (!A[i].startsWith('--')) { ids.push(A[i]); continue; } const k = A[i].slice(2); opt[k] = FLAGS.has(k) ? true : A[++i]; }
const HELP = `Usage: node motion/render.mjs <clip id | all> [options]
  --list                 show every clip id
  --format mov           mov (ProRes 4444, transparent) | webm (transparent) | mp4 | png | gif
  --props '{...}'        your text, numbers and colours (or --props-file file.json)
  --words words.json     caption timings: [{"text":"I","start":0.1,"end":0.2}, ...]
  --image key=file       fill a picture slot, e.g. --image image2=team.jpg (comma-separate several)
  --layer all            back = only what goes behind the speaker, front = only what goes in front
  --scale 1.5            1 = 1280x720, 1.5 = 1920x1080, 3 = 3840x2160
  --fps 25               the reference moves at 25
  --dur 3                seconds (default: the clip's own length)
  --stage                draw the stand-in room and speaker behind overlays
  --out folder           default: motion/out`;
const need = createRequire(import.meta.url); let pw; for (const p of ['playwright', 'playwright-core', '/opt/node22/lib/node_modules/playwright']) { try { pw = need(p); break; } catch { } } if (!pw) try { pw = createRequire('/')('playwright'); } catch { }
const die = m => { console.error(m); process.exit(1); };
if (opt.help || (!ids.length && !opt.list)) die(HELP);
if (!pw) die('Playwright is missing. Run: npm i playwright && npx playwright install chromium');
const format = opt.format || 'mov', scale = +(opt.scale || 1.5), fps = +(opt.fps || 25), out = path.resolve(opt.out || path.join(path.dirname(new URL(import.meta.url).pathname), 'out'));
if (!['mov', 'webm', 'mp4', 'png', 'gif'].includes(format)) die('Unknown format: ' + format); if (!(scale > 0 && scale <= 6) || !(fps > 0 && fps <= 120)) die('Check --scale and --fps.');
let props = {}; try { props = JSON.parse(opt['props-file'] ? fs.readFileSync(opt['props-file'], 'utf8') : opt.props || '{}'); if (opt.words) props.words = JSON.parse(fs.readFileSync(opt.words, 'utf8')); } catch (e) { die('Could not read the props: ' + e.message); }
const pics = Object.fromEntries((opt.image || '').split(',').filter(Boolean).map(s => { const [k, f] = s.split('='); if (!f || !fs.existsSync(f)) die('No such picture: ' + s); const ext = path.extname(f).slice(1).toLowerCase().replace('jpg', 'jpeg').replace('svg', 'svg+xml'); return [k, `data:image/${ext};base64,` + fs.readFileSync(f).toString('base64')]; }));
const b = await pw.chromium.launch(), page = await b.newPage(); await page.setContent('<!doctype html><p></p>'); await page.addScriptTag({ content: kit() });
const clips = await page.evaluate(async pics => { await Motion.ready(); window.__pics = {}; for (const k in pics) __pics[k] = await new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('Could not open the picture for ' + k)); i.src = pics[k]; }); return Motion.clips.map(c => ({ id: c.id, name: c.name, dur: c.dur, overlay: !!c.overlay, keys: Object.keys(c.props) })); }, pics);
if (opt.list) { clips.forEach(c => console.log(c.id.padEnd(22), (c.dur + ' s').padEnd(8), c.name)); await b.close(); process.exit(0); }
const todo = ids[0] === 'all' ? clips : ids.map(i => clips.find(c => c.id === i) || die(`No clip called "${i}". Try --list.`));
fs.mkdirSync(out, { recursive: true });
const CODEC = { mov: ['-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le', '-vendor', 'apl0'], webm: ['-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-crf', '18', '-b:v', '0', '-row-mt', '1'], mp4: ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '14', '-preset', 'fast', '-movflags', '+faststart'], gif: ['-vf', 'split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a'] };
if (todo.length === 1) for (const k of [...Object.keys(props), ...Object.keys(pics)]) if (!['words', 'dur', ...todo[0].keys].includes(k)) { await b.close(); die(`"${k}" is not a setting of ${todo[0].id}. It has: ${todo[0].keys.join(', ')}`); }
for (const c of todo) {
  const dur = +(opt.dur || props.dur || c.dur), n = Math.round(dur * fps), name = c.id + (opt.layer && opt.layer !== 'all' ? '-' + opt.layer : ''), file = path.join(out, format === 'png' ? name : `${name}.${format}`); let ff, wait;
  if (format === 'png') fs.mkdirSync(file, { recursive: true }); else { ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-r', String(fps), '-i', '-', ...CODEC[format], file], { stdio: ['pipe', 'inherit', 'inherit'] }); wait = new Promise((r, j) => { ff.on('error', () => j(new Error('ffmpeg is not installed.'))); ff.on('close', code => code ? j(new Error('ffmpeg failed.')) : r()); }); ff.stdin.on('error', () => { }); }
  for (let i = 0; i < n; i++) {
    const png = Buffer.from(await page.evaluate(([id, t, props, scale, o]) => { const w = Math.round(1280 * scale / 2) * 2, h = Math.round(720 * scale / 2) * 2; const v = window.__c || (window.__c = document.createElement('canvas')); if (v.width !== w || v.height !== h) { v.width = w; v.height = h; } Motion.render(v, id, t, Object.assign({}, props, __pics), o); return v.toDataURL('image/png').split(',')[1]; }, [c.id, i / fps + 1e-4, { ...props, dur }, scale, { stage: !!opt.stage || (c.overlay && (format === 'mp4' || format === 'gif')), layer: opt.layer || 'all' }]), 'base64');
    if (ff) { if (!ff.stdin.write(png)) await Promise.race([new Promise(r => ff.stdin.once('drain', r)), wait]); } else fs.writeFileSync(path.join(file, String(i).padStart(4, '0') + '.png'), png);
  }
  if (ff) { ff.stdin.end(); try { await wait; } catch (e) { await b.close(); die(e.message); } } console.log(path.relative(process.cwd(), file), `${n} frames`);
}
await b.close();

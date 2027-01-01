#!/usr/bin/env node
// Draw the font pairs, or the graphical elements, side by side so someone can choose.
//   node motion/looks.mjs fonts --out fonts.jpg
//   node motion/looks.mjs elements --font editorial --out elements.jpg
//   add --image frame.jpg          draw them on a frame of the person's own video
//       --words "and it shows|EVERY DAY."     a small line and a key phrase from the video
//       --only milo,editorial,poster          just these
//       --mark circle              the element to use with every font
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { kit } from './build.mjs';
const [what, ...A] = process.argv.slice(2), o = {}; for (let i = 0; i < A.length; i += 2) o[A[i].replace(/^--/, '')] = A[i + 1];
if (!['fonts', 'elements'].includes(what)) { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 9).join('\n')); process.exit(1); }
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/')('playwright'); }
const type = /\.png$/i.test(o.image || '') ? 'png' : 'jpeg', image = o.image && `data:image/${type};base64,` + fs.readFileSync(o.image).toString('base64');
const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 200 }, deviceScaleFactor: 1.5 }); let bad = 0; p.on('pageerror', e => { bad = 1; console.error(e.message); });
await p.setContent('<body style="margin:14px;background:#fff;color:#0b1a2e;font:500 17px Motion Sans,sans-serif"></body>'); await p.addScriptTag({ content: kit() });
try { await p.evaluate(async ({ what, o, image }) => {
  await Motion.ready(); const fonts = what === 'fonts', D = fonts ? Motion.PAIRS : Motion.ELEMENTS, keys = o.only ? o.only.split(',') : Object.keys(D), cols = keys.length > 4 ? 4 : keys.length; let bg; if (image) { bg = new Image(); bg.src = image; await bg.decode(); }
  document.body.style.cssText += `;display:grid;grid-template-columns:repeat(${cols},1fr);gap:14px;align-content:start`; const [small, front] = (o.words || 'and it shows|EVERY DAY.').split('|');
  for (const k of keys) {
    if (!D[k]) throw new Error(`No ${fonts ? 'font pair' : 'element'} called "${k}". Choose from: ${Object.keys(D).join(', ')}`);
    const c = document.createElement('canvas'), f = document.createElement('div'); c.width = 960; c.height = 540; c.style.cssText = 'width:100%;display:block;margin-bottom:5px'; const g = c.getContext('2d'), font = fonts ? k : o.font || 'milo', mark = fonts ? o.mark || (k === 'milo' ? 'frame' : Motion.PAIRS[k].goes[0]) : k;
    g.scale(.75, .75); const d = Motion.byId['story-low'], env = { s: .75, layer: 'all', stage: !bg, back: true, front: true, dur: 60 }; if (bg) g.drawImage(bg, 0, 0, 1280, 720); d.draw(g, 3, Object.assign({}, d.props, { small, front, font, mark, pace: .1 }), env); f.append(c, D[k].name); document.body.append(f);
  }
}, { what, o, image }); } catch (e) { console.error(e.message.split('\n')[0].replace(/^.*?Error: /, '')); await b.close(); process.exit(1); }
const out = path.resolve(o.out || what + '.jpg'); await p.screenshot({ path: out, type: 'jpeg', quality: 88, fullPage: true }); await b.close(); if (bad) process.exit(1); console.log(out);

/* Motion kit: full-frame B-roll. Animated logos, dashboards and cutaway shots.
 *
 * The reference never fades or wipes between the speaker and a graphic. It hard-cuts to a
 * graphic that is already moving fast and slows down in about six frames. arrive() is that move.
 */
(function (M) {
  'use strict';
  const { clamp, lerp, inv, curve, keys, settle, rr, fillRR, text, tw, rgba, lin, rad, poly } = M, T = M.theme;
  const at = (c, x, y, fn) => { c.save(); c.translate(x, y); fn(); c.restore(); };
  const list = s => String(s).split('|').map(x => x.trim()).filter(Boolean);
  const pair = s => { const i = s.lastIndexOf(':'); return i < 0 ? [s, ''] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; };
  const nums = s => String(s).split(',').map(Number).filter(n => !isNaN(n));
  /** Zoom of a cutaway, measured on the wall of phones: 132% to 100%, then a slow creep. */
  const arrive = M.arrive = t => keys([[0, 1.32], [.08, 1.22], [.17, 1.15], [.27, 1.1], [.4, 1.06], [.6, 1.03], [.9, 1.01], [1.4, .995], [4, .965]], t);
  /** Fast first, then a crawl: the chart line's own timing, 0 to 1. */
  const RACE = [0, .076, .152, .22, .283, .34, .39, .44, .484, .525, .564, .6, .632, .66, .685, .709, .731, .75, .769, .786, .802, .817, .832, .845, .857, .87, .88, .891, .901, .908, .918, .925, .932, .94, .946, .951, .957, .962, .966, .971, .976, .982, .987, .99, .995, 1];
  const race = (t, dur = 1.8) => t <= 0 ? 0 : curve(RACE, t / dur * (RACE.length - 1));
  /** Count the first number inside a string: "$4.82M" at half way is "$2.41M". */
  const count = (s, q) => String(s).replace(/\d[\d,]*(\.\d+)?/, m => { const d = (m.split('.')[1] || '').length; return (parseFloat(m.replace(/,/g, '')) * q).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: m.includes(',') || !d }); });
  const fit = (c, s, o, w) => { const n = tw(c, s, o); return n > w ? Object.assign({}, o, { size: o.size * w / n }) : o; };
  const deep = c => { c.fillStyle = lin(c, 0, 0, 0, 720, [[0, '#064b26'], [1, '#087b3b']]); c.fillRect(0, 0, 1280, 720); c.strokeStyle = 'rgba(180,240,170,.09)'; c.lineWidth = 1.2; [[1130, 250, 280], [1010, 210, 380], [120, 760, 210]].forEach(a => { c.beginPath(); c.arc(a[0], a[1], a[2], 0, 7); c.stroke(); }); };
  const logoSize = img => { const w = img && (img.naturalWidth || img.width), h = img && (img.naturalHeight || img.height); return w && h ? w / h : 0; };
  /** Brand lockup (or the logo picture) centred on x, y inside maxW x maxH. */
  const brand = (c, x, y, maxW, maxH, p, color, cols) => {
    const r = logoSize(p.logo);
    if (r) { const h = Math.min(maxH, maxW / r); c.drawImage(p.logo, x - h * r / 2, y - h / 2, h * r, h); return; }
    const st = { size: maxH * 1.12, weight: 700, ls: -.045, style: 'italic' }, w = maxH * 1.25 + tw(c, p.brand, st), k = Math.min(1, maxW / w);
    at(c, x, y, () => { c.scale(k, k); M.mark(c, -w / 2, -maxH / 2, maxH, cols); text(c, p.brand, -w / 2 + maxH * 1.25, maxH * .34, Object.assign({ color }, st)); });
  };

  /* ================= animated logos ================= */
  M.define({
    id: 'logo-card', name: 'Logo on deep green', group: 'Animated logos', at: '0:41', dur: 2.4, poster: .4, props: { brand: T.brand, logo: null, clear: false },
    note: 'The plainest cutaway: a hard cut to the logo on a slanted dark gradient, shrinking so slowly you feel it more than see it.', details: ['Gradient runs at a slant', 'Never quite stops moving'],
    draw(c, t, p) {
      if (!p.clear) { c.fillStyle = lin(c, 420, -40, 300, 760, [[0, '#1b201c'], [.34, '#1b251e'], [.86, '#034823'], [1, '#034823']]); c.fillRect(0, 0, 1280, 720); }
      const z = keys([[0, 1], [.17, .985], [.5, .965], [2.4, .92]], t); at(c, 640, 366, () => { c.scale(z, z); brand(c, 0, 0, 800, 128, p); });
    }
  });

  // right edge and centre of the glowing sign, every 0.2 s
  const SIGN = [[0, 1057, 287], [.2, 1046, 284], [.4, 1030, 285], [.6, 1004, 287], [.8, 990, 286], [1, 982, 286], [1.2, 976, 288], [1.4, 972, 289], [1.6, 968, 290], [1.8, 963, 296], [2, 962, 305], [3, 952, 312]];
  const kept = {};
  /** Like M.buffer, but painted only once per size: for scenery that never changes. */
  const once = (key, w, h, env, fn) => kept[key + env.s] || (kept[key + env.s] = M.buffer(key, w, h, env, fn));
  const wall = env => once('signwall', 1500, 800, env, c => {
    c.fillStyle = lin(c, 0, 0, 0, 800, [[0, '#a87850'], [.45, '#9a6a44'], [1, '#6d472c']]); c.fillRect(0, 0, 1500, 800);
    for (let i = 0; i < 260; i++) { c.fillStyle = M.rnd(i) > .5 ? `rgba(60,30,12,${.03 + .06 * M.rnd(i + 7)})` : `rgba(255,214,168,${.05 * M.rnd(i + 3)})`; c.fillRect(i * 5.8, 0, 1 + 4 * M.rnd(i + 11), 800); }
    const row = (y, h, xs) => xs.slice(1).forEach((x, i) => { const x0 = xs[i], w = x - x0; c.strokeStyle = 'rgba(52,27,12,.5)'; c.lineWidth = 3; c.strokeRect(x0, y, w, h); c.fillStyle = lin(c, 0, y, 0, y + 26, [[0, 'rgba(40,20,8,.32)'], [1, 'rgba(40,20,8,0)']]); c.fillRect(x0, y, w, 26); c.strokeStyle = 'rgba(240,190,140,.28)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y + h + 3); c.lineTo(x0 + w, y + h + 3); c.stroke(); });
    row(90, 95, [255, 480, 670, 920, 1170, 1500]); row(195, 230, [255, 370]); row(195, 230, [1180, 1500]); row(195, 230, [480, 1170]); row(435, 110, [255, 480, 670, 920, 1170, 1500]); row(556, 118, [255, 480, 572, 670, 920, 1500]); row(685, 130, [255, 480, 670, 1170, 1500]);
    c.fillStyle = lin(c, 0, 0, 250, 0, [[0, '#d8cbb8'], [1, '#b7a48d']]); c.fillRect(0, 0, 250, 800); c.fillStyle = 'rgba(255,250,240,.65)'; rr(c, 60, 190, 150, 640, 60); c.fill(); c.fillStyle = 'rgba(40,20,8,.35)'; c.fillRect(240, 90, 14, 710);
  });
  const chair = (c, x, y, k) => at(c, x, y, () => { c.scale(k, k); fillRR(c, -78, 0, 156, 94, 34, '#101214'); fillRR(c, -20, 88, 40, 40, 6, '#0b0d0e'); fillRR(c, -120, 108, 240, 260, 40, '#15181a'); fillRR(c, -100, 126, 200, 230, 28, '#1e2224'); });
  const plant = (c, x, y, k, t) => at(c, x, y, () => {
    c.scale(k, k); for (let i = 0; i < 17; i++) { const a = -1.57 + (i - 8) * .19 + .012 * Math.sin(t * 1.4 + i), L = 230 + 80 * M.rnd(i + 2) - Math.abs(i - 8) * 7; c.save(); c.rotate(a + 1.57); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-36, -L * .55, 0, -L); c.quadraticCurveTo(36, -L * .55, 0, 0); c.fillStyle = lin(c, 0, 0, 0, -L, [[0, '#2c4a26'], [.6, i % 2 ? '#6f8f4a' : '#4c7038'], [1, '#93ab62']]); c.fill(); c.strokeStyle = 'rgba(214,226,160,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -10); c.lineTo(0, -L * .92); c.stroke(); c.restore(); }
    fillRR(c, -74, -14, 148, 170, 18, '#3c4440');
  });
  M.define({
    id: 'logo-sign', name: 'Glowing office sign', group: 'Animated logos', at: '0:03', dur: 2.2, poster: .5, props: { brand: T.brand, logo: null },
    note: 'Your logo as a lit sign on a wood wall, with the handheld drift of the original shot. The plant and chairs in front slide further than the wall.', details: ['Camera path measured from the video', 'Halo spills onto the wood', 'Foreground moves 1.4 times faster'],
    draw(c, t, p, env) {
      const [r, y] = keys(SIGN, t), d = r - 1057, k = 1 + .02 * inv(t, 0, 2.2); c.save(); c.translate(640, 360); c.scale(k, k); c.translate(-640, -360);
      at(c, d - 60, (y - 287) * .9 - 14, () => { c.rotate(-.012); M.put(c, wall(env), 0, 0); });
      c.fillStyle = rad(c, r - 300, y, 40, 470, [[0, 'rgba(214,228,255,.5)'], [.45, 'rgba(190,206,255,.16)'], [1, 'rgba(190,206,255,0)']]); c.fillRect(0, 0, 1280, 720);
      const b = M.buffer('sign', 760, 200, env, x => brand(x, 380, 100, 610, 104, p, '#f7fbff')), sh = M.buffer('signsh', 760, 200, env, x => { M.put(x, b); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#26384a'; x.fillRect(0, 0, 760, 200); });
      at(c, r - 305, y, () => { c.rotate(-.018); for (let i = 7; i > 0; i--) M.put(c, sh, -380 + i * 1.1, -100 + i * .9); c.shadowColor = '#c9dcff'; c.shadowBlur = 34 * env.s; M.put(c, b, -380, -100); c.shadowBlur = 12 * env.s; M.put(c, b, -380, -100); });
      const soft = (key, fn) => once(key, 1500, 800, env, x => { x.filter = `blur(${1.6 * env.s}px)`; fn(x); x.filter = 'none'; });
      M.put(c, soft('signchairs', x => { chair(x, 216, 500, .8); chair(x, 950, 572, 1); }), d * 1.4 - 100, 0); at(c, 1160 + d * 1.4, 720, () => { c.rotate(.008 * Math.sin(t * 1.6)); M.put(c, soft('signplant', x => plant(x, 750, 690, 1, 0)), -750, -720); }); c.restore();
      M.scrim(c, 1);
    }
  });

  M.define({
    id: 'logo-build', name: 'Logo built on guides', group: 'Animated logos', at: '0:10', dur: 2.2, poster: .8, props: { brand: T.brand, logo: null },
    note: 'The bento logo tile, filling the screen: dashed construction lines draw in, the mark steps aside and the name types out beside it.', details: ['25 ms between letters', 'Guides stay on after the logo lands'],
    draw(c, t, p) { const z = 1.72 * lerp(1, .97, inv(t, 0, 2.2)); c.fillStyle = '#1c201d'; c.fillRect(0, 0, 1280, 720); c.save(); c.translate(640, 360); c.scale(z, z); c.translate(-400, -225); M.tile.logo(c, 800, 450, t, p); c.restore(); }
  });

  /** Any artwork as a thick, tumbling slab. phi tips it forward, rz turns it. */
  M.slab = (c, env, art, x, y, k, phi, rz, color = '#101418', depth = 150) => {
    const w = art.lw, h = art.lh, s = Math.cos(phi), d = depth * Math.sin(phi);
    const side = M.buffer('slab', w, h, env, b => { for (let i = 0; i < 12; i++) M.put(b, art, 10 * Math.cos(i * .524), 10 * Math.sin(i * .524)); b.globalCompositeOperation = 'source-in'; b.fillStyle = color; b.fillRect(0, 0, w, h); });
    at(c, x, y, () => { c.scale(k, k); c.rotate(rz); const n = Math.max(1, Math.ceil(Math.abs(d) * k / 1.6)), sy = Math.max(.012, Math.abs(s)) * (s < 0 ? -1 : 1), slice = (b, z) => { c.save(); c.translate(0, z); c.scale(1, sy); M.put(c, b, -w / 2, -h / 2); c.restore(); }; for (let i = 0; i <= n; i++) slice(side, d * i / n); if (Math.abs(s) > .1) slice(art, s > 0 ? 0 : d); });
  };
  // x, y, scale, tip, turn: the end-card tumble, frame by frame
  const TUMBLE = [[0, 700, 900, 1.3, 0, .05], [1.5, 684, 415, 1, .05, 0], [2.5, 676, 355, .9, .1, 0], [3.5, 668, 300, .8, .17, 0], [5.5, 648, 232, .57, .5, 0], [6.5, 640, 204, .49, .68, 0], [7.5, 638, 198, .46, .95, 0], [8.5, 636, 200, .435, 1.12, 0], [9.5, 628, 214, .41, 1.57, 0], [10.5, 622, 262, .37, 2.3, .5], [11.5, 610, 330, .335, 5.35, .9], [12.5, 614, 380, .32, 5.75, .1], [13.5, 616, 420, .31, 6, -.5], [14.5, 616, 460, .3, 6.283, -.72], [16.1, 622, 410, .33, 6.283, -.72]];
  M.define({
    id: 'logo-spin', name: 'Logo mark tumbles and lands', group: 'Animated logos', at: '1:29', dur: 2.4, poster: .85, props: { brand: T.brand, mark: null, logo: null, clear: false },
    note: 'The end-card move for any logo. A thick 3D mark flies up from below, flips edge-on, spins and lands as the full logo. Give it a mark (a square icon with a clear background) and a full logo.', details: ['Edge-on for one frame', 'Lands at 108%, dips, settles', 'Tick "Transparent background" to lay it over footage'],
    draw(c, t, p, env) {
      if (!p.clear) { c.fillStyle = lin(c, 0, 0, 0, 720, [[0, '#cdff94'], [.167, '#a7f68a'], [.333, '#6de279'], [.5, '#3bd16b'], [.75, '#16c65f'], [1, '#10c45e']]); c.fillRect(0, 0, 1280, 720); M.globeGrid(c, t); }
      const F = t * 30;
      if (F < 16.1) {
        const v = keys(TUMBLE, F), art = M.buffer('spinart', 620, 620, env, x => { const r = logoSize(p.mark); if (r) { const h = Math.min(520, 520 / r); x.drawImage(p.mark, 310 - h * r / 2, 310 - h / 2, h * r, h); } else M.mark(x, 80, 80, 460, ['#ffffff', T.lime]); });
        M.slab(c, env, art, v[0], v[1], v[2], v[3], v[4]);
      } else { const z = keys([[16.1, 1.08], [17.5, 1.05], [19.5, 1], [22.5, .977], [24.5, .985], [28.5, 1.03], [32.5, 1.05], [90, 1.06]], F), y = keys([[16.1, 402], [19.5, 380], [23.5, 362], [29.5, 356]], F); at(c, 640, y, () => { c.scale(z, z); brand(c, 0, 0, 760, 120, p, '#101418', ['#101418', '#ffffff']); }); }
    }
  });

  M.define({
    id: 'dot-wipe', name: 'Halftone dot wipe', group: 'Animated logos', at: '0:41', overlay: true, dur: 1.1, poster: .3, props: { color1: '#d0ff97', color2: '#0dc45d', look: 0 },
    note: 'The halftone burst the video uses between logo and page, made into a transition. Lay it over any cut: dots fill the screen, then scatter. Put your cut at 0.5 s, when the screen is covered.', details: ['Screen fully covered from 0.44 to 0.56 s', 'Dots clear in drifting patches'],
    draw(c, t, p, env) {
      M.stageScene(c, env, t < .5 ? p.look : 1 - clamp(p.look)); M.speaker(c, env, 640, 1, t < .5 ? 0 : 2); if (!env.front) return;
      const G = 13.2, k = t < .5 ? inv(t, 0, .44) : 1 - inv(t, .56, 1.08); if (k <= 0) return; const seed = t < .5 ? 0 : 40;
      if (k >= 1) { c.fillStyle = lin(c, 0, 0, 0, 720, [[0, p.color1], [1, p.color2]]); c.fillRect(0, 0, 1280, 720); return; }
      c.fillStyle = lin(c, 0, 0, 0, 720, [[0, p.color1], [1, p.color2]]); c.beginPath();
      for (let j = 0; j < 56; j++) for (let i = 0; i < 98; i++) { const n = .5 + .25 * Math.sin(i * .21 + j * .11 + 2 + seed) + .25 * Math.sin(i * .09 - j * .23 + seed), v = n * .62 + M.rnd(i * 57 + j + seed) * .38, q = clamp((k * 1.45 - v) / .45), r = 9.6 * q; if (r < .4) continue; const x = i * G + 4, y = j * G + 4; c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }
      c.fill();
    }
  });

  /* ================= dashboards from the video ================= */
  const tag = (c, x, y, w, h, s, f = '#10904b') => { fillRR(c, x, y, w, h, 5, f); text(c, s, x + w / 2, y + h / 2 + 4.5, { size: h * .55, weight: 500, align: 'center' }); };
  const chip = (c, x, y, k, name, amount, dark, label) => at(c, x, y, () => {
    c.scale(k, k); const w = Math.max(270, 200 + Math.max(tw(c, name, { size: 14 }), tw(c, amount, { size: 21, weight: 600 }))); c.translate(-w / 2, -32);
    c.shadowColor = 'rgba(10,60,30,.22)'; c.shadowBlur = 26; c.shadowOffsetY = 8; fillRR(c, 0, 0, w, 64, 13, dark ? '#1b1f1c' : '#ffffff'); c.shadowColor = 'transparent';
    fillRR(c, 12, 12, 40, 40, 9, dark ? T.lime : T.forest); M.icon(c, 'note', 32, 32, 22, dark ? T.forest : T.lime); text(c, amount, 64, 30, { size: 21, weight: 600, ls: -.02, color: dark ? '#fff' : '#17201a' }); text(c, name, 64, 49, { size: 14, color: dark ? 'rgba(255,255,255,.65)' : '#667066' }); tag(c, w - 98, 19, 84, 26, label);
  });
  M.define({
    id: 'dash-globe', name: 'Payments landing on a globe', group: 'Dashboards', at: '0:44', dur: 3.4, poster: .75, props: { title: 'Collect from customers | anywhere in the world', payments: 'Lisbon: €2,480.00 | Tokyo: ¥46,200 | Austin: $96.40 | London: £102.40', status: 'Received' },
    note: 'The turning dotted globe from the browser page, filling the frame, with payment cards popping up around it one after another.', details: ['Cards overshoot by 4%', 'Cards keep drifting while the globe turns'],
    draw(c, t, p) {
      c.fillStyle = lin(c, 0, 0, 0, 720, [[0, '#eaffd0'], [.6, '#fbfff6'], [1, '#fff']]); c.fillRect(0, 0, 1280, 720); const z = arrive(t);
      at(c, 640, 640, () => { c.scale(z, z); c.fillStyle = rad(c, 0, 0, 280, 520, [[0, 'rgba(120,230,120,.45)'], [1, 'rgba(120,230,120,0)']]); c.fillRect(-640, -520, 1280, 700); M.globe(c, 0, 0, 340, t * 1.5, true); });
      list(p.title).forEach((l, i) => text(c, l, 640, 98 + i * 62 + 22 * settle(t - .08 - i * .08), Object.assign({ color: '#161a14', align: 'center', alpha: clamp((t - .06 - i * .08) * 10) }, fit(c, l, { size: 56, weight: 400, ls: -.04 }, 1100))));
      const P = [[268, 372], [1008, 344], [330, 556], [960, 560], [640, 450], [640, 620]]; list(p.payments).slice(0, 6).forEach((s, i) => { const d = t - .5 - i * .36; if (d <= 0) return; const [n, a] = pair(s), k = keys([[0, .3], [.08, .8], [.14, 1.04], [.26, 1]], d); c.save(); c.globalAlpha = clamp(d * 14); chip(c, P[i][0] + 12 * Math.cos(t * .8 + i * 2), P[i][1] + 7 * Math.sin(t * .9 + i), k, n, a, i % 2, p.status); c.restore(); });
    }
  });
  M.define({
    id: 'dash-carousel', name: 'Checkout card carousel', group: 'Dashboards', at: '0:46', dur: 3.4, poster: .3, props: { title: 'Your complete | international payments stack', captions: 'Bank transfers | International cards | Digital wallets', sub: 'Accepted in 140+ currencies, no extra setup.' },
    note: 'The tablet screen on its own. Each payment card slides into the green spotlight while a tick ruler rolls underneath.', details: ['Slides 392 px in about ten frames', 'Side cards fade to grey', 'Ruler moves with the cards'],
    draw(c, t, p) {
      const step = d => keys([[0, 0], [.08, .2], [.16, .66], [.24, .9], [.34, .98], [.48, 1]], d), cap = list(p.captions), cur = step(t - .7) + step(t - 1.9), z = arrive(t);
      c.fillStyle = '#fff'; c.fillRect(0, 0, 1280, 720); c.save(); c.translate(640, 360); c.scale(z, z); c.translate(-640, -360);
      list(p.title).forEach((l, i) => text(c, l, 640, 92 + i * 58, Object.assign({ color: '#141814', align: 'center' }, fit(c, l, { size: 52, weight: 500, ls: -.04 }, 1100))));
      for (let i = -2; i < 6; i++) { const d = i - cur, f = clamp(1 - Math.abs(d)), w = lerp(320, 400, f), h = lerp(286, 356, f); M.payCard(c, 640 + d * 420 - w / 2, 376 - h / 2, w, h, (i + 3) % 3, f); }
      const n = Math.round(cur), e = cur - n, fade = 1 - Math.min(1, Math.abs(e) * 2.4); text(c, cap[n % Math.max(1, cap.length)] || '', 640 - e * 60, 612, { size: 27, weight: 500, color: '#1b211b', align: 'center', alpha: fade }); text(c, p.sub, 640, 644, { size: 18, color: '#59615a', align: 'center' });
      for (let i = -30; i <= 30; i++) { const px = 640 + i * 9 - (cur * 60) % 9, m = !i; c.fillStyle = m ? '#0dae54' : `rgba(90,110,95,${.45 * (1 - Math.abs(i) / 31)})`; c.fillRect(m ? 640 : px, 668, m ? 2.5 : 1.4, m ? 24 : 12); } c.restore();
    }
  });
  M.define({
    id: 'dash-stats', name: 'Three big numbers', group: 'Dashboards', at: '0:45', dur: 2.8, poster: .8, props: { stats: 'Countries you can collect from: 170+ | Currencies, settled at home: 140+ | Days to settlement: 2' },
    note: 'The number strip from the page, given the whole screen. Selection guides draw in, then each figure races up and crawls to its final value.', details: ['0.12 s between figures', 'Guides and corner squares from the headline style'],
    draw(c, t, p) {
      const S = list(p.stats).slice(0, 4), n = Math.max(1, S.length), W = 1120 / n; c.fillStyle = lin(c, 0, 0, 1280, 720, [[0, '#dff6cf'], [.3, '#f6f7f1'], [.75, '#f4f3ee'], [1, '#d9f3c6']]); c.fillRect(0, 0, 1280, 720);
      const q = 1 - settle(t), z = lerp(1, .97, inv(t, .3, 2.8)); c.save(); c.translate(640, 360); c.scale(z, z); c.translate(-640, -360); c.strokeStyle = 'rgba(13,106,56,.28)'; c.lineWidth = 1.2; [230, 492].forEach(y => { c.beginPath(); c.moveTo(-40, y); c.lineTo(-40 + 1360 * q, y); c.stroke(); });
      for (let i = 0; i <= n; i++) { const x = 80 + i * W, k = 1 - settle(t - .04 * i); c.beginPath(); c.moveTo(x, -20); c.lineTo(x, -20 + 760 * k); c.stroke(); if (t > .04 * i + .12) { c.fillStyle = T.glow; [230, 492].forEach(y => c.fillRect(x - 4, y - 4, 8, 8)); } }
      S.forEach((s, i) => { const [l, v] = pair(s), d = t - .14 - i * .12; if (d <= 0) return; const st = fit(c, v, { size: 138, weight: 300, ls: -.055 }, W - 60), x = 80 + (i + .5) * W; text(c, count(v, race(d, 1.5)), x, 392 + 40 * settle(d), Object.assign({ color: '#0d6a38', align: 'center', alpha: clamp(d * 12) }, st)); text(c, l, x, 452 + 18 * settle(d - .1), Object.assign({ color: '#3f4a40', align: 'center', alpha: clamp((d - .08) * 10) }, fit(c, l, { size: 21 }, W - 44))); }); c.restore();
    }
  });
  M.define({
    id: 'dash-phone', name: 'Phone checkout, tap to paid', group: 'Dashboards', at: '0:11', dur: 3, poster: .85, props: { shop: 'Copper Kettle', total: '$48.00', site: 'northwind.example', done: 'Payment received' },
    note: 'The checkout phone from the bento montage, large and upright. In the video it only sits in a hand; here the button is pressed and the screen turns to paid.', details: ['Button dips 4% when pressed', 'Green spreads out from the button', 'Tick draws in five frames'],
    draw(c, t, p, env) {
      M.aura(c, 1280, 720, t * 1.2, M.AURA.mint, 5); const z = arrive(t), w = 322, h = 660, k = w / 220, sw = w - 18 * k, sh = h - 18 * k, u = sw / 200;
      at(c, 640, 366, () => {
        c.scale(z, z); c.rotate(-.05 * settle(t * .4)); c.shadowColor = 'rgba(8,60,30,.4)'; c.shadowBlur = 60; c.shadowOffsetY = 30; fillRR(c, -w / 2, -h / 2, w, h, 36 * k, '#0b0c0d'); c.shadowColor = 'transparent'; M.phone(c, -w / 2, -h / 2, w, h, p);
        const X = -sw / 2, Y = -sh / 2, by = Y + 383 * u, press = keys([[1.05, 0], [1.13, 1], [1.22, 0]], t); c.save(); rr(c, X, Y, sw, sh, 26 * u); c.clip();
        if (press > 0) { fillRR(c, X + 10 * u, by - 23 * u, 180 * u, 46 * u, 0, '#fbfcfa'); at(c, 0, by, () => { const s = 1 - .04 * press; c.scale(s, s); fillRR(c, -88 * u, -21 * u, 176 * u, 42 * u, 21 * u, M.mix('#19a857', '#0c7a3c', press)); text(c, 'Pay now', 0, 5 * u, { size: 13 * u, weight: 500, align: 'center' }); }); }
        const g = keys([[1.22, 0], [1.3, .25], [1.38, .62], [1.46, .88], [1.56, 1]], t); if (g > 0) { c.fillStyle = lin(c, 0, Y, 0, -Y, [[0, '#0fa651'], [1, '#054a25']]); c.beginPath(); c.arc(0, by, g * sh, 0, 7); c.fill(); }
        const d = t - 1.5; if (d > 0) { const s = keys([[0, .4], [.08, .9], [.14, 1.05], [.26, 1]], d); at(c, 0, -70, () => { c.scale(s, s); c.globalAlpha = clamp(d * 14); c.fillStyle = T.lime; c.beginPath(); c.arc(0, 0, 52, 0, 7); c.fill(); c.strokeStyle = T.forest; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; const L = [[-22, 2], [-6, 18], [24, -16]], a = clamp((d - .06) / .1), b = clamp((d - .16) / .1); c.beginPath(); c.moveTo(...L[0]); c.lineTo(lerp(L[0][0], L[1][0], a), lerp(L[0][1], L[1][1], a)); if (b > 0) c.lineTo(lerp(L[1][0], L[2][0], b), lerp(L[1][1], L[2][1], b)); if (a > 0) c.stroke(); }); text(c, p.total, 0, 50 + 24 * settle(d - .1), Object.assign({ align: 'center', alpha: clamp((d - .1) * 12) }, fit(c, p.total, { size: 50, weight: 400, ls: -.04 }, sw - 40))); text(c, p.done, 0, 86 + 16 * settle(d - .18), Object.assign({ align: 'center', alpha: .85 * clamp((d - .18) * 12) }, fit(c, p.done, { size: 18 }, sw - 40))); }
        c.restore();
      });
    }
  });
  /** Line chart body shared by the chart dashboards. Returns the head position and its share of the way. */
  const plot = (c, ys, x, y, w, h, q, o = {}) => {
    const hi = Math.max(...ys), lo = Math.min(0, ...ys), X = i => x + w * i / Math.max(1, ys.length - 1), Y = v => y + h - h * (v - lo) / (hi - lo || 1), f = q * (ys.length - 1), n = Math.min(ys.length - 1, Math.floor(f)), P = ys.slice(0, n + 1).map((v, i) => [X(i), Y(v)]);
    const v = n < ys.length - 1 ? lerp(ys[n], ys[n + 1], f - n) : ys[n], H = [x + w * q, Y(v)]; P.push(H); const col = o.color || T.accent;
    c.beginPath(); P.forEach((a, i) => i ? c.lineTo(...a) : c.moveTo(...a)); c.lineTo(H[0], y + h); c.lineTo(x, y + h); c.closePath(); c.fillStyle = lin(c, 0, y, 0, y + h, [[0, rgba(col, o.fill ?? .5)], [1, rgba(col, 0)]]); c.fill();
    c.save(); c.beginPath(); P.forEach((a, i) => i ? c.lineTo(...a) : c.moveTo(...a)); c.strokeStyle = col; c.lineWidth = o.width || 4; c.lineJoin = 'round'; if (o.glow !== false) { c.shadowColor = col; c.shadowBlur = 14; } c.stroke(); const s = o.head || 19; c.fillStyle = col; c.fillRect(H[0] - s / 2, H[1] - s / 2, s, s); c.restore(); return { x: H[0], y: H[1], v, X, Y };
  };
  M.define({
    id: 'dash-chart', name: 'Full-screen growth chart', group: 'Dashboards', at: '1:18', dur: 3.2, poster: .8, props: { title: 'Monthly payment volume', points: '12, 14, 22, 21, 31, 38, 52', labels: 'Jan | Feb | Mar | Apr | May | Jun | Jul', prefix: '$', suffix: 'M' },
    note: 'The chart from behind the speaker, now the whole frame, with a value that counts along with the line.', details: ['Same race-then-crawl timing as the video', 'Grid columns land on each point', 'Square glowing head'],
    draw(c, t, p) {
      deep(c); const ys = nums(p.points); if (!ys.length) return; const z = arrive(t), L = list(p.labels), x = 110, y = 236, w = 1010, h = 350, open = 1 - settle(t); c.save(); c.translate(640, 360); c.scale(z, z); c.translate(-640, -360);
      text(c, p.title, x, 122, Object.assign({ alpha: clamp(t * 8) }, fit(c, p.title, { size: 40, weight: 400, ls: -.035 }, 1000)));
      const hi = Math.max(...ys), lo = Math.min(0, ...ys); c.save(); c.beginPath(); c.rect(0, 0, x + w * open, 720); c.clip(); c.fillStyle = 'rgba(2,40,18,.34)'; c.beginPath(); ys.forEach((v, i) => { const a = [x + w * i / Math.max(1, ys.length - 1), y + h - h * (v - lo) / (hi - lo || 1)]; i ? c.lineTo(...a) : c.moveTo(...a); }); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill();
      ys.forEach((_, i) => { const X = x + w * i / Math.max(1, ys.length - 1); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X, 170); c.lineTo(X, y + h); c.stroke(); }); c.restore();
      ys.forEach((_, i) => text(c, L[i] || '', x + w * i / Math.max(1, ys.length - 1), y + h + 38, { size: 18, color: 'rgba(255,255,255,.7)', align: 'center', alpha: clamp((open - i / ys.length) * 6) }));
      M.dots(c, [x, x + w * open], [170, y + h]); c.strokeStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(-200, y + h + .5); c.lineTo(1480, y + h + .5); c.stroke();
      const q = race(t - .25, 2.2); if (q > 0) { const H = plot(c, ys, x, y, w, h, q), d = (String(ys.at(-1)).split('.')[1] || '').length, s = p.prefix + H.v.toFixed(d) + p.suffix, st = { size: 30, weight: 600, ls: -.03, color: T.forest }, bw = tw(c, s, st) + 34; fillRR(c, H.x - bw / 2, H.y - 76, bw, 48, 10, T.lime); text(c, s, H.x, H.y - 42, Object.assign({ align: 'center' }, st)); } c.restore();
    }
  });

  /* ================= new dashboards in the same style ================= */
  const NEW = 'new, same style';
  M.define({
    id: 'dash-overview', name: 'Analytics dashboard', group: 'Dashboards', at: NEW, dur: 3.6, poster: .8, props: { brand: T.brand, logo: null, title: 'Overview', kpis: 'Volume: $4.82M | Success rate: 99.2% | Customers: 12,480', points: '14, 18, 17, 26, 24, 33, 41, 39, 52', bars: '32, 48, 41, 60, 54, 72, 88', chart: 'Volume', bar: 'New customers' },
    note: 'A whole product dashboard that assembles itself: panels rise, figures count, the line races and the bars grow. Use it when someone says "you can see everything in one place".', details: ['Not in the video: built from its timing, colours and parts', 'Panels land 0.07 s apart', 'Last bar is highlighted'],
    draw(c, t, p) {
      deep(c); const z = arrive(t) * .985; c.save(); c.translate(640, 360); c.scale(z, z); c.translate(-640, -360); c.shadowColor = 'rgba(0,25,10,.45)'; c.shadowBlur = 60; c.shadowOffsetY = 24; fillRR(c, 90, 56, 1100, 608, 18, '#f4f7f0'); c.shadowColor = 'transparent';
      c.save(); rr(c, 90, 56, 1100, 608, 18); c.clip(); c.fillStyle = T.forest; c.fillRect(90, 56, 76, 608); M.mark(c, 112, 80, 32, [T.lime, '#f0a133']); [0, 1, 2, 3, 4].forEach(i => { if (!i) fillRR(c, 106, 146, 44, 44, 10, 'rgba(208,255,151,.18)'); fillRR(c, 119, 159 + i * 56, 18, 18, 5, i ? 'rgba(255,255,255,.32)' : T.lime); });
      text(c, p.title, 196, 112, { size: 32, weight: 500, ls: -.035, color: '#141a15' }); fillRR(c, 1010, 82, 150, 40, 9, '#0f1511'); text(c, 'Last 30 days', 1085, 107, { size: 15, weight: 500, align: 'center' });
      const panel = (i, x, y, w, h, fn) => { const d = t - .1 - i * .07; if (d <= 0) return; c.save(); c.globalAlpha *= clamp(d * 12); c.translate(x, y + 44 * settle(d)); fillRR(c, 0, 0, w, h, 14, '#fff'); rr(c, 0, 0, w, h, 14); c.strokeStyle = '#e1e8dc'; c.lineWidth = 1; c.stroke(); fn(d, w, h); c.restore(); }, K = list(p.kpis).slice(0, 3), kw = (964 - 18 * (K.length - 1)) / Math.max(1, K.length);
      K.forEach((s, i) => { const [l, v] = pair(s); panel(i, 196 + i * (kw + 18), 144, kw, 128, (d, w) => { text(c, l, 22, 36, { size: 16, color: '#5f6a60' }); text(c, count(v, race(d, 1.4)), 21, 92, Object.assign({ color: '#141a15' }, fit(c, v, { size: 50, weight: 300, ls: -.05 }, w - 50))); c.fillStyle = T.glow; c.fillRect(w - 32, 24, 10, 10); }); });
      panel(3, 196, 290, 618, 346, (d, w, h) => { text(c, p.chart, 22, 38, { size: 18, weight: 500, color: '#141a15' }); for (let i = 0; i < 4; i++) { c.fillStyle = '#eef2ea'; c.fillRect(22, 84 + i * 72, w - 44, 1.4); } const ys = nums(p.points), q = race(d - .15, 2); if (ys.length && q > 0) plot(c, ys, 30, 84, w - 70, h - 128, q, { color: '#12b257', fill: .32, glow: false, width: 3.5, head: 14 }); });
      panel(4, 832, 290, 328, 346, (d, w, h) => { text(c, p.bar, 22, 38, { size: 18, weight: 500, color: '#141a15' }); const B = nums(p.bars), hi = Math.max(1, ...B), g = (w - 44) / Math.max(1, B.length); B.forEach((v, i) => { const e = 1 - settle((d - .2 - i * .06) * .8), H = Math.max(0, (h - 100) * v / hi * e); fillRR(c, 22 + i * g + g * .12, h - 26 - H, g * .76, H, 6, i === B.length - 1 ? T.glow : '#cfeabf'); }); }); c.restore(); c.restore();
    }
  });
  M.define({
    id: 'dash-feed', name: 'Live payments feed', group: 'Dashboards', at: NEW, dur: 3.8, poster: .8, props: { label: 'Collected today', start: 48210, rows: 'Maple Bakery: $96.40 | Oakline Studio: $2,480.00 | Fernhill Books: $38.90 | Parcelly: $1,264.00 | Lumen Cafe: $72.50', status: 'Received' },
    note: 'Payments drop in at the top, push the list down and flash green, and the total jumps with each one.', details: ['Not in the video: built from its payment alert tile', 'New row every 0.5 s', 'Total adds up the rows you type'],
    draw(c, t, p) {
      c.fillStyle = '#1b201c'; c.fillRect(0, 0, 1280, 720); c.fillStyle = lin(c, 420, -40, 300, 760, [[0, '#1b201c'], [.34, '#1b251e'], [1, '#034823']]); c.fillRect(0, 0, 1280, 720); const R = list(p.rows).map(pair), val = s => parseFloat(s.replace(/[^\d.]/g, '')) || 0, cur = ((R[0] || ['', '$'])[1].match(/^[^\d\s]+/) || [''])[0], hit = i => t - .45 - i * .5, z = arrive(t);
      c.save(); c.translate(640, 360); c.scale(z, z); c.translate(-640, -360); const total = p.start + R.reduce((a, r, i) => a + val(r[1]) * (hit(i) > 0 ? 1 - settle(hit(i) * .7) : 0), 0), s = cur + Math.floor(total).toLocaleString('en-US'), last = Math.max(0, ...R.map((_, i) => hit(i) > 0 ? 1 - clamp(hit(i) * 2.2) : 0));
      text(c, p.label, 90, 318, Object.assign({ color: 'rgba(255,255,255,.7)' }, fit(c, p.label, { size: 26 }, 470))); text(c, s, 86, 412, Object.assign({ color: last > 0 ? M.mix('#ffffff', T.accent, last) : '#fff' }, fit(c, s, { size: 104, weight: 300, ls: -.06 }, 480)));
      c.save(); c.beginPath(); c.rect(610, 0, 640, 720); c.clip(); const push = R.reduce((a, _, i) => a + (hit(i) > 0 ? 1 - settle(hit(i)) : 0), 0), H = 104;
      R.forEach((r, i) => { const d = hit(i); if (d <= 0) return; const before = R.slice(0, i + 1).reduce((a, _, j) => a + (1 - settle(hit(j))), 0), y = 110 + (push - before) * H - 90 * settle(d), f = clamp(1 - d * 1.5); c.save(); c.globalAlpha *= clamp(d * 12); if (f > 0) { c.shadowColor = T.accent; c.shadowBlur = 34 * f; } fillRR(c, 640, y, 560, 88, 14, M.mix('#f7faf3', '#8df58f', f)); c.shadowBlur = 0; c.shadowColor = 'transparent'; fillRR(c, 658, y + 20, 48, 48, 11, T.forest); M.icon(c, 'note', 682, y + 44, 26, T.lime); text(c, r[0], 724, y + 41, Object.assign({ color: '#141a15' }, fit(c, r[0], { size: 22, weight: 500, ls: -.02 }, 210))); text(c, p.status, 724, y + 66, { size: 15, color: '#0f8a45' }); text(c, r[1], 1176, y + 54, Object.assign({ color: '#141a15', align: 'right' }, fit(c, r[1], { size: 30, weight: 500, ls: -.04 }, 230))); c.restore(); }); c.restore();
      c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1; c.beginPath(); c.moveTo(590.5, -200); c.lineTo(590.5, 920); c.stroke(); M.dots(c, [590], [110, 610]); c.restore();
    }
  });
  M.define({
    id: 'dash-bars', name: 'Breakdown bars', group: 'Dashboards', at: NEW, dur: 3, poster: .8, props: { title: 'How customers pay', rows: 'Cards: 46% | Wallets: 28% | Bank transfer: 17% | Other: 9%' },
    note: 'A ranked breakdown in the palette of the bento tiles. Bars shoot out one after another and the figures count with them.', details: ['Not in the video: built from its palette tile', '0.09 s between bars', 'Longest bar sets the scale'],
    draw(c, t, p) {
      c.fillStyle = '#f3f3ee'; c.fillRect(0, 0, 1280, 720); const R = list(p.rows).slice(0, 6).map(pair), v = s => parseFloat(s.replace(/[^\d.]/g, '')) || 0, hi = Math.max(1, ...R.map(r => v(r[1]))), z = arrive(t), C = [T.forest, T.glow, T.lime, T.cyan, T.orange, T.pink], H = Math.min(112, 460 / Math.max(1, R.length)); c.save(); c.translate(640, 360); c.scale(z, z); c.translate(-640, -360);
      text(c, p.title, 90, 126, Object.assign({ color: '#141a15', alpha: clamp(t * 8) }, fit(c, p.title, { size: 54, weight: 400, ls: -.04 }, 1080))); c.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i <= 4; i++) c.fillRect(330 + i * 180, 176, 1, 484);
      R.forEach((r, i) => { const d = t - .16 - i * .09; if (d <= 0) return; const q = race(d, 1.1), y = 190 + i * H, w = 720 * v(r[1]) / hi * q; text(c, r[0], 90, y + H * .5 + 6, Object.assign({ color: '#2c352d', alpha: clamp(d * 10) }, fit(c, r[0], { size: 25, weight: 500, ls: -.02 }, 220))); fillRR(c, 330, y + H * .12, w, H * .72, 9, C[i % 6]); text(c, count(r[1], q), 330 + w + 18, y + H * .48 + 15, { size: 44, weight: 300, ls: -.05, color: '#141a15', alpha: clamp(d * 10) }); }); c.restore();
    }
  });

  /* ================= filmed shots ================= */
  M.define({
    id: 'photo-shot', name: 'Photo with camera drift', group: 'B-roll shots', at: '0:58', dur: 3.6, poster: .5, props: { image: null, text: 'you know, *with* *you,*', drift: 1 },
    note: 'Makes a still photo feel filmed. It uses the slow sideways drift of the team shot, with the caption fade underneath. Clear the text for a plain shot.', details: ['Drifts 58 px over 3.4 s, picking up at the end', 'Dark fade keeps captions readable'],
    draw(c, t, p) {
      const [x, y] = keys([[0, 0, 0], [.6, 10, -2], [1.2, 16, -4], [1.8, 18, -6], [2.4, 32, -8], [3, 58, -8], [3.6, 82, -9]], t), d = clamp(p.drift, -2, 2), z = 1.16 + .03 * inv(t, 0, 3.6); c.save(); c.translate(640 + (41 - x) * d, 360 + y * d); c.scale(z, z); c.translate(-640, -360); M.photo(c, 1280, 720, 2, p.image); c.restore();
      if (p.text) { M.scrim(c, 1); M.caption(c, p.text, t - .15, { mode: 'rise', stagger: .13, y: 588 }); }
    }
  });
})(window.Motion);

/* Motion kit: engine.
 *
 * Every clip is a pure function of time: draw(ctx, t, props, env).
 * The same t always gives the same picture, so clips scrub, loop and export frame-accurately.
 * All coordinates are in a 1280 x 720 space; the player scales that to any size.
 * Curves were measured frame by frame from the reference at 25 fps, so a "frame" below is 1/25 s.
 */
(function (root) {
  'use strict';
  const M = root.Motion = { W: 1280, H: 720, FPS: 25, clips: [], byId: {} };

  /* ---------- theme: change these once to rebrand everything ---------- */
  M.theme = {
    accent: '#5cd0fa',      // caption highlight, corner squares, chart line
    glow: '#1f4bd0',        // blue wash behind headlines
    lime: '#84e6f6',
    forest: '#0b1a2e',
    ink: '#0b1a2e',
    night: '#0b1a2e',       // end-card pills
    green: '#2c66f2', cyan: '#5ccfff', pink: '#7a45ff', orange: '#8f7bff', amber: '#6a4cf2',
    text: '#ffffff',
    font: '"Motion Sans","DM Sans",system-ui,sans-serif',
    mono: '"Motion Mono","DM Mono",ui-monospace,monospace',
    brand: 'milo.ai'        // drawn with the real lettering; any other name is typed
  };

  /* ---------- numbers ---------- */
  const clamp = M.clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const lerp = M.lerp = (a, b, p) => a + (b - a) * p;
  const inv = M.inv = (t, a, b) => clamp((t - a) / (b - a));
  const E = M.ease = {
    outCubic: p => 1 - Math.pow(1 - p, 3),
    outQuint: p => 1 - Math.pow(1 - p, 5),
    outExpo: p => p >= 1 ? 1 : 1 - Math.pow(2, -10 * p),
    inCubic: p => p * p * p,
    inOut: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
    outBack: p => 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2)
  };
  /** Read a measured table at frame k (fractional frames are interpolated). */
  const curve = M.curve = (tab, k) => {
    if (k <= 0) return tab[0];
    const i = Math.floor(k);
    return i >= tab.length - 1 ? tab[tab.length - 1] : lerp(tab[i], tab[i + 1], k - i);
  };
  /** Read [time, value, value...] keyframes; returns a number or an array. */
  const keys = M.keys = (ks, t) => {
    let i = 0;
    while (i < ks.length - 1 && t >= ks[i + 1][0]) i++;
    const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)];
    const p = b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0])) : 0;
    const o = a.slice(1).map((v, j) => lerp(v, b[j + 1], p));
    return o.length === 1 ? o[0] : o;
  };
  /** The one curve behind every word: 1 → 0 in seven frames. */
  M.SETTLE = [1, .69, .42, .27, .15, .08, .04, 0];
  const settle = M.settle = t => t < 0 ? 1 : curve(M.SETTLE, t * 25);
  const rnd = M.rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  /* ---------- colour ---------- */
  const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  M.rgba = (h, a = 1) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
  M.mix = (a, b, p) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], p))).join(',')})`; };

  /* ---------- shapes ---------- */
  const rr = M.rr = (c, x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.roundRect(x, y, Math.max(0, w), Math.max(0, h), r); };
  M.fillRR = (c, x, y, w, h, r, f) => { rr(c, x, y, w, h, r); c.fillStyle = f; c.fill(); };
  M.lin = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
  M.rad = (c, x, y, r0, r1, stops) => { const g = c.createRadialGradient(x, y, r0, x, y, Math.max(r1, .01)); stops.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
  M.poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  /** Run fn inside save/restore. */
  M.with = (c, fn) => { c.save(); try { fn(c); } finally { c.restore(); } };

  /* ---------- type ---------- */
  const setFont = (c, o) => {
    c.font = `${o.style ? o.style + ' ' : ''}${o.weight || 400} ${o.size}px ${o.font || M.theme.font}`;
    c.letterSpacing = ((o.ls || 0) * o.size).toFixed(3) + 'px';
    c.fontKerning = 'normal';
  };
  /** Advance width without the trailing letter-space. */
  const tw = M.tw = (c, s, o) => { setFont(c, o); return s ? c.measureText(s).width - (o.ls || 0) * o.size : 0; };
  /** Draw text on a baseline. o: size, weight, ls (tracking in em), color, align, alpha, font, style. */
  M.text = (c, s, x, y, o) => {
    if (!s) return 0;
    const w = tw(c, s, o);
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    if (o.align === 'center') x -= w / 2; else if (o.align === 'right') x -= w;
    const a = c.globalAlpha; if (o.alpha != null) c.globalAlpha = a * o.alpha;
    if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.strokeWidth || 1; c.lineJoin = 'round'; c.strokeText(s, x, y); }
    if (o.color !== null) { c.fillStyle = o.color || M.theme.text; c.fillText(s, x, y); }
    c.globalAlpha = a;
    return w;
  };
  /** Split a line into words with their final x positions. */
  M.layout = (c, line, o) => {
    const words = line.split(' ').filter(Boolean), out = []; let pre = '';
    words.forEach(w => { const x = pre ? tw(c, pre + ' ', o) + (o.ls || 0) * o.size : 0; out.push({ s: w, x, w: tw(c, w, o) }); pre += (pre ? ' ' : '') + w; });
    out.width = tw(c, words.join(' '), o);
    return out;
  };

  /* ---------- buffers, blur, warps ---------- */
  const pool = {};
  /** A reusable offscreen canvas in logical units at the current render scale. */
  M.buffer = (key, w, h, env, fn) => {
    const s = env.s, id = key + '|' + w + 'x' + h + '@' + s;
    let b = pool[id];
    if (!b) { b = pool[id] = document.createElement('canvas'); b.width = Math.ceil(w * s); b.height = Math.ceil(h * s); b.lw = w; b.lh = h; }
    const x = b.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none';
    x.clearRect(0, 0, b.width, b.height); x.setTransform(s, 0, 0, s, 0, 0);
    if (fn) fn(x);
    return b;
  };
  M.put = (c, b, x = 0, y = 0, w = b.lw, h = b.lh) => c.drawImage(b, x, y, w, h);
  /** Frosted glass: blur whatever is already on the canvas under a rectangle. */
  M.frost = (c, x, y, w, h, r, blur) => {
    if (w < 2 || h < 2) return;
    const m = c.getTransform(), pad = blur * 2, W = c.canvas.width, H = c.canvas.height;
    const sx = Math.max(0, m.a * (x - pad) + m.e), sy = Math.max(0, m.d * (y - pad) + m.f);
    const ex = Math.min(W, m.a * (x + w + pad) + m.e), ey = Math.min(H, m.d * (y + h + pad) + m.f);
    if (ex - sx < 2 || ey - sy < 2) return;
    c.save(); rr(c, x, y, w, h, r); c.clip();
    c.filter = `blur(${blur * m.a}px)`;
    c.drawImage(c.canvas, sx, sy, ex - sx, ey - sy, (sx - m.e) / m.a, (sy - m.f) / m.d, (ex - sx) / m.a, (ey - sy) / m.d);
    c.restore();
  };
  /** Draw a canvas or image into any four-point quad with true perspective (tl, tr, br, bl). */
  M.quad = (c, img, q, nx = 14, ny = 10) => {
    const [a, b, d, e] = q, iw = img.width, ih = img.height;
    const dx1 = b[0] - d[0], dx2 = e[0] - d[0], sx = a[0] - b[0] + d[0] - e[0];
    const dy1 = b[1] - d[1], dy2 = e[1] - d[1], sy = a[1] - b[1] + d[1] - e[1];
    const det = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / det, h = (dx1 * sy - sx * dy1) / det;
    const P = (u, v) => { const w = g * u + h * v + 1; return [((b[0] - a[0] + g * b[0]) * u + (e[0] - a[0] + h * e[0]) * v + a[0]) / w, ((b[1] - a[1] + g * b[1]) * u + (e[1] - a[1] + h * e[1]) * v + a[1]) / w]; };
    const tri = (p0, p1, p2, u0, v0, u1, v1, u2, v2) => {
      const D = u0 * (v1 - v2) + u1 * (v2 - v0) + u2 * (v0 - v1); if (!D) return;
      const cx = (p0[0] + p1[0] + p2[0]) / 3, cy = (p0[1] + p1[1] + p2[1]) / 3;
      const gr = p => { const l = Math.hypot(p[0] - cx, p[1] - cy) || 1; return [p[0] + (p[0] - cx) / l * 1.2, p[1] + (p[1] - cy) / l * 1.2]; };
      c.save(); M.poly(c, [gr(p0), gr(p1), gr(p2)]); c.clip();
      const f = k => [(p0[k] * (v1 - v2) + p1[k] * (v2 - v0) + p2[k] * (v0 - v1)) / D, (p0[k] * (u2 - u1) + p1[k] * (u0 - u2) + p2[k] * (u1 - u0)) / D, (p0[k] * (u1 * v2 - u2 * v1) + p1[k] * (u2 * v0 - u0 * v2) + p2[k] * (u0 * v1 - u1 * v0)) / D];
      const X = f(0), Y = f(1); c.transform(X[0], Y[0], X[1], Y[1], X[2], Y[2]); c.drawImage(img, 0, 0); c.restore();
    };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const u0 = i / nx, u1 = (i + 1) / nx, v0 = j / ny, v1 = (j + 1) / ny;
      const A = P(u0, v0), B = P(u1, v0), C = P(u1, v1), F = P(u0, v1);
      tri(A, B, C, u0 * iw, v0 * ih, u1 * iw, v0 * ih, u1 * iw, v1 * ih);
      tri(A, C, F, u0 * iw, v0 * ih, u1 * iw, v1 * ih, u0 * iw, v1 * ih);
    }
  };
  /** Cover-fit an image into a box. Returns false when there is no image yet. */
  M.cover = (c, img, x, y, w, h) => {
    const iw = img && (img.videoWidth || img.naturalWidth || img.width), ih = img && (img.videoHeight || img.naturalHeight || img.height);
    if (!iw) return false;
    const k = Math.max(w / iw, h / ih);
    c.drawImage(img, x + (w - iw * k) / 2, y + (h - ih * k) / 2, iw * k, ih * k); return true;
  };

  /* ---------- the selection frame: guides + corner squares ---------- */
  /** f: {L,R,T,B}, extra:[y...] adds more ruled lines, fade: verticals fade out above the box. */
  M.guides = (c, f, o = {}) => {
    const a = (o.alpha ?? 1), col = o.line || `rgba(255,255,255,${.5 * a})`;
    const px = v => Math.round(v) + .5;
    c.save(); c.lineWidth = o.width || 1.15; c.strokeStyle = col;
    [f.T, f.B, ...(o.extra || []), ...(o.rows || [])].forEach(y => { c.beginPath(); c.moveTo(0, px(y)); c.lineTo(M.W, px(y)); c.stroke(); });
    if (o.fade) c.strokeStyle = M.lin(c, 0, f.T - 300, 0, f.T, [[0, 'rgba(255,255,255,0)'], [1, `rgba(255,255,255,${.5 * a})`]]);
    [f.L, f.R, ...(o.cols || [])].forEach(x => { c.beginPath(); c.moveTo(px(x), 0); c.lineTo(px(x), M.H); c.stroke(); });
    if (!o.noDots) M.dots(c, [f.L, f.R], [f.T, f.B, ...(o.extra || [])], a, o.dot);
    c.restore();
  };
  M.dots = (c, xs, ys, a = 1, d = 6.6) => {
    c.save(); c.globalAlpha *= a; c.fillStyle = M.theme.accent;
    xs.forEach(x => ys.forEach(y => c.fillRect(x - d / 2 + .5, y - d / 2 + .5, d, d))); c.restore();
  };

  /** Blue wash that rises behind the speaker. p = 0..1 */
  M.GLOW = [0, 0, .1, .4, .63, .74, .8, .86, .92, .97, 1];
  M.glow = (c, p, color) => {
    if (p <= 0) return; const g = color || M.theme.glow;
    c.fillStyle = M.lin(c, 0, 385, 0, 720, [[0, M.rgba(g, 0)], [.25, M.rgba(g, .16 * p)], [.65, M.rgba(g, .41 * p)], [1, M.rgba(g, .61 * p)]]);
    c.fillRect(0, 380, 1280, 340);
  };
  /** Dark fade that keeps captions readable. */
  M.scrim = (c, p = 1) => {
    c.fillStyle = M.lin(c, 0, 400, 0, 720, [[0, 'rgba(0,0,0,0)'], [.35, `rgba(0,0,0,${.2 * p})`], [1, `rgba(0,0,0,${.62 * p})`]]);
    c.fillRect(0, 400, 1280, 320);
  };

  /* ---------- registry ---------- */
  /** def: {id, name, group, at, dur, props, draw, overlay, note, details[]} */
  M.define = def => { def = Object.assign({ props: {}, dur: 3, poster: .6, details: [] }, def); M.clips.push(def); M.byId[def.id] = def; return def; };

  /** Draw one frame into a context whose canvas is already sized. */
  M.render = (canvas, id, t, props = {}, opt = {}) => {
    const def = M.byId[id]; if (!def) throw new Error('No clip called "' + id + '"');
    const c = canvas.getContext('2d'), s = canvas.width / M.W;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, canvas.width, canvas.height); c.setTransform(s, 0, 0, s, 0, 0);
    const p = Object.assign({}, def.props, props);
    // stage: what an overlay sits on. false = transparent, for export.
    const env = { s, layer: opt.layer || 'all', stage: def.overlay ? (opt.stage ?? true) : false, footage: opt.footage, subject: opt.subject, dur: p.dur || def.dur };
    env.back = env.layer !== 'front'; env.front = env.layer !== 'back';
    if (opt.fps) t = Math.floor(t * opt.fps + 1e-6) / opt.fps;
    def.draw(c, clamp(t, 0, env.dur), p, env);
  };
  /** Play a clip on a canvas. Returns {play, pause, seek, set, destroy, time, playing}. */
  M.play = (canvas, id, props = {}, opt = {}) => {
    const def = M.byId[id]; let t = opt.start || 0, last = 0, raf = 0, on = false, pr = Object.assign({}, props);
    const dur = () => pr.dur || def.dur;
    const draw = () => { M.render(canvas, id, t, pr, opt); opt.onFrame && opt.onFrame(t, dur()); };
    const tick = now => {
      if (!on) return; t += last ? Math.min(.1, (now - last) / 1000) * (opt.speed || 1) : 0; last = now;
      if (t >= dur()) { if (opt.loop === false) { t = dur(); on = false; draw(); opt.onEnd && opt.onEnd(); return; } t %= dur(); }
      draw(); raf = requestAnimationFrame(tick);
    };
    const api = {
      play() { if (!on) { if (t >= dur()) t = 0; on = true; last = 0; raf = requestAnimationFrame(tick); } return api; },
      pause() { on = false; cancelAnimationFrame(raf); return api; },
      seek(x) { t = clamp(x, 0, dur()); last = 0; draw(); return api; },
      set(o, q) { Object.assign(pr, o); if (q) Object.assign(opt, q); draw(); return api; },
      destroy() { api.pause(); },
      get time() { return t; }, get playing() { return on; }
    };
    draw(); if (opt.autoplay !== false) api.play();
    return api;
  };
  /** Wait for the kit's fonts before the first draw. */
  M.ready = () => !document.fonts ? Promise.resolve() : Promise.all(['300 20px "Motion Sans"', '500 20px "Motion Sans"', '700 20px "Motion Sans"', 'italic 700 20px "Motion Sans"', '500 20px "Motion Mono"'].map(f => document.fonts.load(f, 'Aa{}')));
})(typeof window !== 'undefined' ? window : globalThis);

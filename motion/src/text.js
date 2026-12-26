/* Motion kit: text over footage. Captions, name tag, headlines, frame, chart. */
(function (M) {
  'use strict';
  const { clamp, lerp, inv, curve, keys, settle, ease: E, rr, text, tw, layout, rgba, lin, rad } = M, T = M.theme;

  /* ================= stand-in footage (replace with your own) ================= */
  const rooms = [];
  const room = look => {
    if (rooms[look]) return rooms[look];
    const b = rooms[look] = document.createElement('canvas'); b.width = 640; b.height = 360; const x = b.getContext('2d');
    const pal = look ? ['#9a7a5c', '#7a5a42', '#d9cbb4'] : ['#b9a9a6', '#93a5bd', '#e2d6d2'];
    x.fillStyle = lin(x, 0, 0, 0, 360, [[0, pal[2]], [.55, pal[0]], [1, pal[1]]]); x.fillRect(0, 0, 640, 360);
    x.filter = 'blur(7px)';
    if (look) {
      for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#b08d69' : '#8a6a4c'; x.fillRect(i * 140 - 20, 0, 90, 230); x.fillStyle = '#e6dccb'; x.fillRect(i * 140 + 76, 0, 9, 250); }
      x.fillStyle = '#8d3f24'; x.fillRect(60, 175, 560, 70);
      x.fillStyle = '#efe6d6'; [70, 210, 420].forEach(v => { x.beginPath(); x.ellipse(v, 24, 26, 9, 0, 0, 7); x.fill(); });
    } else {
      for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#a9bfe0' : '#d9dcea'; x.fillRect(i * 112 - 10, 40, 74, 210); x.fillStyle = '#cbb7ad'; x.fillRect(i * 112 + 64, 0, 13, 260); }
      x.fillStyle = '#e3d5d0'; x.fillRect(-10, -10, 680, 60);
    }
    x.fillStyle = look ? '#cfcac6' : '#ad7a5e'; x.beginPath(); x.moveTo(-20, 250); x.quadraticCurveTo(260, 205, 660, 235); x.lineTo(660, 380); x.lineTo(-20, 380); x.fill();
    x.filter = 'none'; return b;
  };
  /** Backdrop for overlays: your footage if given, otherwise a blurred room. Skipped on transparent exports. */
  M.stageScene = (c, env, look = 0) => {
    if (!env.stage || !env.back) return;
    if (env.footage && M.cover(c, env.footage, 0, 0, 1280, 720)) return;
    c.drawImage(room(look), 0, 0, 1280, 720);
  };

  /** The stand-in speaker. Pass opt.subject (a cut-out image with alpha) to use a real one. */
  M.speaker = (c, env, x = 850, k = 1, tone = 0) => {
    if (!env.stage || !env.front) return;
    if (env.subject) { M.cover(c, env.subject, 0, 0, 1280, 720); return; }
    if (env.footage) return;
    const shirt = ['#26252b', '#6d5145', '#d8c4a4'][tone], sh2 = ['#17161b', '#4f3a32', '#b79f7c'][tone];
    c.save(); c.translate(x, 720); c.scale(k, k);
    c.fillStyle = lin(c, -260, -300, 260, 0, [[0, shirt], [1, sh2]]);                         // shoulders
    c.beginPath(); c.moveTo(-330, 10); c.bezierCurveTo(-300, -210, -190, -262, -78, -300); c.lineTo(78, -300); c.bezierCurveTo(190, -262, 300, -210, 330, 10); c.fill();
    c.fillStyle = '#a56f58'; c.beginPath(); c.moveTo(-66, -392); c.lineTo(66, -392); c.lineTo(76, -290); c.quadraticCurveTo(0, -214, -76, -290); c.fill();
    c.fillStyle = 'rgba(70,30,20,.28)'; c.beginPath(); c.moveTo(-66, -372); c.quadraticCurveTo(0, -300, 66, -372); c.lineTo(66, -400); c.lineTo(-66, -400); c.fill();
    c.fillStyle = lin(c, -110, -560, 110, -360, [[0, '#c98f74'], [1, '#a86f57']]);             // head
    c.beginPath(); c.moveTo(-104, -520); c.bezierCurveTo(-108, -400, -62, -340, 0, -340); c.bezierCurveTo(62, -340, 108, -400, 104, -520); c.bezierCurveTo(96, -640, -96, -640, -104, -520); c.fill();
    c.beginPath(); c.ellipse(-106, -478, 15, 30, .1, 0, 7); c.ellipse(106, -478, 15, 30, -.1, 0, 7); c.fill();
    c.fillStyle = '#211a1a'; c.beginPath(); c.moveTo(-112, -494); c.bezierCurveTo(-140, -620, -70, -668, 10, -662); c.bezierCurveTo(100, -664, 136, -600, 112, -494); c.bezierCurveTo(98, -560, 60, -584, 10, -574); c.bezierCurveTo(-50, -566, -96, -560, -112, -494); c.fill();
    c.fillStyle = sh2; c.beginPath(); c.moveTo(-80, -304); c.lineTo(-104, -250); c.lineTo(-6, -196); c.lineTo(-54, -300); c.moveTo(80, -304); c.lineTo(104, -250); c.lineTo(6, -196); c.lineTo(54, -300); c.fill();
    c.fillStyle = '#dcd8d8'; M.fillRR(c, -15, -118, 30, 27, 8, '#d9d4d4');                     // clip-on mic
    c.restore();
  };

  /* ================= captions ================= */
  const CAP = { size: 65, weight: 450, ls: .031 };
  // brace opening, per frame, as measured
  const OPEN = [0, .52, .76, .84, .9, .937, .962, .975, .987, .994, 1];
  /** Parse "I was {{extremely}} happy" → tokens. {x} braces, {{x}} braces in the code font, *x* stays green. */
  const parse = line => line.trim().split(/\s+/).filter(Boolean).map(w => {
    let m;
    if (m = w.match(/^\{\{(.+)\}\}(.*)$/)) return { s: m[1] + m[2], brace: true, mono: true };
    if (m = w.match(/^\{(.+)\}(.*)$/)) return { s: m[1] + m[2], brace: true };
    if (m = w.match(/^\*(.+)\*(.*)$/)) return { s: m[1] + m[2], keep: true };
    return { s: w };
  });
  M.parseCaption = parse;
  /** One caption line at local time t. o: mode rise|slide, stagger, y, together, times[] */
  M.caption = (c, line, t, o = {}) => {
    if (t < 0) return;
    const tk = typeof line === 'string' ? parse(line) : line, y = o.y || 594, mode = o.mode || 'rise', st = o.stagger ?? .12;
    const full = tk.map(k => k.s).join(' ');
    const S = Object.assign({}, CAP, { size: o.size || CAP.size }, o.type), W0 = tw(c, full, S) + tk.filter(k => k.brace).length * 90;
    if (W0 > 1130) S.size *= 1130 / W0;
    const q = S.size / 65, sp = tw(c, 'a b', S) - tw(c, 'ab', S) + S.ls * S.size;
    const mono = Object.assign({}, S, { font: T.mono, weight: 500, ls: -.018, size: S.size * .985 }), br = { size: S.size, weight: 500, font: T.mono };
    const bw = 26 * q;
    tk.forEach((k, i) => {
      k.t = o.times ? o.times[i] : o.together ? 0 : i * st; k.f = k.mono ? mono : S; k.w = tw(c, k.s, k.f);
      if (k.brace) { k.p = curve(OPEN, (t - k.t - .24) * 25); if (t - k.t < .24) k.p = 0; k.in = lerp(20 * q, k.w + (k.mono ? 8 : 19) * q, k.p); k.W = bw * 2 + k.in; } else k.W = k.w;
    });
    // the source nudges its gaps around braces by a few pixels; kept as measured
    const bi = tk.findIndex(k => k.brace), gap = i => sp + (bi < 0 ? 0 : i === bi ? (tk[bi].mono ? 3 : -7) * q : i + 1 === bi ? 3 * q : i + 1 < bi ? -5 * q : 0);
    let x = 640 - (tk.reduce((a, k, i) => a + k.W + (i ? gap(i - 1) : 0), 0)) / 2 + (bi < 0 ? 0 : (1 + 7 * tk[bi].p) * q);
    tk.forEach((k, i) => {
      const d = t - k.t;
      if (d >= 0) {
        const e = settle(d), dx = mode === 'slide' ? 30 * q * e : 0, dy = mode === 'rise' ? 26 * q * e : 0;
        const col = k.keep || k.brace || d < .08 ? T.accent : T.text;       // green for exactly two frames
        if (k.brace) {
          const bs = k.mono ? br : S; text(c, '{', x + dx + (k.mono ? -6 : 1) * q, y + dy, Object.assign({ color: col }, bs)); text(c, '}', x + dx + bw + k.in - (k.mono ? 7 : 1) * q, y + dy, Object.assign({ color: col }, bs));
          if (k.p > 0) { const z = Math.max(.02, (k.in - (k.mono ? 8 : 19) * q) / k.w), cx = x + dx + bw + k.in / 2; c.save(); c.translate(cx, y + dy - 17 * q * (1 - z)); c.scale(z, z); text(c, k.s, 0, 0, Object.assign({ color: col, align: 'center' }, k.f)); c.restore(); }
        } else text(c, k.s, x + dx, y + dy, Object.assign({ color: col }, S));
      }
      x += k.W + gap(i);
    });
  };
  /** Turn word timings [{text,start,end}] (from any transcriber) into caption lines. */
  M.captionsFromWords = (words, max = 26, gap = .5) => {
    const out = []; let cur = null;
    words.forEach(w => {
      const s = w.text.trim(), len = cur ? cur.tokens.map(k => k.s).join(' ').length + s.length : 0;
      if (!cur || len > max || w.start - cur.last > gap || /[.?!]$/.test(cur.tokens.at(-1).s)) out.push(cur = { at: w.start, tokens: [], times: [] });
      cur.tokens.push(parse(s)[0]); cur.times.push(w.start - cur.at); cur.last = w.end;
    });
    out.forEach((l, i) => l.end = Math.min(l.last + .6, out[i + 1] ? out[i + 1].at : 1e9)); return out;
  };
  const lines = s => String(s).split(/\n|\|/).map(x => x.trim()).filter(Boolean);
  const drawCaptions = (c, t, p, y) => {
    if (p.words && p.words.length) { const l = M.captionsFromWords(p.words).find(l => t >= l.at && t < l.end); if (l) M.caption(c, l.tokens, t - l.at, { mode: p.mode, times: l.times, y }); return; }
    const L = lines(p.text), n = L.length, each = (p._dur - .1) / n, i = Math.min(n - 1, Math.floor(t / each));
    M.caption(c, L[i], t - i * each, { mode: p.mode, stagger: p.stagger, together: p.together, y });
  };
  const cap = (id, name, at, props, note, details) => M.define({
    id, name, group: 'Captions', at, overlay: true, dur: props.dur || 3.4, props, note, details, poster: .4,
    draw(c, t, p, env) { M.stageScene(c, env, p.look); M.speaker(c, env, 640, 1, 0); if (!env.front) return; if (p.scrim) M.scrim(c, p.scrim); drawCaptions(c, t, Object.assign({ _dur: env.dur }, p), p.y); }
  });
  cap('caption-rise', 'Word-by-word caption, rising', '0:14, 1:07, 1:21', { text: 'Spending equal bandwidth, | if not more, | on what matters', mode: 'rise', stagger: .12, y: 594, scrim: 1, look: 1, dur: 4.2 },
    'Each word rises 26 px and settles in seven frames. It is green for its first two frames, then white.', ['26 px rise', 'Two green frames', 'Dark fade underneath']);
  cap('caption-slide', 'Word-by-word caption, sliding', '0:01, 0:49, 1:04', { text: 'as a head of design | someone who cares', mode: 'slide', stagger: .1, y: 443, scrim: 1, look: 0, dur: 3.2 },
    'Same curve turned sideways: each word enters 30 px to the right, so gaps open and close as people speak.', ['30 px slide', 'Sits above a name tag']);
  cap('caption-brace', 'Curly-brace emphasis', '0:00', { text: 'I was {{extremely}} happy', mode: 'rise', together: true, stagger: 0, y: 443, scrim: 1, look: 0, dur: 2.6 },
    'Empty braces arrive with the line. Six frames later they push apart and the word scales up inside in a code font.', ['Braces open 52% on the first frame', 'Line re-centres as it grows']);
  cap('caption-brace-sans', 'Brace emphasis, mid-line', '1:23, 1:25', { text: 'great {thinking} partner.', mode: 'rise', stagger: .15, y: 594, scrim: 1, look: 0, dur: 2.8 },
    'The braces wait mid-sentence while the next word lands, then open in the caption font.', ['Next word lands first']);

  /* ================= name tag ================= */
  const TAG = { // left, right, top, bottom of the box on each frame
    L: [162.6, 163.6, 158, 148, 130, 111, 98.3, 89.2, 81.8, 76.5, 72.3, 68.5, 66.3, 63.7, 62.3, 60.6, 60, 58.6, 58.4, 58.1, 57.9, 57.2, 56.7, 56.5],
    R: [162.6, 163.6, 178, 209.5, 270.3, 331.8, 373.8, 403.6, 425.6, 442.6, 456.1, 466.5, 475.5, 482, 487.5, 491.7, 494.6, 496.7, 498, 498.8, 499.4, 499.7, 500, 500],
    T: [546.6, 546.5, 545, 542, 538, 533, 529.7, 527, 525.5, 524.4, 523, 522.4, 520.6, 518.6, 515, 512, 509, 507.6, 506.4, 505.1, 504.6, 504.2, 503.5, 502.8, 502.4],
    B: [622.9, 622.5, 622.4, 619.7, 614.7, 610.2, 606.6, 604.3, 602.4, 600.8, 600.2, 599, 598.9, 600.6, 604.4, 607.8, 610.2, 611.9, 612.8, 613.9, 614.8, 615.7, 616.4, 617.2, 618.2]
  };
  const OUT = { w: [1, .97, .84, .45, 0], T: [0, 4, 23, 69, 75], B: [0, 0, 3, 14, 16] };
  const tagLeft = t => curve(TAG.L, t * 25) - Math.max(0, t - .93) * 3.6; // it never fully stops: 3.6 px a second
  M.nameTag = (c, t, p, env, hold) => {
    const k = t * 25, out = (t - hold) * 25; if (t < 0 || out >= 4) return;
    const P = p.type && p.type.key ? p.type : null, of = (o, z) => ({ size: z, font: o.font, weight: o.weight, style: o.style, ls: Math.max(-.03, Math.min(.03, o.ls)) }), N = P ? of(P.key, 42 * Math.min(1.25, P.key.scale)) : { size: 42, weight: 400, ls: -.0205 }, Ro = P ? of(P.cap || P.lead, 23.5 * (P.cap || P.lead).scale ** .5) : { size: 23.5, weight: 400, ls: -.0105 };
    const need = Math.max(tw(c, p.name, N), tw(c, p.role + (p.org ? ', ' + p.org : ''), Ro)) + 62, grow = Math.max(0, need - 443.5);
    const drift = tagLeft(t) - curve(TAG.L, k);
    let L = curve(TAG.L, k) + drift, R = curve(TAG.R, k) + drift + grow * inv(k, 2, 14), Tp = curve(TAG.T, k), B = curve(TAG.B, k);
    if (out > 0) { R = L + (R - L) * curve(OUT.w, out); Tp += curve(OUT.T, out); B += curve(OUT.B, out); }
    M.guides(c, { L, R, T: Tp, B }, { fade: true, noDots: true });
    if (R - L > 1) {
      if (env.stage) M.frost(c, L, Tp, R - L, B - Tp, 0, 13);
      c.fillStyle = 'rgba(24,21,23,.5)'; c.fillRect(L, Tp, R - L, B - Tp);
      c.save(); c.beginPath(); c.rect(L, Tp, R - L, B - Tp); c.clip();
      const h = B - Tp, by = Tp + lerp(52, 56.5, clamp((h - 77) / 39)) - (out > 0 ? curve([0, 3, 16, 60, 60], out) : 0);
      const ws = layout(c, p.name, N); ws.forEach((w, i) => { const e = settle((k - 3 - i * 3) / 25); if (k >= 3 + i * 3) text(c, w.s, L + 30.5 + w.x + 72 * e, by, N); });
      const ry = B - 24.5 + 26 * settle((k - 16) / 25) - (out > 0 ? curve([0, 0, 1, 4, 4], out) : 0);
      if (k > 15) { const w = text(c, p.role + (p.org ? ', ' : ''), L + 30.5, ry, Ro); if (p.org) text(c, p.org, L + 30.5 + w + Ro.size * (Ro.ls), ry, Object.assign({ color: T.accent }, Ro)); }
      c.restore();
    }
    M.dots(c, [L, R], [Tp, B]);
  };
  M.define({
    id: 'name-tag', name: 'Name tag', group: 'Frames and labels', at: '0:00, 0:14, 0:25, 0:48', overlay: true, dur: 3.6, poster: .5,
    props: { name: 'Maya Chen', role: 'Head of Design', org: 'Milo', look: 0 },
    note: 'Two corner squares split into four, the box stretches open, names slide in one by one, then it grows taller and the role rises from its bottom edge.',
    details: ['Frosted panel', 'Guides run to the screen edges', 'Keeps drifting 3.6 px a second', 'Folds away in four frames'],
    draw(c, t, p, env) { M.stageScene(c, env, p.look); M.speaker(c, env, 760, 1, 1); if (env.layer === 'back') return; if (env.stage) M.scrim(c, 1); M.nameTag(c, t, p, env, env.dur - .5); }
  });
  M.define({
    id: 'selection-frame', name: 'Selection frame', group: 'Frames and labels', at: 'throughout', overlay: true, dur: 3.2, poster: .45,
    props: { left: 36, right: 1240, top: 202, bottom: 387, look: 0 },
    note: 'The guides and corner squares on their own. Animate it round any object to give it the design-tool look.',
    details: ['6.6 px squares', '1 px guides at 50%', 'Collapses to one line on exit'],
    draw(c, t, p, env) {
      M.stageScene(c, env, p.look); if (env.back) {
        const o = t - (env.dur - .35), q = o > 0 ? curve([0, .005, .02, .07, .3, 1], o * 25) : 0;
        const L = p.left + 46 * settle(t), R = lerp(p.left + 340, p.right, 1 - settle(t - .16)), B = lerp(p.bottom, p.top, q);
        if (o < .22) M.guides(c, { L, R, T: p.top, B });
      } M.speaker(c, env, 760, 1, 1);
    }
  });

  /* ================= headlines ================= */
  const H1 = { size: 207, weight: 450, ls: -.0655 };
  const fit = (c, s, st, max) => { const w = tw(c, s, st); return w > max ? Object.assign({}, st, { size: st.size * max / w }) : Object.assign({}, st); };
  /** Draw words from a layout. o: at[] start times, dx/dy travel, x, y, color */
  const words = (c, ws, x, y, st, t, o) => ws.forEach((w, i) => {
    const d = t - (Array.isArray(o.at) ? o.at[i] ?? o.at.at(-1) : o.at + i * (o.stagger || 0)); if (d < 0) return;
    const e = settle(d); let ox = (o.dx || 0) * e, oy = (o.dy || 0) * e;
    if (o.out != null) { const g = t - (o.out + (ws.length - 1 - i) * .08); if (g > .08) return; if (g > -.12) ox += 34 * E.inCubic(inv(g, -.12, .08)); }
    text(c, w.s, x + w.x + ox, y + oy, st);
  });
  /** How much wider this text is than the clip's sample text: guides shift by half of it on each side. */
  const extra = (c, id, key, v, st) => (tw(c, v, st) - tw(c, M.byId[id].props[key], st)) / 2;
  const behind = (c, env, p, fnBack, fnFront, x = 740, k = 1, tone = 1) => {
    M.stageScene(c, env, p.look); if (env.back) fnBack(); M.speaker(c, env, x, k, tone); if (env.front && fnFront) fnFront();
  };
  const shade = (c, fn) => M.with(c, () => { c.shadowColor = 'rgba(20,20,20,.28)'; c.shadowBlur = 16; c.shadowOffsetY = 3; fn(); });

  // stretched word: how many extra repeats and how much is typed, on each frame
  const ST = { n: [1, 2, 3, 4, 4, 4, 4, 4, 4, 3, 2, 1], cut: [3, 4, 5, 99], x: [-17, 21, 43, 55, 61, 64, 66, 66, 66, 63, 52, 27, 17, 12, 9, 6, 4, 3, 2, 2, 1, 1, 1, 0] };
  const FR = {
    L: [81.7, 69.6, 57.6, 51, 19.2, 44.9, 43.1, 42.3, 41.4, 40.9, 40.9, 40.8, 40.8, 40.8, 40.9, 40.9, 40.9, 40.9, 40.9, 40, 38.7, 38, 37.3, 36.9, 36.5, 36.2, 36, 35.8, 35.6],
    R: [1232.7, 1220.7, 1234, 1262, 1300, 1330, 1330, 1330, 1320, 1300, 1284, 1268, 1258, 1252.6, 1249, 1246.5, 1245.2, 1243, 1242.5, 1242, 1241.5, 1241.1, 1240.8],
    R2: [1330, 1318, 1300, 1284, 1275.9, 1268.7, 1256.6, 1249.3, 1245.8, 1242.6, 1240.1, 1238.3, 1236.9, 1235.8, 1234.9, 1234.3, 1233.9, 1233.3, 1232.7, 1232.6],
    out: [386.8, 385.8, 385.3, 383.7, 380.7, 373.7]
  };
  M.define({
    id: 'headline-stretch', name: 'Stretched word, then swap', group: 'Headlines', at: '0:05 to 0:09', overlay: true, dur: 4.1, poster: .31,
    props: { line1: 'We were just', word: 'WOWED', stretch: 'O', line2: 'It was', word2: 'UNANIMOUS.', look: 0 },
    note: 'Line one passes behind the speaker. The big word types itself with extra letters, overshoots the frame, then snaps back. It leaves by ducking left as the next word slides in, full stop arriving late.',
    details: ['Frame hugs each word, then opens', 'One-frame jump outward as it opens', 'Letter repeats up to four times', 'Late full stop', 'Words leave last-in, first-out', 'Frame collapses to a line'],
    draw(c, t, p, env) {
      const a = fit(c, p.line1, H1, 1115), b = fit(c, p.line2, H1, 1115), z = tw(c, p.word2, { size: 205, weight: 500, ls: -.062 });
      const big = fit(c, p.word, { size: 302, weight: 450, ls: -.0157 }, 1150), un = { size: Math.min(205, 205 * 1130 / z), weight: 500, ls: -.062 };
      const t1 = .16, sw = 1.58, tb = 2.24, ex = 3.42, k = (t - t1) * 25;
      behind(c, env, p, () => {
        M.glow(c, t < .04 ? 0 : t > env.dur - .3 ? 1 - inv(t, env.dur - .28, env.dur - .18) : curve(M.GLOW, (t - .02) * 25));
        const second = t >= tb, L = second ? curve([50.8, 50.8, 50.8, 51.9, 51.9], (t - tb) * 25 / 11) : curve(FR.L, t * 25) - curve([0, .7, 3, 9, 22, 52], (t - 2.0) * 25);
        // the frame hugs each word as it lands, then opens fully
        const nw = p.line1.split(' '), hug = n => 88 + tw(c, nw.slice(0, n).join(' '), a) + 51;
        const R = second ? curve(FR.R2, (t - tb) * 25) : t < t1 ? hug(t < .08 ? 1 : 2) - 11.5 * clamp((t % .08) * 25) : curve(FR.R, (t - t1) * 25) - curve([0, 1, 3, 8, 21, 29], (t - 2.0) * 25);
        const o = t - 3.8, B = curve(FR.out, o * 25);
        if (o < .22) M.guides(c, { L, R, T: 202.5, B });
        const g = 42 * settle(t);
        if (t < sw) words(c, layout(c, p.line1, a), 72.5 + g, 360, a, t, { at: [-1, .08, .16, .2, .24], dx: 32, out: sw - .22 });
        else words(c, layout(c, p.line2, b), 72.3, 360, b, t, { at: [sw, sw + .08, sw + .14], dx: 32, out: ex });
      }, () => {
        if (k >= 0 && t < tb) {
          const i = Math.floor(k), n = i >= ST.n.length ? 1 : ST.n[i], j = Math.max(0, p.word.indexOf(p.stretch)), s = (p.word.slice(0, j) + p.word[j].repeat(n) + p.word.slice(j + 1)).slice(0, ST.cut[Math.min(i, 3)]);
          text(c, s, 66 + curve(ST.x, k) - curve([0, 1, 3, 8, 21, 50], (t - tb + .24) * 25), 655, big);
        }
        if (t >= tb && t < 3.98) {
          const dot = /[.!?]$/.test(p.word2), w = dot ? p.word2.slice(0, -1) : p.word2, q = (t - tb) * 25, x = 75;
          text(c, w, x + curve([69, 47, 37, 30, 25, 20, 17, 13, 11, 9, 7, 5, 4, 3, 2, 1, 1, 1, 0], q), 595.3, un);
          if (dot) text(c, p.word2.slice(-1), x + tw(c, w, un) + un.ls * un.size + 16 + curve([100, 75, 58, 50, 44, 37, 24, 18, 14, 10, 8, 6, 4, 3, 2, 1, 1, 1, 0], q), 595.3, un);
        }
      }, 740, 1, 1);
    }
  });

  M.define({
    id: 'headline-behind', name: 'Two lines behind the speaker', group: 'Headlines', at: '0:19', overlay: true, dur: 2.6, poster: .5,
    props: { line1: 'Asked a lot of', line2: 'RIGHT QUESTIONS', look: 0 },
    note: 'The first line starts centred, then climbs to make room as the second line lands. Everything sits behind the speaker while a blue wash rises.',
    details: ['Line one climbs 99 px', 'Three ruled guides', 'Soft shadow under the type'],
    draw(c, t, p, env) {
      const a = fit(c, p.line1, { size: 139, weight: 450, ls: -.045 }, 1080), b = fit(c, p.line2, { size: 141, weight: 450, ls: -.05 }, 1130);
      behind(c, env, p, () => {
        M.glow(c, curve(M.GLOW, t * 25)); const A = layout(c, p.line1, a), B = layout(c, p.line2, b), g = keys([[0, 88], [.13, 74], [.26, 52], [.4, 14], [.52, 4], [.7, 0]], t), W = Math.max(A.width, B.width);
        const L = lerp(640 - B.width / 2 - 34, 640 - A.width / 2 - 38, settle(t - .2)), R = lerp(640 + W / 2 + 28, 640 + A.width / 2 + 28, settle(t - .2));
        M.guides(c, { L, R, T: 80 + g * .36, B: lerp(371, 260, clamp(g / 88)) }, { extra: [lerp(600, 596, clamp(g / 88))] });
        shade(c, () => { words(c, A, 640 - A.width / 2, 197 + g, a, t, { at: 0, stagger: .06, dy: 40 }); words(c, B, 640 - B.width / 2, 347 + g, b, t, { at: .24, stagger: .12, dy: 40 }); });
      }, null, 745, .98, 0);
    }
  });

  const FB = {
    T: [252.7, 237.3, 221.1, 212.9, 192.8, 172.7, 162.1, 154.5, 148.8, 144.8, 142.3, 140.2, 138.3, 136.7, 135.8, 134.6, 134.1, 133.6, 132.8, 132.8, 132.8, 132.5, 129, 115.5, 105, 98.3, 93.7, 90, 86.9, 84.8, 83.6, 82.3, 81.3, 80.4, 80.2, 80, 79.6],
    B1: [358.4, 358.4, 358.4, 358.2, 342.3, 325.5, 316.8, 310.7, 306.4, 302.6, 300.4, 298.4, 296.3, 294.9],
    B2: [460.6, 457.8, 451.8, 439.9, 428.1, 419.8, 414.1, 409.7, 406.2, 403.7, 401.5, 399.7, 398.4, 397.4, 396.4, 395.8, 395.2, 394.8],
    R: [1218.1, 1218.2, 1218.8, 1219.8, 1220.4, 1220.6, 1220.7, 1220.8, 1221, 1221, 1221.2, 1221.5]
  };
  M.define({
    id: 'headline-build', name: 'Headline with name tag', group: 'Headlines', at: '0:25', overlay: true, dur: 3.4, poster: .5,
    props: { line1: 'Milo', line2: 'Nailed The Story.', name: 'Priya Nair', role: 'Senior PMM', org: 'Milo', look: 1 },
    note: 'The name tag and the headline share the same guides, so the whole screen reads as one layout being assembled.',
    details: ['Headline waits six frames for the tag', 'Seven guides at once', 'Second line lands word by word'],
    draw(c, t, p, env) {
      const a = fit(c, p.line1, { size: 147, weight: 450, ls: -.03 }, 1080), b = fit(c, p.line2, { size: 147, weight: 450, ls: -.03 }, 1110);
      behind(c, env, p, () => {
        M.glow(c, curve(M.GLOW, (t - .24) * 25));
        const k = t * 25 - 6;
        if (k >= 0) {
          const e1 = (tw(c, p.line1, a) - 841) / 2, e2 = extra(c, 'headline-build', 'line2', p.line2, b), Tt = curve(FB.T, k), one = Math.min(k, 21), T1 = curve(FB.T, one), Bb = curve(k < 22 ? FB.B1 : FB.B2, k < 22 ? k : k - 22), first = k < 27;
          const grid = k >= 19 && k < 31;
          M.guides(c, { L: k < 3 ? 27.7 : tagLeft(t), R: k < 3 ? tagLeft(t) : (first ? 1088.5 + e1 : curve(FB.R, k - 27) + e2 * 2), T: Tt, B: Bb }, { cols: grid ? [101.6 - e1] : [], rows: grid ? [77.5] : [] }); if (grid) M.dots(c, [101.6 - e1], [77.5]);
          shade(c, () => {
            const A = layout(c, p.line1, a), B = layout(c, p.line2, b);
            if (k >= 3) { c.save(); if (k < 12) { c.beginPath(); c.rect(0, 0, 1280, Bb); c.clip(); } text(c, p.line1, 640 - A.width / 2 + 5, Tt + 117.5, a); c.restore(); }
            const bl = 348.6 + (Bb - 394.8) * .45; B.forEach((w, i) => { const d = t - .24 - .88 - [0, .12, .2, .28][Math.min(i, 3)]; if (d >= 0) text(c, w.s, 95 + w.x + (i ? 31 - 2 * i : 0) + (i ? 0 : 7 * settle(d)), bl + (i ? (i > 1 ? 45 : 27) * curve([1, .93, .73, .54, .36, .22, .1, .04, 0], d * 25) : 0), b); });
          });
        }
      }, () => M.nameTag(c, t, p, env, 99), 730, .92, 2);
    }
  });

  const FP = {
    L: [550.6, 550.6, 550.6, 550.6, 550.6, 550.6, 550.6, 531.4, 413.5, 282.1, 214.1, 172.8, 146.1, 127.4, 115.7, 108.3, 104.2, 102.4, 100.8, 100.4, 99.8, 99, 98.8],
    R1: [1228.4, 1228.4, 1228.4, 1228.4, 1228.4, 1228.4, 1228.4, 1208.5, 1091.8, 959.1],
    R2: [959.1, 1330, 1284, 1244.7, 1219.4, 1202.6, 1192, 1186, 1182.5, 1180.4, 1179.2, 1178.7, 1178.2, 1178],
    B: [358.1, 338.5, 317.4, 307.7, 301.1, 296.9, 294.3, 292.3, 290.5, 290.4]
  };
  M.define({
    id: 'headline-push', name: 'Second word pushes the first', group: 'Headlines', at: '0:52', overlay: true, dur: 2.6, poster: .55,
    props: { word1: 'Functional', word2: 'Depth', look: 1 },
    note: 'One word holds on the right. The next arrives and shoves it across the frame, sweeping behind the speaker, and the guides follow.',
    details: ['Pushes 450 px in six frames', 'Guides overshoot off screen'],
    draw(c, t, p, env) {
      const st = fit(c, p.word1 + ' ' + p.word2, { size: 146.5, weight: 450, ls: -.058 }, 1060), W = tw(c, p.word1 + ' ' + p.word2, st);
      behind(c, env, p, () => {
        M.glow(c, curve(M.GLOW, t * 25 + 2)); const k = t * 25, d1 = 2 * extra(c, 'headline-push', 'word1', p.word1, st), dA = extra(c, 'headline-push', 'word1', p.word1 + ' ' + p.word2, st) + tw(c, 'Functional', st) / 2 - tw(c, 'Functional Depth', st) / 2, q = clamp((k - 6) / 6);
        const L = curve(FP.L, k) - lerp(d1, dA, q), R = k < 9.01 ? curve(FP.R1, k) : curve(FP.R2, k - 9) + dA, B = curve(FP.B, k), x = L + 26.5;
        M.guides(c, { L, R, T: 106.6, B }, { extra: [lerp(596.4, 634, clamp((B - 290.4) / 48))] });
        shade(c, () => { text(c, p.word1, x, B - 50.5, st); if (k >= 8) text(c, p.word2, (k < 9.5 ? 1348 : R) - 23 - tw(c, p.word2, st), 240, st); });
      }, null, 480, .96, 2);
    }
  });

  const FS = {
    L: [[696.3, 693, 692, 690.5, 690.2, 689.7, 689.3, 688.9, 688.7, 688.8, 688.6], [686.6, 677.6, 676.7, 672.6, 670.3, 669.5, 668.6, 668, 667.8, 667.1], [667.1, 668.5]],
    R: [[1184.5, 1187.7, 1188.9, 1190.4, 1190.5, 1190.9, 1191.2, 1191.5, 1191.8], [1191.8, 1191.8, 1207, 1210.5, 1212.1, 1212.5, 1212.6, 1212.9, 1213.4, 1213.9, 1214], [1213.8, 1179.1]],
    T: [184.3, 182.6, 179.2, 168.7, 168.7, 190.8, 188.6, 187.3, 185.9, 184.9, 184.7, 184.5, 184.4, 184.1],
    B: [314.3, 315.9, 318.6, 328.7, 400.5, 405.3, 407.4, 408.6, 410, 410.5, 410.7, 411.1, 411.6, 411.8]
  };
  M.define({
    id: 'headline-side', name: 'Side label that resizes', group: 'Headlines', at: '1:01', overlay: true, dur: 3.6, poster: .75,
    props: { a: 'Pre Launch', b: 'Post Launch', c: 'During | the Launch', look: 1 },
    note: 'A label beside the speaker swaps text three times. The frame resizes to fit each one, and the last grows to two lines.',
    details: ['Frame hugs the text', 'Word space opens from zero', 'Old text drops before it goes'],
    draw(c, t, p, env) {
      const st = { size: 98, weight: 450, ls: -.0645 }, k = t * 25, i = k >= 31 ? 2 : k >= 11 ? 1 : 0, key = 'abc'[i], S = [0, .44, 1.24];
      behind(c, env, p, () => {
        M.glow(c, curve(M.GLOW, t * 25)); const L = lines(p[key]), w = Math.max(...L.map(l => tw(c, l, st))), w0 = Math.max(...lines(M.byId['headline-side'].props[key]).map(l => tw(c, l, st))), dw = (w - w0) / 2, u = t - S[i], K = k - (i ? S[i] * 25 : 0);
        M.guides(c, { L: curve(FS.L[i], K) - dw, R: curve(FS.R[i], K) + dw, T: curve(FS.T, k - 27), B: curve(FS.B, k - 27) + (L.length - 1 - (i === 2 ? 1 : 0)) * 94 });
        const drop = i === 1 ? 24 * E.inCubic(inv(k, 27, 31)) : 0, x = [719, 696, 701.5][i] - dw;
        shade(c, () => L.forEach((l, j) => {
          const wd = l.split(' '), y = 280.5 + j * 97 + (i === 2 ? (j ? -12 : 13) * settle(u) : 0), s0 = tw(c, wd[0], st), gap = tw(c, 'a b', st) - tw(c, 'ab', st) + st.ls * st.size, open = L.length > 1 ? 1 : 1 - .88 * settle(u * .8);
          text(c, wd[0], x, y - drop * .3, st); if (wd[1]) text(c, wd.slice(1).join(' '), x + s0 + gap * open, y + drop, st);
        }));
      }, null, 440, 1.15, 2);
    }
  });

  M.define({
    id: 'headline-swap', name: 'Alternating lines', group: 'Headlines', at: '0:38', overlay: true, dur: 3, poster: .75,
    props: { a1: 'I loved the', a2: 'way', b1: 'the', b2: 'WEBSITE FELT.', look: 0 },
    note: 'Lines trade places one at a time: the top changes, then the bottom, so there is always something on screen to read.',
    details: ['Top behind, bottom in front', 'Right-aligned tail word', 'Lighter weight for capitals'],
    draw(c, t, p, env) {
      const a = fit(c, p.a1, { size: 189, weight: 450, ls: -.06 }, 1120), f = fit(c, p.b2, { size: 176, weight: 400, ls: -.035 }, 1120);
      behind(c, env, p, () => {
        M.glow(c, curve(M.GLOW, t * 25)); M.guides(c, { L: 52 + 41 * settle(t), R: 1238 + 44 * settle(t - .2), T: 202.5, B: 387 });
        if (t < .86) words(c, layout(c, p.a1, a), 84 + 40 * settle(t), 352, a, t, { at: [0, .1, .2, .24], dx: 32 }); else words(c, layout(c, p.b1, a), 84, 352, a, t, { at: .86, dx: 32 });
      }, () => {
        if (t > .32 && t < .98) text(c, p.a2, 1212 + 50 * settle(t - .32), 554, Object.assign({ align: 'right' }, a));
        if (t >= .98) shade(c, () => words(c, layout(c, p.b2, f), 90, 553, f, t, { at: .98, stagger: .12, dx: 40 }));
      }, 850, 1.02, 0);
    }
  });

  M.define({
    id: 'headline-offset', name: 'Staggered sign-off', group: 'Headlines', at: '1:28', overlay: true, dur: 2.6, poster: .7,
    props: { line1: 'recommend', line2: 'Milo', look: 0 },
    note: 'Top line aligns left and sits behind, bottom line aligns right and sits in front. Both drift inwards from opposite sides.',
    details: ['Lines enter from opposite sides', 'Guides slide with them'],
    draw(c, t, p, env) {
      const st = { size: 189, weight: 450, ls: -.062 }, a = fit(c, p.line1, st, 1000), b = fit(c, p.line2, Object.assign({}, st, { ls: -.053 }), 1038);
      const l = curve([-6, 12.6, 31, 44.2, 54.4, 62, 68.4, 74, 78.2, 82.4, 85.7, 88, 90.1, 91.9, 92.5, 93.1, 94.2, 95], t * 25), r = curve([1300, 1290, 1282, 1273.6, 1265.1, 1259.5, 1255.2, 1251.5, 1248.6, 1245.4, 1243.9, 1243.1, 1241, 1239.8, 1239, 1237.7, 1237.3, 1236.9, 1236.6, 1236.4], t * 25);
      behind(c, env, p, () => { M.glow(c, curve(M.GLOW, t * 25)); M.guides(c, { L: l, R: r, T: 202.5, B: 420 }); text(c, p.line1, l + 23, 367.5, a); },
        () => { if (t > .06) shade(c, () => text(c, p.line2, r - 11, 594, Object.assign({ align: 'right' }, b))); }, 850, 1.02, 0);
    }
  });

  M.define({
    id: 'glow-wash', name: 'Blue wash', group: 'Frames and labels', at: 'every headline', overlay: true, dur: 2.4, poster: .7,
    props: { strength: 1, color: '#2c66f2', look: 1 },
    note: 'The colour that rises from the floor behind a speaker on every headline. Half strength by frame four.',
    details: ['Starts at 385 px down', '61% at the bottom edge', 'Always behind the speaker'],
    draw(c, t, p, env) { behind(c, env, p, () => M.glow(c, p.strength * curve(M.GLOW, t * 25) * (1 - inv(t, env.dur - .3, env.dur - .1)), p.color), null, 640, 1, 2); }
  });

  /* ================= line chart ================= */
  const HEAD = [597, 628, 659.5, 688, 714, 737, 759, 779, 797, 814, 830, 844.5, 858, 869, 880, 890, 899, 907, 915, 922, 928.5, 935, 941, 946.5, 951.5, 956.5, 960.5, 965.5, 969.5, 972.5, 976.5, 979.5, 982.5, 985.5, 988, 990, 992.5, 994.5, 996, 998, 999.5, 1001, 1002, 1003, 1004, 1004.5, 1005.5, 1005.8, 1006].map(v => (v - 590) * 1006 / 416); // line head, frame by frame
  M.define({
    id: 'uplift-chart', name: 'Line chart behind the speaker', group: 'Data', at: '1:18', overlay: true, dur: 3.2, poster: .7,
    props: { points: '269, 279, 215, 221, 181, 206, 143', reach: .72, text: 'We are looking for *uplift*', look: 1 },
    note: 'A selection frame drags open to reveal a ghosted chart. The blue line then draws itself through it, racing first and easing to a crawl.',
    details: ['Ghost shows the future', 'Square, glowing head', 'Grid columns land on each point', 'Line never quite stops'],
    draw(c, t, p, env) {
      const ys = String(p.points).split(',').map(Number).filter(n => !isNaN(n)), base = [590, 643, 822, 904, 1006, 1118, 1227];
      const xs = ys.length === 7 ? base : ys.map((_, i) => 590 + 637 * i / Math.max(1, ys.length - 1));
      behind(c, env, p, () => {
        M.glow(c, curve(M.GLOW, t * 25 - 1));
        const k = t * 25, R = curve([642.4, 806.6, 882.5, 938.1, 982.5, 1019.7, 1051.6, 1079.1, 1103.6, 1124.5, 1143.6, 1160.1, 1174.7, 1186.6, 1197.3, 1207.2, 1214.5, 1220, 1224, 1226.5, 1227.4], k), Tp = curve([343.5, 261.7, 225.1, 197.3, 176.5, 159.1, 144.8, 133.1, 122.2, 114, 106.1, 99.9, 95.1, 90.3, 86.5, 83.1, 81.1, 78.7, 78, 76.8, 76.7], k);
        const L = curve([593, 593.5, 595.2, 596.3, 598.3, 600.9, 604, 607, 610.7, 614.5, 618.2, 622, 625.3, 628.8, 632.4, 635.2, 637.8, 640.3, 641.6, 642.5, 642.6], k);
        c.save(); c.beginPath(); c.rect(0, 0, R, 720); c.clip();
        c.beginPath(); xs.forEach((x, i) => i ? c.lineTo(x, ys[i]) : c.moveTo(x, ys[i])); c.lineTo(xs.at(-1), 387); c.lineTo(xs[0], 387); c.closePath();
        c.fillStyle = lin(c, 0, 140, 0, 387, [[0, 'rgba(60,40,34,.42)'], [1, 'rgba(60,40,34,.16)']]); c.fill(); c.restore();
        c.save(); c.strokeStyle = 'rgba(255,255,255,.17)'; c.lineWidth = 1; xs.slice(2, -1).forEach(x => { if (x < R) { c.beginPath(); c.moveTo(x + .5, 0); c.lineTo(x + .5, 720); c.stroke(); } }); c.restore();
        M.guides(c, { L, R, T: Tp, B: 387 }, { alpha: .42, noDots: true }); M.dots(c, [L, R], [Tp, 387]);
        const f = curve(HEAD, (t - .28) * 25) / 1006 * p.reach * .907;
        if (t > .27) {
          const hx = lerp(xs[0], xs.at(-1), f), P = []; let hy = ys[0];
          for (let i = 0; i < xs.length; i++) { if (xs[i] <= hx) P.push([xs[i], ys[i]]); else { hy = lerp(ys[i - 1], ys[i], (hx - xs[i - 1]) / (xs[i] - xs[i - 1])); break; } hy = ys[i]; }
          P.push([hx, hy]);
          c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.lineTo(hx, 340); c.lineTo(xs[0], 340); c.closePath();
          c.fillStyle = lin(c, 0, Math.min(...P.map(q => q[1])), 0, 338, [[0, 'rgba(90,175,255,.55)'], [1, 'rgba(90,175,255,0)']]); c.fill();
          c.save(); c.shadowColor = T.accent; c.shadowBlur = 10; c.strokeStyle = T.accent; c.lineWidth = 4; c.lineJoin = 'round';
          c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); c.shadowBlur = 16; c.fillStyle = T.accent; c.fillRect(hx - 9.5, hy - 9.5, 19, 19); c.restore();
        }
      }, () => { if (p.text) M.caption(c, p.text, t - .05, { mode: 'rise', stagger: .105, y: 588 }); }, 370, 1.12, 2);
    }
  });
})(window.Motion);

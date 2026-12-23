/* Motion kit: font pairs and graphical elements for the customer story style.
 *
 * Both are chosen per edit:  Motion.story({ font: 'editorial', mark: 'circle', ... })
 * and can be changed for one shot:  ['words', 0, 3, { layout: 'split', ..., mark: ['underline', 'sparkle'] }]
 *
 * A pair has a big font for the key phrase, a small font for the words that lead into it, and one for captions.
 * To add one: put the woff2 in fonts/pairs, a line in fonts/pairs/pairs.css, and an entry below.
 */
(function (M) {
  'use strict';
  const { clamp, lerp, inv, text, tw } = M, SKY = '#5cd0fa', BLUE = '#2c66f2', VIOLET = '#6a4cf2';
  const ease = q => 1 - Math.pow(1 - clamp(q), 3), rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

  /* ================= font pairs ================= */
  // scale: size against DM Sans. text: how capitals are treated (upper, lower, or sentence: a capital only where the sentence starts).
  M.PAIRS = {
    milo: { name: 'Milo clean', big: 'DM Sans', small: 'DM Sans', feel: 'Clean and calm. The style as it is now.', goes: ['frame', 'underline', 'pixels'] },
    editorial: { name: 'Editorial', big: 'Instrument Serif', small: 'Instrument Sans', feel: 'Warm and thoughtful, like a magazine interview.', goes: ['scribble', 'quotes', 'highlight'],
      key: { font: 'Instrument Serif', style: 'italic', weight: 400, ls: -.03, scale: 1.24, text: 'lower' }, lead: { font: 'Instrument Sans', weight: 500, ls: -.035, scale: .84 } },
    couture: { name: 'Couture', big: 'Bodoni Moda', small: 'Jost', feel: 'Sharp, expensive, high contrast.', goes: ['corners', 'frame', 'outline'],
      key: { font: 'Bodoni Moda', weight: 600, ls: -.035, scale: .96, text: 'upper' }, lead: { font: 'Jost', weight: 400, ls: .12, scale: .56, text: 'upper' }, cap: { font: 'Jost', weight: 400, ls: .02, scale: .98 } },
    poster: { name: 'Poster', big: 'Anton', small: 'Newsreader italic', feel: 'Loud headline, quiet lead-in.', goes: ['block', 'ticker', 'underline'],
      key: { font: 'Anton', weight: 400, ls: -.012, scale: 1.16, text: 'upper' }, lead: { font: 'Newsreader', style: 'italic', weight: 500, ls: -.035, scale: .92 } },
    technical: { name: 'Technical', big: 'Space Grotesk', small: 'IBM Plex Mono', feel: 'Precise, like a product demo.', goes: ['corners', 'braces', 'frame'],
      key: { font: 'Space Grotesk', weight: 700, ls: -.055, scale: .96, text: 'sentence' }, lead: { font: 'IBM Plex Mono', weight: 500, ls: -.055, scale: .62 }, cap: { font: 'IBM Plex Mono', weight: 500, ls: -.03, scale: .8 } },
    pixel: { name: 'Pixel', big: 'Jersey 10', small: 'DM Mono', feel: 'Playful and digital. Matches the Milo pixels.', goes: ['pixels', 'sparkle', 'block'],
      key: { font: 'Jersey 10', weight: 400, ls: -.01, scale: 1.34, text: 'upper' }, lead: { font: 'Motion Mono', weight: 500, ls: -.06, scale: .64 }, cap: { font: 'Motion Mono', weight: 500, ls: -.03, scale: .8 } },
    notebook: { name: 'Notebook', big: 'Archivo Black', small: 'Caveat', feel: 'Friendly notes scribbled over solid type.', goes: ['arrow', 'circle', 'scribble'],
      key: { font: 'Archivo Black', weight: 400, ls: -.05, scale: .86, text: 'sentence' }, lead: { font: 'Caveat', weight: 700, ls: -.01, scale: 1.16 }, cap: { font: 'Caveat', weight: 700, ls: 0, scale: 1.2 } },
    wide: { name: 'Wide', big: 'Unbounded', small: 'Outfit', feel: 'Confident and modern. Best with one or two words.', goes: ['outline', 'block', 'rays'],
      key: { font: 'Unbounded', weight: 700, ls: -.055, scale: .74, text: 'sentence' }, lead: { font: 'Outfit', weight: 400, ls: -.03, scale: .84 } },
    seventies: { name: 'Seventies', big: 'Shrikhand', small: 'Josefin Sans', feel: 'Rounded, retro and full of character.', goes: ['rays', 'ticker', 'outline'],
      key: { font: 'Shrikhand', weight: 400, ls: -.02, scale: .94, text: 'sentence' }, lead: { font: 'Josefin Sans', weight: 600, ls: -.03, scale: .84 } },
    script: { name: 'Script', big: 'Pinyon Script', small: 'Cormorant Garamond italic', feel: 'Romantic and personal. For soft, heartfelt lines.', goes: ['sparkle', 'scribble'],
      key: { font: 'Pinyon Script', weight: 400, ls: -.01, scale: 1.26, text: 'sentence' }, lead: { font: 'Cormorant Garamond', style: 'italic', weight: 600, ls: -.02, scale: 1 }, cap: { font: 'Cormorant Garamond', style: 'italic', weight: 600, ls: 0, scale: 1.12 } },
    soft: { name: 'Soft', big: 'Baloo 2', small: 'Quicksand', feel: 'Round, kind and cheerful.', goes: ['highlight', 'rays', 'circle'],
      key: { font: 'Baloo 2', weight: 800, ls: -.045, scale: 1.06, text: 'sentence' }, lead: { font: 'Quicksand', weight: 700, ls: -.04, scale: .84 } },
    gothic: { name: 'Gothic', big: 'Pirata One', small: 'Archivo Narrow', feel: 'Dramatic and unexpected. Good for beer, music and events.', goes: ['corners', 'quotes', 'strike'],
      key: { font: 'Pirata One', weight: 400, ls: -.01, scale: 1.3, text: 'sentence' }, lead: { font: 'Archivo Narrow', weight: 600, ls: -.02, scale: .82 } }
  };
  Object.values(M.PAIRS).forEach(p => ['key', 'lead', 'cap'].forEach(k => { if (p[k]) p[k].font = `"${p[k].font}", ${/Mono/.test(p[k].font) ? 'monospace' : 'sans-serif'}`; }));
  M.pair = k => { if (!k) return M.PAIRS.milo; if (typeof k === 'object') return k; if (!M.PAIRS[k]) throw new Error('No font pair called "' + k + '". Pairs: ' + Object.keys(M.PAIRS).join(', ')); return M.PAIRS[k]; };

  /** Words typed in capitals become ordinary words, for fonts that look poor in capitals. Names keep theirs. */
  M.NAMES = ['Milo', 'Excel', 'CRM', 'AI', 'EDI', 'B2B', 'UK', 'US'];
  M.recase = (s, how, first, names = []) => {
    if (how === 'upper') return s.toUpperCase(); if (!how) return s; const bare = s.replace(/[^\p{L}\p{N}]/gu, '');
    const known = [...names, ...M.NAMES].find(n => n.toUpperCase() === bare.toUpperCase()); if (known) return s.replace(bare, known); if (s !== s.toUpperCase()) return s;
    const low = s.toLowerCase().replace(/^i(?=$|['’.,!?])/, 'I'); return how === 'sentence' && first ? low.replace(/\p{L}/u, c => c.toUpperCase()) : low;
  };

  const ready = M.ready; let once;
  M.ready = () => once || (once = Promise.all([ready(), ...(typeof document !== 'undefined' && document.fonts ? Object.values(M.PAIRS).flatMap(p => [p.key, p.lead, p.cap]).filter(Boolean).map(o => document.fonts.load(`${o.style || ''} ${o.weight} 20px ${o.font}`, 'Aa{}’')) : [])]));

  /* ================= graphical elements ================= */
  /** A stroke that swells and thins like a pen, drawn up to q. */
  const pen = (c, P, q, w, col) => {
    const n = Math.round((P.length - 1) * clamp(q)); if (n < 1) return; c.save(); c.strokeStyle = col; c.lineCap = c.lineJoin = 'round';
    for (let i = 0; i < n; i++) { const u = i / (P.length - 1); c.lineWidth = w * (.72 + .28 * Math.sin(u * 5.2 + .8)) * (1 - .45 * Math.pow(u, 6)); c.beginPath(); c.moveTo(...P[i]); c.lineTo(...P[i + 1]); c.stroke(); } c.restore();
  };
  const path = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const star = (c, x, y, r, col, turn = 0) => { if (r <= 0) return; c.save(); c.translate(x, y); c.rotate(turn); c.fillStyle = col; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; i ? 0 : c.moveTo(r, 0); c.quadraticCurveTo(Math.cos(a + .785) * r * .16, Math.sin(a + .785) * r * .16, Math.cos(a + 1.5708) * r, Math.sin(a + 1.5708) * r); } c.fill(); c.restore(); };

  /** draw(c, d, b): d = seconds since the key phrase landed. b = { x, r, top, bot, base, w, h, u, word, st, words, lead, t }:
   *  the ink of the key phrase, u = size unit (1 at a 200 px line). under = drawn below the letters. */
  M.ELEMENTS = {
    frame: { name: 'Ruled frame', use: 'Thin lines that open to hold each word.', early: true },
    underline: { name: 'Underline sweep', use: 'One strong line. The safest choice.', draw(c, d, b) {
      const y = b.base + 17 * b.u + Math.max(0, b.drop - 14 * b.u) * .6, h = 13 * b.u; c.fillStyle = SKY; c.fillRect(b.x, y, b.w * ease(d / .4), h); c.fillStyle = BLUE; c.fillRect(b.x, y + h, b.w * .62 * ease((d - .12) / .4), h * .55); } },
    scribble: { name: 'Hand-drawn underline', use: 'A quick double stroke, as if with a pen.', draw(c, d, b) {
      const y = b.base + 26 * b.u + b.drop * .45; pen(c, path(60, q => [lerp(b.x - 8 * b.u, b.r + 10 * b.u, q), y + Math.sin(q * 3.1) * -11 * b.u + Math.sin(q * 11) * 2 * b.u]), d / .32, 11 * b.u, SKY);
      pen(c, path(50, q => [lerp(b.r - b.w * .03, b.x + b.w * .22, q), y + 21 * b.u + Math.sin(q * 2.8) * -7 * b.u]), (d - .26) / .26, 8 * b.u, SKY); } },
    circle: { name: 'Hand-drawn circle', use: 'Rings the key words.', draw(c, d, b) {
      const X = (b.x + b.r) / 2, Y = (b.top + b.bot) / 2, rx = b.w / 2 + 44 * b.u, ry = b.h / 2 + 36 * b.u; pen(c, path(120, q => { const a = -2.35 + q * 6.95, z = 1 + .055 * Math.sin(q * 5) + .06 * (q - .5); return [X + Math.cos(a) * rx * (1 + (z - 1) * .35), Y + Math.sin(a) * ry * z]; }), ease(d / .7), 13 * b.u, SKY); } },
    highlight: { name: 'Marker highlight', use: 'A broad pen stroke behind the letters.', under: true, draw(c, d, b) {
      const y = b.base - b.cap * .5, h = b.cap * .62, e = 16 * b.u, R = lerp(b.x - 18 * b.u, b.r + 20 * b.u, ease(d / .42)), L = b.x - 18 * b.u; if (d <= 0) return; c.save(); c.fillStyle = '#3d86ff'; c.beginPath(); c.moveTo(L + e * .5, y); path(16, q => c.lineTo(lerp(L + e * .5, R + e * .4, q), y + (rnd(Math.round(q * 16)) - .5) * 5 * b.u - 5 * b.u * q)); c.lineTo(R - e * .3, y + h); path(16, q => c.lineTo(lerp(R - e * .3, L, q), y + h + (rnd(40 + Math.round(q * 16)) - .5) * 5 * b.u)); c.fill(); c.restore(); } },
    block: { name: 'Solid labels', use: 'Every key word sits on its own block of colour.', under: true, early: true, draw(c, d, b) {
      b.words.forEach((w, i) => { const e = ease((b.now - w.t + .02) / .22); if (e <= 0) return; const px = 13 * b.u, y0 = b.base - b.cap - 20 * b.u, y1 = b.base + Math.max(20 * b.u, b.drop + 8 * b.u); c.fillStyle = i % 2 ? VIOLET : BLUE; c.fillRect(w.x - px, y1 - (y1 - y0) * e, w.w + 2 * px, (y1 - y0) * e); }); } },
    corners: { name: 'Corner brackets', use: 'Like a camera finding focus.', draw(c, d, b) {
      const e = ease(d / .34), g = lerp(70, 26, e) * b.u, l = 40 * b.u; c.save(); c.globalAlpha *= clamp(d * 8); c.strokeStyle = '#fff'; c.lineWidth = 5.5 * b.u; [[b.x - g, b.top - g, 1, 1], [b.r + g, b.top - g, -1, 1], [b.x - g, b.bot + g, 1, -1], [b.r + g, b.bot + g, -1, -1]].forEach(([x, y, p, q]) => { c.beginPath(); c.moveTo(x + l * p, y); c.lineTo(x, y); c.lineTo(x, y + l * q); c.stroke(); }); c.fillStyle = SKY; c.fillRect(b.r + g - 5 * b.u, b.bot + g - 5 * b.u, 10 * b.u, 10 * b.u); c.restore(); } },
    braces: { name: 'Big curly braces', use: 'They open round the key phrase.', draw(c, d, b) {
      const e = ease(d / .36), h = b.h + 52 * b.u, w = 36 * b.u, y = (b.top + b.bot) / 2; c.save(); c.globalAlpha *= clamp(d * 9); c.strokeStyle = SKY; c.lineWidth = 9 * b.u; c.lineCap = 'round'; c.lineJoin = 'round'; [[b.x - 20 * b.u + b.w * .3 * (1 - e), -1], [b.r + 20 * b.u - b.w * .3 * (1 - e), 1]].forEach(([x, s]) => { const m = x + s * w * .5, z = h / 2, r = Math.min(20 * b.u, z * .3); c.beginPath(); c.moveTo(x, y - z); c.quadraticCurveTo(m, y - z, m, y - z + r); c.lineTo(m, y - r); c.quadraticCurveTo(m, y, m + s * w * .5, y); c.quadraticCurveTo(m, y, m, y + r); c.lineTo(m, y + z - r); c.quadraticCurveTo(m, y + z, x, y + z); c.stroke(); }); c.restore(); } },
    arrow: { name: 'Hand-drawn arrow', use: 'Curls in to point at the phrase. Needs space above it.', draw(c, d, b) {
      const k = Math.max(.62, b.u), x1 = b.x + Math.min(b.w * .3, 170 * k), y1 = b.top - 20 * k, P = path(46, q => { const a = 1 - q; return [a * a * (x1 - 128 * k) + 2 * a * q * (x1 - 18 * k) + q * q * x1, a * a * (y1 - 92 * k) + 2 * a * q * (y1 - 148 * k) + q * q * y1]; }); pen(c, P, d / .36, 8.5 * k, SKY); const t = d - .34; pen(c, path(8, q => [lerp(x1, x1 - 34 * k, q), lerp(y1, y1 - 22 * k, q)]), t / .1, 8.5 * k, SKY); pen(c, path(8, q => [lerp(x1, x1 + 22 * k, q), lerp(y1, y1 - 34 * k, q)]), (t - .06) / .1, 8.5 * k, SKY); } },
    rays: { name: 'Emphasis lines', use: 'Three short strokes that pop off the last word.', draw(c, d, b) {
      const x = b.r + 8 * b.u, y = b.base - b.cap - 4 * b.u; [[-1.42, 0], [-.8, .05], [-.18, .1]].forEach(([a, w]) => { const e = ease((d - w) / .2), r0 = 22 * b.u, r1 = lerp(24, 96, e) * b.u; if (e > 0) pen(c, path(10, q => [x + Math.cos(a) * lerp(r0, r1, q), y + Math.sin(a) * lerp(r0, r1, q)]), 1, 14 * b.u, SKY); }); } },
    sparkle: { name: 'Sparkles', use: 'The stars from the Milo icon, around the phrase.', draw(c, d, b) {
      [[b.r + 34 * b.u, b.top - 12 * b.u, 34, SKY, .02], [b.r + 82 * b.u, b.top + 44 * b.u, 17, '#fff', .14], [b.x - 6 * b.u, b.top - 32 * b.u, 20, '#fff', .2]].forEach(([x, y, r, col, w], i) => { const e = d - w; if (e > 0) star(c, x, y, r * b.u * (ease(e / .26) + .22 * Math.sin(clamp(e / .4) * Math.PI)) * (1 + .1 * Math.sin(e * 5 + i)), col, .5 * (1 - ease(e / .4))); }); } },
    outline: { name: 'Offset outline', use: 'A hollow copy slips out from behind the letters.', under: true, draw(c, d, b) {
      const e = ease(d / .3), o = 11 * b.u * e; if (e > 0) b.words.forEach(w => text(c, w.s, w.x + o, b.base + o, Object.assign({}, b.st, { color: null, stroke: SKY, strokeWidth: 3.4 * Math.max(.6, b.u) }))); } },
    pixels: { name: 'Pixel trail', use: 'Milo pixels scatter off the end of the phrase.', draw(c, d, b) {
      const z = 17 * b.u; for (let i = 0; i < 26; i++) { const col = Math.floor(rnd(i) * rnd(i + 90) * 11), row = Math.floor(rnd(i + 30) * 8), e = clamp((d - col * .035 - rnd(i + 60) * .1) / .1); if (!e || Math.sin(b.now * 5 + i * 1.7) < -.86) continue; c.fillStyle = [BLUE, SKY, VIOLET, '#8fd8ff', '#fff'][i % 5]; c.globalAlpha = 1; const x = Math.min(b.r + 14 * b.u + col * z, 1280), y = b.base - b.cap + row * z * (b.cap / (8 * z)); c.fillRect(x, y, z * e - 1, z * e - 1); } } },
    quotes: { name: 'Big quotation marks', use: 'For a line worth quoting word for word.', draw(c, d, b) {
      const o = { font: M.PAIRS.editorial.key.font, style: 'italic', weight: 400, size: 230 * b.u, color: SKY }, e = ease(d / .3); c.save(); c.globalAlpha *= clamp(d * 8); text(c, '“', b.x - 16 * b.u, b.top + 78 * b.u + 26 * b.u * (1 - e), o); text(c, '”', b.r - 34 * b.u, b.top + 78 * b.u + 26 * b.u * (1 - e), o); c.restore(); } },
    strike: { name: 'Strike-through', use: 'For the old way of doing things.', draw(c, d, b) {
      const y = b.base - b.cap * .43; pen(c, path(50, q => [lerp(b.x - 22 * b.u, b.r + 24 * b.u, q), y + 9 * b.u - 18 * b.u * q + Math.sin(q * 7) * 2.5 * b.u]), d / .26, 17 * b.u, SKY); } },
    ticker: { name: 'Ticker strip', use: 'A moving band of the phrase along the bottom edge.', draw(c, d, b) {
      const e = ease(d / .3), s = b.text.replace(/[.,]+$/, ''), o = Object.assign({}, b.st, { size: 25 * Math.min(1.25, b.scale), ls: Math.max(-.01, b.st.ls), color: '#06142e' }), w = tw(c, s, o) + 54; c.fillStyle = SKY; c.fillRect(0, 720 - 42 * e, 1280, 42); for (let x = -((b.now * 70) % w); x < 1280; x += w) { text(c, s, x, 720 - 42 * e + 30, o); star(c, x + w - 27, 720 - 42 * e + 21, 10, BLUE); } } }
  };
  M.marks = m => { const L = m == null ? ['frame'] : m === 'none' ? [] : [].concat(m); L.forEach(k => { if (!M.ELEMENTS[k]) throw new Error('No element called "' + k + '". Elements: ' + Object.keys(M.ELEMENTS).join(', ')); }); return L; };

  /** Elements that reach past the letters need the line moved in from the edge. */
  M.markRoom = marks => marks.some(k => /circle|braces|corners|quotes/.test(k)) ? 36 : marks.some(k => /block|highlight|strike/.test(k)) ? 16 : 0;

  /** Extra space above and below the big line when lines are stacked. */
  M.markPad = marks => { const P = { underline: [0, 26], scribble: [0, 38], circle: [34, 30], highlight: [0, 8], block: [26, 22], corners: [30, 26], braces: [16, 16], arrow: [134, 0], rays: [16, 0], sparkle: [14, 0], outline: [0, 12], quotes: [122, 0], ticker: [0, 48] }; return marks.reduce((a, k) => P[k] ? [Math.max(a[0], P[k][0]), Math.max(a[1], P[k][1])] : a, [0, 0]); };

  /** Draw the chosen elements round the key phrase. l = that line, laid out. */
  M.drawMarks = (c, t, marks, l, under, scale = 1) => marks.forEach(k => {
    const E = M.ELEMENTS[k]; if (!E.draw || !!E.under !== under || !l) return; const a = l.words[0], z = l.words.at(-1), T = Math.max(...l.words.map(w => w.t)), d = t - T - .1; if (d <= 0 && !E.early) return;
    const s = l.words.map(w => w.s).join(' '); tw(c, s, l.st); const m = c.measureText(s), H = (tw(c, 'H', l.st), c.measureText('H')), cap = H.actualBoundingBoxAscent, up = m.actualBoundingBoxAscent, drop = Math.max(0, m.actualBoundingBoxDescent), x = a.x - m.actualBoundingBoxLeft, r = Math.max(z.x + z.w, a.x + m.actualBoundingBoxRight);
    c.save(); M.ELEMENTS[k].draw(c, d, { x, r, w: r - x, base: l.y, top: l.y - up, bot: l.y + drop, h: up + drop, cap, drop, u: clamp(cap / 140, .3, 1.15), scale, words: l.words, st: l.st, text: s, now: t }); c.restore();
  });

  /* ================= gallery clips ================= */
  Object.entries(M.PAIRS).forEach(([k, p]) => M.storyClip('font-' + k, p.name + ' fonts', 'Font pairs', { font: k, mark: k === 'milo' ? 'frame' : p.goes[0] }, `${p.big} with ${p.small}. ${p.feel}`, ['Say "' + p.name + ' fonts"', 'Goes well with: ' + p.goes.map(g => M.ELEMENTS[g].name.toLowerCase()).join(', ')]));
  Object.entries(M.ELEMENTS).forEach(([k, e]) => M.storyClip('element-' + k, e.name, 'Graphical elements', { font: 'milo', mark: k }, e.use, ['Works with every font pair', 'Set it for the whole edit or one line']));
})(window.Motion);

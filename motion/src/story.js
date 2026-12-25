/* Motion kit: the customer story style.
 *
 * A whole edit for a talking-head testimonial: words that sit around the person, plain small captions between
 * them, and graphics that explain what is being said. Every part takes its own words, names, pictures and cues.
 *
 *   Motion.story({ font, mark, images, mattes, clean, captions, shots })  returns the edit for motion/edit.mjs
 *   font: a pair from src/pairs.js. mark: an element from src/pairs.js, a list of them, or 'none'.
 *   shots: [['words', 0, 2.98, {...}], ['ask', 5, 8.5, {...}], ...]   [part, start, end, settings], in seconds
 *   sound: leave it out and the sound of the cut is not touched. { effects: true } adds the sounds that belong to the clips,
 *     { extra: [['tick', 4.2]] } adds your own, { music: { bed: 'groove' } } adds a music bed, { gain: -3 } turns it all down.
 *
 * Inside a part, d is seconds since the part began. Cues are given the same way.
 */
(function (M) {
  'use strict';
  const { clamp, lerp, inv, settle, text, tw, lin, rnd, rgba } = M, K = M.milo, SKY = '#5cd0fa';
  const grow = (d, s = .5) => 1 - Math.pow(1 - clamp(d / s), 3), ease = q => q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
  const at = (c, x, y, fn) => { c.save(); c.translate(x, y); fn(); c.restore(); };
  /** Fade and slide something in at `a`, out at `b`. */
  const show = (c, t, a, b, fn, dy = 24, dx = 0) => { if (t < a || t >= b) return; const i = settle(t - a), o = inv(t, b - .22, b); c.save(); c.globalAlpha *= clamp((t - a) * 9) * (1 - o); c.translate(dx * i - 24 * o * o, dy * i); fn(t - a); c.restore(); };
  const clip = M.clipIn = (c, id, t, props, env) => { const d = M.byId[id]; c.save(); d.draw(c, t, Object.assign({}, d.props, props), env); c.restore(); };
  const card = (c, x, y, w, h, o = {}) => { c.save(); c.shadowColor = 'rgba(4,12,34,.38)'; c.shadowBlur = 54; c.shadowOffsetY = 20; c.fillStyle = o.fill || '#fff'; c.fillRect(x, y, w, h); c.restore(); if (!o.fill) { c.strokeStyle = K.line; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, h - 1); } };
  const tick = (c, x, y, q, col = '#fff', s = 1) => { if (q <= 0) return; c.save(); c.strokeStyle = col; c.lineWidth = 3 * s; c.lineCap = c.lineJoin = 'round'; c.setLineDash([22 * s * q, 60]); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5 * s, y + 5.5 * s); c.lineTo(x + 14 * s, y - 5.5 * s); c.stroke(); c.restore(); };
  const curve = (a, b, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const q = i / n, e = q * q * (3 - 2 * q); return [lerp(a[0], b[0], q), lerp(a[1], b[1], e)]; });
  const wire = (c, P, q, col, w = 1.6, dash) => { if (q <= 0) return; const n = Math.max(1, Math.round((P.length - 1) * q)); c.beginPath(); P.slice(0, n + 1).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
  /** Smooth line through points, drawn up to q. */
  const plot = (c, P, q, col, w = 3) => { const S = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < 14; j++) { const u = j / 14, f = k => .5 * (2 * b[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * u * u * u); S.push([f(0), f(1)]); } } S.push(P.at(-1)); c.lineJoin = c.lineCap = 'round'; wire(c, S, q, col, w); const h = S[Math.min(S.length - 1, Math.max(0, Math.round((S.length - 1) * q)))]; if (q > 0) { c.fillStyle = '#fff'; c.fillRect(h[0] - 6, h[1] - 6, 12, 12); c.fillStyle = col; c.fillRect(h[0] - 4, h[1] - 4, 8, 8); } return h; };
  const ICON = {
    store: (c, s) => { c.strokeRect(-.36 * s, -.06 * s, .72 * s, .42 * s); c.beginPath(); c.moveTo(-.42 * s, -.06 * s); c.lineTo(-.32 * s, -.36 * s); c.lineTo(.32 * s, -.36 * s); c.lineTo(.42 * s, -.06 * s); c.closePath(); c.moveTo(-.1 * s, .36 * s); c.lineTo(-.1 * s, .12 * s); c.lineTo(.1 * s, .12 * s); c.lineTo(.1 * s, .36 * s); c.stroke(); },
    mail: (c, s) => { c.strokeRect(-.4 * s, -.28 * s, .8 * s, .56 * s); c.beginPath(); c.moveTo(-.4 * s, -.26 * s); c.lineTo(0, .06 * s); c.lineTo(.4 * s, -.26 * s); c.stroke(); },
    day: (c, s) => { c.strokeRect(-.34 * s, -.28 * s, .68 * s, .62 * s); c.beginPath(); c.moveTo(-.34 * s, -.08 * s); c.lineTo(.34 * s, -.08 * s); c.moveTo(-.16 * s, -.4 * s); c.lineTo(-.16 * s, -.2 * s); c.moveTo(.16 * s, -.4 * s); c.lineTo(.16 * s, -.2 * s); c.stroke(); c.fillRect(.02 * s, .06 * s, .16 * s, .16 * s); },
    price: (c, s) => { c.beginPath(); c.moveTo(-.36 * s, -.06 * s); c.lineTo(-.06 * s, -.36 * s); c.lineTo(.36 * s, -.36 * s); c.lineTo(.36 * s, .06 * s); c.lineTo(.06 * s, .36 * s); c.closePath(); c.stroke(); c.fillRect(.13 * s, -.22 * s, .1 * s, .1 * s); },
    box: (c, s) => { c.beginPath(); c.moveTo(0, -.4 * s); c.lineTo(.36 * s, -.2 * s); c.lineTo(.36 * s, .2 * s); c.lineTo(0, .4 * s); c.lineTo(-.36 * s, .2 * s); c.lineTo(-.36 * s, -.2 * s); c.closePath(); c.moveTo(-.36 * s, -.2 * s); c.lineTo(0, 0); c.lineTo(.36 * s, -.2 * s); c.moveTo(0, 0); c.lineTo(0, .4 * s); c.stroke(); }
  };
  const icon = (c, k, x, y, s, col, bg) => { if (bg) { c.fillStyle = bg; c.fillRect(x - s * .8, y - s * .8, s * 1.6, s * 1.6); } c.save(); c.translate(x, y); c.strokeStyle = c.fillStyle = col; c.lineWidth = Math.max(1.8, s * .075); c.lineJoin = c.lineCap = 'round'; ICON[k](c, s); c.restore(); };

  const split = s => Array.isArray(s) ? s : String(s).split('|').map(v => v.trim()).filter(Boolean);
  const now = (d, p) => d + (p.at || 0); // keeps slow loops in step with the whole video

  /* ================= words around the person ================= */
  /** One line of big words. back = behind the person. w = widest it may be: it shrinks to fit.
   *  o.t = a time for each word, o.to = when this line leaves early, o.stack = sits under the line before it. */
  const line = (back, s, x, y, size, o = {}) => Object.assign({ back, x, y, size, w: 1184, words: s.split(' ').map(r => ({ s: r.replace(/_/g, ' ') })) }, o);
  /** Ready-made places. head = [left edge, right edge] of the person's head, so nothing is lost behind it. */
  const LAYOUTS = {
    split: (p, h) => [p.left && line(true, p.left, 46, 232, 124, { w: h[0] - 46 }), p.right && line(true, p.right, h[1], 232, 124, { w: 1238 - h[1] }), p.front && line(false, p.front, 46, 630, 200)],
    low: p => [p.small && line(false, p.small, 50, 458, 72), line(false, p.front, 46, 632, 200)],
    over: p => [line(false, p.top, 46, 300, 116), line(false, p.front, 46, 620, 214)],
    beside: (p, h) => stack(p.lines, 46, h[0] - 90, 62, 158), right: (p, h) => stack(p.lines, h[1], 1238 - h[1], 44, 124)
  };
  // *word* marks the big line; the rest are small
  const stack = (L, x, w, small, big) => split(L).map((s, i) => { const B = /^\*.*\*$/.test(s); return line(false, s.replace(/\*/g, ''), x + (B ? 0 : 4), 236, B ? big : small, { w, stack: i }); });
  const linesOf = (p, head) => p.layout ? LAYOUTS[p.layout](p, p.head || head).filter(Boolean) : [...(p.behind || []).map(l => line(true, ...l)), ...(p.front || []).map(l => line(false, ...l))];

  /** Which font each line uses, from the pair chosen for the edit. Big lines use the big font, the rest the small one. */
  const isKey = (l, L) => { const F = L.filter(m => !m.back); return F.length ? !l.back && l.size >= .75 * Math.max(...F.map(m => m.size)) : l.size === Math.max(...L.map(m => m.size)); };
  const dress = (L, pair, names) => { const P = M.pair(pair), keys = L.map(l => isKey(l, L)); L.forEach((l, n) => { l.key = keys[n]; const o = l.type = P.key ? l.key ? P.key : P.lead : null; if (o) { l.size *= o.scale; l.words.forEach((w, i) => { w.say = w.s; w.s = M.recase(w.s, o.text, !i && !n, names); }); } }); return L; };
  const typeOf = (l, size) => { const o = l.type; return o ? { size, weight: o.weight, ls: o.ls, font: o.font, style: o.style } : { size, weight: l.back ? 500 : 450, ls: -.045 }; };

  /** cut: the person cut out (a picture, or a function that draws them). Without it the words lie over the shot. */
  const words = (c, t, B, X) => {
    if (t < B.a || t >= B.b) return; const cut = X.cut, env = X.env || {}, big = B.lines.some(l => !l.back && l.size > 72 && l.y > 540), marks = M.marks(B.mark), key = B.lines.filter(l => l.key).at(-1), room = l => l === key ? M.markRoom(marks) : 0, q = M.curve(M.GLOW, (t - B.a) * 25 + 2) * (1 - inv(t, B.b - .12, B.b)), wash = c => { c.fillStyle = lin(c, 0, 330, 0, 720, [[0, 'rgba(20,52,190,0)'], [.34, `rgba(24,58,200,${.34 * q})`], [.72, `rgba(22,48,186,${.74 * q})`], [1, `rgba(16,34,150,${.86 * q})`]]); c.fillRect(0, 330, 1280, 390); };
    const back = env.back !== false, front = env.front !== false, both = back && front;
    if (back) { if (cut) { c.fillStyle = `rgba(6,16,52,${.34 * q})`; c.fillRect(0, 0, 1280, 720); c.fillStyle = lin(c, 0, 0, 560, 0, [[0, `rgba(6,16,52,${.5 * q})`], [.4, `rgba(6,16,52,${.42 * q})`], [1, 'rgba(6,16,52,0)']]); c.fillRect(0, 0, 560, 720); } else { c.fillStyle = `rgba(6,16,52,${.36 * q})`; c.fillRect(0, 0, 1280, 720); } }
    const box = [], fits = l => { const st = typeOf(l, l.size), W = tw(c, l.words.map(w => w.s).join(' '), st); const max = l.w - 2 * room(l); return W > max ? l.size * max / W : l.size; }; const ink = l => { const s = l.words.map(w => w.s).join(' '); tw(c, s, l.st); const m = c.measureText(s); return [m.actualBoundingBoxAscent, Math.max(0, m.actualBoundingBoxDescent)]; };
    // with another font or element: keep tails inside the picture and lift the line above clear of the key phrase
    if (key && !key.back && !B.placed && key.stack == null && (key.type || marks.some(k => k !== 'frame'))) { B.placed = true; const [above, below] = M.markPad(marks), i = B.lines.indexOf(key), u = B.lines[i - 1]; key.st = typeOf(key, fits(key)); const z = key.st.size / 200, [up, drop] = ink(key); key.y = Math.min(key.y, 712 - drop - below * z); if (u && !u.back) { u.st = typeOf(u, fits(u)); u.y = Math.min(u.y, key.y - up - above * z - ink(u)[1] - 14); } }
    B.lines.forEach(l => { const st = typeOf(l, Math.min(...B.lines.filter(m => m === l || (m.back && l.back && m.y === l.y)).map(fits))); l.st = st; if (l.stack) { const u = B.lines[B.lines.indexOf(l) - 1], [above, below] = M.markPad(marks); l.y = u.y + (l.type ? ink(l)[0] + (u.key ? ink(u)[1] : 0) : st.size * .74) + 26 + (l === key ? above * st.size / 158 : 0) + (u === key ? below * u.st.size / 158 : 0); } let x = l.x + room(l); l.words.forEach((w, i) => { w.x = x; w.w = tw(c, w.s, st); x += tw(c, w.s + ' ', st); if (l.t) w.t = l.t[i]; box.push([w.t, w.x, w.x + w.w, l.y - st.size * .8, l.y + st.size * .24]); }); }); box.sort((p, q) => p[0] - q[0]);
    // the frame opens to hold each word as it lands
    let G = null; box.forEach(([T, x0, x1, y0, y1]) => { const k = grow(t - T + .04, .34), P = [x0 - 22, x1 + 22, y0, y1]; if (!G) { const m = (P[0] + P[1]) / 2; G = [lerp(m, P[0], .7 + .3 * k), lerp(m, P[1], .7 + .3 * k), P[2], P[3]]; } else G = [lerp(G[0], Math.min(G[0], P[0]), k), lerp(G[1], Math.max(G[1], P[1]), k), lerp(G[2], Math.min(G[2], P[2]), k), lerp(G[3], Math.max(G[3], P[3]), k)]; });
    const lines = () => marks.includes('frame') && M.guides(c, { L: G[0], R: G[1], T: G[2], B: G[3] }, { alpha: .72 * q, dot: 7 }), n = box.length, all = B.lines.flatMap(l => l.words);
    const put = back => { c.save(); c.shadowColor = 'rgba(4,12,40,.42)'; c.shadowBlur = 20; c.shadowOffsetY = 3; B.lines.filter(l => l.back === back).forEach(l => l.words.forEach(w => { const d = t - w.t; if (d < 0) return; const k = all.indexOf(w), end = l.to || B.b - .012 * (n - 1 - k), o = inv(t, end - .11, end); if (o >= 1) return; c.save(); c.globalAlpha *= 1 - o; text(c, w.s, w.x, l.y + Math.min(64, l.size * .42) * settle(d) + 22 * o * o, Object.assign({ color: d < .08 ? SKY : '#fff' }, l.st)); c.restore(); })); c.restore(); };
    if (back) { if (B.under) PARTS[B.under[0]].draw(c, t - B.under[1], Object.assign({ at: B.under[1], alpha: q }, B.under[2]), X); lines(); put(true); }
    if (cut && both) typeof cut === 'function' ? cut() : c.drawImage(cut, 0, 0, 1280, 720); if (front) { if (big) wash(c); const draw = under => { c.save(); c.globalAlpha *= 1 - inv(t, B.b - .14, B.b - .02); M.drawMarks(c, t, marks, key, under, key && key.type ? key.type.scale : 1); c.restore(); }; draw(true); put(false); draw(false); }
  };

  /* ================= plain small captions ================= */
  const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  /** Time each word of a line from the transcript, reading on from word k. */
  const timed = (L, W, k, end) => { L.forEach(w => { const n = norm((w.say || w.s).split(/[ _]/)[0]); w.t = null; if (!w.skip) for (let i = k; i < W.length && W[i].start < end; i++) if (norm(W[i].text) === n || (n === 'on' && norm(W[i].text) === 'ontrade')) { w.t = W[i].start; w.e = W[i].end; k = i + 1; break; } }); L.forEach((w, i) => { if (w.t == null) { const q = L.slice(i).find(z => z.t != null), p = i ? L[i - 1].t : 0; w.t = q ? Math.min(q.t, (p || q.t) + .14) : p + .14; w.e = w.t + .2; w.miss = 1; } }); return k; };
  const fade = (c, t, CAP, lite) => { const near = CAP.find(l => t >= l.a - .3 && t < l.b + .2); if (!near || lite) return; const prev = CAP.some(l => Math.abs(l.b - near.a) < .5), next = CAP.some(l => Math.abs(l.a - near.b) < .5), q = Math.min(prev ? 1 : inv(t, near.a - .3, near.a), next ? 1 : 1 - inv(t, near.b, near.b + .2)); c.fillStyle = lin(c, 0, 400, 0, 720, [[0, 'rgba(4,12,34,0)'], [.45, `rgba(4,12,34,${.46 * q})`], [1, `rgba(4,12,34,${.8 * q})`]]); c.fillRect(0, 400, 1280, 320); };
  const caption = (c, t, CAP, lite, pair) => {
    const l = CAP.find(l => t >= l.a && t < l.b); if (!l) return; const T = M.theme, keep = [T.text, T.accent]; T.text = lite ? K.ink : '#fff'; T.accent = lite ? K.blue : SKY; c.save(); if (!lite) { c.shadowColor = 'rgba(4,12,34,.55)'; c.shadowBlur = 14; c.shadowOffsetY = 2; }
    const P = M.pair(pair), o = P.cap || P.lead; M.caption(c, l.words.map(w => ({ s: w.s, brace: w.brace })), t - l.a, { size: 54 * (o ? P.cap ? o.scale : 1 : 1), type: o && { font: o.font, weight: o.weight, style: o.style, ls: P.cap ? o.ls : -.005 }, y: lite ? 648 : 620, mode: 'rise', times: l.words.map(w => w.t - l.a) }); c.restore(); T.text = keep[0]; T.accent = keep[1];
  };
  const tokens = l => l.trim().split(/\s+/).map(r => ({ s: r.replace(/[{}~]/g, '').replace(/_/g, ' '), brace: /\{/.test(r), skip: /~/.test(r) }));

  /* ================= graphics ================= */
  const askBar = (c, x, y, w, s, d, cps, sent, placeholder) => {
    card(c, x, y, w, 66); M.appIcon(c, x + 16, y + 15, 36, .16); const n = Math.floor(clamp(d * cps / Math.max(1, s.length)) * s.length), typed = s.slice(0, n), o = { size: 22, weight: 500, ls: -.01 }, z = text(c, typed || placeholder || '', x + 68, y + 41, Object.assign({ color: typed ? K.ink : '#9aa7b8' }, o)), W = typed ? tw(c, typed, o) : 0;
    if (n < s.length || (d * 1.8) % 1 < .55) { c.fillStyle = K.blue; c.fillRect(x + 70 + W, y + 21, 2.4, 25); } const p = sent > 0 && sent < .25 ? 1 - .14 * Math.sin(sent / .25 * Math.PI) : 1; at(c, x + w - 33, y + 33, () => { c.scale(p, p); c.fillStyle = n ? K.blue : '#c9d6ec'; c.fillRect(-19, -19, 38, 38); c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 8); c.lineTo(0, -8); c.moveTo(-6.5, -2); c.lineTo(0, -8.5); c.lineTo(6.5, -2); c.stroke(); });
  };
  /** A question is typed into Milo, sent, and Milo starts to answer. */
  const ask = (c, d, p) => { const { x = 44, y = 268, w = 500, text: s = 'How many orders are late?', type = .2, send = 1.75, speed = 26, hint = 'Ask Milo anything', to = 3.5 } = p, t = now(d, p), sent = d - send; show(c, d, 0, to, () => { if (sent < .12) askBar(c, x, y, w, s, d - type, speed, sent, hint); else { const k = settle(sent - .12), o = { size: 23, weight: 500, color: '#fff', ls: -.01 }, bw = tw(c, s, o) + 46; card(c, x + w - bw, y + 26 * k, bw, 62, { fill: K.blue }); text(c, s, x + w - bw + 23, y + 39 + 26 * k, o); const e = sent - .4; if (e > 0) { c.save(); c.globalAlpha *= clamp(e * 8); at(c, 0, 20 * settle(e), () => { card(c, x, y + 78, 190, 62); M.appIcon(c, x + 14, y + 91, 36, .16); for (let i = 0; i < 3; i++) { const q = Math.max(0, Math.sin(t * 9 - i * .9)); c.fillStyle = rgba(K.blue, .3 + .7 * q); c.fillRect(x + 72 + i * 22, y + 104 - 5 * q, 11, 11); } }); c.restore(); } } }); };

  /** Jobs typed in one after another, each ticked off, then all of them fold into the app icon.
   *  jobs: [words, typing starts, sent] */
  const taskEnd = p => p.jobs.at(-1)[2];
  const tasks = (c, t, p) => {
    const { x = 44, w = 500, y = 520, jobs } = p, last = taskEnd(p), end = p.fold ?? last + 1.45, stop = p.to ?? end + 1.6; if (t < 0 || t > stop) return; const q = ease(inv(t, end, end + .6)), cx = x + 60, cy = y - 60;
    jobs.forEach(([s, , z], i) => { const d = t - z; if (d <= 0) return; const later = jobs.filter((j, n) => n > i).reduce((a, j) => a + (t > j[2] ? 1 - settle(t - j[2]) : 0), 0), o = { size: 22, weight: 500, ls: -.01 }, bw = tw(c, s, o) + 76, yy = y - 74 - later * 68 + 40 * settle(d); c.save(); c.globalAlpha = clamp(d * 9) * (1 - clamp(q * 1.25 - .15)); c.translate((cx - x - 28) * q, (cy - yy - 28) * q); c.translate(x + 28, yy + 28); c.scale(1 - .75 * q, 1 - .75 * q); c.translate(-x - 28, -yy - 28); c.save(); c.shadowColor = 'rgba(4,12,34,.4)'; c.shadowBlur = 28; c.shadowOffsetY = 10; c.fillStyle = K.navy; c.fillRect(x, yy, bw, 56); c.restore(); c.fillStyle = K.blue; c.fillRect(x + 15, yy + 15, 26, 26); tick(c, x + 21, yy + 28, grow(d - .12, .25)); text(c, s, x + 56, yy + 36, Object.assign({ color: '#fff' }, o)); c.restore(); });
    const live = jobs.find(j => t < j[2] + .22), barOut = inv(t, last + .4, last + .65); if (barOut < 1) { c.save(); c.globalAlpha = 1 - barOut; show(c, t, 0, 99, () => { if (live) askBar(c, x, y, w, live[0], t - live[1], live[0].length / (live[2] - live[1] - .25), t - live[2], 'Ask Milo'); else askBar(c, x, y, w, '', 0, 1, 0, 'Ask Milo'); }); c.restore(); }
    if (t > end + .35) show(c, t, end + .35, stop, d => { const s = 1 + .12 * Math.sin(clamp(d / .5) * Math.PI); at(c, cx, cy, () => { c.scale(s, s); c.save(); c.shadowColor = 'rgba(4,12,34,.4)'; c.shadowBlur = 40; c.shadowOffsetY = 14; c.fillStyle = '#6a4cf2'; c.fillRect(-40, -40, 80, 80); c.restore(); M.appIcon(c, -56, -56, 112, .16); }); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, R = 62 + 80 * grow(d, .6), z = 11 * (1 - clamp(d / .6)); c.fillStyle = ['#8fe0ff', '#5ccfff', '#4a9bff', '#2c66f2'][i % 4]; c.fillRect(cx + R * Math.cos(a) - z / 2, cy + R * Math.sin(a) - z / 2, z, z); } }, 0);
  };

  /** A spreadsheet that fills with errors, breaks into pixels and becomes one tidy card. */
  const sheet = (c, t, p) => { const { file = 'Operations.xlsx', result = 'All together', sub = 'in Milo', formula = .55, mess = 3.85, fix: fixAt = 7.95, to = 9.97 } = p; show(c, t, 0, to, () => {
    const x = 44, y = 128, w = 500, h = 408, rows = 9, cols = 5, cw = 92, rh = 31, gx = x + 38, gy = y + 118, messy = clamp((t - mess) / 2.6), fix = t - fixAt, gone = clamp(fix / .75);
    if (gone < 1) { c.save(); c.globalAlpha *= 1 - inv(fix, .35, .75); card(c, x, y, w, h); c.fillStyle = '#eef3fb'; c.fillRect(x, y, w, 46); c.fillStyle = K.blue; c.fillRect(x + 16, y + 13, 20, 20); c.fillStyle = '#fff'; [0, 1].forEach(i => { c.fillRect(x + 20, y + 18 + i * 6, 12, 2); c.fillRect(x + 23 + i * 5, y + 17, 1.6, 12); }); text(c, file, x + 48, y + 30, { size: 18, weight: 600, color: K.ink });
      c.fillStyle = '#fff'; c.fillRect(x + 16, y + 54, w - 32, 30); c.strokeStyle = K.line; c.strokeRect(x + 16.5, y + 54.5, w - 33, 29); const f = '=IFERROR(VLOOKUP(B7,Stock!A:F,6,0)*(1-$K$2),IF(D7="","",Old!C4))'; text(c, 'fx', x + 25, y + 74, { size: 14, weight: 500, color: K.muted, style: 'italic' }); text(c, f.slice(0, Math.floor(clamp((t - formula) / 2.4) * f.length)), x + 48, y + 74, { size: 13, color: K.slate, font: M.theme.mono });
      for (let j = 0; j < cols; j++) text(c, 'ABCDE'[j], gx + j * cw + cw / 2, gy - 8, { size: 13, color: K.muted, align: 'center' });
      for (let i = 0; i < rows; i++) { text(c, String(i + 1), x + 24, gy + i * rh + 21, { size: 13, color: K.muted, align: 'center' }); for (let j = 0; j < cols; j++) { const X = gx + j * cw, Y = gy + i * rh, r = rnd(i * 7.7 + j * 3.1), bad = r < messy * .72, inn = clamp((t - .2 - (i + j) * .035) * 7); c.strokeStyle = '#e3e8f0'; c.lineWidth = 1; if (X + cw <= x + w) c.strokeRect(X + .5, Y + .5, cw, rh); if (inn <= 0) continue; c.save(); c.globalAlpha *= inn; const fl = bad && Math.abs(r - messy * .72) < .05; if (bad) { c.fillStyle = fl ? '#d9ceff' : '#f1edff'; c.fillRect(X + 1, Y + 1, cw - 1, rh - 1); text(c, ['#REF!', '#N/A', '???', '#VALUE!'][Math.floor(rnd(i + j * 9.1) * 4)], X + cw / 2, Y + 21, { size: 14, weight: 600, color: '#6a4cf2', align: 'center' }); } else { c.fillStyle = i === 0 ? '#9fb3d1' : '#d5deeb'; c.fillRect(X + 10, Y + 12, (cw - 26) * (.35 + .65 * rnd(i * 3 + j * 5)), 8); } c.restore(); } } c.restore(); }
    const cx = x + 74, cy = y + 188; if (fix > 0) for (let i = 0; i < 90; i++) { const d = fix - rnd(i) * .3, q = ease(clamp(d / .6)); if (d <= 0 || q >= 1) continue; const X = x + rnd(i * 2.3) * w, Y = y + rnd(i * 4.1) * h, z = lerp(20, 8, q); c.fillStyle = ['#4b30c8', '#2c66f2', '#5cb4ff', '#8fd8ff'][i % 4]; c.fillRect(lerp(X, cx, q) - z / 2, lerp(Y, cy, q) - z / 2, z, z); }
    const d = fix - .5; if (d > 0) { c.save(); c.globalAlpha *= clamp(d * 8); at(c, 0, 18 * settle(d), () => { card(c, x, y + 118, 470, 140); M.appIcon(c, x + 34, y + 148, 80, .16); text(c, result, x + 140, y + 184, { size: 34, weight: 600, ls: -.03, color: K.ink }); text(c, sub, x + 140, y + 220, { size: 26, weight: 500, ls: -.02, color: K.blue }); const g = grow(d - .15, .3); c.fillStyle = K.blue; c.fillRect(x + 408, y + 170, 36, 36); tick(c, x + 416, y + 188, g, '#fff', 1.4); }); c.restore(); }
  }); };

  /** A name on a source card: words, or { image, word, w, h, color } with a logo from the work folder. */
  const badge = (c, s, x, y, X) => {
    if (typeof s === 'string') { icon(c, 'store', x - 84, y, 26, K.blue, '#eef3fb'); text(c, s, x - 50, y + 8, { size: 22, weight: 600, ls: -.02, color: K.ink }); return; }
    const g = (X.images || {})[s.image]; if (!g) return badge(c, s.word || s.image, x, y, X); const z = Math.min((s.w || 150) / g.width, (s.h || 44) / g.height), gw = g.width * z, gh = g.height * z, o = { size: 25, weight: 600, ls: -.03, color: s.color || K.ink }, W = s.word ? gw + 11 + tw(c, s.word, o) : gw; c.drawImage(g, x - W / 2, y - gh / 2, gw, gh); if (s.word) text(c, s.word, x - W / 2 + gw + 11, y + 9, o);
  };
  /** Full screen: several sources feed the Milo agent, which fills a dashboard. */
  const flow = (c, s, p, X) => {
    const { sources, hub: label = 'Milo AI agent', title = 'Dashboard', link = .73, gather = 1.98, feed = 2.93, fill = 3.53, to = 5.12 } = p, t = now(s, p); if (s < 0 || s >= to) return; M.miloBack(c, s + .5, 'sky', 7); const hub = [600, 330], S = split(sources), Y = S.map((_, i) => 307 + (i - (S.length - 1) / 2) * 110); const P = Y.map(y => curve([332, y + 1], [hub[0] - 62, hub[1]])), D = curve([hub[0] + 62, hub[1]], [856, hub[1]]), R = P.map(p => p.slice().reverse());
    R.forEach((p, i) => { wire(c, p, grow(s - link - i * .08, .5), '#a9c1ec', 2); M.comet(c, p, (s - link - .1 - i * .08) / .8, K.blue, '#2c66f2', 1.7); if (s > gather) for (let k = 0; k < 5; k++) M.comet(c, P[i], (s - gather - .05 - i * .11 - k * .42) / .8, '#4a9bff', '#2c66f2', 1.6); }); wire(c, D, grow(s - feed, .35), '#a9c1ec', 2); for (let k = 0; k < 6; k++) M.comet(c, D, (s - feed - .15 - k * .3) / .55, '#4a9bff', '#2c66f2', 1.9);
    Y.forEach((y, i) => show(c, s, .12 + i * .07, 99, () => { card(c, 78, y - 38, 254, 78); badge(c, S[i], 205, y + 1, X); const got = grow(s - gather - .1 - i * .11, .25); if (got > 0) { c.fillStyle = K.blue; const z = 18 * got; c.fillRect(332 - z / 2, y - 38 - z / 2, z, z); tick(c, 326.5, y - 38, got, '#fff', .75); } }, 0, -40));
    const pulse = 1 + .05 * Math.max(0, Math.sin((s - .28) * 5)) * (s < feed + .35 ? 1 : 0); show(c, s, .3, 99, () => { at(c, hub[0], hub[1], () => { for (let i = 0; i < 2; i++) { const q = ((t * .8 + i * .5) % 1), z = 118 + 70 * q; c.strokeStyle = rgba('#6a4cf2', .35 * (1 - q)); c.lineWidth = 2; c.strokeRect(-z / 2, -z / 2, z, z); } c.scale(pulse, pulse); card(c, -62, -62, 124, 124); M.appIcon(c, -42, -42, 84, .16); }); text(c, label, hub[0], hub[1] + 98, { size: 22, weight: 600, ls: -.01, color: K.ink, align: 'center' }); });
    show(c, s, .45, 99, () => { const x = 858, y = 176, w = 350, h = 308, q = s - fill; card(c, x, y, w, h); text(c, title, x + 24, y + 42, { size: 21, weight: 600, ls: -.015, color: K.ink }); c.fillStyle = q > 0 ? '#1f9d63' : '#c6d0de'; c.fillRect(x + w - 34, y + 30, 11, 11); [0, 1, 2].forEach(i => { const X = x + 24 + i * 104, g = grow(q - i * .08, .4); c.fillStyle = '#f1f5fc'; c.fillRect(X, y + 64, 94, 52); c.fillStyle = '#d5deeb'; c.fillRect(X + 10, y + 75, 36, 6); c.fillStyle = [K.blue, '#5cb4ff', '#6a4cf2'][i]; c.fillRect(X + 10, y + 93, 72 * g * [.9, .65, .8][i], 11); }); const n = 13; for (let i = 0; i < n; i++) { const H = Math.round((3 + 7 * (.35 + .5 * i / n + .25 * Math.sin(i * 1.4))) * grow(q - .1 - i * .035, .5)); for (let j = 0; j < 11; j++) { c.fillStyle = j < H ? (i > 9 ? '#6a4cf2' : i % 2 ? '#4a8cfb' : K.blue) : '#f1f5fc'; c.fillRect(x + 24 + i * 23.3, y + h - 36 - j * 13, 20, 10.4); } } }, 0, 40);
  };

  /** Three lines rise on a card, then a tick lands beside the note. No figures are shown. */
  const trends = (c, t, p) => { const { title = 'Sales trends', names = 'Channel A|Channel B|Channel C', note = 'Updated automatically', draw = .38, done = 3.58, to = 4.96 } = p; show(c, t, 0, to, () => {
    const x = 44, y = 150, w = 490, h = 372; card(c, x, y, w, h); text(c, title, x + 28, y + 48, { size: 26, weight: 600, ls: -.02, color: K.ink }); split(names).slice(0, 3).map((s, i) => [s, [K.blue, '#5cb4ff', '#6a4cf2'][i]]).forEach(([s, col], i) => { const X = x + 28 + i * 112; c.fillStyle = col; c.fillRect(X, y + 68, 12, 12); text(c, s, X + 20, y + 80, { size: 16, color: K.slate }); });
    for (let i = 0; i < 5; i++) { c.fillStyle = '#e8eef7'; c.fillRect(x + 28, y + 118 + i * 42, w - 56, 1); } const L = [[.62, .5, .56, .4, .36, .2, .12], [.8, .74, .62, .66, .5, .48, .38], [.9, .92, .8, .74, .76, .62, .58]], col = [K.blue, '#5cb4ff', '#6a4cf2']; [2, 1, 0].forEach(k => plot(c, L[k].map((v, i) => [x + 34 + i * 69, y + 112 + v * 168]), ease(clamp((t - draw - k * .14) / 1.5)), col[k], 3.6));
    const d = t - done; c.fillStyle = '#e8eef7'; c.fillRect(x, y + h - 62, w, 1); const on = grow(d, .25); c.fillStyle = M.mix('#c6d0de', '#2c66f2', on); c.fillRect(x + 28, y + h - 43, 24, 24); tick(c, x + 33.5, y + h - 31, grow(d - .08, .25), '#fff', .92); text(c, note, x + 66, y + h - 24, { size: 19, weight: 500, color: M.mix('#9aa7b8', '#0b1a2e', on) });
  }); };

  /** A line runs behind the person, then opens into a dashed forecast. Goes under a set of words. */
  const forecast = (c, a, p) => { const q = p.alpha ?? 1, X = i => 40 + i * 92, V = [470, 440, 452, 410, 418, 372, 380]; if (a <= 0) return; c.save(); c.globalAlpha = q; const P = V.map((v, i) => [X(i), v]); plot(c, P, ease(clamp(a / .6)), '#4a8cfb', 5); const b = grow(a - .5, .7); if (b > 0) { const x0 = X(6), y0 = 380; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + 700 * b, y0 - 190 * b); c.lineTo(x0 + 700 * b, y0 - 20 * b); c.closePath(); c.fillStyle = 'rgba(92,208,250,.18)'; c.fill(); wire(c, [[x0, y0], [x0 + 700 * b, y0 - 105 * b]], 1, SKY, 5, [14, 11]); } c.restore(); };

  /** An account list with one row flagged. */
  const crm = (c, t, p) => { const { title = 'Sales CRM', note = 'Built with Milo', heads = 'Account|Order rate|Status', ok = 'On track', flag = 'Slowing', row = 3, to = 2.4 } = p; show(c, t, 0, to, d => {
    const x = 44, y = 140, w = 490, h = 370; card(c, x, y, w, h); c.fillStyle = K.navy; c.fillRect(x, y, w, 58); M.mark(c, x + 20, y + 16, 26); text(c, title, x + 60, y + 37, { size: 21, weight: 600, color: '#fff' }); text(c, note, x + w - 22, y + 36, { size: 16, weight: 500, color: SKY, align: 'right' });
    split(heads).forEach((s, i) => text(c, s, x + [24, 208, 366][i], y + 88, { size: 15, color: K.muted })); for (let i = 0; i < 5; i++) { const e = d - .12 - i * .06, Y = y + 104 + i * 52; if (e <= 0) continue; c.save(); c.globalAlpha *= clamp(e * 8); c.fillStyle = '#e8eef7'; c.fillRect(x + 24, Y, w - 48, 1); c.fillStyle = ['#2c66f2', '#5cb4ff', '#6a4cf2', '#8fd8ff', '#4a35d0'][i]; c.fillRect(x + 24, Y + 14, 24, 24); c.fillStyle = '#cfd9e8'; c.fillRect(x + 60, Y + 22, [104, 86, 118, 74, 96][i], 9); const slow = i === row - 1; for (let j = 0; j < 10; j++) { const v = slow ? 5 - Math.floor(j / 2.2) : 2 + Math.round(3 * rnd(i * 9 + j)); c.fillStyle = slow ? '#6a4cf2' : '#7fb2ff'; c.fillRect(x + 208 + j * 12, Y + 40 - v * 5, 9, v * 5); } const s = slow ? flag : ok, o = { size: 15, weight: 600, color: slow ? '#5a3ddc' : '#1d62c9' }, W = tw(c, s, o); c.fillStyle = slow ? '#ece7ff' : '#eaf2ff'; c.fillRect(x + 366, Y + 13, W + 20, 28); text(c, s, x + 376, Y + 32, o); c.restore(); }
  }); };

  /** The shot shrinks into a side panel while a story plays beside it, then grows back.
   *  crop: the part of the shot kept, in 1280 x 720 units. recrop: { at, crop } if the shot cuts while it is small.
   *  steps: [cue, icon, title, line under it] */
  const panel = (c, t, p, X) => {
    const { to = 10.52, crop = [560, 20, 474, 586], recrop, title = 'Rate of sale', sub = 'Example account', draw = .76, dip = 2.86, back = 8.46, dipText = 'Ordering less', backText = 'Built back up', steps = [] } = p;
    if (t < 0 || t >= to) return; const q = ease(inv(t, 0, .66)) * (1 - ease(inv(t, to - .58, to))), T = recrop && t >= recrop.at ? recrop.crop : crop, S = [T[0] * q, T[1] * q, lerp(1280, T[2], q), lerp(720, T[3], q)], R = [lerp(0, 806, q), lerp(0, 58, q), lerp(1280, 420, q), lerp(720, 519.5, q)], z = X.bg.width / 1280;
    M.miloBack(c, 3.84 + t, 'sky', 21); c.save(); c.shadowColor = `rgba(20,50,110,${.35 * q})`; c.shadowBlur = 60; c.shadowOffsetY = 22; c.fillStyle = '#fff'; const b = 8 * clamp(q * 3); c.fillRect(R[0] - b, R[1] - b, R[2] + 2 * b, R[3] + 2 * b); c.restore(); c.drawImage(X.bg, S[0] * z, S[1] * z, S[2] * z, S[3] * z, ...R);
    const out = inv(t, to - .76, to - .51); if (t > .36 && out < 1) { c.save(); c.globalAlpha = 1 - out; c.translate(-40 * out, 0); const x = 64, w = 660;
      show(c, t, .41, 200, () => { const y = 58, h = 268; card(c, x, y, w, h); text(c, title, x + 28, y + 46, { size: 25, weight: 600, ls: -.02, color: K.ink }); text(c, sub, x + 28, y + 72, { size: 16, color: K.muted }); for (let i = 0; i < 4; i++) { c.fillStyle = '#e8eef7'; c.fillRect(x + 28, y + 104 + i * 42, w - 56, 1); }
        const P = [[0, .22], [1, .3], [2, .18], [3, .26], [4, .24], [5, .5], [6, .74], [7, .86]].map(([i, v]) => [x + 36 + i * 54, y + 92 + v * 150]), a = clamp((t - draw) / 2.7); plot(c, P, a, K.blue, 4.4); const slow = t - dip; if (slow > 0) { const o = { size: 17, weight: 600, color: '#fff' }, k = settle(slow), end = grow(t - back, .25); c.save(); c.globalAlpha *= clamp(slow * 8); c.fillStyle = M.mix('#6a4cf2', '#2c66f2', end); const s2 = end > .5 ? backText : dipText, W2 = tw(c, s2, o) + 26; c.fillRect(x + w - W2 - 28, y + 26 + 10 * k, W2, 34); text(c, s2, x + w - W2 - 15, y + 49 + 10 * k, o); c.restore(); }
        const u = t - back; if (u > 0) { const p0 = P[7], n = ease(clamp(u / .9)), L = [p0, [x + 36 + 8.4 * 54, y + 92 + .72 * 150], [x + 36 + 9.8 * 54, y + 92 + .36 * 150], [x + 36 + 10.8 * 54, y + 92 + .16 * 150]]; plot(c, L, n, '#5cb4ff', 4.4); } });
      steps.forEach(([T, ic, a, b], i) => { const y = 352 + 118 * i, d = t - T; if (d <= 0) return; const g = grow(d, .3); c.fillStyle = '#a9c1ec'; c.fillRect(x + 48, y - 26, 2, 26 * g); M.comet(c, [[x + 49, y - 26], [x + 49, y]], d / .35, '#4a9bff', '#2c66f2', 1.4); show(c, t, T + .12, 200, e => { card(c, x, y, w, 92); icon(c, ic, x + 49, y + 46, 32, '#fff', K.blue); text(c, a, x + 98, y + 41, { size: 24, weight: 600, ls: -.02, color: K.ink }); text(c, b, x + 98, y + 68, { size: 17, color: K.slate }); const q = grow(e - .25, .25); c.fillStyle = K.blue; const z = 32 * q; c.fillRect(x + w - 48 - z / 2, y + 46 - z / 2, z, z); tick(c, x + w - 57, y + 46, grow(e - .35, .25), '#fff', 1.25); }, 18); }); c.restore(); }
  };

  /** Everything Milo knows: cards join the app icon one by one, over the shot. nodes: [icon, words, cue] */
  const hub = (c, s, p) => { const { nodes, to = 7.24 } = p, t = now(s, p); if (s < 0 || s >= to) return; const out = inv(s, to - .24, to), h = [118, 330]; c.save(); c.globalAlpha = 1 - out;
    nodes.forEach(([ic, w0, T], i) => { const y = h[1] + (i - (nodes.length - 1) / 2) * 162, d = s - T, P = curve([h[0] + 52, h[1]], [252, y]); wire(c, P, grow(d, .35), '#fff', 2.4); if (d > .3) { const r = P.slice().reverse(); for (let k = 0; k < 9; k++) M.comet(c, r, (d - .35 - k * .85) / .7, '#5ccfff', '#ffffff', 1.8); } show(c, s, T + .14, 200, () => { const o = { size: 25, weight: 600, ls: -.02, color: K.ink }, w = tw(c, w0, o) + 98; card(c, 252, y - 38, w, 76); icon(c, ic, 292, y, 30, '#fff', K.blue); text(c, w0, 330, y + 9, o); }, 0, 26); });
    show(c, s, 0, 200, () => at(c, h[0], h[1], () => { for (let i = 0; i < 2; i++) { const q = (t * .7 + i * .5) % 1, z = 104 + 64 * q; c.strokeStyle = rgba('#ffffff', .5 * (1 - q)); c.lineWidth = 2; c.strokeRect(-z / 2, -z / 2, z, z); } card(c, -54, -54, 108, 108); M.appIcon(c, -36, -36, 72, .16); }), 20); c.restore(); };

  /** The name card from the reference, on a soft navy fade. */
  const name = (c, d, p, X) => { const to = p.to ?? 4.04; if (d < 0 || d >= to) return; const q = grow(d, .4) * (1 - inv(d, to - .2, to)); c.fillStyle = lin(c, 0, 400, 0, 720, [[0, 'rgba(4,12,34,0)'], [1, `rgba(4,12,34,${.6 * q})`]]); c.fillRect(0, 400, 1280, 320); M.nameTag(c, d, Object.assign({ type: M.pair(X.font) }, p), Object.assign({}, X.env, { stage: true }), to - .2); };

  /* ================= transitions ================= */
  /** Bars of colour cross the frame; the cut is hidden in the middle. d = 0 is the cut. */
  const wipe = (c, d, p, X) => { const s = d * 1.55 + .7; if (s > 0 && s < 1.4) clip(c, 'pixel-wipe', s, { dark: !!p.dark }, X.env); };
  /** The last shot dips to black, then the end card in the footage fades up untouched. d = 0 is the cut. */
  const end = (c, d) => { const a = d < 0 ? inv(d, -.48, -.04) : 1 - ease(clamp((d - .08) / .72)); if (a > 0) { c.fillStyle = `rgba(0,0,0,${a})`; c.fillRect(0, 0, 1280, 720); } };

  /** A cut that zooms: the shot rushes in, and the next one takes over the speed. The time is the cut. p: { across, down } */
  const PUNCH = [-.29, .42];

  /** Any other clip from the library. p: { id, props }. Clips made to sit over a shot go round the person if there is a mask. */
  const library = (c, d, p, X) => {
    const L = M.byId[p.id], env = Object.assign({}, X.env, { dur: p.to, shot: X.bg, cut: X.cut }), img = {}, own = Object.assign('type' in L.props && typeof X.font === 'string' ? { type: X.font } : {}, 'tint' in L.props && X.tint ? { tint: X.tint } : {}, p.head || X.head ? (m => ({ ...('headX' in L.props ? { headX: m } : {}), ...('across' in L.props ? { across: m } : {}) }))(((p.head || X.head)[0] + (p.head || X.head)[1]) / 2) : {}); Object.entries(p.pictures || {}).forEach(([k, n]) => { img[k] = Array.isArray(n) ? n.map(q => X.images[q]) : X.images[n]; }); const draw = o => { c.save(); L.draw(c, d, Object.assign({}, L.props, own, p.props, img), Object.assign({}, env, o)); c.restore(); };
    if (!L.overlay) draw({ stage: true }); else if (X.cut) { draw({ layer: 'back', front: false }); c.drawImage(X.cut, 0, 0, 1280, 720); draw({ layer: 'front', back: false }); } else draw({});
  };

  /** z: drawing order. quiet: no small captions here. light: small captions turn dark, for a pale background. */
  const PARTS = {
    ask: { draw: ask, z: 2, quiet: (a, z) => [a, z] }, sheet: { draw: sheet, z: 2 }, flow: { draw: flow, z: 2, light: (a, z) => [a, z - .04] }, trends: { draw: trends, z: 2 }, forecast: { draw: forecast, z: 2 },
    tasks: { draw: tasks, z: 2, quiet: (a, z, p) => [a, a + taskEnd(p) + .05] }, crm: { draw: crm, z: 2 }, panel: { draw: panel, z: 2, light: (a, z) => [a + .26, z - .36] }, hub: { draw: hub, z: 2 },
    clip: { draw: library, z: 2, quiet: (a, z, p) => M.byId[p.id].overlay ? [0, 0] : [a, z] },
    talk: { draw(c, d, p, X) { M.podcast.talkAt(c, d, Object.assign({ tint: X.tint, type: typeof X.font === 'string' ? X.font : '', head: X.head }, p), Object.assign({}, X.env, { shot: X.bg, cut: X.cut, stage: true, dur: p.to }), p.blocks || [], p.to); }, z: 1, quiet: (a, z) => [a, z] }, black: { draw: c => { c.fillStyle = '#000'; c.fillRect(0, 0, 1280, 720); }, z: 7, quiet: (a, z) => [a, z] }, flash: { draw: (c, d, p, X) => M.podApply(c, X.env, 'flash', d), z: 5 }, soft: { draw: (c, d, p, X) => M.podApply(c, X.env, 'soft', d), z: 5 },
    say: { draw(c, d, p, X) { M.trailer.sayAt(c, d, Object.assign({ tint: X.tint, type: typeof X.font === 'string' ? X.font : '', head: X.head }, p), Object.assign({}, X.env, { shot: X.bg, cut: X.cut, stage: true, dur: p.to }), p.blocks || [], p.to); }, z: 1, quiet: (a, z) => [a, z] },
    name: { draw: name, z: 2, quiet: (a, z) => [a, z] }, wipe: { draw: wipe, z: 3 }, punch: { draw() {}, z: 0 }, end: { draw: end, z: 6 }, words: { z: 1 }
  };

  /** Turn a plain list of shots into an edit. */
  M.story = spec => {
    const cap = spec.captions || {}, shots = (spec.shots || []).map(([kind, a, z, p]) => { if (!PARTS[kind]) throw new Error('No part called "' + kind + '"'); if (kind === 'clip' && !M.byId[p.id]) throw new Error('No clip called "' + p.id + '"'); return { kind, a, z, p: Object.assign({ at: a }, z == null ? {} : { to: z - a }, p), part: PARTS[kind] }; });
    const W = shots.filter(s => s.kind === 'words').map(s => Object.assign(s, { a: s.a, b: s.z, lines: dress(linesOf(s.p, s.p.head || spec.head || [606, 846]), s.p.font || spec.font, spec.names), under: s.p.under, mark: s.p.mark ?? spec.mark })), G = shots.filter(s => s.kind !== 'words').sort((p, q) => p.part.z - q.part.z);
    const near = k => shots.filter(s => s.part[k]).map(s => s.part[k](s.a, s.z, s.p)), quiet = near('quiet').concat(cap.quiet || []), light = near('light').concat(cap.light || []), images = {}; let CAP = [];
    const isLight = t => light.some(q => t >= q[0] && t < q[1]);
    const snd = spec.sound, sound = snd && { music: snd.music, gain: snd.gain || 0, voice: snd.voice ?? 0, cues: (snd.effects === false ? [] : shots.flatMap(s => s.kind === 'clip' && s.p.sound !== false ? M.cues(s.p.id, s.p.props).filter(q => q[1] < (s.z ?? 1e9) - s.a).map(([n, t, o]) => [n, s.a + t, o]) : s.kind === 'punch' ? [['sweep', s.a - .24, { len: .3, gain: -5 }]] : [])).concat(snd.extra || []) };
    return {
      sound, length: Math.max(0, ...shots.map(s => s.z || s.a)), data: Object.assign((cap.text || '').trim() || W.length || shots.some(q => (q.kind === 'talk' || q.kind === 'say') && q.p.text) || spec.words ? { words: spec.words || 'words.json' } : {}, spec.images), clean: spec.clean, mattes: spec.mattes, shots, get captions() { return CAP; },
      setup(D) {
        const T = D.words || []; Object.assign(images, D); shots.filter(s => s.kind === 'talk' || s.kind === 'say').forEach(s => { const kit = s.kind === 'say' ? M.trailer : M.podcast, B = s.p.blocks = kit.parse(s.p.text || ''), L = B.flatMap(kit.wordsOf); if (!L.length) return; timed(L, T, Math.max(0, T.findIndex(w => w.start > s.a - .3)), s.z); L.forEach(w => { w.t = Math.max(0, w.t - .03 - s.a); }); B.forEach(b => b.a = kit.wordsOf(b)[0].t); B.forEach((b, i) => b.b = B[i + 1] ? B[i + 1].a : 1e9); });
        W.forEach(b => { const L = b.lines.flatMap(l => l.words); timed(L, T, T.findIndex(w => w.start > b.a - .75), b.b); L.forEach(w => w.t = Math.max(w.t - .03, b.a)); });
        const busy = t => quiet.some(q => t > q[0] && t < q[1]) || W.some(b => t >= b.a - .02 && t < b.b); let k = Math.max(0, T.findIndex(w => w.start > (cap.from ?? -1)));
        CAP = (cap.text || '').trim().split(/[\n|]/).filter(l => l.trim()).map(l => { const L = tokens(l); while (T[k] && busy(T[k].start)) k++; if (!T[k]) throw new Error('No speech left for the caption "' + l + '"'); k = timed(L, T, k, T[k].start + 9); const m = L.filter(w => w.brace && / /.test(w.s)); if (m.length) k += m[0].s.split(' ').length - 1; return { words: L, a: L[0].t - .03, z: Math.max(...L.map(w => w.e || 0)) }; });
        CAP.forEach((l, i) => { const n = CAP[i + 1], B = W.find(b => b.b > l.a + .05); l.b = Math.min(l.z + .6, n ? n.a : 1e9, B && B.a > l.a ? B.a : 1e9); });
      },
      draw(c, t, X) {
        X = Object.assign({ images, font: spec.font, tint: spec.tint, head: spec.head }, X); if (spec.standIn) X.bg = X.cut = null; const lite = isLight(t), B = W.find(b => t >= b.a && t < b.b), run = g => { if (g.kind === 'flash' || g.kind === 'soft' || g.kind === 'wipe' || g.kind === 'punch' || g.kind === 'end' || (t >= g.a && t < g.z)) g.part.draw(c, t - g.a, g.p, X); };
        const zoom = G.find(g => g.kind === 'punch' && t > g.a + PUNCH[0] && t < g.a + PUNCH[1]), graphics = () => G.filter(g => g.part.z < 6).forEach(run); if (zoom) M.punch(c, t - zoom.a, zoom.p, () => { c.drawImage(X.bg, 0, 0, 1280, 720); graphics(); });
        fade(c, t, CAP, lite); if (B && !B.p.over) words(c, t, B, X); if (!zoom) graphics(); if (B && B.p.over) words(c, t, B, X); caption(c, t, CAP, lite, spec.font); G.filter(g => g.part.z >= 6).forEach(run);
      }
    };
  };

  /* ================= gallery clips ================= */
  const where = 'Customer story style';
  const scene = (c, env, x) => { M.stageScene(c, env, 0); M.speaker(c, env, x, .96, 0); };
  const pace = (L, p) => { let i = 0; L.forEach(l => l.words.forEach(w => { w.t = .12 + i++ * p.pace; })); return L; };
  const wordClip = (id, title, props, dur, note, details, shot = 1) => M.define({ id, name: title, group: where, overlay: true, dur, poster: .8, props, note, details, draw(c, t, p, env) {
    if (env.back) M.stageScene(c, env, 0); const L = pace(dress(linesOf(Object.assign({}, p, { layout: p.place, left: p.leftWords, right: p.rightWords, top: p.topWords }), p.place === 'split' ? [500, 772] : p.place === 'right' ? [500, 800] : [560, 846]), p.font), p), person = shot && (() => M.speaker(c, env, p.place === 'split' ? 636 : p.place === 'right' ? 520 : 900, .96, 0));
    const behind = L.some(l => l.back); if (person && !behind && env.back) M.speaker(c, Object.assign({}, env, { front: true }), p.place === 'right' ? 520 : 900, .96, 0);
    words(c, t, { a: 0, b: env.dur, lines: L, mark: p.mark }, { env, cut: behind ? person || (() => {}) : null });
  } });
  wordClip('story-around', 'Words around the person', { place: 'split', leftWords: 'this is', rightWords: 'how we', front: 'SAVE TIME', pace: .3 }, 2.8, 'The first line sits level with the head, split left and right. The key phrase lands in capitals across the chest.', ['Two layers: use Behind and In front with a cut-out', 'Each word flashes blue for two frames', 'Lines open to hold each word']);
  wordClip('story-low', 'Key phrase low', { place: 'low', small: 'and it shows', front: 'EVERY DAY.', pace: .3 }, 2.4, 'A small lead-in and one big phrase in the lower third. Use it when the head is large in the frame.', ['No cut-out needed']);
  wordClip('story-beside', 'Words beside the person', { place: 'beside', lines: 'More than a|*CHAT*|it is the tool|the whole team opens.', pace: .2 }, 3.4, 'A stack in the empty side of the shot. Put stars round the big line.', ['No cut-out needed', 'Each line shrinks to fit']);
  wordClip('story-right', 'Words on the right', { place: 'right', lines: 'how many|*hours*|we get back,', pace: .2 }, 2.6, 'The same stack for a shot with space on the right. Good for a quick run of three.', ['No cut-out needed']);
  wordClip('story-over', 'Words over a cutaway', { place: 'over', topWords: 'The whole team', front: 'ASKS MILO.', pace: .24 }, 2.8, 'For a shot with no speaker: two lines straight over the picture, dimmed so they read.', ['No cut-out needed'], 0);
  /** A font pair and an element at work: big words round a person, then a small caption.
   *  p: { font, mark, leftWords, rightWords, front, text }. person() draws them cut out. head = [left, right] edge of their head. */
  M.storyLook = (c, t, p, env, person, head) => {
    const T = 2.9, L = pace(dress(linesOf({ layout: 'split', left: p.leftWords, right: p.rightWords, front: p.front }, head), p.font, p.names), { pace: .22 });
    if (t < T) { words(c, t, { a: 0, b: T, lines: L, mark: p.mark }, { env, cut: person }); return; } person(); if (!env.front) return;
    const w = tokens(p.text).map((w, i) => Object.assign(w, { t: T + .1 + i * .22 })), C = [{ words: w, a: T, b: env.dur }]; fade(c, t, C); caption(c, t, C, false, p.font);
  };
  M.storyClip = (id, title, group, props, note, details) => M.define({ id, name: title, group, overlay: true, dur: 4.4, poster: .42, props: Object.assign({ leftWords: 'this is', rightWords: 'how we', front: 'SAVE TIME', text: 'every {single} day' }, props), note, details, draw(c, t, p, env) {
    if (env.back) M.stageScene(c, env, 0); M.storyLook(c, t, p, env, () => M.speaker(c, env, 636, .96, 0), [500, 772]);
  } });
  M.define({ id: 'story-caption', name: 'Plain small captions', group: where, overlay: true, dur: 3, poster: .7, props: { text: 'so now we can|see {everything}', pace: .26, light: false }, note: 'Small words with no box, for everything between the big moments. Curly braces open round one key word.', details: ['Two to five words at a time', 'Turns dark on a pale graphic'], draw(c, t, p, env) {
    if (p.light && env.stage) M.miloBack(c, t + 1, 'sky', 7); else scene(c, env, 860); if (!env.front) return; let i = 0; const L = split(p.text).map(l => ({ words: tokens(l).map(w => Object.assign(w, { t: .12 + i++ * p.pace })) })); L.forEach((l, k) => { l.a = l.words[0].t - .03; l.b = L[k + 1] ? L[k + 1].words[0].t - .03 : env.dur - .1; }); fade(c, t, L, p.light); caption(c, t, L, p.light);
  } });
  const demo = (id, title, part, props, dur, note, details, make = p => p, o = {}) => M.define(Object.assign({ id, name: title, group: where, overlay: true, dur, poster: .7, props, note, details, draw(c, t, p, env) { if (!o.full) scene(c, env, 900); if (env.front) PARTS[part].draw(c, t, make(Object.assign({}, p, { to: env.dur })), { env, images: {} }); } }, o.full ? { overlay: false } : {}));
  demo('story-ask', 'A question typed to Milo', 'ask', { text: 'How many orders are late?' }, 3.5, 'The question is typed as it is spoken, sent, and Milo starts to answer.', ['Ends before the answer, so nothing is made up']);
  demo('story-sheet', 'Messy spreadsheet', 'sheet', { file: 'Operations.xlsx', result: 'All together', sub: 'in Milo', mess: 2, fix: 4.6 }, 7, 'A spreadsheet fills with errors, breaks into pixels and becomes one tidy card.', ['Set "mess" and "fix" to the words they go with']);
  demo('story-flow', 'Sources to a dashboard', 'flow', { sources: 'Platform A|Platform B|Platform C|Platform D', hub: 'Milo AI agent', title: 'Your dashboard' }, 5.2, 'Full screen. Sources feed the Milo agent, which fills a dashboard. Logos can replace the names.', ['Two to five sources', 'Goes between two pixel wipes'], undefined, { full: 1 });
  demo('story-trends', 'Trend lines', 'trends', { title: 'Sales trends', names: 'Channel A|Channel B|Channel C', note: 'Updated automatically', done: 2.6 }, 4.4, 'Three lines rise on a card, then a tick lands by the note.', ['No figures, so nothing to source']);
  M.define({ id: 'story-forecast', name: 'Forecast behind the person', group: where, overlay: true, dur: 2.6, poster: .8, props: {}, note: 'A line runs behind the person and opens into a dashed forecast. Put it under a set of words.', details: ['Needs a cut-out'], draw(c, t, p, env) { M.stageScene(c, env, 0); if (env.back) forecast(c, t - .1, {}); M.speaker(c, env, 700, .96, 0); } });
  demo('story-tasks', 'Jobs ticked off', 'tasks', { jobs: 'Build a proposal|Analyse social posts|Build a pitch deck', each: 1.3 }, 7.4, 'Jobs are typed one after another and ticked off, then they all fold into the Milo icon.', ['Time each job to the spoken list'], p => ({ to: p.to, jobs: split(p.jobs).map((s, i) => [s, .4 + i * p.each, .4 + i * p.each + p.each * .85]) }));
  demo('story-crm', 'Account list', 'crm', { title: 'Sales CRM', note: 'Built with Milo', ok: 'On track', flag: 'Slowing', row: 3 }, 2.8, 'A list of accounts with one flagged. Names are left as bars.', ['Leads into the side panel']);
  M.define({ id: 'story-panel', name: 'Shrink to a side panel', group: where, dur: 9, poster: .62, props: { title: 'Rate of sale', sub: 'Example account', dipText: 'Ordering less', backText: 'Built back up', step1: 'Email to the rep', line1: 'Sent automatically', step2: 'Book in a visit', line2: 'To get the rate of sale built back up' }, note: 'The shot shrinks into a panel, a story plays out beside it, then the shot grows back to full screen.', details: ['Works on any shot of one person', 'Up to two steps under the chart'], draw(c, t, p, env) {
    const b = document.createElement('canvas'); b.width = 1280; b.height = 720; const x = b.getContext('2d'), e = Object.assign({}, env, { stage: true, back: true, front: true }); M.stageScene(x, e, 0); M.speaker(x, e, 800, .96, 0); if (t < .02 || t > 8.98) { c.drawImage(b, 0, 0, 1280, 720); return; } panel(c, t, Object.assign({}, p, { to: 9, back: 7, steps: [[4, 'mail', p.step1, p.line1], [5.4, 'day', p.step2, p.line2]] }), { bg: b });
  } });
  demo('story-hub', 'What Milo knows', 'hub', { nodes: 'Pricing|Stock levels|Every account' }, 4.6, 'Cards join the Milo icon one at a time as each thing is named.', ['Two to three cards'], p => ({ to: p.to, nodes: split(p.nodes).map((s, i) => [['price', 'box', 'store'][i % 3], s, .4 + i * .9]) }));
  M.define({ id: 'story-end', name: 'Dip to two logos', group: where, dur: 3.4, poster: .8, props: { brand: 'milo.ai', partner: 'Your customer', logo: null }, note: 'The last shot dips to black and two logos fade up. Nothing else on screen.', details: ['No button, no web address', 'In an edit, use the end card already in the footage'], draw(c, t, p, env) {
    const b = Object.assign({}, env, { stage: true, back: true, front: true }), d = t - .7; if (d < 0) { M.stageScene(c, b, 0); M.speaker(c, b, 800, .96, 0); } else { c.fillStyle = '#000'; c.fillRect(0, 0, 1280, 720); M.mark(c, 252, 312, 76); M.brandText(c, p.brand, 344, 372, { size: 70, weight: 600, ls: -.045, color: '#fff' }); c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(619, 335); c.lineTo(661, 377); c.moveTo(661, 335); c.lineTo(619, 377); c.stroke(); if (p.logo) { const z = Math.min(300 / p.logo.width, 150 / p.logo.height); c.drawImage(p.logo, 740, 356 - p.logo.height * z / 2, p.logo.width * z, p.logo.height * z); } else text(c, p.partner, 740, 374, { size: 50, weight: 600, ls: -.035 }); } end(c, d);
  } });
})(window.Motion);

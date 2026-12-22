/* Motion kit: the bento montage and every tile in it. */
(function (M) {
  'use strict';
  const { clamp, lerp, inv, curve, keys, settle, ease: E, rr, fillRR, text, tw, rgba, lin, rad, poly } = M, T = M.theme;
  const W = (c, x, y, fn) => { c.save(); c.translate(x, y); fn(); c.restore(); };

  /* ================= building blocks ================= */
  /** Drifting pastel light. The look behind the glass and photo tiles. */
  M.AURA = { mint: ['#ffffff', '#7df6af', '#fadea6', '#f9cfd4', '#d8f5c9'], warm: ['#f8e3b4', '#7df6af', '#fadea6', '#f9cfe4', '#fff6e6'], lime: ['#c9ff95', '#a9eef8', '#f4deb0', '#c9ff95', '#d3ff9b'] };
  M.aura = (c, w, h, t, pal, seed = 0) => {
    c.fillStyle = pal[0]; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 7; i++) {
      const a = M.rnd(seed + i) * 6.28 + t * (.5 + .4 * M.rnd(seed + i + 9)) * (i % 2 ? 1 : -1), k = .34 + .22 * M.rnd(seed + i + 20);
      const x = w * (.5 + k * Math.cos(a)), y = h * (.5 + k * Math.sin(a * .9 + i)), r = Math.max(w, h) * (.3 + .16 * M.rnd(seed + i + 40)), col = pal[1 + i % (pal.length - 1)];
      c.fillStyle = rad(c, x, y, 0, r, [[0, rgba(col, .95)], [.45, rgba(col, .6)], [1, rgba(col, 0)]]); c.fillRect(0, 0, w, h);
    }
  };
  /** Sample brand mark. Replace with your own by passing props.logo (an image). */
  M.mark = (c, x, y, s, cols = ['#19c37d', '#f0a133']) => {
    c.save(); c.translate(x, y); c.scale(s / 40, s / 40); c.lineCap = 'butt'; c.lineJoin = 'miter';
    c.fillStyle = cols[0]; poly(c, [[0, 40], [0, 6], [12, 0], [12, 40]]); c.fill(); poly(c, [[28, 0], [40, 0], [40, 34], [28, 40]]); c.fill();
    c.fillStyle = cols[1]; poly(c, [[14.5, 9], [25.5, 25], [25.5, 40], [14.5, 24]]); c.fill(); c.restore();
  };
  M.lockup = (c, x, y, h, p, color) => {
    if (p.logo && M.cover && (p.logo.naturalWidth || p.logo.width)) { const r = (p.logo.naturalWidth || p.logo.width) / (p.logo.naturalHeight || p.logo.height); c.drawImage(p.logo, x, y, h * r, h); return h * r; }
    M.mark(c, x, y, h); const st = { size: h * 1.12, weight: 700, ls: -.045, style: 'italic', color }; return h * 1.25 + text(c, p.brand || T.brand, x + h * 1.25, y + h * .84, st);
  };
  /** One cast-glass card, drawn once and reused. */
  M.glassCard = env => glassOnce(env);
  const done = {};
  const glassOnce = env => {
    const k = 'g' + env.s; if (done[k]) return done[k];
    const b = done[k] = document.createElement('canvas'); b.width = 520 * env.s; b.height = 400 * env.s; b.lw = 520; b.lh = 400;
    const c = b.getContext('2d'); c.scale(env.s, env.s); c.translate(20, 20);
    const w = 480, h = 360, r = 40;
    c.save(); c.translate(-9, 7); fillRR(c, 0, 0, w, h, r, lin(c, 0, 0, w * .5, h, [[0, 'rgba(214,235,205,.9)'], [.5, 'rgba(126,186,84,.95)'], [1, 'rgba(38,120,40,1)']])); c.restore(); // thickness
    c.save(); rr(c, 0, 0, w, h, r); c.clip();
    c.fillStyle = lin(c, 0, 0, 40, h, [[0, '#d9efd2'], [.3, '#eaf582'], [.62, '#cfe667'], [.8, '#6fb62f'], [1, '#2f8f1f']]); c.fillRect(0, 0, w, h);
    c.fillStyle = rad(c, 130, 70, 0, 200, [[0, 'rgba(255,252,150,.95)'], [1, 'rgba(255,252,150,0)']]); c.fillRect(0, 0, w, h);
    c.fillStyle = rad(c, 60, 180, 0, 120, [[0, 'rgba(190,240,225,.8)'], [1, 'rgba(190,240,225,0)']]); c.fillRect(0, 0, w, h);
    c.fillStyle = lin(c, 0, h - 90, 0, h, [[0, 'rgba(60,150,20,0)'], [.45, 'rgba(76,164,22,.9)'], [1, 'rgba(24,122,60,.95)']]); c.fillRect(0, h - 90, w, 90);
    c.fillStyle = rad(c, 330, h, 0, 150, [[0, 'rgba(10,160,120,.95)'], [1, 'rgba(10,160,120,0)']]); c.fillRect(0, 0, w, h);
    c.fillStyle = lin(c, 0, 0, 46, 0, [[0, 'rgba(98,174,36,.85)'], [1, 'rgba(98,174,36,0)']]); c.fillRect(0, 60, 46, h);
    c.fillStyle = lin(c, 0, 0, 0, 46, [[0, 'rgba(236,250,232,.95)'], [1, 'rgba(236,250,232,0)']]); c.fillRect(0, 0, w, 46);
    c.restore();
    rr(c, 44, 40, w - 88, h - 96, 16); c.strokeStyle = 'rgba(88,130,30,.55)'; c.lineWidth = 2; c.stroke(); rr(c, 46, 42, w - 92, h - 100, 15); c.strokeStyle = 'rgba(255,255,230,.7)'; c.lineWidth = 1.4; c.stroke();
    fillRR(c, 54, 214, 104, 92, 18, lin(c, 54, 214, 158, 306, [[0, 'rgba(238,248,226,.86)'], [1, 'rgba(176,214,150,.7)']])); rr(c, 54, 214, 104, 92, 18); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.stroke();
    [0, 1, 2].forEach(i => { fillRR(c, 72 + i * 25, 234 + i * 4, 16, 50 - i * 4, 8, 'rgba(120,160,96,.8)'); rr(c, 72 + i * 25, 234 + i * 4, 16, 50 - i * 4, 8); c.strokeStyle = 'rgba(248,255,240,.8)'; c.lineWidth = 1.6; c.stroke(); });
    rr(c, 1.5, 1.5, w - 3, h - 3, r); c.strokeStyle = lin(c, 0, 0, w, h, [[0, 'rgba(255,255,255,.95)'], [.4, 'rgba(220,240,190,.8)'], [1, 'rgba(120,200,140,.8)']]); c.lineWidth = 3; c.stroke();
    rr(c, 8, 8, w - 16, h - 16, r - 7); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.5; c.stroke();
    for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? 'rgba(24,70,24,.45)' : 'rgba(255,255,255,.7)'; const a = Math.PI + i * .17; c.save(); c.translate(r + Math.cos(a) * (r - 4), r + Math.sin(a) * (r - 4)); c.rotate(a); c.fillRect(-4, -2, 8, 3.2); c.restore(); }
    return b;
  };
  /** The rotating fan. cx, cy is the pivot. */
  M.glassFan = (c, env, cx, cy, k, t) => {
    const card = glassOnce(env), spin = -1.5 * t;
    for (let i = -5; i <= 8; i++) {
      const deg = -31 + i * 16 + spin, pos = deg * Math.PI / 180, rot = (deg * 1.1 + 31) * Math.PI / 180;
      c.save(); c.translate(cx + Math.sin(pos) * 486 * k, cy - Math.cos(pos) * 522 * k); c.rotate(rot); c.scale(k, k); M.put(c, card, -22, -386, 520, 400); c.restore();
    }
  };
  /** Frosted chip with icon, two lines and an optional chevron. */
  M.glassChip = (c, x, y, w, h, o) => {
    const k = h / 54;
    M.frost(c, x, y, w, h, 6 * k, 8 * k); rr(c, x, y, w, h, 6 * k); c.fillStyle = o.fill || 'rgba(120,130,90,.42)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1; c.stroke();
    c.save(); rr(c, x, y, w, h, 6 * k); c.clip();
    fillRR(c, x + 11 * k, y + 13 * k, 28 * k, 28 * k, 6 * k, o.dark ? '#070707' : '#fff'); c.strokeStyle = o.dark ? '#fff' : '#2a332a'; c.lineWidth = 1.5 * k; rr(c, x + 17.5 * k, y + 21 * k, 15 * k, 11.5 * k, 2.5 * k); c.stroke(); c.beginPath(); c.moveTo(x + 17.5 * k, y + 24.6 * k); c.lineTo(x + 32.5 * k, y + 24.6 * k); c.stroke();
    text(c, o.title, x + 50 * k, y + 24 * k, { size: 13 * k, weight: 400, alpha: o.alpha }); text(c, o.sub, x + 50 * k, y + 41 * k, { size: 11.2 * k, weight: 400, ls: .02, alpha: o.alpha });
    if (o.chev) { c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 1.4 * k; c.beginPath(); c.moveTo(x + w - 20 * k, y + 21 * k); c.lineTo(x + w - 14 * k, y + 27 * k); c.lineTo(x + w - 20 * k, y + 33 * k); c.stroke(); }
    c.restore();
  };

  /* ---------- drawn stand-ins for photographs ---------- */
  const person = (c, x, y, k, skin, hair, top, curly) => {
    c.save(); c.translate(x, y); c.scale(k, k);
    c.fillStyle = top; c.beginPath(); c.moveTo(-190, 300); c.bezierCurveTo(-180, 120, -90, 96, -44, 78); c.lineTo(44, 78); c.bezierCurveTo(90, 96, 180, 120, 190, 300); c.fill();
    c.fillStyle = hair; if (curly) for (let i = 0; i < 26; i++) { const a = -.35 - i / 25 * 2.45; c.beginPath(); c.arc(Math.cos(a) * 88, -10 + Math.sin(a) * 92, 32 + 8 * M.rnd(i), 0, 7); c.fill(); } else { c.beginPath(); c.ellipse(0, -28, 84, 92, 0, 0, 7); c.fill(); }
    c.fillStyle = skin; c.fillRect(-32, 30, 64, 62); c.beginPath(); c.ellipse(0, 92, 40, 20, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, 0, 64, 80, 0, 0, 7); c.fill();
    c.fillStyle = hair; c.beginPath(); c.ellipse(0, -62, 68, 34, 0, Math.PI, 0); c.fill(); c.restore();
  };
  M.phoneUI = (c, x, y, w, h, p = {}) => { // little checkout screen
    const k = w / 200, g = T.forest; fillRR(c, x, y, w, h, 26 * k, '#fbfcfa'); c.save(); rr(c, x, y, w, h, 26 * k); c.clip(); c.translate(x, y); c.scale(k, k);
    text(c, '9:41', 22, 24, { size: 11, weight: 600, color: '#111' }); fillRR(c, 72, 10, 56, 17, 9, '#000'); fillRR(c, 164, 15, 18, 8, 2, '#111');
    fillRR(c, 28, 40, 144, 18, 6, '#eef0ec'); text(c, p.site || 'northwind.example', 40, 53, { size: 9, color: '#555' });
    c.fillStyle = g; c.fillRect(0, 66, 200, 62); text(c, p.shop || 'Copper Kettle', 14, 88, { size: 13, weight: 600 }); fillRR(c, 14, 98, 74, 17, 9, T.lime); text(c, 'Verified shop', 22, 110, { size: 8.5, weight: 500, color: g }); text(c, p.total || '$48.00', 186, 92, { size: 16, weight: 600, align: 'right' });
    fillRR(c, 12, 140, 176, 48, 8, '#0f5f34'); text(c, '15% off', 24, 160, { size: 12, weight: 600 }); text(c, 'Applied at checkout', 24, 175, { size: 8.5, alpha: .8 }); text(c, 'Applied', 178, 168, { size: 9.5, align: 'right' });
    fillRR(c, 14, 206, 30, 30, 7, '#1c2b22'); text(c, 'Ceramic mug', 54, 219, { size: 11, weight: 500, color: '#222' }); fillRR(c, 54, 226, 48, 6, 3, '#e2e4df'); rr(c, 146, 211, 40, 20, 5); c.strokeStyle = '#ccd0c8'; c.lineWidth = 1; c.stroke(); text(c, '1', 166, 225, { size: 11, color: '#333', align: 'center' });
    text(c, 'Preselected for you', 14, 268, { size: 9, color: '#555' }); fillRR(c, 12, 278, 176, 40, 7, '#17191a'); text(c, 'Pay by card', 26, 303, { size: 12 }); fillRR(c, 58, 336, 84, 7, 4, '#e4e6e1'); fillRR(c, 12, 362, 176, 42, 21, '#19a857'); text(c, 'Pay now', 100, 388, { size: 13, weight: 500, align: 'center' });
    c.restore();
  };
  M.phone = (c, x, y, w, h, p) => { const k = w / 220; fillRR(c, x, y, w, h, 36 * k, '#0b0c0d'); rr(c, x + 1, y + 1, w - 2, h - 2, 35 * k); c.strokeStyle = '#6d7174'; c.lineWidth = 1.6 * k; c.stroke(); M.phoneUI(c, x + 9 * k, y + 9 * k, w - 18 * k, h - 18 * k, p); };
  /** Image slot. Draws img if given, else an illustration: 0 portrait, 1 phone in hand, 2 two people, 3 phone on a shelf. */
  M.photo = (c, w, h, kind, img) => {
    if (img && M.cover(c, img, 0, 0, w, h)) return;
    if (kind === 0) {
      c.fillStyle = lin(c, 0, 0, 0, h, [[0, '#4a96cf'], [1, '#8cc6ea']]); c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.35)'; [[.06, .8, .2], [.16, .72, .12], [.66, .5, .16], [.76, .56, .1]].forEach(a => { c.beginPath(); c.ellipse(w * a[0], h * a[1], w * a[2], h * .07, 0, 0, 7); c.fill(); });
      const k = h / 330; person(c, w * .43, h * .5, k, '#bd7d58', '#3b1f14', '#2f6b43', true); fillRR(c, w * .43 - 74 * k, h * .5 - 84 * k, 148 * k, 25 * k, 12 * k, '#e5a92d');
      W(c, w * .84, h * .76, () => { c.rotate(.24); fillRR(c, -34 * k, -64 * k, 68 * k, 130 * k, 12 * k, '#7a4331'); fillRR(c, 4 * k, -56 * k, 24 * k, 34 * k, 7 * k, '#2a1a17'); });
    } else if (kind === 1) {
      c.fillStyle = lin(c, 0, 0, w, h, [[0, '#7c5b43'], [.4, '#a98a6b'], [1, '#6b4a33']]); c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(60,36,22,.42)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(w * (.3 + .11 * i), h * (.04 + .025 * i), w * .08, h * .022, .5, 0, 7); c.fill(); }
      c.fillStyle = '#5a2f1a'; c.beginPath(); c.ellipse(-w * .08, h * .18, w * .32, h * .3, 0, 0, 7); c.fill(); c.strokeStyle = '#8a5230'; c.lineWidth = 6; c.stroke();
      c.fillStyle = lin(c, w * .5, 0, w, h, [[0, '#b99571'], [1, '#8a6748']]); c.beginPath(); c.moveTo(w, h * .16); c.quadraticCurveTo(w * .8, h * .34, w * .52, h * .74); c.lineTo(w, h); c.fill();
      c.fillStyle = '#3a2015'; c.beginPath(); c.moveTo(0, h * .84); c.quadraticCurveTo(w * .4, h * .72, w, h * .9); c.lineTo(w, h); c.lineTo(0, h); c.fill();
      c.fillStyle = '#a86a4a'; c.beginPath(); c.moveTo(w * .05, h * .74); c.quadraticCurveTo(w * .12, h * .52, w * .34, h * .4); c.lineTo(w * .4, h * .66); c.quadraticCurveTo(w * .3, h * .74, w * .17, h * .8); c.fill();
      W(c, w * .33, h * .228, () => { c.rotate(.12); const pw = w * .272, ph = pw * 2.04; [.36, .5, .63, .75].forEach((q, i) => { fillRR(c, pw - 10, ph * q - 14, 26 - i * 2, 28, 12, '#a86a4a'); }); M.phone(c, 0, 0, pw, ph); fillRR(c, -13, ph * .5, 24, 88, 12, '#b0714f'); });
    } else if (kind === 2) {
      c.fillStyle = lin(c, 0, 0, w, h, [[0, '#f2c99a'], [1, '#d99d63']]); c.fillRect(0, 0, w, h);
      c.fillStyle = '#e7d3b6'; c.fillRect(w * .62, 0, w * .4, h * .55); c.fillStyle = 'rgba(255,240,200,.9)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(w * (.45 + .06 * i), h * (.05 + .05 * M.rnd(i)), w * .008, 0, 7); c.fill(); }
      c.strokeStyle = '#6b6a68'; c.lineWidth = w * .009; c.beginPath(); c.moveTo(0, h * .33); c.lineTo(w * .32, h * .36); c.moveTo(w * .22, h * .36); c.lineTo(w * .15, h * .8); c.stroke();
      const k = h / 470; person(c, w * .81, h * .34, k * 1.02, '#e3b79c', '#33241e', '#1d5a3a', false); person(c, w * .49, h * .46, k * 1.18, '#b87f5a', '#1c1412', '#5a69ad', true);
      c.strokeStyle = 'rgba(250,250,250,.9)'; c.lineWidth = 3 * k; [-30, 30].forEach(d => { c.beginPath(); c.arc(w * .49 + d * k, h * .46, 23 * k, 0, 7); c.stroke(); });
    } else {
      c.fillStyle = lin(c, 0, 0, w, 0, [[0, '#6d6f5c'], [1, '#a3a28a']]); c.fillRect(0, 0, w, h); c.fillStyle = '#7a4f3f'; [.2, .42, .72].forEach((x, i) => c.fillRect(w * x, 0, w * .03, h * (.8 - i * .1))); c.fillRect(w * .16, h * .3, w * .8, h * .06);
      W(c, w * .27, h * .27, () => { c.rotate(-.13); M.phone(c, 0, 0, w * .27, w * .55); }); c.fillStyle = '#b57d60'; c.beginPath(); c.moveTo(w * .58, h); c.quadraticCurveTo(w * .62, h * .76, w * .8, h * .82); c.lineTo(w * .9, h); c.fill();
    }
  };
  /** Photo whose edges melt into drifting colour. f: 0 sharp edge … 1 dissolved. */
  M.feathered = (c, env, w, h, t, kind, img, edge, amt = 1, seed = 3, off = [0, 0, w, h]) => {
    M.aura(c, w, h, t * 1.3, M.AURA.warm, seed);
    const b = M.buffer('feather' + kind, 1280, 720, env, x => {
      x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip(); x.translate(off[0], off[1]); M.photo(x, off[2], off[3], kind, img); x.restore();
      x.globalCompositeOperation = 'destination-in'; x.filter = `blur(${edge * .62 * env.s}px)`; x.fillStyle = `rgba(0,0,0,${amt})`; rr(x, edge, edge, w - edge * 2, h - edge * 2, 24); x.fill(); x.filter = 'none';
    });
    c.drawImage(b, 0, 0, w * env.s, h * env.s, 0, 0, w, h);
  };

  /* ================= tiles: every one draws in its own box from 0,0 ================= */
  const tile = M.tile = {};
  tile.fan = (c, w, h, t, p, env) => { M.aura(c, w, h, t * 1.2, M.AURA.mint, 5); const z = inv(w, 620, 1250), k = lerp(.8, 1, z); M.glassFan(c, env, lerp(w * .455, 594, z), lerp(735, 900, z), k, t); };
  tile.typeLabel = (c, w, h, t, p) => {
    c.fillStyle = T.forest; c.fillRect(0, 0, w, h); const q = settle(t);
    text(c, p.typeLabel, 36, 43, { size: 16, color: T.lime, alpha: clamp(t * 8) });
    c.strokeStyle = 'rgba(208,255,151,.14)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 77.5); c.lineTo(212 * (1 - q), 77.5); c.moveTo(212.5, 0); c.lineTo(212.5, h * (1 - q)); c.stroke();
    text(c, p.typeface, w - 41 + 90 * settle(t - .04), 201, { size: 85, weight: 400, ls: -.0235, color: T.lime, align: 'right' });
  };
  tile.echo = (c, w, h, t, p) => { // t: seconds since the big letter arrives
    c.fillStyle = T.forest; c.fillRect(0, 0, w, h);
    const oy = h - 468, sx = w / 622, wt = [300, 400, 500, 600], x0 = [24, 111, 201, 279], x1 = [86, 172, 254, 377], nm = ['Light', 'Regular', 'Medium', 'SemiBold'];
    const st = q => ({ size: 510, weight: q, color: T.lime }), q = settle(t - .16);
    const vert = (x, s) => W(c, x, oy + 14 + tw(c, s, { size: 11 }), () => { c.rotate(-Math.PI / 2); text(c, s, 0, 0, { size: 11, color: T.lime, alpha: .2 }); });
    const sq = h < 460 ? lerp(.76, 1, clamp((h - 228) / 232)) : 1; c.save(); c.translate(w * (1 - sq) * .5, h * (1 - sq)); c.scale(sx * sq, sq);
    for (let i = 3; i >= 0; i--) {
      const z = settle(t - .2 - i * .03); if (z >= 1) continue; const a = x0[i] + (404 - x0[i]) * z, b = x1[i] + (404 - x1[i]) * z;
      c.save(); c.beginPath(); c.rect(a - 4, -9, Math.max(0, b - a + 4), h + 20); c.clip(); text(c, p.letter, a - 18, oy + 478, st(wt[i])); c.restore();
      c.strokeStyle = 'rgba(208,255,151,.09)'; c.lineWidth = 1; c.beginPath(); c.moveTo(b + .5, 0); c.lineTo(b + .5, h); c.stroke(); vert(b - 14, p.typeface + ' ' + nm[i]);
    }
    text(c, p.letter, lerp(382, 150, q) + 120 * settle(t), oy + 482, st(800)); vert(606, p.typeface + ' Bold'); c.restore();
  };
  tile.logo = (c, w, h, t, p) => {
    c.fillStyle = lin(c, 0, 0, 0, h, [[0, '#1d211e'], [1, '#1a1f1b']]); c.fillRect(0, 0, w, h);
    const st = { size: 72, weight: 700, ls: -.055, style: 'italic' }, name = p.brand || T.brand, nw = tw(c, name, st), full = 58 + 28 + nw, x = (w - full) / 2 - 90 * inv(h, 224, 464), y = h / 2 - 32, q = 1 - settle(t);
    c.save(); c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 1; c.setLineDash([3, 3]); [x, x + 62, x + 82, x + full].forEach(v => { c.beginPath(); c.moveTo(v + .5, 0); c.lineTo(v + .5, h * q); c.stroke(); }); [y, y + 64].forEach(v => { c.beginPath(); c.moveTo(0, v + .5); c.lineTo(w * q, v + .5); c.stroke(); }); c.restore();
    if (p.logo) { M.lockup(c, x, y, 64, p); return; }
    const m = settle(t - .04); c.save(); c.globalAlpha = 1 - m; M.mark(c, x + lerp(full / 2 - 30, 0, 1 - settle(t - .16)), y + 3, 58); c.restore();
    [...name].forEach((ch, i) => { const d = t - .2 - i * .025; if (d > 0) text(c, ch, x + 84 + tw(c, name.slice(0, i), st) + (i ? st.ls * st.size : 0) + 22 * settle(d), y + 54, Object.assign({ alpha: clamp(d * 14) }, st)); });
  };
  const COUNT = [[0, .62], [.067, .6637], [.1, .679], [.167, .71], [.2, .726], [.267, .7727], [.333, .804], [.467, .8817], [.567, .928], [.667, .9907], [.767, 1]];
  tile.counter = (c, w, h, t, p) => {
    c.fillStyle = '#f3f3ee'; c.fillRect(0, 0, w, h); const k = w / 344, z = keys([[0, 1.1], [.1, 1], [2, 1]], t);
    c.save(); c.translate(0, h - 248); c.strokeStyle = 'rgba(0,0,0,.05)'; [.32, .66].forEach(x => { c.beginPath(); c.moveTo(w * x, 0); c.lineTo(w * x, h); c.stroke(); });
    const n = t - .47; if (n > 0) { const e = settle(n), g = lerp(24, 7, clamp(n * 4)); c.save(); c.globalAlpha *= clamp(n * 12); c.shadowColor = '#7be07f'; c.shadowBlur = g; fillRR(c, 34 * k, 29 - 40 * e, 274 * k, 44, 7, lin(c, 34, 0, 308 * k, 0, [[0, '#5fd873'], [.06, '#18c761'], [.94, '#18c761'], [1, '#5fd873']])); c.shadowBlur = 0; text(c, p.payName, 51 * k, 57 - 40 * e, { size: 16.5 }); text(c, p.payAmount, 284 * k, 57 - 40 * e, { size: 15, align: 'right' }); c.restore(); }
    fillRR(c, 34 * k, 93, 274 * k * z, 132, 10, '#fff'); const v = keys(COUNT, t) * p.count; text(c, (p.countPrefix || '') + Math.round(v).toLocaleString('en-US') + p.countSuffix, 46 * k, 176, { size: 46.9, weight: 300, ls: -.08, color: '#2b322c' }); text(c, p.countSub, 46 * k, 204, { size: 11.5, ls: .06, color: '#6c736c' }); c.restore();
  };
  M.icon = (c, kind, x, y, s, col, lw = 2.2) => {
    c.save(); c.translate(x, y); c.scale(s / 40, s / 40); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath();
    if (kind === 'bars') { c.moveTo(-19, 16); c.lineTo(19, 16); c.rect(-15, 4, 9, 12); c.rect(-6, -5, 9, 21); c.rect(3, -15, 9, 31); }
    if (kind === 'headset') { c.arc(0, -2, 14, Math.PI, 0); c.rect(-17, -2, 7, 11); c.rect(10, -2, 7, 11); c.moveTo(14, 9); c.lineTo(14, 13); c.lineTo(5, 13); }
    if (kind === 'note') { c.moveTo(-18, -9); c.quadraticCurveTo(-9, -4, 0, -9); c.quadraticCurveTo(9, -13, 18, -9); c.lineTo(18, 9); c.quadraticCurveTo(9, 5, 0, 9); c.quadraticCurveTo(-9, 13, -18, 9); c.closePath(); c.moveTo(5, 0); c.arc(0, 0, 5, 0, 7); c.moveTo(-11, -3); c.lineTo(-11, 3); c.moveTo(11, -3); c.lineTo(11, 3); }
    c.stroke(); c.restore();
  };
  tile.icon = (c, w, h, t, p) => {
    M.aura(c, w, h, t * .9 + 2, M.AURA.lime, 11); const cx = w / 2, cy = h * .487, k = w / 344;
    const s = keys([[0, 0], [.07, .02], [.13, .07], [.17, .4], [.2, .8], [.23, .93], [.27, .98], [.35, 1.02], [.45, 1]], t), g = 1 - settle(t - .04);
    [['headset', -119], ['note', 115]].forEach(a => { c.save(); c.globalAlpha = .5 * g; const r = 33 * (.5 + .5 * g) * k; fillRR(c, cx - r, cy + a[1] * k - r, r * 2, r * 2, 15, 'rgba(120,170,90,.28)'); M.icon(c, a[0], cx, cy + a[1] * k, 38 * k * (.5 + .5 * g), 'rgba(60,90,50,.75)', 2); c.restore(); });
    W(c, cx, cy, () => { c.scale(s * k, s * k); c.shadowColor = 'rgba(230,250,170,.8)'; c.shadowBlur = 16; fillRR(c, -57, -57, 114, 114, 24, '#073f1a'); c.shadowBlur = 0; c.save(); rr(c, -57, -57, 114, 114, 24); c.clip(); c.filter = `blur(${7 * c.getTransform().a / Math.max(s, .01)}px)`; c.fillStyle = 'rgba(166,216,140,.75)'; c.beginPath(); c.ellipse(6, -62, 62, 20, 0, 0, 7); c.fill(); c.restore(); c.fillStyle = lin(c, 0, 0, 0, 57, [[0, 'rgba(10,95,40,0)'], [1, 'rgba(20,110,50,.7)']]); rr(c, -57, -57, 114, 114, 24); c.fill(); M.icon(c, p.icon || 'bars', 0, 0, 50, T.lime, 2.4); });
  };
  tile.phone = (c, w, h, t, p, env) => M.feathered(c, env, w, h, t, 1, p.image2, 26, 1, 3, [(w - 472) / 2, (h - 690) / 2, 472, 690]);
  tile.dock = (c, w, h, t, p) => {
    c.fillStyle = lin(c, 0, 0, w * .2, h, [[0, '#0b5029'], [.55, '#0d572e'], [1, '#377840']]); c.fillRect(0, 0, w, h);
    const q = lerp(1, 0, 1 - settle(t - .1)), px = 58 + 0 * q; rr(c, px, 86, w, 132, 38); c.fillStyle = 'rgba(70,130,64,.4)'; c.fill(); c.strokeStyle = 'rgba(190,230,150,.09)'; c.stroke();
    const app = keys([[0, 0], [.65, 0], [.68, .06], [.74, .55], [.79, .9], [.86, 1.05], [.98, 1]], t), hop = keys([[0, 0], [.87, 0], [.94, -20], [1.0, -37], [1.07, -37.5], [1.13, -36], [1.2, -22], [1.27, -8], [1.33, -1], [1.45, 0]], t);
    const s0 = i => keys([[0, 0], [.12 + i * .07, 0], [.16 + i * .07, .3], [.21 + i * .07, .75], [.27 + i * .07, 1.04], [.37 + i * .07, 1]], t), step = 101, y = 152, xs = i => 122 + step * i;
    const ic = (x, yy, s, fn) => { if (s > .01) W(c, x, yy, () => { c.scale(s, s); fn(); }); }, open = clamp(app);
    ic(xs(0) + 14 * (1 - open), y, s0(0), () => { fillRR(c, -42, -42, 84, 84, 19, '#fff'); text(c, p.day, 0, -17, { size: 17, weight: 700, color: '#d31430', align: 'center' }); text(c, p.date, 0, 27, { size: 50, weight: 300, color: '#222', align: 'center' }); });
    ic(xs(1), y + hop, app, () => { fillRR(c, -43, -43, 86, 86, 19, '#fff'); if (p.logo) M.cover(c, p.logo, -26, -26, 52, 52); else M.mark(c, -23, -23, 46); });
    ic(lerp(xs(1) + 22, xs(2), open), y, s0(1), () => { fillRR(c, -42, -42, 84, 84, 19, '#1c1d1f'); c.fillStyle = '#fdfdfd'; c.beginPath(); c.arc(0, 0, 37, 0, 7); c.fill(); for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; text(c, String(i), Math.sin(a) * 28.5, -Math.cos(a) * 28.5 + 3.6, { size: 9.5, weight: 500, color: '#111', align: 'center' }); } c.lineCap = 'round'; const hand = (a, l, wd, col) => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(-Math.sin(a) * 5, Math.cos(a) * 5); c.lineTo(Math.sin(a) * l, -Math.cos(a) * l); c.stroke(); }; hand(-1.02, 19, 3, '#111'); hand(1.0, 28, 2.4, '#111'); hand(Math.PI + t * .105, 31, 1.3, '#f29a1f'); });
    ic(lerp(xs(2) + 18, xs(3), open), y, s0(2), () => { fillRR(c, -42, -42, 84, 84, 19, lin(c, 0, -42, 0, 42, [[0, '#d4d5d8'], [1, '#97999d']])); c.save(); c.rotate(t * .25); c.strokeStyle = '#46484c'; c.lineWidth = 6; c.setLineDash([3.2, 2.4]); c.beginPath(); c.arc(0, 0, 33, 0, 7); c.stroke(); c.setLineDash([]); c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.stroke(); c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(0, 0); c.lineTo(Math.cos(i * 2.094) * 25, Math.sin(i * 2.094) * 25); } c.stroke(); c.fillStyle = '#46484c'; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); c.restore(); });
  };
  const slab = (c, x, y, seed) => W(c, x, y, () => { // a standing glass bank card
    c.fillStyle = lin(c, 0, 0, 60, 300, [[0, '#a8bcae'], [.5, '#5e8a6c'], [1, '#2f5b41']]); poly(c, [[0, 8], [36, 26], [150, 400], [106, 400]]); c.fill();
    c.strokeStyle = 'rgba(230,245,230,.75)'; c.lineWidth = 1.6; [[4, 10, 112, 400], [35, 26, 149, 400]].forEach(l => { c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.stroke(); });
    c.save(); poly(c, [[0, 6], [400, -2], [500, 400], [150, 400], [36, 26]]); c.clip(); c.fillStyle = lin(c, 40, 0, 330, 260, [[0, '#dfeee2'], [.3, '#d9efb4'], [.6, '#c9e23c'], [1, '#d9df14']]); c.fillRect(0, -10, 600, 500);
    [[150, 110, 90, '#7fae3f'], [250, 190, 80, '#5f9c5a'], [110, 40, 70, '#e9f6ee'], [300, 90, 90, '#f0f08a']].forEach((b, i) => { c.fillStyle = rad(c, b[0] + seed * 10 * i, b[1], 0, b[2], [[0, rgba(b[3], .85)], [1, rgba(b[3], 0)]]); c.fillRect(0, -10, 600, 500); });
    c.fillStyle = 'rgba(235,248,238,.75)'; poly(c, [[0, 6], [400, -2], [404, 20], [36, 28]]); c.fill(); c.restore();
    W(c, 128, 88, () => { c.transform(1, .06, .28, 1, 0, 0); fillRR(c, 0, 0, 84, 62, 9, lin(c, 0, 0, 84, 62, [[0, '#f0f5ec'], [1, '#b4c0ae']])); c.strokeStyle = '#7c8878'; c.lineWidth = 1.5; rr(c, 28, 19, 28, 24, 5); c.stroke(); c.beginPath();[[0, 20, 28, 24], [0, 42, 28, 38], [84, 20, 56, 24], [84, 42, 56, 38]].forEach(l => { c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); }); c.moveTo(42, 0); c.lineTo(42, 19); c.moveTo(42, 62); c.lineTo(42, 43); c.stroke(); });
  });
  tile.cards = (c, w, h, t, p) => {
    c.fillStyle = lin(c, 0, 0, 0, h, [[0, '#262928'], [1, '#1b201d']]); c.fillRect(0, 0, w, h); const oy = h - 368;
    slab(c, 86, oy + 212 + 260 * settle(t - .12), 1); slab(c, 152, oy + 108 + 240 * settle(t), 0);
    const a = keys([[0, 0], [.36, 0], [.4, .5], [.46, .92], [.56, 1.03], [.66, 1]], t);
    if (a > .02) W(c, 115, oy + 193, () => { c.scale(a, a); M.frost(c, -32, -32, 64, 64, 8, 7); rr(c, -32, -32, 64, 64, 8); c.fillStyle = 'rgba(34,58,38,.72)'; c.fill(); c.strokeStyle = 'rgba(230,250,200,.24)'; c.stroke(); text(c, p.network, 0, 6, { size: 17, weight: 800, style: 'italic', ls: -.03, align: 'center' }); });
    const b = keys([[0, 0], [.7, 0], [.74, .3], [.8, .5], [.87, .8], [.93, .93], [1.03, 1]], t);
    if (b > .02) { const cw = 246 * b, ch = 58 * Math.min(1, .35 + .65 * b), x = lerp(158, 92, b), y = oy + 116 - ch / 2; M.glassChip(c, x, y, cw, ch, { title: p.cardName, sub: p.cardNo, fill: 'rgba(92,104,70,.55)', alpha: clamp(b * 2 - 1) }); }
  };
  tile.people = (c, w, h, t, p, env, chip = 1) => { M.photo(c, w, h, 2, p.image3); if (chip > .02) { const k = w / 680; c.save(); c.globalAlpha *= chip; M.glassChip(c, 44 * k, h - 115 * k, 240 * k, 62 * k, { title: p.cardName, sub: p.cardNo, dark: true, chev: true, fill: 'rgba(140,150,120,.42)' }); c.restore(); } };
  tile.shelf = (c, w, h, t, p) => M.photo(c, w, h, 3, p.image4);
  tile.cta = (c, w, h, t, p) => {
    c.fillStyle = lin(c, 0, 0, w, h, [[0, '#d3ff9b'], [.5, '#c9ff8e'], [1, '#d6ffa4']]); c.fillRect(0, 0, w, h); const st = { size: 24.2, weight: 400 }, nw = tw(c, p.button, st), full = nw + 28 + 78;
    const s = keys([[0, 0], [.1, 0], [.14, .3], [.2, .8], [.27, 1.04], [.35, 1]], t), o = 1 - settle(t - .4), bw = lerp(66, full, o), k = Math.min(1, w / 362) * s, cy = h / 2, r = 10;
    if (k > .01) W(c, w / 2, cy, () => {
      c.scale(k, k); const x = -bw / 2; c.shadowColor = 'rgba(40,60,10,.3)'; c.shadowBlur = 9; c.shadowOffsetY = 3; fillRR(c, x, -33, bw, 66, r, lin(c, 0, -33, 0, 33, [[0, '#050603'], [.6, '#0a0b06'], [1, '#2b2c1d']])); c.shadowColor = 'transparent';
      fillRR(c, bw / 2 - 59, -26, 52, 52, 8, '#cfff95'); c.strokeStyle = '#111'; c.lineWidth = 2; c.beginPath(); const ax = bw / 2 - 33; c.moveTo(ax - 9, 9); c.lineTo(ax + 9, -9); c.moveTo(ax - 5, -9); c.lineTo(ax + 9, -9); c.lineTo(ax + 9, 5); c.stroke();
      c.save(); c.beginPath(); c.rect(x, -33, Math.max(0, bw - 62), 66); c.clip(); M.layout(c, p.button, st).forEach((wd, i) => { const d = t - .5 - i * .1; if (d > 0) text(c, wd.s, x + 26 + wd.x, 8 + 24 * settle(d), Object.assign({ alpha: clamp(d * 9) }, st)); }); c.restore();
    });
  };
  const STAT = [[0, .828], [.07, .861], [.13, .906], [.2, .917], [.3, .956], [.4, .972], [.5, .983], [.63, .994], [.85, 1]];
  tile.stat = (c, w, h, t, p) => {
    c.fillStyle = '#f2bc52'; c.fillRect(0, 0, w, h); c.save(); c.shadowColor = '#f0a133'; c.shadowBlur = 22; fillRR(c, 12, 12, w - 24, h - 24, 12, '#f0a133'); fillRR(c, 10, 10, w - 20, h - 20, 12, '#f0a133'); c.restore();
    text(c, Math.round(keys(STAT, t) * p.stat) + p.statSuffix, 29, 77, { size: 66.8, weight: 400, ls: .004, color: '#16150c' }); text(c, p.statLabel, 30, 111 + 10 * settle(t - .5), { size: 17, color: '#241d08', alpha: clamp((t - .5) * 6) });
  };
  tile.palette = (c, w, h, t, p) => {
    const cols = String(p.colors).split(',').map(s => s.trim()).filter(Boolean), n = cols.length, fin = n === 7 ? [0, .104, .211, .318, .424, .547, .77, 1] : null;
    let e = 0; const ws = cols.map((_, i) => { const a = i === 0 ? 1 : 1 - settle(t - (i - 1) * .066); return Math.max(0, a); }), born = ws.filter(v => v > 0).length, k = clamp(t - (n - 1) * .066, 0, .3) / .3;
    const wide = cols.map((_, i) => ws[i] * (i === born - 1 ? 2.6 : i === born - 2 ? 1.5 : 1)), sum = wide.reduce((a, b) => a + b, 0) || 1; let x = 0;
    cols.forEach((col, i) => { let nx = x + wide[i] / sum; if (i === n - 1) nx = 1; const a = fin ? lerp(e, fin[i], E.outCubic(k)) : e, b = fin ? lerp(nx, fin[i + 1], E.outCubic(k)) : nx; c.fillStyle = col; c.fillRect(a * w, 0, (b - a) * w + 1, h); x = nx; e = nx; });
  };
  const UP = [[0, .6216], [.05, .6497], [.12, .7648], [.2, .87], [.3, .98], [.42, .993], [.6, 1]];
  const glassTone = (c, x0, y0, x1, y1) => lin(c, x0, y0, x1, y1, [[0, '#d8f08e'], [.25, '#8fd04c'], [.5, '#d7f27a'], [.75, '#6dc244'], [1, '#2f8f35']]);
  M.bag = (c, x, y, k) => W(c, x, y, () => {
    c.scale(k, k);
    c.save(); c.transform(1, .19, 0, 1, 0, 0); fillRR(c, -96, 2, 180, 150, 10, lin(c, -96, 0, 90, 150, [[0, '#a8dc52'], [.5, '#c6e85c'], [1, '#6fbf3a']])); rr(c, -96, 2, 180, 150, 10); c.strokeStyle = 'rgba(240,255,200,.8)'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(4, 45, 24, 0, 7); c.arc(34, 45, 24, 0, 7); c.strokeStyle = 'rgba(70,140,40,.45)'; c.lineWidth = 3; c.stroke(); text(c, '5678 90', -92, 116, { size: 21, weight: 600, ls: .06, color: 'rgba(80,130,40,.75)' }); c.restore();
    const strap = (ox, oy, a) => { c.beginPath(); c.moveTo(78 + ox, 150 + oy); c.bezierCurveTo(80 + ox, 20 + oy, 178 + ox, 0 + oy, 184 + ox, 128 + oy); c.strokeStyle = a ? '#4fae3a' : '#7fca55'; c.lineWidth = 15; c.stroke(); c.strokeStyle = '#d5f58c'; c.lineWidth = 9; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.4; c.stroke(); };
    strap(22, -14, 1);
    c.fillStyle = lin(c, 0, 110, 90, 400, [[0, '#6fbf46'], [.5, '#2c7a2c'], [1, '#145a24']]); poly(c, [[22, 116], [76, 108], [70, 420], [-6, 420]]); c.fill(); c.fillStyle = 'rgba(200,240,130,.5)'; poly(c, [[44, 114], [58, 111], [44, 420], [22, 420]]); c.fill();
    c.fillStyle = lin(c, 76, 108, 260, 380, [[0, '#cde7a6'], [.25, '#e9f7cf'], [.5, '#d8ef8f'], [.75, '#dff04a'], [1, '#55b944']]); poly(c, [[76, 108], [300, 122], [300, 420], [70, 420]]); c.fill();
    c.fillStyle = rad(c, 250, 330, 0, 120, [[0, 'rgba(40,150,60,.75)'], [1, 'rgba(40,150,60,0)']]); c.fillRect(74, 108, 230, 300); c.fillStyle = rad(c, 160, 300, 0, 90, [[0, 'rgba(236,244,60,.8)'], [1, 'rgba(236,244,60,0)']]); c.fillRect(74, 108, 230, 300);
    c.strokeStyle = 'rgba(250,255,235,.95)'; c.lineWidth = 3; c.beginPath(); c.moveTo(76, 108); c.lineTo(70, 420); c.moveTo(76, 108); c.lineTo(300, 122); c.stroke();
    strap(0, 0, 0);[[82, 140], [186, 130]].forEach(q => { c.fillStyle = '#5aa53d'; c.beginPath(); c.arc(q[0], q[1] + 6, 9, 0, 7); c.fill(); c.strokeStyle = '#ecffc8'; c.lineWidth = 2; c.stroke(); });
    c.fillStyle = glassTone(c, -10, 280, 70, 380); c.beginPath(); c.ellipse(27, 332, 36, 43, -.12, 0, 7); c.fill(); c.strokeStyle = '#e9ffc0'; c.lineWidth = 3; c.stroke(); c.beginPath(); c.ellipse(27, 332, 27, 33, -.12, 0, 7); c.strokeStyle = 'rgba(60,130,40,.55)'; c.stroke(); text(c, '$', 27, 350, { size: 48, weight: 700, color: '#eaffc4', align: 'center' });
  });
  tile.uptime = (c, w, h, t, p) => {
    c.fillStyle = T.forest; c.fillRect(0, 0, w, h); M.bag(c, 26, h - 330 + 8, .9); const full = h > 560;
    if (full) { text(c, (keys(UP, t - .1) * p.uptime).toFixed(1) + '%', 28, 90, { size: 65.4, weight: 400, ls: -.005, alpha: clamp((t - .06) * 9) }); String(p.uptimeLabel).split('|').forEach((l, i) => text(c, l.trim(), 26, 131 + i * 25 + 12 * settle(t - .22 - i * .08), { size: 17, color: '#2fcf63', alpha: clamp((t - .22 - i * .08) * 7) })); }
  };
  M.arch = (c, x, y, k) => W(c, x, y, () => {
    c.scale(k, k);
    c.beginPath(); c.moveTo(20, 262); c.bezierCurveTo(24, 110, 70, 18, 146, 18); c.bezierCurveTo(226, 18, 278, 118, 286, 262); c.strokeStyle = '#5fb637'; c.lineWidth = 46; c.stroke(); c.strokeStyle = lin(c, 0, 0, 280, 260, [[0, '#e6f98e'], [.3, '#9adf5a'], [.55, '#e6f26a'], [1, '#7fd35c']]); c.lineWidth = 38; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.save(); c.translate(-9, -6); c.stroke(); c.restore(); c.strokeStyle = 'rgba(70,150,40,.4)'; c.save(); c.translate(9, 8); c.stroke(); c.restore();
    c.fillStyle = lin(c, -20, 0, 300, 0, [[0, '#7fbf2f'], [.3, '#d6ea42'], [.6, '#6abf3a'], [1, '#b9dc50']]); c.beginPath(); c.ellipse(140, 262, 178, 32, 0, 0, Math.PI); c.lineTo(-38, 360); c.lineTo(318, 360); c.lineTo(318, 262); c.fill(); c.fillStyle = lin(c, 0, 230, 0, 296, [[0, '#eef7e6'], [1, '#c3e59a']]); c.beginPath(); c.ellipse(140, 262, 178, 32, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.stroke(); c.strokeStyle = 'rgba(110,170,40,.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(140, 300, 178, 32, 0, 0, Math.PI); c.stroke();
    W(c, 160, 190, () => { c.rotate(.06); fillRR(c, -50, -58, 104, 112, 18, lin(c, -50, -58, 54, 54, [[0, '#7fd9a0'], [.4, '#dff07a'], [.7, '#79cf6a'], [1, '#c8ee72']])); rr(c, -50, -58, 104, 112, 18); c.strokeStyle = 'rgba(60,130,60,.7)'; c.lineWidth = 3; c.stroke(); rr(c, -46, -54, 96, 104, 15); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(2, -20, 16, 0, 7); c.fill(); c.beginPath(); c.ellipse(2, 24, 29, 21, 0, Math.PI, 0); c.fill(); });
    c.fillStyle = lin(c, 170, 210, 240, 280, [[0, '#c9ee74'], [1, '#58b63d']]); c.beginPath(); c.arc(208, 240, 29, 0, 7); c.fill(); c.strokeStyle = '#eeffcc'; c.lineWidth = 3; c.stroke(); c.lineWidth = 6.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(195, 241); c.lineTo(205, 251); c.lineTo(222, 230); c.stroke();
  });
  tile.poster = (c, w, h, t, p) => {
    c.fillStyle = lin(c, 0, 0, 0, h, [[0, '#f7feee'], [1, '#fbfdf8']]); c.fillRect(0, 0, w, h); const sx = 22;
    M.lockup(c, sx + 9, 25, 19, p, '#1b201c'); M.arch(c, 6, 340, 1.06);
    const st = { size: 35.6, weight: 400, ls: -.014, color: '#15180f' }; let n = 0; String(p.posterTitle).split('|').forEach((l, j) => M.layout(c, l.trim(), st).forEach(wd => { const d = t - .16 - n++ * .07; if (d > 0) text(c, wd.s, 20 + wd.x, 109 + j * 36 + 18 * settle(d), Object.assign({ alpha: clamp(d * 10) }, st)); }));
    const d = t - .3, pw = tw(c, p.posterDate, { size: 14, weight: 500 }) + 14; if (d > 0) { c.save(); c.beginPath(); c.rect(22, 170, (pw + 4) * (1 - settle(d)), 40); c.clip(); fillRR(c, 24, 177, pw, 28, 7, '#14b65b'); text(c, p.posterDate, 31, 196, { size: 14, weight: 500 }); c.restore(); }
    if (t > .42) text(c, p.posterCta, 28, 226, { size: 9.8, weight: 500, color: '#1b201c', alpha: clamp((t - .42) * 8) });
  };

  /* ================= the montage ================= */
  const box = (c, r, fn, bg = '#000') => { const w = r[2] - r[0], h = r[3] - r[1]; if (w < 2 || h < 2) return; c.save(); rr(c, r[0], r[1], w, h, 14); c.clip(); c.fillStyle = bg; c.fillRect(r[0], r[1], w, h); c.translate(r[0], r[1]); fn(w, h); c.restore(); };
  const DEF = {
    brand: T.brand, typeLabel: 'Primary Typeface', typeface: 'DM Sans', letter: 'a', count: 3000, countPrefix: '', countSuffix: 'K', countSub: '76567 1726276', payName: 'Sam Rivera', payAmount: '+2000 USD', day: 'MON', date: '6', network: 'Card',
    cardName: 'Everyday card', cardNo: 'XXXX XXXX XXXX 8080', button: 'Book a Demo', stat: 180, statSuffix: '+', statLabel: 'Payment Modes', uptime: 99.9, uptimeLabel: 'Uptime so your revenue | never sleeps', colors: '#054a25, #d0ff97, #2de1ed, #d83871, #1c211d, #0dc45d, #f7ae1c',
    posterTitle: 'Building Credit | Products', posterDate: 'May 17th  | 3:30 PM  | BLR', posterCta: 'RSVP NOW', image1: null, image2: null, image3: null, image4: null, logo: null
  };
  const fr = tab => F => keys(tab, F);
  const A = {
    fan: fr([[276, 16, 16, 1266, 706], [285, 16, 16, 1266, 706], [286, 16, 16, 1250, 706], [287, 16, 16, 1216, 706], [288, 16, 16, 824, 706], [289, 16, 16, 736, 706], [290, 16, 16, 670, 706], [292, 16, 16, 654, 706], [293, 16, 16, 636, 706], [294, 16, 16, 632, 706], [335, 16, 16, 632, 706], [336, 16, 16, 630, 706], [338, 16, 16, 622, 706], [340, 16, 16, 616, 706], [341, 16, 16, 598, 676], [342, 16, 16, 576, 642]]),
    top: fr([[286, 1262, 16, 1290, 450], [287, 1228, 16, 1290, 450], [288, 836, 16, 1280, 450], [289, 748, 16, 1272, 450], [290, 684, 16, 1268, 450], [292, 668, 16, 1266, 450], [294, 646, 16, 1266, 450], [301, 646, 16, 1266, 450], [302, 646, 16, 1266, 446], [304, 646, 16, 1266, 440], [305, 646, 16, 1266, 416], [306, 646, 16, 1266, 304], [307, 646, 16, 1266, 240], [308, 646, 16, 1266, 232], [310, 646, 16, 1266, 226], [312, 644, 16, 1266, 224], [335, 644, 16, 1264, 226], [336, 642, 16, 1264, 240], [337, 640, 16, 1264, 252], [338, 634, 16, 1242, 294], [340, 628, 16, 1234, 328], [341, 610, 16, 1206, 464], [342, 590, 16, 1176, 624]]),
    low: F => { const t = A.top(F); return [t[0], t[3] + 14, t[2], 706]; }
  };
  const B = {
    count: fr([[342, 16, -200, 576, -10], [343, 16, 16, 408, 348], [344, 16, 16, 392, 320], [346, 16, 16, 376, 290], [347, 16, 16, 372, 284], [348, 16, 16, 364, 272], [349, 16, 16, 366, 268], [350, 16, 16, 364, 266], [353, 16, 16, 360, 264], [377, 16, 16, 360, 264], [378, 16, 16, 356, 264], [379, 16, 16, 350, 264], [380, 16, 16, 342, 264], [382, 16, 16, 320, 264], [383, 16, 16, 302, 264]]),
    icon: F => { const q = B.count(F); return [16, q[3] + 14, q[2], 706]; },
    mid: fr([[343, 422, 16, 918, 706], [344, 406, 16, 892, 706], [346, 390, 16, 866, 706], [347, 384, 16, 862, 706], [348, 378, 16, 850, 706], [349, 376, 16, 848, 706], [351, 374, 16, 844, 706], [354, 374, 16, 846, 706], [377, 372, 16, 846, 706], [378, 370, 16, 848, 706], [379, 360, 16, 858, 706], [380, 356, 16, 866, 706], [382, 334, 16, 894, 706], [383, 314, 16, 918, 706], [384, 32, 16, 1230, 704], [385, 24, 16, 1248, 704], [386, 18, 16, 1258, 704], [389, 16, 16, 1266, 706], [392, 20, 18, 1262, 705], [394, 24, 20, 1256, 704], [396, 44, 34, 1236, 694], [397, 60, 42, 1222, 686], [398, 228, 144, 1052, 592], [401, 270, 168, 1010, 570], [402, 280, 174, 1002, 566], [403, 290, 180, 992, 560], [408, 300, 188, 980, 552]]),
    dock: fr([[343, 930, 16, 1266, 106], [344, 906, 16, 1266, 190], [346, 880, 16, 1266, 264], [347, 872, 16, 1266, 284], [348, 864, 16, 1266, 308], [349, 860, 16, 1266, 316], [350, 858, 16, 1266, 324], [377, 860, 16, 1266, 324], [378, 863, 16, 1266, 324], [379, 872, 16, 1266, 324], [380, 881, 16, 1266, 324], [382, 908, 16, 1266, 324], [383, 932, 16, 1266, 324]]),
    card: F => { const q = B.dock(F); return [q[0], q[3] + 14, 1266, 706]; }
  };
  const C = {
    up: fr([[408, 12, 700, 290, 708], [409, 12, 330, 290, 708], [410, 12, 140, 290, 708], [411, 12, 88, 290, 708], [413, 12, 40, 290, 708], [415, 12, 20, 290, 708], [418, 12, 14, 290, 708]]),
    shelf: fr([[400, 296, -170, 602, -4], [401, 298, -60, 604, 106], [402, 299, 8, 605, 168], [404, 300, 12, 608, 176], [408, 300, 12, 608, 178]]),
    cta: fr([[405, 796, 96, 797, 97], [406, 728, 64, 864, 128], [407, 648, 28, 946, 164], [408, 628, 16, 964, 172], [410, 620, 13, 972, 177], [412, 616, 12, 978, 178]]),
    stat: fr([[407, 298, 640, 548, 712], [408, 298, 588, 548, 712], [410, 298, 572, 548, 711], [414, 298, 564, 548, 710]]),
    pal: fr([[402, 560, 566, 562, 710], [403, 560, 566, 684, 710], [405, 560, 565, 898, 710], [406, 560, 564, 950, 710], [407, 560, 564, 960, 710], [408, 560, 563, 972, 710], [409, 560, 562, 976, 710], [411, 560, 562, 982, 710]]),
    post: fr([[408, 990, 14, 1268, 18], [409, 990, 14, 1268, 400], [410, 990, 14, 1268, 584], [411, 990, 14, 1268, 638], [413, 990, 14, 1268, 686], [416, 990, 14, 1268, 708]])
  };
  M.define({
    id: 'bento', name: 'Bento montage', group: 'Bento montage', at: '0:09 to 0:15', dur: 5.45, poster: .97, props: Object.assign({}, DEF),
    note: 'Three layouts and sixteen tiles in under six seconds. Tiles do not fade: each one is resized until it becomes part of the next layout. Every box position follows the reference frame by frame.',
    details: ['14 px corners, 14 px gaps', 'Counts run while tiles move', 'Photo melts into colour, then resolves', 'Slow glass drift throughout'],
    draw(c, t, p, env) {
      const F = 276 + t * 30, s = f => (F - f) / 30; c.fillStyle = '#000'; c.fillRect(0, 0, 1280, 720);
      if (F < 343) {
        box(c, A.fan(F), (w, h) => tile.fan(c, w, h, t, p, env));
        if (F >= 286) {
          box(c, A.top(F), (w, h) => { if (F < 307) W(c, 0, (h - 434) * .5, () => M.photo(c, 622, 434, 0, p.image1)); else tile.logo(c, w, h, s(307), p); });
          box(c, A.low(F), (w, h) => F < 304.5 ? tile.typeLabel(c, w, h, s(287), p) : tile.echo(c, w, h, s(305), p), T.forest);
        }
        if (F >= 338) box(c, [keys([[338, 1258], [340, 1250], [341, 1220], [342, 1190]], F), 16, 1264, 704], () => { }, '#1c211d');
        if (F >= 341) box(c, [16, keys([[341, 688], [342, 656]], F), A.fan(F)[2], 706], () => { }, '#b06d10');
      } else if (F < 384) {
        box(c, B.count(F), (w, h) => tile.counter(c, w, h, s(341), p)); box(c, B.icon(F), (w, h) => tile.icon(c, w, h, s(343.5), p));
        box(c, B.dock(F), (w, h) => tile.dock(c, w, h, s(341), p)); box(c, B.card(F), (w, h) => tile.cards(c, w, h, s(342), p));
        const m = inv(F, 376, 384); box(c, B.mid(F), (w, h) => M.feathered(c, env, w, h, t, 1, p.image2, 26 + 60 * m, 1 - .55 * m, 3, [(w - 472) / 2, (h - 690) / 2, 472, 690]));
      } else {
        const m = keys([[384, .35], [387, .75], [391, .93], [396, 1]], F), e = keys([[384, 190], [388, 110], [394, 30], [397, 0]], F);
        box(c, B.mid(F), (w, h) => { if (e > 1) { M.feathered(c, env, w, h, t, 2, p.image3, e, m, 3); if (F > 389) { const k = w / 680; c.save(); c.globalAlpha = inv(F, 389, 396); M.glassChip(c, 44 * k * .8, h - 115 * k * .75, 240 * k * .72, 62 * k * .72, { title: p.cardName, sub: p.cardNo, dark: true, chev: true }); c.restore(); } } else tile.people(c, w, h, t, p, env); });
        if (F > 400) box(c, C.shelf(F), (w, h) => tile.shelf(c, w, h, t, p)); if (F > 402) box(c, C.pal(F), (w, h) => tile.palette(c, w, h, s(402.5), p));
        if (F > 405) box(c, C.cta(F), (w, h) => tile.cta(c, w, h, s(405), p)); if (F > 407) box(c, C.stat(F), (w, h) => tile.stat(c, w, h, s(407), p));
        if (F > 408) { box(c, C.up(F), (w, h) => tile.uptime(c, w, h, s(414), p)); box(c, C.post(F), (w, h) => tile.poster(c, w, h, s(409), p)); }
      }
    }
  });

  /* ---------- each tile as its own clip ---------- */
  const single = (id, name, size, dur, keysUsed, note, details, fn, extra = {}) => M.define({
    id: 'tile-' + id, name, group: 'Bento tiles', at: extra.at || '0:09 to 0:15', dur, poster: extra.poster || .8, props: Object.assign({}, ...keysUsed.map(k => ({ [k]: DEF[k] })), { clear: false }), note, details,
    draw(c, t, p, env) {
      p = Object.assign({}, DEF, p); if (!p.clear) { c.fillStyle = '#0a0b0a'; c.fillRect(0, 0, 1280, 720); } const [w, h] = size, k = Math.min(1160 / w, 640 / h), q = extra.full ? 0 : keys([[0, .9], [.04, .95], [.08, .975], [.16, .992], [.28, 1]], t) * k;
      if (extra.full) { box(c, [16, 16, 1266, 706], (a, b) => fn(c, a, b, t, p, env)); return; }
      c.save(); c.translate(640, 360); c.scale(q, q); rr(c, -w / 2, -h / 2, w, h, 14); c.clip(); c.translate(-w / 2, -h / 2); fn(c, w, h, t, p, env); c.restore();
    }
  });
  single('glass-fan', 'Glass card fan', [1250, 690], 4, [], 'Cast-glass cards on a slow turntable over drifting pastel light.', ['Drawn once, reused 14 times', 'Turns 1.5° a second'], tile.fan, { full: true, poster: .3 });
  single('type', 'Typeface label', [622, 242], 2, ['typeLabel', 'typeface'], 'A quiet label, hairline guides, then the typeface name slides in large.', ['Guides draw from the corner'], tile.typeLabel);
  single('echo', 'Echoing letter', [622, 468], 2.2, ['letter', 'typeface'], 'A giant bold letter slides right and leaves a trail of lighter weights behind it, each cut by its own column.', ['Five weights', 'Barely visible vertical labels'], tile.echo);
  single('logo', 'Logo on guides', [622, 210], 2, ['brand', 'logo'], 'The mark appears centred, moves aside and pulls the name out letter by letter along dashed construction lines.', ['Dashed 3 px guides', '25 ms between letters'], tile.logo);
  single('counter', 'Counter with payment alert', [344, 248], 2.4, ['count', 'countPrefix', 'countSuffix', 'countSub', 'payName', 'payAmount'], 'The number climbs from 63% to 100% in just over a second while a glowing alert drops in above it.', ['Glow tightens as it lands'], tile.counter, { at: '0:11' });
  single('icon', 'Icon pop', [344, 428], 2.2, [], 'A dot swells into an app icon with a lit top edge. Two ghost icons sit above and below.', ['Overshoots by 2%'], tile.icon, { at: '0:11' });
  single('photo', 'Photo with melting edges', [472, 690], 3, ['image2'], 'The picture has no hard border: its edges dissolve into moving colour inside the tile.', ['26 px feather', 'Colour keeps drifting'], tile.phone, { at: '0:11' });
  single('dock', 'App joins the dock', [408, 308], 2.6, ['day', 'date', 'logo'], 'Icons pop in left to right, make room for one more, then the new app hops up and lands.', ['37 px hop', 'Clock hand ticks'], tile.dock, { at: '0:11 to 0:12' });
  single('cards', 'Bank cards and glass chips', [408, 368], 2.4, ['network', 'cardName', 'cardNo'], 'Two thick glass cards rise. A network badge pops, then a frosted chip unrolls with the card details.', ['Live blur behind the chips'], tile.cards, { at: '0:11 to 0:12' });
  single('dissolve', 'Colour dissolve between photos', [1250, 690], 2.6, ['image2', 'image3', 'cardName', 'cardNo'], 'One picture melts to pastel light and the next forms out of it.', ['No crossfade: the edges travel'], (c, w, h, t, p, env) => {
    if (t < .9) M.feathered(c, env, w, h, t, 1, p.image2, 26 + 330 * E.inCubic(inv(t, .3, .9)), 1 - .8 * inv(t, .4, .9), 3, [0, -560, 1250, 1820]); else { const q = E.outCubic(inv(t, .9, 1.6)); if (q < 1) M.feathered(c, env, w, h, t, 2, p.image3, lerp(300, 2, q), lerp(.15, 1, q), 3); else tile.people(c, w, h, t, p, env, inv(t, 1.6, 1.8)); }
  }, { full: true, at: '0:12 to 0:13', poster: .5 });
  single('palette', 'Palette strip', [422, 148], 2, ['colors'], 'Swatches arrive from the right. The newest is always widest and squeezes the others.', ['66 ms apart'], tile.palette, { at: '0:13' });
  single('stat', 'Stat count-up', [250, 146], 2, ['stat', 'statSuffix', 'statLabel'], 'Counts from 83% to the full number, with the label fading in half a second later.', ['Lighter glow at the edges'], tile.stat, { at: '0:13' });
  single('uptime', 'Uptime with glass bag', [278, 694], 2.2, ['uptime', 'uptimeLabel'], 'A decimal races from 62.1 to its final value over a glass bag, card and coin.', ['One decimal place throughout'], tile.uptime, { at: '0:13' });
  single('cta', 'Button that unfolds', [362, 166], 2.2, ['button'], 'An arrow box pops, widens into a button, and the words rise in one at a time.', ['Sheen on the lower edge'], tile.cta, { at: '0:13' });
  single('poster', 'Event poster', [278, 694], 2.4, ['brand', 'posterTitle', 'posterDate', 'posterCta', 'logo'], 'Title word by word, then the date pill wipes open, over a glass arch.', ['70 ms between words'], tile.poster, { at: '0:13' });
  M.define({
    id: 'glass-chip', name: 'Glass info chip', group: 'Frames and labels', at: '0:12', overlay: true, dur: 2.4, poster: .6, props: { title: 'Everyday card', sub: 'XXXX XXXX XXXX 8080', x: 90, y: 480, look: 0 }, note: 'The frosted chip from the photo tile, ready to sit on any footage.', details: ['Blurs what is behind it', 'Unrolls from its icon'],
    draw(c, t, p, env) { M.stageScene(c, env, p.look); M.speaker(c, env, 760, 1, 1); if (env.layer === 'back') return; const q = 1 - settle(t); if (q > 0) { c.save(); if (!env.stage) c.globalAlpha = 1; M.glassChip(c, p.x, p.y, lerp(90, 420, q), 100, { title: p.title, sub: p.sub, dark: true, chev: q > .9, alpha: clamp(q * 2 - 1) }); c.restore(); } }
  });
})(window.Motion);

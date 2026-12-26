/* Motion kit: every recorded milo.ai graphic as a clip. See data/milo.json.gz and tools/. */
(function (M) {
  'use strict';
  const { clamp, lerp, inv, settle, text, tw, lin, rnd, rgba } = M, K = M.milo, S = M.siteClip;
  const chat = 'Milo chats', data = 'Milo dashboards', scene = 'Milo scenes', dia = 'Milo diagrams', el = 'Milo elements', px = 'Milo pixels';
  const line = (c, P, q, col, w) => { if (q <= 0) return; c.beginPath(); const n = Math.max(1, Math.floor((P.length - 1) * clamp(q))); for (let i = 0; i <= n; i++) i ? c.lineTo(P[i][0], P[i][1]) : c.moveTo(P[i][0], P[i][1]); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  const bend = (a, b, n = 36) => { const o = [], m = (a[0] + b[0]) / 2; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * u * a[0] + 3 * u * t * m + t * t * t * b[0], (u * u * u + 3 * u * u * t) * a[1] + (3 * u * t * t + t * t * t) * b[1]]); } return o; };
  /* Wires the site draws live between sources, platform and agents. */
  const LEFT = [200, 226.5, 252, 278.5, 356, 382, 408, 434, 460, 485.5, 512, 591, 616, 642].map(y => bend([326, y], [642, 447])), RIGHT = [259, 353, 447, 541].map(y => bend([836, 447], [1012, y]));
  const specks = M.HOOKS.flow();
  M.HOOKS.flow = () => (c, x, y, w, h, i, t) => { specks(c, x, y, w, h, i, t); const a = inv(t, 3.3, 5), d = 1 - .62 * inv(t, 6.4, 7.4), b = inv(t, 7.6, 9); LEFT.forEach((P, j) => { line(c, P, a, `rgba(120,185,240,${.42 * d})`, 1.1); if (a >= 1) M.comet(c, P, ((t + rnd(j * 5.3) * 3) % 3) / 1.5, '#5ccfff', '#e9f7ff', .8); }); RIGHT.forEach((P, j) => { line(c, P, b, 'rgba(120,185,240,.42)', 1.1); if (b >= 1) M.comet(c, P, ((t + rnd(j * 3.1) * 2) % 2) / 1.1, '#5ccfff', '#e9f7ff', .8); }); };
  /* The slow grid behind the integrations headline. */
  M.HOOKS['grid-hero'] = () => (c, x, y, w, h, i, t) => { for (let j = 0; j < 17; j++) for (let q = -1; q < 28; q++) { const X = 6 + q * 52, Y = 26 + j * 52, a = clamp(Math.abs(X + 20 - 720) / 330 - .35) * clamp((900 - Y) / 260) * (.75 + .25 * Math.sin(t * .8 + q * .7 + j * 1.1)); if (a > .02) { c.fillStyle = `rgba(120,170,255,${.035 * a})`; c.fillRect(X, Y, 40, 40); c.strokeStyle = `rgba(140,185,255,${.13 * a})`; c.lineWidth = 1; c.strokeRect(X + .5, Y + .5, 39, 39); } } };
  /* The hero's streaming lines and pixel chart, with the caught point. */
  const V = [.3, .34, .3, .38, .33, .42, .36, .3, .4, .52, .86, .97, .72, .44, .36, .42, .38, .33, .41, .36];
  const wave = u => { const n = V.length, x = ((u % n) + n) % n, i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return lerp(V[i], V[(i + 1) % n], s); };
  const HX = 1110, HY = 400, heroY = (X, t) => HY + 40 - wave((X - HX) / 34 + 11 - 5 * settle(t * .4)) * 78;
  const heroLines = (c, t) => {
    c.globalAlpha = .95 * clamp(t * 1.4); c.beginPath(); c.rect(700, 250, 740, 300); c.arc(HX, HY, 87, 0, 7, true); c.clip();
    for (let l = 0; l < 5; l++) { c.beginPath(); for (let X = 760; X <= 1440; X += 10) { const y = HY - 74 + l * 40 + 11 * Math.sin(X * .008 + l * 2 + t * .4) + 5 * Math.sin(X * .021 + l - t * .5); X > 760 ? c.lineTo(X, y) : c.moveTo(X, y); } c.strokeStyle = lin(c, 760, 0, 1440, 0, [[0, 'rgba(150,205,245,0)'], [.3, 'rgba(150,205,245,.45)'], [1, 'rgba(150,205,245,.3)']]); c.lineWidth = 1; c.stroke(); }
    c.beginPath(); for (let X = 800; X <= 1440; X += 4) X > 800 ? c.lineTo(X, heroY(X, t)) : c.moveTo(X, heroY(X, t)); c.strokeStyle = lin(c, 800, 0, 1440, 0, [[0, 'rgba(44,102,242,0)'], [.35, 'rgba(44,102,242,.7)'], [1, 'rgba(44,102,242,.85)']]); c.lineWidth = 1.8; c.lineJoin = 'round'; c.stroke();
  };
  M.HOOKS.hero = () => (c, x, y, w, h, i, t) => { const cx = x + w / 2, cy = y + h / 2, r = w / 2; M.magnify(c, cx, cy, r, 1, () => { const g = 9.6, n = Math.ceil(r / g); for (let a = -n; a <= n; a++) { const X = cx + a * g, row = Math.round((heroY(X, t) - cy) / g), hot = clamp((-row - 2) / 3); for (let b = -n; b <= n; b++) { c.fillStyle = b === row ? M.mix('#2c66f2', '#5a35d8', hot) : b > row && b < row + 4 ? rgba(M.mix('#8fd8ff', '#b9a9ff', hot), .5 - (b - row) * .12) : '#ecf6fe'; c.fillRect(X + .5, cy + b * g + .5, g - 1, g - 1); } } }); };

  /* Real people's names on the site are swapped for stand-ins. */
  const BY = { 'Faustas Rimkevičius': 'Author name' }, WHO = { 'Jamie Evans, Built Different': 'Customer name, company' };
  const n = (o, ...a) => Object.assign({}, o, ...a), L = { lens: {} };
  /* chats */
  S('chat-slack', 'Slack: ask, think, answer', chat, 'slack', n(L, { dur: 11, poster: .92 }));
  S('chat-teams', 'Microsoft Teams answer', chat, 'teams', n(L, { dur: 10.6, poster: .92 }));
  S('chat-whatsapp', 'WhatsApp answer', chat, 'whatsapp-web', n(L, { dur: 10.4, poster: .92 }));
  S('chat-phone-shop', 'Phone chat: online shop', chat, 'phone-ecom', { page: 'industries/ecommerce', dur: 9, poster: .4, bg: 'sky', pad: 24 });
  S('chat-phone-retail', 'Phone chat: retail', chat, 'phone-retail', { page: 'industries/retail', dur: 9, poster: .4, bg: 'sky', pad: 24 });
  S('chat-phone-hospitality', 'Phone chat: hospitality', chat, 'phone-hospitality', { page: 'industries/hospitality', dur: 9, poster: .4, bg: 'sky', pad: 24 });
  S('chat-phone-igaming', 'Phone chat: iGaming', chat, 'phone-igaming', { page: 'industries/igaming', dur: 9, poster: .4, bg: 'sky', pad: 24 });
  S('chat-phone-finance', 'Phone chat: financial services', chat, 'phone-fin', { page: 'industries/financial-services', dur: 9, poster: .4, bg: 'sky', pad: 24 });
  S('chat-window-finance', 'Finance answer window', chat, 'win-finance', { page: 'solutions/finance', dur: 9, poster: .8, pad: 30 });
  S('chat-window-marketing', 'Marketing answer window', chat, 'win-marketing', { page: 'solutions/marketing', dur: 9, poster: .8, pad: 30 });
  S('chat-window-sales', 'Sales answer window', chat, 'win-sales', { page: 'solutions/sales', dur: 9, poster: .8, pad: 30 });
  S('chat-window-ops', 'Operations answer window', chat, 'win-ops', { page: 'solutions/operations', dur: 9, poster: .8, pad: 30 });
  S('chat-window-product', 'Product answer window', chat, 'win-product', { page: 'solutions/product', dur: 9, poster: .8, pad: 30 });
  S('chat-window-exec', 'Leadership answer window', chat, 'win-exec', { page: 'solutions/executives', dur: 9, poster: .8, pad: 30 });
  S('chat-engineer', 'Message your data engineer', chat, 'how-engineer', { dur: 8, poster: .9, pad: 70 });
  S('chat-measure', 'Write a measure, or just ask', chat, 'why-measure', { page: 'compare', dur: 3, plate: 'white', pad: 190, bg: 'sky' });
  /* dashboards */
  S('milo-app', 'Milo app answers live', data, 'app-chat', n(L, { dur: 9.4, poster: .94 }));
  S('milo-dashboard', 'Milo dashboard with magnifier', data, 'app-dash', n(L, { dur: 9.4, poster: .94 }));
  S('milo-versus', 'Dashboard tool against Milo', data, 'versus', { page: 'compare', dur: 9, poster: .95 });
  S('milo-audit', 'Audit log', data, 'audit', { dur: 6, poster: .8, bg: 'navy', pad: 130, lens: { fill: K.ink, zoom: 1.12 } });
  S('milo-table', 'Comparison table', data, 'table', { page: 'compare', dur: 3.4, pad: 30, zoom: [[0, 1.03], [3.4, 1]] });
  S('milo-answer-card', 'Answer with its chart', data, 'card-answer', { page: 'ai-analyst', dur: 4.4, plate: 'white', pad: 110 });
  S('milo-metric', 'Metric card', data, 'card-metric', { page: 'data-platform', dur: 3, plate: 'white', pad: 150 });
  S('milo-trace', 'Every step, on record', data, 'card-trace', { page: 'data-platform', dur: 3.4, plate: 'white', pad: 130 });
  S('milo-pack', 'Ready-made pack', data, 'card-pack', { page: 'data-platform', dur: 3.4, plate: 'white', pad: 130 });
  S('milo-agents', 'Agents at work', data, 'card-agents', { page: 'data-platform', dur: 7, poster: .7, plate: 'white', pad: 130 });
  S('milo-visit', 'Visit agenda ticks off', data, 'how-visit', { dur: 7, pad: 60, poster: .8 });
  S('milo-seats', 'Unlimited seats', data, 'how-seats', { dur: 7, pad: 60 });
  S('milo-privacy', 'Your data stays yours', data, 'how-privacy', { dur: 6, pad: 60 });
  S('milo-plans', 'Pricing plans', data, 'plans', { page: 'pricing', dur: 3.6, pad: 24, zoom: [[0, 1.03], [3.6, 1]] });
  S('milo-people', 'The people you get', data, 'people', { page: 'pricing', dur: 3.4, zoom: [[0, 1.03], [3.4, 1]] });
  S('milo-stat', 'Case study number', data, 'stats', { page: 'case-studies', dur: 3, plate: 'white', pad: 170 });
  /* scenes */
  const role = { finance: 'Finance', marketing: 'Marketing', sales: 'Sales', ops: 'Operations', product: 'Product', exec: 'Leadership' }, trade = { ecom: 'Online shop', retail: 'Retail', hospitality: 'Hospitality', igaming: 'iGaming', fin: 'Financial services' };
  /** When each scene first shows, so clips do not open on an empty floor. */
  const START = { finance: .72, marketing: .72, sales: 1.2, ops: 1, product: .4, exec: .48, ecom: 1, retail: .56, hospitality: .4, igaming: .4, fin: .8 };
  /** Tall scenes need the full height, or their outer labels fall off the frame. */
  const TALL = ['ops', 'igaming', 'hospitality', 'retail'], fitY = k => TALL.includes(k) ? 6 : -60;
  for (const k in role) S('scene-' + k, role[k] + ' in 3D blocks', scene, 'iso-' + k, { page: 'solutions', dur: 7, from: START[k], poster: .8, bg: 'white', pad: -60, padY: fitY(k) });
  for (const k in trade) S('scene-' + k, trade[k] + ' in 3D blocks', scene, 'iso-' + k, { page: 'industries', dur: 8, from: START[k], poster: .8, bg: 'white', pad: -60, padY: fitY(k) });
  const mini = { 'ecom-1': 'Parcels', 'ecom-2': 'Online shop detail', 'ecom-3': 'Online shop flow', 'retail-1': 'Shop floor', 'retail-2': 'Retail detail', 'retail-3': 'Retail flow', 'hospitality-1': 'Tills into one place', 'hospitality-2': 'Hospitality detail', 'hospitality-3': 'Hospitality flow', 'igaming-1': 'iGaming signals', 'igaming-2': 'iGaming detail', 'igaming-3': 'iGaming flow', 'fin-1': 'Applications', 'fin-2': 'Late payment path', 'fin-3': 'Finance flow' };
  for (const k in mini) S('mini-' + k, mini[k], scene, 'mini-' + k, { page: 'industries', dur: 6, poster: .75, bg: 'white', pad: -30 });
  S('scene-hero', 'Homepage hero', scene, 'hero', { dur: 10, poster: .5, bg: 'none', pad: 0, padY: -45, crop: [0, 70, 1440, 830], open: 1, after: heroLines });
  S('scene-iceberg', 'The data iceberg', scene, 'iceberg', { page: 'data-platform', dur: 11, speed: 15 / 11, poster: .9, bg: 'night', pad: 0, padY: -45 });
  S('scene-stack', 'Platform layers', scene, 'stack', { dur: 8.4, from: .5, speed: 12.5 / 8.4, poster: .92, bg: 'sky', pad: 0, padY: 6 });
  S('scene-own-cloud', 'In your own cloud', scene, 'cloud-own', { page: 'data-platform', dur: 4, bg: 'night', pad: 70, padY: 24 });
  S('scene-our-cloud', 'In the Milo cloud', scene, 'cloud-ours', { page: 'data-platform', dur: 4, bg: 'night', pad: 70, padY: 24 });
  S('scene-map', 'Customer map', scene, 'map', { dur: 7, poster: .9, bg: 'white', pad: 0, padY: -45, swap: WHO });
  /* diagrams */
  S('flow-platform', 'Fragmented, connected, autonomous', dia, 'flow', { page: 'data-platform', dur: 9, speed: 14 / 9, poster: .94, bg: 'night', pad: 0, padY: 0 });
  S('flow-compare', 'Without and with a platform', dia, 'compare-flow', { page: 'data-platform', dur: 9, poster: .55, bg: 'night', pad: 40, padY: 30 });
  S('flow-hub', 'Sources into Milo into answers', dia, 'hub', { dur: 8, poster: .6, pad: 40 });
  S('flow-connectors', 'Tools around the hub', dia, 'connectors', { page: 'integrations', dur: 6, poster: .6, bg: 'white', pad: 0, padY: 100 });
  S('flow-connector-build', 'A connector builds itself', dia, 'connector', { page: 'integrations', dur: 9, speed: 13 / 9, poster: .7, bg: 'night', pad: 60, padY: 40 });
  S('flow-stacks', 'Bring your stack', dia, 'stacks', { page: 'integrations', dur: 10, speed: 1.12, poster: .97, bg: 'night', pad: 30, padY: 26, crop: [196, 290, 1048, 650] });
  S('flow-stays', 'Never leaves your company', dia, 'datastays', { page: 'pricing', dur: 6, poster: .7, bg: 'sky', pad: 60, padY: 50 });
  S('flow-connect', 'Connect in a few clicks', dia, 'connect', { page: 'integrations', dur: 9, poster: .8, pad: 50 });
  S('flow-sources', 'Where the numbers come from', dia, 'sources', { page: 'compare', dur: 8, poster: .85, pad: 50 });
  for (const k in trade) S('how-' + k, 'How it works: ' + trade[k].toLowerCase(), dia, 'how-' + k, { page: 'industries', dur: 8, speed: 11 / 8, poster: .9, pad: 40 });
  S('claim-exec-clip', 'Weeks against eleven seconds', dia, 'claim-exec', { page: 'solutions/executives', dur: 7.5, poster: .95, bg: 'navy', pad: 90 });
  S('claim-ops-clip', 'The night shift timeline', dia, 'claim-ops', { page: 'solutions/operations', dur: 8.6, poster: .9, bg: 'navy', pad: 90 });
  S('claim-sales-clip', 'The deal that is slipping', dia, 'claim-sales', { page: 'solutions/sales', dur: 9, poster: .6, bg: 'navy', pad: 90 });
  S('claim-product-clip', 'The drop, caught', dia, 'claim-product', { page: 'solutions/product', dur: 9, poster: .6, bg: 'navy', pad: 90 });
  S('claim-marketing-clip', 'Every platform claims the sale', dia, 'claim-marketing', { page: 'solutions/marketing', dur: 4, bg: 'navy', pad: 0, padY: 70 });
  S('milo-waterfall', 'Bridge of numbers', dia, 'why-waterfall', { page: 'compare', dur: 3, plate: 'white', pad: 190 });
  S('milo-sync', 'Synced sources', dia, 'why-sync', { page: 'compare', dur: 3, plate: 'white', pad: 190 });
  S('milo-values', 'Three circles', dia, 'values', { page: 'careers', dur: 3.6, fill: '#f4f7ff', pad: 0, padY: 0 });
  /* elements */
  S('milo-proof', 'Live proof strip', el, 'ticker', { dur: 7, poster: .7, bg: 'sky', pad: 40, crop: [0, 0, 1200, 72], plate: 'white' });
  S('milo-certs', 'Certificates row', el, 'certs', { dur: 3, from: 2, bg: 'sky', pad: 60 });
  S('milo-certs-small', 'Certificates, small', el, 'certs2', { page: 'pricing', dur: 3, plate: 'white', pad: 220 });
  S('milo-engineer-card', 'Your engineer, side by side', el, 'why-engineer2', { page: 'compare', dur: 3, pad: 50 });
  S('milo-culture', 'Three cards with pixel icons', el, 'life', { page: 'careers', dur: 3.4, pad: 50, bg: 'white' });
  S('milo-queue', 'Skip the queue', el, 'skip-queue', { page: 'compare', dur: 4, fill: '#f8fbff', pad: 0, padY: -100 });
  /* pixels */
  S('pixel-steps-large', 'Large pixel gradient', px, 'px-steps', { dur: 3, bg: 'white', pad: 0, padY: 0, crop: [409, 0, 684, 385], zoom: [[0, 1.12], [3, 1]] });
  S('pixel-careers', 'Polaroids over a pixel city', px, 'px-careers', { page: 'careers', dur: 5, bg: 'white', pad: 0, padY: -45 });
  S('pixel-blog', 'Blog page in pixels', px, 'blog-hex', { page: 'blog', dur: 4, bg: 'white', pad: 0, padY: -100, swap: BY });
  S('pixel-trust', 'Trust page in pixels', px, 'trust-px', { page: 'trust', dur: 4, fill: '#f7f9ff', pad: 0, padY: 0 });

  /* parts with drawing of their own */
  M.define({
    id: 'milo-panels', name: 'Panels that slide open', group: data, at: 'data-platform', dur: 12, poster: .2, props: { panels: 'Dashboards: every number, live | Apps: tools built for your team | WhatsApp: answers wherever you are | Slack: ask in the channel', clear: false },
    note: 'Four upright panels: each one opens in turn, plays its answer and hands over to the next.', details: ['3 s on each panel', 'Name: short line, split with |'],
    draw(c, t, p, env) { if (!p.clear) M.miloBack(c, t, 'night'); const L = String(p.panels).split('|').map(s => { const i = s.indexOf(':'); return i < 0 ? [s.trim(), ''] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; }).slice(0, 4), R = ['app-dash', 'app-chat', 'whatsapp-web', 'slack'], N = L.length, shut = 142, wide = 1160 - shut * (N - 1), cur = Math.min(N - 1, Math.floor(t / 3)), e = q => q * q * (3 - 2 * q), open = i => { const at0 = i ? e(inv(t, i * 3 - .3, i * 3 + .35)) : 1, out = i < N - 1 ? e(inv(t, i * 3 + 2.7, i * 3 + 3.35)) : 0; return at0 * (1 - out); }; let x = 60; const y = 66 + 30 * settle(t), H = 588; c.save(); c.globalAlpha = clamp(t * 4);
      L.forEach(([a, b], i) => { const o = open(i), w = shut + (wide - shut) * o; c.save(); c.beginPath(); c.rect(x, y, w + .5, H); c.clip(); c.fillStyle = M.mix('#09183a', '#0d2150', o); c.fillRect(x, y, w, H); const lw = text(c, '0' + (i + 1), x + 14, y + 36, { size: 13, mono: true, color: '#5ccfff' }) || 18, nw = text(c, a, x + 40, y + 36, { size: 17, weight: 600, color: '#fff' }); if (o > .4) text(c, b, x + 40 + nw + 12, y + 36, { size: 17, color: '#9fb6d6', alpha: inv(o, .4, .9) }); c.fillStyle = '#1b3364'; c.fillRect(x, y + 58, w, 1); if (o > .01) { c.fillStyle = '#5ccfff'; c.fillRect(x, y + 57, w * clamp((t - i * 3) / 3) * o, 2.5); } const r = M.recordings()[R[i]]; if (r) { const k = (wide - 28) / r.w, tt = o > .02 ? 4 + (t - i * 3) * 2.2 : 3; M.replay(c, R[i], clamp(tt, 0, 99), env, { x: x + 14, y: y + 78, k, canvas: M.lens(R[i], env), alpha: .3 + .7 * o }); } c.restore(); c.strokeStyle = '#1b3364'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, H - 1); x += w; }); c.restore(); }
  });
  M.define({
    id: 'milo-booking', name: 'Pick a demo slot', group: el, at: 'book-a-demo', dur: 5, poster: .62, props: { title: 'Milo demo', length: '30 min', month: 'November 2026', firstDay: 6, days: 30, day: 12, times: '09:30, 10:00, 11:30, 14:00, 16:30', slot: 2, done: 'You’re booked in', clear: false },
    note: 'A calendar fills in, the cursor picks a day and a time, and the button confirms.', details: ['First day: 0 is Monday, 6 is Sunday', 'Slot counts from 0'],
    draw(c, t, p) { if (!p.clear) M.miloBack(c, t, 'sky', 4); const x = 230, y = 96 + 40 * settle(t), W = 820, H = 528; c.save(); c.globalAlpha = clamp(t * 5); c.save(); c.shadowColor = 'rgba(44,74,122,.22)'; c.shadowBlur = 44; c.shadowOffsetY = 18; c.fillStyle = '#fff'; c.fillRect(x, y, W, H); c.restore(); M.appIcon(c, x + 32, y + 30, 44); text(c, p.title, x + 92, y + 50, { size: 23, weight: 600, color: K.ink }); text(c, p.length, x + 92, y + 73, { size: 16, color: K.muted }); c.fillStyle = K.line; c.fillRect(x, y + 104, W, 1); c.fillRect(x + 540, y + 104, 1, H - 104); text(c, p.month, x + 32, y + 146, { size: 19, weight: 600, color: K.ink });
      const cell = (n) => { const q = n - 1 + (+p.firstDay || 0); return [x + 32 + (q % 7) * 69, y + 184 + Math.floor(q / 7) * 54]; }, d = Math.round(+p.day || 1), pick = t > 1.55, T0 = String(p.times).split(',').map(s => s.trim()).slice(0, 6), ti = clamp(Math.round(+p.slot || 0), 0, T0.length - 1), pt = t > 2.75, fin = t > 3.7; ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((s, i) => text(c, s, x + 32 + i * 69 + 27, y + 174, { size: 13, color: K.muted, align: 'center' }));
      for (let n = 1; n <= (+p.days || 30); n++) { const [a, b] = cell(n), q = clamp((t - .15 - n * .018) * 6), wk = (n - 1 + (+p.firstDay || 0)) % 7 > 4; if (q <= 0) continue; const on = pick && n === d; c.globalAlpha = q; c.fillStyle = on ? K.blue : wk ? '#fff' : '#edf3ff'; const s = on ? 48 + 6 * settle(t - 1.55) : 46 * q; c.fillRect(a + 27 - s / 2, b + 24 - s / 2, s, s); text(c, String(n), a + 27, b + 30, { size: 17, weight: on ? 700 : 500, color: on ? '#fff' : wk ? '#b6c1cf' : '#1f4bd0', align: 'center' }); } c.globalAlpha = 1;
      if (pick) T0.forEach((s, i) => { const q = t - 1.7 - i * .06; if (q <= 0) return; c.save(); c.globalAlpha = clamp(q * 7); c.translate(20 * settle(q), 0); const b = y + 128 + i * 60, on = pt && i === ti; c.fillStyle = on ? K.ink : '#fff'; c.fillRect(x + 566, b, 228, 48); c.strokeStyle = on ? K.ink : '#c9d5e6'; c.lineWidth = 1; c.strokeRect(x + 566.5, b + .5, 227, 47); text(c, s, x + 680, b + 31, { size: 18, weight: 600, color: on ? '#fff' : K.blue, align: 'center' }); c.restore(); });
      c.restore(); if (fin) { const q = t - 3.7, a = 1 - Math.pow(1 - clamp(q / .4), 3); c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(248,251,255,.93)'; c.fillRect(x, y, W, H); c.globalAlpha = 1; for (let i = 0; i < 49; i++) { const u = i % 7, v = Math.floor(i / 7), g = clamp((q - .03 * Math.hypot(u - 3, v - 3)) * 6); if (g <= 0) continue; const tick = [[1, 3], [2, 4], [3, 3], [4, 2], [5, 1], [2, 3], [1, 4]].slice(0, 5).some(k => k[0] === u && k[1] === v); c.fillStyle = tick && q > .35 ? '#fff' : ['#2c66f2', '#3f7af6', '#2a5ce0'][(u * 3 + v) % 3]; const s = 17 * g; c.fillRect(640 + (u - 3) * 18.5 - s / 2, y + 190 + (v - 3) * 18.5 - s / 2, s, s); } c.globalAlpha = clamp((q - .25) * 5); text(c, p.done, 640, y + 326, { size: 38, weight: 500, ls: -.03, color: K.ink, align: 'center' }); text(c, d + ' ' + p.month + ', ' + T0[ti], 640, y + 364, { size: 20, color: K.slate, align: 'center' }); c.restore(); }
      const [a, b] = cell(d), A = [1180, 760], B = [a + 34, b + 34], C2 = [x + 690, y + 128 + ti * 60 + 30], e = q => q * q * (3 - 2 * q), m1 = e(inv(t, .7, 1.45)), m2 = e(inv(t, 1.9, 2.65)), P = [lerp(lerp(A[0], B[0], m1), C2[0], m2), lerp(lerp(A[1], B[1], m1), C2[1], m2)], cl = 1 - .12 * (Math.abs(t - 1.55) < .08 || Math.abs(t - 2.75) < .08 ? 1 : 0); if (t > .7) { c.save(); c.globalAlpha = 1 - inv(t, 3.6, 3.8); M.cursor(c, P[0], P[1], 1.3 * cl); c.restore(); } }
  });
  M.define({
    id: 'milo-integrations', name: 'Icons on the night grid', group: el, at: 'integrations', dur: 4.4, poster: .75, props: { eyebrow: 'Integrations', line1: 'Connect data', line2: 'from everywhere.', sub: '2,500+ apps, databases and warehouses. Connect them | in a few clicks, and Milo keeps every answer current.', search: 'Search for a tool, like HubSpot or Xero', clear: false },
    note: 'The integrations hero: icons pop onto a dim grid that breathes behind the headline.', details: ['Icons land one by one', 'The search bar types itself'],
    draw(c, t, p, env) { if (!p.clear) M.miloBack(c, t, 'night'); const R = M.recordings()['grid-hero'], k = 1280 / 1440; if (R) { let i = -1; M.replay(c, 'grid-hero', 6, env, { x: 0, y: -40, k, canvas: M.HOOKS['grid-hero'](), skip: it => { if (it.t !== 'b') return false; i++; return t < .1 + i * .045; }, alpha: 1 }); }
      const rise = (d, fn) => { if (d <= 0) return; c.save(); c.globalAlpha = clamp(d * 7); c.translate(0, 30 * settle(d)); fn(); c.restore(); }; rise(t - .1, () => text(c, p.eyebrow, 640, 190, { size: 21, weight: 500, color: '#5cd0fa', align: 'center' })); rise(t - .18, () => text(c, p.line1, 640, 280, { size: 78, weight: 500, ls: -.04, align: 'center' })); rise(t - .3, () => text(c, p.line2, 640, 362, { size: 78, weight: 500, ls: -.04, color: '#5cd0fa', align: 'center' })); String(p.sub).split('|').forEach((l, i) => rise(t - .45 - i * .07, () => text(c, l.trim(), 640, 416 + i * 32, { size: 22, color: '#c3cfdf', align: 'center' })));
      if (p.search) rise(t - .7, () => { c.fillStyle = '#0d1c3c'; c.fillRect(370, 490, 540, 62); c.strokeStyle = '#2a3f69'; c.lineWidth = 1; c.strokeRect(370.5, 490.5, 539, 61); c.strokeStyle = '#9fb6d6'; c.lineWidth = 2; c.beginPath(); c.arc(400, 519, 7, 0, 7); c.moveTo(405, 524); c.lineTo(411, 530); c.stroke(); const m = p.search.slice(0, Math.max(0, Math.floor((t - 1) * 26))), w = text(c, m, 428, 527, { size: 20, color: '#c3cfdf' }) || 0; if (t % 1 < .55 || m.length < p.search.length) { c.fillStyle = '#5ccfff'; c.fillRect(430 + w, 509, 2, 24); } }); }
  });
  M.define({
    id: 'pixel-horizon', name: 'Pixel horizon with a line of text', group: px, at: 'data-platform', dur: 4, poster: .8, props: { line1: 'Your next data user', line2: 'isn’t human.', clear: false }, note: 'An arc of glowing pixel rows rises like a planet’s edge, with the Milo chip on top.', details: ['Rows shimmer', 'Turn on Clear for a transparent background'],
    draw(c, t, p) { if (!p.clear) M.miloBack(c, t, 'night'); const s = 9, up = 170 * settle(t * .8), cx = 640, cy = 640 + up, R = 400, col = ['#a8ecff', '#5ccfff', '#3f86ff', '#2c5fe8', '#2350cc', '#1b3fa6', '#143082', '#0f2464', '#0b1b4c']; for (let j = 0; j < 80; j++) { const y = j * s, dy = cy - y; for (let b = 8; b >= 0; b--) { const rr = R + b * 15 + (b ? 5 : 3), q = rr * rr - dy * dy * 1.15; if (q <= 0 || dy < -60) continue; const jig = Math.floor((rnd(j * 3 + b * 17 + Math.floor(t * 2.2 + rnd(j + b) * 3) * .37) - .5) * (b + 1.5)) * s, w = Math.round(Math.sqrt(q) / s) * s + jig, q0 = Math.pow(R - 8, 2) - dy * dy * 1.15, w0 = q0 > 0 ? Math.round(Math.sqrt(q0) / s) * s : 0; if (w <= w0) continue; c.globalAlpha = clamp(t * 1.6 - b * .06) * clamp((y - 0) / 60 + 1) * (1 - clamp((y - 470) / 230)); c.fillStyle = col[b]; if (w0 > 0) { c.fillRect(cx - w, y, w - w0, s - .8); c.fillRect(cx + w0, y, w - w0, s - .8); } else c.fillRect(cx - w, y, 2 * w, s - .8); } } c.globalAlpha = 1;
      const top = cy - R / Math.sqrt(1.15) - 156, k = settle(t - .5); if (t > .5) { c.save(); c.globalAlpha = clamp((t - .5) * 6); c.translate(cx, top - 40 * k); for (let i = 0; i < 26; i++) { const x = (i % 13 - 6.5) * 9, y = (Math.floor(i / 13) - 1) * 17; c.fillStyle = ['#6a4cf2', '#8f7bff', '#a493ff', '#7a62f5'][Math.floor(rnd(i + Math.floor(t * 3)) * 4)]; c.fillRect(x, y, 8.6, 16.6); } M.mark(c, -14, -14, 28); c.restore(); }
      const r = (d, s0, y, cl) => { if (d <= 0 || !s0) return; c.save(); c.globalAlpha = clamp(d * 6); const st = { size: 62, weight: 500, ls: -.04, align: 'center', color: cl }, w = tw(c, s0, st); if (w > 640) st.size *= 640 / w; text(c, s0, 640, y + 34 * settle(d), st); c.restore(); }; r(t - .7, p.line1, 470, '#fff'); r(t - .84, p.line2, 542, '#5cd0fa'); }
  });
})(window.Motion);

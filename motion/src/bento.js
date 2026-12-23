/* Motion kit: the bento montage and every tile in it. */
(function (M) {
  'use strict';
  const { clamp, lerp, inv, curve, keys, settle, ease: E, rr, fillRR, text, tw, rgba, lin, rad, poly } = M, T = M.theme;
  const W = (c, x, y, fn) => { c.save(); c.translate(x, y); fn(); c.restore(); };

  /* ================= building blocks ================= */
  /** Drifting pastel light. The look behind the glass and photo tiles. */
  M.AURA = { mint: ['#ffffff', '#76def9', '#d6ccff', '#dcd5ff', '#d8ecfb'], warm: ['#d9e6ff', '#76def9', '#d6ccff', '#dcefff', '#f4f7ff'], lime: ['#b4e9fd', '#a9eef8', '#d6ccff', '#b4e9fd', '#c6ebff'] };
  M.aura = (c, w, h, t, pal, seed = 0) => {
    c.fillStyle = pal[0]; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 7; i++) {
      const a = M.rnd(seed + i) * 6.28 + t * (.5 + .4 * M.rnd(seed + i + 9)) * (i % 2 ? 1 : -1), k = .34 + .22 * M.rnd(seed + i + 20);
      const x = w * (.5 + k * Math.cos(a)), y = h * (.5 + k * Math.sin(a * .9 + i)), r = Math.max(w, h) * (.3 + .16 * M.rnd(seed + i + 40)), col = pal[1 + i % (pal.length - 1)];
      c.fillStyle = rad(c, x, y, 0, r, [[0, rgba(col, .95)], [.45, rgba(col, .6)], [1, rgba(col, 0)]]); c.fillRect(0, 0, w, h);
    }
  };
  /** The Milo mark: chart line, dots and two sparkles. cols: [mark, sparkles]. Pass props.logo (an image) to use another logo. */
  const MARK = ['M7.84 31.87C7.84 34.04 6.09 35.79 3.92 35.79C1.76 35.79 0 34.04 0 31.87C0 29.71 1.76 27.95 3.92 27.95C6.09 27.95 7.84 29.71 7.84 31.87Z', 'M20.36 18.61C20.36 20.78 18.6 22.53 16.44 22.53C14.27 22.53 12.51 20.78 12.51 18.61C12.51 16.44 14.27 14.69 16.44 14.69C18.6 14.69 20.36 16.44 20.36 18.61Z', 'M28.86 27.67C28.86 29.47 27.39 30.94 25.59 30.94C23.78 30.94 22.32 29.47 22.32 27.67C22.32 25.86 23.78 24.4 25.59 24.4C27.39 24.4 28.86 25.86 28.86 27.67Z', 'M4.15 27.99L4.02 28C3.6 28.03 3.21 28.22 2.94 28.55C2.4 29.19 2.49 30.16 3.15 30.69L3.82 31.24C3.95 31.35 4.09 31.44 4.24 31.52L5.91 32.38C6.68 32.77 7.6 32.3 7.73 31.45C7.74 31.36 7.75 31.26 7.74 31.17L7.73 31.06C7.69 30.39 7.93 29.73 8.4 29.26L14.07 23.59C14.75 22.91 15.67 22.53 16.62 22.53C17.51 22.47 18.38 22.81 19.01 23.44L21.99 26.49C22.14 26.65 22.24 26.86 22.26 27.08C22.3 27.49 22.59 27.83 22.99 27.93L27.33 29.02C27.9 29.16 28.48 28.89 28.74 28.37C28.82 28.21 28.86 28.05 28.87 27.88L28.89 27.52C28.93 26.83 29.21 26.18 29.68 25.67L31.19 24.03L32.5 22.72L34.37 20.66L35.83 19.2C36.09 18.94 36.44 18.8 36.81 18.8C36.93 18.8 37.04 18.78 37.15 18.76L37.61 18.64C37.94 18.56 38.25 18.42 38.54 18.24L39.44 17.67C39.72 17.5 39.89 17.21 39.92 16.88C39.95 16.51 39.78 16.15 39.46 15.94L35.68 13.44C35.12 13.07 34.39 13.1 33.86 13.52C33.53 13.79 33.32 14.18 33.29 14.6L33.25 15.06V15.7C33.25 16.13 33.12 16.56 32.87 16.93L31.94 18.05L30.07 20.1L26.15 24.21C26.03 24.33 25.87 24.4 25.7 24.4H25.67C25.5 24.4 25.34 24.33 25.22 24.21L20.67 19.85C20.59 19.77 20.52 19.68 20.47 19.57L20.42 19.48C20.38 19.4 20.36 19.31 20.36 19.21C20.36 18.88 20.09 18.61 19.76 18.61H13.58C12.99 18.61 12.51 19.09 12.51 19.67C12.51 19.95 12.41 20.22 12.21 20.41L5.35 27.44C5.03 27.77 4.61 27.96 4.15 27.99Z', 'M41.09 14.69C41.09 16.85 39.34 18.61 37.17 18.61C35 18.61 33.25 16.85 33.25 14.69C33.25 12.52 35 10.77 37.17 10.77C39.34 10.77 41.09 12.52 41.09 14.69Z', 'M14.21 5.71C14.28 5.57 14.48 5.57 14.55 5.71L14.94 6.54C15.31 7.33 15.95 7.97 16.74 8.34L17.57 8.73C17.71 8.8 17.71 9 17.57 9.07L16.74 9.45C15.95 9.82 15.31 10.46 14.94 11.26L14.55 12.08C14.48 12.23 14.28 12.23 14.21 12.08L13.83 11.26C13.46 10.46 12.82 9.82 12.02 9.45L11.2 9.07C11.05 9 11.05 8.8 11.2 8.73L12.02 8.34C12.82 7.97 13.46 7.33 13.83 6.54L14.21 5.71Z', 'M28.41 0.11C28.48 -0.04 28.68 -0.04 28.75 0.11L29.44 1.59C30 2.78 30.96 3.74 32.15 4.3L33.63 4.99C33.78 5.06 33.78 5.26 33.63 5.33L32.15 6.02C30.96 6.58 30 7.54 29.44 8.73L28.75 10.22C28.68 10.36 28.48 10.36 28.41 10.22L27.72 8.73C27.16 7.54 26.2 6.58 25.01 6.02L23.52 5.33C23.38 5.26 23.38 5.06 23.52 4.99L25.01 4.3C26.2 3.74 27.16 2.78 27.72 1.59L28.41 0.11Z'], WORD = 'M110.82 25.15L110.77 25.12L110.69 25.1L110.53 25.11H107.36L107.29 25.12L107.23 25.14L107.18 25.18L107.12 25.24L107.08 25.3L107.05 25.4L107.02 25.56V29.49L107.03 29.6L107.06 29.7L107.1 29.78L107.16 29.84L107.21 29.88L107.26 29.9L107.55 29.92H110.59L110.69 29.91L110.77 29.88L110.85 29.84L110.92 29.78L110.98 29.68L111.01 29.52V25.96L110.98 25.72V25.48L110.96 25.37L110.92 25.27L110.89 25.22L110.82 25.15ZM136.23 12.21L136.15 12.2H135.8L135.56 12.17H135.46L135.22 12.2H133.08L132.92 12.22L132.87 12.24L132.8 12.29L132.75 12.36L132.68 12.46L132.64 12.59L132.61 12.89V29.15L132.58 29.44L132.61 29.6L132.67 29.7L132.77 29.78L132.87 29.85L132.95 29.89L133.03 29.91L133.37 29.92L133.61 29.89H136.12L136.3 29.86L136.44 29.81L136.48 29.77L136.52 29.73L136.55 29.68L136.56 29.63L136.57 29.26L136.59 29.02V16.29L136.62 16.05V15.84L136.59 15.61V12.83L136.56 12.49L136.53 12.39L136.48 12.32L136.41 12.27L136.33 12.24L136.23 12.21ZM76.89 12.21L76.81 12.23L76.76 12.25L76.71 12.29L76.66 12.36L76.6 12.49L76.57 12.65L76.55 12.81L76.58 13.04V24.82L76.55 25.06V26.51L76.58 26.75V26.93L76.55 27.17V29.49L76.56 29.57L76.58 29.65L76.64 29.76L76.71 29.82L76.84 29.89L77 29.92H80.01L80.27 29.88L80.35 29.86L80.4 29.84L80.49 29.76L80.54 29.65L80.56 29.49V12.59L80.55 12.52L80.51 12.38L80.48 12.33L80.42 12.26L80.33 12.2L80.17 12.17H77.58L77.34 12.2H76.97L76.89 12.21ZM115 14.32L114.73 14.6L114.36 15.02L114.25 15.16L114.09 15.39L113.95 15.55L113.61 15.97L113.48 16.21L113.32 16.45L113.23 16.61L113.11 16.92L113.06 17.03L112.85 17.32L112.8 17.45L112.75 17.69L112.66 17.98L112.55 18.22L112.5 18.38L112.39 18.99L112.21 19.78L112.12 20.65V21.55L112.19 22.21L112.26 22.68L112.35 23L112.39 23.18L112.45 23.5L112.48 23.66L112.53 23.79L112.63 24.03L112.74 24.4L112.86 24.71L112.92 24.82L113.07 25.06L113.17 25.3L113.56 25.96L113.77 26.27L113.9 26.51L114.24 26.9L114.41 27.06L114.68 27.38L114.92 27.62L115.15 27.81L115.36 28.01L115.52 28.13L115.79 28.37L115.87 28.42L116 28.48L116.08 28.53L116.24 28.65L116.34 28.72L116.53 28.82L116.74 28.98L116.82 29.02L117.21 29.21L117.48 29.36L117.56 29.39L118.06 29.57L118.4 29.72L118.59 29.78L119.33 29.95L119.62 30.04L119.96 30.11L120.38 30.15H120.88L121.12 30.18H121.59L121.83 30.15H122.18L122.36 30.13L122.89 30.02L123.39 29.84L123.66 29.77L123.89 29.66L124.37 29.48L124.5 29.42L124.82 29.24L125.11 29.1L125.19 29.05L125.42 28.86L125.66 28.69L125.9 28.45L125.98 28.39L126.09 28.32L126.17 28.3L126.24 28.31L126.31 28.37L126.37 28.44L126.41 28.54L126.43 28.65L126.44 29.63L126.45 29.7L126.48 29.75L126.54 29.81L126.61 29.85L126.72 29.88L127.04 29.92H129.89L129.99 29.91L130.15 29.86L130.26 29.81L130.31 29.77L130.36 29.7L130.4 29.63L130.42 29.52V29.36L130.39 29.13V20.54L130.34 19.96L130.29 19.59L130.12 18.64L129.99 18.27L129.89 17.87L129.76 17.53L129.6 17.24L129.39 16.77L129.23 16.5L129.11 16.27L128.9 15.97L128.76 15.74L128.55 15.5L128.37 15.23L128.04 14.87L127.8 14.64L127.59 14.42L127.35 14.2L127.19 14.03L126.88 13.8L126.61 13.57L126.51 13.5L126.27 13.38L125.9 13.16L125.48 12.88L125.06 12.71L124.74 12.55L124.58 12.48L123.97 12.3L123.6 12.17L123.45 12.13L123.23 12.11L123 12.05L122.6 12L122.36 11.95L122.2 11.93H121.91L121.68 11.91H120.99L120.75 11.93H120.64L119.99 12L119.91 12.02L119.27 12.1L119.19 12.12L118.95 12.2L118.45 12.33L118.24 12.4L117.69 12.64L117.24 12.8L117.08 12.87L116.82 13.05L116.53 13.22L116 13.55L115.58 13.92L115.05 14.28L115 14.32ZM121.09 15.79H121.59L122.42 15.88L122.89 15.99L123.15 16.11L123.39 16.23L123.5 16.28L123.73 16.36L123.89 16.44L124.42 16.79L124.81 17.09L125 17.3L125.18 17.46L125.24 17.53L125.39 17.77L125.58 18.01L125.72 18.22L125.92 18.56L126.02 18.77L126.27 19.49L126.39 19.96L126.48 20.94V21.25L126.43 21.7V21.81L126.41 21.97L126.27 22.63L126.23 22.73L125.92 23.42L125.78 23.66L125.6 24L125.35 24.32L125.18 24.56L124.94 24.84L124.84 24.93L124.66 25.05L124.42 25.24L124.34 25.3L124.11 25.5L124 25.57L123.55 25.78L123.28 25.91L123.02 26.01L122.47 26.17L121.99 26.25L121.59 26.3H121.38L121.15 26.27H120.83L120.64 26.25L120.2 26.18L120.01 26.13L119.78 26.03L119.19 25.86L118.82 25.66L118.61 25.56L118.35 25.36L118.06 25.19L117.9 25.06L117.79 24.95L117.56 24.74L117.42 24.58L117.16 24.16L117.06 24.03L116.91 23.79L116.76 23.61L116.69 23.5L116.62 23.29L116.54 23.11L116.45 22.87L116.36 22.63L116.3 22.44L116.25 22.26L116.22 21.97L116.15 21.57L116.1 21.2V20.86L116.15 20.49L116.19 20.25L116.25 19.8L116.36 19.38L116.47 19.12L116.63 18.83L116.77 18.48L117.07 17.96L117.14 17.85L117.34 17.64L117.46 17.48L117.68 17.28L117.85 17.11L118.27 16.76L118.48 16.6L118.82 16.4L119.11 16.29L119.35 16.15L119.43 16.12L119.93 15.95L120.64 15.83L121.09 15.79ZM96.72 11.93L96.3 11.98L95.88 12.05L95.59 12.08L95.14 12.16L94.95 12.21L94.56 12.36L94.24 12.44L94.03 12.51L93.9 12.57L93.63 12.73L93.26 12.89L92.84 13.12L92.61 13.23L92.31 13.43L92.13 13.54L91.92 13.72L91.47 14.05L91.4 14.11L91.1 14.43L90.94 14.58L90.53 14.98L90.34 15.21L90.11 15.47L89.97 15.66L89.85 15.9L89.78 16L89.57 16.27L89.5 16.37L89.23 16.85L89.16 17L89.08 17.22L88.9 17.59L88.83 17.8L88.77 18.09L88.51 18.77L88.47 18.96L88.4 19.46L88.37 19.8L88.32 20.04L88.25 20.65V21.49L88.35 22.39L88.44 23.05L88.51 23.37L88.58 23.55L88.73 23.87L88.79 24.06L88.87 24.4L88.91 24.5L89.05 24.74L89.2 25.14L89.43 25.53L89.6 25.88L89.83 26.17L90.37 26.96L90.7 27.32L91.18 27.76L91.39 27.99L91.52 28.09L92.05 28.44L92.29 28.64L92.44 28.75L92.74 28.88L93.05 29.07L93.34 29.2L93.63 29.36L93.77 29.43L94.13 29.56L94.48 29.72L94.66 29.78L95.38 29.92L95.46 29.95L95.67 30.04L95.85 30.09L95.96 30.11L96.41 30.15H96.96L97.2 30.18H98.02L98.25 30.15H98.41L98.91 30.11L99.05 30.09L99.2 30.05L99.76 29.87L100.13 29.78L100.42 29.69L100.74 29.54L101.13 29.4L101.21 29.36L101.4 29.26L101.69 29.13L101.98 28.95L102.27 28.8L102.64 28.53L102.88 28.41L102.95 28.37L103.69 27.74L104.06 27.38L104.4 26.99L104.58 26.76L104.72 26.63L104.8 26.54L104.92 26.32L105.13 26.01L105.26 25.77L105.44 25.53L105.49 25.45L105.65 25.06L105.84 24.69L105.92 24.48L105.98 24.24L106.01 24.16L106.11 24L106.16 23.9L106.25 23.58L106.35 23.13L106.4 22.79L106.51 22.39L106.53 22.21L106.57 21.81V21.55L106.6 21.31V20.62L106.53 19.88L106.38 19.17L106.29 18.59L106.25 18.4L106.16 18.14L105.98 17.74L105.92 17.51L105.85 17.35L105.71 17.08L105.51 16.69L105.34 16.42L105.22 16.18L105.14 16.05L104.92 15.76L104.75 15.53L104.6 15.34L104.43 15.1L104.16 14.76L104.06 14.66L103.69 14.29L103.38 14.05L103.14 13.89L102.82 13.63L102.48 13.43L102.22 13.24L101.87 13.06L101.56 12.88L101.24 12.75L100.89 12.55L100.68 12.45L100.55 12.41L100.21 12.33L99.92 12.23L99.63 12.16L99.31 12.11L98.97 12.03L98.68 12L98.44 11.95L98.07 11.91H97.28L97.04 11.93H96.72ZM97.12 15.79H97.81L97.91 15.8L98.25 15.88L98.6 15.91L99.07 16.02L99.18 16.06L99.47 16.2L99.79 16.31L99.92 16.37L100 16.42L100.23 16.59L100.47 16.73L100.55 16.8L100.95 17.19L101.18 17.39L101.29 17.51L101.41 17.66L101.66 17.96L101.95 18.43L102.14 18.88L102.29 19.17L102.39 19.51L102.46 19.83L102.55 20.54L102.6 20.78L102.61 20.89V21.31L102.6 21.42L102.53 21.73L102.47 22.18L102.39 22.52L102.35 22.76L102.31 22.89L102 23.53L101.9 23.68L101.75 23.9L101.62 24.16L101.47 24.37L101.08 24.82L100.95 24.95L100.84 25.05L100.55 25.27L100.1 25.57L99.81 25.73L99.6 25.86L99.42 25.93L98.81 26.1L98.12 26.26L97.99 26.27H96.99L96.43 26.2L96.27 26.17L95.77 26.02L95.53 25.94L95.38 25.87L95.14 25.74L94.85 25.6L94.27 25.2L94.06 24.99L93.82 24.78L93.7 24.66L93.49 24.42L93.41 24.32L93.14 24.03L93.08 23.95L92.99 23.76L92.8 23.42L92.69 23.21L92.59 22.87L92.49 22.63L92.42 22.42L92.35 22.13L92.31 21.84V21.7L92.29 21.47V21.12L92.26 20.86L92.31 20.41L92.32 20.17L92.33 20.04L92.37 19.83L92.45 19.51L92.49 19.38L92.67 18.99L92.75 18.77L92.83 18.61L92.96 18.4L93.05 18.17L93.14 18.04L93.2 17.96L93.36 17.77L93.54 17.53L93.86 17.19L93.95 17.1L94.4 16.76L95.01 16.38L95.17 16.31L95.43 16.21L95.72 16.04L95.82 15.99L96.72 15.86L96.96 15.81L97.12 15.79ZM48.29 15.79L48.1 16.21L47.96 16.69L47.78 17.14L47.72 17.35L47.58 17.98L47.55 18.09L47.44 18.32L47.41 18.43L47.37 18.69V18.8L47.34 19.04V19.35L47.32 19.59V29.57L47.33 29.65L47.36 29.76L47.4 29.83L47.46 29.88L47.5 29.91L47.58 29.92H50.54L50.75 29.89L50.96 29.9L51.07 29.88L51.14 29.84L51.2 29.78L51.26 29.7L51.29 29.63L51.31 29.52V27.54L51.33 27.3V23.08L51.31 22.84V20.62L51.33 20.38V20.17L51.41 19.51L51.45 19.12L51.55 18.61L51.67 18.22L51.84 17.87L51.98 17.51L52.02 17.43L52.18 17.22L52.4 16.9L52.84 16.46L52.94 16.38L53.13 16.28L53.44 16.09L53.6 16.01L53.71 15.97L54.1 15.89L54.77 15.82H54.9L55 15.8H55.13L55.24 15.82H55.5L55.66 15.83L56.14 15.91L56.56 16L56.74 16.08L57.04 16.26L57.22 16.35L57.35 16.43L57.56 16.61L57.83 16.87L57.9 16.95L57.97 17.06L58.12 17.35L58.28 17.56L58.36 17.69L58.47 18.06L58.58 18.3L58.62 18.4L58.69 18.69L58.76 19.12L58.81 19.49V19.73L58.83 19.96V21.52L58.86 21.76V27.33L58.83 27.57V28.12L58.86 28.36V29.13L58.83 29.36V29.47L58.84 29.57L58.88 29.68L58.92 29.75L58.99 29.8L59.15 29.87L59.28 29.9L59.44 29.92H62.29L62.42 29.9L62.63 29.85L62.71 29.81L62.76 29.77L62.81 29.73L62.84 29.68L62.86 29.63L62.87 29.55V22.34L62.88 22.21V22.1L62.87 21.97L62.9 21.73V20.83L62.88 20.68V20.6L62.92 20.12V19.96L62.95 19.73V19.51L62.98 19.28V19.17L63.02 18.88L63.09 18.56L63.15 18.4L63.28 18.11L63.48 17.59L63.53 17.48L63.67 17.27L63.77 17.06L63.82 16.98L63.9 16.87L64.17 16.62L64.51 16.38L64.75 16.27L64.83 16.23L65.04 16.08L65.14 16.03L65.41 15.96L65.8 15.88L66.04 15.83L66.57 15.76H66.67L66.91 15.79H66.99L67.41 15.84L67.97 15.95L68.1 15.99L68.18 16.03L68.44 16.2L68.73 16.34L68.81 16.39L69.26 16.79L69.38 16.92L69.66 17.3L69.77 17.48L69.89 17.82L70.11 18.19L70.16 18.32L70.19 18.51L70.22 18.88L70.28 19.12L70.33 19.7L70.38 19.94L70.4 20.04L70.4 24.63L70.4 29.47L70.42 29.6L70.45 29.68L70.49 29.75L70.53 29.79L70.66 29.86L70.74 29.88L71.06 29.92H73.72L74.02 29.88L74.15 29.85L74.28 29.78L74.32 29.75L74.37 29.68L74.39 29.6L74.41 29.49V28.01L74.38 27.78V19.54L74.36 19.3L74.35 19.14L74.29 18.69L74.16 18.19L74.11 17.85L74.06 17.61L74.03 17.4L73.94 17.06L73.81 16.69L73.75 16.48L73.68 16.29L73.61 16.13L73.48 15.9L73.33 15.55L73.13 15.23L72.94 14.89L72.76 14.68L72.58 14.44L72.39 14.23L72.28 14.07L72.17 13.94L71.74 13.59L71.32 13.26L71.06 13.1L70.85 12.93L70.77 12.88L70.45 12.75L70.19 12.59L70 12.49L69.39 12.3L69.18 12.2L69.1 12.18L68.68 12.08L68.34 12.03L67.76 11.97L67.52 11.92L67.39 11.91H66.14L65.7 11.96L65.46 12L65.19 12.03L64.96 12.08L64.45 12.16L64.35 12.19L64.27 12.22L64.11 12.31L64.03 12.34L63.77 12.41L63.5 12.5L62.87 12.8L62.74 12.89L62.48 13.1L62.26 13.24L61.74 13.7L61.33 14.15L61.16 14.32L61.05 14.4L60.97 14.44L60.89 14.46L60.81 14.46L60.73 14.44L60.66 14.39L60.47 14.18L60.37 14.09L59.86 13.57L59.47 13.22L59.23 13.08L58.96 12.87L58.59 12.7L58.36 12.55L58.2 12.48L57.85 12.37L57.35 12.18L56.72 12.06L56.48 12L55.74 11.91H55.48L55.24 11.88H55L54.77 11.91H54.61L54.37 11.93H54.24L54.1 11.95L53.87 11.99L53 12.11L52.68 12.18L52.47 12.25L52.31 12.31L51.91 12.45L51.41 12.7L51.02 12.86L50.54 13.16L50.43 13.24L50.2 13.44L49.93 13.61L49.75 13.8L49.59 13.92L49.47 14.05L49.34 14.21L49.16 14.42L48.98 14.71L48.79 14.94L48.63 15.23L48.49 15.45L48.29 15.79ZM133.72 5.86L133.59 5.91L133.27 6.08L133.16 6.16L132.9 6.39L132.83 6.47L132.6 6.76L132.53 6.89L132.37 7.29L132.26 7.6L132.22 7.76L132.2 7.95V8.08L132.22 8.29L132.28 8.53L132.3 8.71L132.34 8.87L132.41 9.06L132.44 9.14L132.55 9.32L132.73 9.59L132.8 9.71L132.86 9.78L132.93 9.85L133.03 9.92L133.21 10.02L133.43 10.16L133.53 10.21L133.9 10.3L134.11 10.34L134.35 10.39L134.46 10.41H134.61L135.01 10.37L135.25 10.3L135.51 10.24L135.62 10.21L135.72 10.15L135.91 10.02L136.15 9.88L136.25 9.8L136.32 9.72L136.45 9.53L136.64 9.19L136.75 8.92L136.87 8.71L136.91 8.64L136.96 8.45L137 8.24L137 8.05L136.98 7.84L136.94 7.71L136.82 7.42L136.72 7.08L136.64 6.92L136.57 6.81L136.3 6.44L136.17 6.33L135.9 6.09L135.78 6.03L135.43 5.92L135.09 5.78L134.96 5.74L134.83 5.73H134.38L134.22 5.75L133.72 5.86ZM78.66 5.71L78.42 5.73H78.29L77.95 5.76L77.87 5.79L77.74 5.85L77.58 5.95L77.29 6.07L77.1 6.16L76.94 6.28L76.77 6.43L76.69 6.52L76.49 6.84L76.42 6.97L76.39 7.05L76.34 7.18L76.19 7.82L76.18 7.95V8.03L76.22 8.45L76.29 8.82L76.35 9L76.43 9.16L76.6 9.43L76.94 9.82L77.13 9.97L77.39 10.14L77.53 10.2L77.71 10.27L78.11 10.37L78.29 10.42L78.53 10.44H78.64L78.79 10.42L79.35 10.3L79.56 10.23L79.64 10.19L79.77 10.11L80.11 9.86L80.51 9.45L80.55 9.4L80.64 9.19L80.8 8.9L80.84 8.74L80.85 8.61V8.32L80.88 8.08V7.84L80.86 7.66L80.8 7.37L80.76 7.26L80.69 7.1L80.47 6.71L80.38 6.6L80.1 6.28L80.01 6.19L79.93 6.13L79.82 6.07L79.59 5.97L79.32 5.82L79.16 5.77L78.66 5.71ZM83.25 5.32L83.15 5.35L83.06 5.4L83.03 5.45L83.01 5.49L82.99 5.6V7.74L82.97 7.97L82.99 8.26V8.61L82.97 8.85V12.17L82.99 12.41V13.18L82.97 13.41L82.97 13.78L82.97 13.86V22.97L82.99 23.21V24.37L82.97 24.61V25.06L82.99 25.3L83 29.57L83.04 29.7L83.09 29.78L83.13 29.82L83.23 29.88L83.33 29.91L83.42 29.92H83.55L83.78 29.89H85.92L86.16 29.92H86.37L86.56 29.9L86.69 29.87L86.77 29.84L86.83 29.79L86.89 29.73L86.92 29.63L86.95 29.26V5.78L86.92 5.49L86.9 5.42L86.84 5.37L86.77 5.33L86.58 5.31H83.33L83.25 5.32Z'; let marks, word;
  M.mark = (c, x, y, s, cols = ['#ffffff']) => {
    marks = marks || MARK.map(d => new Path2D(d)); c.save(); c.translate(x, y); c.scale(s / 40, s / 40); c.translate(-.55, 1.7);
    marks.forEach((q, i) => { c.fillStyle = i > 4 && cols[1] || cols[0]; c.fill(q); }); c.restore();
  };
  /** The drawn lettering, letter by letter: [{ path, x, w }], in units where the whole word is 89.68 wide. */
  let bits = null;
  M.brandPieces = () => { if (bits) return bits; const L = WORD.split(/(?=M)/).map(d => { const X = []; let x = 0; d.replace(/([MLHVCZ])([^MLHVCZ]*)/g, (_, k, v) => { const n = (v.match(/-?\d*\.?\d+/g) || []).map(Number); if (k === 'H') X.push(n[0]); else if (k !== 'V') n.forEach((q, i) => { if (i % 2 === 0) X.push(q); }); }); return { d, a: Math.min(...X), b: Math.max(...X) }; }).sort((p, q) => p.a - q.a), G = []; L.forEach(l => { const g = G.at(-1); if (g && l.a < g.b - .3) { g.d += l.d; g.b = Math.max(g.b, l.b); } else G.push({ ...l }); }); return bits = G.map(g => ({ path: new Path2D(g.d), x: g.a - 47.32, w: g.b - g.a })); };
  /** The app icon: the white mark on the violet square. */
  M.appIcon = (c, x, y, s, r = .22) => { fillRR(c, x, y, s, s, s * r, lin(c, x, y, x + s * .7, y + s, [[0, '#a9b6ff'], [.45, '#6a4cf2'], [1, '#c39bff']])); M.mark(c, x + s * .2, y + s * .2, s * .6); };
  /** Brand names are written as text, except "milo.ai", which uses the real drawn lettering. */
  M.brandWidth = (c, s, o) => s === 'milo.ai' ? o.size * 3.02 : tw(c, s, o);
  M.brandText = (c, s, x, y, o) => {
    if (s !== 'milo.ai') return text(c, s, x, y, o); word = word || new Path2D(WORD); const w = o.size * 3.02, k = w / 89.68; if (o.align === 'center') x -= w / 2;
    c.save(); c.translate(x, y); c.scale(k, k); c.translate(-47.32, -29.75); c.fillStyle = o.color || '#fff'; c.fill(word); c.restore(); return w;
  };
  M.lockup = (c, x, y, h, p, color) => {
    if (p.logo && M.cover && (p.logo.naturalWidth || p.logo.width)) { const r = (p.logo.naturalWidth || p.logo.width) / (p.logo.naturalHeight || p.logo.height); c.drawImage(p.logo, x, y, h * r, h); return h * r; }
    M.mark(c, x, y, h, [color || '#fff']); const st = { size: h * 1.12, weight: 600, ls: -.045, color }; return h * 1.25 + M.brandText(c, p.brand || T.brand, x + h * 1.25, y + h * .84, st);
  };
  /** One cast-glass card, drawn once and reused. */
  M.glassCard = env => glassOnce(env);
  const done = {};
  const glassOnce = env => {
    const k = 'g' + env.s; if (done[k]) return done[k];
    const b = done[k] = document.createElement('canvas'); b.width = 520 * env.s; b.height = 400 * env.s; b.lw = 520; b.lh = 400;
    const c = b.getContext('2d'); c.scale(env.s, env.s); c.translate(20, 20);
    const w = 480, h = 360, r = 40;
    c.save(); c.translate(-9, 7); fillRR(c, 0, 0, w, h, r, lin(c, 0, 0, w * .5, h, [[0, 'rgba(203,228,241,.9)'], [.5, 'rgba(88,170,255,.95)'], [1, 'rgba(36,85,220,1)']])); c.restore(); // thickness
    c.save(); rr(c, 0, 0, w, h, r); c.clip();
    c.fillStyle = lin(c, 0, 0, 40, h, [[0, '#d4e7f2'], [.3, '#b8eafe'], [.62, '#72dcfa'], [.8, '#55a1ff'], [1, '#306bf4']]); c.fillRect(0, 0, w, h);
    c.fillStyle = rad(c, 130, 70, 0, 200, [[0, 'rgba(242,238,255,.95)'], [1, 'rgba(242,238,255,0)']]); c.fillRect(0, 0, w, h);
    c.fillStyle = rad(c, 60, 180, 0, 120, [[0, 'rgba(200,230,245,.8)'], [1, 'rgba(200,230,245,0)']]); c.fillRect(0, 0, w, h);
    c.fillStyle = lin(c, 0, h - 90, 0, h, [[0, 'rgba(56,116,247,0)'], [.45, 'rgba(72,133,253,.9)'], [1, 'rgba(36,86,222,.95)']]); c.fillRect(0, h - 90, w, 90);
    c.fillStyle = rad(c, 330, h, 0, 150, [[0, 'rgba(68,128,251,.95)'], [1, 'rgba(68,128,251,0)']]); c.fillRect(0, 0, w, h);
    c.fillStyle = lin(c, 0, 0, 46, 0, [[0, 'rgba(80,149,255,.85)'], [1, 'rgba(80,149,255,0)']]); c.fillRect(0, 60, 46, h);
    c.fillStyle = lin(c, 0, 0, 0, 46, [[0, 'rgba(240,242,245,.95)'], [1, 'rgba(240,242,245,0)']]); c.fillRect(0, 0, w, 46);
    c.restore();
    rr(c, 44, 40, w - 88, h - 96, 16); c.strokeStyle = 'rgba(43,101,240,.55)'; c.lineWidth = 2; c.stroke(); rr(c, 46, 42, w - 92, h - 100, 15); c.strokeStyle = 'rgba(255,255,230,.7)'; c.lineWidth = 1.4; c.stroke();
    fillRR(c, 54, 214, 104, 92, 18, lin(c, 54, 214, 158, 306, [[0, 'rgba(238,240,245,.86)'], [1, 'rgba(108,216,251,.7)']])); rr(c, 54, 214, 104, 92, 18); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.stroke();
    [0, 1, 2].forEach(i => { fillRR(c, 72 + i * 25, 234 + i * 4, 16, 50 - i * 4, 8, 'rgba(78,142,255,.8)'); rr(c, 72 + i * 25, 234 + i * 4, 16, 50 - i * 4, 8); c.strokeStyle = 'rgba(248,249,250,.8)'; c.lineWidth = 1.6; c.stroke(); });
    rr(c, 1.5, 1.5, w - 3, h - 3, r); c.strokeStyle = lin(c, 0, 0, w, h, [[0, 'rgba(255,255,255,.95)'], [.4, 'rgba(206,235,252,.8)'], [1, 'rgba(92,188,255,.8)']]); c.lineWidth = 3; c.stroke();
    rr(c, 8, 8, w - 16, h - 16, r - 7); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.5; c.stroke();
    for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? 'rgba(21,49,131,.45)' : 'rgba(255,255,255,.7)'; const a = Math.PI + i * .17; c.save(); c.translate(r + Math.cos(a) * (r - 4), r + Math.sin(a) * (r - 4)); c.rotate(a); c.fillRect(-4, -2, 8, 3.2); c.restore(); }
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
    M.frost(c, x, y, w, h, 6 * k, 8 * k); rr(c, x, y, w, h, 6 * k); c.fillStyle = o.fill || 'rgba(66,113,218,.42)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1; c.stroke();
    c.save(); rr(c, x, y, w, h, 6 * k); c.clip();
    fillRR(c, x + 11 * k, y + 13 * k, 28 * k, 28 * k, 6 * k, o.dark ? '#070707' : '#fff'); c.strokeStyle = o.dark ? '#fff' : '#122a69'; c.lineWidth = 1.5 * k; rr(c, x + 17.5 * k, y + 21 * k, 15 * k, 11.5 * k, 2.5 * k); c.stroke(); c.beginPath(); c.moveTo(x + 17.5 * k, y + 24.6 * k); c.lineTo(x + 32.5 * k, y + 24.6 * k); c.stroke();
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
    fillRR(c, 28, 40, 144, 18, 6, '#eef0ec'); text(c, p.site || 'shop.example', 40, 53, { size: 9, color: '#555' });
    c.fillStyle = g; c.fillRect(0, 66, 200, 62); text(c, p.shop || 'Copper Kettle', 14, 88, { size: 13, weight: 600 }); fillRR(c, 14, 98, 74, 17, 9, T.lime); text(c, 'Verified shop', 22, 110, { size: 8.5, weight: 500, color: g }); text(c, p.total || '$48.00', 186, 92, { size: 16, weight: 600, align: 'right' });
    fillRR(c, 12, 140, 176, 48, 8, '#1b41b4'); text(c, '15% off', 24, 160, { size: 12, weight: 600 }); text(c, 'Applied at checkout', 24, 175, { size: 8.5, alpha: .8 }); text(c, 'Applied', 178, 168, { size: 9.5, align: 'right' });
    fillRR(c, 14, 206, 30, 30, 7, '#0f2450'); text(c, 'Ceramic mug', 54, 219, { size: 11, weight: 500, color: '#222' }); fillRR(c, 54, 226, 48, 6, 3, '#dfe2e4'); rr(c, 146, 211, 40, 20, 5); c.strokeStyle = '#bfcfd3'; c.lineWidth = 1; c.stroke(); text(c, '1', 166, 225, { size: 11, color: '#333', align: 'center' });
    text(c, 'Preselected for you', 14, 268, { size: 9, color: '#555' }); fillRR(c, 12, 278, 176, 40, 7, '#17191a'); text(c, 'Pay by card', 26, 303, { size: 12 }); fillRR(c, 58, 336, 84, 7, 4, '#e1e4e6'); fillRR(c, 12, 362, 176, 42, 21, '#4987fd'); text(c, 'Pay now', 100, 388, { size: 13, weight: 500, align: 'center' });
    c.restore();
  };
  M.phone = (c, x, y, w, h, p) => { const k = w / 220; fillRR(c, x, y, w, h, 36 * k, '#0b0c0d'); rr(c, x + 1, y + 1, w - 2, h - 2, 35 * k); c.strokeStyle = '#6d7174'; c.lineWidth = 1.6 * k; c.stroke(); M.phoneUI(c, x + 9 * k, y + 9 * k, w - 18 * k, h - 18 * k, p); };
  /** Image slot. Draws img if given, else an illustration: 0 portrait, 1 phone in hand, 2 two people, 3 phone on a shelf. */
  M.photo = (c, w, h, kind, img) => {
    if (img && M.cover(c, img, 0, 0, w, h)) return;
    if (kind === 0) {
      c.fillStyle = lin(c, 0, 0, 0, h, [[0, '#4a96cf'], [1, '#8cc6ea']]); c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.35)'; [[.06, .8, .2], [.16, .72, .12], [.66, .5, .16], [.76, .56, .1]].forEach(a => { c.beginPath(); c.ellipse(w * a[0], h * a[1], w * a[2], h * .07, 0, 0, 7); c.fill(); });
      const k = h / 330; person(c, w * .43, h * .5, k, '#bd7d58', '#3b1f14', '#1f4bd0', true); fillRR(c, w * .43 - 74 * k, h * .5 - 84 * k, 148 * k, 25 * k, 12 * k, '#6a4cf2');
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
      c.fillStyle = '#e7d3b6'; c.fillRect(w * .62, 0, w * .4, h * .55); c.fillStyle = 'rgba(239,237,250,.9)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(w * (.45 + .06 * i), h * (.05 + .05 * M.rnd(i)), w * .008, 0, 7); c.fill(); }
      c.strokeStyle = '#6b6a68'; c.lineWidth = w * .009; c.beginPath(); c.moveTo(0, h * .33); c.lineTo(w * .32, h * .36); c.moveTo(w * .22, h * .36); c.lineTo(w * .15, h * .8); c.stroke();
      const k = h / 470; person(c, w * .81, h * .34, k * 1.02, '#e3b79c', '#33241e', '#1a3eae', false); person(c, w * .49, h * .46, k * 1.18, '#b87f5a', '#1c1412', '#5a69ad', true);
      c.strokeStyle = 'rgba(250,250,250,.9)'; c.lineWidth = 3 * k; [-30, 30].forEach(d => { c.beginPath(); c.arc(w * .49 + d * k, h * .46, 23 * k, 0, 7); c.stroke(); });
    } else {
      c.fillStyle = lin(c, 0, 0, w, 0, [[0, '#4f6499'], [1, '#a3a28a']]); c.fillRect(0, 0, w, h); c.fillStyle = '#7a4f3f'; [.2, .42, .72].forEach((x, i) => c.fillRect(w * x, 0, w * .03, h * (.8 - i * .1))); c.fillRect(w * .16, h * .3, w * .8, h * .06);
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
    c.strokeStyle = 'rgba(191,234,255,.14)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 77.5); c.lineTo(212 * (1 - q), 77.5); c.moveTo(212.5, 0); c.lineTo(212.5, h * (1 - q)); c.stroke();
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
      c.strokeStyle = 'rgba(191,234,255,.09)'; c.lineWidth = 1; c.beginPath(); c.moveTo(b + .5, 0); c.lineTo(b + .5, h); c.stroke(); vert(b - 14, p.typeface + ' ' + nm[i]);
    }
    text(c, p.letter, lerp(382, 150, q) + 120 * settle(t), oy + 482, st(800)); vert(606, p.typeface + ' Bold'); c.restore();
  };
  tile.logo = (c, w, h, t, p) => {
    c.fillStyle = lin(c, 0, 0, 0, h, [[0, '#0d1f3e'], [1, '#0c1d38']]); c.fillRect(0, 0, w, h);
    const st = { size: 72, weight: 600, ls: -.05 }, name = p.brand || T.brand, nw = M.brandWidth(c, name, st), full = 58 + 28 + nw, x = (w - full) / 2 - 90 * inv(h, 224, 464), y = h / 2 - 32, q = 1 - settle(t);
    c.save(); c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 1; c.setLineDash([3, 3]); [x, x + 62, x + 82, x + full].forEach(v => { c.beginPath(); c.moveTo(v + .5, 0); c.lineTo(v + .5, h * q); c.stroke(); }); [y, y + 64].forEach(v => { c.beginPath(); c.moveTo(0, v + .5); c.lineTo(w * q, v + .5); c.stroke(); }); c.restore();
    if (p.logo) { M.lockup(c, x, y, 64, p); return; }
    const m = settle(t - .04); c.save(); c.globalAlpha = 1 - m; M.mark(c, x + lerp(full / 2 - 30, 0, 1 - settle(t - .16)), y + 3, 58); c.restore();
    if (name === 'milo.ai') { const cut = [47, 75.3, 82, 87.6, 106.8, 111.5, 131.3, 137.4]; for (let i = 0; i < 7; i++) { const d = t - .2 - i * .025, k = nw / 89.68; if (d > 0) W(c, x + 84 + 22 * settle(d), y + 54, () => { c.globalAlpha *= clamp(d * 14); c.beginPath(); c.rect((cut[i] - 47.32) * k, -80, (cut[i + 1] - cut[i]) * k, 110); c.clip(); M.brandText(c, name, 0, 0, st); }); } } else [...name].forEach((ch, i) => { const d = t - .2 - i * .025; if (d > 0) text(c, ch, x + 84 + tw(c, name.slice(0, i), st) + (i ? st.ls * st.size : 0) + 22 * settle(d), y + 54, Object.assign({ alpha: clamp(d * 14) }, st)); });
  };
  const COUNT = [[0, .62], [.067, .6637], [.1, .679], [.167, .71], [.2, .726], [.267, .7727], [.333, .804], [.467, .8817], [.567, .928], [.667, .9907], [.767, 1]];
  tile.counter = (c, w, h, t, p) => {
    c.fillStyle = '#f8fbff'; c.fillRect(0, 0, w, h); const k = w / 344, z = keys([[0, 1.1], [.1, 1], [2, 1]], t);
    c.save(); c.translate(0, h - 248); c.strokeStyle = 'rgba(0,0,0,.05)'; [.32, .66].forEach(x => { c.beginPath(); c.moveTo(w * x, 0); c.lineTo(w * x, h); c.stroke(); });
    const n = t - .47; if (n > 0) { const e = settle(n), g = lerp(24, 7, clamp(n * 4)); c.save(); c.globalAlpha *= clamp(n * 12); c.shadowColor = '#5cc0ff'; c.shadowBlur = g; fillRR(c, 34 * k, 29 - 40 * e, 274 * k, 44, 7, lin(c, 34, 0, 308 * k, 0, [[0, '#5cc7ff'], [.06, '#59abff'], [.94, '#59abff'], [1, '#5cc7ff']])); c.shadowBlur = 0; text(c, p.payName, 51 * k, 57 - 40 * e, { size: 16.5 }); text(c, p.payAmount, 284 * k, 57 - 40 * e, { size: 15, align: 'right' }); c.restore(); }
    fillRR(c, 34 * k, 93, 274 * k * z, 132, 10, '#fff'); const v = keys(COUNT, t) * p.count; text(c, (p.countPrefix || '') + Math.round(v).toLocaleString('en-US') + p.countSuffix, 46 * k, 176, { size: 46.9, weight: 300, ls: -.08, color: '#122a68' }); text(c, p.countSub, 46 * k, 204, { size: 11.5, ls: .06, color: '#626c85' }); c.restore();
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
    [['headset', -119], ['note', 115]].forEach(a => { c.save(); c.globalAlpha = .5 * g; const r = 33 * (.5 + .5 * g) * k; fillRR(c, cx - r, cy + a[1] * k - r, r * 2, r * 2, 15, 'rgba(82,152,255,.28)'); M.icon(c, a[0], cx, cy + a[1] * k, 38 * k * (.5 + .5 * g), 'rgba(29,66,178,.75)', 2); c.restore(); });
    W(c, cx, cy, () => { c.scale(s * k, s * k); c.shadowColor = 'rgba(225,240,255,.8)'; c.shadowBlur = 16; fillRR(c, -57, -57, 114, 114, 24, '#132d72'); c.shadowBlur = 0; c.save(); rr(c, -57, -57, 114, 114, 24); c.clip(); c.filter = `blur(${7 * c.getTransform().a / Math.max(s, .01)}px)`; c.fillStyle = 'rgba(99,211,253,.75)'; c.beginPath(); c.ellipse(6, -62, 62, 20, 0, 0, 7); c.fill(); c.restore(); c.fillStyle = lin(c, 0, 0, 0, 57, [[0, 'rgba(27,64,178,0)'], [1, 'rgba(31,74,207,.7)']]); rr(c, -57, -57, 114, 114, 24); c.fill(); M.icon(c, p.icon || 'bars', 0, 0, 50, T.lime, 2.4); });
  };
  tile.phone = (c, w, h, t, p, env) => M.feathered(c, env, w, h, t, 1, p.image2, 26, 1, 3, [(w - 472) / 2, (h - 690) / 2, 472, 690]);
  tile.dock = (c, w, h, t, p) => {
    c.fillStyle = lin(c, 0, 0, w * .2, h, [[0, '#173697'], [.55, '#193ba5'], [1, '#2558e0']]); c.fillRect(0, 0, w, h);
    const q = lerp(1, 0, 1 - settle(t - .1)), px = 58 + 0 * q; rr(c, px, 86, w, 132, 38); c.fillStyle = 'rgba(42,99,238,.4)'; c.fill(); c.strokeStyle = 'rgba(130,229,246,.09)'; c.stroke();
    const app = keys([[0, 0], [.65, 0], [.68, .06], [.74, .55], [.79, .9], [.86, 1.05], [.98, 1]], t), hop = keys([[0, 0], [.87, 0], [.94, -20], [1.0, -37], [1.07, -37.5], [1.13, -36], [1.2, -22], [1.27, -8], [1.33, -1], [1.45, 0]], t);
    const s0 = i => keys([[0, 0], [.12 + i * .07, 0], [.16 + i * .07, .3], [.21 + i * .07, .75], [.27 + i * .07, 1.04], [.37 + i * .07, 1]], t), step = 101, y = 152, xs = i => 122 + step * i;
    const ic = (x, yy, s, fn) => { if (s > .01) W(c, x, yy, () => { c.scale(s, s); fn(); }); }, open = clamp(app);
    ic(xs(0) + 14 * (1 - open), y, s0(0), () => { fillRR(c, -42, -42, 84, 84, 19, '#fff'); text(c, p.day, 0, -17, { size: 17, weight: 700, color: '#d31430', align: 'center' }); text(c, p.date, 0, 27, { size: 50, weight: 300, color: '#222', align: 'center' }); });
    ic(xs(1), y + hop, app, () => { fillRR(c, -43, -43, 86, 86, 19, '#fff'); if (p.logo) M.cover(c, p.logo, -26, -26, 52, 52); else M.appIcon(c, -43, -43, 86, .221); });
    ic(lerp(xs(1) + 22, xs(2), open), y, s0(1), () => { fillRR(c, -42, -42, 84, 84, 19, '#1c1d1f'); c.fillStyle = '#fdfdfd'; c.beginPath(); c.arc(0, 0, 37, 0, 7); c.fill(); for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; text(c, String(i), Math.sin(a) * 28.5, -Math.cos(a) * 28.5 + 3.6, { size: 9.5, weight: 500, color: '#111', align: 'center' }); } c.lineCap = 'round'; const hand = (a, l, wd, col) => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(-Math.sin(a) * 5, Math.cos(a) * 5); c.lineTo(Math.sin(a) * l, -Math.cos(a) * l); c.stroke(); }; hand(-1.02, 19, 3, '#111'); hand(1.0, 28, 2.4, '#111'); hand(Math.PI + t * .105, 31, 1.3, '#7a5cff'); });
    ic(lerp(xs(2) + 18, xs(3), open), y, s0(2), () => { fillRR(c, -42, -42, 84, 84, 19, lin(c, 0, -42, 0, 42, [[0, '#d4d5d8'], [1, '#97999d']])); c.save(); c.rotate(t * .25); c.strokeStyle = '#46484c'; c.lineWidth = 6; c.setLineDash([3.2, 2.4]); c.beginPath(); c.arc(0, 0, 33, 0, 7); c.stroke(); c.setLineDash([]); c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.stroke(); c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(0, 0); c.lineTo(Math.cos(i * 2.094) * 25, Math.sin(i * 2.094) * 25); } c.stroke(); c.fillStyle = '#46484c'; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); c.restore(); });
  };
  const slab = (c, x, y, seed) => W(c, x, y, () => { // a standing glass bank card
    c.fillStyle = lin(c, 0, 0, 60, 300, [[0, '#8fb7cf'], [.5, '#3e73e8'], [1, '#2042a8']]); poly(c, [[0, 8], [36, 26], [150, 400], [106, 400]]); c.fill();
    c.strokeStyle = 'rgba(233,237,242,.75)'; c.lineWidth = 1.6; [[4, 10, 112, 400], [35, 26, 149, 400]].forEach(l => { c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.stroke(); });
    c.save(); poly(c, [[0, 6], [400, -2], [500, 400], [150, 400], [36, 26]]); c.clip(); c.fillStyle = lin(c, 40, 0, 330, 260, [[0, '#e0e8ed'], [.3, '#c7ebff'], [.6, '#5ccdff'], [1, '#5ccdff']]); c.fillRect(0, -10, 600, 500);
    [[150, 110, 90, '#539dff'], [250, 190, 80, '#4683fc'], [110, 40, 70, '#eef0f3'], [300, 90, 90, '#c1eaff']].forEach((b, i) => { c.fillStyle = rad(c, b[0] + seed * 10 * i, b[1], 0, b[2], [[0, rgba(b[3], .85)], [1, rgba(b[3], 0)]]); c.fillRect(0, -10, 600, 500); });
    c.fillStyle = 'rgba(240,241,244,.75)'; poly(c, [[0, 6], [400, -2], [404, 20], [36, 28]]); c.fill(); c.restore();
    W(c, 128, 88, () => { c.transform(1, .06, .28, 1, 0, 0); fillRR(c, 0, 0, 84, 62, 9, lin(c, 0, 0, 84, 62, [[0, '#f0f1f3'], [1, '#94bdd1']])); c.strokeStyle = '#677dac'; c.lineWidth = 1.5; rr(c, 28, 19, 28, 24, 5); c.stroke(); c.beginPath();[[0, 20, 28, 24], [0, 42, 28, 38], [84, 20, 56, 24], [84, 42, 56, 38]].forEach(l => { c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); }); c.moveTo(42, 0); c.lineTo(42, 19); c.moveTo(42, 62); c.lineTo(42, 43); c.stroke(); });
  });
  tile.cards = (c, w, h, t, p) => {
    c.fillStyle = lin(c, 0, 0, 0, h, [[0, '#262928'], [1, '#0d1e3b']]); c.fillRect(0, 0, w, h); const oy = h - 368;
    slab(c, 86, oy + 212 + 260 * settle(t - .12), 1); slab(c, 152, oy + 108 + 240 * settle(t), 0);
    const a = keys([[0, 0], [.36, 0], [.4, .5], [.46, .92], [.56, 1.03], [.66, 1]], t);
    if (a > .02) W(c, 115, oy + 193, () => { c.scale(a, a); M.frost(c, -32, -32, 64, 64, 8, 7); rr(c, -32, -32, 64, 64, 8); c.fillStyle = 'rgba(19,44,113,.72)'; c.fill(); c.strokeStyle = 'rgba(232,241,253,.24)'; c.stroke(); text(c, p.network, 0, 6, { size: 17, weight: 800, style: 'italic', ls: -.03, align: 'center' }); });
    const b = keys([[0, 0], [.7, 0], [.74, .3], [.8, .5], [.87, .8], [.93, .93], [1.03, 1]], t);
    if (b > .02) { const cw = 246 * b, ch = 58 * Math.min(1, .35 + .65 * b), x = lerp(158, 92, b), y = oy + 116 - ch / 2; M.glassChip(c, x, y, cw, ch, { title: p.cardName, sub: p.cardNo, fill: 'rgba(50,84,180,.55)', alpha: clamp(b * 2 - 1) }); }
  };
  tile.people = (c, w, h, t, p, env, chip = 1) => { M.photo(c, w, h, 2, p.image3); if (chip > .02) { const k = w / 680; c.save(); c.globalAlpha *= chip; M.glassChip(c, 44 * k, h - 115 * k, 240 * k, 62 * k, { title: p.cardName, sub: p.cardNo, dark: true, chev: true, fill: 'rgba(101,139,207,.42)' }); c.restore(); } };
  tile.shelf = (c, w, h, t, p) => M.photo(c, w, h, 3, p.image4);
  tile.cta = (c, w, h, t, p) => {
    c.fillStyle = lin(c, 0, 0, w, h, [[0, '#c6ebff'], [.5, '#abe9fc'], [1, '#d2edff']]); c.fillRect(0, 0, w, h); const st = { size: 24.2, weight: 400 }, nw = tw(c, p.button, st), full = nw + 28 + 78;
    const s = keys([[0, 0], [.1, 0], [.14, .3], [.2, .8], [.27, 1.04], [.35, 1]], t), o = 1 - settle(t - .4), bw = lerp(66, full, o), k = Math.min(1, w / 362) * s, cy = h / 2, r = 10;
    if (k > .01) W(c, w / 2, cy, () => {
      c.scale(k, k); const x = -bw / 2; c.shadowColor = 'rgba(19,45,116,.3)'; c.shadowBlur = 9; c.shadowOffsetY = 3; fillRR(c, x, -33, bw, 66, r, lin(c, 0, -33, 0, 33, [[0, '#020714'], [.6, '#030a1b'], [1, '#10275a']])); c.shadowColor = 'transparent';
      fillRR(c, bw / 2 - 59, -26, 52, 52, 8, '#bceafe'); c.strokeStyle = '#111'; c.lineWidth = 2; c.beginPath(); const ax = bw / 2 - 33; c.moveTo(ax - 9, 9); c.lineTo(ax + 9, -9); c.moveTo(ax - 5, -9); c.lineTo(ax + 9, -9); c.lineTo(ax + 9, 5); c.stroke();
      c.save(); c.beginPath(); c.rect(x, -33, Math.max(0, bw - 62), 66); c.clip(); M.layout(c, p.button, st).forEach((wd, i) => { const d = t - .5 - i * .1; if (d > 0) text(c, wd.s, x + 26 + wd.x, 8 + 24 * settle(d), Object.assign({ alpha: clamp(d * 9) }, st)); }); c.restore();
    });
  };
  const STAT = [[0, .828], [.07, .861], [.13, .906], [.2, .917], [.3, .956], [.4, .972], [.5, .983], [.63, .994], [.85, 1]];
  tile.stat = (c, w, h, t, p) => {
    c.fillStyle = '#8f7bff'; c.fillRect(0, 0, w, h); c.save(); c.shadowColor = '#6a4cf2'; c.shadowBlur = 22; fillRR(c, 12, 12, w - 24, h - 24, 12, '#6a4cf2'); fillRR(c, 10, 10, w - 20, h - 20, 12, '#6a4cf2'); c.restore();
    text(c, Math.round((keys(STAT, t) > .998 ? 1 : keys(STAT, t)) * p.stat) + p.statSuffix, 29, 77, { size: String(p.stat).length + String(p.statSuffix).length > 4 ? 60 : 66.8, weight: 400, ls: .004, color: '#ffffff' }); text(c, p.statLabel, 30, 111 + 10 * settle(t - .5), { size: 17, color: '#ece7ff', alpha: clamp((t - .5) * 6) });
  };
  tile.palette = (c, w, h, t, p) => {
    const cols = String(p.colors).split(',').map(s => s.trim()).filter(Boolean), n = cols.length, fin = n === 7 ? [0, .104, .211, .318, .424, .547, .77, 1] : null;
    let e = 0; const ws = cols.map((_, i) => { const a = i === 0 ? 1 : 1 - settle(t - (i - 1) * .066); return Math.max(0, a); }), born = ws.filter(v => v > 0).length, k = clamp(t - (n - 1) * .066, 0, .3) / .3;
    const wide = cols.map((_, i) => ws[i] * (i === born - 1 ? 2.6 : i === born - 2 ? 1.5 : 1)), sum = wide.reduce((a, b) => a + b, 0) || 1; let x = 0;
    cols.forEach((col, i) => { let nx = x + wide[i] / sum; if (i === n - 1) nx = 1; const a = fin ? lerp(e, fin[i], E.outCubic(k)) : e, b = fin ? lerp(nx, fin[i + 1], E.outCubic(k)) : nx; c.fillStyle = col; c.fillRect(a * w, 0, (b - a) * w + 1, h); x = nx; e = nx; });
  };
  const UP = [[0, .6216], [.05, .6497], [.12, .7648], [.2, .87], [.3, .98], [.42, .993], [.6, 1]];
  const glassTone = (c, x0, y0, x1, y1) => lin(c, x0, y0, x1, y1, [[0, '#a8e8fb'], [.25, '#5cc6ff'], [.5, '#91e7f8'], [.75, '#5aaeff'], [1, '#316cf4']]);
  M.bag = (c, x, y, k) => W(c, x, y, () => {
    c.scale(k, k);
    c.save(); c.transform(1, .19, 0, 1, 0, 0); fillRR(c, -96, 2, 180, 150, 10, lin(c, -96, 0, 90, 150, [[0, '#5cc1ff'], [.5, '#69d6fc'], [1, '#59abff']])); rr(c, -96, 2, 180, 150, 10); c.strokeStyle = 'rgba(242,247,254,.8)'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(4, 45, 24, 0, 7); c.arc(34, 45, 24, 0, 7); c.strokeStyle = 'rgba(49,107,244,.45)'; c.lineWidth = 3; c.stroke(); text(c, '5678 90', -92, 116, { size: 21, weight: 600, ls: .06, color: 'rgba(43,99,239,.75)' }); c.restore();
    const strap = (ox, oy, a) => { c.beginPath(); c.moveTo(78 + ox, 150 + oy); c.bezierCurveTo(80 + ox, 20 + oy, 178 + ox, 0 + oy, 184 + ox, 128 + oy); c.strokeStyle = a ? '#4f92ff' : '#5cbcff'; c.lineWidth = 15; c.stroke(); c.strokeStyle = '#a9e9fc'; c.lineWidth = 9; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.4; c.stroke(); };
    strap(22, -14, 1);
    c.fillStyle = lin(c, 0, 110, 90, 400, [[0, '#59acff'], [.5, '#2557df'], [1, '#193daa']]); poly(c, [[22, 116], [76, 108], [70, 420], [-6, 420]]); c.fill(); c.fillStyle = 'rgba(132,230,246,.5)'; poly(c, [[44, 114], [58, 111], [44, 420], [22, 420]]); c.fill();
    c.fillStyle = lin(c, 76, 108, 260, 380, [[0, '#a3e8fb'], [.25, '#e6eef8'], [.5, '#a8e8fb'], [.75, '#78dff9'], [1, '#55a0ff']]); poly(c, [[76, 108], [300, 122], [300, 420], [70, 420]]); c.fill();
    c.fillStyle = rad(c, 250, 330, 0, 120, [[0, 'rgba(55,115,247,.75)'], [1, 'rgba(55,115,247,0)']]); c.fillRect(74, 108, 230, 300); c.fillStyle = rad(c, 160, 300, 0, 90, [[0, 'rgba(127,227,247,.8)'], [1, 'rgba(127,227,247,0)']]); c.fillRect(74, 108, 230, 300);
    c.strokeStyle = 'rgba(248,249,250,.95)'; c.lineWidth = 3; c.beginPath(); c.moveTo(76, 108); c.lineTo(70, 420); c.moveTo(76, 108); c.lineTo(300, 122); c.stroke();
    strap(0, 0, 0);[[82, 140], [186, 130]].forEach(q => { c.fillStyle = '#4c8aff'; c.beginPath(); c.arc(q[0], q[1] + 6, 9, 0, 7); c.fill(); c.strokeStyle = '#f1f6ff'; c.lineWidth = 2; c.stroke(); });
    c.fillStyle = glassTone(c, -10, 280, 70, 380); c.beginPath(); c.ellipse(27, 332, 36, 43, -.12, 0, 7); c.fill(); c.strokeStyle = '#f0f5ff'; c.lineWidth = 3; c.stroke(); c.beginPath(); c.ellipse(27, 332, 27, 33, -.12, 0, 7); c.strokeStyle = 'rgba(41,96,235,.55)'; c.stroke(); text(c, '$', 27, 350, { size: 48, weight: 700, color: '#f0f5ff', align: 'center' });
  });
  tile.uptime = (c, w, h, t, p) => {
    c.fillStyle = T.forest; c.fillRect(0, 0, w, h); M.bag(c, 26, h - 330 + 8, .9); const full = h > 560;
    if (full) { text(c, (keys(UP, t - .1) * p.uptime).toFixed(1) + '%', 28, 90, { size: 65.4, weight: 400, ls: -.005, alpha: clamp((t - .06) * 9) }); String(p.uptimeLabel).split('|').forEach((l, i) => text(c, l.trim(), 26, 131 + i * 25 + 12 * settle(t - .22 - i * .08), { size: 17, color: '#5cb6ff', alpha: clamp((t - .22 - i * .08) * 7) })); }
  };
  M.arch = (c, x, y, k) => W(c, x, y, () => {
    c.scale(k, k);
    c.beginPath(); c.moveTo(20, 262); c.bezierCurveTo(24, 110, 70, 18, 146, 18); c.bezierCurveTo(226, 18, 278, 118, 286, 262); c.strokeStyle = '#549eff'; c.lineWidth = 46; c.stroke(); c.strokeStyle = lin(c, 0, 0, 280, 260, [[0, '#c6ebff'], [.3, '#5cbfff'], [.55, '#93e7f8'], [1, '#5cc6ff']]); c.lineWidth = 38; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.save(); c.translate(-9, -6); c.stroke(); c.restore(); c.strokeStyle = 'rgba(58,118,248,.4)'; c.save(); c.translate(9, 8); c.stroke(); c.restore();
    c.fillStyle = lin(c, -20, 0, 300, 0, [[0, '#5aaeff'], [.3, '#6bd8fc'], [.6, '#58aaff'], [1, '#5cc8ff']]); c.beginPath(); c.ellipse(140, 262, 178, 32, 0, 0, Math.PI); c.lineTo(-38, 360); c.lineTo(318, 360); c.lineTo(318, 262); c.fill(); c.fillStyle = lin(c, 0, 230, 0, 296, [[0, '#eef0f4'], [1, '#8be6f7']]); c.beginPath(); c.ellipse(140, 262, 178, 32, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.stroke(); c.strokeStyle = 'rgba(80,147,255,.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(140, 300, 178, 32, 0, 0, Math.PI); c.stroke();
    W(c, 160, 190, () => { c.rotate(.06); fillRR(c, -50, -58, 104, 112, 18, lin(c, -50, -58, 54, 54, [[0, '#5ccbff'], [.4, '#98e7f9'], [.7, '#5cc1ff'], [1, '#79e0f8']])); rr(c, -50, -58, 104, 112, 18); c.strokeStyle = 'rgba(42,97,236,.7)'; c.lineWidth = 3; c.stroke(); rr(c, -46, -54, 96, 104, 15); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(2, -20, 16, 0, 7); c.fill(); c.beginPath(); c.ellipse(2, 24, 29, 21, 0, Math.PI, 0); c.fill(); });
    c.fillStyle = lin(c, 170, 210, 240, 280, [[0, '#7be1f8'], [1, '#539cff']]); c.beginPath(); c.arc(208, 240, 29, 0, 7); c.fill(); c.strokeStyle = '#f1f6fd'; c.lineWidth = 3; c.stroke(); c.lineWidth = 6.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(195, 241); c.lineTo(205, 251); c.lineTo(222, 230); c.stroke();
  });
  tile.poster = (c, w, h, t, p) => {
    c.fillStyle = lin(c, 0, 0, 0, h, [[0, '#f7f8f9'], [1, '#fbfbfb']]); c.fillRect(0, 0, w, h); const sx = 22;
    M.lockup(c, sx + 9, 25, 19, p, '#0c1e3b'); M.arch(c, 6, 340, 1.06);
    const st = { size: 35.6, weight: 400, ls: -.014, color: '#08162e' }; let n = 0; String(p.posterTitle).split('|').forEach((l, j) => M.layout(c, l.trim(), st).forEach(wd => { const d = t - .16 - n++ * .07; if (d > 0) text(c, wd.s, 20 + wd.x, 109 + j * 36 + 18 * settle(d), Object.assign({ alpha: clamp(d * 10) }, st)); }));
    const d = t - .3, pw = tw(c, p.posterDate, { size: 14, weight: 500 }) + 14; if (d > 0) { c.save(); c.beginPath(); c.rect(22, 170, (pw + 4) * (1 - settle(d)), 40); c.clip(); fillRR(c, 24, 177, pw, 28, 7, '#5197ff'); text(c, p.posterDate, 31, 196, { size: 14, weight: 500 }); c.restore(); }
    if (t > .42) text(c, p.posterCta, 28, 226, { size: 9.8, weight: 500, color: '#0c1e3b', alpha: clamp((t - .42) * 8) });
  };

  /* ================= the montage ================= */
  const box = (c, r, fn, bg = '#000') => { const w = r[2] - r[0], h = r[3] - r[1]; if (w < 2 || h < 2) return; c.save(); rr(c, r[0], r[1], w, h, 14); c.clip(); c.fillStyle = bg; c.fillRect(r[0], r[1], w, h); c.translate(r[0], r[1]); fn(w, h); c.restore(); };
  const DEF = {
    brand: T.brand, typeLabel: 'Primary Typeface', typeface: 'DM Sans', letter: 'a', count: 3000, countPrefix: '', countSuffix: 'K', countSub: '76567 1726276', payName: 'Sam Rivera', payAmount: '+2000 USD', day: 'MON', date: '6', network: 'Card',
    cardName: 'Everyday card', cardNo: 'XXXX XXXX XXXX 8080', button: 'Book a demo', stat: 2500, statSuffix: '+', statLabel: 'Integrations', uptime: 99.9, uptimeLabel: 'Uptime, so your answers | are always there', colors: '#0b1a2e, #84e6f6, #5ccfff, #7a45ff, #0b1a2e, #2c66f2, #8f7bff',
    posterTitle: 'Meet your | AI analyst', posterDate: 'May 17th  | 3:30 PM  | LDN', posterCta: 'BOOK A DEMO', image1: null, image2: null, image3: null, image4: null, logo: null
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
        if (F >= 338) box(c, [keys([[338, 1258], [340, 1250], [341, 1220], [342, 1190]], F), 16, 1264, 704], () => { }, '#0b1a2e');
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

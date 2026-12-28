/* Starter for a film in the Krea style. Copy it, then change the words, the pictures and the times.
 * Times are seconds. Every shot starts exactly when the one before it ends, because each one hands its last picture to the next:
 * the letter opens onto the board, the line sinks behind the wall, the white panel becomes the search page, and the typed words lead to the next ones.
 * The beat is half a second, counted from the drop. Cuts sit on it from the drop on.
 * Everything here is a sample, figures and names included: put in your own, or leave the shot out.
 * Draw a few frames first:  node motion/edit.mjs my-krea.js --work folder --still 1,1.6,3,4.8,6,7.5,8.5,9.4,10.8,12,14,15.5,17 --sheet look.jpg
 */
const GRAIN = 1; // the dot screen. 0 is none, 1 is as in the video it came from
const shot = (id, a, z, props) => ['clip', a, z, { id, props: Object.assign({ grain: GRAIN }, props) }];
const LINE = 'Dozens of *reports*', TYPED = 'Built from your own data';
window.Edit = Motion.story({
  // font: 'editorial', // any pair from styles/fonts.jpg. Leave it out for the style's own font, which suits it best
  tint: 'milo', // or 'violet', as in the video it came from
  sound: {
    effects: true,
    // arp: the plucked figure starts. drop: the beat comes in, on the first letter of the line on black. out: the music goes dull, on the logo
    music: { bed: 'fastlane', arp: 1.85, drop: 5.5, out: 16.75 },
    gain: -3
  },
  shots: [
    shot('kr-title', 0, 1.85, { small: 'Introducing', words: 'Milo Reports', through: 'o' }),
    shot('kr-board', 1.85, 5.5, { chat: '>Are we low on anything?|Two lines run out by Friday|>Which ones?|>And who supplies them?|Oat bars and cold brew, both from Hill Farm|Shall I draft the order?|>Perfect' }), // pics: ['1.jpg', '2.jpg'] for your own
    shot('kr-line', 5.5, 6.8, { words: LINE }),
    shot('kr-wall', 6.8, 10, { before: LINE, bars: 'Oat bars,90,83|Cold brew,79,88|Granola,74,80|Honey,66,62|Green tea,51,55|Rye crackers,44,47', head: 'What sold / best this / week?', weeks: '03,04' }), // shots: ['a.mp4', 'b.png', 'c.png'] for your own screens
    shot('kr-search', 10, 11, { words: 'Ask about any order' }),
    shot('kr-type', 11, 12.65, { words: TYPED }),
    shot('kr-slot', 12.65, 14.5, { lead: TYPED, words: 'Ask it in', apps: 'mail|message-circle|calendar|bell|mic|milo' }), // logos: ['a.png', 'b.png'] for real ones
    shot('kr-swap', 14.5, 16.75, { words: 'In the tools you use|Ready on day one' }),
    shot('kr-end', 16.75, 20, { stay: 1.35 })
  ]
});

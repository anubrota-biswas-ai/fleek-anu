/* Starter for Notion Style, a product launch: copy it, then change the words, screens and times. No footage is needed.
 * Draw a few frames first:  node motion/edit.mjs my-launch.js --work folder --still 1,4,8 --sheet look.jpg
 * Then the video, with sound:  node motion/edit.mjs my-launch.js --work folder --out launch.mp4
 */
// Every cut falls on a beat, so times are written in beats: b(6) is six beats in. A bar is four.
const b = n => n * 60 / 110;
window.Edit = Motion.story({
  // font: leave this out to keep the style's own font. Or a pair from styles/fonts.jpg, for the big lines
  images: { /* wall: 'wallpaper.jpg', acme: 'acme.png' */ },
  sound: {
    effects: true, // every clip brings its own clicks, ticks and pops
    // stops: silence just before a reveal. bare: one held note under a headline. out: the band stops, only the last whistle is left
    music: { bed: 'groove', stops: [[b(9), b(10)]], bare: [[b(28), b(32)], [b(53), b(57)]], out: b(71) }
  },
  shots: [
    ['clip', b(0), b(6), { id: 'n-meet', props: { first: 'Meet', name: 'Milo Agents' } }],
    ['clip', b(6), b(10), { id: 'n-line', props: { words: 'For the work|nobody has time for.' } }],
    ['clip', b(10), b(19), { id: 'n-window', props: { title: 'Launch plan', typing: 'Notes from today', button: 'Start listening' /* , pictures: { image: 'wall' } goes beside props */ } }],
    ['clip', b(19), b(28), { id: 'n-voice', props: { people: 'Maya|Omar', lines: 'Can you pull the late orders before our call on Thursday?|Already done. See you then!' } }],
    ['clip', b(28), b(32), { id: 'n-pill', props: { doing: 'Summarising…', done: 'Recap done' } }],
    ['clip', b(32), b(40), { id: 'n-notes', props: {} }],
    ['punch', b(40), null, { across: 700, down: 420 }], // the cut itself zooms, towards this point
    ['clip', b(40), b(46), { id: 'n-menu', props: {} }],
    ['clip', b(46), b(53), { id: 'n-board', props: {} }],
    ['clip', b(53), b(57), { id: 'n-line', props: { words: 'Ask it anything.' } }],
    ['clip', b(57), b(63), { id: 'n-ask', props: {} }],
    ['clip', b(63), b(71), { id: 'n-dock', props: {} }],
    ['clip', b(71), b(77.5), { id: 'n-end', props: { line: 'Sell more, together' } }]
  ]
});

/* Starter for the Pletor style, a product launch: copy it, then change the words and pictures. No footage is needed.
 * Draw a few frames first:  node motion/edit.mjs my-launch.js --work folder --still 1,4,8 --sheet look.jpg
 * Then the video, with sound:  node motion/edit.mjs my-launch.js --work folder --out launch.mp4
 */
// Every cut falls on the music, so times are written in half bars: h(3) is three half bars in. Quarters are fine: h(1.75).
const h = n => n * 16 / 15;
const ask = 'Which campaigns are burning budget this month?', steps = 'Read 412 campaigns from every ad account|Matched spend to orders|Checked the last 21 days|Writing the answer';
window.Edit = Motion.story({
  // font: leave this out to keep the style's own font. Or a pair from styles/fonts.jpg, for the big lines
  tint: 'milo', // the original colours with Milo blue buttons. 'warm' has the orange buttons, 'blue' is all Milo colours
  images: { /* one: 'one.jpg', two: 'two.jpg' */ },
  sound: {
    effects: true, gain: -2, // every clip brings its own sounds. gain: how loud it all is
    // drop: where the bass and kick join, on the name. breaks: the kick and bass rest. thin: only held chords are left. out: the last chord
    music: { bed: 'bounce', drop: h(3), breaks: [[h(10), h(12)]], thin: h(33), out: h(36) }
  },
  shots: [
    ['clip', h(0), h(1.75), { id: 'p-words', props: { words: 'What if|your|data' } }],
    ['clip', h(1.75), h(5), { id: 'p-streams', props: { left: 'Could', right: 'Answer', tag: '2.0' } /* , pictures: { pics: ['one', 'two'] } */ }],
    ['clip', h(5), h(8), { id: 'p-row', props: { tag: '2.0' } }],
    ['clip', h(8), h(10), { id: 'p-trio', props: { doc: 'Orders' } }],
    ['clip', h(10), h(12.75), { id: 'p-tools', props: { words: 'Connect|your|live|data', then: 'In a few clicks' } }],
    ['clip', h(12.75), h(15), { id: 'p-ask', props: { title: 'What do you want to know?', ask, stop: 28, type: 'editorial' } }],
    ['clip', h(15), h(16.75), { id: 'p-press', props: { title: 'What do you want to know?', ask, from: 28, type: 'editorial' } }],
    ['clip', h(16.75), h(18.5), { id: 'p-steps', props: { ask, steps } }],
    ['clip', h(18.5), h(20.25), { id: 'p-show', props: { head: 'Spend by campaign', ask, steps } }],
    ['clip', h(20.25), h(22), { id: 'p-board', props: { ask } }],
    ['clip', h(22), h(25.5), { id: 'p-wall', props: {} }],
    ['clip', h(25.5), h(28.75), { id: 'p-pages', props: { pages: 'phone|web|grid', softStart: false } }],
    ['clip', h(25.5) - .64, h(25.5) + .76, { id: 'p-wave', props: {} }], // the wave hides the cut before it
    ['clip', h(28.75), h(30.75), { id: 'p-drift', props: { word: 'Every team' } }],
    ['clip', h(30.75), h(33), { id: 'p-ring', props: { small: 'Always from your own', big: 'live data', stay: true } }],
    ['clip', h(33), h(35.25), { id: 'p-name', props: { line: 'Your AI decision partner', ring: h(2.25) } }], // the ring leaves as the name lands
    ['clip', h(35.25), h(38), { id: 'p-url', props: { url: 'milo.ai', at: h(.75) } }]
  ]
});

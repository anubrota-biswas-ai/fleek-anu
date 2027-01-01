/* Starter for the podcast edit. Copy it, then change the words, the pictures and the times.
 * Times are seconds in the finished cut. Small line / big words, one block a line. The words are timed from words.json.
 * Everything on the pages is a sample: put in your own, or leave the page out.
 * Draw a few frames first:  node motion/edit.mjs my-podcast.js --src cut.mp4 --work folder --still 1,3,6 --sheet look.jpg
 */
const page = (id, a, z, props, more) => ['clip', a, z, Object.assign({ id, props: props || {} }, more)];
window.Edit = Motion.story({
  font: 'milo', // or any pair from styles/fonts.jpg
  // head: [790, 1010], // the left and right edge of the speaker's head, 0 to 1280. Words keep clear of it. One shot can have its own: ['talk', 4, 6, { head: [500, 700], ... }]
  tint: 'milo', // or 'green', as in the video it came from
  images: { /* office: 'office.jpg', team: 'team.jpg' */ },
  sound: {
    effects: true,
    // drop: the bass comes in. bare: only thin high notes. lift: a climb that ends on a cut. stops: silence. cut: everything stops dead and one note rings on
    music: { bed: 'undertow', drop: 4.2, bare: [[15.96, 18.56], [30.8, 35]], lift: [[31.4, 35], [38, 40.88]], stops: [[14.8, 15], [35.56, 36.2]], cut: 40.88 },
    voice: 0, gain: 0
  },
  shots: [
    ['talk', 0, 1.88, { open: true, place: 'low', text: 'What we want is / answers, / not dashboards' }],
    page('pod-window', 1.88, 3.72, { one: 'Ask', oneSmall: 'anything', two: 'Act', twoSmall: 'on it' }),
    page('pod-strip', 3.72, 5.36, { stop: 4 } /* , { pictures: { pics: ['office', 'team'] } } */),
    ['flash', 5.36],
    ['talk', 5.36, 7.28, { drain: .55, text: 'What surprised us / was the silence' }],
    ['flash', 7.28],
    page('pod-call', 7.28, 9.6),
    page('pod-sync', 9.6, 10.6),
    page('pod-name', 10.6, 12.96, { name: 'Maya Chen', role: 'Head of Data at Milo' }),
    ['soft', 12.96],
    ['talk', 12.96, 14.92, { text: 'So we looked at / every order' }],
    ['soft', 14.92],
    ['talk', 14.92, 15.96, { zoomFrom: 1.1, zoomTo: 1.14, text: 'from the / last three years' }],
    page('pod-wall', 15.96, 18.56),
    page('pod-panels', 18.56, 19.24),
    page('pod-scatter', 19.24, 19.96),
    page('pod-bars', 19.96, 20.68),
    page('pod-approve', 20.68, 22),
    page('pod-ranges', 22, 22.8),
    page('pod-sides', 22.8, 24.08),
    ['flash', 24.08],
    ['talk', 24.08, 26.6, { text: 'Everyone was planning / the same week|three / different ways' }],
    ['soft', 26.6],
    ['talk', 26.6, 27.48, { zoomFrom: 1.12, zoomTo: 1.15, text: 'and nobody / knew' }],
    ['flash', 27.48],
    page('pod-ring', 27.48, 29.44),
    page('pod-reviews', 29.44, 30.8),
    page('pod-paper', 30.8, 32),
    ['flash', 32],
    page('pod-prompt', 32, 32.8),
    page('pod-lit', 32.8, 35, { words: 'Wrong|by|Tuesday' }),
    page('pod-plan', 35, 36.4),
    ['soft', 36.4],
    ['talk', 36.4, 40.88, { text: 'Now there is / one plan|that everyone / can see' }],
    ['black', 40.88, 42.6]
  ]
});

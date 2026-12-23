/* Starter for the clean data launch: a speaker, cut with full-screen charts. Copy it, then change the words, figures and times.
 * Times are seconds in the finished cut. Figures here are samples: put in real ones, or leave the chart out.
 * Draw a few frames first:  node motion/edit.mjs my-launch.js --src cut.mp4 --work folder --still 1.5,4,9 --sheet look.jpg
 */
window.Edit = Motion.story({
  font: 'milo',
  images: { /* page: 'website.png' */ },
  sound: {
    effects: true, // every clip brings its own ticks, sweeps and taps
    // open: how long the music takes to brighten. stops: silence before each reveal, back on the beat. Beats are half a second apart, so keep the cuts to whole and half seconds
    music: { bed: 'steady', open: 16, bass: 16, stops: [[7.5, 8], [15.5, 16]] },
    voice: 0, gain: 0 // turn either one up or down, in dB
  },
  shots: [
    ['clip', 0, 4, { id: 'launch-title', props: {} }],
    ['clip', 8, 13, { id: 'launch-bars', props: {} }],
    ['clip', 16, 21, { id: 'launch-split', props: {} }],
    ['clip', 25, 30, { id: 'launch-share', props: {} }],
    ['clip', 34, 40, { id: 'launch-panels', props: {} }],
    ['clip', 46, 50, { id: 'launch-end', props: {} }]
  ]
});

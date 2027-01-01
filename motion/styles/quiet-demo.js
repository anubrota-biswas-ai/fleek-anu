/* Starter for the quiet demo. Copy it, then change the words, the pictures and the times.
 * Times are seconds. The clips share one page colour, so they follow each other without a transition.
 * Cut each one to the sentence it belongs to: see "Fit it to the voice" in quiet-demo.md. Everything on the screens is a sample.
 * Draw a few frames first:  node motion/edit.mjs my-demo.js --work folder --still 2,8,20 --sheet look.jpg
 */
const page = (id, a, z, props, more) => ['clip', a, z, Object.assign({ id, props: props || {} }, more)];
window.Edit = Motion.story({
  // font: leave this out to keep the style's own fonts. A pair from styles/fonts.jpg changes the words, not the screens
  tint: 'milo', // the one accent colour. 'indigo' is the original
  images: { /* app: 'our-app.png', site: 'our-site.png', ana: 'ana.jpg' */ },
  sound: {
    effects: true,
    // low: the bass comes in. beat: the brushes. bare: chords only. out: the last chord
    music: { bed: 'daylight', low: 5.333, beat: 13.333, bare: [[18.667, 26.667], [79.5, 86]], out: 133.333 },
    voice: 0, gain: 0
  },
  shots: [
    // what is at stake
    page('demo-rule', 0, 3.2),
    page('demo-ring', 3.2, 4.9),
    page('demo-bloom', 4.9, 7.3, { title: 'PEACE OF MIND', name: 'YOUR NAME' } /* , { pictures: { image: 'app' } } */),
    page('demo-alerts', 7.3, 10.6),
    page('demo-coin', 10.6, 13.7, { amount: '1500' }),
    page('demo-cloud', 13.7, 16.3, { amount: '£1500' }),
    page('demo-dots', 16.3, 18.6),
    page('demo-compare', 18.6, 20.8),
    page('demo-path', 20.8, 22.5),
    page('demo-wheel', 22.5, 24.6),
    page('demo-digits', 24.6, 26.9),
    // the product
    page('demo-window', 26.9, 30.7),
    page('demo-voice', 30.7, 37.6),
    page('demo-lock', 37.6, 39.4),
    page('demo-review', 39.4, 43.6),
    page('demo-ask', 43.6, 47.5),
    page('demo-draft', 47.5, 49.7),
    page('demo-stack', 49.7, 53.4),
    page('demo-row', 53.4, 55.4),
    page('demo-verify', 55.4, 59),
    page('demo-mic', 59, 62.6),
    page('demo-steps', 62.6, 66.4),
    page('demo-feed', 66.4, 70),
    // where it goes
    page('demo-cube', 70, 74.4),
    page('demo-wave', 74.4, 78.2),
    page('demo-check', 78.2, 84.6),
    page('demo-toggles', 84.6, 88.9),
    page('demo-orbit', 88.9, 91.6),
    page('demo-slider', 91.6, 97.1),
    page('demo-found', 97.1, 102.2),
    page('demo-coins', 102.2, 106),
    // page('demo-speaker', 106, 113, { name: 'Your name', role: 'CEO' }),   needs a shot of a person: add --src cut.mp4
    // how it works
    page('demo-code', 106, 109.8),
    page('demo-chess', 109.8, 111.8),
    page('demo-track', 111.8, 113.6),
    page('demo-circle', 113.6, 115.5),
    page('demo-pair', 115.5, 118.4),
    page('demo-flower', 118.4, 120.7),
    page('demo-name', 120.7, 123),
    page('demo-chips', 123, 127.6),
    page('demo-editor', 127.6, 129.6),
    page('demo-site', 129.6, 133.4),
    page('demo-people', 133.4, 137.6)
  ]
});

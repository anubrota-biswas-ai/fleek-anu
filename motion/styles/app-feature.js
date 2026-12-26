/* Starter for an app feature film. Copy it, then change the words, the pictures and the times.
 * Times are seconds. Each shot starts exactly when the one before it ends: the light runs on across the cut.
 * The cuts sit on the beat of the music, which is .77 seconds long and counted from the drop. Move them a beat at a time.
 * With a voice, give a shot  at: '0,.42,.82'  the seconds at which each of its words is said, counted from the start of the shot.
 * Everything here is a sample, figures included: put in your own, or leave the shot out.
 * Draw a few frames first:  node motion/edit.mjs my-feature.js --work folder --still 2,7,11,17,22,26,32,34 --sheet look.jpg
 */
const LIGHT = .8; // 0 is plain black, 1 is as bright as the video it came from
const shot = (id, a, z, props) => ['clip', a, z, { id, props: Object.assign({ clock: a, light: LIGHT }, props) }];
window.Edit = Motion.story({
  // font: 'editorial', // any pair from styles/fonts.jpg. Leave it out for the style's own font, which suits it best
  tint: 'milo', // or 'azure', as in the video it came from, or 'navy', as on milo.ai/data-platform
  sound: {
    effects: true,
    // drop: the bass comes in, here on the page that builds. thin: bass and drums rest while the app is on screen. lift: air rising into a cut. hits: one deep hit
    music: { bed: 'deepend', drop: 8.48, lift: [[7.2, 8.48], [47.1, 48.48]], thin: [[35.4, 48.48]], hits: [48.48], out: 52.2 },
    gain: -1.5
  },
  shots: [
    shot('af-arch', 0, 3.6, { words: 'Checking stock / shouldn’t take all morning' }),
    // shot('af-knot', 3.6, 6.4, { word: 'The hold-up' }), // for a problem with a name
    shot('af-logo', 3.6, 8.48, { words: 'Milo turns questions into answers', swap: 'instantly', turn: 3.1 }),
    shot('af-page', 8.48, 13.08, { caps: 'Build / your / reports', head: 'Ask for a report', first: 'in minutes', then: 'not days' }),
    shot('af-line', 13.08, 15.4, { words: 'No spreadsheet required', after: 'top' }),
    shot('af-ring', 15.4, 19.24, { words: 'Your orders, your stock / in one place' }),
    shot('af-orbit', 19.24, 23.88, { apps: 'mail|database|shopping-bag|receipt|calendar', at: '.8,1.57,2.34,2.92,3.3' }),
    shot('af-split', 23.88, 28.48, { words: 'Dashboards|Workflows|Reports', screens: 'board|flow|list', at: '0,1.55,2.85', whole: true }),
    shot('af-prompt', 28.48, 32.32, { words: 'Show me late orders by supplier, with the reason…', press: 3.15 }),
    shot('af-app', 32.32, 35.4, {}),
    shot('af-share', 35.4, 38.48, { typed: 'buying@example.com', button: 'Share' }),
    shot('af-job', 38.48, 40.8, { words: 'Monday report', done: 'Sent' }),
    shot('af-line', 40.8, 43.88, { words: 'Reports that keep up / with the business' }),
    shot('af-depth', 43.88, 48.48, { word: 'Sorted' }),
    shot('af-end', 48.48, 54.2, { words: 'Try Milo with one question today' })
  ]
});

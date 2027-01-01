/* Starter for the podcast trailer. Copy it, then change the words, the pictures and the times.
 * Times are seconds in the finished cut. The words are timed from words.json, so write them as they are said.
 * In text: | next block, / next line, # big serif, ## big and plain, $ figure, *blue*, and > < ^ for right, left and middle.
 * Everything here is a sample: put in your own, or leave the part out.
 * Draw a few frames first:  node motion/edit.mjs my-trailer.js --src cut.mp4 --work folder --still 1,6,12,20,30 --sheet look.jpg
 */
const GUEST = { who: 'guest', side: 'left' /* , head: [700, 900] */ }; // the edges of the head across the shot, 0 to 1280. prep.py cutout prints them
const HOST = { who: 'host', side: 'right' /* , head: [470, 660] */ };
const say = (a, z, text, who, more) => ['say', a, z, Object.assign({ text }, who, more)];
const page = (id, a, z, props, more) => ['clip', a, z, Object.assign({ id, props: props || {} }, more)];
// The drawn people. Match them to yours: skin, hair, style ('bun', 'curls', 'short', 'bob', 'long', 'bald'), top, trim, legs, shoes, chair, beard, glasses.
const PEOPLE = { /* guest: { hair: '#2b2320', style: 'bob', top: '#31508c' }, host: { style: 'short', glasses: false } */ };
window.Edit = Motion.story({
  // font: 'editorial', // any pair from styles/fonts.jpg. Leave it out for the style's own fonts, which suit it best
  tint: 'milo', // or 'dusk', as in the video it came from
  standIn: true, // take this out when you have footage
  images: { /* phone: 'close-up.jpg' */ },
  sound: {
    effects: true,
    // roll: the plucked figure, no bass. ring: one high note. lift: air rising into a cut. warm: held chords. bare: bass out. hits: deep hits. swell: grows to the end. cut: dead stop, one note rings
    music: { bed: 'slowburn', lift: [[7.4, 8.8], [10.4, 11.6], [23.2, 24.8]], roll: [[11.6, 24.6]], ring: [[24.84, 29.2]], bare: [[29.2, 32.3]], warm: [[33.8, 41]], hits: [24.84, 32.36, 37.4], swell: [38.6, 44.3], cut: 44.4 },
    extra: [['air', 19.75, { len: .6, gain: -8 }], ['drop', 32.3, { gain: 0 }], ['roll', 32.36, { gain: -8 }]], // the words cross over, the figure lands
    voice: 0, gain: 0
  },
  shots: [
    say(0, 4.6, 'We were / #guessing / every single week | and nobody / ever / #noticed', GUEST, { focus: true, hand: 1, punch: 2.62 }),
    page('tr-studio', 4.6, 8.8, Object.assign({ bubbles: 'I still can’t believe | we ran forty stores / off that one sheet', before: '£', sum: 320, after: 'K', count: 2.6 }, PEOPLE)),
    say(8.8, 11.6, 'How did you / find the *answer* / in the end?', HOST, { soft: true }),
    say(11.6, 14.2, 'Honestly / it was a / #Tuesday', GUEST, { tuck: true }),
    say(14.2, 16.2, '^ #one question', { who: 'wide' }, { from: 1, to2: 1.05 }),
    say(16.2, 18.4, 'It was / almost / #too easy', GUEST, { focus: true }),
    say(18.4, 21.8, '< What did you / do with | > all that / #time?', { who: 'host', x: 640 }),
    say(21.8, 24.84, 'I went / #home / early', GUEST, { tuck: true, punch: 23.8 - 21.8 }),
    page('tr-phone', 24.84, 29.2, { one: 'People think / it’s about / #price', two: 'It’s nearly / always / #timing', turn: 2.1 } /* , { pictures: { picture: 'phone' } } */),
    say(29.2, 31, 'What did it / *save* you?', HOST, { soft: true }),
    say(31, 33.8, 'The first year / it saved us / $£240,000', GUEST, { size: 46, from: 1.05 }),
    say(33.8, 35.8, 'and that was a / #quiet year', GUEST, { from: 1.12, to2: 1.06, y: 330, size: 60 }),
    say(35.8, 37.4, '> No way', HOST, { echo: 'and that was a / #quiet year', from: 1.02, size: 60 }),
    page('tr-player', 37.4, 42.4, { words: '$40 stores / to plan for | Where would you | *start* with | #just one week?', title: 'The question that changed how we plan', channel: 'Stockroom Stories' }),
    say(42.4, 45.8, 'I’d start with…', GUEST, { from: 1, to2: 1.03, fade: 1.1, soft: true }),
    ['black', 45.8, 47.2]
  ]
});

# Pletor

For a product launch with no speaker, where nothing simply appears. Words, pictures and pages all arrive through a moving band of colour, settle, then shrink, spin or melt into the next thing. It feels rich and confident, and it suits a product that makes or finds a lot of things.

Starter file: `pletor.js`, a whole 40 second film. Code: `../src/pletor.js` and `../src/sound.js`. Every clip is in the gallery under "Product launch: Pletor", with its sound. The name says what the style is like. Never use that company's logo, pictures or wording.

## The look

- Pale, empty pages. One thing in the middle at a time, with a lot of room round it.
- **The travelling colour** is the whole style. Letters go gold, pink, purple, black, right end first. Pictures arrive in swapped colours and turn true about half a second later.
- Pages are a warm off-white, type is black Inter, and the pictures are many colours: green, pink, blue, orange. Milo is only in the logo and the blue button.
- `tint: 'milo'` keeps the colours of the original and makes the button Milo blue. `'warm'` has the original orange button. `'blue'` turns everything sky, blue and violet: use it only when someone asks for all Milo colours.
- Lots of pictures: 8 to 38 at once, in rounded tiles. Your own pictures make the biggest difference. Without them, drawn tiles are used.
- One upright serif line, over the ask box only. Everything else is medium weight.

Any of the 12 font pairs works for the big words: set `font`. Graphical elements are not used here.

## Clips

Use them with `['clip', start, end, { id, props }]`. For your own pictures add `pictures: { pics: ['one', 'two'] }` beside `props`.

| Say | `id` | Use it for |
| --- | --- | --- |
| Words inside four corners | `p-words` | The first half of the opening line |
| Two streams, then the name | `p-streams` | The second half, and the name. `at` is when the name lands |
| A row that curls into a ring | `p-row` | What goes into the product |
| Three things become one icon | `p-trio` | Bringing it together. Follows the ring |
| A pill that plugs in your apps | `p-tools` | Integrations. `pics` takes real app logos |
| Colour bubble opens the ask box | `p-ask` | The product is opened and a question is typed |
| The button is pressed | `p-press` | Straight after, same words. `from` is how many letters were already typed |
| Steps stacking up | `p-steps` | What it does while you wait |
| Colour rises into a picture | `p-show` | The first result |
| The whole page fills up | `p-board` | Everything it made |
| A wall, then the picks | `p-wall` | Many options, the best ones chosen |
| Pages turn past on a wheel | `p-pages` | Every place it can be used. `pics` takes real screenshots |
| Big words among pictures | `p-drift` | Two or three words about scale |
| A ring of pictures | `p-ring` | The promise |
| The name, then a line | `p-name` | The end. `ring` lets it land while the ring leaves |
| The address is pressed | `p-url` | The last picture |
| A wave of colour | `p-wave` | Transition. Lay it over a cut, starting .64 seconds before it |
| Soft cut | `p-melt` | The gentle transition, starting .4 seconds before a cut |

## Movement and cuts

- Fast arrival, then a slow drift. Almost everything settles within half a second.
- Each shot ends on the shape the next one starts with: the ring ends on a point, the point opens as three things, those become the icon, the icon opens into the pill.
- Hard cuts are hidden: a blur, the bubble, the wave, or a matching shape.
- Every shot keeps creeping forward by one or two per cent.
- Shots last two to three and a half seconds. One big wave in a film is enough.

## Sound

| Moment | Sound |
| --- | --- |
| A word arrives | `pip` |
| Pictures pour in | `shuffle` |
| Just before the name | `riser` |
| The name lands | `boom` |
| Things scatter or spin | `swarm` |
| An app plugs in | `dock` |
| The bubble opens | `glint` |
| Typing and steps | `knock` |
| The button | `press` |
| The wall lights up | `flutter` |
| A page turns, a wave passes | `whoosh` |

Music: `{ bed: 'bounce' }`, 112.5 beats a minute. The starter counts in half bars of 1.07 seconds, so every cut lands.

- `drop`: only the knocks play until the name lands, then the bass and kick join.
- `breaks`: the kick and bass rest, usually under the apps.
- `thin`: from the last name on, only held chords and the knocks.
- `out`: the last chord, on the press. Then nothing.

The music and all the sounds are made by the library, so they are free to use anywhere.

## Before you start

- Ask the four questions in `.claude/skills/edit-video/SKILL.md`, every time. Ask also for the feature's name, the opening question it answers, one real thing a customer would type, and 10 to 30 pictures or screenshots.
- No footage is needed.

## Rules

1. The opening line is one sentence split over two clips: "What if your data" and "could answer".
2. The words typed in `p-ask`, `p-press`, `p-steps`, `p-show` and `p-board` must be the same.
3. Show only what the product really does. The screens are drawings, so check the wording with the product team.
4. Never show a customer's name, logo or pictures without permission.
5. The end is the name, one line and the address. Leave a full second of stillness.

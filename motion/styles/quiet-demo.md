# Quiet demo

For a product film that a voice explains from start to finish. The page is almost white and almost empty. One small thing at a time does what the voice says: a rule draws itself, a card fills in, a pointer presses. It feels calm, clever and exact.

People may call it "quiet demo", "the calm demo", "product demo style" or "the one with the dots".

Starter file: `quiet-demo.js`, a whole film with all 42 clips that need no footage. Code: `../src/demo.js` and `../src/demo-app.js`. Every clip is in the gallery under "Product launch: Quiet demo", with its sound.

## A light touch

This holds for every style that comes from a reference video, not only this one. The reference already looks good. Adapt it, do not redesign it.

- Swap **one** colour: the reference's own brand colour becomes Milo blue.
- Put in the real Milo logo, and words about Milo.
- Leave everything else as it was: its fonts, its page colour, its black, its greys, its warm colours, its layout, its spacing, its timing.
- Green still means yes, red still means no, orange still means wait.
- If a page has many colours, it keeps many colours. A film all in blue, navy and violet looks machine-made.
- If someone wants more Milo in it, they will ask.

## The look

- The page is `#fcfcfc`. Cards are white with a hairline and hardly any shadow. At least two thirds of the frame is empty.
- Archivo for the words, Inter for the screens, JetBrains Mono for figures and code. They are the style's own. A pair set with `font` changes the words only.
- One accent, `tint: 'milo'`. `tint: 'indigo'` is the original. Orange tags wait for someone, green tags are done, red is stopped.
- Lots of colour appears four times only: the ring of cards, the flowers, the cloud and the "found" page. That is why it works.
- Words arrive one after another, from pale accent to black, without moving much.
- Things turn into each other: a dot becomes a circle, a circle a square, three dots a word. Prefer that to a cut.
- The pointer is small and black. It arrives, presses once and leaves.
- The camera never quite stops. It creeps in by about one percent a second.

## Clips

Use them with `['clip', start, end, { id, props }]`. Put your own pictures in with `pictures` beside `props`.

| Clip | What it is | Good for |
| --- | --- | --- |
| `demo-rule` | Two conditions and a result | A rule or a condition |
| `demo-ring` | Ring of cards | “So many of them” |
| `demo-bloom` | Card in flower | The good outcome, a promise |
| `demo-alerts` | Alerts pile up on a phone | Money or messages coming in |
| `demo-coin` | Dot, circle, amount | An amount that matters |
| `demo-cloud` | Through a cloud | Noise, too much going on |
| `demo-dots` | Words melt into dots | Joining two phrases |
| `demo-compare` | Two long codes compared | A mistake nobody would spot |
| `demo-path` | It sets off | Something is sent |
| `demo-wheel` | Wheel of places | It goes to the wrong place |
| `demo-digits` | Picture made of digits | Data, security, “made of numbers” |
| `demo-mic` | Microphone, then one big line | “Just say it” |
| `demo-wave` | Dots of a voice, then the words | A spoken question |
| `demo-cube` | Circle, square, cube, lattice | It grows more complex |
| `demo-orbit` | Welcome, dot, what is new | Introducing something new |
| `demo-circle` | Dots round the word | Agreement |
| `demo-pair` | Two dots talk | Two things checking each other |
| `demo-flower` | Dots, flower, press | “All in one place”, before the logo |
| `demo-track` | Checks run along a curve | Many checks in a row |
| `demo-name` | Shape opens as the logo | The logo |
| `demo-people` | Everyone comes to the logo | The end card |
| `demo-window` | App window falls together | First sight of the product |
| `demo-voice` | Spoken request | A request with details in it |
| `demo-lock` | Padlock | Control, permission |
| `demo-review` | Order stopped by a rule | A rule stops a bad order |
| `demo-ask` | Describe it | Typing a request |
| `demo-draft` | It drafts the code | Drafting, writing code |
| `demo-stack` | Stack of drafts | Approving drafts |
| `demo-row` | Row of cards slides past | Many orders |
| `demo-verify` | One card checked by six rules | Every order is checked |
| `demo-steps` | It sets the rule up | The product at work |
| `demo-feed` | Feed of shared ideas | Sharing with others |
| `demo-check` | Rules read one by one | Rules against a real offer |
| `demo-toggles` | Switches, wires and a result | Conditions met, a person approves |
| `demo-slider` | Slider, terms, accept | Choosing an amount and accepting |
| `demo-found` | Everything it found | Range, variety |
| `demo-coins` | Metal coins | A launch moment |
| `demo-speaker` | Person in a rounded frame | The founder speaks |
| `demo-code` | Code checked line by line | Proof that it is right |
| `demo-chess` | A few moves ahead | Planning ahead |
| `demo-chips` | Labels burst, one opens | What it can do, then one of them |
| `demo-editor` | Editor types itself | For developers |
| `demo-site` | Address typed, site opens | “Go to the site” |

Your own pictures: `image` in `demo-window` and `demo-site` (screenshots), `pics` in `demo-feed` (people) and `demo-found` (two big tiles, then two teams). `demo-speaker` needs a shot of a person: render with `--src`.

## Fit it to the voice

1. Record the voice first. Get the time of each word with the `caption-video` skill.
2. Give each sentence one clip. Start the clip about a fifth of a second before the word it shows.
3. Move the inside of a clip by changing its start. Most presses come in the last third, so end the clip half a second after the press.
4. No captions. If the film will be watched without sound, add small ones at the bottom.
5. Without a voice, use 12 to 15 clips and about 45 seconds. The whole starter is a catalogue, not a film to publish.

## Sound

`effects: true` gives every key, tick and press its own small sound: about four a second while something is typed. They sit well under the voice.

Music: `{ bed: 'daylight' }`, 90 beats a minute: warm held chords, soft plucks and a brushed beat.

- `low`, `beat`: when the bass and the brushes come in.
- `bare`: only the chords are left. Use it where the voice gets serious.
- `out`: the last chord.
- With a voice, set `gain: -6` or lower.

## Before you start

- Ask the four questions in `.claude/skills/edit-video/SKILL.md`, every time. For this style, ask about the voice and the sound in place of graphical elements.
- Ask for the script or the recording, two or three real screenshots, and one real thing a customer would type.

## Rules

1. One thing on the page at a time. If two things matter, use two clips.
2. Show only what the product does. The screens are drawings, so check the wording with the product team.
3. Company names, people and figures in the samples are made up. Replace them, or leave them clearly made up.
4. Never a drawn face. Use a photo or initials.
5. End on the logo with nothing else on the page.

## Left out

The original also has a video call, a social profile on a phone and a code hosting page. They copy other companies' screens, so they are not here. Use a real screen recording if you need one.

# App feature

For showing what an app does, feature by feature, in 45 to 60 seconds with no speaker on camera. Everything happens in the dark, in one slow moving blue light. White words arrive as they are said, the logo shines, and the app's own screens come forward one at a time.

Not the same as [Notion Style](notion-style.md), which is bright, quick and led by headlines, or the [quiet demo](quiet-demo.md), which is a pale page with one small thing on it. This one is darker, deeper and more like a trailer for an app.

Starter file: `app-feature.js`, a 54 second film that uses every part but the knot. Code: `../src/feature.js`, and the music in `../src/sound.js`. Every clip is in the gallery under "Product launch: App feature". Never use the original video's logo, screens, voice or wording.

## Shape

1. The problem in one plain sentence, alone in a ring of light.
2. The logo, and what the product does in five words. Then one word replaces the sentence.
3. The product does its work: a page builds itself round the logo. The bass comes in here.
4. Who it is for, or what they no longer need.
5. What goes in, and what it connects to.
6. Three things it makes, one word and one screen each.
7. One real request, typed and sent. The answer. Sharing it. The job done.
8. One line, one word, the logo.

Take out any step that is not true of the product. Keep the order.

## Parts

`['clip', start, end, { id, props }]`. Start each shot exactly when the last one ends, and give each its own start time as `clock` (the starter's `shot` helper does it), so the light runs on across the cut.

| Say | `id` | Use it for |
| --- | --- | --- |
| Words in a ring of light | `af-arch` | The opening. The first line sits alone in the middle, then moves up for the second |
| Lines tie into a knot | `af-knot` | A problem with a name: a hold-up, a queue. Leave it out if you have no such word. Never for how the product works |
| The shining logo | `af-logo` | The product's name. `swap` is the word that replaces the sentence, at `turn`. Keep the sentence to six words or so |
| The logo builds a page | `af-page` | Straight after the logo, which is still being held. The one big moment. `then` is written above `first`, so put the claim in `then`: first `not weeks`, then `in minutes`. With a voice, set `under: true`, and write them in the order they are said |
| A line on the light | `af-line` | Any sentence. Two or three in a film |
| A ring of cards | `af-ring` | What the product knows about: orders, stock, invoices |
| Apps in orbit | `af-orbit` | What it connects to. Three to five, with `apps` or your own logos |
| One word, one screen | `af-split` | Three things it makes. `whole: true` opens the panel for the request that follows |
| The request, up close | `af-prompt` | What someone would really type. The camera follows the cursor |
| The app answers | `af-app` | The app itself, with the answer and the report beside it |
| Down to one panel | `af-share` | Sharing or sending. The app shrinks to one panel, then is thrown upwards |
| One job, done | `af-job` | Straight after it. One small row, a ring that becomes a tick |
| One word among floating cards | `af-depth` | The feeling at the end: sorted, clear, done. One word |
| The logo and the last line | `af-end` | The end. One sentence and nothing else: no address and no button |

In words, `/` starts a new line and `|` splits a list. `logo` takes a picture with a clear background and runs the same colour through its shape. `pics` and `image` take real screenshots, which beat the drawn screens every time.

## The look

- **One typeface**, Inter at its normal weight, set tight. One size for sentences. Capitals only on the page that builds itself. Any font pair works with `font`, but the plain one is most of the style.
- **Black, and one blue.** The light is royal blue with a paler edge. Screens are dark grey with a hairline. Only the report is white.
- **Keep the light down.** It moves slowly at the edges and never sits behind words. `light` is .8 as standard. 1 is as bright as the video this came from, 0 is plain black. Lines may glow a little. Nothing else does.
- `tint: 'milo'` nudges the blue towards Milo. `tint: 'azure'` is as in the video. `tint: 'navy'` takes its colours from milo.ai/data-platform: navy in place of black, and words that arrive in cyan. Use it when someone asks for that page's colours, with `light` at about .6. Change nothing else.
- `back: 'dots'` puts a landscape of small moving points behind the words of `af-arch` and `af-line`, from the top of the same page. Use it for the first one or two sentences only, and give the shot after them `after: 'dots'` so it melts away.
- **Fill the screens** with believable names, sentences and figures from one made-up company, or the real product. Never grey bars.

- **The logo is flat and white**, with a band of cyan, blue and violet running through it. `flat: false` gives the solid glass logo from the video this came from. The person who uses this library did not like that one, so do not offer it.

## Movement

- **Words come with the voice.** Each one starts out of focus, a little low and in blue, and turns pale, then white, in half a second. The whole line drifts away from you slowly, about 4% a second.
- Finished words catch a tiny glint that runs through the letters.
- Everything leaves in four or five frames, out of focus. The light stays, so the film feels like one shot.
- Hard changes only twice: when the page builds, and where the app opens.
- Things are held, dropped, thrown and caught. The logo is dropped into the page, the panel is thrown up and the row comes up after it.
- The pointer moves only when it is about to do something.

## Voice and sound

**Always suggest a voice, and suggest it first.** The style is built on one, and a version without it was sent back. If there is no recording, `python3 motion/voice.py` reads the script aloud on this machine, free to use, and `voice.py mix` puts it over the finished film. Then the music can stay at `gain: -5`. With a recording someone supplies, plan the scenes from what it says, even if a script was agreed. Keep every sentence as it was read, change only the silence between sentences so cuts land on the beat, and mix it with `--as-is`.

**A quicker, punchier cut.** Put `snap: true` in every clip: words land harder and scenes leave in half the time. Use the music with `drive: true` at 120 beats a minute, drop it on the logo, and use `stops` for a quarter second of silence before a big moment. Read the voice about 15% faster at the same pitch, cut long breaths to 0.15 seconds, and close the gaps between sentences. Give `af-split` a `push` time for each screen, on the word that matters. No shot should sit for more than a second with nothing new in it: split it instead. Say that it is a computer voice, and send two or three others to choose from.

It works best with a calm voice reading about 110 words a minute. Record it first, get the time of each word with the `caption-video` skill, and give each shot `at: '0,.42,.82'`, the time of each word counted from the start of that shot. Set `gain: -6` or lower so the voice stays on top. With no voice, words come at an even pace.

Music: `{ bed: 'deepend' }`, deep and slow, 78 beats a minute.

| Setting | What happens | Where |
| --- | --- | --- |
| nothing | Held chords and a small ticking figure | The opening, up to the drop |
| `drop: time` | The bass and a slow beat come in, with one deep hit | Exactly where the page builds itself. The bars are counted from here |
| `lift: [[from, to]]` | Air rises into a cut | The last second before the drop, and before the last logo |
| `thin: [[from, to]]` | Bass and drums rest | From the share panel to the last logo |
| `hits: [times]` | One deep hit | The last logo |
| `out: time` | Bass and drums stop for good | A second and a half before the end |

A beat is .77 seconds and a bar is four of them. Cut on a beat, and put the drop and the last logo a whole number of bars apart. The clips bring small sounds of their own: keys, clicks, air and glass.

The music and sounds are made by the library, so they are free to use anywhere.

## Before you start

Ask the four questions in `.claude/skills/edit-video/SKILL.md`, every time. Ask about sound and voice in place of graphical elements. Ask also for the logo as a clear picture, two or three real screenshots, the request they would type, and which apps it really connects to.

## Rules

1. One idea on screen at a time, with a lot of black round it.
2. Every sentence fits on one line, or two short ones. Longer ones break by themselves, but are better cut.
3. The words on screen are the words being said. No other captions.
4. No spreading glow, no gradients on words and no second accent colour.
5. Show only what the product does today, and only apps it connects to.
6. No faces, profile pictures or phones.
7. A list such as "dashboards, apps, automations" is read as one sentence, and each word placed on its screen.
8. The end is the logo and one line.

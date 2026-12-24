# Podcast edit

For a recorded conversation, cut into a 30 to 60 second launch or opinion video. The speaker carries it. Two-size captions sit in the empty side of the shot, and full-screen pages land on the beat between them. Fast, but calm to watch, because almost everything is grey paper and one colour.

Starter file: `podcast-edit.js`, with every part at the timing of the video it came from. Code: `../src/podcast.js` and `../src/sound.js`. Every clip is in the gallery under "Podcast edit". Never use the original video's people, pictures, logos or wording.

## What to film

This style needs a real recording. Ask for:

1. **A close shot** of each speaker, 1920 × 1080 at 25 frames a second or more. Chest up, eyes a third of the way down.
2. **Empty wall on one side of the head**, at least a third of the frame. The captions live there. If the wall is white or very bright, light it darker.
3. **One wide shot** of the whole room. It opens the video.
4. A proper microphone. The video that this comes from has one in shot, and it looks right.
5. **30 to 90 seconds of good lines** after cutting, best told as: what we want, what surprised us, what we did, what we found, what changes now.
6. Three to five photos of the team, office or product for the strip, and a photo or shot of the speaker smiling for the name card.
7. For the pages: the real chart, call, review, headline or document that each line is about.

## The look

- **Captions:** a small white line builds word by word. Then the words that matter land under it, three times the size and in colour. No box, no bounce. They are fixed to the shot, so they move with the camera.
- **Pages:** grey-white paper, darker corners, a little grain, always creeping forward. One colour on them, everything else grey.
- **Three moments of full colour:** the name in ink, the ring of pages, the drawn plan. Keep them rare.
- `tint: 'milo'` is the original with Milo blue wherever it was green. The orange picks, yellow ink, gold plan and warm petals stay. `tint: 'green'` is the original exactly.

Any of the 12 font pairs works for captions and big words: set `font`. Graphical elements are not used here.

## The talking parts

`['talk', start, end, { text: 'small line / big words' }]`. Split blocks with `|`. A second `/` makes a second big line. Words are timed from `words.json`, so write them as they are said.

| Say | Setting | Use it for |
| --- | --- | --- |
| Pull back to the room | `open: true, place: 'low'` | The first shot. Needs the wide shot |
| Small line, big key words | `text` | Every talking shot |
| Words on the right | `place: 'right'` | When the empty wall is on the right |
| The room loses its colour | `drain: .55` | One or two lines that matter most. Needs a cut-out |
| Closer | `zoomFrom: 1.1, zoomTo: 1.14` | The second of two shots in a row |

Set `head: [left, right]`, the edges of the head across the shot, for the whole edit or for one shot. Words, the window and the name card all keep to it. `prep.py cutout` prints it.

## The pages and graphics

Use them with `['clip', start, end, { id, props }]`. Your own pictures go in `pictures` beside `props`.

| Say | `id` | Use it for |
| --- | --- | --- |
| A window between two words | `pod-window` | A sentence with two halves. The speaker keeps talking in the window |
| A bent strip, then into one picture | `pod-strip` | Who we are, what we do. `pics` takes your photos |
| Reading the call | `pod-call` | Something a customer said, or work done from a conversation |
| Two apps filled in | `pod-sync` | Straight after, the result landing in the tools people use |
| The name in ink | `pod-name` | Introducing the speaker. Once. `person` takes a cut-out photo, or it cuts them out of the shot |
| One worker, then hundreds | `pod-wall` | Scale. The same job many times at once |
| Three charts and the findings | `pod-panels` | Research, felt more than read |
| The points that matter, ringed | `pod-scatter` | The next page of the same research |
| Bars above, line below | `pod-bars` | Two measures over time |
| Two sides of a table | `pod-sides` | "More of this did not give more of that" |
| Best to worst | `pod-ranges` | "It depends" |
| One click to approve | `pod-approve` | A person decides |
| A ring of pages | `pod-ring` | More and more of one thing |
| Scrolling the reviews | `pod-reviews` | What people say |
| The headline, highlighted | `pod-paper` | A claim, read out |
| The last words of a long request | `pod-prompt` | How much is being asked |
| Lit words over a dimmed page | `pod-lit` | The turn in the story. Two to four words, split with `\|` |
| The plan draws itself | `pod-plan` | How much is behind something simple |

## Movement and cuts

- Hard cuts, on the beat. A new picture every 1.5 seconds on average. Research pages run at .6 to .8 seconds each.
- `['flash', time]` burns the picture out for three frames before a cut. Between a person and a page, about one cut in three.
- `['soft', time]` loses focus across a cut. Between two shots of the same person.
- `['black', start, end]` ends it. No logo, no fade: the last word, then black while one note rings.
- Every shot and page keeps moving slowly. Nothing is ever quite still.
- No captions while a page is up.

## Sound

| Moment | Sound |
| --- | --- |
| Text rushes, the camera dives | `rumble` |
| Into a flash or a pull back | `air` |
| A new idea starts | `drop` |
| Reading, thinking, the name | `shimmer` |
| A job starts or a word lands | `blip` |
| Each research page, each lit word | `clack` |
| The newspaper, the highlighter, the plan | `paper`, `marker`, `pencil` |
| Rows and phrases picked out | `tick` |

Music: `{ bed: 'undertow' }`, a dark held chord with low sliding notes at 100 beats a minute, about 10 dB under the voice.

- `drop`: the bass comes in, usually after the first two sentences.
- `bare`: only thin high notes. Under the research and the lit words.
- `lift`: a climb that ends on a cut. Before the turn, and before the end.
- `stops`: silence, half a second at most. After the plan, before the closing line.
- `cut`: everything stops dead and one note rings for a second and a half.

The music and all the sounds are made by the library, so they are free to use anywhere.

## Before you start

Ask the four questions in `.claude/skills/edit-video/SKILL.md`, every time. For this style, ask about colours (Milo or green) and sound in place of graphical elements. Ask also for the spelling of names and roles, and for the real thing behind each page.

## Rules

1. The speaker is on screen for at least 40 per cent of the video. Open and close on them.
2. One idea per caption block: two to five small words, then one to four big ones.
3. Each page shows what is being said at that moment. If no page fits the line, stay on the speaker.
4. Every figure, review, call and headline must be real, and the person must have permission to show it. The words in the library are samples.
5. Never invent a newspaper or a quote. Use real coverage and credit it, or write the page as your own opinion piece.
6. Two measures with different scales get two charts, never one chart with two scales.
7. If no font or colour is chosen, use Milo.

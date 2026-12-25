# Notion Style

For a product or feature launch told by the product's own screens. There is no speaker and no voice-over: short headlines, close-ups of the screen, music and small sounds do all of it. It feels quick, friendly and a little playful.

Starter file: `notion-style.js`. Code: `../src/notion.js` and `../src/sound.js`. Every clip is in the gallery under "Product launch: Notion Style", with its sound. The name says what the style is like. Never use that company's logo, screens, characters or wording.

## The look

- Two kinds of picture, taking turns: a plain pale page with one short headline, and a product window over a bright, leafy picture.
- Headlines are black, centred, medium weight, close together. Six words or fewer, two lines at most.
- Close-ups are very close. A button can fill a third of the frame.
- Pages are a warm grey, type is black, the side list is grey. One Milo blue for whatever is active, and nothing else in brand colours.
- Screens show real sentences, never grey bars. People are an initial in a circle or their own photo, never a drawn face.
- The pointer is large and dark with a white edge, and it is how the viewer knows where to look.

The style has its own font, Inter, heavy and tight. Keep it unless the person asks for another. A pair set with `font` changes the headlines only. Graphical elements are not used here.

## Clips

Use them with `['clip', start, end, { id, props }]`. Put your own wallpaper or logos in with `pictures: { image: 'name' }` beside `props`.

| Say | `id` | Use it for |
| --- | --- | --- |
| A word, a voice, a name | `n-meet` | The opening |
| Headline that lifts in | `n-line` | The line between two screens. Use it every 8 to 10 seconds |
| Window, zoom and click | `n-window` | Where it starts in the product |
| Live transcript | `n-voice` | A meeting or call being written down |
| Working, then done | `n-pill` | Any wait. Turns it into a beat |
| Notes write themselves | `n-notes` | A page filling up |
| A team in one page | `n-team` | Ticking, writing, highlighting and commenting |
| Menu grows out of a button | `n-menu` | Choosing a skill or action |
| A board builds itself | `n-board` | Turning words into a tracker |
| Ask box | `n-ask` | A question being typed and sent |
| Thinking steps, then the answer | `n-work` | What the assistant does, and what comes back |
| Side list changes | `n-tabs` | Everything the product holds |
| Helpers circle a page | `n-agents` | Many assistants on one page |
| Apps leave the dock | `n-dock` | Replacing other tools |
| Names change faster and faster | `n-roll` | Customers. Real logos, with permission |
| Line, mark, voice, name | `n-end` | The end |

## Movement and cuts

- Type and small parts move on every second frame, which gives the snap. Windows and zooms are smooth.
- Headline letters come three at a time, two frames apart, and rise 10 pixels.
- Rows, cards and chips slide in from the right, two or three frames apart.
- Hard cuts everywhere, on the beat. No fades and no wipes.
- **The zoom cut** is the one transition: the shot rushes in for seven frames, cuts at full speed, and the next shot slows down from it. `['punch', 21, null, { across: 700, down: 420 }]` puts it on the cut at 21 seconds, aimed at that point. Use it when the next shot is a close-up of something in this one.
- Every shot keeps drifting in by a few per cent, so nothing is ever still.
- Each shot lasts two to five seconds.

## Sound

There is no voice, so sound leads. Every click, key and row on screen has a sound, exactly on its frame.

| Moment | Sound |
| --- | --- |
| Pointer presses | `click` |
| Typing | `key` |
| Rows and cards arrive | `tick`, a little higher each time |
| A bubble, pill or card opens | `pop` |
| Several faces or icons in a row | `roll` |
| A job is ticked off | `check` |
| Someone speaks on screen | `mumble`, never real words |
| The product says hello and goodbye | `whistle`, near the start and at the very end only |

Music: `{ bed: 'groove' }`, 110 beats a minute, so a beat is 0.545 seconds and a bar is 2.18. The starter file counts in beats, so every cut lands on one.

- `stops`: complete silence for half a second to a second before a reveal, two or three times in a film.
- `bare`: under a headline, everything drops away except one held note and a light tick.
- `out`: the band stops as the last line appears. The whistle is heard alone.

## Before you start

- Ask the four questions in `.claude/skills/edit-video/SKILL.md`, every time. Ask also for the feature's name, the three or four things it does in order, and real wording from the product.
- No footage is needed. If there is screen recording to include, make it the cut and leave gaps in the shot list.

## Rules

1. One feature in each scene: headline, wide view, close-up, click.
2. Show only what the product really does. The screens are drawings, so check the wording with the product team.
3. Never show a customer's name or logo without permission. The names in the roll are made up.
4. Do not use the whistle more than twice.
5. The end is the mark and the name. No button, no web address.
6. Every headline in the film has the same font, weight, spacing and colour, the first and last included. Colour is for one or two key words, such as the product's name.
7. No spreading glow round boxes, cards or words. At most a faint light on a thin line.
8. To show many apps, let their names and logos roll under one headline, then stand them in one row. A diagram with wires looks busy.
9. Ask how the product answers: aloud, or in text. Never show a voice wave or play a voice for a product that only writes.
10. Make a tune of its own for a real film. The groove is close to the kind of music this style is known for. For more energy, keep the tune and the speed, and add a kick, claps and a fuller bass that build from scene to scene.

## Saved drafts

A finished film the person liked can be the starting point for the next one. Drafts are kept with their video on their private "Video edit styles" page, under Notion Style, and their source is in that page's `edit/` files. Copy the folder into `motion/out/`, which git ignores, and change the words, screens and times. Still ask the four questions first. Never commit a draft: it can show features that are not out yet.

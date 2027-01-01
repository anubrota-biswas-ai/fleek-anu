# Krea

For launching a product or a feature in about 20 seconds, with no speaker and no voice. It is one camera move through a wall of finished work, cut to a beat. Painted lines draw round the name, the camera dives through a letter, crosses a board of moving pictures, pulls focus from one panel to the next, and ends on words that are typed, swapped and gone.

Not the same as [Notion Style](notion-style.md), which walks through the product's own screens on white, [Pletor](pletor.md), where colour washes over pictures, or [app feature](app-feature.md), which is slow, dark and led by a voice. This one is the fastest and has the least to read. Use it when there is a lot to show and little to explain.

Starter file: `krea.js`, a 20 second film that uses every part. Code: `../src/krea.js`, and the music in `../src/sound.js`. Every clip is in the gallery under "Product launch: Krea". Never use the original video's name, logo, people, pictures, music or wording.

## Shape

| Seconds | What happens | Sound |
| --- | --- | --- |
| 0 to 1.85 | "Introducing" and the name. Then through a letter | Air, rising |
| 1.85 to 5.5 | One camera over the board: pictures, a conversation, stepping frames | A plucked figure alone, then rising air |
| 5.5 to 6.8 | One line on black | **The beat comes in on its first letter** |
| 6.8 to 10 | Four panels pop up, and come into focus one after another | Full beat |
| 10 to 11 | A button becomes a search bar, and something is typed | |
| 11 to 14.5 | A sentence grows as it is typed. A line leads from it to the next words | |
| 14.5 to 16.75 | Two lines swap on the beat | |
| 16.75 to 20 | A small logo on black, then only black | The music goes dull and plays on |

It works at up to 35 seconds: hold the panels longer and add lines to the swap. Do not slow the start.

## Parts

`['clip', start, end, { id, props }]`. Start each shot exactly when the last one ends. Each hands its last picture to the next, so keep pairs together: `kr-title` with `next: 'board'` before `kr-board`, `kr-line` before `kr-wall` (same words in `before`), `kr-type` before `kr-slot` (same words in `lead`).

| Say | `id` | Use it for |
| --- | --- | --- |
| Painted lines, through a letter | `kr-title` | The opening. `through` is the letter to fly into: one with a hole, best near the middle |
| The board | `kr-board` | Everything the product makes or handles. `pics` are your own pictures, `chat` the conversation. The second to last message is read up close |
| A line on black | `kr-line` | The claim. Four words or fewer, with `*stars*` round the one that is bold |
| The focus wall | `kr-wall` | Proof. Four real screens in `shots`, in the order they come into focus. Without them it draws a sorting floor, a bar chart and a page of letters |
| The search bar | `kr-search` | What someone would type |
| Words that grow | `kr-type` | What it is built on, or why to believe it. Up to five words |
| The leading line and icon slot | `kr-slot` | Where it works. `logos` are real logos. The last one stays |
| Words that swap | `kr-swap` | The last two or three claims, one beat pair each |
| Small logo on black | `kr-end` | The end |

Any panel can also fill the frame on its own: `kr-globe`, `kr-chat`, `kr-steps`, `kr-track`, `kr-race` and `kr-swirl`.

In words, `/` starts a new line and `|` splits a list.

## The look

- **Two pages.** Black with one oval of plum and deep blue light, for the first half. Off-white with a lavender oval and a warm corner, for the second.
- **A dot screen over everything**, like print: small dark dots on a grid turned 27 degrees, 5.6 pixels apart. They are strongest away from the middle and on blurred things. White stays white. `grain: 1` is as in the video, 0 is none.
- **Colour comes from the work.** The pages are quiet. The painted lines, pictures and bars carry pink, green, crimson, amber. Keep them all: turning them blue takes the life out.
- **One typeface**, Inter, medium weight, set very tight. The bold word is the only change.
- **No spreading glow.** The outline of the name behind the title is soft and stays behind it. The light on the search bar is a hairline.
- `tint: 'milo'` puts a little Milo blue in the light and the chat bubbles, and nothing else. `tint: 'violet'` is as in the video.
- Thin rust-coloured edges where white panels meet black.

## Movement

- **It never stops.** The title grows for as long as it is there, the board keeps travelling, the last lines drift. Nothing holds still until the logo.
- **Letters rise one after another**, a fifth of a letter low and dim, 26 a second.
- **The dive doubles in size every twentieth of a second.** Half a second, start to end.
- **Focus does the pointing.** The panel to look at is sharp. The rest are blurred and half see-through, never hidden. Each gets half a second, and does its one trick only while it is sharp.
- **Frames step 15 times a second** along an arc and leave the old ones behind.
- **Typing pushes the camera**: every letter makes the sentence bigger, until it nearly touches both edges.
- **Hard cuts only twice**: into the typed sentence and into the logo.

## Sound

Music: `{ bed: 'fastlane' }`, 120 beats a minute, so a beat is half a second and a bar is two. It leads. The small sounds sit under it.

| Setting | What happens | Where |
| --- | --- | --- |
| `arp: time` | A soft plucked figure starts, alone | The first picture after the dive |
| `lift: seconds` | Air rises into the drop, for this long | .95 as standard |
| `drop: time` | Kick, clap, bass and stabs. The bars are counted from here | The first letter of the line on black |
| `bare: [[from, to]]` | The drums rest | Only in a longer film |
| `out: time` | Everything goes dull and quiet, as if a door had closed, and plays on | The logo |

Put every cut after the drop a whole number of half seconds from it, or a quarter. No voice is needed. If there is one, keep it to the lines on screen and lower the music to `level: -26`.

The music and sounds are made by the library, so they are free to use anywhere.

## Before you start

Ask the four questions in `.claude/skills/edit-video/SKILL.md`, every time. Ask about sound in place of graphical elements. Then ask for material, because this style lives on it:

1. Ten or more pictures for the globe and the stepping frames, cut out or on a plain page. The drawn ones are stand-ins, and look it.
2. Four real screens or short recordings for the focus wall.
3. The logos of the places it works in.
4. The logo with a clear background.

## Rules

1. Four words on screen at most, five when they are typed.
2. Nothing on the board needs to be read, except one message.
3. Real pictures and real screens beat the drawn ones every time.
4. No faces made up or drawn, no phones round the chat. People only in pictures the person supplies.
5. Show figures only if they are true, or leave "Sample figures" on the chart.
6. Only name places where the product works today.
7. The end is the logo alone: no line, no address, no button.

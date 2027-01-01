# Podcast trailer

For a long conversation between two people, cut into a 40 to 60 second trailer for the full episode. Questions and answers alternate, and every word on screen is being said. Small lines build word by word, then the word that matters lands in a big serif. Three times the picture leaves the room for something drawn.

Not the same as the [podcast edit](podcast-edit.md), which is one speaker, research pages and a fast cut. This one is slower, warmer and about the two people.

Starter file: `podcast-trailer.js`, a 45 second trailer that uses every part. Code: `../src/trailer.js`, and the music in `../src/sound.js`. Every clip is in the gallery under "Podcast trailer". Never use the original video's people, pictures, name or wording.

## What to film

1. **A close shot of each person**, 1920 × 1080 at 25 frames a second or more, chest up, on the sofa or chair they sit in. Leave a third of the frame empty in front of the guest's face, and behind or in front of the host.
2. **Dark or plain behind them.** The empty side goes nearly black behind the words. It works on a white wall, and looks best on a dark one.
3. **One wide shot** with both people and a gap between them.
4. A microphone in shot.
5. **Hands.** Words sit behind a raised hand once or twice, which needs a cut-out of that shot.
6. The whole conversation, so the best lines can be picked, and the real episode title, channel name and picture.

## Shape

Pick about 12 lines from the conversation and put them in this order:

1. The guest's boldest line, words already on screen in the first frame.
2. The drawn studio, with the line that has a figure in it.
3. The host's question, plain.
4. Three or four short answers and questions, two to three seconds each.
5. The phone, for the thought in two halves: not this, but that.
6. The figure everyone waits for, and the host's face when they hear it.
7. The episode on its page, with the last question asked inside it.
8. The first three words of the answer. Then it fades.

## The talking parts

`['say', start, end, { who, side, text }]`. Words are timed from `words.json`, so write them as they are said.

In `text`: `|` starts a new block and `/` a new line. A line starting with `#` is the big serif word, `##` is big and plain, `$` is a figure. `*Stars*` turn words blue. A block starting with `<`, `>` or `^` sits left, right or in the middle.

| Say | Setting | Clip | Use it for |
| --- | --- | --- | --- |
| Words pull into focus | `focus: true` | `tr-focus` | The first shot, and one or two more. The sentence is there from the start, out of focus, and each line sharpens as it is said |
| Small line, big serif word | `text: 'a line / #word'` | `tr-stack` | The guest's answers |
| Behind the hand | `tuck: true` | `tr-stack` | A shot with a raised hand. Needs a cut-out |
| The question builds up | `text: 'a *plain* question'` | `tr-ask` | The host. All one size, one blue word |
| The words change sides | `'< first half \| > second half'` | `tr-swap` | One sentence with a turn in it. Once or twice |
| Shouted in capitals | `'a line / ##IN CAPITALS'` | `tr-plain` | A line with attitude. Once at most |
| One phrase across the room | `'^ #two words'` | `tr-room` | The wide shot. Cream, not blue |
| A figure, digit by digit | `'a line / $£240,000'` | `tr-sum` | The figure everyone waits for. Once |
| Their words hang in the air | `echo: 'the last words'` | `tr-echo` | A reaction. Use the words, size and `y` of the shot before |
| Cut off before the answer | `fade: 1.1` | `tr-end` | The last shot, then `['black', start, end]` |

Also: `head: [left, right]` keeps words off the face. `punch: 2` jumps closer two seconds in. `soft: true` brings a shot in out of focus, after a drawn page. `from` and `to2` set the camera, 1.14 falling back to 1 unless you say. `y` and `size` move and resize the words.

## The drawn pages

`['clip', start, end, { id, props }]`.

| Say | `id` | Use it for |
| --- | --- | --- |
| The drawn studio | `tr-studio` | Early on, for a line with a figure. The two people as a paper drawing, a speech bubble, then a ring closing round the figure. Match them to the real ones with `guest` and `host`: skin, hair, style, top, shoes, glasses, beard, chair |
| The phone on the wall | `tr-phone` | A thought in two halves. The speaker keeps talking inside the phone. `x` is the middle of the person across the shot |
| The episode on its page | `tr-player` | Just before the end. The wide shot keeps playing inside. Put in the real title, channel and other episodes |

They play the footage of that moment inside, so cut the close shot under the phone and the wide shot under the page. `pictures: { picture: 'name' }` puts in a still instead.

## The look

- **Two typefaces and a figure face:** Host Grotesk for small lines, DM Serif Display for the big word, Teko for figures. Any font pair works with `font`, but these are most of the style.
- **Tight.** The big word tucks up under the small line and starts a little further out. They touch.
- **Cream and one blue** on the footage. On the painted wall the big words are dark ink instead.
- **The room darkens behind the words**, on that side only. No boxes and no outlines.
- **Paper:** blue wall, cream floor, brown chairs, mustard button. Everything drawn has the same grain.
- `tint: 'milo'` nudges the blue towards Milo. `tint: 'dusk'` is as in the video. Change nothing else.

## Movement

- Letters fade up from left to right, one frame apart. No bounce and no sliding.
- The camera falls back slowly during a shot, from 1.14 to 1, still at first and still at the end.
- Hard cuts between people, about every three seconds. Drawn pages swim into focus out of a dark edge in 12 frames, and lose focus for the last four.
- Drawn pages hold each picture for two frames, like stop motion. Footage and captions are always smooth.

## Sound

Music: `{ bed: 'slowburn' }`. No drums. Set times to match the cuts:

| Setting | What happens | Where |
| --- | --- | --- |
| nothing | Deep rumble, low held notes | The opening |
| `lift: [[from, to]]` | Air rises into a cut | Into the first question, and into the phone |
| `roll: [[from, to]]` | A plucked figure rolls round. The bass is gone | The questions and answers |
| `ring: [[from, to]]` | One high note alone over the rumble | The phone |
| `bare: [[from, to]]` | The bass drops out | The two seconds before the figure |
| `hits: [times]` | A deep, soft hit | The phone, the figure, the episode page |
| `warm: [[from, to]]` | Held chords | After the figure |
| `swell: [from, to]` | Grows to its loudest | Under the last question |
| `cut: time` | Dead stop. The high note rings on | On the fade |

As it is, it sits about 10 dB under two voices mixed at the usual loudness (about -20 LUFS). `level: -34` turns it down a little. The bubbles, the counter, the big words on the wall and the page have small sounds of their own. Put `drop` and `roll` in `extra` where the figure lands.

The music and sounds are made by the library, so they are free to use anywhere.

## Before you start

Ask the four questions in `.claude/skills/edit-video/SKILL.md`, every time. Ask about sound in place of graphical elements. Ask also for the episode title and channel, the spelling of names, and whether both people are happy to be drawn.

## Rules

1. Every word on screen is said at that moment. No other captions.
2. One big word or short phrase to a shot, up to about 12 letters. Longer ones shrink and lose their force.
3. The host's questions stay plain, so the guest's answers can be loud.
4. Drawn pages are rare: three in a minute, never two in a row.
5. Every figure must be real and said on camera, and the person must be happy to show it.
6. Do not add a logo or a button at the end. The unfinished sentence does that work.
7. Never change what someone said by cutting. The answer after a question must be the answer to it.

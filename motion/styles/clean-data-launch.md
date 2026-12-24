# Clean data launch

For a product launch or a set of results, told by a person on camera. The film cuts back and forth between the speaker and full-screen charts on pale, almost empty pages. It feels calm and exact. The sounds do as much work as the pictures.

Starter file: `clean-data-launch.js`. Code: `../src/launch.js` and `../src/sound.js`. Every clip is in the gallery under "Product launch: Clean data", with its sound.

## The look

- Pages are a warm off-white, stone or near-black. One idea on each, with at least half of the page left empty.
- Lines are one pixel thick, with a small dot where they meet.
- Type is one light sans at two sizes: very large figures, small labels. Two-word labels step down like a stair.
- Milo blue marks one group. The rest are black, pale blue and dusty pink, and the small pictures are earthy: wine, sand, olive, rust.
- No captions. The speaker says it, the page shows it.

Any of the 12 font pairs works: set `font`, as in the customer story style. Graphical elements are not used here.

## Clips

Use them with `['clip', start, end, { id, props }]`. The labels beside each setting are in the gallery.

| Say | `id` | Use it for |
| --- | --- | --- |
| Title pass with a ring of pictures | `launch-title` | The first line. The name glides in and small pictures circle the speaker |
| Bloom into a page and back | `launch-bloom` | Moving from the speaker to a page, and back again |
| Three ruled columns | `launch-columns` | Three reasons, each landing on its word |
| Ranking bars | `launch-bars` | Where the product stands among many |
| Hundred dots and a big percentage | `launch-share` | One percentage |
| Side split with two bars | `launch-split` | One share against another, beside the speaker |
| Wins above, losses below | `launch-versus` | With and without, group by group |
| Map of points with notes | `launch-map` | Two measures at once, with short notes |
| Wheel of questions | `launch-prompts` | Things people ask it |
| Two big panels with picture stacks | `launch-panels` | Before and after |
| Person in the panel, tile on a line | `launch-speaker` | The speaker beside a tile of examples |
| One line splits, a page scrolls up | `launch-page` | Showing a web page or a report |
| Panel opens to full screen with a count | `launch-open` | A big number, back to the speaker |
| Outlines close on the name | `launch-end` | The end |

## Movement

- Things start fast and slow down for a long time: 22 to 42 frames. Nothing bounces.
- Bars start about 70 ms apart, left to right. Figures count up over two and a half seconds.
- Cut hard to an empty page. The chart building itself is the reveal.
- Change between speaker and page every three to eight seconds.
- When the speaker stays on screen, move them to one side with `shift`. Do not shrink them.

## Sound

The levels are built in. Voice first, music about 14 dB under it, effects about 18 dB under it.

| Moment | Sound |
| --- | --- |
| First second | `rise` |
| Lines and axes draw | `sweep` |
| Each bar, dot row or step of a count | `tick`, a little higher each time |
| Guide lines spread, a list stops | `dial` |
| A big panel slides in | `glass` |
| The screen divides | `split` |
| The shot opens, or a tile lands | `swell`, `thump` |
| Typing | `key` |

Music: `{ bed: 'steady' }`, 120 beats a minute, so a beat is half a second.

- It starts closed and opens up over about 16 seconds. Bass comes at the first result. Drums come after that.
- **It stops for half a second to a second before each big reveal, and comes back on the beat with the picture.** Put those times in `stops`. This matters more than any effect.
- It fades under the last line. Nothing plays after the name.

## Before you start

- Ask the four questions in `.claude/skills/edit-video/SKILL.md`, every time. Ask also whether the cut already has music: if so, use `sound: { effects: true }` with no `music`, or leave `sound` out.
- Ask for the real figures and where each one comes from.

## Rules

1. Never make up a figure. Every number in the clips is a sample. If there is no real one, use a clip without numbers.
2. Name rivals only if the customer agrees. Otherwise use "Tool B" or a group name.
3. One page, one idea. If a chart needs a sentence to explain it, it is two charts.
4. Cut to a chart as the speaker begins the sentence it proves, not after it.
5. A scale that does not start at zero must show its lowest figure, as the ranking bars do.

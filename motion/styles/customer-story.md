# Customer story style

For a talking-head testimonial that is already cut and has its sound. The person stays the subject. Big words sit around them, small plain captions carry the rest, and a graphic appears only when it explains what is being said.

Starter file: `customer-story.js`. Code: `../src/story.js`. Every type below is also in the gallery under "Customer story style".

## Words

| Say | Part | Use it for | Mask |
| --- | --- | --- | --- |
| Words around the person | `words`, `layout: 'split'` | The strongest lines. Top line level with the head, split left and right. Key phrase in capitals across the chest | Yes |
| Key phrase low | `words`, `layout: 'low'` | A small lead-in and one big phrase, when the head is large in frame | No |
| Words beside the person | `words`, `layout: 'beside'` | A stack on the left, person on the right. `*stars*` mark the big line | No |
| Words on the right | `words`, `layout: 'right'` | The same stack on the right. Good for a quick run of three | No |
| Words over a cutaway | `words`, `layout: 'over'` | Shots with no speaker | No |
| Plain small captions | `captions` | Everything in between. No box. `{braces}` round one key word per sentence at most | No |

Place a line by hand with `behind: [[words, x, y, size, options]]` and `front: [...]` instead of `layout`. Units are 1280 × 720. Options: `w` widest it may be, `t` a time for each word, `to` leave early. On the part itself, `over: true` draws it above a wipe and `under: ['forecast', 61]` puts the forecast line behind the person.

## Graphics

| Say | Part | Shows | Cues |
| --- | --- | --- | --- |
| Name card | `name` | Name, role, company | none |
| A question typed to Milo | `ask` | The question typed, sent, Milo starting to answer | `type`, `send` |
| Messy spreadsheet | `sheet` | Errors spread, it breaks into pixels, one tidy card | `mess`, `fix` |
| Sources to a dashboard | `flow` | Logos or names feed the Milo agent, which fills a dashboard | `link`, `gather`, `feed`, `fill` |
| Trend lines | `trends` | Three lines and a ticked note | `draw`, `done` |
| Forecast behind the person | `forecast` | A line that opens into a dashed forecast | under `words` |
| Jobs ticked off | `tasks` | Jobs typed, ticked, folded into the Milo icon | in `jobs`, `fold` |
| Account list | `crm` | Accounts with one flagged | none |
| Side panel story | `panel` | A falling chart, automatic steps, the recovery | `draw`, `dip`, `back`, in `steps` |
| What Milo knows | `hub` | Cards joining the Milo icon | in `nodes` |

Icons: `store`, `mail`, `day`, `price`, `box`.

## Transitions

| Say | Part | What happens |
| --- | --- | --- |
| Hard cut on a word | none | The default. The graphic is already moving when it appears |
| Pixel wipe | `wipe` | Bars of blue cross the frame and hide the cut. Only in and out of a full-screen graphic |
| Shrink to a side panel | `panel` | The shot shrinks to the right, then grows back. `recrop` handles a cut while it is small |
| Break into pixels | in `sheet` | One graphic turns into the next |
| Fold into the icon | in `tasks` | A list collapses into the Milo icon |
| Dip to two logos | `end` | Fade to black, then the end card already in the footage fades up |

## Before you start

- Ask for an export with no captions or name text burnt in. If there is some, it has to be painted out first, and `clean` in the edit takes the repaired stretch.
- Ask for the customer's logo and any logos that are named, as official files.

## Rules

These came from review notes on the first edit and from making it work. Keep to them unless told otherwise.

1. Do not change the cut or the sound.
2. One thing at a time. A graphic, big words or small captions, never two saying the same thing.
3. No captions over a laugh or a reaction. Let the shot breathe.
4. No captions while the name card is up and the person introduces themselves.
5. Logo cards and title cards supplied in the footage stay exactly as they are. No added title, pixels or wipes.
6. The end screen is two logos on black. No button, no web address, no pattern.
7. When someone says "platforms" or "retailers", show real logos. Ask which ones, use the official files, and check the customer is happy to show them.
8. Never make up a figure, a quote or a customer name. Charts carry no numbers unless they were given.
9. Big words last at least a second and take the whole line. If a line is weak, leave it as a small caption.
10. White clothes hide white words, so the blue wash covers the chest behind front capitals. This is built in.
11. No word may lose letters behind the head. Use the `head` numbers from `prep.py cutout`.
12. Colours are the milo.ai blues and violet. The type is DM Sans.

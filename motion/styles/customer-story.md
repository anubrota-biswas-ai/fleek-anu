# Customer story style

For a talking-head testimonial that is already cut and has its sound. The person stays the subject. Big words sit around them, small plain captions carry the rest, and a graphic appears only when it explains what is being said.

Starter file: `customer-story.js`. Code: `../src/story.js`. Every type below is also in the gallery under "Customer story style".

## Fonts

Pick one pair for the whole edit with `font`. Picture of all of them: `fonts.jpg`. The words in the picture and the name card change. Dashboards, chats and other Milo screens stay in DM Sans, because that is how the product looks.

| Say | `font` | Big words | Small words | Feels | Goes with |
| --- | --- | --- | --- | --- | --- |
| Milo clean | `milo` | DM Sans | DM Sans | Clean and calm. The style as it is now. | ruled frame, underline sweep, pixel trail |
| Editorial | `editorial` | Instrument Serif | Instrument Sans | Warm and thoughtful, like a magazine interview. | hand-drawn underline, big quotation marks, marker highlight |
| Couture | `couture` | Bodoni Moda | Jost | Sharp, expensive, high contrast. | corner brackets, ruled frame, offset outline |
| Poster | `poster` | Anton | Newsreader italic | Loud headline, quiet lead-in. | solid labels, ticker strip, underline sweep |
| Technical | `technical` | Space Grotesk | IBM Plex Mono | Precise, like a product demo. | corner brackets, big curly braces, ruled frame |
| Pixel | `pixel` | Jersey 10 | DM Mono | Playful and digital. Matches the Milo pixels. | pixel trail, sparkles, solid labels |
| Notebook | `notebook` | Archivo Black | Caveat | Friendly notes scribbled over solid type. | hand-drawn arrow, hand-drawn circle, hand-drawn underline |
| Wide | `wide` | Unbounded | Outfit | Confident and modern. Best with one or two words. | offset outline, solid labels, emphasis lines |
| Seventies | `seventies` | Shrikhand | Josefin Sans | Rounded, retro and full of character. | emphasis lines, ticker strip, offset outline |
| Script | `script` | Pinyon Script | Cormorant Garamond italic | Romantic and personal. For soft, heartfelt lines. | sparkles, hand-drawn underline |
| Soft | `soft` | Baloo 2 | Quicksand | Round, kind and cheerful. | marker highlight, emphasis lines, hand-drawn circle |
| Gothic | `gothic` | Pirata One | Archivo Narrow | Dramatic and unexpected. Good for beer, music and events. | corner brackets, big quotation marks, strike-through |

## Graphical elements

These decorate the key phrase. Set `mark` for the whole edit or for one shot. Picture of all of them: `elements.jpg`. Every one works with every font pair.

| Say | `mark` | What it is |
| --- | --- | --- |
| Ruled frame | `frame` | Thin lines that open to hold each word. |
| Underline sweep | `underline` | One strong line. The safest choice. |
| Hand-drawn underline | `scribble` | A quick double stroke, as if with a pen. |
| Hand-drawn circle | `circle` | Rings the key words. |
| Marker highlight | `highlight` | A broad pen stroke behind the letters. |
| Solid labels | `block` | Every key word sits on its own block of colour. |
| Corner brackets | `corners` | Like a camera finding focus. |
| Big curly braces | `braces` | They open round the key phrase. |
| Hand-drawn arrow | `arrow` | Curls in to point at the phrase. Needs space above it. |
| Emphasis lines | `rays` | Three short strokes that pop off the last word. |
| Sparkles | `sparkle` | The stars from the Milo icon, around the phrase. |
| Offset outline | `outline` | A hollow copy slips out from behind the letters. |
| Pixel trail | `pixels` | Milo pixels scatter off the end of the phrase. |
| Big quotation marks | `quotes` | For a line worth quoting word for word. |
| Strike-through | `strike` | For the old way of doing things. |
| Ticker strip | `ticker` | A moving band of the phrase along the bottom edge. |

Use one or two in an edit, not all of them. Keep the strike-through for the old way of doing things and the quotation marks for exact words. The small curly braces in captions are separate and always available.

Place words with `layout` when the font pair is not Milo clean. The ready-made layouts measure each font and keep lines apart. Lines placed by hand do not.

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

Any other clip in the library works too: `['clip', 10, 14, { id: 'chat-slack', props: { ... } }]`. The id and the settings are in the gallery. Small captions stop while a full-screen clip is up. Check that the clip has time to finish: give it at least its own length.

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

- Ask about the style, the font pair, the elements and what to include. Every time, before any editing. The steps are in `.claude/skills/edit-video/SKILL.md`.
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
12. Colours are the milo.ai blues and violet. The type is the chosen font pair. Milo clean (DM Sans) is the default only when the person says they have no preference.

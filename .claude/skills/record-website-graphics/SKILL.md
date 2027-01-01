---
name: record-website-graphics
description: Turn the animations, chats and dashboards on a website into editable motion graphics, and take its colours. Use when someone asks to capture graphics from milo.ai or another site they own, refresh the recorded Milo screens after a website change, or recolour the motion library for a brand.
---

# Turn website graphics into motion graphics

Only record a site the person owns or has permission to use.

## Colours

Read them from the site's own styles in a browser, not from a screenshot. Change them in one place: `M.theme` and `M.milo` in `motion/src/`. Ask before changing the fonts. The person may want the colours only.

## Record

1. Open each page and list every moving graphic: chats, dashboards, diagrams, tickers and patterns. Show the person the list.
2. Add each one to `motion/tools/site.json`: a name, the page, how to find it, and how long it runs. Some need a click or a wait first.
3. `node motion/tools/record.mjs name1 name2` records them as shapes and text, not as a picture, so they stay sharp and can be edited. `all` records everything and takes about 12 minutes, so do a few at a time.
4. `node motion/tools/pack.mjs motion/out/site`, then `node motion/build.mjs`.

## Check

- Compare each recording with the photo of the page in `motion/out/site/shots/`, at the start, the middle and the end.
- Text that people will want to change must be real text. Add labels that the page draws as shapes to `motion/tools/labels.json`.
- Photos of real customers or staff are left as empty slots. Keep it that way, because this repository is public.
- Figures on a website are often samples. Do not present them as results in a video.

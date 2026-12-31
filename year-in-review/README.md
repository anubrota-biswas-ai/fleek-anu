# Year-in-review motion carousel

Twelve looping slides, 1080×1350, drawn in code: beaded words that turn into birds, a number made of people, a desktop of windows, a van towing photos, a flip calendar, a barbell card, orbiting logos, boarding passes, a camera, a flower bed, a company reveal and a closing slide.

```bash
node build.js                      # content.json if present, else content.example.json -> export/
node build.js content.json out --stills        # stills and PDF only (seconds)
node build.js content.json out --only 3,7      # some slides
node build.js content.json out --stills --at 4 # stills at 4 s
```

Output: `videos/NN.mp4` (H.264, 30 fps, silent, loops seamlessly), `stills/NN.png`, `carousel.pdf` (the stills). Needs Node, Playwright with Chromium, and ffmpeg.

## Content

Copy `content.example.json` to `content.json`. Every photo slot has an `id`, shown on its placeholder until `src` is set:

- `src`: path relative to the content file. Images, or `.mp4`/`.mov` clips (first 12 s, looped; `from` sets the start second).
- `fx`, `fy` (0–1) choose which part stays in frame; `zoom` crops in.
- `cutout.src` (slides 1, 4, 7, 12): the same photo at the same framing with the background removed, as a transparent PNG. Birds, van and logos pass behind it.
- Headline lines are strings, or `{ "t": "...", "hl": true }` for the red box. Lines shrink to fit.
- `slides` can be reordered, repeated or removed; page numbers follow.

`content.json`, `photos/` and `export/` are ignored by git: this repo is public.

## Style

Set `"theme"` in the content file:

- `milo`: Host Grotesk, blue/violet/sky palette, 3:1 brick mosaics, Milo mark in the footer and on slide 11. Footer content is `{ "name", "role" }`.
- `source`: red, coral and cream with a fine grid, Inter. Footer content is `{ "lead", "join", "name" }`.

Layouts and motion are identical in both. Colours, fonts and mosaic ramps live in `THEMES` in `engine.js`. In the Milo theme, a headline's lines shrink together so they stay one size. Host Grotesk, Inter and JetBrains Mono are under the SIL Open Font License. Each slide is a function of time in `DRAW`, so the last frame meets the first.

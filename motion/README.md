# Motion graphics library

54 editable motion graphics. 51 are rebuilt or adapted from a 92-second reference video: captions, name tags,
headlines that pass behind a speaker, animated logos, dashboards, full-screen B-roll, a line chart, a bento montage (whole or as 15 separate tiles), glass scenes,
device mockups and an end card. Three dashboards (`dash-overview`, `dash-feed`, `dash-bars`) are new, in the same style.

Open `dist/gallery.html` in a browser to preview every clip, change its text, step through it frame by frame, and copy the code or export command.

## Export for a video editor

Needs Node, ffmpeg and Playwright (`npm i playwright && npx playwright install chromium`).

```bash
node motion/render.mjs name-tag --props '{"name":"Maya Chen","role":"Head of Design","org":"Acme"}'
```

This writes a 1920×1080 ProRes 4444 file with a transparent background to `motion/out/`. Run it with `--help` for every option, or `--list` for every clip.

| You want | Add |
| --- | --- |
| 4K | `--scale 3` |
| A browser-friendly transparent file | `--format webm` |
| Every clip at once | use `all` as the clip id |
| Your own picture in a slot | `--image image2=photo.jpg` |
| Captions timed to speech | `--words words.json` with `[{"text":"Hello","start":0.1,"end":0.4}]` |

### Put a headline behind the speaker

Export two layers and stack them in your editor: back layer, then a cut-out of the speaker, then front layer.

```bash
node motion/render.mjs headline-stretch --layer back
```

```bash
node motion/render.mjs headline-stretch --layer front
```

Your editor makes the cut-out (Roto Brush, Magic Mask or similar). The kit does not remove backgrounds.

## Cut away from the speaker

The reference has no fades or wipes. It cuts straight to a graphic that is already moving, and the graphic slows down
in about six frames. To get the same feel, export a clip as `--format mp4` and hard-cut to it on a stressed word. Cut
back while it is still drifting.

```bash
node motion/render.mjs logo-spin --format mp4 --props '{"brand":"Acme"}' --image mark=icon.png,logo=logo.png
```

- **Logos:** `logo-card`, `logo-sign`, `logo-build`, `logo-spin`. `logo-card` and `logo-spin` go transparent with `--props '{"clear":true}'`.
- **Dashboards:** `dash-globe`, `dash-carousel`, `dash-stats`, `dash-phone`, `dash-chart`, `dash-overview`, `dash-feed`, `dash-bars`.
- **Your own photo:** `photo-shot --image image=team.jpg` adds the slow camera drift.
- **Softer cut:** `dot-wipe` is a transparent overlay. Line up your cut with its 0.5 second mark.

## Use on a web page

```html
<canvas id="clip" width="1920" height="1080"></canvas>
<script src="motion-kit.js"></script>
<script>
  Motion.ready().then(() => {
    const clip = Motion.play(document.getElementById('clip'), 'uplift-chart', { text: 'Signups are *up*' });
    // clip.pause(), clip.play(), clip.seek(1.2), clip.set({ text: '...' }), clip.destroy()
  });
</script>
```

`Motion.render(canvas, id, seconds, props, options)` draws a single frame. Options: `stage: false` for a transparent
background, `layer: 'back' | 'front'`, `footage` (a video or image to draw underneath) and `subject` (a cut-out to draw between the layers).

## Caption marks

`*word*` stays green, `{word}` gets curly braces, `{{word}}` gets braces and the code font, and `|` starts a new line.

## Rebrand

Change the colours and fonts once in `Motion.theme` (top of `src/core.js`), then run `node motion/build.mjs`.
"Northwind", the people and the pictures are samples. Every logo and picture slot takes your own file.

## What is exact and what is redrawn

- **Measured from the video:** timing, frame positions, headline and caption positions. At rest, headline text and frame corners sit within about 2 px at 1280×720. Captions sit within about 4 px. Fast-moving frames can differ by more.
- **Redrawn to resemble it:** the 3D glass objects, bank cards, hands, photos, people and app screens. These are drawings, not the original renders.

The clips move at 25 frames a second, as the reference does. Fonts are DM Sans and DM Mono under the SIL Open Font License (`fonts/OFL-*.txt`).

## Files

- `src/`: `core.js` (engine), `text.js` (captions, tags, headlines, chart), `bento.js` (montage and tiles), `scenes.js` (glass, devices, end card), `broll.js` (animated logos, dashboards, cutaway shots)
- `gallery.src.html`: the gallery page
- `build.mjs`: rebuilds `dist/` after any change
- `render.mjs`: the exporter

# Motion graphics library

371 editable motion graphics for milo.ai videos, 36 sounds, eight music beds and nine saved edit styles to use them in.

- **117 from the website:** pixel gradients and pixel lettering, Slack, Teams, WhatsApp and phone chats, dashboards, 3D block scenes, data flow diagrams, headlines, tickers and buttons.
- **16 for the customer story style:** words that sit around a speaker, plain captions, explaining graphics and transitions. See [styles/customer-story.md](styles/customer-story.md).
- **23 for the podcast edit:** a recorded conversation cut fast, with two-size captions, full-screen pages, a name card in ink, two kinds of cut and their sounds. It includes what to film. See [styles/podcast-edit.md](styles/podcast-edit.md).
- **12 for the podcast trailer:** two people talking, cut into a one minute trailer. Small lines with one big serif word, words that change sides, a drawn studio, a phone on a painted wall, the episode on its own page, and an ending cut off before the answer. See [styles/podcast-trailer.md](styles/podcast-trailer.md).
- **121 for product launch videos,** in six types: [clean data](styles/clean-data-launch.md), where a speaker is cut with full-screen charts, [Notion Style](styles/notion-style.md), told by the product's own screens, [Pletor](styles/pletor.md), where pictures and words arrive through a moving band of colour, [quiet demo](styles/quiet-demo.md), where a voice explains and one small thing at a time shows it, [app feature](styles/app-feature.md), where a shining logo and the app's own screens come forward out of the dark, and [Krea](styles/krea.md), one fast camera move through a board of pictures, cut to a beat. Each clip brings its own sounds.
- **28 font pairs and graphical elements.**
- **54 general clips:** 51 are rebuilt or adapted from a 92-second reference video (captions, name tags, headlines that pass behind a speaker, animated logos, dashboards, B-roll, a bento montage, glass scenes, device mockups, an end card). Three dashboards (`dash-overview`, `dash-feed`, `dash-bars`) are new, in the same style.

Open `dist/gallery.html` in a browser to preview every clip, change its text, step through it frame by frame, and copy the code or export command. **Copy for Claude** copies a line that names the clip and any words you changed, ready to paste in a chat.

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

## The Milo clips

| Group | What is in it |
| --- | --- |
| Milo pixels | Corner gradients, a pixel wipe for cuts, pixel numbers, bars, padlock, skyline, horizon, magnifier |
| Milo chats | Slack, Teams, WhatsApp, phones and answer windows, plus `milo-ask` and `milo-answer` to lay over a speaker |
| Milo dashboards | The app, dashboards, audit log, pricing, comparison table, cards |
| Milo scenes | Every 3D block scene, the hero, the iceberg, the canyon, the clouds |
| Milo diagrams | Sources to answers, with and without a platform, timelines, "how it works" |
| Milo elements | Headline, buttons, ticker, checklist, booking calendar, certificates |

These go over your own footage with a transparent background: `pixel-wipe`, `pixel-corners`, `pixel-skyline`, `milo-ask`,
`milo-answer`, `milo-steps`, `milo-ticker`, `milo-buttons`. Every other Milo clip has a "Transparent background" switch (`"clear": true`).

Most of them are recordings of the live page, stored as shapes and words rather than video, so they stay sharp at any size
and the words can be changed. Photos of real customers and staff were left out: those are picture slots.

When the website changes, record a graphic again:

```bash
node motion/tools/record.mjs all
```

```bash
node motion/tools/pack.mjs motion/out/site && node motion/build.mjs
```

`tools/site.json` lists every graphic, its page and how to find it. `tools/labels.json` holds the wording of the 3D scenes, whose labels are outlines on the page. `pack.mjs` replaces the whole set, so give it a folder that holds all of them.

## Add a voice

```bash
python3 motion/voice.py say lines.json --voice bf_emma --out folder/voice.wav
```

```bash
python3 motion/voice.py mix film.mp4 folder/voice.wav --out final.mp4
```

The first reads a script aloud, each line at the second you give it. The second puts it over the finished film and dips the music under it. It is a computer voice that runs on your machine and is free to use. Listen to it before you share it.

## Transcribe a talk

```bash
python3 motion/transcribe.py talk.mp4 --language en --names "Milo" --out talk
```

This writes word timings for `--words` and a subtitle file. Run it with `--help` for the options. Check names by hand.

## Edit in a saved style

`styles/` holds a guide and a starter file for each style. The starter is a list of parts with times:

```js
window.Edit = Motion.story({
  font: 'editorial', // one of 12 font pairs
  mark: 'scribble',  // one of 16 graphical elements, or a list
  shots: [
    ['words', 0, 3, { layout: 'split', left: 'The first', right: 'thing', front: 'I ASKED MILO' }],
    ['name', 16, 20, { name: 'Maya Chen', role: 'Head of Operations', org: 'Acme' }],
    ['wipe', 46]
  ]
});
```

`looks.mjs` draws the font pairs or the elements side by side, on a frame of your own video if you give it one:

```bash
node motion/looks.mjs fonts --image frame.jpg --words "and it shows|EVERY DAY." --out fonts.jpg
```

All the names are in `styles/customer-story.md`, with pictures in `styles/fonts.jpg` and `styles/elements.jpg`.

`prep.py` finds the shots, cuts the person out for words behind them, and checks the finished file. Run it with `--help`.

In Claude Code, say "edit this in the customer story style", "make this a podcast edit", "make a podcast trailer", "make a launch video in Notion Style", "make a launch video in the Pletor style", "make a quiet demo", "make an app feature video", "make a Krea launch video" or "use the clean data launch". The `edit-video` skill has the steps.

## Edit a finished cut

```bash
node motion/edit.mjs edit.js --src talk.mp4 --work folder --out final.mp4      # --size 4k for a video made only of graphics
```

This lays graphics and captions over a finished 1920 × 1080, 25 fps cut. It copies the sound untouched, unless the edit asks for more. Leave out `--src` for a video made only of graphics. `--still 1.5,20,61 --sheet look.jpg` draws single frames to check first.

The edit file sets `window.Edit`:

- `draw(c, t, X)`: draws the graphics for second `t`, in 1280 × 720 units. `X.bg` is the frame and `X.cut` is the person cut out, if there is a mask.
- `data`: files from the work folder, given to `setup(data)`. Use it for the word timings from `transcribe.py`.
- `mattes`: `{ file, from, to }`, grey masks for putting words behind the speaker.
- `clean`: `{ file, from, to }`, repaired frames that replace a stretch of the source.

### Sound

Add `sound` to a style file to mix effects and music under the voice:

```js
sound: { effects: true, music: { bed: 'groove', stops: [[8.3, 8.95]] }, extra: [['tick', 4.2]] }
```

`effects` plays the sounds that belong to each clip. The beds are `steady`, `groove`, `bounce`, `undertow`, `daylight`, `slowburn`, `deepend` and `fastlane`. `stops` are silences before a reveal. `gain` turns it all down, for example `-3`. All the sounds are made in `src/sound.js`: listen to them in the gallery.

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

`*word*` stays blue, `{word}` gets curly braces, `{{word}}` gets braces and the code font, and `|` starts a new line.

## Rebrand

Change the colours and fonts once in `Motion.theme` (top of `src/core.js`), then run `node motion/build.mjs`.
The company names, figures, people and the pictures are samples. Every logo and picture slot takes your own file.

## What is exact and what is redrawn

- **Recorded from the website:** the Milo clips use the page's own positions, colours and timing. The type is DM Sans, not the site's font. The magnifiers, travelling lights, canyon, hero lines and pixel horizon are redrawn to match.
- **Measured from the video:** timing, frame positions, headline and caption positions. At rest, headline text and frame corners sit within about 2 px at 1280×720. Captions sit within about 4 px. Fast-moving frames can differ by more.
- **Redrawn to resemble it:** the 3D glass objects, bank cards, hands, photos, people and app screens. These are drawings, not the original renders.

The clips move at 25 frames a second, as the reference does. The main fonts are DM Sans and DM Mono. The font pairs and the newspaper use 25 more, in `fonts/pairs/`. The line icons are from Lucide, under the ISC License in `fonts/LUCIDE.txt`. The fonts are under the SIL Open Font License, and each licence is beside its fonts.

## Files

- `src/`: `core.js` (engine), `text.js` (captions, tags, headlines, chart), `bento.js` (montage and tiles), `scenes.js` (glass, devices, end card), `broll.js` (animated logos, dashboards, cutaway shots), `story.js` (the customer story style), `pairs.js` (font pairs and graphical elements), `sound.js` (sounds and music), `podcast.js` (the podcast edit), `trailer.js` (the podcast trailer), `launch.js`, `notion.js`, `pletor.js`, `demo.js` with `demo-app.js` `feature.js` and `krea.js` (the six product launch types), `icons.js` (line icons), `replay.js` (plays the website recordings), `milo.js` and `milo-site.js` (the Milo clips)
- `data/milo.json.gz`: the website recordings
- `tools/`: records the website again
- `gallery.src.html`: the gallery page
- `build.mjs`: rebuilds `dist/` after any change
- `render.mjs`: the exporter
- `edit.mjs`: lays an edit over a finished cut
- `looks.mjs`: pictures of the font and element choices
- `prep.py`: finds shots, cuts people out, checks the result
- `styles/`: saved edit styles

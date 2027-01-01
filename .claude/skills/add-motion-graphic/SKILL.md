---
name: add-motion-graphic
description: Add, change or export a motion graphic, animated dashboard, chat, caption type or B-roll clip in the motion library. Use when someone asks for a new animation or graphic, wants one from a video or website added to the library, or wants a library clip exported for a video editor.
---

# Work on the motion library

`motion/README.md` explains the library. `motion/dist/gallery.html` shows every clip.

## Look before you build

Search the clips first, with the search box in the gallery or by looking for a likely word in `motion/src/`. The library has over 200, so what is wanted may only need new words. If so, export it with those words and stop there.

## Add a clip

1. Pick the file: `text.js` captions and labels, `broll.js` cutaways, `scenes.js` full scenes, `milo.js` Milo screens, `story.js` parts of the customer story style, `pairs.js` fonts and elements, `podcast.js` the podcast edit, `trailer.js` the podcast trailer, `launch.js`, `notion.js`, `pletor.js`, `demo.js` with `demo-app.js`, `feature.js` and `krea.js` the six product launch types, `icons.js` line icons, `sound.js` sounds and music.
2. Write it with `M.define({ id, name, group, dur, poster, props, note, details, overlay, draw(c, t, p, env) })`.
   - Draw in a 1280 × 720 space. `t` is seconds.
   - Draw the same picture for the same `t`, with no `Date` and no `Math.random`. Exports draw frames out of order.
   - Everything a person may want to change goes in `props`: words, names, colours, timing.
   - `overlay: true` leaves the background clear. Draw what goes behind a person only when `env.back`, and what goes in front only when `env.front`.
   - `cues: p => [['tick', .4], ...]` says which sounds belong to it and when. Take the times from the same numbers that move the picture. `labels: { prop: 'Plain name' }` names the settings in the gallery.
   - Do not blur or build a full-screen picture on every frame. Draw it once and keep it, as `M.launchWall` does.
3. Use the colours in `M.theme` and `M.milo`, and `M.settle` for things that arrive. Movement starts fast and settles slowly.
4. Never invent a figure, a quote or a customer. Sample words must be neutral. Leave charts without numbers unless they were given.
5. `node motion/build.mjs`.

## Check it

- Draw the start, the middle and the end, and look at each one. Look for text that spills, overlaps or is cut off.
- Try longer words than the sample.
- Export it: `node motion/render.mjs <id>`, and `--layer back` and `--layer front` if it sits around a person. Check the clear background.
- Open `motion/dist/gallery.html` and confirm there are no page errors and the clip count went up.
- If it has sounds, press Sound in the gallery player and check that they start and stop with the picture.
- If you changed shared code, compare an existing edit before and after. It should be the same picture.

## Hand it over

Update the count in `motion/README.md` and `motion/gallery.src.html`. If the person has a "Motion graphics library" page, update that page rather than making another.

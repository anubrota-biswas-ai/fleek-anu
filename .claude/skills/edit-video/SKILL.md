---
name: edit-video
description: Edit a finished talking-head cut with captions, motion graphics and transitions in a saved style. Use when someone shares a video and asks to edit it, polish it, or caption it, names a style ("customer story style", "testimonial style", "the same style as last time", "words around the person"), or asks which edit styles, transitions or graphics are available.
---

# Edit a video in a saved style

Styles live in `motion/styles/`. Each has a guide (`.md`) with the names of its parts and its rules, and a starter file (`.js`).

| Style | For | Guide |
| --- | --- | --- |
| Customer story | A testimonial: one person talking, some cutaways, an end card | `motion/styles/customer-story.md` |

Read the whole guide before planning. If the person names no style, use Customer story for a testimonial and say so. If they ask for one part by name ("the pixel wipe", "the messy spreadsheet"), use that part.

The person also has a private page called "Video edit styles", with a clip of every type, saved logos and a finished example edit. If you can list their artifacts, find it by that name and take logos and the example from its files.

## Steps

1. **Look.** `python3 motion/prep.py shots cut.mp4 --work folder` lists the cuts and makes a picture of every shot. The cut must be 1920 × 1080 at 25 frames a second.
2. **Listen.** `python3 motion/transcribe.py cut.mp4 --language en --names "Milo, ..." --out folder/talk`, then save the corrected words as `folder/words.json`. Ask about names you are unsure of.
3. **Plan.** Go through the transcript shot by shot and pick one treatment for each line. Strong claims get big words. Lines that describe a process get a graphic. Everything else is a small caption, and reactions get nothing.
4. **Cut out.** `python3 motion/prep.py cutout cut.mp4 0-3 20-25.6 --work folder` for the shots that have words behind the person. Paste the printed `mattes` and `head`. A mask must not cross a cut.
5. **Write.** Copy `motion/styles/customer-story.js` and fill it in.
6. **Check stills.** `node motion/edit.mjs my-edit.js --src cut.mp4 --work folder --still 1.5,4,9 --sheet look.jpg`. Draw the start, middle and end of every part, and look at them all. Check for letters lost behind the head, words on white clothes, and two things on screen at once.
7. **Render.** The same command with `--out final.mp4`. Allow about three seconds of work for each second of video. To change one stretch, render it with `--from` and `--to`, starting on a keyframe, and join it.
8. **Check the file.** `python3 motion/prep.py check cut.mp4 final.mp4`.
9. **Hand over** the final file, a smaller copy, the subtitles, and a list of names and logos to confirm. Say that nobody has listened to it if that is so.

## Keep private

This repository is public. Never commit a customer's footage, transcript, name, logo or edit file. Keep them in `motion/out/`, which git ignores, and give them to the person.

## Add a style

Put new parts in `motion/src/`, a guide and a starter in `motion/styles/`, and a row in the table above. Then run `node motion/build.mjs`.

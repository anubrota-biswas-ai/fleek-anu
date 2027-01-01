---
name: edit-video
description: Edit a finished talking-head cut, or make a product launch video, with captions, motion graphics, transitions and sound in a saved style. Always asks which style, font pair, graphical elements and parts the person wants before editing. Use when someone shares a video and asks to edit it, polish it, or add graphics, names a style ("customer story style", "testimonial style", "Notion Style", "Pletor", "clean data launch", "podcast edit", "podcast trailer", "quiet demo", "app feature", "Krea", "product launch video", "the same style as last time", "words around the person"), or asks which edit styles, fonts, elements, transitions or graphics are available.
---

# Edit a video in a saved style

## 1. Ask first, every time

Do not write or render any part of the edit until the person has answered. This holds even when they named a style or pasted a request with choices in it: put what they named first as the suggested answer, and confirm the rest. Looking at the footage and transcribing it can start while you wait.

**Show pictures first.** Send these before the questions, because names alone mean little:

- `motion/styles/fonts.jpg` (12 font pairs) and `motion/styles/elements.jpg` (16 graphical elements).
- Better, once you have the video, draw them on a frame of it with words it really says:
  `node motion/looks.mjs fonts --image frame.jpg --words "small words|KEY PHRASE" --out folder/fonts.jpg`, and the same with `elements`.

**Then ask all four together**, with the question tool if there is one. It holds four answers per question, so offer the four that suit this footage best, and say in the question that any other name in the picture is fine too.

1. **Style.** Customer story, podcast edit, podcast trailer, clean data launch, Notion Style, Pletor, quiet demo, app feature, Krea, captions only, or match a reference video they share. For a product or feature launch, offer the four launch types that suit it best and name the other two. For a podcast or interview, offer the two podcast styles first.
2. **Fonts.** Podcast trailer, Notion Style, Pletor, quiet demo, app feature and Krea have fonts of their own: offer "the style's own font" first, as the suggested answer. Otherwise four pairs that differ clearly from each other, never four similar ones. Say in a few words how each feels.
3. **Graphical elements.** More than one can be chosen. Start with those listed under "Goes with" for the likely fonts, and offer "none".
4. **What to include.** More than one can be chosen: words around the person, motion graphics that explain, a name card, small captions.

In the same message ask for anything missing that you cannot work out: the spelling of names, logo files, and a clean export if there is text burnt into the picture.

If they answer "you choose", choose, and say what you chose and why in one line. Repeat the choices back in one line before you start.

## 2. Edit

Styles live in `motion/styles/`. Each has a guide (`.md`) with the names of its parts and its rules, and a starter file (`.js`).

| Style | For | Guide |
| --- | --- | --- |
| Customer story | A testimonial: one person talking, some cutaways, an end card | `motion/styles/customer-story.md` |
| Podcast edit | A podcast or interview cut into a short, fast video: two-size captions beside the speaker, full-screen pages, a name card in ink | `motion/styles/podcast-edit.md` |
| Podcast trailer | A long conversation between two people cut into a one minute trailer: small lines with one big serif word, a drawn studio, a phone on a painted wall, the episode on its page, and an ending cut off before the answer | `motion/styles/podcast-trailer.md` |
| Clean data launch | A product launch or results: a speaker, cut with full-screen charts, ticks and music | `motion/styles/clean-data-launch.md` |
| Notion Style | A product or feature launch with no speaker: headlines, product screens, music and small sounds | `motion/styles/notion-style.md` |
| Pletor | A product launch with no speaker, led by lots of pictures: colour runs through everything as it arrives, and each scene melts into the next | `motion/styles/pletor.md` |
| Quiet demo | A product explained by a voice: an almost empty page where one small thing at a time shows what is said | `motion/styles/quiet-demo.md` |
| App feature | An app shown feature by feature, like a trailer: a shining logo, words that arrive as they are said, and the app's own screens coming out of the dark | `motion/styles/app-feature.md` |
| Krea | A launch in 20 seconds with no speaker: painted lines round the name, a dive through a letter, one camera over a board of pictures, panels that come into focus in turn, and words that grow as they are typed | `motion/styles/krea.md` |

For a launch type, question 3 (graphical elements) does not apply. Ask about sound instead: effects and music, effects only, or none. For quiet demo and app feature, suggest a voice as the first answer, and ask whether there is a recording. If not, write a script and read it with `motion/voice.py`. For Krea, ask for pictures and real screens, because it is built from them. For both podcast styles, ask about sound in place of question 3, and check the footage against "What to film" in its guide. Say that the music and effects are made by the library and free to use.

**Go light on the brand.** These styles look good as they are. Keep each one's own fonts, page colour, greys and range of colours. Milo is the logo, the words and one blue. The logo is always the real file, `motion/brand/milo-logo.svg`, never the drawn one (see CLAUDE.md). Do not recolour a whole style, and do not add brand gradients. The full rule is "A light touch" in `motion/styles/quiet-demo.md`.

Read the whole guide before planning.

The person may paste a line copied from the library page, such as: Use “Messy spreadsheet” (story-sheet) from the motion graphics library. The id in brackets is the clip. Use the part with the same name in the style guide if there is one, otherwise the `clip` part. Ask for the time if they left it out.

The person may also have a private page called "Video edit styles", with a clip of every type, saved logos and a finished example edit. If you can list their artifacts, find it by that name and take logos and the example from its files. It also holds saved drafts, films they liked, under the style they belong to. If they name a draft, start from its source in the page's `edit/` files.

1. **Look.** `python3 motion/prep.py shots cut.mp4 --work folder` lists the cuts and makes a picture of every shot. The cut must be 1920 × 1080 at 25 frames a second.
2. **Listen.** Get the words and their times with the `caption-video` skill, and save them as `folder/words.json`.
3. **Plan.** Go through the transcript shot by shot and pick one treatment for each line. Strong claims get big words. Lines that describe a process get a graphic. Everything else is a small caption, and reactions get nothing.
4. **Cut out.** `python3 motion/prep.py cutout cut.mp4 0-3 20-25.6 --work folder` for the shots that have words behind the person. Paste the printed `mattes` and `head`. A mask must not cross a cut.
5. **Write.** Copy the starter file of the chosen style, set `font` (and `mark`, if the style uses it) to the chosen names, or leave `font` out for the style's own, and fill it in. Leave `sound` out unless they asked for effects or music.
6. **Check stills.** `node motion/edit.mjs my-edit.js --src cut.mp4 --work folder --still 1.5,4,9 --sheet look.jpg`. Draw the start, middle and end of every part, and look at them all. Check for letters lost behind the head, words on white clothes, lines that touch, and two things on screen at once.
7. **Render.** The same command with `--out final.mp4`. Leave out `--src` for a video made only of graphics, and add `--size 4k` if they want 3840 × 2160: everything is drawn again at that size. Allow about three seconds of work for each second of video.
8. **Check the file.** `python3 motion/prep.py check cut.mp4 final.mp4`.
9. **Hand over** the final file, a smaller copy, the subtitles, and a list of names and logos to confirm. Say that nobody has listened to it if that is so.

## 3. Changes after review

- Do exactly what each note says, at the time it names. Do not restyle the parts they did not mention.
- Do not ask the four questions again. Ask only if a note can be read two ways.
- Compare the new version with the last one, and tell them which stretches changed. Everything else should be the same frames.
- To change one stretch, render it with `--from` and `--to`, starting on a keyframe, and join it.
- If a note is a general preference ("no captions over a laugh"), add it to the rules in the style guide.

## Keep private

This repository is public. Never commit a customer's footage, transcript, name, logo or edit file. Keep them in `motion/out/`, which git ignores, and give them to the person.

## Add to the choices

- A new style: use the `match-video-style` skill.
- A new font pair or element: `motion/src/pairs.js`, then `node motion/build.mjs`, and redraw both pictures with `motion/looks.mjs`.
- A new graphic: use the `add-motion-graphic` skill.

---
name: match-video-style
description: Study a reference video and rebuild its captions, motion graphics and transitions as reusable parts, or save a finished edit as a named style. Use when someone shares a video or post and asks what the motion graphics are, wants captions or an edit "like this one", or says to save an edit as a style.
---

# Match the style of a reference video

## Study it

1. Get the file. If a link needs a login, ask the person to send the video.
2. `python3 motion/prep.py shots reference.mp4 --work folder` for the cuts and a picture of each shot.
3. For every graphic, pull each frame of its entrance and exit (`ffmpeg -ss 12.4 -i reference.mp4 -frames:v 30 folder/f%03d.png`) and look at them. Entrances often take 5 to 12 frames, and the character is in those frames.
4. Measure rather than guess: positions, sizes, spacing, colours, how far things move and in how many frames. Write the numbers down as a curve, one value per frame.
5. Study the sound as closely as the picture. `ffmpeg -i reference.mp4 -vn ref.wav`, then draw a spectrogram and the loudness over time, and line both up with the cuts. Note the tempo, where the music stops, what comes in when, and which sound goes with which movement. The silences before a reveal usually matter most.
6. Tell the person what you found as a short list: the type of thing, when it appears and what makes it work. Note what the video leaves out too, such as captions that stop when a graphic is up.

## Rebuild it

- Copy the idea, the layout and the timing. Do not reuse the reference's footage, logos, wording or people. Draw everything again.
- **Adapt lightly.** The person chose the reference because they like how it looks. Change its one brand colour to Milo blue, put in the Milo logo and words, and stop. Keep its fonts (or the nearest free ones), page colour, black, greys, warm colours, layout and timing. Recolouring everything in navy, blue and violet with the house font was tried on four styles, and the review was that it looks machine-made.
- Fill screens with real sentences and names, not grey bars. Use photos or initials for people, never drawn faces.
- Make new sounds and music in `motion/src/sound.js`. Never lift audio from the reference.
- Build each part with the `add-motion-graphic` skill.
- Put a frame of yours next to the same frame of the reference and compare. If yours is bluer, emptier or lighter in weight, you have changed too much. Fix what differs, then look again. For a whole clip, make a sheet with six moments of the reference on the top row and yours under them at the same times. It shows wrong timing at once.
- Measure the loudness of your music in low, middle and high bands beside the reference, second by second. A bed that is too heavy or too dull hides the small sounds.

## Save it as a style

1. Put the parts in `motion/src/`, each taking its own words, names, pictures and times.
2. Write `motion/styles/<name>.md`: the names people can say, when to use each part, and the rules. Write `motion/styles/<name>.js`, a starter that uses every part.
3. Add a row to the table in `.claude/skills/edit-video/SKILL.md`, so it is offered when the person is asked which style they want.
4. Prove it: rebuild the edit it came from with the saved parts, and compare the two at many moments.
5. If the person has a "Video edit styles" page, add the style there with a short clip of each type.

Turn review notes into rules in the guide. They are the most useful part of a style.

---
name: caption-video
description: Transcribe a video and make word-timed captions and a subtitle file. Use when someone asks to transcribe a video or recording, wants captions or subtitles (SRT), or needs word timings for an edit.
---

# Transcribe and caption a video

1. **Transcribe on this machine.** The audio is not uploaded.
   `pip install faster-whisper`, then `python3 motion/transcribe.py talk.mp4 --language en --names "Milo, Company Name" --out folder/talk`
   This writes `talk.words.json` (every word with its start and end) and `talk.srt`. Put every name you know in `--names`.
2. **Read it all through.** Fix names, product words, numbers and words that sound alike. Change the text, not the times. List any name you are unsure of and ask the person.
3. **Give them the transcript** if that is what they asked for: plain paragraphs, with times only if they want them.
4. **For subtitles,** run `python3 motion/transcribe.py folder/talk.words.json` after the corrections. It makes the `.srt` again without listening again. Open it and check that no line repeats, overlaps the next one or stays up long after the words end.
5. **For captions in the picture,** ask first which fonts and elements they want. The `edit-video` skill has the questions. For captions alone, write an edit with only a `captions` block and the chosen `font`.

## How captions should read

- Two to five words at a time, broken where the speaker pauses, never in the middle of a name.
- Each word appears as it is said. Leave the line up for about half a second after the last word.
- No captions over a laugh, over a name card, or where big words or a graphic already say the same thing.
- One highlighted word in a sentence at most.
- Keep the speaker's own words. Take out "um" and false starts only if the person agrees.

Never commit a customer's transcript or subtitles. This repository is public.

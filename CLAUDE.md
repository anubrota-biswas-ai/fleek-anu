# Working in this repository

## Video editing: always ask first

Before editing any video, ask the person what they want and wait for the answer. Do this every time, even if they named a style, and even if you know what they chose last time. Ask about:

1. the edit style
2. the font pair
3. the graphical elements
4. what to include, such as words around the person, motion graphics, a name card or captions only

Show them pictures of the choices, not only names. The steps are in `.claude/skills/edit-video/SKILL.md`. Looking at the footage and transcribing it are fine before they answer. Writing or rendering the edit is not. Fixes to an edit that is already under way do not need the questions again.

## The Milo logo

The real logo is `motion/brand/milo-logo.svg` (the mark with "milo.ai"), and `motion/brand/milo-mark.svg` is the mark alone. Both are the exact shapes from milo.ai. Use these files in every new video, in white on dark pages and `#0B1A2E` on light ones.

Never redraw the logo, and never type "milo" in a font in its place. `Motion.mark` and `Motion.brandText` in the library still draw an older, wrong version, and so do the clips built on them: give them this file as `logo` where they take one, or draw the file over the page. Milo's website font is Host Grotesk.

## Private material

This repository is public. Never commit a customer's footage, transcript, name, logo or edit file. Keep them in `motion/out/`, which git ignores.

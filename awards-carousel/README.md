# Awards carousel

Working replica of a LinkedIn "2026 awards" carousel, rebuilt as an editable template. Internal reference: the author name, photo and picks on it are someone else's, so swap them before anything is posted.

`node build.js` writes `export/` (six 2160×2700 PNGs, a 1080×1350 PDF, one self-contained HTML file).

- `slides.json`: all copy, awards, cards, author, camera per slide
- `city.json`: skyline (building heights by grid cell, towers, props)
- `logos/`: one file per brand, named by key

## Design system

**Idea.** One isometric city, six camera moves. Each category is a coloured district, each winner a tower wearing its logo.

| Slide | Background | Lit district | Camera |
|---|---|---|---|
| 1 Cover | yellow `#f4eba6` | all, plus HQ, medal and arcs | 1.00×, cropped at the bottom |
| 2 Agents | mint `#c9eadf` | purple | 0.93× |
| 3 GTM | purple `#dac7f4` | yellow | 1.00×, pushed left |
| 4 Models | pink `#f2c5d9` | mint | 1.07×, pushed right |
| 5 Everyday | yellow `#f4eba6` | pink | 1.17×, centred |
| 6 Outro | paper `#f8f6fb` | all, with district pills | 0.81×, whole city |

The background never matches the lit district.

**Colour.** Ink `#32223f` for all type, outlines and shadows (no black). Each district colour has three faces: top (base), left, right (darkest).

| | top | left | right | arc |
|---|---|---|---|---|
| purple | `#dac7f4` | `#cfbce6` | `#bbadd1` | `#8f6dbd` |
| yellow | `#f6ea86` | `#e8de7c` | `#d1ca6f` | `#b8a31f` |
| mint | `#c5ebdc` | `#bbdfd1` | `#a9cabf` | `#318f6d` |
| pink | `#f2c5d9` | `#e5bcce` | `#d0aab9` | `#cf568a` |

**Type.** Fraunces 600, optical size max: 192px cover, 130px category, 120px outro, tracking −2.5% (cover −4.5%). Caveat 700 for the aside. DM Mono 500 for the 18px kicker and 14px award labels. DM Sans 700 for winners (21px) and pills.

**Grid.** 15×15 cells, 2:1 isometric, 3×3 blocks split by dashed streets. Category slides drop every other building to 0.42× height (minimum 18) and swap ink outlines for pale lavender.

**Components.** 2px ink outline, 10px radius, hard 4px/4px ink shadow, no blur. Cards are 280 or 300px wide on 36px margins. Badges are a white disc with an ink ring on a short pole; pairs overlap by about 30%. The plate fades out over the last ~80px above the footer.

# Awards carousel

Working replica of a LinkedIn "2026 awards" carousel, rebuilt as an editable template. Internal reference: the author name, photo and picks on it are someone else's, so swap them before anything is posted.

`node build.js [content.json] [outDir]` writes 2160×2700 PNGs, a 1080×1350 PDF and one self-contained HTML file. Defaults: `slides.json`, `export/`.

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

## Themes

Set `"theme"` in the content file. The scene, cameras and layouts are shared; only the brand layer changes.

- `original` (default): everything described above.
- `milo`: taken from milo.ai. Host Grotesk throughout (500 headlines, tight tracking), navy ink `#0b1a2e`, blue `#2c66f2` for the accent line and kicker, four district colours (blue, violet, sky, lavender), 2px corners. Backgrounds are the site's 3:1 brick mosaic (`sky`, `blue`, `violet`), with pixel slide numbers, pixel clouds and square data points on the arcs. Set `"hq": "milo"` to put the app icon on the central tower instead of the medal, and `"note"` for small print on card slides.

## Moving winners and blurring logos

- Give each entry in `towers` its own height `"h"` and the content file controls the whole skyline: listed cells become towers, everything else becomes a plain building.
- `"blur": ["i,j", ...]` on a slide blurs the logos on those towers (used on the cover as a teaser).
- `logos/clay.svg` and `logos/salesfinity.svg` are text placeholders. Replace them with the official marks before publishing.

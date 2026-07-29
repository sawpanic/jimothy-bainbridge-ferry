# ASSETS

All art and sound in the game is procedural — drawn and synthesised at
runtime. The only binary asset is one text face.

## Gelasio (vendored font)

- **What:** Gelasio, by Eben Sorkin / SorkinType — a Georgia-metric-compatible
  book serif. Chosen because the game's native stack ("Iowan Old Style",
  Palatino, Georgia) falls back to a generic serif on Android; Gelasio keeps
  the storybook typography identical in spirit on every platform.
- **License:** SIL Open Font License 1.1 — see `assets/OFL.txt`.
  Copyright 2022 The Gelasio Project Authors
  (https://github.com/SorkinType/Gelasio).
- **Source:** google/fonts repo, `ofl/gelasio/Gelasio[wght].ttf` and
  `Gelasio-Italic[wght].ttf` (variable fonts).
- **Processing:** instanced at wght 400 and 700 (upright) and 400 (italic)
  with fontTools `varLib.instancer`, then subset to the Latin glyphs and
  symbols the game actually draws (letters, digits, punctuation, arrows,
  ♪ and ♥), emitted as woff2:
  `assets/gelasio-reg.woff2` (~13 KB), `assets/gelasio-bold.woff2` (~13 KB),
  `assets/gelasio-italic.woff2` (~15 KB).
- **Delivery:** `build.js` inlines the three files as base64 `@font-face`
  rules into the single-file build. No runtime fetches, no CDN.

# Jimothy — the short-spine raccoon of Seattle

A gentle, non-hostile storybook platformer. Canvas 2D, no runtime dependencies —
all art is procedural ink drawn in code, all audio is procedural WebAudio.
Ships as a single self-contained HTML file.

**Play online:** https://sawpanic.github.io/jimothy-bainbridge-ferry/

Chapter One now opens on a bright, post-rain Halloween walk through a lush
Seattle neighborhood, continues past the public Seattle Aquarium waterfront,
and then joins the original ferry journey to Bainbridge Island. Blueberry
bushes, a working porch swing-to-mossy-roof route, animated yard decorations,
elastic webs, puddles, wildlife, tide life, a responsive Oculus ray, jelly
springs, and harbor spray make each block playable. Four anonymous neighborhood
friends wave from different decorated blocks. Pause or loaf near each one and
Jimothy waves back. Ducking reveals the sheet ghost's tiny skeleton, and a
friendly waterfront crab copies three left-right turns into a dance.

Chapter One also has a small persistent discovery loop: three blueberry
patches complete one of six pocket finds, while the roof run, three-note
pinwheel chord, aquarium bubble guide, and hop-to-the-ferry-horn response make
four memory stamps. The HUD shows both sets without blocking the continuous
sidewalk route. Completing all six finds and four moments earns an
after-the-rain treasure tin in Jimothy's Den; every unlock is replay-safe and
survives reloads.

**Play:** open `dist/jimothy.html` in any browser (works from `file://`).
Phone: touch anywhere on the left side and a small floating stick appears under
your thumb. Slide left/right to scurry or down to loaf and belly-slide; the
compact HOP button stays under the other thumb and shows the current charge.

The opening screen also links to **Jimothy's Den**. It is not a third chapter:
earned silver dollars, sea glass, bottle caps, and story keepsakes decorate it
automatically after their real in-game pickup or story event. Current story
keepsakes include bread and butter, a 1998 Trail Blazers ticket memory from meeting Nancy, a
cat-faced Halloween pumpkin, Fay clam shells, the tractor driver's dreidel,
the rowboat ribbon, an eagle feather, the seal portrait, and the little shell
left behind after Jimothy helps a hermit crab find a roomier home. A ferry
dispenser packet of M&M's, a tiny Frog Rock postcard, and a pressed blackberry
leaf with purple pawprints also appear only after their matching pickup or
encounter. The after-the-rain treasure tin appears only after all six Chapter
One finds and four interaction stamps. Nancy does not hand over her old ticket;
it becomes a den memory after Jimothy meets her.

## Repo layout

```
src/            game source, concatenated in filename order
  00-head.html    page shell, CSS, touch-control DOM
  05-boot-consts.js
  10-core-ink.js  math, seeded-wobble ink kit, props, audio, input
  20-25-*.js      levels as data (ferry, shore, forest, spit, Montlake, waterfront)
  30-player.js    movement, stride/stance system
  35-marks.js     world memory (prints, furrows), weather, post toggles
  40-entities.js  people (Alan, Nancy, passengers) and interactive cast
  50-wildlife-cast.js  gulls, seals, eagle, rabbits, rowboat, tractor
  60-world.js     backdrops, HUD, menu
  70-jimothy.js   Jimothy himself
  80-gameloop.js  fixed-timestep sim, camera, scripted cues
  99-tail.html
assets/         vendored Gelasio font (OFL), subset woff2 — inlined at build
tools/          Playwright checks (no test framework needed)
build.js        deterministic concat build -> dist/jimothy.html
```

## Build

```
node build.js
```

Concatenates `src/` in filename order and inlines the fonts. No bundler,
no dependencies. Output is `dist/jimothy.html` (~646 KB).

GitHub Pages serves the same deterministic build from the root `index.html`.

## Checks

Requires Playwright (`npm i playwright` once, anywhere on NODE_PATH).

```
node tools/beats.js       # renders every named story beat + scripted run; fails on any uncaught exception
node tools/touchtest.js   # verifies a held direction survives a HOP tap (multi-touch)
node tools/movementtest.js # verifies swing pumping/launches and bar kips/drops
node tools/phone.js       # phone-viewport screenshots
node tools/dentest.js     # verifies earned-only, replay-safe Den persistence and layouts
node tools/montlake-test.js # verifies the new Chapter One stages, cast, waves, and layouts
node tools/ch1-collection-test.js # verifies all ten discoveries, the Den tin, reload, and idempotency
```

Run `node build.js && node tools/beats.js` after every source change.

The Den test also exercises the sandspit's hermit-crab shell quest end to end:
the larger shell remains unavailable until requested, quest progress survives
a reload, the swap cannot reward twice, and the old shell appears in the Den.

## Conventions

- The picture is the product: vector/flat/clip-art shapes are defects.
  Everything is drawn with the ink kit (seeded wobble, three line weights,
  paper texture). Hero linework boils at ~7 Hz; backgrounds never boil.
- Character scale: humans read larger than raccoons via a draw-only `big`
  multiplier (feet-anchored). Hitboxes are never scaled.
- Hanging and swinging use the same simple inputs on desktop and touch:
  left/right shimmy or pump, hold and release HOP to launch, and down drops.
- Engineering decisions and their rationale live in `DECISIONS.md`.

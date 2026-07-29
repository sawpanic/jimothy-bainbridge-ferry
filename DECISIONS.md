# DECISIONS

- **Build: Vite replaced with a deterministic concat script (`build.js`).** The import-graph rewrite of an 8.3k-line global-state monolith risked exactly the invisible regressions M0 exists to prevent, for zero player value; source is still split per system in `src/`, and the M0 gate reduced to a byte-diff. Vite can be layered on later without touching the sources.
- **Distribution stays a single HTML file.** It is how the game is actually played (claude.ai preview, phone browser); a single file is trivially "deployable to any static host or zipped for itch.io."
- **PWA manifest + service worker skipped (optional in brief).** Single-file distribution; the existing apple-mobile-web-app meta tags already give home-screen install on iOS.
- **M0 kept `10-core-ink.js` coarse** (ink + props + audio + input in one module) rather than splitting further — fidelity first; finer splits are safe any time after the gate.
- **Fixed a latent input-drop bug found by the M0 walk:** frames that ran zero fixed-timestep steps (any display faster than 60 Hz, incl. 120 Hz iPhones) still cleared edge-triggered inputs, randomly eating presses and taps. Edge inputs now clear only after a frame that simulated.
- **Palette drift folded into the existing paper-tint fill** (same full-screen op count as v17); sky wash and far-shore bands are cached canvases. Headless software-raster profiling exaggerates full-screen blit cost ~10-50x vs a phone GPU; the path/stroke count per frame is now BELOW v17 in every scene, so 60fps on device should hold — flagged for one on-device confirmation.
- **Cast beats already at portrait finish from the v17 sweep** (gull, eagle, tractor, dog, crab, deck passengers redrawn then) — M-milestone work focused on backgrounds, motion, memory, air, sound rather than re-redoing them.
- **Grass/fern displacement implemented via dedicated dynamic foreground tufts** (they part and ease back); baked kelp piles staying shifted was dropped — cached-sprite props can't move per-touch without losing the cache, and the tufts + prints + furrow carry the "having been somewhere" read.
- **Gull-hunch during drizzle dropped** — a pose variant for a transient weather beat wasn't paying for its pixels.
- **Line boil applied to seeded-wobble hero linework** (Jimothy's blob outline + tail fluff, NPC seeded ellipses, swing plank). Characters built purely from animated curves already move every frame; cached props deliberately never boil.
- **Idle "look at the camera" added as the third small idle** — the far eye past the muzzle bridge; the frame players screenshot.

# Jimothy — The Bainbridge Ferry

Jimothy is a standalone, mobile-ready web game. The published build is the
root-level `index.html`, so GitHub Pages serves it from one URL:

https://sawpanic.github.io/jimothy-bainbridge-ferry/

## Play on a phone

1. Open the URL above in Safari, Chrome, or another modern mobile browser.
2. Tap the game once if the browser requires a gesture before enabling sound.
3. Turn the phone to whichever orientation feels best; the canvas and touch
   controls resize automatically.

For app-like access, use the browser's **Add to Home Screen** command.

## Build from source

The source is split into deterministic modules under `src/`. The build script
concatenates them in filename order and embeds the vendored Gelasio fonts:

```powershell
node build.js
```

This creates `dist/jimothy.html`. Copy that file to `index.html` to publish a
new release.

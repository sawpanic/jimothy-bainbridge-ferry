#!/usr/bin/env node
/* JIMOTHY build — deterministic concatenation of the per-system source
   modules into the single-file distributable. The order is the filename
   order; 00-head.html and 99-tail.html are the document shell. Keeping the
   build this dumb is a feature: the output is byte-auditable against the
   sources, and M0's pixel-fidelity gate reduces to `diff`. */
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, 'src');
const OUT = path.join(__dirname, 'dist', 'jimothy.html');

const files = fs.readdirSync(SRC).sort();
let head = fs.readFileSync(path.join(SRC, '00-head.html'), 'utf8');
const tail = fs.readFileSync(path.join(SRC, '99-tail.html'), 'utf8');
const js = files
  .filter(f => f.endsWith('.js'))
  .map(f => fs.readFileSync(path.join(SRC, f), 'utf8'));

/* inline the vendored book-serif (Gelasio, OFL) as data-URI @font-face —
   the storybook typography survives on Android with no runtime fetches */
const ASSETS = path.join(__dirname, 'assets');
const face = (file, weight, style) => {
  const b64 = fs.readFileSync(path.join(ASSETS, file)).toString('base64');
  return `@font-face{font-family:'Gelasio';font-style:${style};font-weight:${weight};` +
         `font-display:swap;src:url(data:font/woff2;base64,${b64}) format('woff2')}`;
};
const fonts = [
  face('gelasio-reg.woff2', 400, 'normal'),
  face('gelasio-bold.woff2', 700, 'normal'),
  face('gelasio-italic.woff2', 400, 'italic'),
].join('\n  ');
head = head.replace('/*__FONTS__*/', fonts);

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, head + '\n' + js.join('\n') + '\n' + tail);
console.log('built', OUT, fs.statSync(OUT).size, 'bytes from', js.length, 'modules');

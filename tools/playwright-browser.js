/* Launch the Playwright-managed Chromium when it is available, then fall back
   to an already-installed Chromium browser. This keeps the repository's QA
   tools useful after a Playwright package update without downloading or
   changing system software. */
const fs = require('fs');
const { chromium } = require('playwright');

const SYSTEM_CHROMIUM = [
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
].filter(Boolean);

async function launchChromium(options) {
  const installed = SYSTEM_CHROMIUM.find(p => fs.existsSync(p));
  try {
    return await chromium.launch(options || {});
  } catch (err) {
    if (!installed || !/Executable doesn't exist/.test(String(err))) throw err;
    return chromium.launch(Object.assign({}, options || {}, { executablePath: installed }));
  }
}

module.exports = { launchChromium };

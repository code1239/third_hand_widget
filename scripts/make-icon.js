'use strict';

// Renders build/icon.svg to build/icon.png (256x256, transparent) with Chromium.
// Run with: node scripts/make-icon.js   (needs Playwright available)
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

(async () => {
  const svg = fs.readFileSync(path.join(__dirname, '..', 'build', 'icon.svg'), 'utf8');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 256, height: 256 } });
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
  await page.locator('svg').screenshot({
    path: path.join(__dirname, '..', 'build', 'icon.png'),
    omitBackground: true,
  });
  await browser.close();
})();

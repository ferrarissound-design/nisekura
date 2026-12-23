const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { serveGame } = require('./tests/assets.cjs');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader']
  });
  try {
    const p = await browser.newPage({ viewport: { width: 640, height: 360 }, hasTouch: true });
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.setDefaultTimeout(90000);
    await serveGame(p, __dirname + '/index.html', '?flat=1&mode=creative&quality=low');
    const emptyGroupHidden = await p.locator('.journey:has(#wideSwitch)').isHidden();
    const settings = p.locator('.journey:has(#quality)');
    await settings.locator('summary').press('Space');
    const keyboardOpened = await settings.locator('#quality').isVisible();
    await p.locator('.journey:has(#save) > summary').tap();
    assert(await p.locator('#save').isVisible());
    assert(await settings.locator('#quality').isHidden());
    await p.locator('#play').tap();
    const selectedVisible = () => p.evaluate(() => {
      const slot = document.querySelector('#bar .selected').getBoundingClientRect();
      const bar = document.getElementById('bar').getBoundingClientRect();
      return slot.width > 0 && slot.left >= bar.left && slot.right <= bar.right;
    });
    await p.keyboard.press('8');
    assert.equal(await p.evaluate(() => selected), 7);
    assert(await selectedVisible());
    assert(await p.evaluate(() => { showSlot(slots[11]); return save(); }));
    await p.reload();
    assert(await p.evaluate(() => !paused && selected === 11));
    const resumeVisible = await selectedVisible();
    await p.locator('#menuBtn').tap();
    await p.evaluate(() => { document.getElementById('bar').scrollLeft = 0; });
    await p.locator('#play').tap();
    const playVisible = await selectedVisible();
    assert.deepEqual(errors, []);
    assert.deepEqual({ emptyGroupHidden, keyboardOpened, resumeVisible, playVisible },
      { emptyGroupHidden: true, keyboardOpened: true, resumeVisible: true, playVisible: true });
    console.log('PASS: title keyboard, touch, flat world, shortcuts and selected slot after resume');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });

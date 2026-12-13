const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { serveGame } = require('./tests/assets.cjs');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 852, height: 393 },
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('response', (r) => {
      if (!r.ok()) errors.push(r.url());
    });
    await serveGame(page, path.join(__dirname, 'index.html'), '?flat=1&quality=low&perf=1', {
      live: true,
    });
    await page.waitForFunction(() => window.Nisekura && renderReady && perfStats.renderFrames >= 2);
    assert(await page.evaluate(() => getComputedStyle(canvas).touchAction === 'none'));
    await page.tap('#play');
    await page.waitForFunction(() => !paused && creative);
    const start = await page.evaluate(() => time);
    await page.waitForFunction((t) => time > t + 0.06, start);
    await page.tap('#menuBtn');
    const raw = await page.evaluate(() => localStorage.getItem('nisekura-flat-v1'));
    assert.equal(JSON.parse(raw).gameMode, 'creative');
    await page.reload();
    await page.waitForFunction(() => window.Nisekura && renderReady && perfStats.renderFrames >= 2);
    assert(
      await page.evaluate(
        () => !storageBlocked && creative && saved.flat && localStorage.getItem('nisekura-v1') === null,
      ),
    );
    assert.deepEqual(errors, []);
    console.log('PASS: live RAF, CSS, Pages subpath, touch start, pause, flat slot reload');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

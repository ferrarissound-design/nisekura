const fs = require('node:fs'),
  path = require('node:path');

// Follow document order, including old standalone pages supplied to perf.cjs.
function readGame(file) {
  const html = fs.readFileSync(file, 'utf8');
  const read = (name) => fs.readFileSync(path.join(path.dirname(file), name), 'utf8');
  const scripts = Array.from(
    html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g),
    ([, name, body]) => (name ? read(name) : body),
  );
  if (!scripts.length) throw Error('Missing game script');
  return {
    markup: html.replace(
      /<link rel="stylesheet" href="([^"]+)">/g,
      (_, name) => '<style>' + read(name) + '</style>',
    ),
    scripts,
  };
}

async function serveGame(page, file, query, { live = false } = {}) {
  const root = path.dirname(file);
  await page.route('https://jocraft.test/**', (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/nisekura/') {
      const source = fs.readFileSync(file, 'utf8');
      const html = live ? source : source.replaceAll('requestAnimationFrame(frame)', 'void 0');
      return route.fulfill({ contentType: 'text/html', body: html });
    }
    if (/^\/nisekura\/src\/[a-z-]+\.(js|css)$/.test(url.pathname))
      return route.fulfill({ path: path.join(root, url.pathname.slice('/nisekura/'.length)) });
    return route.fulfill({ status: 404 });
  });
  await page.goto('https://jocraft.test/nisekura/' + query);
}
module.exports = { readGame, serveGame };

const fs = require('node:fs'),
  path = require('node:path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'check.cjs'), 'utf8').split('// ---- New GRAND')[0];
module.exports = new Function('require', '__dirname', src + ';return {boot,run}')(require, root);

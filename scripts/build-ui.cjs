// Refresh shared UI sources while preserving the paste-and-run iPhone file.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const file = path.join(root, 'LittleDays.js');
let source = fs.readFileSync(file, 'utf8');
const line = source.split('\n').find(l => l.startsWith('const html='));
let html = JSON.parse(line.slice(11).replace(/;$/, ''));
const font = fs.readFileSync(path.join(root, 'assets/fonts/fusion-pixel-12px-zh_hans.woff2')).toString('base64');
const css = fs.readFileSync(path.join(root, 'ui/pixel.css'), 'utf8').trim().replace('__PIXEL_FONT__', 'data:font/woff2;base64,' + font);
const js = fs.readFileSync(path.join(root, 'ui/interactions.js'), 'utf8');
if (!html.includes('/* PIXEL_THEME_START */') || !html.includes('// Shared WebView/browser UI interactions')) throw Error('UI source markers missing');
html = html.replace(/\/\* PIXEL_THEME_START \*\/[\s\S]*?\/\* PIXEL_THEME_END \*\//, () => css);
html = html.replace(/\/\/ Shared WebView\/browser UI interactions[\s\S]*?(?=document.addEventListener\('pointerdown',swipeStart\))/, () => js + '\n');
source = source.replace(line, () => 'const html=' + JSON.stringify(html) + ';');
fs.writeFileSync(file, source);
console.log('Updated embedded UI and offline font');

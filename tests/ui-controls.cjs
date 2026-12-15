const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').join(__dirname,'../LittleDays.js'),'utf8');
const html=JSON.parse(source.split('\n').find(l=>l.startsWith('const html=')).slice(11).replace(/;$/,''));
const ui=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(x=>x.includes('const pixelArt='));
const artLine=ui.split('\n').find(x=>x.startsWith('const pixelArt='));
const sun=vm.runInNewContext(artLine+'\npixelArt.sun');
assert.equal(sun.length,8);
for(const row of sun){assert.equal(row.length,8);assert.equal(row,[...row].reverse().join(''));}
assert.equal(JSON.stringify(Array.from(sun)),JSON.stringify(Array.from(sun).reverse()));
assert.match(html,/aria-label="上个月"><svg/);assert.match(html,/aria-label="下个月"><svg/);
assert.match(html,/aria-label="添加任务"><svg/);assert.match(html,/b.classList.add\('pressed'\)/);
assert.match(html,/data-action="clearHistory"/);assert.match(html,/id="appSound"/);
console.log('PASS: symmetric pixel sun, vector controls, month-button feedback and bulk log/sound controls.');

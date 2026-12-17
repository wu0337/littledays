const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../LittleDays.js'),'utf8');
const html=JSON.parse(source.split('\n').find(l=>l.startsWith('const html=')).slice(11).replace(/;$/,''));
const moduleSource=fs.readFileSync(path.join(__dirname,'../ui/icons.js'),'utf8');
const ctx=vm.createContext({db:{settings:{iconResolution:32}}});vm.runInContext(moduleSource,ctx);
const run=s=>vm.runInContext(s,ctx);
for(const n of [64]){
 for(const key of run('iconNames')){
  const grid=run(`rasterIcon('${key}',${n})`);assert.equal(grid.length,n);assert.ok(grid.every(row=>row.length===n));assert.ok(grid.flat().some(Boolean),key);
  assert.match(run(`pixelSVG('${key}',${n})`),new RegExp(`viewBox="0 0 ${n} ${n}"`));
 }
 const plus=run(`rasterIcon('plus',${n})`);let count=0,xsum=0,ysum=0;
 plus.forEach((row,y)=>row.forEach((p,x)=>{if(p){count++;xsum+=x;ysum+=y;}}));assert.equal(xsum/count,(n-1)/2);assert.equal(ysum/count,(n-1)/2);
}
assert.equal(run("pixelSVG('plant',32)"),run("pixelSVG('plant',64)"));
run('db.settings.iconResolution=64');assert.match(run("pixel('plant')"),/data-resolution="64"/);
assert.match(html,/aria-label="上个月">'\+pixelSVG\('prev'\)/);assert.ok(!html.includes('data-action="iconCompare"'));assert.ok(!html.includes('data-action="iconResolution"'));assert.match(html,/b.classList.add\('pressed'\)/);
assert.match(html,/data-action="clearHistory"/);assert.match(html,/x.id==='appSound'/);assert.match(html,/data-action="repairReminders"/);
console.log('PASS: 64px-only raster family, centered plus, removed resolution selection/comparison and month/history/sound/recovery controls.');

assert.equal(run('categoryIconNames.length'),32);assert.equal(run('new Set(categoryIconNames).size'),32);assert.equal(run('Object.keys(pixelArt).length'),32);
const helpers=source.slice(0,source.indexOf('const fm=FileManager.local()'));const domain=vm.createContext({});vm.runInContext(helpers,domain);assert.equal(run('categoryIconNames.join()'),vm.runInContext('CATEGORY_ICONS.join()',domain));
console.log('PASS: all 32 category icons are nonempty and share the persistence whitelist.');

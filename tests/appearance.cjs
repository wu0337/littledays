// Real renderer: themes and scene-only simulation must never change task-domain time/data.
process.env.TZ='Asia/Shanghai';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const source=fs.readFileSync(path.join(__dirname,'../LittleDays.js'),'utf8'),html=JSON.parse(source.split('\n').find(l=>l.startsWith('const html=')).slice(11,-1));
let dark=false,interval=0;const nodes=new Map(),mediaChanges={},store=new Map();
const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',hidden:true,style:{},remove(){},querySelector(){return null;},querySelectorAll(){return [];}});return nodes.get(id);};
const document={hidden:false,documentElement:{dataset:{}},body:{dataset:{},style:{position:'',top:'',width:'',overflow:''}},addEventListener(){},getElementById:node,querySelectorAll(){return [];},querySelector(){return null;}};
const ctx=vm.createContext({document,window:{addEventListener(){},setInterval(){return ++interval;},clearInterval(){}},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},matchMedia(q){return {matches:q.includes('color-scheme')?dark:false,addEventListener(_,fn){mediaChanges[q]=fn;}};},setTimeout(){},clearTimeout(){},console,Event:class{}});
for(const [,s]of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(s.replace('__LD_INITIAL_STATE__','{db:fresh(),events:[]}'),ctx);
const run=s=>vm.runInContext(s,ctx);
assert.equal(run('themePreference()'),'system');assert.equal(document.documentElement.dataset.theme,'light');dark=true;mediaChanges['(prefers-color-scheme: dark)']();assert.equal(document.documentElement.dataset.theme,'dark');
run("db.settings.theme='light';render()");assert.equal(document.documentElement.dataset.theme,'light');mediaChanges['(prefers-color-scheme: dark)']();assert.equal(document.documentElement.dataset.theme,'light');
run("db.settings.theme='dark';render()");assert.equal(store.get('LittleDays.theme.v1'),'dark');assert.equal(document.documentElement.dataset.theme,'dark');
run("db.tasks=[makeTask({name:'keep real due',cat:'home',due:ymd(),time:'09:00',mode:'completion',n:1,unit:'week'})]");
const before=run('JSON.stringify(db)'),today=run('ymd()');run("applySceneDebug({day:'2026-06-01',time:'12:00',code:'3',cloudCover:'100',speed:'0'})");
assert.equal(run('JSON.stringify(db)'),before);assert.equal(run('ymd()'),today);assert.equal(run('sceneNow().getFullYear()'),2026);assert.equal(run('sceneNow().getMonth()'),5);assert.equal(run('sceneState().cloudAmount'),100);assert.equal((run('sceneCloudLayer(sceneState())').match(/cloud-position/g)||[]).length,9);assert.ok(node('app').innerHTML.includes('退出预览'));
run("applySceneDebug({day:'2026-06-01',time:'12:00',code:'0',cloudCover:'0',speed:'360'})");assert.equal(run('sceneState().cloudAmount'),0);assert.ok(!run('sceneCloudLayer(sceneState())').includes('cloud-position'));assert.equal(run('sceneClockPeriod'),1000);
assert.throws(()=>run("applySceneDebug({day:'2026-02-31',time:'12:00',code:'0',cloudCover:0,speed:0})"),/日期/);
run("applySceneDebug({day:'2026-06-01',time:'12:00',code:'real',speed:'1'})");assert.equal(run('debugWeather()'),null);
run('resetSceneDebug()');assert.equal(run('sceneDebug.enabled'),false);assert.equal(run('sceneClockPeriod'),60000);assert.equal(run('JSON.stringify(db)'),before);
run('cloudReferences()');for(const key of ['terrace','ribbon','canopy','wisps'])assert.ok(node('modal').innerHTML.includes('data-style="'+key+'"'));
run("db.settings.iconResolution=32;page='settings';render()");assert.equal(run('iconResolution()'),64);assert.ok(!node('app').innerHTML.includes('iconCompare'));assert.ok(node('app').innerHTML.includes('跟随系统'));assert.ok(node('app').innerHTML.includes('场景测试'));
for(const [code,count]of [[0,0],[1,2],[2,6],[3,9],[61,9]]){run(`sceneDebug.enabled=true;sceneDebug.weather={code:${code}}`);assert.equal((run('sceneCloudLayer(sceneState())').match(/cloud-position/g)||[]).length,count);}
assert.equal(run('typeof generatedCloud'),'undefined');
run("sceneDebug.enabled=false;db.settings.cloudStyle='mixed'");
assert.equal(run("sceneCloudGlyphs(sceneState(new Date('2026-12-15T12:00+08:00')))[0]"),run("cloudDrawing('wisps',0)"));
const fixed=run("JSON.stringify(sceneCloudGlyphs(sceneState(new Date('2026-12-15T12:00+08:00'))))");assert.equal(fixed,run("JSON.stringify(sceneCloudGlyphs(sceneState(new Date('2026-12-16T12:00+08:00'))))"));
assert.ok(!run('sceneCloudLayer(sceneState())').includes('cloud-overcast'));
run('closeModal()');ctx.window.scrollY=287;let restored=-1;ctx.window.scrollTo=(x,y)=>restored=y;node('modal').hidden=false;run('updatePageScrollLock()');assert.equal(document.body.style.position,'fixed');assert.equal(document.body.style.top,'-287px');node('confirmLayer').hidden=false;node('modal').hidden=true;run('updatePageScrollLock()');assert.equal(document.body.style.position,'fixed');node('confirmLayer').hidden=true;run('updatePageScrollLock()');assert.equal(document.body.style.position,'');assert.equal(restored,287);
ctx.window.innerWidth=402;ctx.getComputedStyle=()=>({getPropertyValue:key=>key==='--scene-base-height'?'144px':'62px'});assert.ok(run('sceneViewport().top')<0);assert.ok(run('sceneViewport().height')>200);
for(const [code,kind]of [[3,'overcast'],[61,'rain'],[71,'snow'],[95,'storm'],[45,'fog'],[1000,'wind']]){run(`sceneDebug.enabled=true;sceneDebug.weather={code:${code},cloudCover:80}`);assert.equal(run('sceneWeatherKind(weatherView())'),kind);assert.ok(run('weatherSceneHTML(sceneState())').length>0);}
assert.ok(html.includes('body[data-motion=off] .weather-lightning'));
assert.ok(html.includes('html[data-theme=dark]'));console.log('PASS: system/manual theme, 64-only icons, four real cloud choices, weather cloud quantity, scene simulation isolation/reset/validation/clock speed.');

for(const code of [61,63,65,71,95]){run(`sceneDebug.enabled=true;sceneDebug.weather={code:${code},cloudCover:0}`);assert.ok(run('sceneState().cloudAmount')>=94);assert.ok(run('sceneCloudLayer(sceneState())').includes('cloud-ceiling'));assert.ok(!run('sceneHTML()').includes('scene-tree-depth'));}
run("sceneDebug.weather={code:0,cloudCover:0}");assert.ok(!run('sceneCloudLayer(sceneState())').includes('cloud-ceiling'));
const masters=JSON.parse(fs.readFileSync(path.join(__dirname,'../assets/scene/cloud-shapes.json'),'utf8'));assert.equal(masters.step,1);for(const shape of Object.values(masters.shapes)){assert.equal(shape.radius,0);for(const layer of shape.layers)assert.ok(!/[CcQq]/.test(layer.d));}
console.log('PASS: precipitation forces connected cloud ceiling, clear sky stays open, no coarse house mask, fixed pixel masters have no curves/fillets.');

for(const width of [320,375,402,620])for(const safe of [0,62]){document.documentElement.clientWidth=width;ctx.getComputedStyle=()=>({getPropertyValue:key=>key==='--scene-base-height'?'144px':safe+'px'});const viewport=run('sceneViewport()');assert.ok(Math.abs(528/viewport.height-width/(144+safe))<1e-9);assert.equal(viewport.top+viewport.height,256);}
console.log('PASS: banner viewBox matches viewport aspect ratio at phone/desktop widths without slice cropping.');

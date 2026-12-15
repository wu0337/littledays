const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const read=n=>fs.readFileSync(path.join(__dirname,'../ui',n+'.js'),'utf8');
let requests=[],response={temperature_2m:12,weather_code:3,cloud_cover:87},fail=false,resolvePending;
const saved=new Map(),state={settings:{weather:false}},document={hidden:false,addEventListener(){},querySelectorAll(){return [];}};
const ctx=vm.createContext({db:state,document,window:{},Date,AbortController,setTimeout,clearTimeout,localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},fetch:async url=>{requests.push(url);if(fail)throw Error('network');if(resolvePending===true)await new Promise(r=>resolvePending=r);return {ok:true,json:async()=>({current:response})};}});
vm.runInContext(read('astronomy')+read('environment')+'\nfunction refreshPixelScene(){}',ctx);const run=s=>vm.runInContext(s,ctx);
(async()=>{
 for(const [time,max]of [['2026-12-09T00:52Z',.01],['2026-12-24T01:28Z',null]]){const m=run(`skyMath.calculate(new Date('${time}')).moon`);assert.ok(max?m.fraction<max:m.fraction>.99);}
 const noon=run("skyMath.calculate(new Date('2026-12-15T11:49+08:00')).sun");assert.ok(Math.abs(noon.altitude-35.5)<.1);assert.ok(Math.abs(noon.azimuth-180)<.1);
 // Solve apparent horizon crossings, then compare published Shanghai local times (within two minutes).
 function crossing(hour,up){let a=Date.parse(`2026-12-15T${hour}:00+08:00`),b=a+3600000;for(let i=0;i<30;i++){const mid=(a+b)/2,alt=run(`skyMath.calculate(new Date(${mid})).sun.altitude`);if((alt>-.833)===up)b=mid;else a=mid;}return (a+b)/2;}
 assert.ok(Math.abs(crossing('06',true)-Date.parse('2026-12-15T06:45+08:00'))<120000);
 assert.ok(Math.abs(crossing('16',false)-Date.parse('2026-12-15T16:53+08:00'))<120000);
 await run('ensureSceneWeather()');assert.equal(requests.length,0);
 state.settings.weather=true;await run('ensureSceneWeather()');assert.equal(requests.length,1);assert.match(requests[0],/latitude=31.2&longitude=121.5/);assert.ok(!requests[0].includes('owner'));assert.equal(run('weatherView().temperature'),12);assert.equal(run('weatherView().cloudCover'),87);
 await run('ensureSceneWeather()');assert.equal(requests.length,1);
 run('sceneWeather.at=0;sceneWeather.value=null');await run('ensureSceneWeather()');assert.equal(requests.length,1);assert.equal(run('weatherView().code'),3);
 state.settings.weather=false;assert.equal(run('weatherView()'),null);await run('ensureSceneWeather(true)');assert.equal(requests.length,1);
 state.settings.weather=true;fail=true;await run('ensureSceneWeather(true)');assert.equal(run('sceneWeather.error'),true);assert.equal(run('sceneWeather.pending'),false);fail=false;
 resolvePending=true;const pending=run('ensureSceneWeather(true)');state.settings.weather=false;resolvePending();await pending;assert.equal(run('sceneWeather.pending'),false);assert.equal(run('weatherView()'),null);
 console.log('PASS: Shanghai sunrise/sunset/noon, real new/full Moon reference dates, weather opt-in/coarse coordinates/cache/failure/disabled-response isolation.');
})().catch(e=>{console.error(e);process.exitCode=1;});

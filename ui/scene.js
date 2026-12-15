/* SCENE_MODULE_START */
// Independent bitmap plate, instanced tree, flower/grass symbols and sky sprites.
// Local ephemeris, reused sprites and lightweight CSS motion; no per-frame JS.
const sceneAssets=/* SCENE_ASSETS */null;
const sceneAssetURLs={};
function sceneAssetURL(key){
  if(sceneAssetURLs[key])return sceneAssetURLs[key];
  const data=sceneAssets[key];
  // One decoded Blob per source keeps render strings small and all instances share it.
  if(typeof Blob==='function'&&typeof atob==='function'&&typeof window.URL?.createObjectURL==='function'){
    const bytes=Uint8Array.from(atob(data.slice(data.indexOf(',')+1)),c=>c.charCodeAt(0));
    return sceneAssetURLs[key]=window.URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
  }
  return sceneAssetURLs[key]=data;
}
function sceneMotionAllowed(){
  return !(typeof db!=='undefined'&&db?.settings?.animations===false)&&!(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches);
}
function sceneState(now=new Date()){
  const place=scenePlace(),astro=skyMath.calculate(now,place.latitude,place.longitude),alt=astro.sun.altitude;
  const daylight=alt>-.833,phase=alt<-6?'night':alt<6?(astro.sun.hourAngle<0?'dawn':'dusk'):'day';
  const point=skyMath.point(astro.sun),moonPoint=skyMath.point(astro.moon),weather=weatherView();
  const overcast=weather&&([3,45,48].includes(weather.code)||weather.code>=51)?.55:0;
  const mix=(a,b,t)=>'#'+[0,2,4].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
  const stops=[[-18,'192b46','33445a'],[-6,'505a83','c2a08f'],[0,'80acc9','ebc49f'],[12,'73b5df','b9d9e5']];
  let low=stops[0],high=stops[3];for(let i=0;i<3;i++)if(alt>=stops[i][0]){low=stops[i];high=stops[i+1];}
  const t=skyMath.clamp((alt-low[0])/(high[0]-low[0]),0,1);
  const cover=overcast*skyMath.clamp((alt+18)/30,0,1);
  const top=mix(mix(low[1],high[1],t).slice(1),'899da9',cover),bottom=mix(mix(low[2],high[2],t).slice(1),'b3bec0',cover);
  const sunVisible=daylight,moonVisible=astro.moon.altitude>-.5&&astro.moon.fraction>.008;
  const shadowLength=skyMath.clamp(20/Math.tan(Math.max(8,alt)*Math.PI/180),10,75),dx=-Math.sin(astro.sun.hourAngle*Math.PI/180)*shadowLength;
  return {...astro,phase,daylight,...point,moonPoint,sunVisible,moonVisible,top,bottom,overcast,dx,shadowOpacity:sunVisible?.14*(1-overcast):0,stars:skyMath.clamp((-alt-5)/12,0,.85)*(moonVisible?1-astro.moon.fraction*.45:1),seconds:now.getTime()/1000};
}
// Front surfaces of overlapping ellipsoids, shaded from upper left; cached once.
function sceneCloudSprite(variant=0){
 const shapes=[[[13,21,12,6],[22,15,10,11],[35,13,12,12],[47,21,14,7]],[[12,22,10,5],[25,17,13,9],[39,20,14,6],[51,23,8,4]],[[13,23,10,4],[27,20,14,6],[43,23,12,4]]][variant];const buckets={};
 for(let y=0;y<32;y++)for(let x=0;x<64;x++){
  let best=null;for(const [cx,cy,rx,ry]of shapes){const u=(x-cx)/rx,v=(y-cy)/ry,q=1-u*u-v*v;if(q<=0)continue;const z=Math.sqrt(q),depth=z*ry;if(!best||depth>best.depth)best={depth,u,v,z};}
  if(best){const light=-.42*best.u-.66*best.v+.62*best.z,c=light>.72?'#fffdf0':light>.26?'#f4f2e3':light>-.12?'#dce5e2':'#bfd1d6';buckets[c]=(buckets[c]||'')+'M'+x+' '+y+'h1v1h-1Z';}
 }return Object.entries(buckets).map(([c,d])=>'<path d="'+d+'" fill="'+c+'"/>').join('');
}
const sceneCloudPixels=[0,1,2].map(sceneCloudSprite);
function sceneCelestialHTML(daylight,phase=.5){
 if(daylight)return '<path d="M5 0h8v2h3v3h2v8h-2v3h-3v2H5v-2H2v-3H0V5h2V2h3Z" fill="#e5bb65"/><path d="M4 4h10v10H4Z" fill="#f6dda0"/><path d="M5 4h6v1H5Z" fill="#fff0bf"/>';
 const buckets={},angle=phase*Math.PI*2;
 for(let y=0;y<18;y++)for(let x=0;x<18;x++){const u=(x-8.5)/8.5,v=(y-8.5)/8.5,q=1-u*u-v*v;if(q<0)continue;const light=u*Math.sin(angle)-Math.sqrt(q)*Math.cos(angle),color=light>0?(light>.5?'#f4e8c4':'#dcd2b4'):'#53667a';buckets[color]=(buckets[color]||'')+'M'+x+' '+y+'h1v1h-1Z';}
 return Object.entries(buckets).map(([c,d])=>'<path d="'+d+'" fill="'+c+'"/>').join('');
}
function sceneShadowPath(s){return 'M520 223H636l'+s.dx.toFixed(1)+' 20H'+(520+s.dx).toFixed(1)+'Z';}
function sceneHTML(now=new Date()){
  const s=sceneState(now),label={dawn:'清晨',day:'白天',dusk:'傍晚',night:'夜晚'}[s.phase];
  const r=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
  const delay=(duration,seed=0)=>'-'+((s.seconds+seed)%duration).toFixed(2)+'s';
  const tree=(x,y,w,h,duration,seed,far=false)=>'<g class="tree-position'+(far?' distant-tree':'')+'" transform="translate('+x+' '+y+')"><g class="tree-sway scene-wind" style="--period:'+duration+'s;animation-delay:'+delay(duration,seed)+'"><use href="#scene-oak" width="'+w+'" height="'+h+'"/></g></g>';
  let flora='';
  // One grass symbol and two flower symbols are reused across the meadow.
  const patches=[[187,232,0],[217,242,2],[249,226,1],[278,246,0],[306,236,2],[338,251,1],[365,230,0],[395,243,2],[425,234,1],[456,249,0],[486,229,2],[516,245,1],[546,234,0],[576,249,2],[608,238,1],[634,249,0]];
  patches.forEach(([x,y,kind],i)=>{const period=4.8+(i%5)*.7;flora+='<g transform="translate('+x+' '+y+')"><g class="grass-sway scene-wind" style="--period:'+period+'s;animation-delay:'+delay(period,i*1.37)+'"><use href="#'+(kind===0?'scene-grass':kind===1?'scene-flower':'scene-flower-pink')+'" x="-5" y="-14" width="10" height="14"/></g></g>';});
  let stars='';for(const [i,[x,y]]of [[252,75],[309,111],[371,66],[419,122],[468,74],[527,105],[597,82],[626,116]].entries())stars+='<g class="star-twinkle scene-wind" style="--period:'+(5+i%3)+'s;animation-delay:'+delay(5+i%3,i)+'">'+r(x,y,1,3,'#e9e1c3')+r(x-1,y+1,3,1,'#e9e1c3')+'</g>';
  let smoke='';for(let i=0;i<3;i++)smoke+='<g class="chimney-puff scene-wind" style="animation-delay:'+delay(22,i*1.7)+'">'+r(601,130,7,3,'#fbf9ed')+r(603,128,4,2,'#fbf9ed')+'</g>';
  const lightWindow=(x,y,w,h)=>r(x,y,w,h,'#ebcf94')+r(x+Math.floor(w/2),y,1,h,'#8c7958')+r(x,y+Math.floor(h/2),w,1,'#8c7958');
  return '<svg class="scene living-scene banner-scene" data-phase="'+s.phase+'" viewBox="112 56 528 200" preserveAspectRatio="xMaxYMax slice" role="img" aria-label="'+label+'的像素草坪、小屋与邮箱，'+(sceneMotionAllowed()?'树木花草随风轻摆':'静态场景')+'" shape-rendering="crispEdges">'+
    '<defs><symbol id="scene-oak" viewBox="216 180 840 930"><image href="'+sceneAssetURL('tree')+'" width="1254" height="1254"/></symbol>'+sceneCloudPixels.map((p,i)=>'<symbol id="scene-cloud-'+i+'" viewBox="0 0 64 32">'+p+'</symbol>').join('')+''+
    '<symbol id="scene-grass" viewBox="0 0 10 14"><path d="M4 14V4h1v10M2 14V8h1v6M7 14V6h1v8" fill="#739365"/><path d="M3 6V3h1v3M6 8V5h1v3M1 10V7h1v3" fill="#b8c99b"/></symbol>'+
    '<symbol id="scene-flower" viewBox="0 0 10 14"><path d="M4 14V4h1v10M5 10h3v1H5" fill="#779969"/>'+r(2,2,6,2,'#fff7dd')+r(4,0,2,6,'#fff7dd')+r(4,2,2,2,'#d7b976')+'</symbol>'+
    '<symbol id="scene-flower-pink" viewBox="0 0 10 14"><path d="M4 14V4h1v10M2 10h2v1H2" fill="#779969"/>'+r(2,3,6,2,'#dcb4a1')+r(4,1,2,6,'#dcb4a1')+r(4,3,2,2,'#efd5a6')+'</symbol>'+
    '<mask id="scene-tree-depth" maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="256">'+r(0,0,640,256,'white')+'<path d="M519 185l47-43h27v-12h18v16l25 37v45H519Z" fill="black"/>'+r(500,202,20,32,'black')+'</mask><linearGradient id="scene-sky" x2="0" y2="1"><stop class="sky-top" stop-color="'+s.top+'"/><stop class="sky-bottom" offset="1" stop-color="'+s.bottom+'"/></linearGradient><linearGradient id="sky-fade" x2="0" y2="1"><stop offset=".62" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="sky-mask">'+r(0,0,640,198,'url(#sky-fade)')+'</mask><clipPath id="sky-clip">'+r(0,0,640,188,'white')+'</clipPath></defs>'+
    '<image class="landscape-plate" href="'+sceneAssetURL('base')+'" width="640" height="256" preserveAspectRatio="none"/>'+r(0,0,640,256,'var(--scene-tint)')+
    '<g mask="url(#scene-tree-depth)"><g mask="url(#sky-mask)">'+r(0,0,640,198,'url(#scene-sky)')+'</g><g clip-path="url(#sky-clip)"><g class="sky-stars" style="opacity:'+s.stars+'">'+stars+'</g><g class="celestial sun-position" transform="translate('+(s.x-9)+' '+(s.y-9)+')" opacity="'+(s.sunVisible?1:0)+'">'+sceneCelestialHTML(true)+'</g><g class="celestial moon-position" data-lunar="'+s.moon.phase.toFixed(4)+'" transform="translate('+(s.moonPoint.x-9)+' '+(s.moonPoint.y-9)+')" opacity="'+(s.moonVisible?(s.daylight?.5:1):0)+'">'+sceneCelestialHTML(false,s.moon.phase)+'</g>'+
    [[344,78,90,45,210,0],[510,119,58,29,330,92],[252,100,43,21.5,420,167]].map(([x,y,w,h,duration,seed],i)=>'<g class="cloud-position" transform="translate('+x+' '+y+')"><g class="sky-cloud scene-wind" style="--period:'+duration+'s;--cloud-from:'+(-140-x)+'px;--cloud-to:'+(720-x)+'px;animation-delay:'+delay(duration,seed)+'"><use href="#scene-cloud-'+i+'" width="'+w+'" height="'+h+'"/></g></g>').join('')+'</g></g>'+
    '<path class="facade-shade" d="M520 189l47-43v77h-47Z" fill="#59523e" opacity="'+(s.sunVisible?(.02+.055*Math.max(0,Math.sin(s.sun.hourAngle*Math.PI/180))):0)+'"/><path class="house-shadow" d="'+sceneShadowPath(s)+'" fill="#555e49" opacity="'+s.shadowOpacity+'"/>'+
    '<g class="scene-trees" mask="url(#scene-tree-depth)">'+tree(561,86,96,128,9.4,1)+tree(442,140,57,78,10.7,4)+tree(94,168,30,45,12.3,2,true)+tree(272,177,25,38,11.6,7,true)+'</g>'+
    '<g class="meadow-flora">'+flora+'</g><g class="chimney-smoke">'+smoke+'</g><g class="night-window-light window-breathe scene-wind" style="--period:8s;animation-delay:'+delay(8)+'">'+lightWindow(537,196,14,14)+lightWindow(603,196,13,14)+lightWindow(555,168,6,8)+'</g></svg>';
}
function bannerHTML(today=ymd()){
 return '<header class="hero landscape-banner">'+sceneHTML()+'<div class="banner-copy"><div class="eyebrow">LITTLE DAYS</div><h1>日常小事</h1><div class="banner-date">'+short(today)+'<span>星期'+'日一二三四五六'[new Date().getDay()]+'</span></div><div class="banner-weather">'+esc(scenePlace().name)+' · '+weatherCaption()+'</div></div></header>';
}
let sceneClock=null;
function refreshPixelScene(){
 if(typeof document.querySelectorAll!=='function')return;const s=sceneState();
 document.querySelectorAll('.living-scene').forEach(svg=>{
  svg.dataset.phase=s.phase;
  const set=(selector,attrs)=>{const n=svg.querySelector(selector);if(n)for(const [key,value]of Object.entries(attrs))n.setAttribute(key,String(value));};
  set('.sun-position',{transform:'translate('+(s.x-9)+' '+(s.y-9)+')',opacity:s.sunVisible?1:0});
  const moon=svg.querySelector('.moon-position');if(moon&&moon.dataset.lunar!==s.moon.phase.toFixed(4)){moon.innerHTML=sceneCelestialHTML(false,s.moon.phase);moon.dataset.lunar=s.moon.phase.toFixed(4);}
  set('.moon-position',{transform:'translate('+(s.moonPoint.x-9)+' '+(s.moonPoint.y-9)+')',opacity:s.moonVisible?(s.daylight?.5:1):0});
  set('.facade-shade',{opacity:s.sunVisible?(.02+.055*Math.max(0,Math.sin(s.sun.hourAngle*Math.PI/180))):0});set('.sky-top',{'stop-color':s.top});set('.sky-bottom',{'stop-color':s.bottom});set('.sky-stars',{style:'opacity:'+s.stars});set('.house-shadow',{d:sceneShadowPath(s),opacity:s.shadowOpacity});
  svg.setAttribute('aria-label',scenePlace().name+'天文日夜，'+s.moon.phaseName+'，'+(sceneMotionAllowed()?'树木花草随风轻摆':'静态场景'));
 });
}
function startSceneClock(){
  if(!sceneMotionAllowed()||document.hidden){if(sceneClock!==null&&typeof window.clearInterval==='function')window.clearInterval(sceneClock);sceneClock=null;return;}
  if(sceneClock!==null||typeof window.setInterval!=='function')return;sceneClock=window.setInterval(()=>{refreshPixelScene();ensureSceneWeather();},60000);
}
function applyMotionPreference(){
  if(document.body?.dataset){document.body.dataset.motion=sceneMotionAllowed()?'on':'off';document.body.dataset.sceneHidden=String(!!document.hidden);}
  startSceneClock();
}
document.addEventListener('visibilitychange',()=>{applyMotionPreference();if(!document.hidden){refreshPixelScene();ensureSceneWeather();}});
if(typeof matchMedia==='function')matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',()=>{applyMotionPreference();refreshPixelScene();});
/* SCENE_MODULE_END */

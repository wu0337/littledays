/* SCENE_MODULE_START */
// Independent bitmap plate, instanced tree, flower/grass symbols and sky sprites.
// Local ephemeris, reused sprites and lightweight CSS motion; no per-frame JS.
const sceneAssets=/* SCENE_ASSETS */null;
const sceneWindowPixels=/* WINDOW_PIXELS */null;
const scenePlate={x:66,y:0,width:640,height:256,sourceWidth:sceneWindowPixels?.width||1983,sourceHeight:sceneWindowPixels?.height||793};
function sceneWindowLightHTML(){return '<g transform="translate('+scenePlate.x+' '+scenePlate.y+') scale('+(scenePlate.width/scenePlate.sourceWidth)+' '+(scenePlate.height/scenePlate.sourceHeight)+')"><path d="'+(sceneWindowPixels?.path||'')+'" fill="#ebcf94"/></g>';}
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
function sceneCloudCover(weather){
 const cover=cloudCover(weather),kind=sceneWeatherKind(weather),code=weather?.code;
 // A precipitation layer needs a connected cloud ceiling, even if the API/debug cover is inconsistent.
 const floor=kind==='storm'?99:kind==='snow'?94:kind==='rain'?([80,81,82].includes(code)?85:96):kind==='overcast'?94:kind==='fog'?88:0;
 return Math.max(cover,floor);
}
function sceneState(now=new Date()){
  now=typeof sceneNow==='function'?sceneNow(now):now;
  const place=scenePlace(),astro=skyMath.calculate(now,place.latitude,place.longitude),alt=astro.sun.altitude;
  const daylight=alt>-.833,phase=alt<-6?'night':alt<6?(astro.sun.hourAngle<0?'dawn':'dusk'):'day';
  const point=skyMath.point(astro.sun),moonPoint=skyMath.point(astro.moon),weather=weatherView();
  const cloudAmount=sceneCloudCover(weather),overcast=Math.max(0,(cloudAmount-45)/55);
  const mix=(a,b,t)=>'#'+[0,2,4].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
  const stops=[[-18,'192b46','33445a'],[-6,'505a83','c2a08f'],[0,'80acc9','ebc49f'],[12,'73b5df','b9d9e5']];
  let low=stops[0],high=stops[3];for(let i=0;i<3;i++)if(alt>=stops[i][0]){low=stops[i];high=stops[i+1];}
  const t=skyMath.clamp((alt-low[0])/(high[0]-low[0]),0,1);
  const cover=overcast*skyMath.clamp((alt+18)/30,0,1);
  const top=mix(mix(low[1],high[1],t).slice(1),'899da9',cover),bottom=mix(mix(low[2],high[2],t).slice(1),'b3bec0',cover);
  const sunVisible=daylight,moonVisible=astro.moon.altitude>-.5&&astro.moon.fraction>.008;
  const shadowLength=skyMath.clamp(20/Math.tan(Math.max(8,alt)*Math.PI/180),10,75),dx=-Math.sin(astro.sun.hourAngle*Math.PI/180)*shadowLength;
  return {...astro,phase,daylight,cloudAmount,cloudLight:.35+.65*skyMath.clamp((alt+12)/24,0,1),...point,moonPoint,sunVisible,moonVisible,top,bottom,overcast,dx,shadowOpacity:sunVisible?.14*(1-cloudAmount/100):0,stars:skyMath.clamp((-alt-5)/12,0,.85)*(moonVisible?1-astro.moon.fraction*.45:1)*(1-cloudAmount/100)**2,seconds:now.getTime()/1000};
}
function sceneCelestialHTML(daylight,phase=.5){
 if(daylight){const colors={};for(let y=0;y<18;y++)for(let x=0;x<18;x++){const radius=Math.hypot(x-8.5,y-8.5);if(radius>8.6)continue;const color=radius>7.1?'#e5bb65':radius>5.7?'#f1cc7f':y<7?'#fff0bf':'#f6dda0';colors[color]=(colors[color]||'')+'M'+x+' '+y+'h1v1h-1Z';}return Object.entries(colors).map(([fill,d])=>'<path fill="'+fill+'" d="'+d+'"/>').join('');}
 const buckets={},angle=phase*Math.PI*2;
 for(let y=0;y<18;y++)for(let x=0;x<18;x++){const u=(x-8.5)/8.5,v=(y-8.5)/8.5,q=1-u*u-v*v;if(q<0)continue;const light=u*Math.sin(angle)-Math.sqrt(q)*Math.cos(angle),color=light>0?(light>.5?'#f4e8c4':'#dcd2b4'):'#53667a55';buckets[color]=(buckets[color]||'')+'M'+x+' '+y+'h1v1h-1Z';}
 return Object.entries(buckets).map(([c,d])=>'<path d="'+d+'" fill="'+c+'"/>').join('');
}
function sceneShadowPath(s){return 'M502 225H620l'+s.dx.toFixed(1)+' 20H'+(502+s.dx).toFixed(1)+'Z';}
function sceneCloudLayer(s){
 const count=s.cloudAmount<8?0:s.cloudAmount<28?2:s.cloudAmount<55?4:s.cloudAmount<80?6:9;
 const slots=[[352,82,63,0,210,0],[548,121,40,2,330,92],[470,68,82,1,280,50],[244,132,55,2,370,167],[603,88,91,0,245,220],[388,122,75,1,340,10],[155,79,115,1,400,199],[525,148,67,2,310,147],[308,96,102,0,290,270]];
 const size=.8+s.cloudAmount/160,random=cloudRandom(sceneCloudSeed(s));
 const ceiling=s.cloudAmount>=85?'<g class="cloud-ceiling"><path fill="#9caeb7" d="M0 -300H720V141h-36v2h-21v-1h-28v-3h-32v2h-44v3h-37v-2h-39v-3h-31v3h-37v1h-40v-2h-28v-3h-30v2h-48v3h-30v-1h-36v-3h-41v2h-32v2H0Z"/><path d="M0 123h80v3h64v-2h71v4h76v-3h85v2h67v-3h80v3h73v-2h64v20H0Z" fill="#b2bec0"/></g>':'';
 return ceiling+slots.slice(0,count).map(([x,y,w,variant,duration,seed],index)=>{x=Math.round(x+(random()-.5)*24);y=Math.round(y+(random()-.5)*7);duration=Math.round(duration*(.85+random()*.3)/Math.max(1,Math.min(3,(weatherView()?.windSpeed||0)/15)));variant=cloudStyle()==='mixed'?index:variant;const delay='-'+((s.seconds+seed)%duration).toFixed(2)+'s',width=Math.round(w*size);return '<g class="cloud-position" transform="translate('+x+' '+y+')"><g class="sky-cloud scene-wind" style="--period:'+duration+'s;--cloud-from:'+(-140-x)+'px;--cloud-to:'+(720-x)+'px;animation-delay:'+delay+'"><use href="#scene-cloud-'+variant+'" width="'+width+'" height="'+Math.round(width*.5)+'"/></g></g>';}).join('');
}
function sceneCloudGlyphs(s=sceneState()){const style=cloudStyle();return Array.from({length:9},(_,i)=>cloudDrawing(style==='mixed'?sceneCloudFamily(s,i):style,i%2));}
function sceneHTML(now=new Date()){
  const s=sceneState(now),viewport=sceneViewport(),label={dawn:'清晨',day:'白天',dusk:'傍晚',night:'夜晚'}[s.phase];
  const r=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
  const delay=(duration,seed=0)=>'-'+((s.seconds+seed)%duration).toFixed(2)+'s';
  const tree=(x,y,w,h,duration,seed,far=false)=>'<g class="tree-position'+(far?' distant-tree':'')+'" transform="translate('+x+' '+y+')"><g class="tree-sway scene-wind" style="--period:'+duration+'s;animation-delay:'+delay(duration,seed)+'"><use href="#scene-oak" width="'+w+'" height="'+h+'"/></g></g>';
  let flora='';
  // One grass symbol and two flower symbols are reused across the meadow.
  const patches=[[180,244,0],[188,248,0],[193,237,0],[200,242,1],[211,249,2],[217,245,0],[225,250,0],[330,232,0],[467,235,0],[477,240,1],[486,232,0],[601,247,0],[609,250,0],[620,240,2],[628,247,1]];
  patches.forEach(([x,y,kind],i)=>{const period=4.8+(i%5)*.7;flora+='<g transform="translate('+x+' '+y+')"><g class="grass-sway scene-wind" style="--patch-scale:'+(y<240?.7:y<245?.85:1)+';--period:'+period+'s;animation-delay:'+delay(period,i*1.37)+'"><use href="#'+(kind===0?'scene-grass':kind===1?'scene-flower':'scene-flower-pink')+'" x="-5" y="-14" width="10" height="14"/></g></g>';});
  let stars='';for(const [i,[x,y]]of [[252,75],[309,111],[371,66],[419,122],[468,74],[527,105],[597,82],[626,116]].entries())stars+='<g class="star-twinkle scene-wind" style="--period:'+(5+i%3)+'s;animation-delay:'+delay(5+i%3,i)+'">'+r(x,y,1,3,'#e9e1c3')+r(x-1,y+1,3,1,'#e9e1c3')+'</g>';
  const smoke=sceneSmokeHTML(now);
  return '<svg class="scene living-scene banner-scene" data-phase="'+s.phase+'" data-mailbox="'+(mailboxPending()?'busy':'empty')+'" data-debug="'+sceneDebug.enabled+'" data-cloud-style="'+cloudStyle()+'" data-cloud-seed="'+sceneCloudSeed(s)+'" data-weather="'+sceneWeatherKind(weatherView())+'" viewBox="112 '+viewport.top+' 528 '+viewport.height+'" preserveAspectRatio="xMidYMax meet" role="img" aria-label="'+label+'的像素草坪、小屋与邮箱，'+(sceneMotionAllowed()?'树木花草随风轻摆':'静态场景')+'" shape-rendering="crispEdges">'+
    '<defs><symbol id="scene-oak" viewBox="216 180 840 930"><image filter="url(#foreground-alpha)" href="'+sceneAssetURL('tree')+'" width="1254" height="1254"/></symbol>'+sceneCloudGlyphs(s).map((p,i)=>'<symbol id="scene-cloud-'+i+'" viewBox="0 0 64 32">'+p+'</symbol>').join('')+''+
    '<symbol id="scene-grass" viewBox="0 0 10 14"><path d="M4 14V4h1v10M2 14V8h1v6M7 14V6h1v8" fill="#739365"/><path d="M3 6V3h1v3M6 8V5h1v3M1 10V7h1v3" fill="#b8c99b"/></symbol>'+
    '<symbol id="scene-flower" viewBox="0 0 10 14"><path d="M4 14V4h1v10M5 10h3v1H5" fill="#779969"/>'+r(2,2,6,2,'#fff7dd')+r(4,0,2,6,'#fff7dd')+r(4,2,2,2,'#d7b976')+'</symbol>'+
    '<symbol id="scene-flower-pink" viewBox="0 0 10 14"><path d="M4 14V4h1v10M2 10h2v1H2" fill="#779969"/>'+r(2,3,6,2,'#dcb4a1')+r(4,1,2,6,'#dcb4a1')+r(4,3,2,2,'#efd5a6')+'</symbol>'+
    '<filter id="foreground-alpha"><feComponentTransfer><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer></filter><linearGradient id="scene-sky" gradientUnits="userSpaceOnUse" x1="0" y1="'+viewport.top+'" x2="0" y2="198"><stop class="sky-top" stop-color="'+s.top+'"/><stop class="sky-bottom" offset="1" stop-color="'+s.bottom+'"/></linearGradient><linearGradient id="sky-fade" gradientUnits="userSpaceOnUse" x1="0" y1="'+viewport.top+'" x2="0" y2="198"><stop offset=".62" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="sky-mask">'+r(0,-300,640,498,'url(#sky-fade)')+'</mask><clipPath id="sky-clip">'+r(0,-300,640,488,'white')+'</clipPath><linearGradient id="weather-mist" x2="0" y2="1"><stop stop-color="#d9e0dc" stop-opacity="0"/><stop offset=".5" stop-color="#d9e0dc" stop-opacity=".5"/><stop offset="1" stop-color="#d9e0dc" stop-opacity="0"/></linearGradient><linearGradient id="weather-veil" x2="1" y2="0"><stop stop-color="#677b88" stop-opacity="0"/><stop offset=".5" stop-color="#677b88" stop-opacity=".2"/><stop offset="1" stop-color="#677b88" stop-opacity="0"/></linearGradient></defs>'+
    r(0,-300,720,556,'url(#scene-sky)')+
    '<g><g clip-path="url(#sky-clip)"><g class="sky-stars" style="opacity:'+s.stars+'">'+stars+'</g><g class="celestial sun-position" transform="translate('+(s.x-9)+' '+(s.y-9)+')" opacity="'+(s.sunVisible?1-s.cloudAmount*.0085:0)+'">'+sceneCelestialHTML(true)+'</g><g class="celestial moon-position" data-lunar="'+s.moon.phase.toFixed(4)+'" transform="translate('+(s.moonPoint.x-9)+' '+(s.moonPoint.y-9)+')" opacity="'+(s.moonVisible?(s.daylight?.5:1)*(1-s.cloudAmount*.008):0)+'">'+sceneCelestialHTML(false,s.moon.phase)+'</g>'+
    '<g class="scene-clouds" data-cover="'+s.cloudAmount+':'+sceneCloudSeed(s)+'" opacity="'+s.cloudLight+'">'+sceneCloudLayer(s)+'</g></g></g>'+
    '<g class="scene-countryside" transform="translate(-32 0)"><g class="scene-trees distant-trees">'+tree(94,168,30,45,12.3,2,true)+tree(272,177,25,38,11.6,7,true)+'</g>'+
    '<g filter="url(#foreground-alpha)"><image class="landscape-plate" href="'+sceneAssetURL('base')+'" x="'+scenePlate.x+'" y="'+scenePlate.y+'" width="'+scenePlate.width+'" height="'+scenePlate.height+'" preserveAspectRatio="none"/></g>'+
    '<path class="facade-shade" d="M501 185l33-39v81h-33Z" fill="#59523e" opacity="'+(s.sunVisible?(.02+.055*Math.max(0,Math.sin(s.sun.hourAngle*Math.PI/180))):0)+'"/><path class="house-shadow" d="'+sceneShadowPath(s)+'" fill="#555e49" opacity="'+s.shadowOpacity+'"/>'+
    '<g class="scene-trees foreground-trees" data-ground-y="228">'+tree(422,157,64,72,10.7,4)+tree(585,125,94,104,9.4,1)+'</g>'+
    sceneMailboxHTML()+'<g class="meadow-flora">'+flora+'</g><g class="scene-weather" data-key="'+sceneWeatherKind(weatherView())+'">'+weatherSceneHTML(s)+'</g><g class="chimney-smoke" data-meal="'+sceneMealTime(now)+'">'+smoke+'</g><g class="night-window-light window-breathe scene-wind" style="--period:8s;animation-delay:'+delay(8)+'">'+sceneWindowLightHTML()+'</g><g class="mailbox-delivery" transform="translate(482 211)"><g class="mail-letter"><path d="M-5 -4H5v7H-5Z" fill="#fff2ce" stroke="#92704f" stroke-width=".7"/><path d="M-5 -4l5 4 5-4" fill="none" stroke="#bc8d5b" stroke-width=".7"/></g><g class="mailbox-spark"><path d="M-11 -10h1v4h-1ZM10 -7h4v1h-4ZM0 -16h1v4H0Z" fill="#e3b95e"/></g></g></svg>';
}
function bannerHTML(today=ymd()){
 return '<header class="hero landscape-banner">'+sceneHTML()+'<div class="banner-copy"><div class="eyebrow">LITTLE DAYS</div><h1>日常小事</h1><div class="banner-date">'+short(today)+'<span>星期'+'日一二三四五六'[new Date().getDay()]+'</span></div><div class="banner-weather">'+esc(scenePlace().name)+' · '+weatherCaption()+'</div></div></header>';
}
function mailboxPending(){const today=typeof ymd==='function'?ymd():new Date().toLocaleDateString('en-CA');const own=(db?.tasks||[]).some(t=>!quotaFull(t)&&(t.mode==='quota'?t.start<=today&&t.due>=today:t.due<=today));const foreign=db?.settings?.showReminders&&typeof externalReminders!=='undefined'&&externalReminders.some(r=>!r.due||r.due<=today);return !!(own||foreign);}
function sceneMealTime(now=new Date()){const d=typeof sceneNow==='function'?sceneNow(now):now,h=d.getHours();return h>=11&&h<14||h>=17&&h<20;}
function sceneSmokeHTML(now=new Date()){
 if(sceneMealTime(now)){
  // A periodic 32px S ribbon advects through a fixed fade, so each loop joins seamlessly.
  let edge='',core='';for(let y=-32;y<96;y++){const x=578+Math.round(Math.sin(y*Math.PI/16)*3),yy=132-y;edge+='M'+(x-1)+' '+yy+'h8v1h-8Z';core+='M'+x+' '+yy+'h6v1h-6Z';}
  return '<defs><linearGradient id="meal-smoke-fade" gradientUnits="userSpaceOnUse" x1="0" y1="132" x2="0" y2="78"><stop stop-color="white" stop-opacity="0"/><stop offset=".12" stop-color="white" stop-opacity=".75"/><stop offset=".55" stop-color="white" stop-opacity=".65"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="meal-smoke-mask" maskUnits="userSpaceOnUse" x="570" y="78" width="24" height="54"><path d="M570 78h24v54h-24Z" fill="url(#meal-smoke-fade)"/></mask></defs><g class="meal-smoke" mask="url(#meal-smoke-mask)"><g class="meal-smoke-stream scene-wind"><path d="'+edge+'" fill="#fbf9ed" opacity=".22"/><path d="'+core+'" fill="#fbf9ed" opacity=".78"/></g></g>';
 }
 let out='';for(let i=0;i<3;i++)out+='<g class="chimney-puff scene-wind" style="animation-delay:-'+(i*1.7)+'s"><path d="M578 130h7v3h-7ZM580 128h4v2h-4Z" fill="#fbf9ed"/></g>';return out;
}
function sceneMailboxHTML(){return '<g class="mailbox-art" transform="translate(477 207)"><defs><clipPath id="mailbox-old-pixels"><path d="M0 3h1V1h4V0h6v-5h7v4h-3v3h3v1h1v10h-7v15H7V12H0Z"/></clipPath></defs><g clip-path="url(#mailbox-old-pixels)"><image href="'+sceneAssetURL('base')+'" x="'+(scenePlate.x+28-477)+'" y="-207" width="'+scenePlate.width+'" height="'+scenePlate.height+'" preserveAspectRatio="none"/></g><g class="mailbox-body"><path d="M7 11h4v14H7Z" fill="#73543e"/><path d="M8 12h2v12H8Z" fill="#ae8254"/><path d="M0 4h1V2h2V1h10v1h3v2h1v8H0Z" fill="#9f7d55"/><path d="M1 4h1V3h2V2h8v1h3v2h1v6H1Z" fill="#e4c590"/><path class="mailbox-slot" d="M1 4h1V3h1V2h2v1h2v2h1v6H1Z" fill="#4d443b"/><path d="M8 4h7v1H8ZM9 10h6v1H9Z" fill="#c8a16c"/><g class="mailbox-door"><path d="M0 4h1V2h2V1h3v1h2v2h1v8H0Z" fill="#b8976c"/><path d="M1 4h1V3h1V2h2v1h2v2h1v6H1Z" fill="#f0d7a7"/><path d="M2 5h4v1H2Z" fill="#73543e"/><path d="M1 10h6v1H1Z" fill="#d0ad79"/></g><g class="mailbox-flag"><path d="M11 6V-5h5v3h-3v8Z" fill="#9b5142"/><path d="M12 4v-8h3v1h-2v7Z" fill="#d58a6e"/><path d="M11 6h2v1h-2Z" fill="#73543e"/></g></g><g class="mailbox-quest" aria-hidden="true"><path d="M6 -20h6v2h1v8h-1v2H6v-2H5v-8h1ZM7 -6h4v4H7Z" fill="#795736"/><path d="M7 -19h4v10H7ZM8 -5h2v2H8Z" fill="#f6d882"/></g></g>';}
const mailboxTiming={ingress:80,close:260,impact:360};
let mailboxSequence=0;
function beginMailboxReceipt(svg){++mailboxSequence;svg.classList.remove('mail-closing','mail-delivered');svg.classList.add('mail-receiving');return {svg,sequence:mailboxSequence};}
async function mailboxSaved(receipt=null){
 if(receipt&&receipt.sequence!==mailboxSequence)return;
 const scenes=receipt?[receipt.svg]:[...document.querySelectorAll('.banner-scene')],sequence=receipt?receipt.sequence:++mailboxSequence;
 const clear=()=>scenes.forEach(svg=>svg.classList.remove('mail-receiving','mail-closing','mail-delivered'));
 if(!sceneMotionAllowed()){clear();return;}
 const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 // This begins only after the travelling envelope has entered the aperture and disappeared.
 await pause(mailboxTiming.ingress);if(sequence!==mailboxSequence)return;
 scenes.forEach(svg=>{svg.classList.remove('mail-receiving');svg.classList.add('mail-closing');});
 const closing=scenes.flatMap(svg=>{const door=svg.querySelector?.('.mailbox-door');door?.getBoundingClientRect?.();return door?.getAnimations?.().map(a=>a.finished.catch(()=>{}))||[];});
 if(closing.length)await Promise.all(closing);else await pause(mailboxTiming.close);if(sequence!==mailboxSequence)return;
 scenes.forEach(svg=>svg.classList.add('mail-delivered'));
 await pause(mailboxTiming.impact);if(sequence===mailboxSequence)clear();
}
let sceneClock=null,sceneClockPeriod=0;
function refreshPixelScene(){
 if(typeof document.querySelectorAll!=='function')return;const s=sceneState();
 document.querySelectorAll('.living-scene').forEach(svg=>{
  svg.dataset.phase=s.phase;svg.dataset.mailbox=mailboxPending()?'busy':'empty';const smoke=svg.querySelector('.chimney-smoke');if(smoke&&smoke.dataset.meal!==String(sceneMealTime())){smoke.innerHTML=sceneSmokeHTML();smoke.dataset.meal=String(sceneMealTime());}const viewport=sceneViewport(),kind=sceneWeatherKind(weatherView());svg.dataset.weather=kind;svg.setAttribute('viewBox','112 '+viewport.top+' 528 '+viewport.height);const sky=svg.querySelector('#scene-sky'),fade=svg.querySelector('#sky-fade');sky?.setAttribute('y1',viewport.top);fade?.setAttribute('y1',viewport.top);const weather=svg.querySelector('.scene-weather');if(weather&&weather.dataset.key!==kind){weather.innerHTML=weatherSceneHTML(s);weather.dataset.key=kind;}
  const set=(selector,attrs)=>{const n=svg.querySelector(selector);if(n)for(const [key,value]of Object.entries(attrs))n.setAttribute(key,String(value));};
  set('.sun-position',{transform:'translate('+(s.x-9)+' '+(s.y-9)+')',opacity:s.sunVisible?1-s.cloudAmount*.0085:0});
  const clouds=svg.querySelector('.scene-clouds'),style=cloudStyle();if(svg.dataset.cloudStyle!==style||svg.dataset.cloudSeed!==String(sceneCloudSeed(s))){sceneCloudGlyphs(s).forEach((glyph,i)=>{const n=svg.querySelector('#scene-cloud-'+i);if(n)n.innerHTML=glyph;});svg.dataset.cloudStyle=style;svg.dataset.cloudSeed=String(sceneCloudSeed(s));}if(clouds&&clouds.dataset.cover!==s.cloudAmount+':'+sceneCloudSeed(s)){clouds.innerHTML=sceneCloudLayer(s);clouds.dataset.cover=s.cloudAmount+':'+sceneCloudSeed(s);}
  const moon=svg.querySelector('.moon-position');if(moon&&moon.dataset.lunar!==s.moon.phase.toFixed(4)){moon.innerHTML=sceneCelestialHTML(false,s.moon.phase);moon.dataset.lunar=s.moon.phase.toFixed(4);}
  set('.moon-position',{transform:'translate('+(s.moonPoint.x-9)+' '+(s.moonPoint.y-9)+')',opacity:s.moonVisible?(s.daylight?.5:1)*(1-s.cloudAmount*.008):0});
  set('.scene-clouds',{opacity:s.cloudLight});set('.facade-shade',{opacity:s.sunVisible?(.02+.055*Math.max(0,Math.sin(s.sun.hourAngle*Math.PI/180))):0});set('.sky-top',{'stop-color':s.top});set('.sky-bottom',{'stop-color':s.bottom});set('.sky-stars',{style:'opacity:'+s.stars});set('.house-shadow',{d:sceneShadowPath(s),opacity:s.shadowOpacity});
  svg.setAttribute('aria-label',scenePlace().name+'天文日夜，'+s.moon.phaseName+'，'+(sceneMotionAllowed()?'树木花草随风轻摆':'静态场景'));
 });
}
function startSceneClock(){
 const visible=typeof page==='undefined'||page==='today'||sceneDebug.enabled;
 const period=sceneDebug.enabled&&sceneDebug.speed>1?1000:60000;
 if(!visible||!sceneMotionAllowed()||document.hidden||sceneClockPeriod!==period){if(sceneClock!==null&&typeof window.clearInterval==='function')window.clearInterval(sceneClock);sceneClock=null;sceneClockPeriod=period;}
 if(!visible||!sceneMotionAllowed()||document.hidden||sceneClock!==null||typeof window.setInterval!=='function')return;
 sceneClock=window.setInterval(()=>{refreshPixelScene();updateWeatherCaption();ensureSceneWeather();document.querySelectorAll('.scene-debug-bar>button:first-child').forEach(n=>{n.textContent=sceneDebugLabel();});},period);
}
function applyMotionPreference(){
  if(document.body?.dataset){document.body.dataset.motion=sceneMotionAllowed()?'on':'off';document.body.dataset.sceneHidden=String(!!document.hidden);}
  startSceneClock();
}
document.addEventListener('visibilitychange',()=>{applyMotionPreference();if(!document.hidden){refreshPixelScene();ensureSceneWeather();}});
if(typeof matchMedia==='function')matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',()=>{applyMotionPreference();refreshPixelScene();});
/* SCENE_MODULE_END */

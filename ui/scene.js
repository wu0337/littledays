/* SCENE_MODULE_START */
// Independent bitmap plate, instanced tree, flower/grass symbols and sky sprites.
// The clock is decorative local time; no weather or location service is used.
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
  const hour=now.getHours()+now.getMinutes()/60+now.getSeconds()/3600,daylight=hour>=6&&hour<18;
  const phase=!daylight?'night':hour<8?'dawn':hour>=17?'dusk':'day',progress=daylight?(hour-6)/12:((hour-18+24)%24)/12;
  return {phase,daylight,x:Math.round(365+210*progress),y:Math.round(42-19*Math.sin(Math.PI*progress)),seconds:now.getTime()/1000};
}
// Pixel rows describe a soft cloud silhouette on a small, consistent source grid.
function sceneCloudSprite(){
  let paths='';const ellipses=[[12,17,11,6],[22,12,10,10],[35,13,12,11],[47,18,13,6]];
  for(let y=0;y<26;y++){
    let row=[];for(let x=0;x<64;x++){
      const inside=ellipses.some(([cx,cy,rx,ry])=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1);
      row.push(inside?(y>19?'#d9e7e8':y<8?'#fffdf1':'#fff8e8'):'');
    }
    for(let x=0;x<64;){let end=x+1;while(end<64&&row[end]===row[x])end++;if(row[x])paths+='<path d="M'+x+' '+y+'h'+(end-x)+'v1H'+x+'Z" fill="'+row[x]+'"/>';x=end;}
  }
  return paths;
}
const sceneCloudPixels=sceneCloudSprite();
function sceneCelestialHTML(daylight){
  const r=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
  return (daylight?'<path d="M5 0h8v2h3v3h2v8h-2v3h-3v2H5v-2H2v-3H0V5h2V2h3Z" fill="#e5bb65"/>'+r(4,4,10,10,'#f6dda0')+r(5,4,6,1,'#fff0bf'):'<path d="M5 0h8v2H8v3H6v7h3v3h6v2H5v-2H2v-3H0V5h2V2h3Z" fill="#eddfb1"/>');
}
function sceneHTML(now=new Date()){
  const s=sceneState(now),label={dawn:'清晨',day:'白天',dusk:'傍晚',night:'夜晚'}[s.phase];
  const r=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
  const delay=(duration,seed=0)=>'-'+((s.seconds+seed)%duration).toFixed(2)+'s';
  const tree=(x,y,w,h,duration,seed,far=false)=>'<g class="tree-position'+(far?' distant-tree':'')+'" transform="translate('+x+' '+y+')"><g class="tree-sway scene-wind" style="--period:'+duration+'s;animation-delay:'+delay(duration,seed)+'"><use href="#scene-oak" width="'+w+'" height="'+h+'"/></g></g>';
  let flora='';
  // One grass symbol and two flower symbols are reused across the meadow.
  const patches=[[187,232,0],[217,242,2],[249,226,1],[278,246,0],[306,236,2],[338,251,1],[365,230,0],[395,243,2],[425,234,1],[456,249,0],[486,229,2],[516,245,1],[546,234,0],[576,249,2],[608,238,1],[634,249,0]];
  patches.forEach(([x,y,kind],i)=>{const period=4.8+(i%5)*.7;flora+='<g transform="translate('+x+' '+y+')"><g class="grass-sway scene-wind" style="--period:'+period+'s;animation-delay:'+delay(period,i*1.37)+'"><use href="#'+(kind===0?'scene-grass':kind===1?'scene-flower':'scene-flower-pink')+'" x="-5" y="-14" width="10" height="14"/></g></g>';});
  let stars='';for(const [i,[x,y]]of [[245,18],[309,61],[371,10],[419,72],[468,14],[527,65],[597,22],[626,86]].entries())stars+='<g class="star-twinkle scene-wind" style="--period:'+(5+i%3)+'s;animation-delay:'+delay(5+i%3,i)+'">'+r(x,y,1,3,'#e9e1c3')+r(x-1,y+1,3,1,'#e9e1c3')+'</g>';
  let smoke='';for(let i=0;i<3;i++)smoke+='<g class="chimney-puff scene-wind" style="animation-delay:'+delay(6,i*2)+'">'+r(603,130,3,2,'#f2eee2')+r(604,128,2,2,'#f2eee2')+'</g>';
  const lightWindow=(x,y,w,h)=>r(x,y,w,h,'#ebcf94')+r(x+Math.floor(w/2),y,1,h,'#8c7958')+r(x,y+Math.floor(h/2),w,1,'#8c7958');
  return '<svg class="scene living-scene banner-scene" data-phase="'+s.phase+'" viewBox="0 0 640 256" preserveAspectRatio="xMaxYMax slice" role="img" aria-label="'+label+'的像素草坪、小屋与邮箱，'+(sceneMotionAllowed()?'树木花草随风轻摆':'静态场景')+'" shape-rendering="crispEdges">'+
    '<defs><symbol id="scene-oak" viewBox="216 180 840 930"><image href="'+sceneAssetURL('tree')+'" width="1254" height="1254"/></symbol><symbol id="scene-cloud" viewBox="0 0 64 26">'+sceneCloudPixels+'</symbol>'+
    '<symbol id="scene-grass" viewBox="0 0 10 14"><path d="M4 14V4h1v10M2 14V8h1v6M7 14V6h1v8" fill="#739365"/><path d="M3 6V3h1v3M6 8V5h1v3M1 10V7h1v3" fill="#b8c99b"/></symbol>'+
    '<symbol id="scene-flower" viewBox="0 0 10 14"><path d="M4 14V4h1v10M5 10h3v1H5" fill="#779969"/>'+r(2,2,6,2,'#fff7dd')+r(4,0,2,6,'#fff7dd')+r(4,2,2,2,'#d7b976')+'</symbol>'+
    '<symbol id="scene-flower-pink" viewBox="0 0 10 14"><path d="M4 14V4h1v10M2 10h2v1H2" fill="#779969"/>'+r(2,3,6,2,'#dcb4a1')+r(4,1,2,6,'#dcb4a1')+r(4,3,2,2,'#efd5a6')+'</symbol>'+
    '<mask id="scene-tree-depth" maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="256">'+r(0,0,640,256,'white')+'<path d="M519 185l47-43h27v-12h18v16l25 37v45H519Z" fill="black"/>'+r(500,202,20,32,'black')+'</mask></defs>'+
    '<image class="landscape-plate" href="'+sceneAssetURL('base')+'" width="640" height="256" preserveAspectRatio="none"/>'+r(0,0,640,256,'var(--scene-tint)')+
    '<g class="sky-stars">'+stars+'</g><g class="celestial" transform="translate('+s.x+' '+s.y+')">'+sceneCelestialHTML(s.daylight)+'</g>'+
    '<g class="cloud-position" transform="translate(344 14)"><g class="sky-cloud cloud-near scene-wind" style="--period:120s;animation-delay:'+delay(120)+'"><use href="#scene-cloud" width="78" height="31"/></g></g>'+
    '<g class="cloud-position" transform="translate(515 64)"><g class="sky-cloud cloud-far scene-wind" style="--period:165s;animation-delay:'+delay(165,32)+'"><use href="#scene-cloud" width="52" height="21"/></g></g>'+
    '<g class="scene-trees" mask="url(#scene-tree-depth)">'+tree(561,86,96,128,9.4,1)+tree(442,140,57,78,10.7,4)+tree(94,168,30,45,12.3,2,true)+tree(272,177,25,38,11.6,7,true)+'</g>'+
    '<g class="meadow-flora">'+flora+'</g><g class="chimney-smoke">'+smoke+'</g><g class="night-window-light window-breathe scene-wind" style="--period:8s;animation-delay:'+delay(8)+'">'+lightWindow(537,196,14,14)+lightWindow(603,196,13,14)+lightWindow(555,168,6,8)+'</g></svg>';
}
function bannerHTML(today=ymd()){
  return '<header class="hero landscape-banner">'+sceneHTML()+'<div class="banner-copy"><div class="eyebrow">LITTLE DAYS</div><h1>日常小事</h1><div class="banner-date">'+short(today)+'<span>星期'+'日一二三四五六'[new Date().getDay()]+'</span></div></div></header>';
}
let sceneClock=null;
function refreshPixelScene(){
  if(typeof document.querySelectorAll!=='function')return;
  const s=sceneState(),light=s.daylight?'sun':'moon',label={dawn:'清晨',day:'白天',dusk:'傍晚',night:'夜晚'}[s.phase];
  document.querySelectorAll('.living-scene').forEach(svg=>{
    svg.dataset.phase=s.phase;
    const celestial=svg.querySelector('.celestial');
    if(celestial){if(celestial.dataset.light!==light){celestial.innerHTML=sceneCelestialHTML(s.daylight);celestial.dataset.light=light;}celestial.setAttribute('transform','translate('+s.x+' '+s.y+')');}
    svg.setAttribute('aria-label',label+'的像素草坪、小屋与邮箱，'+(sceneMotionAllowed()?'树木花草随风轻摆':'静态场景'));
  });
}
function startSceneClock(){
  if(!sceneMotionAllowed()||document.hidden){if(sceneClock!==null&&typeof window.clearInterval==='function')window.clearInterval(sceneClock);sceneClock=null;return;}
  if(sceneClock!==null||typeof window.setInterval!=='function')return;sceneClock=window.setInterval(refreshPixelScene,60000);
}
function applyMotionPreference(){
  if(document.body?.dataset){document.body.dataset.motion=sceneMotionAllowed()?'on':'off';document.body.dataset.sceneHidden=String(!!document.hidden);}
  startSceneClock();
}
document.addEventListener('visibilitychange',()=>{applyMotionPreference();if(!document.hidden)refreshPixelScene();});
if(typeof matchMedia==='function')matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',()=>{applyMotionPreference();refreshPixelScene();});
/* SCENE_MODULE_END */

/* SCENE_MODULE_START */
// A wide original pixel landscape inspired by the supplied cottage composition.
// Left lawn is deliberately open for future characters; decorative local time, no live weather.
function sceneState(now=new Date()){
  const hour=now.getHours()+now.getMinutes()/60+now.getSeconds()/3600,daylight=hour>=6&&hour<18;
  const phase=!daylight?'night':hour<8?'dawn':hour>=16?'dusk':'day',progress=daylight?(hour-6)/12:((hour-18+24)%24)/12;
  return {phase,daylight,x:Math.round(28+560*progress),y:Math.round(88-70*Math.sin(Math.PI*progress)),seconds:now.getTime()/1000};
}
function sceneHTML(now=new Date()){
  const s=sceneState(now),label={dawn:'清晨',day:'白天',dusk:'傍晚',night:'夜晚'}[s.phase];
  const r=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
  const p=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
  function tree(x,y,size=1){return '<g transform="translate('+x+' '+y+') scale('+size+')">'+r(21,37,5,48,'var(--timber)')+r(19,52,2,13,'var(--wall-shadow)')+p('M15 0h17v5h11v9h8v24h-6v11H34v6H14v-6H4V39H0V18h7V8h8Z','var(--tree-dark)')+p('M15 2h15v6h10v10h7v10H34v8H18v-5H5V18h5v-8h5Z','var(--tree-light)')+r(13,11,8,2,'var(--grass-light)')+r(32,22,9,2,'var(--grass-light)')+r(8,34,5,2,'var(--tree-light)')+'</g>';}
  let stars='';for(const [x,y]of [[21,31],[94,18],[156,55],[220,28],[292,68],[365,22],[444,51],[513,15],[611,34]])stars+=r(x,y,1,3,'#e2dab6')+r(x-1,y+1,3,1,'#e2dab6');
  let siding='';for(let y=160;y<218;y+=6)siding+=r(427,y,94,1,'var(--wall-shadow)')+r(524,y,95,1,'var(--wall-shadow)');
  let tiles='';for(let i=1;i<8;i++){let t=i/8,lx=Math.round(470+56*t),ly=Math.round(94+59*t),rx=Math.round(563+70*t),ry=Math.round(99+54*t);tiles+='<path d="M'+lx+' '+ly+'L'+rx+' '+ry+'" stroke="var(--tile-light)" stroke-width="2"/>';for(let j=1;j<5;j++){let k=j/5+(i%2?.08:0);if(k>=1)continue;let x=Math.round(lx+(rx-lx)*k),y=Math.round(ly+(ry-ly)*k);tiles+='<path d="M'+x+' '+y+'l-8-7" stroke="var(--roof-shadow)" stroke-width="1"/>';}}
  function windowAt(x,y,w=24,h=26){return r(x-2,y-2,w+4,h+5,'var(--timber)')+r(x,y,w,h,'var(--window)')+p('M'+(x+3)+' '+(y+h-3)+'h4l'+(w-7)+'-'+(h-7)+'v-4h-4Z','var(--window-shine)')+r(x+Math.floor(w/2),y,2,h,'var(--window-bar)')+r(x,y+Math.floor(h/2),w,2,'var(--window-bar)')+r(x-3,y+h+1,w+6,3,'var(--tile-light)');}
  let plants='';for(const [x,y]of [[20,232],[57,248],[113,228],[152,239],[210,246],[267,231],[305,250],[358,238],[407,246],[484,237],[609,243]])plants+=r(x,y-3,1,5,'var(--tree-light)')+r(x-2,y-1,5,1,'var(--grass-light)');
  for(const [x,y,c]of [[67,241,'#e1b9a4'],[183,230,'#eee1bb'],[283,244,'#e1b9a4'],[347,234,'#eee1bb'],[475,243,'#e1b9a4'],[617,232,'#eee1bb']])plants+=r(x,y,1,6,'var(--tree-light)')+r(x-3,y-2,7,2,c)+r(x-1,y-4,3,6,c)+r(x,y-1,1,1,'#c3a25f');
  const cloud=(cls,period,y,scale)=>'<g class="scene-cloud '+cls+'" style="animation-delay:-'+(s.seconds%period).toFixed(2)+'s"><g transform="translate(0 '+y+') scale('+scale+')">'+p('M0 23h12v-5h12v-8h12V4h17V0h16v6h14v10h11v7h14v6h14v5H0Z','var(--cloud)')+p('M10 29h20v-6h13v-5h13v7h18v-5h11v7h20v5H10Z','var(--cloud-shadow)')+r(43,6,22,2,'var(--cloud-light)')+'</g></g>';
  return '<svg class="scene living-scene banner-scene" data-phase="'+s.phase+'" viewBox="0 0 640 256" preserveAspectRatio="xMaxYMax slice" role="img" aria-label="'+label+'的像素草坪与小屋，云缓慢移动" shape-rendering="crispEdges">'+
    r(0,0,640,256,'var(--sky)')+r(0,112,640,62,'var(--haze)')+'<g class="scene-stars">'+stars+'</g><g class="celestial" transform="translate('+s.x+' '+s.y+')">'+(s.daylight?p('M7 0h10v3h4v4h3v10h-3v4h-4v3H7v-3H3v-4H0V7h3V3h4Z','#dfb566')+r(5,5,14,14,'#f1d69a')+r(7,5,8,2,'#fae6b7'):p('M7 0h11v3h-7v4H8v9h4v5h8v3H7v-3H3v-4H0V7h3V3h4Z','#eadcb1'))+'</g>'+cloud('cloud-far',150,32,.75)+cloud('cloud-near',112,16,1.1)+
    p('M0 174v-9h26v-8h40v7h26v-12h31v-8h39v11h33v-13h32v-8h41v12h36v-10h32v-12h41v12h31v-10h38v-8h45v14h42v-8h29v-10h46v17h31v12h35v46H0Z','var(--hill-far)')+
    tree(-12,108,1.1)+tree(106,131,.72)+tree(335,104,.95)+tree(598,85,1.25)+
    r(0,194,640,62,'var(--grass)')+p('M0 211h47v-3h63v4h72v-5h61v5h67v-4h88v4h61v-3h87v4h94v43H0Z','var(--lawn-light)')+p('M0 245h48v-3h78v4h84v-2h60v5h79v-3h74v4h91v-5h126v11H0Z','var(--grass-light)')+
    r(416,216,210,7,'var(--ground-shadow)')+p('M427 151l45-45 50 45v68h-95Z','var(--gable-wall)')+r(522,151,97,68,'var(--wall)')+siding+
    p('M410 150l60-56 58 59-8 5-50-47-52 47Z','var(--timber)')+p('M470 94l93 5 70 54H526Z','var(--roof)')+tiles+r(526,153,108,4,'var(--tile-light)')+r(526,157,105,3,'var(--roof-shadow)')+
    r(579,68,17,54,'var(--chimney)')+r(591,68,6,54,'var(--roof-shadow)')+r(578,79,20,4,'var(--tile-light)')+r(580,94,11,1,'var(--timber)')+r(585,107,11,1,'var(--timber)')+p('M575 68v-6l12-13 15 13v6Z','var(--roof)')+r(576,67,26,4,'var(--tile-light)')+
    r(427,155,3,63,'var(--timber)')+r(519,155,4,65,'var(--timber)')+r(616,160,3,60,'var(--timber)')+windowAt(447,166,43,36)+windowAt(528,170,20,26)+windowAt(588,170,20,26)+
    p('M440 164l9-10h37l10 10v4h-56Z','var(--roof)')+r(441,166,55,3,'var(--tile-light)')+r(444,169,3,5,'var(--timber)')+r(489,169,3,5,'var(--timber)')+
    r(554,169,29,51,'var(--timber)')+r(557,172,23,46,'var(--door)')+r(559,175,8,35,'var(--door-light)')+r(570,175,8,35,'var(--door-light)')+r(568,173,1,43,'var(--roof-shadow)')+r(574,198,2,3,'var(--timber)')+r(552,219,34,4,'var(--path)')+r(548,223,42,4,'var(--path-shadow)')+
    p('M557 228h26v5h-12v5h-32v5h-54v5h-41v8h-31v-8h19v-7h39v-6h52v-4h34Z','var(--path)')+r(510,240,16,1,'var(--path-shadow)')+r(458,249,14,1,'var(--path-shadow)')+
    r(391,193,4,34,'var(--timber)')+p('M380 193v-12l4-6h15l5 6v12Z','var(--mailbox)')+r(381,180,10,11,'var(--tile-light)')+r(384,182,3,5,'var(--timber)')+r(400,166,2,16,'#be896c')+r(402,166,7,5,'#c89475')+
    p('M413 215v-7h9v-4h15v5h9v9h-33Zm88 4v-10h10v-6h15v7h9v10Zm98 1v-9h12v-7h14v8h10v8Z','var(--tree-light)')+r(418,207,10,2,'var(--grass-light)')+r(510,207,9,2,'var(--grass-light)')+plants+'<g class="scene-lamp">'+r(550,175,2,5,'#f5d695')+'</g></svg>';
}
function bannerHTML(today=ymd()){
  return '<header class="hero landscape-banner">'+sceneHTML()+'<div class="banner-copy"><div class="eyebrow">LITTLE DAYS</div><h1>日常小事</h1><div class="banner-date">'+short(today)+'<span>星期'+'日一二三四五六'[new Date().getDay()]+'</span></div></div></header>';
}
let sceneClock=null;
function refreshPixelScene(){if(typeof document.querySelectorAll!=='function')return;document.querySelectorAll('.living-scene').forEach(el=>{el.outerHTML=sceneHTML()});}
function startSceneClock(){if(sceneClock||typeof window.setInterval!=='function'||document.hidden)return;sceneClock=window.setInterval(refreshPixelScene,60000);}
document.addEventListener('visibilitychange',()=>{if(document.hidden){document.querySelectorAll('.scene-cloud').forEach(el=>el.style.animationPlayState='paused');if(sceneClock)window.clearInterval(sceneClock);sceneClock=null;}else{refreshPixelScene();startSceneClock();}});
/* SCENE_MODULE_END */

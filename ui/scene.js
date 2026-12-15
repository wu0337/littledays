/* SCENE_MODULE_START */
// Transparent, irregular silhouette; decorative local-clock cycle, no live-weather claim.
function sceneState(now=new Date()){
  const hour=now.getHours()+now.getMinutes()/60+now.getSeconds()/3600,daylight=hour>=6&&hour<18;
  const phase=!daylight?'night':hour<8?'dawn':hour>=16?'dusk':'day',progress=daylight?(hour-6)/12:((hour-18+24)%24)/12;
  return {phase,daylight,x:Math.round(10+156*progress),y:Math.round(43-32*Math.sin(Math.PI*progress)),seconds:now.getTime()/1000};
}
function sceneHTML(now=new Date()){
  const s=sceneState(now),label={dawn:'清晨',day:'白天',dusk:'傍晚',night:'夜晚'}[s.phase];
  const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
  let detail='',stars='';
  for(const [x,y]of [[13,14],[43,5],[69,28],[108,8],[147,31],[180,12]])stars+=rect(x,y,1,3,'#b7b49e')+rect(x-1,y+1,3,1,'#b7b49e');
  // Fine staggered roof shingles, timber grain and stonework on a 192px canvas.
  for(let y=66;y<87;y+=4){let inset=Math.floor((87-y)/4)*6;for(let x=43+inset;x<137-inset;x+=8)detail+=rect(x,y,6,1,'var(--tile-light)');}
  for(let y=91;y<121;y+=5)detail+=rect(46,y,88,1,'var(--wall-shadow)');
  for(const x of [47,87,131]){detail+=rect(x,88,3,35,'var(--timber)');for(let y=92;y<122;y+=7)detail+=rect(x+1,y,1,3,'var(--tile-light)');}
  let windows='';for(const x of [55,107])windows+=rect(x,94,19,18,'var(--timber)')+rect(x+2,96,15,13,'var(--window)')+rect(x+9,96,1,13,'var(--window-bar)')+rect(x+2,102,15,1,'var(--window-bar)')+rect(x-1,112,21,2,'var(--timber)')+rect(x+3,97,3,1,'#e0d3ad');
  let garden='';for(const [x,y]of [[16,120],[29,126],[42,131],[143,124],[159,117],[172,126],[129,133]])garden+=rect(x,y-3,1,4,'var(--tree-light)')+rect(x-2,y-2,5,1,'var(--grass-light)');
  for(const [x,y]of [[24,116],[29,110],[146,121],[151,117],[157,123]])garden+=rect(x,y,1,7,'var(--tree-light)')+rect(x-1,y-1,3,3,'var(--flower)')+rect(x,y,1,1,'#f4d38a');
  return '<svg class="scene living-scene" data-phase="'+s.phase+'" viewBox="0 0 192 140" role="img" aria-label="'+label+'的像素小屋，云缓慢移动" shape-rendering="crispEdges">'+
    '<g class="scene-stars">'+stars+'</g><g class="celestial" transform="translate('+s.x+' '+s.y+')">'+(s.daylight?'<path d="M5 0h6v2h3v3h2v6h-2v3h-3v2H5v-2H2v-3H0V5h2V2h3Z" fill="#dfac52"/>'+rect(4,4,8,8,'#f0cc77')+rect(5,4,5,1,'#f9df9f'):'<path d="M5 0h7v2H8v3H6v6h3v3h5v2H5v-2H2v-3H0V5h2V2h3Z" fill="#d9cd9e"/>'+rect(3,5,1,5,'#ede2ba'))+'</g>'+
    '<g class="scene-cloud cloud-far" style="animation-delay:-'+(s.seconds%110).toFixed(2)+'s"><path d="M0 31h7v-4h11v-3h9v4h9v5h7v4H0Z" fill="var(--cloud)"/>'+rect(5,36,32,1,'var(--cloud-shadow)')+'</g>'+
    '<g class="scene-cloud cloud-near" style="animation-delay:-'+(s.seconds%76).toFixed(2)+'s"><path d="M0 16h8v-5h10V7h12v4h8v4h9v5H0Z" fill="var(--cloud)"/>'+rect(6,19,34,1,'var(--cloud-shadow)')+'</g>'+
    '<path d="M12 118h7v-5h16v-7h17v-4h83v4h18v5h17v7h12v7h-9v5h-23v4h-31v3H66v-3H39v-3H22v-5H12Z" fill="var(--grass)"/>'+
    '<path d="M23 127h18v3h25v3h53v-3h31v-2h19v3h-17v4h-31v3H65v-3H39v-2H23Z" fill="var(--ground-shadow)"/>'+
    rect(160,69,4,44,'var(--timber)')+'<path d="M160 88h-6V77h3v8h3Z" fill="var(--timber)"/>'+
    '<path d="M151 42h15v4h9v7h7v17h-6v9h-10v4h-17v-5h-10v-8h-6V55h7v-7h11Z" fill="var(--tree-dark)"/><path d="M151 43h13v5h9v8h5v8h-12v8h-14v-3h-13V56h6v-7h6Z" fill="var(--tree-light)"/>'+rect(147,51,7,1,'var(--grass-light)')+rect(164,59,6,1,'var(--grass-light)')+
    rect(135,106,20,2,'var(--fence-shadow)')+rect(135,100,20,2,'var(--fence)')+[136,144,152].map(x=>rect(x,96,2,17,'var(--fence)')).join('')+
    rect(41,121,99,4,'var(--ground-shadow)')+rect(46,86,88,36,'var(--wall)')+
    '<path d="M37 86v-4h7v-4h7v-4h7v-4h7v-4h7v-4h34v4h7v4h7v4h7v4h7v4h7v4Z" fill="var(--roof)"/>'+detail+rect(36,86,106,3,'var(--timber)')+
    rect(117,51,10,20,'var(--chimney)')+rect(115,49,14,3,'var(--timber)')+rect(119,54,6,1,'var(--tile-light)')+rect(118,59,4,1,'var(--timber)')+rect(122,65,4,1,'var(--timber)')+windows+
    rect(79,95,20,28,'var(--timber)')+rect(82,98,14,24,'var(--door)')+rect(84,100,10,8,'var(--wall-shadow)')+rect(94,111,1,2,'#e4c781')+rect(81,123,18,3,'#b2a084')+
    '<path d="M83 127h15v3h-4v3h8v3h4v4H76v-4h-6v-3h11Z" fill="var(--path)"/>'+rect(79,132,7,1,'var(--path-shadow)')+rect(91,136,8,1,'var(--path-shadow)')+
    rect(20,121,14,4,'var(--ground-shadow)')+rect(20,115,12,7,'#ad7952')+rect(19,114,14,2,'#c69466')+garden+
    '<g class="scene-lamp">'+rect(100,99,2,5,'#f4cd78')+rect(99,99,4,1,'var(--timber)')+'</g></svg>';
}
let sceneClock=null;
function refreshPixelScene(){if(typeof document.querySelectorAll!=='function')return;document.querySelectorAll('.living-scene').forEach(el=>{el.outerHTML=sceneHTML()});}
function startSceneClock(){if(sceneClock||typeof window.setInterval!=='function'||document.hidden)return;sceneClock=window.setInterval(refreshPixelScene,60000);}
document.addEventListener('visibilitychange',()=>{if(document.hidden){document.querySelectorAll('.scene-cloud').forEach(el=>el.style.animationPlayState='paused');if(sceneClock)window.clearInterval(sceneClock);sceneClock=null;}else{refreshPixelScene();startSceneClock();}});
/* SCENE_MODULE_END */

/* SCENE_MODULE_START */
// Decorative local-clock cycle, deliberately not an astronomical or live-weather report.
function sceneState(now=new Date()){
  const hour=now.getHours()+now.getMinutes()/60+now.getSeconds()/3600;
  const daylight=hour>=6&&hour<18;
  const phase=!daylight?'night':hour<8?'dawn':hour>=16?'dusk':'day';
  const progress=daylight?(hour-6)/12:((hour-18+24)%24)/12;
  return {phase,daylight,x:Math.round(10+100*progress),y:Math.round(43-31*Math.sin(Math.PI*progress)),seconds:now.getTime()/1000};
}
function sceneHTML(now=new Date()){
  const s=sceneState(now),label={dawn:'清晨',day:'白天',dusk:'傍晚',night:'夜晚'}[s.phase];
  let stars='';for(const [x,y] of [[9,13],[29,6],[47,20],[71,7],[93,22],[118,9]])stars+='<rect x="'+x+'" y="'+y+'" width="2" height="2" fill="#e9dfbd"/>';
  let shingles='';for(const [y,start,count]of [[51,29,7],[47,36,5],[43,43,3],[39,49,1]])for(let col=0;col<count;col++)shingles+='<rect x="'+(start+col*8)+'" y="'+y+'" width="5" height="1" fill="var(--tile-light)"/>';
  let grass='';for(const [x,y]of [[5,87],[17,77],[31,91],[101,85],[119,77],[111,93]])grass+='<path d="M'+x+' '+y+'v-3m-2 2h4" stroke="var(--grass-light)" stroke-width="1"/>';
  return '<svg class="scene living-scene" data-phase="'+s.phase+'" viewBox="0 0 128 96" role="img" aria-label="'+label+'的像素小屋，云缓慢移动" shape-rendering="crispEdges">'+
  '<defs><clipPath id="scene-frame"><path d="M3 0h122v3h3v90h-3v3H3v-3H0V3h3Z"/></clipPath></defs><g clip-path="url(#scene-frame)">'+
  '<rect width="128" height="96" fill="var(--sky)"/><rect y="40" width="128" height="22" fill="var(--haze)"/>'+
  '<g class="scene-stars">'+stars+'</g><g class="celestial" transform="translate('+s.x+' '+s.y+')">'+
  (s.daylight?'<path d="M3 0h6v2h3v8H9v2H3v-2H0V2h3Z" fill="#e9ba59"/><rect x="3" y="3" width="6" height="6" fill="#f5d581"/>':'<path d="M3 0h7v2H7v3H5v5h5v2H3v-2H1V2h2Z" fill="#eee4bd"/><rect x="2" y="4" width="2" height="4" fill="#d3d4b6"/>')+'</g>'+
  '<g class="scene-cloud cloud-far" style="animation-delay:-'+(s.seconds%110).toFixed(2)+'s"><path d="M0 29h5v-3h9v3h7v3h5v4H0Z" fill="var(--cloud)"/><rect x="3" y="35" width="20" height="2" fill="var(--cloud-shadow)"/></g>'+
  '<g class="scene-cloud cloud-near" style="animation-delay:-'+(s.seconds%76).toFixed(2)+'s"><path d="M0 15h6v-4h8V8h10v4h7v4h7v5H0Z" fill="var(--cloud)"/><rect x="5" y="20" width="30" height="2" fill="var(--cloud-shadow)"/></g>'+
  '<path d="M0 58h7v-4h13v-3h12v5h13v-5h17v4h17v-7h15v5h18v4h16v13H0Z" fill="var(--hill-far)"/>'+
  '<path d="M0 67h12v-6h20v3h12v-4h14v6h20v-7h19v4h21v3h10v30H0Z" fill="var(--grass)"/>'+
  '<path d="M0 72h26v2H0Zm91-3h37v2H91Z" fill="var(--grass-light)"/>'+
  '<rect x="104" y="51" width="4" height="23" fill="#806244"/><rect x="102" y="57" width="2" height="4" fill="#806244"/>'+
  '<path d="M99 32h12v4h6v15h-5v7H99v-4h-7V40h7Z" fill="var(--tree-dark)"/><path d="M99 33h10v4h5v9h-12v4h-8v-9h5Z" fill="var(--tree-light)"/>'+
  '<rect x="76" y="68" width="18" height="3" fill="var(--fence-shadow)"/><path d="M79 60v13m7-13v13m7-13v13" stroke="var(--fence)" stroke-width="3"/><rect x="77" y="64" width="19" height="2" fill="var(--fence)"/>'+
  '<rect x="25" y="75" width="58" height="4" fill="var(--ground-shadow)"/><rect x="30" y="52" width="48" height="24" fill="var(--wall)"/>'+
  '<rect x="30" y="52" width="3" height="24" fill="var(--timber)"/><rect x="75" y="52" width="3" height="24" fill="var(--timber)"/><rect x="30" y="69" width="48" height="2" fill="var(--wall-shadow)"/>'+
  '<path d="M24 54v-4h7v-4h7v-4h7v-4h16v4h7v4h7v4h8v4Z" fill="var(--roof)"/>'+shingles+
  '<path d="M23 54h61v3H23Z" fill="var(--timber)"/><rect x="67" y="31" width="7" height="13" fill="var(--chimney)"/><rect x="66" y="30" width="9" height="3" fill="var(--timber)"/>'+
  '<rect x="35" y="59" width="11" height="10" fill="var(--timber)"/><rect x="36" y="60" width="9" height="8" fill="var(--window)"/><path d="M40 60v8m-4-4h9" stroke="var(--window-bar)" stroke-width="1"/>'+
  '<rect x="63" y="59" width="10" height="10" fill="var(--timber)"/><rect x="64" y="60" width="8" height="8" fill="var(--window)"/><path d="M68 60v8m-4-4h8" stroke="var(--window-bar)" stroke-width="1"/>'+
  '<rect x="49" y="59" width="11" height="17" fill="var(--timber)"/><rect x="51" y="61" width="7" height="14" fill="var(--door)"/><rect x="56" y="68" width="1" height="2" fill="#d8b96d"/>'+
  '<rect x="47" y="76" width="15" height="3" fill="#b5a382"/><path d="M50 80h10v3h-4v3h7v3h5v7H48v-5h-6v-4h6Z" fill="var(--path)"/><path d="M49 82h6m-9 6h8m1 5h8" stroke="var(--path-shadow)" stroke-width="1"/>'+
  '<rect x="18" y="67" width="7" height="7" fill="#ac7851"/><rect x="17" y="66" width="9" height="2" fill="#c79160"/><path d="M21 66V55m-4 5h8" stroke="var(--tree-light)" stroke-width="2"/><rect x="19" y="53" width="5" height="4" fill="var(--flower)"/>'+
  '<rect x="82" y="79" width="11" height="4" fill="var(--ground-shadow)"/><path d="M84 79v-4m4 4v-6m3 6v-4" stroke="var(--grass-light)" stroke-width="1"/><path d="M83 74h3v2h-3Zm4-3h3v3h-3Zm3 3h3v2h-3Z" fill="var(--flower)"/>'+grass+
  '<g class="scene-lamp"><rect x="60" y="61" width="2" height="4" fill="#f8d783"/></g><path d="M0 94h128v2H0Z" fill="var(--ground-shadow)"/></g></svg>';
}
let sceneClock=null;
function refreshPixelScene(){if(typeof document.querySelectorAll!=='function')return;document.querySelectorAll('.living-scene').forEach(el=>{el.outerHTML=sceneHTML()});}
function startSceneClock(){if(sceneClock||typeof window.setInterval!=='function'||document.hidden)return;sceneClock=window.setInterval(refreshPixelScene,60000);}
document.addEventListener('visibilitychange',()=>{if(document.hidden){document.querySelectorAll('.scene-cloud').forEach(el=>el.style.animationPlayState='paused');if(sceneClock)window.clearInterval(sceneClock);sceneClock=null;}else{refreshPixelScene();startSceneClock();}});
/* SCENE_MODULE_END */

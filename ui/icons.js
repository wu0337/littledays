/* ICON_MODULE_START */
// Original raster artwork. 64px variants receive finer outlines, highlights and material details.
const iconNames=['plant','disk','cup','heart','folder','sun','box','calendar','all','cats','log','settings','plus','close','prev','next','check','trash','clock','chevron','star'];
const iconLabels={plant:'植物',disk:'磁盘',cup:'茶杯',heart:'爱心',folder:'文件夹',sun:'太阳',box:'包裹',calendar:'日历',all:'事项',cats:'分类',log:'日志',settings:'设置',plus:'新增',close:'关闭',prev:'向左',next:'向右',check:'完成',trash:'删除',clock:'时间',chevron:'展开',star:'星星'};
const iconCache=new Map();
function iconResolution(){return typeof db!=='undefined'&&Number(db?.settings?.iconResolution)===64?64:32;}
function rasterIcon(kind,n){
  const a=Array.from({length:n},()=>Array(n).fill('')),q=n/32;
  const ink='#73543e',light='#f4ddb0',gold='#c79658',green='#78975a',leaf='#abc47b',shade='#a87850',blue='#7caaa8';
  function rect(x,y,w,h,c){for(let j=Math.max(0,Math.round(y*q));j<Math.min(n,Math.round((y+h)*q));j++)for(let i=Math.max(0,Math.round(x*q));i<Math.min(n,Math.round((x+w)*q));i++)a[j][i]=c;}
  function poly(points,c){for(let y=0;y<n;y++)for(let x=0;x<n;x++){let inside=false,px=(x+.5)/q,py=(y+.5)/q;for(let i=0,j=points.length-1;i<points.length;j=i++){let [xi,yi]=points[i],[xj,yj]=points[j];if(((yi>py)!==(yj>py))&&px<(xj-xi)*(py-yi)/(yj-yi)+xi)inside=!inside;}if(inside)a[y][x]=c;}}
  function disk(x,y,r,c){for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(Math.hypot((i+.5)/q-x,(j+.5)/q-y)<=r)a[j][i]=c;}
  function line(x,y,xx,yy,w,c){let steps=Math.max(Math.abs(xx-x),Math.abs(yy-y))*q;for(let k=0;k<=steps;k++){let t=k/steps;rect(x+(xx-x)*t-w/2,y+(yy-y)*t-w/2,w,w,c);}}
  const fine=n===64?.5:1;
  if(kind==='plant'){
    rect(15,5,2,16,ink);poly([[16,12],[10,5],[5,6],[7,12],[15,15]],green);poly([[16,9],[20,3],[26,4],[25,10],[17,13]],green);poly([[16,17],[22,11],[28,12],[26,18],[17,21]],green);poly([[15,18],[10,13],[5,14],[6,19],[15,22]],green);
    line(8,8,14,12,fine,leaf);line(19,10,24,6,fine,leaf);rect(8,21,16,3,ink);rect(9,24,14,5,shade);rect(10,25,12,3,gold);rect(11,29,10,2,ink);
    if(n===64){rect(10,21.5,12,.5,light);rect(11,25,1,3,light);line(20,17,25,14,.5,leaf);}
  }else if(kind==='disk'){
    poly([[5,3],[24,3],[28,7],[28,29],[4,29],[4,4]],ink);rect(6,5,19,22,gold);rect(9,4,14,10,ink);rect(11,5,10,7,light);rect(18,6,2,5,shade);rect(8,18,16,10,ink);rect(10,20,12,7,light);rect(12,22,8,1,shade);rect(12,25,6,fine,shade);if(n===64){rect(6,6,1,10,light);rect(24,24,1,1,ink);}
  }else if(kind==='cup'){
    rect(23,11,6,12,ink);rect(25,13,2,7,light);poly([[5,9],[25,9],[25,22],[22,26],[9,26],[5,22]],ink);rect(7,11,16,10,light);rect(8,21,14,3,gold);rect(9,12,12,3,shade);rect(10,12,10,2,'#946449');rect(3,27,26,2,ink);rect(6,29,20,1,gold);rect(12,3,1,4,gold);rect(18,2,1,5,gold);if(n===64){rect(8,16,1,5,'#fff0cd');rect(21,16,.5,5,gold);}
  }else if(kind==='heart'){
    poly([[3,8],[7,4],[12,4],[16,8],[20,4],[25,4],[29,8],[29,15],[16,28],[3,15]],ink);poly([[5,9],[8,6],[11,6],[16,11],[21,6],[24,6],[27,9],[27,14],[16,25],[5,14]],'#c3836b');rect(8,8,3,2,'#e7b398');if(n===64){line(8,17,15,24,.5,'#a96756');rect(22,7,2,.5,'#f2ccb2');}
  }else if(kind==='folder'){
    poly([[3,7],[13,7],[16,11],[29,11],[29,28],[3,28]],ink);rect(5,9,7,3,gold);rect(5,13,22,13,gold);rect(6,14,20,2,light);rect(6,23,20,2,shade);if(n===64){rect(7,17,18,.5,'#dcb47a');rect(7,19,18,.5,'#dcb47a');}
  }else if(kind==='sun'){
    for(let k=0;k<8;k++){let t=k*Math.PI/4;line(16+Math.cos(t)*11,16+Math.sin(t)*11,16+Math.cos(t)*14,16+Math.sin(t)*14,2,gold);}
    disk(16,16,8,ink);disk(16,16,6.5,gold);disk(16,16,4.5,'#e5b85f');if(n===64){rect(12,12,3,.5,'#f8d990');rect(11.5,12.5,.5,2,'#f8d990');}
  }else if(kind==='box'){
    poly([[4,8],[16,3],[28,8],[28,25],[16,30],[4,25]],ink);poly([[6,9],[16,5],[26,9],[16,13]],light);poly([[6,11],[15,15],[15,27],[6,23]],gold);poly([[17,15],[26,11],[26,23],[17,27]],shade);poly([[12,7],[15,6],[24,10],[21,12]],gold);rect(11,18,2,5,light);if(n===64){line(7,22,13,24,.5,light);line(19,24,24,22,.5,gold);}
  }else if(kind==='calendar'){
    rect(4,6,24,24,ink);rect(6,12,20,16,light);rect(6,8,20,3,gold);rect(9,3,3,7,ink);rect(20,3,3,7,ink);for(let y=16;y<=24;y+=4)for(let x=9;x<=21;x+=6)rect(x,y,3,2,shade);rect(14,19,5,6,green);if(n===64)rect(7,13,18,.5,'#fff1d1');
  }else if(kind==='all'){
    rect(6,4,22,25,ink);rect(8,6,18,21,light);for(let y=9;y<26;y+=7){rect(10,y,4,4,green);rect(17,y+1,7,1,shade);if(n===64)rect(17,y+3,5,.5,gold);}rect(13,2,9,5,ink);rect(15,3,5,2,gold);
  }else if(kind==='cats'){
    for(let y of [17,11,5]){poly([[3,y+4],[16,y-1],[29,y+4],[29,y+7],[16,y+12],[3,y+7]],ink);poly([[5,y+4],[16,y+1],[27,y+4],[16,y+8]],y===5?light:gold);}if(n===64)line(8,9,16,12,.5,'#fff0d0');
  }else if(kind==='log'){
    rect(3,5,12,23,ink);rect(17,5,12,23,ink);rect(5,7,9,18,light);rect(18,7,9,18,light);rect(14,7,4,22,shade);for(let y=11;y<=21;y+=5){rect(7,y,5,fine,gold);rect(20,y,5,fine,gold);}if(n===64){rect(5,26,8,.5,gold);rect(19,26,8,.5,gold);}
  }else if(kind==='settings'){
    for(let k=0;k<8;k++){let t=k*Math.PI/4;disk(16+Math.cos(t)*10,16+Math.sin(t)*10,3,ink);}disk(16,16,12,ink);disk(16,16,9,gold);disk(16,16,5,ink);disk(16,16,3,light);if(n===64){rect(10,10,2,.5,light);rect(9.5,10.5,.5,2,light);}
  }else if(kind==='plus'){rect(14,5,4,22,'currentColor');rect(5,14,22,4,'currentColor');
  }else if(kind==='close'){line(7,7,25,25,3,'currentColor');line(25,7,7,25,3,'currentColor');
  }else if(kind==='prev'||kind==='next'||kind==='chevron'){
    if(kind==='chevron'){line(7,12,16,21,3,'currentColor');line(16,21,25,12,3,'currentColor');}else {let x=kind==='prev'?20:12,xx=32-x;line(x,6,xx,16,3,'currentColor');line(xx,16,x,26,3,'currentColor');}
  }else if(kind==='check'){line(5,16,13,24,3,'currentColor');line(13,24,27,8,3,'currentColor');
  }else if(kind==='trash'){rect(8,10,16,19,'currentColor');rect(11,12,3,14,'');rect(18,12,3,14,'');rect(5,6,22,3,'currentColor');rect(12,3,8,3,'currentColor');
  }else if(kind==='clock'){disk(16,16,13,ink);disk(16,16,11,light);for(let k=0;k<12;k++){let t=k*Math.PI/6;disk(16+Math.sin(t)*9,16-Math.cos(t)*9,fine,shade);}line(16,16,16,9,2,ink);line(16,16,22,18,2,ink);disk(16,16,1.5,gold);
  }else if(kind==='star'){poly([[16,2],[20,11],[30,12],[23,19],[25,30],[16,25],[7,30],[9,19],[2,12],[12,11]],ink);poly([[16,6],[19,13],[26,14],[21,19],[22,26],[16,22],[10,26],[11,19],[6,14],[13,13]],gold);if(n===64)rect(15,11,1,4,light);}
  return a;
}
function pixelSVG(kind,n=iconResolution(),cls='raster-icon'){
  const key=kind+':'+n+':'+cls;if(iconCache.has(key))return iconCache.get(key);
  const grid=rasterIcon(kind,n);let shapes='';
  // Merge horizontal runs. Every coordinate stays on the actual source pixel grid.
  grid.forEach((row,y)=>{for(let x=0;x<n;){let color=row[x],end=x+1;while(end<n&&row[end]===color)end++;if(color)shapes+='<path fill="'+color+'" d="M'+x+' '+y+'h'+(end-x)+'v1H'+x+'Z"/>';x=end;}});
  const svg='<svg class="'+cls+'" data-resolution="'+n+'" viewBox="0 0 '+n+' '+n+'" shape-rendering="crispEdges" aria-hidden="true">'+shapes+'</svg>';iconCache.set(key,svg);return svg;
}
const pixelArt=Object.fromEntries(iconNames.slice(0,7).map(k=>[k,rasterIcon(k,32)]));
function pixel(k){return '<span class="pixel">'+pixelSVG(k)+'</span>';}
function navIcon(k){return pixelSVG(k==='today'?'sun':k);}
function iconComparison(){return '<div class="icon-compare">'+[32,64].map(n=>'<section><h3>'+n+' × '+n+'</h3><div class="icon-gallery">'+iconNames.map(k=>'<div>'+pixelSVG(k,n)+'<small>'+iconLabels[k]+'</small></div>').join('')+'</div></section>').join('')+'</div>';}
/* ICON_MODULE_END */

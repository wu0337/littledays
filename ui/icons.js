/* ICON_MODULE_START */
// Original raster artwork. 64px variants receive finer outlines, highlights and material details.
const categoryIconNames=["plant","disk","cup","heart","folder","sun","box","book","pen","dumbbell","water","apple","moon","home","pet","music","game","code","briefcase","wallet","cart","car","bike","travel","gift","cake","pill","brush","bed","shirt","tools","camera"];
const iconNames=['plant','disk','cup','heart','folder','sun','box','calendar','all','cats','log','settings','plus','close','prev','next','check','trash','clock','chevron','star',...categoryIconNames.slice(7)];
const iconLabels={plant:'植物',disk:'磁盘',cup:'茶杯',heart:'爱心',folder:'文件夹',sun:'太阳',box:'包裹',calendar:'日历',all:'事项',cats:'分类',log:'日志',settings:'设置',plus:'新增',close:'关闭',prev:'向左',next:'向右',check:'完成',trash:'删除',clock:'时间',chevron:'展开',star:'星星'};
Object.assign(iconLabels,{"book": "书籍", "pen": "书写", "dumbbell": "训练", "water": "饮水", "apple": "水果", "moon": "月亮", "home": "房屋", "pet": "宠物", "music": "音乐", "game": "游戏", "code": "编程", "briefcase": "工作", "wallet": "钱包", "cart": "购物", "car": "汽车", "bike": "骑行", "travel": "旅行", "gift": "礼物", "cake": "蛋糕", "pill": "药品", "brush": "清洁", "bed": "睡眠", "shirt": "衣物", "tools": "工具", "camera": "相机"});
const iconCache=new Map();
function iconResolution(){return 64;}
function rasterIcon(kind,n=64){
  n=64;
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
  else if(kind==='book'){rect(4,5,24,23,ink);rect(6,7,9,18,light);rect(17,7,9,18,light);rect(15,6,2,22,gold);for(let y=10;y<24;y+=4){rect(8,y,5,1,gold);rect(19,y,5,1,gold);}
  }else if(kind==='pen'){poly([[6,23],[20,3],[28,9],[13,27],[4,29]],ink);poly([[8,22],[21,6],[25,9],[12,25]],gold);poly([[6,25],[8,26],[5,28]],light);line(12,21,23,8,1,light);
  }else if(kind==='dumbbell'){rect(3,11,5,10,ink);rect(8,7,5,18,ink);rect(19,7,5,18,ink);rect(24,11,5,10,ink);rect(12,14,8,4,gold);rect(9,9,2,14,blue);rect(20,9,2,14,blue);rect(4,13,2,6,shade);rect(25,13,2,6,shade);
  }else if(kind==='water'){poly([[16,2],[27,18],[27,24],[22,29],[10,29],[5,24],[5,18]],ink);poly([[16,6],[25,19],[25,23],[21,27],[11,27],[7,23],[7,19]],blue);line(11,18,10,22,1.5,'#c6e2dd');rect(11,24,5,1,'#c6e2dd');
  }else if(kind==='apple'){line(16,8,18,3,2,ink);poly([[19,6],[21,2],[27,3],[24,7]],green);poly([[5,10],[10,7],[16,9],[22,7],[28,11],[28,21],[23,29],[18,29],[16,27],[12,29],[7,27],[3,19],[3,13]],ink);poly([[6,12],[11,9],[16,11],[22,9],[26,12],[26,20],[22,27],[18,27],[16,25],[12,27],[8,25],[5,18]],'#c58169');line(9,12,8,17,1.5,light);
  }else if(kind==='moon'){disk(16,16,13,ink);disk(16,16,11,light);disk(21,10,10,ink);disk(23,9,10,'');rect(9,19,2,2,gold);rect(13,24,2,1,gold);
  }else if(kind==='home'){poly([[2,15],[16,2],[30,15],[27,18],[27,29],[5,29],[5,18]],ink);poly([[6,14],[16,5],[26,14]],gold);rect(7,15,18,12,light);rect(14,19,6,8,shade);rect(9,18,3,4,blue);rect(21,18,3,4,blue);
  }else if(kind==='pet'){disk(8,9,4,ink);disk(16,6,4,ink);disk(24,9,4,ink);disk(5,16,3,ink);disk(27,16,3,ink);poly([[10,16],[16,12],[22,16],[27,24],[24,29],[16,27],[8,29],[5,24]],ink);poly([[11,18],[16,15],[21,18],[24,24],[22,26],[16,24],[10,26],[8,24]],gold);disk(8,9,2,light);disk(16,6,2,light);disk(24,9,2,light);
  }else if(kind==='music'){rect(12,5,15,4,ink);rect(12,8,3,16,ink);rect(24,7,3,15,ink);disk(8,24,5,ink);disk(20,22,5,ink);disk(8,24,3,gold);disk(20,22,3,gold);rect(15,6,9,1,light);
  }else if(kind==='game'){poly([[7,8],[25,8],[29,13],[31,25],[27,28],[22,23],[10,23],[5,28],[1,25],[3,13]],ink);poly([[8,10],[24,10],[27,14],[29,24],[27,25],[23,21],[9,21],[5,25],[3,24],[5,14]],light);rect(7,13,3,9,ink);rect(4,16,9,3,ink);disk(22,15,2,green);disk(26,19,2,'#c3836b');
  }else if(kind==='code'){rect(2,5,28,23,ink);rect(4,7,24,18,light);rect(4,7,24,4,blue);line(10,14,6,18,2,shade);line(6,18,10,22,2,shade);line(22,14,26,18,2,shade);line(26,18,22,22,2,shade);line(18,13,14,23,1.5,green);
  }else if(kind==='briefcase'){rect(11,3,10,6,ink);rect(13,5,6,3,light);rect(3,8,26,21,ink);rect(5,10,22,17,gold);rect(5,16,22,2,shade);rect(14,15,4,5,ink);rect(15,16,2,2,light);
  }else if(kind==='wallet'){rect(3,6,25,23,ink);rect(5,8,21,19,gold);rect(7,9,18,1,light);rect(19,14,11,10,ink);rect(21,16,7,6,shade);disk(24,19,1,light);
  }else if(kind==='cart'){rect(2,4,5,3,ink);poly([[5,7],[30,7],[26,21],[8,21]],ink);poly([[8,9],[27,9],[24,18],[10,18]],gold);rect(10,22,16,2,ink);disk(11,28,3,ink);disk(24,28,3,ink);rect(13,10,1,7,light);rect(20,10,1,7,light);
  }else if(kind==='car'){poly([[8,5],[24,5],[28,14],[31,17],[31,26],[1,26],[1,17],[5,14]],ink);poly([[10,7],[22,7],[25,14],[7,14]],blue);rect(3,17,26,7,gold);rect(4,18,5,3,light);rect(23,18,5,3,light);rect(5,26,5,4,ink);rect(22,26,5,4,ink);rect(12,21,8,2,shade);
  }else if(kind==='bike'){disk(8,23,7,ink);disk(8,23,5,'');disk(25,23,7,ink);disk(25,23,5,'');line(8,23,13,12,2,green);line(13,12,19,23,2,green);line(8,23,19,23,2,green);line(19,23,24,10,2,ink);line(24,10,25,23,2,ink);rect(10,9,7,2,ink);rect(22,7,7,2,ink);
  }else if(kind==='travel'){rect(11,2,10,5,ink);rect(13,4,6,2,light);rect(5,6,22,23,ink);rect(7,8,18,19,gold);rect(10,8,2,19,shade);rect(20,8,2,19,shade);rect(8,29,3,2,ink);rect(21,29,3,2,ink);rect(14,14,5,5,light);
  }else if(kind==='gift'){rect(3,12,26,18,ink);rect(5,14,22,14,gold);rect(2,8,28,6,ink);rect(4,10,24,2,light);rect(14,9,4,20,'#a96e5a');poly([[15,8],[6,7],[5,3],[9,1],[16,6],[23,1],[27,3],[26,7],[17,9]],ink);poly([[13,6],[8,5],[8,3]],light);poly([[19,6],[24,5],[24,3]],light);
  }else if(kind==='cake'){rect(4,15,24,14,ink);rect(6,17,20,10,gold);rect(6,17,20,4,light);rect(6,24,20,2,'#c3836b');rect(3,29,26,2,ink);for(let x of [9,16,23]){rect(x-1,8,2,7,blue);rect(x-1,3,2,3,gold);rect(x,2,1,1,light);}
  }else if(kind==='pill'){poly([[6,5],[11,2],[17,3],[29,16],[30,22],[26,28],[21,30],[15,28],[3,15],[2,10]],ink);poly([[7,7],[11,4],[15,5],[27,17],[28,22],[24,26],[21,28],[17,26],[5,14],[4,10]],light);poly([[14,18],[21,11],[27,17],[28,22],[24,26],[21,28],[17,26]],'#c3836b');line(8,9,11,7,1,'#fff4da');
  }else if(kind==='brush'){rect(14,2,5,15,ink);rect(15,3,2,12,gold);poly([[9,14],[23,14],[29,28],[3,28]],ink);poly([[11,16],[21,16],[25,26],[7,26]],light);for(let x of [10,14,18,22])line(x,21,x-1,26,1,shade);
  }else if(kind==='bed'){rect(2,10,3,20,ink);rect(27,15,3,15,ink);rect(5,15,22,12,ink);rect(5,17,22,7,blue);rect(6,12,8,7,ink);rect(7,13,6,5,light);rect(5,25,22,2,gold);
  }else if(kind==='shirt'){poly([[10,3],[14,5],[18,5],[22,3],[31,11],[26,17],[23,14],[23,30],[9,30],[9,14],[6,17],[1,11]],ink);poly([[10,6],[14,8],[18,8],[22,6],[28,11],[26,14],[21,10],[21,28],[11,28],[11,10],[6,14],[4,11]],blue);line(13,25,19,25,1,light);
  }else if(kind==='tools'){poly([[7,2],[10,5],[9,10],[14,15],[27,26],[25,30],[21,28],[10,17],[5,13],[2,13],[1,8],[3,4],[4,9],[7,10],[9,8]],ink);line(12,16,24,27,2,gold);line(5,27,24,6,4,shade);rect(22,2,6,6,ink);line(5,27,11,21,5,gold);
  }else if(kind==='camera'){rect(3,9,26,20,ink);rect(9,4,12,6,ink);rect(11,6,8,3,gold);rect(5,11,22,16,gold);disk(16,19,8,ink);disk(16,19,5,blue);disk(16,19,2,light);rect(24,12,2,2,light);
  }
  return a;
}
function pixelSVG(kind,n=64,cls='raster-icon'){
  n=64;
  const key=kind+':'+n+':'+cls;if(iconCache.has(key))return iconCache.get(key);
  const grid=rasterIcon(kind,n);let shapes='';
  // Merge horizontal runs. Every coordinate stays on the actual source pixel grid.
  grid.forEach((row,y)=>{for(let x=0;x<n;){let color=row[x],end=x+1;while(end<n&&row[end]===color)end++;if(color)shapes+='<path fill="'+color+'" d="M'+x+' '+y+'h'+(end-x)+'v1H'+x+'Z"/>';x=end;}});
  const svg='<svg class="'+cls+'" data-resolution="'+n+'" viewBox="0 0 '+n+' '+n+'" shape-rendering="crispEdges" aria-hidden="true">'+shapes+'</svg>';iconCache.set(key,svg);return svg;
}
const pixelArt=Object.fromEntries(categoryIconNames.map(k=>[k,rasterIcon(k,64)]));
function pixel(k){return '<span class="pixel">'+pixelSVG(k)+'</span>';}
function navIcon(k){return pixelSVG(k==='today'?'sun':k);}
/* ICON_MODULE_END */

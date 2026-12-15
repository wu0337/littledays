/* CLOUDS_MODULE_START */
// Hand-drawn stepped silhouettes on a 64×32 source grid, shared by references and scene.
const cloudStyles=[['terrace','A','层叠团云','厚薄相叠，底部平缓，阴影收在背光面。'],['ribbon','B','舒展长云','横向展开，轮廓舒缓，留出更多天空。'],['canopy','C','块面积云','概括的体块，与现有树冠语言接近。'],['wisps','D','轻薄碎云','分开的细长云片，轻盈、疏朗。']];
const cloudDrawingCache=new Map();
function cloudDrawing(style,variant=0){
 const key=style+':'+variant;if(cloudDrawingCache.has(key))return cloudDrawingCache.get(key);
 const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>',white='#fff8e5',light='#f3ecd9',shade='#ced9d5',deep='#b8cbd0';let art='';
 if(style==='terrace'){
  art=path('M2 24v-4h8v-5h7V9h6V6h10v3h6v6h9v4h10v5h4v4H2Z',light)+path('M10 20v-4h8v-6h6V7h8v4h5v7h10v4h8v2H8v-4Z',white)+path('M2 25h18v-2h14v-4h5v5h13v-2h6v4h4v2H2Z',shade)+path('M22 26h15v-2h12v3H22Z',deep);
 }else if(style==='ribbon'){
  art=path('M1 24v-3h9v-4h11v-5h9v-3h8v3h7v6h9v3h9v6H1Z',light)+path('M10 21h12v-7h9v-4h6v5h7v6h11v3H10Z',white)+path('M1 25h20v-2h15v-3h8v4h12v-2h7v5H1Z',shade)+path('M16 27h37v2H16Z',deep);
 }else if(style==='canopy'){
  art=path('M1 23v-7h9v-6h9V5h14v4h9v7h12v5h9v7H1Z',shade)+path('M3 17h9v-6h9V6h11v6h8v6h12v5H3Z',white)+path('M9 18h13v-6h10v8h10v-3h10v6h10v4H1v-5h8Z',light)+path('M1 25h17v-3h13v3h19v-3h12v5H1Z',shade)+path('M12 28h42v2H12Z',deep);
 }else{
  art=path('M2 17h10v-3h13v-3h10V8h10v3h-6v3H25v3H12v2H2Z',white)+path('M9 19h15v-2h14v2H24v2H9Z',shade)+path('M31 25h9v-3h11v-3h8v3h-5v3H43v2H31Z',light)+path('M37 27h17v1H37Z',shade);
 }
 // Smaller satellite clouds reuse the language, with distinct width/height proportions at placement.
 if(variant===1)art='<g transform="translate(64 0) scale(-1 1)">'+art+'</g>';
 if(variant===2)art='<g transform="translate(3 5) scale(.88 .76)">'+art+'</g>';
 cloudDrawingCache.set(key,art);return art;
}
function cloudStyle(){const value=sceneDebug.enabled&&sceneDebug.cloudStyle?sceneDebug.cloudStyle:db?.settings?.cloudStyle;return ['mixed','terrace','ribbon','canopy','wisps'].includes(value)?value:'mixed';}
// Seeded stepped-volume grammar. No ellipsoid shading or random redraw on taps.
function cloudHash(text){let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);return h>>>0;}
function cloudRandom(seed){let v=seed>>>0;return ()=>{v+=0x6d2b79f5;let t=v;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
const generatedCloudCache=new Map();
function generatedCloud(seed,family){
 const key=seed+':'+family;if(generatedCloudCache.has(key))return generatedCloudCache.get(key);
 const random=cloudRandom(seed),masses=[],bands={};
 const mass=(cx,top,w,h,depth)=>masses.push({cx:Math.round(cx),top:Math.round(top),w:Math.round(w),h:Math.round(h),depth});
 if(family==='wisps'){
  const shift=Math.round(random()*5);mass(17,15+shift,24,4,0);mass(31,10+shift,25,4,1);mass(46,7+shift,17,4,2);mass(47,23,25,4,0);
 }else{
  const tall=family==='canopy',flat=family==='ribbon',base=25+Math.round(random()*2);
  mass(31,base-4,55-random()*6,6,0);
  const centers=flat?[16,31,46]:[14,28,42,52];
  centers.forEach((center,i)=>{const top=(flat?12:tall?5:7)+random()*(flat?8:9)+(i===centers.length-1?6:0);mass(center+(random()-.5)*6,top,12+random()*13,base-top,1+i*.12);});
 }
 const palette=['#fff8e5','#f2ecd9','#d1dbd6','#bbced0'];
 for(let y=0;y<32;y++)for(let x=0;x<64;x++){
  const hits=[];
  for(const m of masses){const dy=y-m.top;if(dy<0||dy>=m.h)continue;
   const cut=dy<2?3:dy<5?1:dy>=m.h-1?1:0,half=Math.max(2,m.w/2-cut);
   if(Math.abs(x-m.cx)<=half)hits.push(m);
  }
  if(!hits.length)continue;
  hits.sort((a,b)=>b.depth-a.depth);const m=hits[0],v=(y-m.top)/m.h,u=(x-m.cx)/m.w;
  // Broad front plane, short upper-left highlight, connected underside and seam shade.
  let tone=v>.84?2:v>.58&&u>.08?1:0;
  if(v>.91&&m.depth===0)tone=3;
  if(hits.length>1&&v>.68&&u>.16)tone=Math.max(tone,2);
  if(family==='wisps')tone=y>m.top+2?2:0;
  const c=palette[tone];bands[c]=(bands[c]||'')+'M'+x+' '+y+'h1v1h-1Z';
 }
 const result=Object.entries(bands).map(([c,d])=>'<path fill="'+c+'" d="'+d+'"/>').join('');
 if(generatedCloudCache.size>=64)generatedCloudCache.delete(generatedCloudCache.keys().next().value);
 generatedCloudCache.set(key,result);return result;
}
function sceneCloudSeed(s){const p=scenePlace(),d=new Date(s.seconds*1000),day=[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');return cloudHash(day+':'+p.latitude.toFixed(1)+':'+p.longitude.toFixed(1)+':'+Math.floor(s.cloudAmount/25));}
function sceneCloudFamily(s,i){const random=cloudRandom(sceneCloudSeed(s)+i*971),v=random();return s.cloudAmount>75?['canopy','terrace','ribbon'][Math.floor(v*3)]:s.cloudAmount<28?['wisps','ribbon'][Math.floor(v*2)]:['terrace','ribbon','canopy','wisps'][Math.floor(v*4)];}

function cloudReferences(){
 modal('<div class="sheethead"><h2>云的画法参考</h2><button class="close" data-action="close" aria-label="关闭">'+pixelSVG('close')+'</button></div><p class="hint">默认程序化混合四种画法，随天气改变厚薄与疏密。相同日期、位置和云量保持稳定；也可单独比较原型。</p><button class="primary full" data-action="chooseCloud" data-style="mixed">使用程序化混合</button><div class="cloud-reference-grid" style="margin-top:20px">'+cloudStyles.map(([key,letter,name,note])=>'<section class="cloud-reference"><div class="cloud-study"><svg viewBox="0 0 160 78" shape-rendering="crispEdges" aria-label="'+name+'"><g transform="translate(17 15)">'+cloudDrawing(key)+'</g><g transform="translate(94 43) scale(.6)">'+cloudDrawing(key,1)+'</g></svg></div><h3>'+letter+' · '+name+'</h3><p class="hint">'+note+'</p><div class="actions"><button class="secondary" data-action="previewCloud" data-style="'+key+'">预览</button><button class="primary" data-action="chooseCloud" data-style="'+key+'">选用</button></div></section>').join('')+'</div>');
}
/* CLOUDS_MODULE_END */

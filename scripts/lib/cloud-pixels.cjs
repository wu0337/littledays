// Build-time conversion of fixed cloud masters into compact pixel runs.
// No randomness, external renderer, runtime curve sampling, or new bitmap asset.
const fs=require('fs'),path=require('path');
function polygon(source){
 const tokens=source.match(/[MmLlHhVvZz]|[-+]?(?:\d*\.)?\d+/g);let i=0,command='',x=0,y=0;const points=[];
 while(i<tokens.length){
  if(/[A-Za-z]/.test(tokens[i]))command=tokens[i++];
  if(command.toUpperCase()==='Z')break;
  const relative=command===command.toLowerCase(),kind=command.toUpperCase();
  if(kind==='M'||kind==='L'){let a=Number(tokens[i++]),b=Number(tokens[i++]);x=relative?x+a:a;y=relative?y+b:b;command=relative?'l':'L';}
  else if(kind==='H'){let a=Number(tokens[i++]);x=relative?x+a:a;}
  else if(kind==='V'){let b=Number(tokens[i++]);y=relative?y+b:b;}
  else throw Error('Unsupported fixed cloud path command: '+command);
  points.push([x,y]);
 }return points;
}
function soften(points,radius){
 const result=[];
 for(let i=0;i<points.length;i++){
  const previous=points[(i+points.length-1)%points.length],p=points[i],next=points[(i+1)%points.length];
  const a=Math.hypot(previous[0]-p[0],previous[1]-p[1]),b=Math.hypot(next[0]-p[0],next[1]-p[1]);if(!a||!b)continue;
  const r=Math.min(radius,a*.48,b*.48),start=[p[0]+(previous[0]-p[0])*r/a,p[1]+(previous[1]-p[1])*r/a],end=[p[0]+(next[0]-p[0])*r/b,p[1]+(next[1]-p[1])*r/b];
  // A fixed quadratic fillet refines only the corner, preserving the master contour.
  for(let k=0;k<=8;k++){const t=k/8,u=1-t;result.push([u*u*start[0]+2*u*t*p[0]+t*t*end[0],u*u*start[1]+2*u*t*p[1]+t*t*end[1]]);}
 }return result;
}
function contains(points,x,y){let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[i],b=points[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
function compileClouds(){
 const master=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../assets/scene/cloud-shapes.json'),'utf8')),step=master.step,result={};
 for(const [key,shape]of Object.entries(master.shapes)){
  const width=64/step,height=32/step,grid=Array.from({length:height},()=>Array(width).fill(''));
  for(const layer of shape.layers){const p=soften(polygon(layer.d),shape.radius);for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(contains(p,(x+.5)*step,(y+.5)*step))grid[y][x]=layer.fill;}
  const colors={};grid.forEach((row,y)=>{for(let x=0;x<width;){let end=x+1;while(end<width&&row[end]===row[x])end++;if(row[x])colors[row[x]]=(colors[row[x]]||'')+'M'+x*step+' '+y*step+'h'+(end-x)*step+'v'+step+'H'+x*step+'Z';x=end;}});
  result[key]=Object.entries(colors).map(([fill,d])=>({fill,d}));
 }return result;
}
module.exports={compileClouds};
if(require.main===module){const file=path.resolve(__dirname,'../../ui/clouds.js'),source=fs.readFileSync(file,'utf8');fs.writeFileSync(file,source.replace(/const cloudPixelArt=\/\* FIXED_CLOUD_PIXELS \*\/[\s\S]*?;\n/,()=> 'const cloudPixelArt=/* FIXED_CLOUD_PIXELS */'+JSON.stringify(compileClouds())+';\n'));console.log('Refreshed fixed fine-grid cloud paths');}

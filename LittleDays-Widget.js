// Little Days Widget v1.6.1 — standalone, read-only companion to Little Days v1.10.0
// Set the name below to the exact name of your main Scriptable script.
const MAIN_SCRIPT = 'Little Days';
const family = config.widgetFamily || 'medium';
const small = family === 'small';
const large = family === 'large' || family === 'extraLarge';
const maxRows = small ? 2 : large ? 7 : 3;
const SUN=["................................","...............oo...............","...............oo...............","...............oo...............","...............oo...............",".....oo........oo........oo.....",".....ooo................ooo.....","......ooo..............ooo......",".......oo....oooooo....oo.......","...........oooooooooo...........","..........oooooooooooo..........",".........oooooooooooooo.........",".........oooooooooooooo.........","........oooooooooooooooo........","........oooooooooooooooo........",".ooooo..oooooooooooooooo..ooooo.",".ooooo..oooooooooooooooo..ooooo.","........oooooooooooooooo........","........oooooooooooooooo........",".........oooooooooooooo.........",".........oooooooooooooo.........","..........oooooooooooo..........","...........oooooooooo...........",".......oo....oooooo....oo.......","......ooo..............ooo......",".....ooo................ooo.....",".....oo........oo........oo.....","...............oo...............","...............oo...............","...............oo...............","...............oo...............","................................"];
const C = {paper:'#F5EEDC', ink:'#604A36', muted:'#958368', green:'#81965E', amber:'#D0AB5E', red:'#C58269', track:'#E3D8BE'};
const LIGHT_COLORS={...C},DARK_COLORS={paper:'#1B2538',ink:'#E6EAF3',muted:'#ABB7CB',green:'#9FBDE1',amber:'#DBC081',red:'#DCA78E',track:'#334562'};
let widgetAppearance='system';
function widgetColor(value){const key=Object.keys(LIGHT_COLORS).find(k=>LIGHT_COLORS[k]===value||DARK_COLORS[k]===value);return widgetAppearance==='system'&&key&&typeof Color.dynamic==='function'?Color.dynamic(new Color(LIGHT_COLORS[key]),new Color(DARK_COLORS[key])):new Color(value);}
const w = new ListWidget();
w.backgroundColor = widgetColor(C.paper);
w.setPadding(12,14,12,14);
w.url = 'scriptable:///run?scriptName=' + encodeURIComponent(MAIN_SCRIPT);
// Main script saves its verified host-generated URL after an interactive launch.
try { const launchFM=FileManager.local(); const launchPath=launchFM.joinPath(launchFM.joinPath(launchFM.documentsDirectory(),'LittleDays'),'launch-url.txt'); if(launchFM.fileExists(launchPath)){const url=launchFM.readString(launchPath).trim();if(/^scriptable:\/\//.test(url))w.url=url;} } catch(e) { console.log('Widget launch URL: '+String(e)); }
w.refreshAfterDate = new Date(Date.now() + 30*60*1000);
function text(parent,value,size,color,bold=false){
  const t=parent.addText(String(value));
  t.font=bold?Font.semiboldSystemFont(size):Font.systemFont(size);
  t.textColor=widgetColor(color);t.lineLimit=1;t.minimumScaleFactor=0.72;return t;
}
function ordinal(s){const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)/86400000;}
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function valid(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<'1900-01-01'||s>'2200-12-31')return false;const [y,m,d]=s.split('-').map(Number);return ymd(new Date(y,m-1,d,12))===s;}
function days(a,b){return ordinal(b)-ordinal(a);}
function progress(t,today){return valid(t.start)?Math.max(0,Math.min(1,days(t.start,today)/Math.max(1,days(t.start,t.due)))):0;}
function bar(p,color){
  const width=small?110:250, height=5;
  const ctx=new DrawContext();ctx.size=new Size(width,height);ctx.opaque=false;ctx.respectScreenScale=true;
  ctx.setFillColor(widgetColor(C.track));ctx.fillRect(new Rect(0,0,width,height));
  if(p>0){ctx.setFillColor(widgetColor(color));ctx.fillRect(new Rect(0,0,width*p,height));}
  return ctx.getImage();
}
function quotaCount(t,today){return t.mode==='quota'&&t.start<=today&&t.due>=today?Math.min(t.quotaTarget,Math.max(0,t.quotaDone||0)):0;}
function quotaFull(t,today){return t.mode==='quota'&&quotaCount(t,today)>=t.quotaTarget;}
function dots(t,today){const art=new DrawContext();art.size=new Size(110,9);art.opaque=false;art.respectScreenScale=true;for(let i=0;i<Math.min(10,t.quotaTarget);i++){art.setFillColor(widgetColor(i<quotaCount(t,today)?C.green:C.track));art.fillEllipse(new Rect(i*10,1,6,6));}return art.getImage();}
function load(){
  const fm=FileManager.local();const dir=fm.joinPath(fm.documentsDirectory(),'LittleDays');const path=fm.joinPath(dir,'data.json');
  if(!fm.fileExists(path))return {missing:true,tasks:[]};
  const db=JSON.parse(fm.readString(path));if(db.version!==1||!Array.isArray(db.tasks))throw Error('数据格式不匹配');
  return db;
}
function completionURL(t,db){
  const parameters={ld_action:'complete',ld_task:String(t.id),ld_occ:String(t.occ),ld_owner:String(db.settings.owner)};
  return w.url+(w.url.includes('?')?'&':'?')+Object.entries(parameters).map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(v)).join('&');
}
function completionBox(){
  const art=new DrawContext();art.size=new Size(20,20);art.opaque=false;art.respectScreenScale=true;
  art.setFillColor(widgetColor(C.green));art.fillRect(new Rect(2,2,16,2));art.fillRect(new Rect(2,16,16,2));art.fillRect(new Rect(2,4,2,12));art.fillRect(new Rect(16,4,2,12));return art.getImage();
}
function header(){
  const row=w.addStack();row.centerAlignContent();text(row,'LITTLE DAYS',10,C.muted,true);row.addSpacer();
  const art=new DrawContext();art.size=new Size(32,32);art.opaque=false;art.respectScreenScale=true;
  art.setFillColor(widgetColor(C.amber));
  for(let y=0;y<SUN.length;y++)for(let x=0;x<SUN[y].length;x++)if(SUN[y][x]==='o')art.fillRect(new Rect(x,y,1,1));
  const icon=row.addImage(art.getImage());icon.imageSize=new Size(16,16);
}
let hasHeader=false;
function widgetTheme(preference){widgetAppearance=['light','dark'].includes(preference)?preference:'system';const dark=preference==='dark'||preference!=='light'&&typeof Device!=='undefined'&&Device.isUsingDarkAppearance();if(dark)Object.assign(C,DARK_COLORS);w.backgroundColor=widgetColor(C.paper);header();w.addSpacer(2);hasHeader=true;}
try{
  const db=load();widgetTheme(db.settings?.theme);const today=ymd(new Date());
  const tasks=db.tasks.filter(t=>t&&valid(t.due)&&!quotaFull(t,today)).sort((a,b)=>a.due.localeCompare(b.due)||String(a.time||'').localeCompare(String(b.time||''))||String(a.name).localeCompare(String(b.name)));
  const count=tasks.filter(t=>t.mode==='quota'?t.start<=today&&!quotaFull(t,today):t.due<=today).length;
  text(w,count?'今日 '+count+' 件待完成':'今日小事',small?16:19,C.ink,true);
  w.addSpacer(8);
  if(db.missing||!tasks.length){
    w.addSpacer();text(w,db.missing?'请先打开主程序':'暂时没有任务',13,C.green,true);w.addSpacer(4);text(w,'慢慢来，照顾好生活。',10,C.muted);w.addSpacer();
  }else{
    for(const t of tasks.slice(0,maxRows)){
      const remaining=days(today,t.due),p=progress(t,today),color=remaining<0?C.red:remaining===0||p>=.8?C.amber:C.green;
      const row=w.addStack();row.centerAlignContent();
      if(!small&&(t.mode!=='quota'||t.start<=today)&&!quotaFull(t,today)&&t.id&&t.occ&&db.settings&&db.settings.owner){const checkbox=row.addImage(completionBox());checkbox.imageSize=new Size(20,20);checkbox.url=completionURL(t,db);row.addSpacer(6);}
      text(row,t.name||'未命名任务',small?11:13,C.ink,true);row.addSpacer(4);
      text(row,t.mode==='quota'?quotaCount(t,today)+'/'+t.quotaTarget+'次':remaining<0?'逾'+(-remaining)+'天':remaining===0?'今日':remaining===1?'明日':remaining+'天',small?10:11,color,true);
      w.addSpacer(3);
      const img=w.addImage(t.mode==='quota'?dots(t,today):bar(t.mode==='once'?(remaining<=0?1:0):p,color));img.imageSize=new Size(t.mode==='quota'?110:small?110:250,t.mode==='quota'?9:5);img.leftAlignImage();
      w.addSpacer(small?6:8);
    }
    w.addSpacer();
    const more=Math.max(0,tasks.length-maxRows);text(w,more?'另有 '+more+' 件 · 点击查看':small?'点开主程序完成':'方框完成 · 将打开主程序',10,C.muted);
  }
}catch(e){if(!hasHeader)widgetTheme();text(w,'无法读取任务数据',14,C.red,true);w.addSpacer(5);text(w,String(e),10,C.muted);w.addSpacer();text(w,'点击打开主程序',10,C.muted);}
if(config.runsInWidget){Script.setWidget(w);}else if(small){await w.presentSmall();}else if(large){await w.presentLarge();}else{await w.presentMedium();}
Script.complete();

// Little Days installer v1.2 — MIT. Run this short script inside Scriptable.
// Installs the pinned main/widget pair; task data is never touched.
const LD_REVISION='6c9c712b8329991365ed4c63810f850433c9dc0f';
const LD_LENGTH=2165066;
const LD_VERSION='1.14.1';
const LD_WIDGET_LENGTH=8420;
const LD_WIDGET_VERSION='1.6.1';
async function installLittleDays(){
 try{
  const prompt=new Alert();
  prompt.title='Little Days 安装器 v1.2';
  prompt.message='一起安装 / 更新主程序和小组件，自动关联名称。更新时保持原脚本名称；已有代码会备份，任务数据不受影响。';
  prompt.addTextField('主程序名称（不含 .js）','Little Days');
  prompt.addTextField('小组件名称（不含 .js）','Little Days Widget');
  prompt.addAction('下载并安装');prompt.addCancelAction('取消');
  if(await prompt.presentAlert()<0)return;
  const names=[0,1].map(i=>prompt.textFieldValue(i).trim().replace(/\.js$/i,''));
  if(names.some(name=>!name||name.length>80||/[\\/\r\n]/.test(name)||name==='.'||name==='..'))throw Error('请填写有效的脚本名称，不要包含路径。');
  if(names[0].normalize('NFKC').toLocaleLowerCase()===names[1].normalize('NFKC').toLocaleLowerCase())throw Error('主程序和小组件须使用不同名称。');
  const entries=[{file:'LittleDays.js',name:names[0],length:LD_LENGTH,header:'// Little Days v'+LD_VERSION+' — Scriptable Edition.'},{file:'LittleDays-Widget.js',name:names[1],length:LD_WIDGET_LENGTH,header:'// Little Days Widget v'+LD_WIDGET_VERSION+' —'}];
  const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
  // Download and validate BOTH scripts before replacing either one.
  for(const entry of entries){
   const request=new Request('https://raw.githubusercontent.com/wu0337/littledays/'+LD_REVISION+'/'+entry.file);
   request.timeoutInterval=60;entry.source=await request.loadString();
   if(request.response?.statusCode!==200)throw Error(entry.name+' 下载失败，请检查网络后重试。');
   if(entry.source.length!==entry.length||!entry.source.startsWith(entry.header)||!entry.source.trimEnd().endsWith('Script.complete();'))throw Error(entry.name+' 下载的代码不完整，原脚本未修改。请换个网络后重试。');
   try{new AsyncFunction(entry.source);}catch(error){throw Error(entry.name+' 语法检查未通过，原脚本未修改：'+String(error));}
  }
  const widget=entries[1],binding=/^const MAIN_SCRIPT = .*;$/m;
  if(!binding.test(widget.source))throw Error('小组件的主程序关联标记缺失，原脚本未修改。');
  widget.source=widget.source.replace(binding,()=> 'const MAIN_SCRIPT = '+JSON.stringify(names[0])+';');
  new AsyncFunction(widget.source);
  // Non-iCloud scripts can live in the app-group library, outside local documents.
  // Use the running installer's real directory, never guess from documentsDirectory().
  const current=String(module.filename||'');
  if(!current.startsWith('/')||current.lastIndexOf('/')<1)throw Error('无法确认当前脚本库位置，请先保存安装器，再在 Scriptable 中运行。');
  const directory=current.slice(0,current.lastIndexOf('/'));
  let fm=FileManager.local();
  try{const cloud=FileManager.iCloud();if(cloud.isFileStoredIniCloud(current))fm=cloud;}catch(_){}
  if(!fm.fileExists(directory))throw Error('当前脚本库目录不可用，请在 Scriptable App 中运行安装器。');
  // Capture and back up both existing scripts before writing either replacement.
  for(const entry of entries){
   entry.path=fm.joinPath(directory,entry.name+'.js');
   const exists=fm.fileExists(entry.path);if(exists)await fm.downloadFileFromiCloud(entry.path);
   entry.previous=exists?fm.readString(entry.path):null;
   if(entry.previous!==null)fm.writeString(entry.path+'.previous',entry.previous);
  }
  try{
   for(const entry of entries){entry.written=true;fm.writeString(entry.path,entry.source);if(fm.readString(entry.path)!==entry.source)throw Error(entry.name+' 保存校验失败');}
  }catch(error){
   const failures=[];
   for(const entry of entries.slice().reverse())if(entry.written){
    try{if(entry.previous!==null){fm.writeString(entry.path,entry.previous);if(fm.readString(entry.path)!==entry.previous)throw Error('恢复校验失败');}else if(fm.fileExists(entry.path))fm.remove(entry.path);}
    catch(_){failures.push(entry.name);}
   }
   throw Error(failures.length?'保存失败，部分恢复未完成：'+failures.join('、')+'。请使用同目录的 .js.previous 备份。'+String(error):'保存失败，已撤销本次写入，原有脚本已保留。'+String(error));
  }
  const done=new Alert();done.title='安装完成';
  done.message='主程序：'+names[0]+'（v'+LD_VERSION+'）\n小组件：'+names[1]+'（v'+LD_WIDGET_VERSION+'）\n\n先打开主程序一次。再在桌面添加 Scriptable 小组件，并在编辑小组件时选择「'+names[1]+'」。';
  done.addAction('打开主程序');done.addCancelAction('稍后');
  entries.forEach(entry=>console.log('Little Days installed: '+entry.path));
  if(await done.presentAlert()===0)Safari.open('scriptable:///run?scriptName='+encodeURIComponent(names[0]));
 }catch(error){
  const alert=new Alert();alert.title='未完成安装';alert.message=String(error);alert.addAction('好');await alert.presentAlert();
 }
}
await installLittleDays();
Script.complete();

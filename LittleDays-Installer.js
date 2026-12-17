// Little Days installer v1.1 — MIT. Run this short script inside Scriptable.
// Downloads one pinned, complete offline script; task data is never touched.
const LD_REVISION='6c9c712b8329991365ed4c63810f850433c9dc0f';
const LD_LENGTH=2165066;
const LD_VERSION='1.14.1';
async function installLittleDays(){
 try{
  const prompt=new Alert();
  prompt.title='Little Days 安装器 v1.1';
  prompt.message='直接下载完整主程序，避免长代码复制不全。更新时填写原脚本名称；已有代码会备份，任务数据不受影响。';
  prompt.addTextField('脚本名称（不含 .js）','Little Days');
  prompt.addAction('下载并安装');prompt.addCancelAction('取消');
  if(await prompt.presentAlert()<0)return;
  const name=prompt.textFieldValue(0).trim().replace(/\.js$/i,'');
  if(!name||name.length>80||/[\\/\r\n]/.test(name))throw Error('请填写有效的脚本名称，不要包含路径。');
  const request=new Request('https://raw.githubusercontent.com/wu0337/littledays/'+LD_REVISION+'/LittleDays.js');
  request.timeoutInterval=60;
  const source=await request.loadString();
  if(request.response?.statusCode!==200)throw Error('下载失败，请检查网络后重试。');
  if(source.length!==LD_LENGTH||!source.startsWith('// Little Days v'+LD_VERSION+' — Scriptable Edition.')||!source.trimEnd().endsWith('Script.complete();')){
   throw Error('下载的代码不完整，原脚本未修改。请换个网络后重试。');
  }
  // Parse with Scriptable's own engine without executing any downloaded code.
  const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
  try{new AsyncFunction(source);}catch(error){throw Error('代码语法检查未通过，原脚本未修改：'+String(error));}
  // Non-iCloud scripts can live in the app-group library, outside local documents.
  // Use the running installer's real directory, never guess from documentsDirectory().
  const current=String(module.filename||'');
  if(!current.startsWith('/')||current.lastIndexOf('/')<1)throw Error('无法确认当前脚本库位置，请先保存安装器，再在 Scriptable 中运行。');
  const directory=current.slice(0,current.lastIndexOf('/'));
  let fm=FileManager.local();
  try{const cloud=FileManager.iCloud();if(cloud.isFileStoredIniCloud(current))fm=cloud;}catch(_){}
  if(!fm.fileExists(directory))throw Error('当前脚本库目录不可用，请在 Scriptable App 中运行安装器。');
  const target=fm.joinPath(directory,name+'.js'),exists=fm.fileExists(target);
  if(exists)await fm.downloadFileFromiCloud(target);
  const previous=exists?fm.readString(target):null;
  if(previous!==null)fm.writeString(target+'.previous',previous);
  try{
   fm.writeString(target,source);
   if(fm.readString(target)!==source)throw Error('保存校验失败');
  }catch(error){
   if(previous!==null){try{fm.writeString(target,previous);}catch(_){} }
   throw Error('保存失败；如需恢复，请使用同目录的 .js.previous 备份。'+String(error));
  }
  const done=new Alert();done.title='安装完成';
  done.message='已将 v'+LD_VERSION+' 保存到当前脚本库，名称为「'+name+'」。返回列表后如未立即出现，可下拉刷新。';
  done.addAction('打开主程序');done.addCancelAction('稍后');
  console.log('Little Days installed: '+target);
  if(await done.presentAlert()===0)Safari.open('scriptable:///run?scriptName='+encodeURIComponent(name));
 }catch(error){
  const alert=new Alert();alert.title='未完成安装';alert.message=String(error);alert.addAction('好');await alert.presentAlert();
 }
}
await installLittleDays();
Script.complete();

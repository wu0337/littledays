// Little Days installer — MIT. Run this short script inside Scriptable.
// Downloads one pinned, complete offline script; task data is never touched.
const LD_REVISION='6c9c712b8329991365ed4c63810f850433c9dc0f';
const LD_LENGTH=2165066;
const LD_VERSION='1.14.1';
async function installLittleDays(){
 try{
  const prompt=new Alert();
  prompt.title='安装 / 更新 Little Days';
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
  const stores=[{label:'本机',fm:FileManager.local()}];
  try{stores.push({label:'iCloud',fm:FileManager.iCloud()});}catch(_){}
  for(const store of stores){store.path=store.fm.joinPath(store.fm.documentsDirectory(),name+'.js');}
  const existing=stores.filter(store=>store.fm.fileExists(store.path));
  let store=existing.length===1?existing[0]:stores[0];
  if(existing.length!==1&&stores.length>1){
   const choice=new Alert();choice.title='保存位置';
   choice.message='选择 Scriptable 当前使用的位置。若两处都有同名脚本，只更新你选中的一处。';
   stores.forEach(item=>choice.addAction(item.label+(item.fm.fileExists(item.path)?'（已有脚本）':'')));
   choice.addCancelAction('取消');const index=await choice.presentAlert();if(index<0)return;store=stores[index];
  }
  const fm=store.fm,target=store.path,exists=fm.fileExists(target);
  if(exists&&store.label==='iCloud')await fm.downloadFileFromiCloud(target);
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
  done.message='已安装 v'+LD_VERSION+'，请回到 Scriptable 点击「'+name+'」运行。完整代码以 Script.complete(); 结束。';
  done.addAction('好');await done.presentAlert();
 }catch(error){
  const alert=new Alert();alert.title='未完成安装';alert.message=String(error);alert.addAction('好');await alert.presentAlert();
 }
}
await installLittleDays();
Script.complete();

const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),installer=fs.readFileSync(path.join(root,'LittleDays-Installer.js'),'utf8'),source=fs.readFileSync(path.join(root,'LittleDays.js'),'utf8'),widget=fs.readFileSync(path.join(root,'LittleDays-Widget.js'),'utf8');
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;new AsyncFunction(installer);
async function check({main=source,companion=widget,failSave='',cloud=false,noLibrary=false,newPair=false,names=['Little Days','Little Days Widget']}={}){
 const directory=cloud?'/cloud/Scriptable':'/app-group/Scriptable',targets=names.map(name=>directory+'/'+name+'.js'),old=['old incomplete main','old widget'];
 const files=new Map([['/local/Little Days.js','ORPHAN IN WRONG DIRECTORY'],['/local/LittleDays/data.json','PRIVATE TASK DATA']]);
 if(!newPair)targets.forEach((target,i)=>files.set(target,old[i]));
 const opened=[],downloads=[],requests=[],alerts=[];let writes=0,failed=false;
 function manager(){return {joinPath:(a,b)=>a+'/'+b,fileExists:p=>files.has(p)||!noLibrary&&p===directory,isFileStoredIniCloud:p=>cloud&&p.startsWith('/cloud/'),readString:p=>files.get(p),async downloadFileFromiCloud(p){downloads.push(p);},remove:p=>files.delete(p),writeString(p,s){writes++;if(p===failSave&&!failed){failed=true;files.set(p,'partial');throw Error('disk error');}files.set(p,s);}};}
 class Alert{constructor(){this.message='';alerts.push(this);}addTextField(){}textFieldValue(i){return names[i];}addAction(){}addCancelAction(){}async presentAlert(){return 0;}}
 class Request{constructor(url){assert.match(url,/raw\.githubusercontent\.com\/wu0337\/littledays\/[a-f0-9]{40}\/LittleDays(?:-Widget)?\.js$/);requests.push(url);this.widget=url.endsWith('LittleDays-Widget.js');this.response={statusCode:200};}async loadString(){return this.widget?companion:main;}}
 const ctx=vm.createContext({Alert,Request,FileManager:{local:manager,iCloud:manager},module:{filename:directory+'/安装器.js'},Safari:{open:url=>opened.push(url)},console:{log(){}},Script:{complete(){}}});
 await vm.runInContext('(async()=>{'+installer+'})()',ctx);
 assert.equal(files.get('/local/LittleDays/data.json'),'PRIVATE TASK DATA');assert.equal(files.get('/local/Little Days.js'),'ORPHAN IN WRONG DIRECTORY');
 return {files,alerts,writes,targets,old,opened,downloads,requests};
}
(async()=>{
 const good=await check();assert.equal(good.requests.length,2);assert.equal(good.files.get(good.targets[0]),source);assert.equal(good.files.get(good.targets[1]),widget.replace(/^const MAIN_SCRIPT = .*;$/m,'const MAIN_SCRIPT = "Little Days";'));
 good.targets.forEach((target,i)=>assert.equal(good.files.get(target+'.previous'),good.old[i]));assert.equal(good.alerts.at(-1).title,'安装完成');assert.deepEqual(good.opened,['scriptable:///run?scriptName=Little%20Days']);
 const custom=await check({names:['我的日常 $生活','我的小组件']});assert.match(custom.files.get(custom.targets[1]),/const MAIN_SCRIPT = "我的日常 \$生活";/);new AsyncFunction(custom.files.get(custom.targets[1]));assert.match(custom.opened[0],/scriptName=%/);
 const inCloud=await check({cloud:true});assert.equal(inCloud.files.get(inCloud.targets[0]),source);assert.deepEqual(inCloud.downloads,inCloud.targets);
 const unavailable=await check({noLibrary:true});assert.equal(unavailable.writes,0);assert.match(unavailable.alerts.at(-1).message,/目录不可用/);
 const cut=await check({main:source.slice(0,-500)});assert.equal(cut.writes,0);assert.match(cut.alerts.at(-1).message,/不完整/);
 const cutWidget=await check({companion:widget.slice(0,-100)});assert.equal(cutWidget.writes,0);assert.equal(cutWidget.files.get(cutWidget.targets[0]),cutWidget.old[0]);
 const brace=source.indexOf('{'),broken=source.slice(0,brace)+' '+source.slice(brace+1);const badSyntax=await check({main:broken});assert.equal(badSyntax.writes,0);assert.match(badSyntax.alerts.at(-1).message,/语法检查/);
 const local='/app-group/Scriptable/';
 for(const file of ['Little Days.js','Little Days Widget.js']){const failed=await check({failSave:local+file});failed.targets.forEach((target,i)=>assert.equal(failed.files.get(target),failed.old[i]));assert.match(failed.alerts.at(-1).message,/已撤销/);assert.equal(failed.opened.length,0);}
 const freshFailure=await check({newPair:true,failSave:local+'Little Days Widget.js'});assert.ok(freshFailure.targets.every(target=>!freshFailure.files.has(target)));
 const duplicate=await check({names:['Little Days','little days']});assert.equal(duplicate.requests.length,0);assert.equal(duplicate.writes,0);assert.match(duplicate.alerts.at(-1).message,/不同名称/);
 console.log('PASS: combined installer validates both downloads first, binds custom main names, uses actual libraries, backs up/restores both scripts, cleans failed new installs and preserves task data.');
})().catch(e=>{console.error(e);process.exitCode=1;});

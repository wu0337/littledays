const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),installer=fs.readFileSync(path.join(root,'LittleDays-Installer.js'),'utf8'),source=fs.readFileSync(path.join(root,'LittleDays.js'),'utf8');
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;new AsyncFunction(installer);
async function check(download,{failSave=false,cloud=false,noLibrary=false}={}){
 const directory=cloud?'/cloud/Scriptable':'/app-group/Scriptable',target=directory+'/Little Days.js',previous='old incomplete script',files=new Map([[target,previous],['/local/Little Days.js','ORPHAN IN WRONG DIRECTORY'],['/local/LittleDays/data.json','PRIVATE TASK DATA']]);
 const opened=[],downloads=[];
 const alerts=[];let writes=0,failed=false;
 function manager(folder){return {documentsDirectory:()=>folder,joinPath:(a,b)=>a+'/'+b,fileExists:p=>files.has(p)||!noLibrary&&p===directory,isFileStoredIniCloud:p=>cloud&&p.startsWith('/cloud/'),readString:p=>files.get(p),async downloadFileFromiCloud(p){downloads.push(p);},writeString(p,s){writes++;if(failSave&&p===target&&!failed){failed=true;files.set(p,'partial');throw Error('disk error');}files.set(p,s);}};}
 class Alert{constructor(){this.message='';alerts.push(this);}addTextField(){}textFieldValue(){return 'Little Days';}addAction(){}addCancelAction(){}async presentAlert(){return 0;}}
 class Request{constructor(url){assert.match(url,/raw\.githubusercontent\.com\/wu0337\/littledays\/[a-f0-9]{40}\/LittleDays\.js$/);this.response={statusCode:200};}async loadString(){return download;}}
 const ctx=vm.createContext({Alert,Request,FileManager:{local:()=>manager('/local'),iCloud:()=>manager('/cloud')},module:{filename:directory+'/安装器.js'},Safari:{open:url=>opened.push(url)},console:{log(){}},Script:{complete(){}}});
 await vm.runInContext('(async()=>{'+installer+'})()',ctx);assert.equal(files.get('/local/LittleDays/data.json'),'PRIVATE TASK DATA');assert.equal(files.get('/local/Little Days.js'),'ORPHAN IN WRONG DIRECTORY');return {files,alerts,writes,target,previous,opened,downloads};
}
(async()=>{
 const good=await check(source);assert.equal(good.files.get(good.target),source);assert.equal(good.files.get(good.target+'.previous'),good.previous);assert.equal(good.alerts.at(-1).title,'安装完成');assert.deepEqual(good.opened,['scriptable:///run?scriptName=Little%20Days']);
 const inCloud=await check(source,{cloud:true});assert.equal(inCloud.files.get(inCloud.target),source);assert.deepEqual(inCloud.downloads,[inCloud.target]);
 const unavailable=await check(source,{noLibrary:true});assert.equal(unavailable.writes,0);assert.match(unavailable.alerts.at(-1).message,/目录不可用/);
 const cut=await check(source.slice(0,source.length-500));assert.equal(cut.files.get(cut.target),cut.previous);assert.equal(cut.writes,0);assert.match(cut.alerts.at(-1).message,/不完整/);
 const brace=source.indexOf('{'),broken=source.slice(0,brace)+' '+source.slice(brace+1);assert.equal(broken.length,source.length);const badSyntax=await check(broken);assert.equal(badSyntax.writes,0);assert.match(badSyntax.alerts.at(-1).message,/语法检查/);
 const failed=await check(source,{failSave:true});assert.equal(failed.files.get(failed.target),failed.previous);assert.equal(failed.files.get(failed.target+'.previous'),failed.previous);assert.match(failed.alerts.at(-1).message,/保存失败/);
 console.log('PASS: short installer validates complete/syntax-correct downloads before writes, uses the actual app-group/iCloud library, opens the installed script, rejects unavailable folders, restores failed writes and preserves task data.');
})().catch(e=>{console.error(e);process.exitCode=1;});

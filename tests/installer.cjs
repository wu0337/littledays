const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),installer=fs.readFileSync(path.join(root,'LittleDays-Installer.js'),'utf8'),source=fs.readFileSync(path.join(root,'LittleDays.js'),'utf8');
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;new AsyncFunction(installer);
async function check(download,{failSave=false}={}){
 const target='/local/Little Days.js',previous='old incomplete script',files=new Map([[target,previous],['/local/LittleDays/data.json','PRIVATE TASK DATA']]);
 const alerts=[];let writes=0,failed=false;
 function manager(folder){return {documentsDirectory:()=>folder,joinPath:(a,b)=>a+'/'+b,fileExists:p=>files.has(p),readString:p=>files.get(p),async downloadFileFromiCloud(){},writeString(p,s){writes++;if(failSave&&p===target&&!failed){failed=true;files.set(p,'partial');throw Error('disk error');}files.set(p,s);}};}
 class Alert{constructor(){this.message='';alerts.push(this);}addTextField(){}textFieldValue(){return 'Little Days';}addAction(){}addCancelAction(){}async presentAlert(){return 0;}}
 class Request{constructor(url){assert.match(url,/raw\.githubusercontent\.com\/wu0337\/littledays\/[a-f0-9]{40}\/LittleDays\.js$/);this.response={statusCode:200};}async loadString(){return download;}}
 const ctx=vm.createContext({Alert,Request,FileManager:{local:()=>manager('/local'),iCloud:()=>manager('/cloud')},Script:{complete(){}}});
 await vm.runInContext('(async()=>{'+installer+'})()',ctx);assert.equal(files.get('/local/LittleDays/data.json'),'PRIVATE TASK DATA');return {files,alerts,writes,target,previous};
}
(async()=>{
 const good=await check(source);assert.equal(good.files.get(good.target),source);assert.equal(good.files.get(good.target+'.previous'),good.previous);assert.equal(good.alerts.at(-1).title,'安装完成');
 const cut=await check(source.slice(0,source.length-500));assert.equal(cut.files.get(cut.target),cut.previous);assert.equal(cut.writes,0);assert.match(cut.alerts.at(-1).message,/不完整/);
 const brace=source.indexOf('{'),broken=source.slice(0,brace)+' '+source.slice(brace+1);assert.equal(broken.length,source.length);const badSyntax=await check(broken);assert.equal(badSyntax.writes,0);assert.match(badSyntax.alerts.at(-1).message,/语法检查/);
 const failed=await check(source,{failSave:true});assert.equal(failed.files.get(failed.target),failed.previous);assert.equal(failed.files.get(failed.target+'.previous'),failed.previous);assert.match(failed.alerts.at(-1).message,/保存失败/);
 console.log('PASS: short installer validates complete/syntax-correct downloads before writes, backs up scripts, restores failed writes and preserves task data.');
})().catch(e=>{console.error(e);process.exitCode=1;});

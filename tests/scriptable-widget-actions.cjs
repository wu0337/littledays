const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const source=fs.readFileSync(path.join(__dirname,'../LittleDays.js'),'utf8'),widget=fs.readFileSync(path.join(__dirname,'../LittleDays-Widget.js'),'utf8');
const link=widget.slice(widget.indexOf('function completionURL('),widget.indexOf('function completionBox('));
const urls=vm.createContext({w:{url:'scriptable:///run?scriptName=Little%20Days'}});vm.runInContext(link,urls);
const url=new URL(vm.runInContext("completionURL({id:'task & 1',occ:'cycle 1'},{settings:{owner:'my-owner'}})",urls));
assert.equal(url.searchParams.get('ld_task'),'task & 1');assert.equal(url.searchParams.get('ld_occ'),'cycle 1');assert.equal(url.searchParams.get('ld_owner'),'my-owner');
const action=source.slice(source.indexOf('// Checkbox links launch this single writer'),source.indexOf('// Store the host-generated main-script URL'));
async function launch(query){let calls=0;const ctx=vm.createContext({args:{queryParameters:query},db:{tasks:[{id:'task',occ:'occ'}],settings:{owner:'mine'},deleted:[]},async handle(name,v){calls++;assert.equal(name,'complete');assert.equal(v.occ,'occ');return {message:'done'};}});const result=await vm.runInContext('(async()=>{'+action+';return {message:widgetLaunchMessage,warning:widgetLaunchWarning}})()',ctx);return {calls,...result};}
let disk='original',writes=0;
const persistLine=source.split('\n').find(l=>l.startsWith('function persist()'));
const storage=vm.createContext({durableRaw:'original',db:{tasks:[]},path:'current',backupPath:'previous',fm:{fileExists(){return true;},readString(){return disk;},writeString(p,value){writes++;if(p==='current')disk=value;}}});vm.runInContext(persistLine,storage);
vm.runInContext('persist()',storage);assert.equal(writes,2);disk='widget changed';assert.throws(()=>vm.runInContext('persist()',storage),/其他页面更新/);assert.equal(disk,'widget changed');assert.equal(writes,2);
(async()=>{let r=await launch({ld_action:'complete',ld_task:'task',ld_occ:'occ',ld_owner:'mine'});assert.equal(r.calls,1);r=await launch({ld_action:'complete',ld_task:'task',ld_occ:'old',ld_owner:'mine'});assert.equal(r.calls,0);r=await launch({ld_action:'complete',ld_task:'task',ld_occ:'occ',ld_owner:'foreign'});assert.equal(r.calls,0);assert.ok(r.warning);console.log('PASS: Scriptable widget handoff URL, owner/occurrence guards and stale-page write refusal.');})().catch(e=>{console.error(e);process.exit(1);});

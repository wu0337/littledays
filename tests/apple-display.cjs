const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const source=fs.readFileSync(path.join(__dirname,'../LittleDays.js'),'utf8');
const helpers=source.slice(0,source.indexOf('const fm=FileManager.local()'));
const readers=source.slice(source.indexOf('async function currentSceneLocation()'),source.indexOf('function demo()'));
let reads=0,writes=0;
const rows=[{identifier:'owned',notes:'[LittleDays:owner:occ]',title:'own'},{identifier:'foreign',notes:'[LittleDays:other:occ]',title:'other',dueDate:new Date(2026,11,15,9,5),dueDateIncludesTime:true,calendar:{title:'other list'}},{identifier:'undated',title:'inbox'},{identifier:'complete',title:'old',isCompleted:true}];
const ctx=vm.createContext({Reminder:{allIncomplete:async()=>{reads++;return rows;},save(){writes++;}},Location:{setAccuracyToKilometer(){},current:async()=>({latitude:31,longitude:121})}});
vm.runInContext(helpers+"\nlet db=fresh();db.settings.owner='owner';\n"+readers,ctx);
(async()=>{
 let result=await vm.runInContext('reminderEvents()',ctx);assert.equal(result.length,0);assert.equal(reads,0);
 vm.runInContext('db.settings.showReminders=true',ctx);result=await vm.runInContext('reminderEvents()',ctx);assert.equal(result.length,2);assert.equal(result[0].title,'other');assert.equal(result[0].time,'09:05');assert.equal(result[1].due,null);assert.equal(writes,0);
 console.log('PASS: opt-in other-reminder reading, foreign owner visibility, owned/completed exclusion, undated rows and no writes/list creation.');
})().catch(e=>{console.error(e);process.exitCode=1;});

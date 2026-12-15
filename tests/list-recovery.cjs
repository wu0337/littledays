const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const s=fs.readFileSync(require('path').join(__dirname,'../LittleDays.js'),'utf8');
const block=s.slice(s.indexOf('function marker('),s.indexOf('async function syncReminders('));
let lists=[],created=0,saves=0,rows=[];
const ctx=vm.createContext({db:{settings:{owner:'mine',listId:'stale'}},persist(){saves++;},Calendar:{async forReminders(){return lists;},async createForReminders(name){created++;return {identifier:'new',allowsContentModifications:true};}},Reminder:{async allIncomplete(ls){return rows.filter(r=>ls.some(l=>l.identifier===r.list)&&!r.isCompleted);},async allCompleted(ls){return rows.filter(r=>ls.some(l=>l.identifier===r.list)&&r.isCompleted);}}});
vm.runInContext(block,ctx);const run=s=>vm.runInContext(s,ctx);
(async()=>{
 lists=[{identifier:'renamed',allowsContentModifications:true}];rows=[{list:'renamed',notes:'[LittleDays:mine:occ]',isCompleted:true}];
 assert.equal((await run('getList()')).identifier,'renamed');assert.equal(run('db.settings.listId'),'renamed');assert.equal(created,0);assert.equal(saves,1);
 run("db.settings.listId='stale'");rows=[{list:'renamed',notes:'[LittleDays:foreign:occ]'}];
 await assert.rejects(run('getList()'),/修复提醒列表/);assert.equal(created,0);
 assert.equal((await run('getList(true)')).identifier,'new');assert.equal(created,1);
 run("db.settings.listId='stale'");lists.push({identifier:'second',allowsContentModifications:true});rows=[{list:'renamed',notes:'[LittleDays:mine:a]'},{list:'second',notes:'[LittleDays:mine:b]'}];
 await assert.rejects(run('getList(true)'),/多个/);assert.equal(created,1);
 lists=[{identifier:'read-only',allowsContentModifications:false}];rows=[{list:'read-only',notes:'[LittleDays:mine:a]'}];await assert.rejects(run('getList()'),/暂不可用/);
 console.log('PASS: stale list ID recovery by owned records, foreign/read-only isolation, explicit rebuild and ambiguity protection.');
})().catch(e=>{console.error(e);process.exit(1);});

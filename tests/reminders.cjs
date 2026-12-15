// Run the actual sync/actions against scoped in-memory Scriptable adapters.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const source = fs.readFileSync(require('node:path').join(__dirname,'../LittleDays.js'),'utf8');
const helpers = source.slice(0,source.indexOf('const fm=FileManager.local()'));
const sync = source.slice(source.indexOf('function marker('),source.indexOf('function localDateTime('));
const actions = source.slice(source.indexOf('function demo()'),source.indexOf('// Optional headless mode:'));
const rows = [], queries = [];
let fail = false;
class Reminder {
  constructor(){this.identifier='new-'+Math.random();this.isCompleted=false;this.notes='';rows.push(this);}
  remove(){if(fail)throw Error('Permission unavailable');this.removed=true;}
  save(){this.saved=true;}
  static inLists(lists){return rows.filter(r=>!r.removed&&lists.some(l=>l.identifier===r.calendar.identifier));}
  static async allIncomplete(lists){return this.inLists(lists).filter(r=>!r.isCompleted);}
  static async allCompleted(lists){queries.push('completed');return this.inLists(lists).filter(r=>r.isCompleted&&r.dueDate.getFullYear()>=2023);}
  static async completedDueBetween(a,b,lists){return this.inLists(lists).filter(r=>r.isCompleted&&r.dueDate>=a&&r.dueDate<b);}
  static async allDueBetween(a,b,lists){queries.push(a.getFullYear());return this.inLists(lists).filter(r=>r.dueDate>=a&&r.dueDate<b);}
}
const list={identifier:'dedicated',allowsContentModifications:true};
const ctx = vm.createContext({Reminder,Calendar:{forReminders:async()=>[list]},persist(){},console});
vm.runInContext(helpers+'\nvar db=fresh();db.settings={reminders:true,calendar:false,listId:"dedicated",owner:"mine"};\n'+sync+'\n'+actions,ctx);
const run=code=>vm.runInContext(code,ctx);
function row(occ,{owner='mine',completed=false,due='2026-12-15',calendar=list,tag=true}={}){const r=new Reminder();r.notes=tag?'[LittleDays:'+owner+':'+occ+']':'';r.title='test';r.isCompleted=completed;r.dueDate=new Date(due+'T09:00:00');r.dueDateIncludesTime=true;r.calendar=calendar;return r;}
(async()=>{
  // Completed history is removed with no active tasks, including an old dated record.
  run('db.history=[{id:"h",occ:"old",due:"2020-01-31",name:"old",demo:false}]');
  const old=row('old',{completed:true,due:'2020-01-31'}), pending=row('old');
  const foreign=row('old',{owner:'other'}), untagged=row('old',{tag:false}), elsewhere=row('old',{calendar:{identifier:'other-list'}});
  await run('handle("deleteHistory",{id:"h"})');
  assert.ok(old.removed&&pending.removed);
  assert.ok(!foreign.removed&&!untagged.removed&&!elsewhere.removed);
  assert.ok(queries.includes(2020));
  assert.equal(run('db.tasks.length'),0);
  // Removing a previous completed occurrence does not delete or rewind its next cycle.
  run('db.tasks=[makeTask({name:"repeat",cat:"home",mode:"completion",n:1,unit:"week",due:"2026-12-15",time:"09:00"})];finishTask(db,db.tasks[0],new Date(2026,11,15),"local")');
  const next=run('db.tasks[0].occ'), previous=run('db.history[0].occ');
  const done=row(previous,{completed:true});
  await run('handle("deleteHistory",{id:db.history[0].id})');
  assert.ok(done.removed);
  assert.equal(run('db.tasks[0].occ'),next);
  assert.ok(rows.some(r=>!r.removed&&r.notes==='[LittleDays:mine:'+next+']'));
  // A task marked complete externally must be deleted, rather than resurrected.
  const active=rows.find(r=>!r.removed&&r.notes==='[LittleDays:mine:'+next+']');active.isCompleted=true;
  fail=true;
  const result=await run('handle("delete",{id:db.tasks[0].id})');
  assert.match(result.warning,/Permission unavailable/);
  assert.ok(run('db.deleted.includes('+JSON.stringify(next)+')'));
  assert.equal(run('db.tasks.length'),0);
  fail=false;
  await run('syncReminders()');
  assert.ok(active.removed);
  assert.equal(run('db.history.length'),0);
  // Retry remains safe and scoped.
  await run('syncReminders()');
  assert.ok(!foreign.removed&&!untagged.removed&&!elsewhere.removed);
  run('db.tasks=[makeTask({name:"保留任务",cat:"home",mode:"fixed",n:1,unit:"week",due:"2026-12-15",time:"09:00"})];db.history=[{id:"one",occ:"batch-a",name:"甲",due:"2026-12-15",demo:false},{id:"two",occ:"batch-b",name:"乙",due:"2020-01-31",demo:false},{id:"demo",occ:"demo-only",name:"示例",due:"2026-12-15",demo:true}]');
  const batchA=row('batch-a',{completed:true}),batchB=row('batch-b',{completed:true,due:'2020-01-31'}),demoOnly=row('demo-only');
  const current=run('db.tasks[0].occ');
  await run('handle("clearHistory",{})');
  assert.equal(run('db.history.length'),0);assert.equal(run('db.tasks[0].occ'),current);
  assert.ok(batchA.removed&&batchB.removed);assert.ok(!demoOnly.removed);
  assert.ok(!run('db.deleted.includes("demo-only")'));
  run('db.tasks=[makeTask({name:"周期计数",cat:"home",mode:"quota",n:1,unit:"week",due:ymd(),time:"09:00",quotaTarget:2})];db.history=[];db.deleted=[];db.deletedDue={}');
  await run('syncReminders()');let quotaOcc=run('db.tasks[0].occ');let quotaPending=rows.find(r=>!r.removed&&!r.isCompleted&&r.notes==='[LittleDays:mine:'+quotaOcc+']');assert.ok(quotaPending);
  await run('handle("complete",{id:db.tasks[0].id,occ:db.tasks[0].occ})');assert.equal(run('db.tasks[0].quotaDone'),1);assert.ok(quotaPending.isCompleted);const secondOcc=run('db.tasks[0].occ');assert.notEqual(secondOcc,quotaOcc);
  quotaPending=rows.find(r=>!r.removed&&!r.isCompleted&&r.notes==='[LittleDays:mine:'+secondOcc+']');assert.ok(quotaPending);quotaPending.isCompleted=true;quotaPending.completionDate=new Date();await run('syncReminders()');assert.equal(run('db.tasks[0].quotaDone'),2);const fullOcc=run('db.tasks[0].occ');assert.ok(!rows.some(r=>!r.removed&&!r.isCompleted&&r.notes==='[LittleDays:mine:'+fullOcc+']'));
  await run('syncReminders()');assert.equal(run('db.tasks[0].quotaDone'),2);await run('handle("clearHistory",{})');assert.equal(run('db.tasks[0].quotaDone'),2);assert.ok(quotaPending.removed);
  console.log('PASS: real sync removes pending/completed/old records, preserves scope and next cycles, retries failures, prevents deleted completion pulls. iOS not emulated.');
})().catch(e=>{console.error(e);process.exitCode=1;});

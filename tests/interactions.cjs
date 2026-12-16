const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(path.join(__dirname, '../preview/index.html'), 'utf8');
const adapter = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const store = new Map();
let now = Date.now();
class Clock extends Date {constructor(...args) {super(...(args.length ? args : [now]));} static now() {return now;}}
const context = vm.createContext({window: {}, Date: Clock, TextDecoder, TextEncoder, localStorage: {
  getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value)
}});
vm.runInContext(adapter, context);
const request = context.window.previewRequest;
(async () => {
  const input = {name:'原任务',cat:'home',mode:'fixed',n:1,unit:'month',due:'2026-01-31',time:'09:00',notes:'保留备注'};
  let r = await request('saveTask', input);
  const original = JSON.stringify(r.db.tasks[0]);
  const task = r.db.tasks[0];
  r = await request('delete', {id:task.id});
  const undo = r.undo;
  assert.equal(r.db.tasks.length,0);
  assert.ok(r.db.deleted.includes(task.occ));
  assert.equal(undo.expires - now,5000);
  r = await request('restoreTask',{token:undo.token});
  assert.equal(JSON.stringify(r.db.tasks[0]),original);
  assert.ok(!r.db.deleted.includes(task.occ));
  await assert.rejects(request('restoreTask',{token:undo.token}),/撤销时间已过/);
  r = await request('delete',{id:task.id});
  now += 5001;
  await assert.rejects(request('restoreTask',{token:r.undo.token}),/撤销时间已过/);
  r = await request('saveTask', input);
  const first = r.db.tasks[0];
  r = await request('saveTask', {...input,name:'第二件'});
  const second = r.db.tasks.find(t => t.name === '第二件');
  const a = await request('delete',{id:first.id});
  const b = await request('delete',{id:second.id});
  await request('deleteCat',{id:'home'});
  await request('restoreTask',{token:a.undo.token});
  r = await request('restoreTask',{token:b.undo.token});
  assert.equal(r.db.tasks.length,2);
  assert.ok(r.db.tasks.every(t => t.cat !== 'home'));
  const tokens=[];
  for(let i=0;i<4;i++){r=await request('saveTask',{...input,cat:r.db.cats[0].id,name:'cap '+i});const freshTask=r.db.tasks.find(t=>t.name==='cap '+i);r=await request('delete',{id:freshTask.id});tokens.push(r.undo.token);now+=100;}
  assert.equal(r.db.undoDeletes.length,3);
  await assert.rejects(request('restoreTask',{token:tokens[0]}),/撤销时间已过/);
  r=await request('restoreTask',{token:tokens[3]});assert.ok(r.db.tasks.some(t=>t.name==='cap 3'));
  const ui = fs.readFileSync(path.join(__dirname,'../ui/interactions.js'),'utf8');
  const decision = ui.match(/function swipeDecision\(x,width\)\{[^\n]+/)[0];
  vm.runInContext(decision,context);
  assert.equal(vm.runInContext('swipeDecision(80,360).armed',context),false);
  assert.equal(vm.runInContext('swipeDecision(91,360).armed',context),true);
  assert.equal(vm.runInContext('swipeDecision(-200,360).side',context),'left');
  assert.equal(vm.runInContext('swipeDecision(20,360).open',context),false);
  console.log('PASS: undo exact task/anchor restoration, tombstones, timeout, replay, multiple deletes/category fallback, swipe thresholds.');
})().catch(e => {console.error(e);process.exitCode=1;});

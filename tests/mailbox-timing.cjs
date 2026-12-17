const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const code=fs.readFileSync(path.join(__dirname,'../ui/scene.js'),'utf8'),timers=[],classes=new Set();let motion=true;
 const svg={classList:{add(...names){names.forEach(n=>classes.add(n));},remove(...names){names.forEach(n=>classes.delete(n));}}};
 const ctx=vm.createContext({document:{querySelectorAll:()=>[svg]},sceneMotionAllowed:()=>motion,setTimeout(fn,ms){timers.push({fn,ms});},svg});
 vm.runInContext(code.slice(code.indexOf('const mailboxTiming='),code.indexOf('let sceneClock=')),ctx);const run=s=>vm.runInContext(s,ctx);
 async function advance(ms){const timer=timers.shift();assert.equal(timer.ms,ms);timer.fn();await Promise.resolve();await Promise.resolve();}
 run('beginMailboxReceipt(svg)');assert.ok(classes.has('mail-receiving'));assert.ok(!classes.has('mail-delivered'));
 const finished=run('mailboxSaved()');assert.ok(classes.has('mail-receiving'));
 await advance(80);assert.ok(classes.has('mail-closing'));assert.ok(!classes.has('mail-receiving'));assert.ok(!classes.has('mail-delivered'));
 await advance(260);assert.ok(classes.has('mail-delivered'));await advance(360);await finished;assert.equal(classes.size,0);
 // A newer letter cancels the previous receipt without closing the new letter's open door.
 const stale=run('mailboxSaved()');run('beginMailboxReceipt(svg)');await advance(80);await stale;assert.deepEqual([...classes],['mail-receiving']);assert.equal(timers.length,0);
 run('var first=beginMailboxReceipt(svg);var newer=beginMailboxReceipt(svg)');await run('mailboxSaved(first)');assert.equal(timers.length,0);assert.deepEqual([...classes],['mail-receiving']);
 motion=false;await run('mailboxSaved()');assert.equal(classes.size,0);assert.equal(timers.length,0);
 // When the browser exposes the real door transition, impact waits for its completion.
 motion=true;let resolveDoor;const door=new Promise(resolve=>{resolveDoor=resolve;});svg.querySelector=()=>({getBoundingClientRect(){},getAnimations:()=>[{finished:door}]});
 run('beginMailboxReceipt(svg)');const real=run('mailboxSaved()');await advance(80);assert.ok(!classes.has('mail-delivered'));assert.equal(timers.length,0);resolveDoor();for(let i=0;i<5;i++)await Promise.resolve();assert.ok(classes.has('mail-delivered'));await advance(360);await real;
 console.log('PASS: envelope ingress precedes closing, impact waits for the door transition, recovery and overlapping/static receipts are safe.');
})().catch(e=>{console.error(e);process.exitCode=1;});

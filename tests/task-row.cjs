// Exercise the persisted partial-completion path: keep the same row and light one existing dot.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const source=fs.readFileSync(path.join(__dirname,'../ui/interactions.js'),'utf8');
const functionSource=source.slice(source.indexOf('async function completeAnimated'),source.indexOf('async function deleteAnimated'));
(async()=>{
 let collapsed=0,preserved=false,settled=0,burst=0;
 const dots=Array.from({length:3},()=>({lit:false,classList:{toggle(k,v){if(k==='lit')dots[this.index].lit=v;},add(){},index:0}}));dots.forEach((dot,i)=>dot.classList.index=i);
 const status={textContent:''},classes={add(){},remove(){}},row={classList:classes,querySelectorAll:()=>dots,querySelector:key=>key==='.status'?status:{setAttribute(){}}};
 const button={disabled:false,isConnected:true,closest:()=>row,querySelector:()=>({textContent:''}),getBoundingClientRect:()=>({left:0,top:0,width:100,height:50})};
 const ctx=vm.createContext({page:'today',short:s=>s,db:{tasks:[{id:'q',occ:'old',mode:'quota',quotaDone:0,quotaTarget:3,start:'2026-12-16',due:'2026-12-22'}]},button,document:{querySelector:()=>null},quotaFull:t=>t.mode==='quota'&&t.quotaDone>=t.quotaTarget,burstAt(){burst++;},settle(){settled++;},collapseRow(){collapsed++;},reducedMotion:()=>true,wait:async()=>{},closeSwipes(){},ymd:()=> '2026-12-16',status:t=>t.quotaDone+'/3 次'});
 ctx.run=async(_,data,opts)=>{assert.equal(data.occ,ctx.db.tasks[0].occ);ctx.db.tasks[0]={...ctx.db.tasks[0],quotaDone:ctx.db.tasks[0].quotaDone+1,occ:'new-'+Math.random()};preserved=!!opts.preserveDOM;await opts.beforeRender();return {db:ctx.db};};
 vm.runInContext(functionSource,ctx);
 await vm.runInContext('completeAnimated(db.tasks[0],button)',ctx);assert.equal(preserved,true);assert.equal(collapsed,0);assert.equal(settled,1);assert.deepEqual(dots.map(d=>d.lit),[true,false,false]);assert.equal(status.textContent,'1/3 次');assert.equal(button.disabled,false);
 await vm.runInContext('completeAnimated(db.tasks[0],button)',ctx);assert.equal(collapsed,0);assert.deepEqual(dots.map(d=>d.lit),[true,true,false]);
 await vm.runInContext('completeAnimated(db.tasks[0],button)',ctx);assert.equal(preserved,false);assert.equal(collapsed,1);assert.equal(burst,3);
 console.log('PASS: two quota check-ins preserve the same row/dots; only the final check-in collapses it.');
})().catch(e=>{console.error(e);process.exitCode=1;});

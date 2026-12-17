const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
(async()=>{
 let markup='',saves=0,scroll=117,notes={open:true};const values={name:'草稿尚未保存',cat:'home',due:'2026-12-16',time:'10:37',mode:'quota',n:'2',unit:'week',quotaTarget:'4',notes:'保留备注',occ:'same-occ'};
 const form={closest:()=>({get scrollTop(){return scroll;},set scrollTop(v){scroll=v;}}),querySelector:()=>notes};
 const ctx=vm.createContext({editing:{id:'task',occ:'same-occ'},filter:'all',page:'today',db:{cats:[{id:'home',name:'居家'}]},PALETTE:['#123'],MODES:{once:'不重复',quota:'每周期多次'},UNITS:{week:'周'},$:(id)=>id==='taskForm'?form:null,FormData:class{*[Symbol.iterator](){yield* Object.entries(values);}},esc:String,ymd:()=> '2026-12-16',scheduleFields:()=>'',taskCategoryTags:id=>'selected-category:'+id,pixelSVG:()=>'',modal:s=>{markup=s;},preview(){},catEditor(){ctx.editing=null;markup='category-editor';},showToast(){}});
 ctx.run=async(a,v,opts)=>{assert.equal(a,'saveCat');assert.equal(opts.close,false);saves++;ctx.db.cats.push({id:'new-cat',name:v.name});return {db:ctx.db};};
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../ui/task-form.js'),'utf8'),ctx);const run=s=>vm.runInContext(s,ctx);ctx.catEditor=()=>{ctx.editing=null;markup='category-editor';};
 run('beginTaskCategory()');assert.equal(markup,'category-editor');run("returnTaskCategory('home')");assert.match(markup,/草稿尚未保存/);assert.match(markup,/value="quota" checked/);assert.match(markup,/value="4"/);assert.match(markup,/保留备注/);assert.equal(ctx.editing.id,'task');assert.equal(scroll,117);assert.equal(notes.open,true);
 run('beginTaskCategory()');await run("saveCategoryForm({name:' 居家 ',color:'#123',icon:'folder'})");assert.equal(saves,0);assert.equal(ctx.db.cats.length,1);assert.match(markup,/selected-category:home/);
 run('beginTaskCategory()');await run("saveCategoryForm({name:'新分类',color:'#123',icon:'folder'})");assert.equal(saves,1);assert.equal(ctx.db.cats.length,2);assert.match(markup,/selected-category:new-cat/);assert.equal(ctx.editing.id,'task');
 console.log('PASS: inline category creation shares one database, reuses duplicates and preserves the full unsaved task draft.');
})().catch(e=>{console.error(e);process.exitCode=1;});

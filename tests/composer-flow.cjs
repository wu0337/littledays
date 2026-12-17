const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const properties={},form={id:'taskForm',values:{name:'原任务',mode:'once'}},nodes={modal:{hidden:false},confirmLayer:{hidden:true},pickerLayer:{hidden:true}},body={style:{},dataset:{}};let answer=false,asks=0,closes=0;
 const document={body,documentElement:{style:{setProperty(k,v){properties[k]=v;}}},getElementById:id=>nodes[id],querySelector:()=>form,addEventListener(){}};
 const window={innerHeight:874,visualViewport:{height:538,addEventListener(){}},addEventListener(){}};
 const ctx=vm.createContext({window,document,$:id=>nodes[id],FormData:class{*[Symbol.iterator](){yield* Object.entries(form.values);}},ask:async()=>{asks++;return answer;},catColor:'#123',catIcon:'folder',closeModal(){closes++;}});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../ui/viewport.js'),'utf8'),ctx);const run=s=>vm.runInContext(s,ctx);
 run('window.appSetKeyboard(336,874)');assert.equal(properties['--visible-height'],'538px');assert.equal(properties['--keyboard-height'],'336px');assert.equal(body.dataset.keyboard,'true');
 window.innerHeight=538;run('window.appSetKeyboard(336,874)');assert.equal(properties['--visible-height'],'538px');
 window.innerHeight=874;window.visualViewport.height=874;run('window.appSetKeyboard(0,874)');assert.equal(properties['--visible-height'],'874px');assert.equal(body.dataset.keyboard,'false');
 run('rememberEditorBaseline()');form.values.name='未保存修改';await run('dismissEditor()');assert.equal(asks,1);assert.equal(closes,0);answer=true;await run('dismissEditor()');assert.equal(closes,1);form.values.name='原任务';await run('dismissEditor()');assert.equal(asks,2);assert.equal(closes,2);
 form.id='catForm';run('rememberEditorBaseline()');ctx.catIcon='plant';answer=false;await run('dismissEditor()');assert.equal(closes,2);assert.equal(asks,3);
 console.log('PASS: keyboard overlap is applied once, viewport restores on dismiss, and cancel protects changed drafts.');
})().catch(e=>{console.error(e);process.exitCode=1;});

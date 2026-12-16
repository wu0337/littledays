const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../ui/interactions.js'),'utf8');
let tick=1000,nextTimer=0;const timers=new Map(),elements=[];
class Element {
 constructor(){this.children=[];this.parent=null;this.id='';elements.push(this);}
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n);}}
 appendChild(n){this.append(n);return n;}
 setAttribute(){}
 get firstElementChild(){return this.children[0];}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this);this.parent=null;}
}
const body=new Element(),document={body,createElement:()=>new Element(),getElementById:id=>elements.find(n=>n.id===id&&n.parent)||null};
const ctx=vm.createContext({document,$:id=>document.getElementById(id),Date:{now:()=>tick},setTimeout(fn,ms){const id=++nextTimer;timers.set(id,{fn,ms});return id;},clearTimeout:id=>timers.delete(id),locked:false,run:async()=>({ok:true})});
vm.runInContext(source.slice(source.indexOf('function offerUndo('),source.indexOf('function enhanceSelects')),ctx);
for(let i=0;i<4;i++)vm.runInContext(`offerUndo({token:'token${i}',name:'task${i}',expires:6000})`,ctx);
const stack=document.getElementById('undoStack');assert.equal(stack.children.length,3);assert.deepEqual(stack.children.map(n=>n.id),['undo-token1','undo-token2','undo-token3']);assert.equal(timers.size,3);assert.ok([...timers.values()].every(t=>t.ms===5000));
vm.runInContext("offerUndo({token:'token3',name:'again',expires:6000})",ctx);assert.equal(stack.children.length,3);
for(const {fn}of [...timers.values()])fn();assert.equal(stack.children.length,0);
tick=7000;vm.runInContext("offerUndo({token:'expired',name:'old',expires:6000})",ctx);assert.equal(stack.children.length,0);
console.log('PASS: undo stack evicts oldest past three, clears its timer, expires at five seconds and rejects expired/duplicate notices.');

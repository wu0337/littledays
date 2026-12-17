/* VIEWPORT_MODULE_START */
let pageScrollLock=null;
function updatePageScrollLock(){
 const open=['modal','confirmLayer','pickerLayer'].some(id=>{const n=document.getElementById(id);return n&&!n.hidden;});
 const body=document.body;if(!body?.style)return;
 if(open&&pageScrollLock===null){pageScrollLock={y:window.scrollY||0,position:body.style.position,top:body.style.top,width:body.style.width,overflow:body.style.overflow};Object.assign(body.style,{position:'fixed',top:'-'+pageScrollLock.y+'px',width:'100%',overflow:'hidden'});}
 else if(!open&&pageScrollLock!==null){const saved=pageScrollLock;pageScrollLock=null;Object.assign(body.style,{position:saved.position,top:saved.top,width:saved.width,overflow:saved.overflow});if(typeof window.scrollTo==='function')window.scrollTo(0,saved.y);}
}
if(typeof MutationObserver==='function')new MutationObserver(updatePageScrollLock).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden'],childList:true});
window.appSetSafeArea=function(top){if(!Number.isFinite(top)||top<0||top>140)return false;document.documentElement.style.setProperty('--scene-safe-top',top+'px');if(typeof refreshPixelScene==='function')refreshPixelScene();return true;};
// A composer owns all space above the keyboard; the header never gets squeezed away.
let nativeKeyboardHeight=0,nativeViewportHeight=0,editorBaseline=null;
function updateDialogViewport(){
 const full=nativeViewportHeight||window.innerHeight||0,vv=window.visualViewport?.height||full;
 const height=nativeKeyboardHeight?Math.min(vv,full-nativeKeyboardHeight):vv;
 if(height&&document.documentElement?.style?.setProperty){document.documentElement.style.setProperty('--visible-height',height+'px');document.documentElement.style.setProperty('--keyboard-height',Math.max(nativeKeyboardHeight,full-height)+'px');}
 if(document.body?.dataset)document.body.dataset.keyboard=String(full-height>100);
}
window.appSetKeyboard=function(height,fullHeight){if(!Number.isFinite(height)||height<0)return false;nativeKeyboardHeight=height;nativeViewportHeight=Number(fullHeight)||0;updateDialogViewport();return true;};
window.visualViewport?.addEventListener('resize',updateDialogViewport);window.addEventListener('resize',updateDialogViewport);updateDialogViewport();
function editorSnapshot(form){return JSON.stringify({...Object.fromEntries(new FormData(form)),...(form.id==='catForm'?{color:catColor,icon:catIcon}:{})});}
function rememberEditorBaseline(){const form=document.querySelector?.('#modal form');editorBaseline=form&&['taskForm','catForm'].includes(form.id)?editorSnapshot(form):null;}
async function dismissEditor(){const form=document.querySelector?.('#modal form');const dirty=editorBaseline!==null&&form&&editorSnapshot(form)!==editorBaseline;if(dirty&&!(await ask('放弃更改？','还没有保存，离开会丢失这次更改。','放弃更改',true)))return;closeModal();}
document.addEventListener('input',e=>{if(e.target.id==='taskName'&&e.target.value.trim()){$('taskNameError').hidden=true;e.target.removeAttribute('aria-invalid');}});
document.addEventListener('keydown',e=>{
 if($('modal').hidden||!$('confirmLayer').hidden||typeof picker!=='undefined'&&picker)return;
 if(e.isComposing)return;
 if(e.key==='Escape'){e.preventDefault();dismissEditor();}
 if(e.key==='Tab'){const nodes=[...$('modal').querySelectorAll('button:not(:disabled),input:not([type=hidden]):not(:disabled),textarea,summary')].filter(n=>n.getClientRects().length),first=nodes[0],last=nodes.at(-1);if(!first)return;if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
});
document.addEventListener('click',e=>{if(e.target.closest?.('.repeat-details>summary')&&document.activeElement?.closest?.('#taskForm'))document.activeElement.blur?.();});
/* VIEWPORT_MODULE_END */

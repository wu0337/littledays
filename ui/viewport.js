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
// Keep the dialog's top fixed. Keyboard only reduces its independently scrolling body.
function updateDialogViewport(){
 const height=window.visualViewport?.height||window.innerHeight;
 if(height&&document.documentElement?.style?.setProperty)document.documentElement.style.setProperty('--visible-height',height+'px');
}
window.visualViewport?.addEventListener('resize',updateDialogViewport);
window.addEventListener('resize',updateDialogViewport);
updateDialogViewport();
/* VIEWPORT_MODULE_END */

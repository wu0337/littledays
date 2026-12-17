/* TASK_FORM_MODULE_START */
// Form design: cream paper, timber rules, compact value slots, one primary action.
// Same visual grammar as the game-menu references; no copied game assets.
function taskEditor(t,draft=null){
 editing=t||null;
 const v=draft||(t?{...t,due:t.mode==='quota'?t.start:t.due}:{name:'',cat:page==='all'&&filter!=='all'?filter:db.cats[0].id,due:page==='calendar'?selected:ymd(),time:'09:00',mode:'once',n:1,unit:'week',notes:''});
 modal('<div class="composer-header"><button type="button" class="text-action" data-action="close">取消</button><h2>'+(t?'编辑任务':'新任务')+'</h2><button class="primary composer-save" type="submit" form="taskForm">保存</button></div><form id="taskForm" class="task-form" novalidate><input type="hidden" name="occ" value="'+esc(t?.occ||'')+'"><div class="composer-body">'+
 '<section class="form-block"><label class="field" for="taskName">要做什么</label><input id="taskName" name="name" required maxlength="150" autocomplete="off" enterkeyhint="done" placeholder="例如：给植物浇水" value="'+esc(v.name)+'"><p id="taskNameError" class="field-error" role="alert" hidden>写一个任务名称，再保存。</p></section>'+
 '<section class="form-block"><label class="field">分类</label>'+taskCategoryTags(v.cat)+'</section><section class="form-block">'+scheduleFields(v,!!t)+'</section>'+
 '<details class="repeat-details" '+(v.mode!=='once'?'open':'')+'><summary><span>重复</span><strong id="repeatSummary">'+MODES[v.mode]+'</strong>'+pixelSVG('chevron')+'</summary><div class="repeat-content"><div class="modes compact-modes">'+[['once','不重复'],['fixed','固定周期'],['completion','完成后重复'],['quota','每周期多次']].map(([k,name])=>'<label class="mode"><input type="radio" name="mode" value="'+k+'" '+(v.mode===k?'checked':'')+'><span>'+name+'</span></label>').join('')+'</div><p class="mode-explanation" id="modeExplanation"></p><div id="repeatFields" '+(v.mode==='once'?'hidden':'')+'><div class="repeat-row"><span>每隔</span><input aria-label="重复间隔" name="n" type="number" min="1" max="99" value="'+v.n+'"><select aria-label="重复单位" name="unit">'+Object.entries(UNITS).map(([k,n])=>'<option value="'+k+'" '+(v.unit===k?'selected':'')+'>'+n+'</option>').join('')+'</select></div><div class="hint" id="repeatPreview"></div></div><div id="quotaFields" '+(v.mode==='quota'?'':'hidden')+'><label class="field" for="quotaTarget">每周期目标 · 1–10 次</label><input id="quotaTarget" name="quotaTarget" type="number" min="1" max="10" step="1" value="'+(v.quotaTarget||3)+'"><p class="hint">每次完成亮一圆点；删除完成记录不撤销计数。</p></div></div></details>'+
 '<details class="form-notes" '+(v.notes?'open':'')+'><summary>备注 <span class="muted">可选</span></summary><textarea name="notes" aria-label="任务备注" maxlength="3000" placeholder="补充说明">'+esc(v.notes)+'</textarea></details>'+
 (t?'<button type="button" class="danger composer-delete" data-action="delete" data-id="'+esc(t.id)+'">删除任务</button>':'')+'</div></form>');
 preview();if(typeof rememberEditorBaseline==='function')rememberEditorBaseline();if(!t&&!draft)$('taskName')?.focus?.({preventScroll:true});
}
function validateTaskName(v){if(String(v.name||'').trim())return true;const input=$('taskName'),error=$('taskNameError');if(error)error.hidden=false;input?.setAttribute?.('aria-invalid','true');input?.focus?.({preventScroll:true});return false;}
async function submitTask(v){
 if(!validateTaskName(v))return;v.id=editing?.id||null;const button=document.querySelector('.composer-save');if(button){button.disabled=true;button.textContent='保存中';button.setAttribute('aria-busy','true');}
 try{const saved=await run('saveTask',v,{close:true,quiet:true});if(saved)mailboxSaved();}
 finally{if(button?.isConnected){button.disabled=false;button.textContent='保存';button.removeAttribute('aria-busy');}}
}
function catEditor(c){
 editing=c||null;catColor=c?c.color:PALETTE[0];catIcon=c?c.icon:'folder';
 modal('<div class="composer-header"><button type="button" class="text-action" data-action="close">取消</button><h2>'+(c?'编辑分类':'新分类')+'</h2><button class="primary composer-save" type="submit" form="catForm">保存</button></div><form id="catForm" class="task-form"><div class="composer-body"><section class="form-block"><label class="field" for="categoryName">分类名称</label><input id="categoryName" name="name" required maxlength="30" autocomplete="off" enterkeyhint="done" value="'+esc(c?c.name:'')+'" placeholder="例如：宠物、汽车、学习"></section><details class="category-appearance"><summary>分类外观 <span>颜色与图标</span></summary><label class="field">颜色</label><div class="swatches">'+PALETTE.map(x=>'<button type="button" data-action="swatch" data-color="'+x+'" aria-label="选择颜色 '+x+'" class="swatch '+(x===catColor?'sel':'')+'" style="background:'+x+'"></button>').join('')+'</div><label class="field">图标</label><div class="swatches">'+Object.keys(pixelArt).map(k=>'<button type="button" data-action="catIcon" data-icon="'+k+'" aria-label="选择'+(iconLabels[k]||k)+'图标" style="outline:'+(k===catIcon?'2px solid var(--edge)':'none')+'">'+pixel(k)+'</button>').join('')+'</div></details>'+(c?'<button type="button" class="danger composer-delete" data-action="deleteCat" data-id="'+esc(c.id)+'">删除分类</button>':'')+'</div></form>');
 if(typeof rememberEditorBaseline==='function')rememberEditorBaseline();if(!c)$('categoryName')?.focus?.({preventScroll:true});
}
let taskCategoryDraft=null;
function beginTaskCategory(){
 const form=$('taskForm');if(!form)return;
 taskCategoryDraft={task:editing,baseline:typeof editorBaseline!=='undefined'?editorBaseline:null,values:Object.fromEntries(new FormData(form)),scroll:form.closest('.sheet').scrollTop,notes:!!form.querySelector('.form-notes')?.open};
 catEditor();
}
function returnTaskCategory(categoryID){
 const saved=taskCategoryDraft;if(!saved)return;taskCategoryDraft=null;
 if(categoryID)saved.values.cat=categoryID;
 taskEditor(saved.task,saved.values);if(typeof editorBaseline!=='undefined'&&saved.baseline!==undefined)editorBaseline=saved.baseline;
 const form=$('taskForm');if(form){const notes=form.querySelector('.form-notes');if(notes)notes.open=saved.notes;form.closest('.sheet').scrollTop=saved.scroll;}
}
async function saveCategoryForm(v){
 const key=String(v.name||'').trim().normalize('NFKC').toLocaleLowerCase();
 const duplicate=db.cats.find(c=>c.id!==v.id&&c.name.trim().normalize('NFKC').toLocaleLowerCase()===key);
 if(duplicate){if(taskCategoryDraft){returnTaskCategory(duplicate.id);showToast('已选用已有分类');}else showToast('已有同名分类，请直接编辑已有分类',true);return;}
 const nested=!!taskCategoryDraft,result=await run('saveCat',v,{close:!nested});
 if(result&&nested){const added=db.cats.find(c=>c.name.trim().normalize('NFKC').toLocaleLowerCase()===key);returnTaskCategory(added?.id);}
}
/* TASK_FORM_MODULE_END */

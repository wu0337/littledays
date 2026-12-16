/* TASK_FORM_MODULE_START */
// Form design: cream paper, timber rules, compact value slots, one primary action.
// Same visual grammar as the game-menu references; no copied game assets.
function taskEditor(t,draft=null){
  editing=t||null;
  const v=draft||(t?{...t,due:t.mode==='quota'?t.start:t.due}:{name:'',cat:filter==='all'?db.cats[0].id:filter,due:page==='calendar'?selected:ymd(),time:'09:00',mode:'once',n:1,unit:'week',notes:''});
  modal('<div class="sheethead"><h2>'+(t?'编辑任务':'添加一件小事')+'</h2><button type="button" class="close" data-action="close" aria-label="关闭">'+pixelSVG('close')+'</button></div><form id="taskForm" class="task-form">'+
    '<input type="hidden" name="occ" value="'+esc(t?.occ||'')+'"><section class="form-block"><label class="field" for="taskName">任务名称</label><input id="taskName" name="name" required maxlength="150" placeholder="例如：给植物浇水" value="'+esc(v.name)+'"><label class="field">分类</label>'+taskCategoryTags(v.cat)+'</section>'+
    '<section class="form-block">'+scheduleFields(v,!!t)+'</section>'+
    '<section class="form-block"><label class="field">重复方式</label><div class="modes compact-modes">'+[['once','不重复'],['fixed','固定周期'],['completion','完成后重复'],['quota','每周期多次']].map(([k,name])=>'<label class="mode"><input type="radio" name="mode" value="'+k+'" '+(v.mode===k?'checked':'')+'><span>'+name+'</span></label>').join('')+'</div><p class="mode-explanation" id="modeExplanation"></p><div id="repeatFields" '+(v.mode==='once'?'hidden':'')+'><div class="repeat-row"><span>每隔</span><input aria-label="重复间隔" name="n" type="number" min="1" max="99" value="'+v.n+'"><select aria-label="重复单位" name="unit">'+Object.entries(UNITS).map(([k,n])=>'<option value="'+k+'" '+(v.unit===k?'selected':'')+'>'+n+'</option>').join('')+'</select></div><div class="hint" id="repeatPreview"></div></div><div id="quotaFields" '+(v.mode==='quota'?'':'hidden')+'><label class="field" for="quotaTarget">每周期目标 · 最多 10 次</label><input id="quotaTarget" name="quotaTarget" type="number" min="1" max="10" step="1" value="'+(v.quotaTarget||3)+'"><p class="hint">每次完成单独记录；删记录不会撤销已点亮圆点。系统提醒使用本周期截止日期。</p></div></section>'+
    '<details class="form-notes" '+(v.notes?'open':'')+'><summary>备注 <span class="muted">可选</span></summary><textarea name="notes" aria-label="任务备注" maxlength="3000">'+esc(v.notes)+'</textarea></details><div class="actions task-form-actions">'+(t?'<button type="button" class="danger" data-action="delete" data-id="'+esc(t.id)+'">删除</button>':'')+'<button class="primary" type="submit">保存任务</button></div></form>');
  preview();
}
let taskCategoryDraft=null;
function beginTaskCategory(){
 const form=$('taskForm');if(!form)return;
 taskCategoryDraft={task:editing,values:Object.fromEntries(new FormData(form)),scroll:form.closest('.sheet').scrollTop,notes:!!form.querySelector('.form-notes')?.open};
 catEditor();
}
function returnTaskCategory(categoryID){
 const saved=taskCategoryDraft;if(!saved)return;taskCategoryDraft=null;
 if(categoryID)saved.values.cat=categoryID;
 taskEditor(saved.task,saved.values);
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

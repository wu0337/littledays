/* WORKSPACE_MODULE_START */
let libraryQuery='',libraryMode='all',historyLimit=60;
const pageScrolls={};
function activeTasks(){return db.tasks.filter(t=>!quotaFull(t));}
function actionableTask(t,today=ymd()){return !quotaFull(t)&&(t.mode==='quota'?t.start<=today&&t.due>=today:t.due<=today);}
function pageHeader(title,subtitle='',actions=''){return '<header class="page-header"><div><h1>'+title+'</h1>'+(subtitle?'<p>'+subtitle+'</p>':'')+'</div><div class="page-actions">'+actions+'</div></header>';}
function addTaskButton(){return '<button class="plus" data-action="add" aria-label="添加任务">'+pixelSVG('plus')+'</button>';}
function taskGroup(title,tasks){return tasks.length?'<section class="task-group"><div class="group-heading"><h2>'+title+'</h2><span>'+tasks.length+'</span></div>'+listHTML(tasks)+'</section>':'';}
function todayHTML(today){
 const tasks=activeTasks().sort((a,b)=>a.due.localeCompare(b.due)||a.time.localeCompare(b.time)),overdue=tasks.filter(t=>t.mode!=='quota'&&t.due<today),due=tasks.filter(t=>t.mode!=='quota'&&t.due===today),period=tasks.filter(t=>t.mode==='quota'&&actionableTask(t,today));
 const externalCount=db.settings.showReminders?externalReminders.filter(r=>!r.due||r.due<=today).length:0;const count=overdue.length+due.length+period.length,done=db.history.filter(h=>ymd(new Date(h.done))===today).length;
 let out='<div class="focus-intro"><div><h2>'+(count?'今天，照顾好这 '+count+' 件事':externalCount?'看看今天的提醒':'今天可以从容一点')+'</h2><p>'+(done?'已完成 '+done+' 次':'右滑完成，左滑删除')+'</p></div>'+addTaskButton()+'</div>';
 out+=taskGroup('已逾期',overdue)+taskGroup('今天到期',due)+taskGroup('本周期进行中',period);
 if(!count&&!externalCount)out+='<section class="empty-state">'+pixel('plant')+'<h2>'+(db.tasks.length?'今天没有待完成事项':'从一件小事开始')+'</h2><p>'+(db.tasks.length?'未来的安排，可以在日历中查看。':'记下要照顾的事，之后交给提醒。')+'</p><div class="empty-actions"><button class="primary" data-action="add">添加任务</button><button class="secondary" data-nav="calendar">查看日历</button></div>'+(!db.tasks.length&&!db.history.length?'<button class="text-action" data-action="demo">加载示例任务</button>':'')+'</section>';
 if(done)out+='<button class="completed-today" data-nav="log">今天已完成 '+done+' 次 <span>查看记录 ›</span></button>';
 if(db.settings.showReminders){const n=externalReminders.filter(r=>!r.due||r.due<=today).length;if(n){const dated=externalReminders.filter(r=>r.due&&r.due<=today),undated=externalReminders.filter(r=>!r.due);out+='<details class="external-disclosure" '+(!count?'open':'')+'><summary>苹果提醒 <span>'+n+' 条 · 只读</span></summary><div class="external-tools"><span>在系统提醒事项中处理</span><button class="text-action" data-action="refreshExternal">刷新</button></div>'+externalReminderHTML(dated)+(undated.length?'<details><summary>未设日期 · '+undated.length+'</summary>'+externalReminderHTML(undated)+'</details>':'')+'</details>';} }
 return out;
}
function filteredLibraryTasks(){const query=libraryQuery.trim().toLocaleLowerCase();return activeTasks().filter(t=>(filter==='all'||t.cat===filter)&&(libraryMode==='all'||(libraryMode==='once'?t.mode==='once':t.mode!=='once'))&&(!query||(t.name+' '+(t.notes||'')).toLocaleLowerCase().includes(query))).sort((a,b)=>a.due.localeCompare(b.due)||a.name.localeCompare(b.name));}
function libraryResultsHTML(){
 const tasks=filteredLibraryTasks();if(!tasks.length)return '<div class="empty-state"><h2>'+(libraryQuery||filter!=='all'||libraryMode!=='all'?'没有找到符合条件的任务':'任务库还是空的')+'</h2><p>'+(libraryQuery||filter!=='all'||libraryMode!=='all'?'试试其他关键词，或清除筛选。':'在这里统一管理所有当前和未来的任务。')+'</p><button class="secondary" data-action="'+(libraryQuery||filter!=='all'||libraryMode!=='all'?'resetLibrary':'add')+'">'+(libraryQuery||filter!=='all'||libraryMode!=='all'?'清除筛选':'添加任务')+'</button></div>';
 return '<p class="results-count">'+tasks.length+' 项任务</p>'+db.cats.map(c=>taskGroup(esc(c.name),tasks.filter(t=>t.cat===c.id))).join('');
}
function libraryHTML(){return pageHeader('任务库','所有任务，在这里管理',addTaskButton())+'<div class="library-links"><button data-nav="cats">'+pixelSVG('cats')+'分类管理</button><button data-nav="log">'+pixelSVG('log')+'已完成</button></div><label class="search-field"><span class="sr-only">搜索任务名称或备注</span>'+pixelSVG('all')+'<input id="taskSearch" type="search" autocomplete="off" placeholder="搜索任务" value="'+esc(libraryQuery)+'" enterkeyhint="search"></label><div class="library-modes" role="group" aria-label="任务类型">'+[['all','全部'],['repeat','重复任务'],['once','一次性']].map(([k,n])=>'<button data-action="libraryMode" data-mode="'+k+'" aria-pressed="'+(libraryMode===k)+'">'+n+'</button>').join('')+'</div><div class="category-filters" role="group" aria-label="筛选分类"><button data-action="libraryCat" data-id="all" aria-pressed="'+(filter==='all')+'">所有分类</button>'+db.cats.map(c=>'<button data-action="libraryCat" data-id="'+esc(c.id)+'" aria-pressed="'+(filter===c.id)+'">'+esc(c.name)+'</button>').join('')+'</div><div id="libraryResults">'+libraryResultsHTML()+'</div>';}
function refreshLibraryResults(){const results=$('libraryResults');if(results)results.innerHTML=libraryResultsHTML();}
function categoriesHTML(){return pageHeader('分类管理','', '<button class="secondary" data-nav="all">返回任务</button><button class="plus" data-action="newCat" aria-label="添加分类">'+pixelSVG('plus')+'</button>')+'<div class="panel category-list">'+db.cats.map(c=>'<div class="catrow">'+pixel(c.icon)+'<button class="grow" data-action="viewCat" data-id="'+esc(c.id)+'"><strong>'+esc(c.name)+'</strong><span>'+activeTasks().filter(t=>t.cat===c.id).length+' 项任务</span></button><button class="text-action" data-action="editCat" data-id="'+esc(c.id)+'">编辑</button></div>').join('')+'</div>';}
function historyHTML(){
 let out=pageHeader('已完成','保留每一次完成记录','<button class="secondary" data-nav="all">返回任务</button><button class="danger" data-action="clearHistory" '+(!db.history.length?'disabled':'')+'>清空</button>');
 if(!db.history.length)return out+'<div class="empty-state">'+pixel('check')+'<h2>还没有完成记录</h2><p>完成任务后，会在这里留下记录。</p><button class="secondary" data-nav="today">去今日事项</button></div>';
 let previous='';for(const h of db.history.slice().sort((a,b)=>new Date(b.done)-new Date(a.done)).slice(0,historyLimit)){const day=ymd(new Date(h.done));if(day!==previous){if(previous)out+='</div></section>';previous=day;out+='<section class="task-group"><h2 class="history-date">'+(day===ymd()?'今天':short(day))+'</h2><div class="panel">';}out+='<div class="logrow"><div class="grow"><strong>'+esc(h.name)+'</strong><span class="history-meta">'+esc(new Date(h.done).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false}))+(h.quotaIndex?' · 第 '+h.quotaIndex+'/'+h.quotaTarget+' 次':h.next?' · 下次 '+short(h.next):' · 已归档')+'</span></div><button class="log-delete" data-action="deleteHistory" data-id="'+esc(h.id)+'" aria-label="删除已完成记录 '+esc(h.name)+'">删除</button></div>';}
 return out+'</div></section>'+(db.history.length>historyLimit?'<button class="secondary full" data-action="historyMore">加载更多完成记录</button>':'');
}
function render(){
 if(!db)return;if(filter!=='all'&&!db.cats.some(c=>c.id===filter))filter='all';applyTheme();applyMotionPreference();swipe=null;swipeOpen=null;
 if(document.body?.dataset){document.body.dataset.page=page;document.body.dataset.scenePreview=String(sceneDebug.enabled&&page!=='today');}
 let html='<main class="shell workspace-shell">';if(page!=='today'&&sceneDebug.enabled)html+=bannerHTML()+debugSceneBar();
 if(page==='today')html+=bannerHTML()+debugSceneBar()+todayHTML(ymd());
 if(page==='all')html+=libraryHTML();
 if(page==='calendar')html+=pageHeader('日历','看看接下来的安排',addTaskButton())+calendarHTML(db.tasks.slice().sort((a,b)=>a.due.localeCompare(b.due)),ymd());
 if(page==='cats')html+=categoriesHTML();
 if(page==='log')html+=historyHTML();
 if(page==='settings')html+=pageHeader('设置')+settingsHTML();
 html+='</main><nav class="nav" aria-label="主导航">'+[['today','今日'],['calendar','日历'],['all','任务'],['settings','设置']].map(([k,n])=>{const active=page===k||k==='all'&&['cats','log'].includes(page);return '<button class="'+(active?'active':'')+'" data-nav="'+k+'" '+(active?'aria-current="page"':'')+'>'+navIcon(k)+n+'</button>';}).join('')+'</nav>';
 $('app').innerHTML=html;enhanceSelects();refreshCalendarLayout();startSceneClock();setTimeout(()=>ensureSceneWeather(),0);
}
document.addEventListener('compositionend',e=>{if(e.target.id==='taskSearch'){libraryQuery=e.target.value;refreshLibraryResults();}});
document.addEventListener('keydown',e=>{if(e.target.id==='taskSearch'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();e.target.blur();}});
/* WORKSPACE_MODULE_END */

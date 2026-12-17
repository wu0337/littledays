/* CALENDAR_MODULE_START */
const calendarMotionMS=340;
let calendarMotionToken=0;
function calendarWeekDays(day){const start=shift(day,-date(day).getDay(),'day');return Array.from({length:7},(_,i)=>shift(start,i,'day'));}
function calendarSelectedWeek(){return Math.max(0,Math.floor(monthCells(month).indexOf(selected)/7));}
function calendarMonthLabel(){return Number(month.slice(5,7))+'月';}
function calendarPlanOccurs(t,day){return t.mode==='quota'?t.due===day:occurs(t,day);}
function calendarDayHTML(day,today,tasks){
 const dots=tasks.filter(t=>!quotaFull(t)&&calendarPlanOccurs(t,day)).slice(0,3).map(t=>cat(t).color);
 if(db.settings.calendar&&events.some(e=>eventOn(e,day)))dots.push('#8da9c0');
 if(db.settings.showReminders&&externalReminders.some(r=>r.due===day))dots.push('#be9b65');
 return '<button data-action="day" data-date="'+day+'" aria-label="'+day+'" aria-pressed="'+(calendarExpanded&&day===selected)+'" class="day '+(day.slice(0,7)!==month.slice(0,7)?'out ':'')+(day===today?'today ':'')+(calendarExpanded&&day===selected?'sel':'')+'">'+Number(day.slice(8))+'<span class="dots">'+dots.map(c=>'<i style="background:'+c+'"></i>').join('')+'</span></button>';
}
function calendarAgendaHTML(tasks){
 const own=tasks.filter(t=>!quotaFull(t)&&occurs(t,selected)),dated=own.filter(t=>t.mode!=='quota'),period=own.filter(t=>t.mode==='quota');
 const eventsForDay=db.settings.calendar?events.filter(e=>eventOn(e,selected)):[],reminders=db.settings.showReminders?externalReminders.filter(r=>r.due===selected):[],completed=db.history.filter(h=>ymd(new Date(h.done))===selected);
 let out='<div class="agenda-heading"><h2>'+short(selected)+' · 日程</h2><button class="secondary mini" data-action="add">+ 添加</button></div><div class="agenda-content">';
 out+=eventsForDay.map(e=>'<div class="event"><strong>'+esc(e.title)+'</strong><small>'+esc(e.allDay?'全天':e.start.slice(11,16))+' · '+esc(e.calendar)+'</small></div>').join('');
 if(dated.length)out+=listHTML(dated,true);
 if(period.length)out+='<div class="group-heading"><h3>本周期进行中</h3></div>'+listHTML(period);
 if(reminders.length)out+=externalReminderHTML(reminders);
 if(completed.length)out+='<details class="day-history"><summary>这天完成 '+completed.length+' 次</summary>'+completed.map(h=>'<p>'+esc(h.name)+'</p>').join('')+'<button class="text-action" data-nav="log">查看完成记录</button></details>';
 if(!own.length&&!eventsForDay.length&&!reminders.length&&!completed.length)out+='<div class="empty-state agenda-empty"><h3>这天还没有安排</h3><p>可以添加任务，也可以选择其他日期。</p></div>';
 return out+'</div>';
}
function calendarPlanningHTML(tasks,today){
 const start=month.slice(0,7)===today.slice(0,7)?today:month,plans=[];
 for(let i=0;i<7;i++){const day=shift(start,i,'day');for(const t of tasks.filter(t=>!quotaFull(t)&&calendarPlanOccurs(t,day)))plans.push({day,name:t.name,time:t.time});if(db.settings.calendar)for(const e of events.filter(e=>eventOn(e,day)))plans.push({day,name:e.title,time:e.allDay?'全天':e.start.slice(11,16)});if(db.settings.showReminders)for(const rem of externalReminders.filter(r=>r.due===day))plans.push({day,name:rem.title,time:rem.time||'全天'});}
 const days=monthCells(month).filter(day=>day.slice(0,7)===month.slice(0,7)&&tasks.some(t=>!quotaFull(t)&&calendarPlanOccurs(t,day))).length;
 return '<section class="calendar-preview" '+(calendarExpanded?'hidden':'')+'><div class="group-heading"><h2>'+(start===today?'接下来7天':'月初7天')+'</h2><span>本月 '+days+' 天有任务</span></div>'+(plans.length?'<div class="plan-list">'+plans.slice(0,5).map(plan=>'<button class="plan-row" data-action="day" data-date="'+plan.day+'"><span class="plan-date">'+(plan.day===today?'今天':short(plan.day))+'</span><strong>'+esc(plan.name)+'</strong><span>'+esc(plan.time)+'</span></button>').join('')+'</div>':'<div class="planning-empty"><p>近期还没有安排</p><button class="text-action" data-action="add">为这段时间添加任务</button></div>')+'</section>';
}
function calendarHTML(tasks,today){
 const title=month.slice(0,4)+' 年 '+Number(month.slice(5,7))+' 月',cells=monthCells(month),week=calendarSelectedWeek();
 const monthHeader='<div class="calhead calendar-month-header"><button class="arrow" data-action="prev" aria-label="上个月">'+pixelSVG('prev')+'</button><h2>'+title+'</h2><button class="arrow" data-action="next" aria-label="下个月">'+pixelSVG('next')+'</button></div>';
 const weekHeader='<div class="calhead calendar-week-header"><button class="secondary month-back" data-action="calendarMonth" aria-label="返回'+title+'">'+pixelSVG('prev')+'<span>'+calendarMonthLabel()+'</span></button><strong>'+title+'</strong><button class="secondary mini" data-action="calToday">今天</button></div>';
 let out='<section class="panel calendar-workspace" data-view="'+(calendarExpanded?'week':'month')+'" style="--week-index:'+week+'"><div class="calendar">'+monthHeader+weekHeader+'<div class="calendar-weekdays">'+[...'日一二三四五六'].map(x=>'<span class="weekday">'+x+'</span>').join('')+'</div><div class="calendar-month-viewport"><div class="calendar-rows">';
 for(let i=0;i<6;i++)out+='<div class="calendar-week-row" data-week="'+i+'" '+(calendarExpanded&&i!==week?'inert aria-hidden="true"':'')+'>'+cells.slice(i*7,i*7+7).map(day=>calendarDayHTML(day,today,tasks)).join('')+'</div>';
 out+='</div></div><div class="calendar-legend"><small>● 分类色任务　<span style="color:#7899b3">● 系统日历</span>　<span style="color:#a88351">● 苹果提醒</span></small><button class="secondary mini" data-action="calToday">今天</button></div></div><section class="calendar-agenda" '+(calendarExpanded?'':'hidden')+'>'+ (calendarExpanded?calendarAgendaHTML(tasks):'')+'</section></section>';
 return out+calendarPlanningHTML(tasks,today);
}
function calendarAvailableHeight(root){const top=root.getBoundingClientRect().top,nav=document.querySelector('.nav'),bottom=nav?.getBoundingClientRect().top||(window.visualViewport?.height||window.innerHeight||800);return Math.max(150,bottom-top-10);}
function refreshCalendarLayout(){
 if(page!=='calendar'||!calendarExpanded||!$('modal').hidden)return;
 const root=document.querySelector('.calendar-workspace');if(root)root.style.height=calendarAvailableHeight(root)+'px';
}
function calendarApplySelection(root){
 root.style.setProperty('--week-index',calendarSelectedWeek());
 root.querySelectorAll('.calendar-week-row').forEach(row=>{const outside=calendarExpanded&&Number(row.dataset.week)!==calendarSelectedWeek();row.inert=outside;row.setAttribute('aria-hidden',String(outside));});
 root.querySelectorAll('[data-action="day"]').forEach(button=>{const on=calendarExpanded&&button.dataset.date===selected;button.classList.toggle('sel',on);button.setAttribute('aria-pressed',String(on));});
}
function selectCalendarDay(day){
 const root=document.querySelector('.calendar-workspace');selected=day;
 if(!root){calendarExpanded=true;render();return;}
 const token=++calendarMotionToken;const preview=document.querySelector('.calendar-preview');if(preview)preview.hidden=true;
 if(!calendarExpanded){root.dataset.monthHeight=String(root.getBoundingClientRect().height);root.style.height=root.dataset.monthHeight+'px';}
 calendarExpanded=true;calendarApplySelection(root);
 const agenda=root.querySelector('.calendar-agenda');agenda.innerHTML=calendarAgendaHTML(db.tasks.slice().sort((a,b)=>a.due.localeCompare(b.due)||a.time.localeCompare(b.time)));agenda.hidden=false;agenda.inert=false;
 root.getBoundingClientRect();
 const commit=()=>{if(token!==calendarMotionToken||!root.isConnected)return;root.dataset.view='week';root.style.height=calendarAvailableHeight(root)+'px';};
 if(reducedMotion()||typeof window.requestAnimationFrame!=='function')commit();else window.requestAnimationFrame(commit);
}
function calendarMonthHeight(root){
 const calendar=root.querySelector('.calendar'),viewport=root.querySelector('.calendar-month-viewport'),rows=root.querySelector('.calendar-rows');
 return Math.ceil(calendar.getBoundingClientRect().height+Math.max(0,rows.scrollHeight-viewport.getBoundingClientRect().height)+4);
}
function returnCalendarMonth(){
 const root=document.querySelector('.calendar-workspace');calendarExpanded=false;++calendarMotionToken;
 if(!root){render();return;}
 const token=calendarMotionToken,agenda=root.querySelector('.calendar-agenda');agenda.inert=true;
 root.dataset.view='month';root.style.height=(Number(root.dataset.monthHeight)||calendarMonthHeight(root))+'px';calendarApplySelection(root);
 setTimeout(()=>{if(token!==calendarMotionToken||!root.isConnected)return;agenda.hidden=true;root.style.height='';const preview=document.querySelector('.calendar-preview');if(preview)preview.hidden=false;},reducedMotion()?0:calendarMotionMS);
}
window.addEventListener('resize',refreshCalendarLayout);
/* CALENDAR_MODULE_END */

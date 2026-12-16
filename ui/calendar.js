/* CALENDAR_MODULE_START */
const calendarMotionMS=340;
let calendarMotionToken=0;
function calendarWeekDays(day){const start=shift(day,-date(day).getDay(),'day');return Array.from({length:7},(_,i)=>shift(start,i,'day'));}
function calendarSelectedWeek(){return Math.max(0,Math.floor(monthCells(month).indexOf(selected)/7));}
function calendarMonthLabel(){return Number(month.slice(5,7))+'月';}
function calendarDayHTML(day,today,tasks){
 const dots=tasks.filter(t=>!quotaFull(t)&&occurs(t,day)).slice(0,3).map(t=>cat(t).color);
 if(db.settings.calendar&&events.some(e=>eventOn(e,day)))dots.push('#8da9c0');
 if(db.settings.showReminders&&externalReminders.some(r=>r.due===day))dots.push('#be9b65');
 return '<button data-action="day" data-date="'+day+'" aria-label="'+day+'" aria-pressed="'+(calendarExpanded&&day===selected)+'" class="day '+(day.slice(0,7)!==month.slice(0,7)?'out ':'')+(day===today?'today ':'')+(calendarExpanded&&day===selected?'sel':'')+'">'+Number(day.slice(8))+'<span class="dots">'+dots.map(c=>'<i style="background:'+c+'"></i>').join('')+'</span></button>';
}
function calendarAgendaHTML(tasks){
 let out='<div class="agenda-heading"><h2>'+short(selected)+' · 日程</h2><button class="secondary mini" data-action="add">+ 添加</button></div><div class="agenda-content">';
 if(db.settings.calendar)out+=events.filter(e=>eventOn(e,selected)).map(e=>'<div class="event"><strong>'+esc(e.title)+'</strong><br><small>'+esc(e.allDay?'全天':e.start.slice(0,10)===selected?e.start.slice(11,16)+' – '+(e.end.slice(0,10)===selected?e.end.slice(11,16):'次日或以后'):'跨日活动')+' · '+esc(e.calendar)+'</small></div>').join('');
 return out+externalSection(selected)+listHTML(tasks.filter(t=>!quotaFull(t)&&occurs(t,selected)),true)+'</div>';
}
function calendarHTML(tasks,today){
 const title=month.slice(0,4)+' 年 '+Number(month.slice(5,7))+' 月',cells=monthCells(month),week=calendarSelectedWeek();
 const monthHeader='<div class="calhead calendar-month-header"><button class="arrow" data-action="prev" aria-label="上个月">'+pixelSVG('prev')+'</button><h2>'+title+'</h2><button class="arrow" data-action="next" aria-label="下个月">'+pixelSVG('next')+'</button></div>';
 const weekHeader='<div class="calhead calendar-week-header"><button class="secondary month-back" data-action="calendarMonth" aria-label="返回'+title+'">'+pixelSVG('prev')+'<span>'+calendarMonthLabel()+'</span></button><strong>'+title+'</strong><button class="secondary mini" data-action="calToday">今天</button></div>';
 let out='<section class="panel calendar-workspace" data-view="'+(calendarExpanded?'week':'month')+'" style="--week-index:'+week+'"><div class="calendar">'+monthHeader+weekHeader+'<div class="calendar-weekdays">'+[...'日一二三四五六'].map(x=>'<span class="weekday">'+x+'</span>').join('')+'</div><div class="calendar-month-viewport"><div class="calendar-rows">';
 for(let i=0;i<6;i++)out+='<div class="calendar-week-row" data-week="'+i+'" '+(calendarExpanded&&i!==week?'inert aria-hidden="true"':'')+'>'+cells.slice(i*7,i*7+7).map(day=>calendarDayHTML(day,today,tasks)).join('')+'</div>';
 out+='</div></div><div class="calendar-legend"><small>● 分类色任务　<span style="color:#7899b3">● 系统日历</span>　<span style="color:#a88351">● 苹果提醒</span></small><button class="secondary mini" data-action="calToday">今天</button></div></div><section class="calendar-agenda" '+(calendarExpanded?'':'hidden')+'>'+ (calendarExpanded?calendarAgendaHTML(tasks):'')+'</section></section>';
 return out;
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
 const token=++calendarMotionToken;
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
 setTimeout(()=>{if(token!==calendarMotionToken||!root.isConnected)return;agenda.hidden=true;root.style.height='';},reducedMotion()?0:calendarMotionMS);
}
window.addEventListener('resize',refreshCalendarLayout);
/* CALENDAR_MODULE_END */

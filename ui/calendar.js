/* CALENDAR_MODULE_START */
function calendarWeekDays(day){const start=shift(day,-date(day).getDay(),'day');return Array.from({length:7},(_,i)=>shift(start,i,'day'));}
function calendarDayHTML(day,today,tasks){
 const dots=tasks.filter(t=>!quotaFull(t)&&occurs(t,day)).slice(0,3).map(t=>cat(t).color);
 if(db.settings.calendar&&events.some(e=>eventOn(e,day)))dots.push('#8da9c0');
 if(db.settings.showReminders&&externalReminders.some(r=>r.due===day))dots.push('#be9b65');
 return '<button data-action="day" data-date="'+day+'" aria-label="'+day+'" aria-pressed="'+(calendarExpanded&&day===selected)+'" class="day '+(day.slice(0,7)!==month.slice(0,7)?'out ':'')+(day===today?'today ':'')+(calendarExpanded&&day===selected?'sel':'')+'">'+Number(day.slice(8))+'<span class="dots">'+dots.map(c=>'<i style="background:'+c+'"></i>').join('')+'</span></button>';
}
function calendarHTML(tasks,today){
 const title=month.slice(0,4)+' 年 '+Number(month.slice(5,7))+' 月';
 const header=calendarExpanded?'<button class="secondary month-back" data-action="calendarMonth" aria-label="返回月份">'+pixelSVG('prev')+'<span>返回月份</span></button><strong>'+title+'</strong><button class="secondary mini" data-action="calToday">今天</button>':'<button class="arrow" data-action="prev" aria-label="上个月">'+pixelSVG('prev')+'</button><h2>'+title+'</h2><button class="arrow" data-action="next" aria-label="下个月">'+pixelSVG('next')+'</button>';
 const cells=calendarExpanded?calendarWeekDays(selected):monthCells(month);
 let out='<div class="panel calendar'+(calendarExpanded?' expanded':'')+'"><div class="calhead">'+header+'</div><div class="calendar-weekdays">'+[...'日一二三四五六'].map(x=>'<span class="weekday">'+x+'</span>').join('')+'</div><div class="grid '+(calendarExpanded?'week-grid':'month-grid')+'">'+cells.map(day=>calendarDayHTML(day,today,tasks)).join('')+'</div>';
 if(!calendarExpanded)out+='<div class="calendar-legend"><small>● 分类色任务　<span style="color:#7899b3">● 系统日历</span>　<span style="color:#a88351">● 苹果提醒</span></small><button class="secondary mini" data-action="calToday">今天</button></div>';
 out+='</div>';if(!calendarExpanded)return out;
 out+='<section class="calendar-agenda"><div class="section"><h2>'+short(selected)+' · 日程</h2><button class="secondary mini" data-action="add">+ 添加</button></div>';
 if(db.settings.calendar)out+=events.filter(e=>eventOn(e,selected)).map(e=>'<div class="event"><strong>'+esc(e.title)+'</strong><br><small>'+esc(e.allDay?'全天':e.start.slice(0,10)===selected?e.start.slice(11,16)+' – '+(e.end.slice(0,10)===selected?e.end.slice(11,16):'次日或以后'):'跨日活动')+' · '+esc(e.calendar)+'</small></div>').join('');
 out+=externalSection(selected)+listHTML(tasks.filter(t=>!quotaFull(t)&&occurs(t,selected)),true);
 return out+'</section>';
}
function animateCalendarWeek(origin){
 if(reducedMotion()||!Number.isFinite(origin))return;
 const week=document.querySelector('.week-grid');if(!week?.animate)return;
 const delta=origin-week.getBoundingClientRect().top;if(Math.abs(delta)<2)return;
 week.animate([{transform:'translateY('+delta+'px)'},{transform:'translateY(0)'}],{duration:260,easing:'cubic-bezier(.22,.8,.25,1)'});
}
/* CALENDAR_MODULE_END */

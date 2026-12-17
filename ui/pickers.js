/* PICKER_MODULE_START */
function displayTaskDate(value){return value.replace(/-/g,'.');}
function scheduleFields(v,editingTask){return '<div class="fields schedule-fields"><div><label id="taskDueLabel" class="field" for="taskDueButton">'+(v.mode==='quota'?'周期开始日期':editingTask?'下次提醒日期':'首次提醒日期')+'</label><input type="hidden" id="taskDue" name="due" value="'+esc(v.due)+'"><button type="button" id="taskDueButton" class="schedule-value" data-action="pickDate" aria-haspopup="dialog"><span>'+displayTaskDate(v.due)+'</span>'+pixelSVG('calendar')+'</button></div><div><label class="field" for="taskTimeButton">提醒时间</label><input type="hidden" id="taskTime" name="time" value="'+esc(v.time)+'"><button type="button" id="taskTimeButton" class="schedule-value" data-action="pickTime" aria-haspopup="dialog"><span>'+esc(v.time)+'</span>'+pixelSVG('clock')+'</button></div></div>';}
let picker=null,pickerReturnFocus=null;
function pickerMonthDays(month){return monthCells(month);}
function pickerTimeValue(h,m){return pad(Math.max(0,Math.min(23,h)))+':'+pad(Math.max(0,Math.min(59,m)));}
function openPixelPicker(kind){
  const form=$('taskForm');if(!form)return;document.activeElement?.blur?.();
  const value=form.elements.namedItem(kind==='date'?'due':'time').value;
  pickerReturnFocus=document.activeElement;
  picker=kind==='date'?{kind,value,month:value.slice(0,7)+'-01',view:'days'}:{kind,value,h:Number(value.slice(0,2)),m:Number(value.slice(3)),minutePage:Math.floor(Number(value.slice(3))/30)*30,view:'hours'};
  let layer=$('pickerLayer');if(!layer){layer=document.createElement('div');layer.id='pickerLayer';layer.className='shade picker-shade';document.body.appendChild(layer);layer.addEventListener('click',pickerClick);layer.addEventListener('keydown',pickerKeydown);}
  $('modal').inert=true;drawPixelPicker();
}
function closePixelPicker(){const layer=$('pickerLayer');if(layer)layer.remove();$('modal').inert=false;picker=null;pickerReturnFocus?.focus?.({preventScroll:true});}
function pickerKeydown(e){
  if(e.key==='Escape'){e.preventDefault();closePixelPicker();return;}
  if(e.key==='Tab'){const nodes=[...$('pickerLayer').querySelectorAll('button:not(:disabled)')],first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
}
function pickerButton(action,label,content,extra=''){return '<button type="button" data-picker="'+action+'" aria-label="'+label+'" '+extra+'>'+content+'</button>';}
function drawPixelPicker(){
  if(!picker)return;const p=picker;let body='';
  if(p.kind==='date'){
    const year=Number(p.month.slice(0,4)),mon=Number(p.month.slice(5,7));
    body='<div class="picker-monthbar">'+pickerButton('prev','上一个'+(p.view==='years'?'年份区间':'月'),pixelSVG('prev'),'class="arrow"')+'<div>'+pickerButton('years','选择年份',year+' 年')+pickerButton('months','选择月份',mon+' 月')+'</div>'+pickerButton('next','下一个'+(p.view==='years'?'年份区间':'月'),pixelSVG('next'),'class="arrow"')+'</div>';
    if(p.view==='days'){
      body+='<div class="picker-week">'+['日','一','二','三','四','五','六'].map(d=>'<span>'+d+'</span>').join('')+'</div><div class="picker-days">'+pickerMonthDays(p.month).map(d=>pickerButton('date',d,Number(d.slice(8)), 'data-value="'+d+'" class="'+(d===p.value?'chosen ':'')+(d.slice(0,7)!==p.month.slice(0,7)?'outside ':'')+(d===ymd()?'is-today':'')+'" aria-pressed="'+(d===p.value)+'" '+(!validDate(d)?'disabled':''))).join('')+'</div>';
    }else if(p.view==='months')body+='<div class="picker-options">'+Array.from({length:12},(_,i)=>pickerButton('month',(i+1)+'月',(i+1)+' 月','data-value="'+(i+1)+'"')).join('')+'</div>';
    else {const start=p.yearStart??Math.max(1900,year-5);body+='<div class="picker-options">'+Array.from({length:12},(_,i)=>pickerButton('year',String(start+i),start+i,'data-value="'+(start+i)+'" '+(start+i>2200?'disabled':''))).join('')+'</div>';}
    body+='<p class="picker-selection" aria-live="polite">'+displayTaskDate(p.value)+'</p>';
  }else{
    body='<div class="picker-time-tabs">'+pickerButton('hours','选择小时',pad(p.h)+'<small>时</small>','aria-pressed="'+(p.view==='hours')+'"')+'<span>:</span>'+pickerButton('minutes','选择分钟',pad(p.m)+'<small>分</small>','aria-pressed="'+(p.view==='minutes')+'"')+'</div><p class="hint">'+(p.view==='hours'?'选择小时 · 24 小时制':'选择分钟')+'</p>'+(p.view==='minutes'?'<div class="minute-pages">'+[0,30].map(start=>pickerButton('minutePage',start===0?'00到29分':'30到59分',pad(start)+'–'+pad(start+29),'data-value="'+start+'" aria-pressed="'+((p.minutePage||0)===start)+'"')).join('')+'</div>':'')+'<div class="picker-time-grid" role="group" aria-label="'+(p.view==='hours'?'小时':'分钟')+'">'+Array.from({length:p.view==='hours'?24:30},(_,j)=>{const i=j+(p.view==='minutes'?(p.minutePage||0):0);return pickerButton('time',String(i),pad(i),'data-value="'+i+'" aria-pressed="'+(i===(p.view==='hours'?p.h:p.m))+'"');}).join('')+'</div>';
  }
  $('pickerLayer').innerHTML='<section class="picker-panel" role="dialog" aria-modal="true" aria-labelledby="pickerTitle"><div class="sheethead"><h2 id="pickerTitle">'+(p.kind==='date'?'选择提醒日期':'选择提醒时间')+'</h2>'+pickerButton('cancel','取消选择',pixelSVG('close'),'class="close"')+'</div>'+body+'<div class="picker-actions">'+pickerButton('today',p.kind==='date'?'选择今天':'使用当前时间',p.kind==='date'?'今天':'现在','class="secondary"')+pickerButton('confirm','确认选择','确定','class="primary"')+'</div></section>';
  $('pickerLayer').querySelector('[data-picker="cancel"]').focus({preventScroll:true});
}
function pickerClick(e){
  e.stopPropagation();if(e.target===$('pickerLayer')){closePixelPicker();return;}const b=e.target.closest('[data-picker]');if(!b||!picker)return;const p=picker,a=b.dataset.picker;
  if(a==='cancel'){closePixelPicker();return;}
  if(a==='confirm'){
    const form=$('taskForm');if(form){const field=form.elements.namedItem(p.kind==='date'?'due':'time'),value=p.kind==='date'?p.value:pickerTimeValue(p.h,p.m);field.value=value;const button=$(p.kind==='date'?'taskDueButton':'taskTimeButton');button.querySelector('span').textContent=p.kind==='date'?displayTaskDate(value):value;field.dispatchEvent(new Event('input',{bubbles:true}));}closePixelPicker();return;
  }
  if(a==='prev'||a==='next'){
    const direction=a==='prev'?-1:1;
    if(p.view==='years')p.yearStart=Math.max(1900,Math.min(2189,(p.yearStart??Number(p.month.slice(0,4))-5)+direction*12));
    else {const next=shift(p.month,direction,'month');if(next>='1900-01-01'&&next<='2200-12-01')p.month=next;p.view='days';}
  }
  if(a==='years'){p.view='years';p.yearStart=Math.max(1900,Math.min(2189,Number(p.month.slice(0,4))-5));}
  if(a==='months')p.view='months';
  if(a==='year'){p.month=b.dataset.value+p.month.slice(4);p.view='months';}
  if(a==='month'){p.month=p.month.slice(0,4)+'-'+pad(Number(b.dataset.value))+'-01';p.view='days';}
  if(a==='date'){p.value=b.dataset.value;p.month=p.value.slice(0,7)+'-01';}
  if(a==='hours'||a==='minutes')p.view=a;
  if(a==='minutePage')p.minutePage=Number(b.dataset.value);
  if(a==='time'){if(p.view==='hours'){p.h=Number(b.dataset.value);p.view='minutes';}else p.m=Number(b.dataset.value);}
  if(a==='today'){if(p.kind==='date'){p.value=ymd();p.month=p.value.slice(0,7)+'-01';p.view='days';}else{const now=new Date();p.h=now.getHours();p.m=now.getMinutes();}}
  drawPixelPicker();
}
/* PICKER_MODULE_END */

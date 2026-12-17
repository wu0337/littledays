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
  if(e.target.dataset?.wheel&&['ArrowUp','ArrowDown','Home','End'].includes(e.key)){e.preventDefault();const wheel=e.target,max=Number(wheel.dataset.count)-1;const next=e.key==='Home'?0:e.key==='End'?max:Math.max(0,Math.min(max,Math.round(wheel.scrollTop/44)+(e.key==='ArrowUp'?-1:1)));wheel.scrollTo({top:next*44,behavior:reducedMotion()?'auto':'smooth'});return;}
  if(e.key==='Escape'){e.preventDefault();closePixelPicker();return;}
  if(e.key==='Tab'){const nodes=[...$('pickerLayer').querySelectorAll('button:not(:disabled),[tabindex="0"]')],first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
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
    body='<p class="wheel-hint">上下滚动选择 · 24 小时制</p><div class="time-wheels"><div class="wheel-selection" aria-hidden="true"></div>'+timeWheelHTML('h',24,p.h,'小时')+'<span class="wheel-colon" aria-hidden="true">:</span>'+timeWheelHTML('m',60,p.m,'分钟')+'</div>';
  }
  $('pickerLayer').innerHTML='<section class="picker-panel" role="dialog" aria-modal="true" aria-labelledby="pickerTitle"><div class="sheethead"><h2 id="pickerTitle">'+(p.kind==='date'?'选择提醒日期':'选择提醒时间')+'</h2>'+pickerButton('cancel','取消选择',pixelSVG('close'),'class="close"')+'</div>'+body+'<div class="picker-actions">'+pickerButton('today',p.kind==='date'?'选择今天':'使用当前时间',p.kind==='date'?'今天':'现在','class="secondary"')+pickerButton('confirm','确认选择','确定','class="primary"')+'</div></section>';
  if(p.kind==='time')initTimeWheels();
  $('pickerLayer').querySelector('[data-picker="cancel"]').focus({preventScroll:true});
}
function timeWheelHTML(key,count,value,label){return '<div class="time-wheel" tabindex="0" role="listbox" aria-label="'+label+'" aria-activedescendant="wheel-'+key+'-'+value+'" data-wheel="'+key+'" data-count="'+count+'">'+Array.from({length:count},(_,i)=>'<div class="wheel-option" id="wheel-'+key+'-'+i+'" role="option" aria-selected="'+(i===value)+'">'+pad(i)+'</div>').join('')+'</div><span class="wheel-unit" aria-hidden="true">'+(key==='h'?'时':'分')+'</span>';}
function settleTimeWheel(wheel){if(!picker||picker.kind!=='time')return;const value=Math.max(0,Math.min(Number(wheel.dataset.count)-1,Math.round(wheel.scrollTop/44))),key=wheel.dataset.wheel;picker[key]=value;wheel.setAttribute('aria-activedescendant','wheel-'+key+'-'+value);wheel.querySelectorAll('[role="option"]').forEach((n,i)=>n.setAttribute('aria-selected',String(i===value)));}
function settleTimeWheels(){document.querySelectorAll('.time-wheel').forEach(settleTimeWheel);}
function initTimeWheels(){document.querySelectorAll('.time-wheel').forEach(wheel=>{wheel.scrollTop=picker[wheel.dataset.wheel]*44;wheel.addEventListener('scroll',()=>settleTimeWheel(wheel),{passive:true});});}
function pickerClick(e){
  e.stopPropagation();if(e.target===$('pickerLayer')){closePixelPicker();return;}const b=e.target.closest('[data-picker]');if(!b||!picker)return;const p=picker,a=b.dataset.picker;
  if(a==='cancel'){closePixelPicker();return;}
  if(a==='confirm'){
    if(p.kind==='time')settleTimeWheels();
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

// Shared WebView/browser UI interactions, embedded into LittleDays.js.
let calendarExpanded=false;
const reducedMotion=()=>typeof db!=='undefined'&&db?.settings?.animations===false||typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function burstAt(element){if(reducedMotion())return;let r=typeof element.getBoundingClientRect==='function'?element.getBoundingClientRect():element,burst=document.createElement('div');burst.className='star-burst';burst.style.left=(r.left+r.width/2)+'px';burst.style.top=(r.top+r.height/2)+'px';for(let i=0;i<9;i++){let star=document.createElement('i'),angle=i/9*Math.PI*2;star.style.setProperty('--x',Math.cos(angle)*76+'px');star.style.setProperty('--y',(Math.sin(angle)*66-16)+'px');burst.appendChild(star)}document.body.appendChild(burst);setTimeout(()=>burst.remove(),560)}
function quotaDots(t){return '<div class="quota-dots" role="img" aria-label="本周期完成 '+(t.quotaDone||0)+' / '+t.quotaTarget+' 次">'+Array.from({length:t.quotaTarget},(_,i)=>'<i class="'+(i<(t.quotaDone||0)?'lit':'')+'" aria-hidden="true"></i>').join('')+'</div>';}
function taskHTML(t,forecast=false){let c=cat(t),library=page==='all';return '<div class="swipe-row'+(forecast?' forecast':'')+(library?' library-row':'')+'" data-task-id="'+esc(t.id)+'">'+(forecast?'':'<button class="swipe-action swipe-complete" aria-label="完成 '+esc(t.name)+'" data-action="complete" data-id="'+esc(t.id)+'" tabindex="-1"><span>'+tickIcon()+'<span class="action-label">完成</span></span></button><button class="swipe-action swipe-delete" aria-label="删除 '+esc(t.name)+'" data-action="swipeDelete" data-id="'+esc(t.id)+'" tabindex="-1"><span>'+pixelSVG('trash')+'<span class="action-label">删除</span></span></button>')+'<article class="task"><div class="taskrow">'+pixel(c.icon)+'<button class="tasktext" data-action="detail" data-id="'+esc(t.id)+'"><strong>'+esc(t.name)+'</strong></button><div class="status" data-state="'+(t.mode!=='quota'&&t.due<ymd()?'overdue':t.due===ymd()?'today':'normal')+'" style="color:'+color(t)+'">'+(forecast?'预计重复':library?short(t.due):status(t))+'</div>'+(library?'<small class="task-definition">'+(t.mode==='once'?'一次性':MODES[t.mode]+' · 每 '+t.n+' '+UNITS[t.unit])+'</small>':'')+'</div>'+(t.mode==='quota'?quotaDots(t):t.mode==='once'||forecast?'':'<div class="progress"><div class="fill" style="width:'+Math.round(progress(t)*100)+'%;background:'+color(t)+'"></div></div>')+'</article></div>'}
function taskDetail(t,forecast=false){modal('<div class="sheethead"><h2>'+esc(t.name)+'</h2><button class="close" data-action="close" aria-label="关闭">'+pixelSVG('close')+'</button></div><dl class="detail-grid"><dt>分类</dt><dd>'+esc(cat(t).name)+'</dd><dt>下次日期</dt><dd>'+esc(t.due)+' · '+esc(t.time)+'</dd><dt>重复方式</dt><dd>'+MODES[t.mode]+(t.mode==='once'?'':' · 每 '+t.n+' '+UNITS[t.unit])+'</dd>'+(t.last?'<dt>上次完成</dt><dd>'+esc(t.last)+'</dd>':'')+'</dl>'+(t.notes?'<p class="detail-note">'+esc(t.notes)+'</p>':'')+'<div class="detail-actions">'+(forecast||quotaFull(t)?'':'<button class="primary" data-action="detailComplete" data-id="'+esc(t.id)+'">完成</button>')+'<button class="secondary" data-action="edit" data-id="'+esc(t.id)+'">编辑</button><button class="danger" data-action="delete" data-id="'+esc(t.id)+'">删除</button></div>')}
async function completeAnimated(t,b,close=false){
 if(quotaFull(t))return;
 const row=b.closest('.swipe-row'),burstRect=b.getBoundingClientRect(),stay=t.mode==='quota'&&(t.quotaDone||0)+1<t.quotaTarget;
 b.disabled=true;let label=b.querySelector('.action-label');if(label)label.textContent='保存中';
 const result=await run('complete',{id:t.id,occ:t.occ},{quiet:true,close,preserveDOM:stay&&!!row,beforeRender:async()=>{
  burstAt(burstRect);
  if(row&&stay){const next=db.tasks.find(x=>x.id===t.id);settle(row,0);row.querySelectorAll('.quota-dots i').forEach((dot,i)=>{dot.classList.toggle('lit',i<next.quotaDone);if(i===next.quotaDone-1)dot.classList.add('just-lit');});const dots=row.querySelector('.quota-dots');dots?.setAttribute('aria-label','本周期完成 '+next.quotaDone+' / '+next.quotaTarget+' 次');row.querySelector('.status').textContent=page==='all'?short(next.due):status(next);b.disabled=false;row.classList.remove('armed');const count=db.tasks.filter(x=>!quotaFull(x)&&(x.mode==='quota'?x.start<=ymd():x.due<=ymd())).length,summary=document.querySelector('.focus-intro h2');if(summary)summary.textContent=count?'今天，照顾好这 '+count+' 件事':'今天可以从容一点';const done=document.querySelector('.focus-intro p');if(done)done.textContent='已完成 '+db.history.filter(h=>ymd(new Date(h.done))===ymd()).length+' 次 · 按自己的节奏来';}
  else if(row){row.classList.add('completed-exit');await wait(reducedMotion()?0:220);collapseRow(row);await wait(reducedMotion()?0:220);}
 }});
 if(!result&&b.isConnected){b.disabled=false;if(label)label.textContent='完成';closeSwipes();}
}
async function deleteAnimated(t,row,close=false){let r=await run('delete',{id:t.id},{close,quiet:!!row,beforeRender:async result=>{if(result.undo)offerUndo(result.undo);if(row&&row.isConnected){row.classList.add('deleting');await wait(reducedMotion()?0:200);collapseRow(row);await wait(reducedMotion()?0:220)}}});if(!r)closeSwipes()}
let swipe=null,swipeOpen=null,suppressClickUntil=0;
function swipeDecision(x,width){return {side:x>=0?'right':'left',armed:Math.abs(x)>=Math.max(48,width*.25),open:Math.abs(x)>36}}
function paintSwipe(row,x){let side=x===0?'':x>0?'right':'left',decision=swipeDecision(x,row.offsetWidth);row.dataset.side=side;row.style.setProperty('--offset',x+'px');row.style.setProperty('--reveal',Math.abs(x)+'px');row.style.setProperty('--scale',Math.min(1, .55+Math.abs(x)/(row.offsetWidth*.4)));row.classList.toggle('armed',decision.armed);row.querySelector('.task').style.transform='translateX('+x+'px)';row.querySelectorAll('.action-label').forEach(label=>{let complete=label.closest('.swipe-complete');label.textContent=decision.armed?'松开'+(complete?'完成':'删除'):(complete?'完成':'删除')})}
function settle(row,direction=0){if(!row)return;row.classList.remove('dragging');row.classList.toggle('open',!!direction);paintSwipe(row,direction*80);row.querySelectorAll('.swipe-action').forEach(b=>b.tabIndex=direction&&(direction>0?b.classList.contains('swipe-complete'):b.classList.contains('swipe-delete'))?0:-1);if(direction)swipeOpen=row;else if(swipeOpen===row)swipeOpen=null}
function closeSwipes(except){if(swipeOpen&&swipeOpen!==except)settle(swipeOpen,0)}
function swipeStart(e){if(locked||!$('confirmLayer').hidden||!$('modal').hidden||!e.isPrimary||e.button!==0)return;let row=e.target.closest('.swipe-row:not(.forecast)');if(e.target.closest('.swipe-action'))return;if(!row){closeSwipes();return}let base=row.classList.contains('open')?(row.dataset.side==='right'?80:-80):0;closeSwipes(row);swipe={row,id:e.pointerId,x:e.clientX,y:e.clientY,base,dx:0,axis:null,value:base}}
function swipeMove(e){if(!swipe||e.pointerId!==swipe.id)return;let s=swipe,dx=e.clientX-s.x,dy=e.clientY-s.y;if(!s.axis){if(Math.max(Math.abs(dx),Math.abs(dy))<9)return;s.axis=Math.abs(dx)>Math.abs(dy)*1.2?'x':'y';if(s.axis==='y'){swipe=null;return}try{s.row.setPointerCapture(e.pointerId)}catch(_){}s.row.classList.add('dragging')}if(s.axis!=='x')return;e.preventDefault();s.dx=dx;let raw=s.base+dx,limit=s.row.offsetWidth*.8;const task=db.tasks.find(t=>t.id===s.row.dataset.taskId);if(raw>0&&quotaFull(task||{}))raw=0;s.value=Math.sign(raw)*Math.min(Math.abs(raw),limit);paintSwipe(s.row,s.value)}
function swipeEnd(e,cancel=false){if(!swipe||e.pointerId!==swipe.id)return;let s=swipe;swipe=null;if(s.axis==='x'){suppressClickUntil=Date.now()+350;let decision=swipeDecision(s.value,s.row.offsetWidth);try{s.row.releasePointerCapture(e.pointerId)}catch(_){}s.row.classList.remove('dragging');if(!cancel&&decision.armed){let t=db.tasks.find(t=>t.id===s.row.dataset.taskId);if(!t)return;if(s.value>0)completeAnimated(t,s.row.querySelector('.swipe-complete'));else deleteAnimated(t,s.row)}else settle(s.row,cancel?Math.sign(s.base):(decision.open?Math.sign(s.value):0))}else if(s.base){settle(s.row,0);suppressClickUntil=Date.now()+350}}
function offerUndo(record){
 if(document.getElementById('undo-'+record.token)||record.expires<=Date.now())return;
 let stack=$('undoStack');if(!stack){stack=document.createElement('div');stack.id='undoStack';stack.className='undo-stack';stack.setAttribute('aria-live','polite');document.body.appendChild(stack);}
 while(stack.children.length>=3){const old=stack.firstElementChild;clearTimeout(old.undoTimer);old.remove();}
 const item=document.createElement('div');item.className='undo-item';item.id='undo-'+record.token;
 const title=document.createElement('span');title.textContent='已删除「'+record.name+'」';const button=document.createElement('button');button.textContent='撤销';item.append(title,button);stack.appendChild(item);
 item.undoTimer=setTimeout(()=>item.remove(),Math.max(0,Math.min(5000,record.expires-Date.now())));
 button.onclick=async()=>{if(locked)return;button.disabled=true;const result=await run('restoreTask',{token:record.token},{quiet:true});if(result){clearTimeout(item.undoTimer);item.remove();}else button.disabled=false;};
}
function enhanceSelects(){document.querySelectorAll('select').forEach(select=>{if(select.dataset.pixelized)return;select.dataset.pixelized='true';select.hidden=true;let menu=document.createElement('details');menu.className='pixel-select';let summary=document.createElement('summary');summary.textContent=select.options[select.selectedIndex]?.textContent||'请选择';summary.setAttribute('aria-label',select.id==='filter'?'筛选分类':select.name==='cat'?'任务分类':'重复单位');let options=document.createElement('div');options.className='pixel-options';for(let option of select.options){let button=document.createElement('button');button.type='button';button.textContent=option.textContent;button.setAttribute('aria-selected',String(option.selected));button.onclick=()=>{select.value=option.value;summary.textContent=option.textContent;options.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',String(b===button)));menu.open=false;select.dispatchEvent(new Event('change',{bubbles:true}))};options.appendChild(button)}menu.append(summary,options);select.after(menu)})}

// Offline original earcons shared with the native app. Unlock/decode on a user gesture.
const feedbackAssets=/* FEEDBACK_ASSETS */null;
let feedbackContext=null,feedbackBuffers={},feedbackDecoding=null;
function prepareFeedback(){
  if(db?.settings.sound===false||typeof window.appFeedback==='function')return;
  try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
    feedbackContext=feedbackContext||new Audio();
    if(feedbackContext.state==='suspended')feedbackContext.resume().catch(()=>{});
    if(!feedbackDecoding)feedbackDecoding=Promise.all(Object.entries(feedbackAssets||{}).map(async([kind,base64])=>{
      const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));feedbackBuffers[kind]=await feedbackContext.decodeAudioData(bytes.buffer);
    })).catch(()=>{});
  }catch(_){}
}
function playFeedback(kind){
  if(db?.settings.sound===false)return;
  if(typeof window.appFeedback==='function'){window.appFeedback(kind);return}
  prepareFeedback();const ctx=feedbackContext;if(!ctx)return;
  const requested=Date.now();
  const play=()=>{if(ctx.state!=='running'||!feedbackBuffers[kind]||Date.now()-requested>450)return;
    const sound=ctx.createBufferSource(),gain=ctx.createGain();sound.buffer=feedbackBuffers[kind];gain.gain.value=.8;
    sound.connect(gain);gain.connect(ctx.destination);sound.onended=()=>{sound.disconnect();gain.disconnect()};sound.start();};
  if(feedbackBuffers[kind])play();else if(feedbackDecoding)feedbackDecoding.then(play);
}
document.addEventListener('pointerdown',prepareFeedback,{passive:true});

function taskCategoryTags(selected){
  const categories=db.cats.slice().sort((a,b)=>Number(b.id===selected)-Number(a.id===selected));
  return '<div class="category-tags" data-expanded="false"><input type="hidden" name="cat" value="'+esc(selected)+'"><div class="category-tag-list" role="group" aria-label="选择分类">'+categories.map(c=>'<button type="button" class="cat-chip" data-action="chooseTaskCat" data-id="'+esc(c.id)+'" aria-pressed="'+(c.id===selected)+'"><i class="chip-dot" style="background:'+c.color+'" aria-hidden="true"></i><span class="chip-name">'+esc(c.name)+'</span></button>').join('')+'</div><button type="button" class="cat-add" data-action="addTaskCat" aria-label="添加分类">'+pixelSVG('plus')+'</button><button type="button" class="cat-more" data-action="toggleTaskCats" aria-expanded="false" aria-label="展开全部分类" hidden>...</button></div>';
}
function layoutCategoryTags(){
  if(typeof document.querySelector!=='function')return;
  const root=document.querySelector('#taskForm .category-tags');if(!root)return;
  const list=root.querySelector('.category-tag-list'),more=root.querySelector('.cat-more'),chips=[...list.querySelectorAll('.cat-chip')];
  chips.forEach(chip=>chip.hidden=false);more.hidden=true;if(!chips.length)return;
  let expanded=root.dataset.expanded==='true';
  // First measure the full row. Only reserve ellipsis space when wrapping actually occurs.
  const wraps=chips.some(chip=>chip.offsetTop>chips[0].offsetTop+2);
  if(!wraps){root.dataset.expanded='false';more.setAttribute('aria-expanded','false');return;}
  more.hidden=false;
  if(!expanded){
    const chosen=chips.find(chip=>chip.getAttribute('aria-pressed')==='true');
    if(chosen&&chosen.offsetTop>chips[0].offsetTop+2)list.insertBefore(chosen,list.firstChild);
    const ordered=[...list.querySelectorAll('.cat-chip')],top=ordered[0].offsetTop;
    // Measure all rows before hiding any item, so later chips cannot jump into a freed row.
    const hidden=ordered.filter(chip=>chip.offsetTop>top+2);hidden.forEach(chip=>chip.hidden=true);
  }
  more.textContent=expanded?'收起':'...';more.setAttribute('aria-expanded',String(expanded));more.setAttribute('aria-label',expanded?'收起分类':'展开全部分类');
}
function chooseTaskCategory(id){const form=$('taskForm');if(!form||!db.cats.some(c=>c.id===id))return;form.elements.namedItem('cat').value=id;form.querySelectorAll('.cat-chip').forEach(chip=>chip.setAttribute('aria-pressed',String(chip.dataset.id===id)));}
window.addEventListener('resize',()=>{if(typeof window.requestAnimationFrame==='function')window.requestAnimationFrame(layoutCategoryTags)});
if(document.fonts?.ready)document.fonts.ready.then(layoutCategoryTags).catch(()=>{});

// Capture phase includes dynamically created selectors, confirmations and picker buttons.
// Outcome earcons remain separate and only play after a successful persisted mutation.
let lastControlSound=0;
function controlSoundKind(control){
  if(control.dataset.nav||['prev','next','calToday','day'].includes(control.dataset.action))return 'nav';
  if(control.matches('summary,input[type=radio],input[type=checkbox]')||control.dataset.picker||['chooseTaskCat','toggleTaskCats','swatch','catIcon','theme','previewCloud','chooseCloud'].includes(control.dataset.action))return 'toggle';
  return 'tap';
}
document.addEventListener('click',e=>{
  const control=e.target.closest('button,summary,input[type=radio],input[type=checkbox]');
  if(!control||control.disabled||typeof db==='undefined'||!db||db.settings.sound===false||Date.now()<suppressClickUntil)return;
  // Label forwarding and rapid repeated taps must not produce a harsh doubled click.
  const now=Date.now();if(now-lastControlSound<45)return;lastControlSound=now;
  playFeedback(controlSoundKind(control));
},true);

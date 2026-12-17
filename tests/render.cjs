// Execute the real renderer with task data to catch cross-module reference errors.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const main=fs.readFileSync(path.join(__dirname,'../LittleDays.js'),'utf8');
const html=JSON.parse(main.split('\n').find(l=>l.startsWith('const html=')).slice(11).replace(/;$/,''));
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const nodes=new Map();const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',hidden:true,style:{},remove(){},querySelector(){return {focus(){}};},querySelectorAll(){return [];}});return nodes.get(id);};
const ctx=vm.createContext({window:{addEventListener(){}},document:{addEventListener(){},getElementById:node,querySelectorAll(){return [];},querySelector(){return null;}},setTimeout(){},clearTimeout(){},console,Event:class{},FormData:class{*[Symbol.iterator](){yield* Object.entries({due:'2026-12-15',time:'09:00',mode:'completion',n:'1',unit:'week'});}}});
scripts.forEach(s=>vm.runInContext(s.replace('__LD_INITIAL_STATE__','{db:fresh(),events:[]}'),ctx));
const run=s=>vm.runInContext(s,ctx);
run("db.tasks=[makeTask({name:'test task',cat:'home',mode:'completion',n:1,unit:'week',due:ymd(),time:'09:00',notes:''})];render()");
assert.ok(node('app').innerHTML.includes('test task'));assert.ok(!node('bootStatus').textContent);
for(const page of ['today','all','calendar','cats','log','settings'])run(`page='${page}';render()`);
run('taskEditor(db.tasks[0])');assert.ok(node('modal').innerHTML.includes('pickDate'));assert.ok(node('modal').innerHTML.includes('pickTime'));assert.ok(!node('modal').innerHTML.includes('type="date"'));assert.ok(!node('modal').innerHTML.includes('type="time"'));
assert.equal(run("pickerMonthDays('2024-02-01').filter(d=>d.startsWith('2024-02')).length"),29);
assert.equal(run("pickerTimeValue(23,59)"),'23:59');assert.equal(run("pickerTimeValue(0,0)"),'00:00');
assert.equal(run("displayTaskDate('2026-12-15')"),'2026.12.15');
run("db.settings.iconResolution=64;page='today';render()");assert.ok(node('app').innerHTML.includes('data-resolution="64"'));
const fields={due:{value:'2026-12-15',dispatchEvent(){}},time:{value:'09:00',dispatchEvent(){}}};node('taskForm').elements={namedItem:key=>fields[key]};const timeText={textContent:''};node('taskTimeButton').querySelector=()=>timeText;
run("picker={kind:'time',value:'09:00',h:23,m:59,minutePage:30,view:'minutes'};drawPixelPicker()");assert.ok(node('pickerLayer').innerHTML.includes('id="wheel-m-59"'));assert.equal((node('pickerLayer').innerHTML.match(/role="option"/g)||[]).length,84);assert.ok(!node('pickerLayer').innerHTML.includes('data-picker="time" aria-label="0"'));
ctx.pickerEvent={stopPropagation(){},target:{closest(){return {dataset:{picker:'confirm'}};}}};run('pickerClick(pickerEvent)');assert.equal(fields.time.value,'23:59');assert.equal(timeText.textContent,'23:59');
run("picker={kind:'date',value:'2027-01-01',month:'2027-01-01',view:'days'};closePixelPicker()");assert.equal(fields.due.value,'2026-12-15');
run("db.settings.showReminders=true;externalReminders=[{title:'<external>',due:ymd(),calendar:'other & list'},{title:'no date',due:null,calendar:'inbox'}];page='today';render()");assert.ok(node('app').innerHTML.includes('&lt;external&gt;'));assert.ok(node('app').innerHTML.includes('no date'));assert.equal(run('db.tasks.length'),1);run("db.settings.showReminders=false;render()");assert.ok(!node('app').innerHTML.includes('&lt;external&gt;'));
run("page='all';render()");let libraryScreen=node('app').innerHTML;assert.ok(libraryScreen.includes('data-nav="log"'));assert.ok(libraryScreen.includes('data-nav="cats"'));const navigation=libraryScreen.slice(libraryScreen.indexOf('<nav'));assert.equal((navigation.match(/data-nav=/g)||[]).length,4);assert.ok(!navigation.includes('data-nav="cats"'));assert.equal(run('db.cats.length'),4);
run("page='cats';render()");assert.ok(node('app').innerHTML.includes('分类管理'));assert.ok(node('app').innerHTML.includes('返回任务'));
run("page='log';render()");assert.ok(node('app').innerHTML.includes('<h1>已完成</h1>'));assert.ok(node('app').innerHTML.includes('返回任务'));assert.ok(node('app').innerHTML.includes('class="active" data-nav="all"'));assert.ok(node('app').innerHTML.includes('data-action="clearHistory"'));
console.log('PASS: real task/all-page renderer, form modules, custom date/time controls, leap days and resolution switching.');

run("taskEditor()");assert.match(node('modal').innerHTML,/name="mode" value="once" checked/);assert.ok(node('modal').innerHTML.includes('data-action="addTaskCat"'));
run("db.tasks=[makeTask({name:'quota-render',cat:'home',mode:'quota',n:1,unit:'week',due:ymd(),time:'09:00',quotaTarget:3})];page='all';render()");
let quotaRow=run('taskHTML(db.tasks[0])');assert.equal((quotaRow.match(/<i class=/g)||[]).length,3);assert.ok(!quotaRow.includes('class="progress"'));
run("page='calendar';calendarExpanded=false;render()");assert.match(node('app').innerHTML,/class="calendar-agenda" hidden/);assert.ok(!node('app').innerHTML.includes('class="summary"'));
run("selected=ymd();calendarExpanded=true;render()");assert.ok(node('app').innerHTML.includes('calendar-agenda'));assert.ok(node('app').innerHTML.includes('swipe-complete'));assert.ok(!run('listHTML(db.tasks,true)').includes('swipe-row forecast'));
run("db.tasks[0].quotaDone=3;page='all';render()");assert.ok(!node('app').innerHTML.includes('quota-render'));assert.equal(run('db.tasks.length'),1);
console.log('PASS: once default, shared category entry, quota dots without bars, completed-period hiding and collapsed/interactive calendar.');

run("page='calendar';calendarExpanded=false;render()");assert.equal((node('app').innerHTML.match(/data-action="day"/g)||[]).length,42);
run("selected='2026-12-16';calendarExpanded=true;render()");const weekScreen=node('app').innerHTML;assert.equal((weekScreen.match(/data-action="day"/g)||[]).length,42);assert.equal((weekScreen.match(/inert aria-hidden="true"/g)||[]).length,5);assert.match(weekScreen,/data-action="calendarMonth"/);assert.equal(run("calendarWeekDays('2026-12-16').join(',')"),'2026-12-13,2026-12-14,2026-12-15,2026-12-16,2026-12-17,2026-12-18,2026-12-19');
run("page='settings';render()");const settings=node('app').innerHTML;assert.ok(settings.includes('id="appAnimations"'));assert.ok(settings.includes('id="appSound"'));assert.equal((settings.match(/data-action="settingHelp"/g)||[]).length,10);assert.ok(!settings.includes('不会持续后台运行'));assert.ok(!settings.includes('约每 30 分钟缓存'));assert.ok(!settings.includes('立即同步'));run("db.settings.reminders=true;render()");assert.ok(node('app').innerHTML.includes('立即同步'));
run("openSettingsHelp('reminders')");assert.ok(node('modal').innerHTML.includes('不会持续后台运行'));assert.ok(node('modal').innerHTML.includes('联动苹果提醒事项'));
console.log('PASS: six-week month, selected-week agenda/back control and settings help disclosure.');

run("db.tasks=[makeTask({name:'仅今日可见',cat:'home',mode:'once',n:1,unit:'day',due:ymd(),time:'09:00'}),makeTask({name:'未来任务库',cat:'work',mode:'once',n:1,unit:'day',due:shift(ymd(),3,'day'),time:'09:00'})];page='today';render()");assert.ok(node('app').innerHTML.includes('仅今日可见'));assert.ok(!node('app').innerHTML.includes('未来任务库'));assert.ok(!node('app').innerHTML.includes('即将到来'));
run("page='all';filter='all';libraryQuery='未来';render()");assert.ok(node('app').innerHTML.includes('未来任务库'));assert.ok(!node('app').innerHTML.includes('仅今日可见'));assert.ok(!node('app').innerHTML.includes('landscape-banner'));assert.ok(node('app').innerHTML.includes('taskSearch'));
run("libraryQuery='';filter='home';render()");assert.ok(node('app').innerHTML.includes('仅今日可见'));assert.ok(!node('app').innerHTML.includes('未来任务库'));run("filter='all';page='calendar';calendarExpanded=false;render()");assert.ok(node('app').innerHTML.includes('未来任务库'));assert.ok(node('app').innerHTML.includes('接下来7天'));
run('taskEditor()');assert.ok(node('modal').innerHTML.includes('form="taskForm"'));assert.ok(node('modal').innerHTML.includes('composer-body'));assert.ok(node('modal').innerHTML.includes('class="repeat-details" '));assert.ok(!node('modal').innerHTML.includes('task-form-actions'));
console.log('PASS: distinct actionable Today/searchable Library, category search, upcoming calendar entries and persistent composer actions.');

run('catEditor(db.cats[0])');assert.ok(node('modal').innerHTML.includes('form="catForm"'));assert.ok(node('modal').innerHTML.includes('category-appearance'));assert.ok(node('modal').innerHTML.includes('composer-body'));

assert.equal((node('modal').innerHTML.match(/data-action="catIcon"/g)||[]).length,32);assert.ok(node('modal').innerHTML.includes('category-icon-grid'));assert.ok(!node('modal').innerHTML.includes('<details class="category-appearance"'));

const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../preview/index.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
assert.equal(scripts.length, 3);
scripts.forEach(script => new vm.Script(script));
const KEY = 'LittleDays.preview.v1';
const store = new Map();
function boot(failWrite = false) {
  const window = {};
  const context = vm.createContext({window, localStorage: {
    getItem: key => store.get(key) ?? null,
    setItem: (key, value) => {if (failWrite) throw Error('Quota exceeded'); store.set(key, value);}
  }});
  vm.runInContext(scripts[0], context);
  return window;
}
(async () => {
  const a = boot();
  assert.equal(a.previewInitialState.db.tasks.length, 0);
  let r = await a.previewRequest('saveTask', {name: '<测试>', cat: 'home', mode: 'completion', n: 1, unit: 'month', due: '2026-12-14', time: '09:00'});
  const task = r.db.tasks[0];
  const concurrent = a.previewRequest('complete', {id: task.id, occ: task.occ});
  await assert.rejects(a.previewRequest('complete', {id: task.id, occ: task.occ}), /正在保存/);
  r = await concurrent;
  assert.equal(r.db.history.length, 1);
  assert.notEqual(r.db.tasks[0].occ, task.occ);
  await assert.rejects(a.previewRequest('complete', {id: task.id, occ: task.occ}), /周期已更新/);
  const reloaded = boot();
  assert.equal(reloaded.previewInitialState.db.history.length, 1);
  assert.equal(reloaded.previewInitialState.db.tasks[0].name, '<测试>');
  await reloaded.previewRequest('demo');
  await assert.rejects(a.previewRequest('demo'), /另一个页面/);
  r = await reloaded.previewRequest('clearDemo');
  assert.equal(r.db.tasks.length, 1);
  await assert.rejects(reloaded.previewRequest('sync'), /不支持/);
  r = await reloaded.previewRequest('saveCat', {name: '测试分类', color: '#86A46C', icon: 'plant'});
  const category = r.db.cats.find(c => c.name === '测试分类');
  r = await reloaded.previewRequest('saveTask', {...r.db.tasks[0], cat: category.id, name: '编辑后的任务'});
  assert.equal(r.db.tasks[0].name, '编辑后的任务');
  r = await reloaded.previewRequest('deleteCat', {id: category.id});
  assert.equal(r.db.tasks[0].cat, 'home');
  const saved = store.get(KEY);
  const quota = boot(true);
  await assert.rejects(quota.previewRequest('delete', {id: task.id}), /Quota/);
  assert.equal(store.get(KEY), saved);
  r = await reloaded.previewRequest('delete', {id: task.id});
  assert.equal(r.db.tasks.length, 0);
  assert.equal(r.db.history.length, 1);
  store.set(KEY, '{corrupt');
  const broken = boot();
  assert.ok(broken.previewError);
  await assert.rejects(broken.previewRequest('demo'), /无法读取/);
  assert.equal(store.get(KEY), '{corrupt');
  // Boot the real UI scripts with minimal DOM targets to catch adapter/init errors.
  store.delete(KEY);
  const elements = new Map();
  const document = {
    addEventListener() {},
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, {innerHTML: '', textContent: '', hidden: true});
      return elements.get(id);
    }
  };
  const window = {addEventListener() {}};
  const uiContext = vm.createContext({window, document, console, setTimeout, clearTimeout,
    localStorage: {getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value)}});
  scripts.forEach(script => vm.runInContext(script, uiContext));
  assert.match(elements.get('app').innerHTML, /日常小事/);
  assert.match(elements.get('app').innerHTML, /加载示例任务/);
  assert.equal(elements.get('bootStatus')?.textContent || '', '');
  assert.match(html, /电脑预览 · 数据仅保存在当前浏览器/);
  assert.match(html, /id="appleRem" type="checkbox" disabled/);
  console.log('PASS: preview syntax, CRUD persistence, completion guards, demo isolation, storage failure and tab conflicts.');
})().catch(e => {console.error(e); process.exitCode = 1;});

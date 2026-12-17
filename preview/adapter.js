// Browser storage/bridge adapter. Embedded by scripts/build-preview.cjs.
(() => {
  'use strict';
  window.ldAppleAvailable=false;
  /* SHARED_HELPERS */
  const KEY = 'LittleDays.preview.v1';
  const PREVIOUS = KEY + '.previous';
  let db, lastRaw, fatal;
  function validate(value) {
    if (!value || value.version !== 1 || !Array.isArray(value.tasks) ||
        !Array.isArray(value.cats) || !value.cats.length || !value.settings ||
        !Array.isArray(value.history) || !Array.isArray(value.deleted)) {
      throw Error('预览数据格式异常，原数据未覆盖。请通过浏览器开发者工具备份 localStorage 后检查。');
    }
    return value;
  }
  function persist() {
    const current = localStorage.getItem(KEY);
    if (current !== lastRaw) throw Error('另一个页面更新了预览数据，请刷新后重试。');
    const raw = JSON.stringify(db);
    if (current !== null) localStorage.setItem(PREVIOUS, current);
    localStorage.setItem(KEY, raw);
    lastRaw = raw;
  }
  async function currentSceneLocation(){if(!navigator.geolocation)throw Error('当前浏览器不支持定位');return new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(p=>resolve({name:'当前位置',latitude:p.coords.latitude,longitude:p.coords.longitude}),()=>reject(Error('定位未获授权或暂不可用，请手动填写城市坐标')),{enableHighAccuracy:false,timeout:12000,maximumAge:300000}));}
  /* SHARED_ACTIONS */
  function repairGeneratedNames() {
    // Only match exact mojibake of built-in values; never rewrite user text.
    const saved = db;
    db = fresh();
    demo();
    const defaults = db;
    db = saved;
    const garbled = text => new TextDecoder('windows-1252').decode(new TextEncoder().encode(text));
    let changed = false;
    for (const category of db.cats) {
      const original = defaults.cats.find(c => c.id === category.id);
      if (original && category.name === garbled(original.name)) {
        category.name = original.name;
        changed = true;
      }
    }
    for (const row of [...db.tasks, ...db.history]) {
      if (!row.demo) continue;
      const original = defaults.tasks.find(t => row.name === garbled(t.name));
      if (original) { row.name = original.name; changed = true; }
    }
    return changed;
  }
  try {
    lastRaw = localStorage.getItem(KEY);
    db = lastRaw === null ? fresh() : validate(JSON.parse(lastRaw));
    // Apple integrations never run in the preview.
    db.settings.calendar = false;
    db.settings.reminders = false;
    db.settings.showReminders = false;
    db.lastSync = null;
    const periodsChanged=normalizeQuotaPeriods(db);
    const repaired = repairGeneratedNames();
    const demosUpgraded=upgradeDemoTasks(db);
    if (lastRaw === null || repaired || periodsChanged || demosUpgraded) persist();
    window.previewInitialState = {db: JSON.parse(JSON.stringify(db)), events: []};
  } catch (error) {
    fatal = '无法读取或保存浏览器预览数据：' + error.message;
    window.previewError = fatal;
  }
  let busy = false;
  window.previewRequest = async (action, data = {}) => {
    if (fatal) throw Error(fatal);
    if (busy) throw Error('正在保存，请稍后重试。');
    busy = true;
    const before = JSON.stringify(db);
    try {
      if (['settings', 'sync'].includes(action)) throw Error('电脑预览不支持苹果系统联动，请在 iPhone Scriptable 中测试。');
      if (action === 'events') return {ok: true, events: [], externalReminders: []};
      if (action === 'backup') {
        const blob = new Blob([JSON.stringify(db, null, 2)], {type: 'application/json'});
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'LittleDays-preview-backup-' + ymd() + '.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return {ok: true, message: '已导出预览数据备份'};
      }
      const result = await handle(action, data);
      // UI must not share mutable references with the stored database.
      return JSON.parse(JSON.stringify(result));
    } catch (error) {
      db = JSON.parse(lastRaw||before);
      throw error;
    } finally { busy = false; }
  };
})();

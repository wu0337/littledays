// Browser storage/bridge adapter. Embedded by scripts/build-preview.cjs.
(() => {
  'use strict';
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
  /* SHARED_ACTIONS */
  try {
    lastRaw = localStorage.getItem(KEY);
    db = lastRaw === null ? fresh() : validate(JSON.parse(lastRaw));
    // Apple integrations never run in the preview.
    db.settings.calendar = false;
    db.settings.reminders = false;
    db.lastSync = null;
    if (lastRaw === null) persist();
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
      if (action === 'events') return {ok: true, events: []};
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
      db = JSON.parse(before);
      throw error;
    } finally { busy = false; }
  };
})();

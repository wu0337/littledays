// Reuse the shipped Scriptable source; no separate copy of task rules or UI.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'LittleDays.js'), 'utf8');
function between(start, end) {
  const a = source.indexOf(start), b = source.indexOf(end, a);
  if (a < 0 || b < 0) throw Error('Source layout changed: ' + start);
  return source.slice(a, b);
}
const helpers = source.slice(0, source.indexOf('const fm=FileManager.local()'));
const actions = between('function demo()', '// Optional headless mode:');
const line = source.split('\n').find(l => l.startsWith('const html='));
let html = JSON.parse(line.slice('const html='.length).replace(/;$/, ''));
const adapter = fs.readFileSync(path.join(root, 'preview/adapter.js'), 'utf8')
  .replace('/* SHARED_HELPERS */', () => helpers)
  .replace('/* SHARED_ACTIONS */', () => actions);
html = html.replace(/function native\(action,data=\{\}\)\{.*?\}window\.ldReply=/,
  'function native(action,data={}){return window.previewRequest(action,data)}window.ldReply=');
if (html.includes('window.ldQueue.push({id,action,data})')) throw Error('Bridge replacement failed');
html = html.replace('__LD_INITIAL_STATE__', 'window.previewInitialState')
  .replace('try {window.ldInit(', 'try {if(window.previewError)throw Error(window.previewError);window.ldInit(')
  .replace('<meta charset="utf-8">', () => '<meta charset="utf-8"><script>' + adapter.replace(/<\/script/gi, '<\\/script') + '</script>')
  .replace('<title>Little Days</title>', '<title>Little Days · 电脑预览</title>')
  .replace('<body>', '<body><aside class="preview-notice">电脑预览 · 数据仅保存在当前浏览器 · 苹果系统联动不可用</aside>')
  .replace('</style>', '.preview-notice{padding:10px 16px;text-align:center;background:#e7dfc8;color:#604a36;font-size:12px}html{scrollbar-gutter:stable}</style>')
  .replace('任务、分类和已完成记录保存在 Scriptable 本地文件中。示例任务不会写入系统提醒事项。', '任务、分类和日志保存在当前浏览器中，与手机数据独立。清理浏览器数据会移除预览任务，请及时导出备份。')
  .replace('· Scriptable Edition', '· 电脑预览版')
  .replace('系统日历未连接，可在设置中开启。', '电脑预览不连接苹果日历。')
  .replace('id="appleCal" type="checkbox"', 'id="appleCal" type="checkbox" disabled')
  .replace('id="appleShowRem" type="checkbox"', 'id="appleShowRem" type="checkbox" disabled')
  .replace('id="appleRem" type="checkbox"', 'id="appleRem" type="checkbox" disabled')
  .replace('只读取当前月附近的系统日程，不修改日历。', '电脑预览不支持苹果日历，请在 iPhone Scriptable 中测试。')
  .replace('启用后将真实任务写入独立 Little Days 列表。每次启动、手动同步和任务变更时处理完成状态；不会持续后台运行。关闭后不删除已有系统提醒。', '电脑预览不支持苹果提醒事项和通知，请在 iPhone Scriptable 中测试。')
  .replace('data-action="sync">', 'data-action="sync" disabled>')
  .replace('data-action="repairReminders">', 'data-action="repairReminders" disabled>');
fs.writeFileSync(path.join(root, 'preview/index.html'), html);
console.log('Built preview/index.html');

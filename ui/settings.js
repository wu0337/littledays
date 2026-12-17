/* SETTINGS_MODULE_START */
const settingsHelp={
 appearance:{title:'界面外观',text:'默认跟随系统；也可独立选择明亮或深色。图标统一为 64 像素。'},
 animation:{title:'动画效果',text:'控制场景和操作动画，关闭后保留静态画面。遵循系统「减少动态效果」。'},
 weather:{title:'天气联动',text:'开启后异步更新当地天气，约每 30 分钟缓存；不影响离线任务。天气由 Open-Meteo 提供。可在日夜位置中修改城市或使用一次定位。'},
 showReminders:{title:'显示苹果提醒事项',text:'在今日和日历中只读显示其他列表的未完成提醒，不复制到任务库，也不修改原记录。与任务联动独立。'},
 calendar:{title:'显示苹果日历',text:'只读取当前月附近的系统日程，不修改日历。'},
 reminders:{title:'联动苹果提醒事项',text:'启用后将真实任务写入独立 Little Days 列表。每次启动、手动同步和任务变更时处理完成状态；不会持续后台运行。关闭后不删除已有系统提醒。修复提醒列表会先查找带本 App 专属标记的列表。'},
 sound:{title:'操作音效',text:'按钮、切换、完成和删除各有短音，可随时关闭。App 遵循 iPhone 静音设置。'},
 scene:{title:'场景画法',text:'组合使用四种固定像素云形，随真实云量及天气变化；可进入比较与测试。'},
 developer:{title:'开发者',text:'临时模拟时间、月相和天气，不改变任务数据。'},
 data:{title:'本地数据',text:'任务、分类和已完成记录保存在 Scriptable 本地文件中。示例任务不会写入系统提醒事项。'}
};
function settingsInfoButton(key){return '<button class="setting-info" data-action="settingHelp" data-help="'+key+'" aria-label="'+esc(settingsHelp[key].title)+'说明"><svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path d="M4 1h8v1h2v2h1v8h-1v2h-2v1H4v-1H2v-2H1V4h1V2h2Z" fill="none" stroke="currentColor"/><path d="M7 4h2v2H7ZM7 7h2v5H7Z" fill="currentColor"/></svg></button>';}
function settingsTitle(key,id){return '<div class="setting-title">'+(id?'<label for="'+id+'">':'<strong>')+settingsHelp[key].title+(id?'</label>':'</strong>')+settingsInfoButton(key)+'</div>';}
function settingsToggle(key,id,on,body=''){const unavailable=window.ldAppleAvailable===false&&['appleCal','appleRem','appleShowRem'].includes(id);return '<div class="setting"><div class="setting-head">'+settingsTitle(key,id)+'<input id="'+id+'" type="checkbox" '+(unavailable?'disabled ':'')+(on?'checked':'')+'></div>'+body+'</div>';}
function settingsHTML(){
 const appearance='<div class="setting">'+settingsTitle('appearance')+themeChoices()+'</div>';
 const sync=db.settings.reminders?'<button class="secondary full" data-action="sync">'+(db.systemSyncPending?'重试同步':'立即同步')+'</button><button class="secondary full repair-list" data-action="repairReminders">修复提醒列表</button><div class="sync-status">'+(db.systemSyncPending?'有更改等待同步':db.lastSync?'上次同步 '+esc(new Date(db.lastSync).toLocaleString()):'尚未同步')+'</div>':'';
 return '<section class="settings-group"><h2>界面与反馈</h2><div class="panel">'+appearance+settingsToggle('animation','appAnimations',db.settings.animations!==false)+settingsToggle('sound','appSound',db.settings.sound!==false)+'</div></section>'+
 '<section class="settings-group"><h2>系统连接</h2><div class="panel">'+settingsToggle('calendar','appleCal',db.settings.calendar)+settingsToggle('showReminders','appleShowRem',db.settings.showReminders)+settingsToggle('reminders','appleRem',db.settings.reminders,sync)+settingsToggle('weather','sceneWeather',db.settings.weather,'<button class="secondary full" data-action="environment">日夜位置 · '+esc(scenePlace().name)+'</button>')+'</div></section>'+
 '<section class="settings-group"><h2>数据与工具</h2><div class="panel"><div class="setting">'+settingsTitle('data')+'<button class="secondary full" data-action="backup">导出 JSON 备份</button><button class="secondary full" style="margin-top:8px" data-action="demo">加载示例任务</button><button class="secondary full" style="margin-top:8px" data-action="clearDemo">清除示例任务及日志</button></div><details class="advanced-settings"><summary>开发者与场景</summary><div class="setting">'+settingsTitle('developer')+'<button class="secondary full" data-action="developer">打开场景测试</button></div><div class="setting">'+settingsTitle('scene')+'<button class="secondary full" data-action="cloudReferences">云的画法参考</button></div></details></div></section><p class="app-version">Little Days v1.14.0 · Scriptable Edition</p>';
}
function openSettingsHelp(key){const help=settingsHelp[key];if(!help)return;modal('<div class="sheethead"><h2>'+esc(help.title)+'</h2><button class="close" data-action="close" aria-label="关闭">'+pixelSVG('close')+'</button></div><p class="setting-help-content">'+esc(help.text)+'</p>');}
/* SETTINGS_MODULE_END */

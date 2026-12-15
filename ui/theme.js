/* THEME_MODULE_START */
function themePreference(){return typeof db!=='undefined'&&['light','dark'].includes(db?.settings?.theme)?db.settings.theme:'system';}
function resolvedTheme(){return themePreference()==='system'?(typeof matchMedia==='function'&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):themePreference();}
function applyTheme(){
 const theme=resolvedTheme();if(document.documentElement?.dataset)document.documentElement.dataset.theme=theme;
 try{localStorage.setItem('LittleDays.theme.v1',themePreference());}catch(_){}
}
function themeChoices(){return '<div class="theme-choices" role="group" aria-label="界面外观">'+[['system','跟随系统'],['light','明亮'],['dark','深色']].map(([key,label])=>'<button class="secondary" data-action="theme" data-value="'+key+'" aria-pressed="'+(themePreference()===key)+'">'+label+'</button>').join('')+'</div>';}
if(typeof matchMedia==='function')matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{if(themePreference()==='system')applyTheme();});
/* THEME_MODULE_END */

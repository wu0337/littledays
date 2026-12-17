// Refresh shared UI sources while preserving the paste-and-run iPhone file.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
// Rebuild fixed cloud pixel runs from their readable masters, once on the development machine.
const cloudFile=path.join(root,'ui/clouds.js');
fs.writeFileSync(cloudFile,fs.readFileSync(cloudFile,'utf8').replace(/const cloudPixelArt=\/\* FIXED_CLOUD_PIXELS \*\/[\s\S]*?;\n/,()=> 'const cloudPixelArt=/* FIXED_CLOUD_PIXELS */'+JSON.stringify(require('./lib/cloud-pixels.cjs').compileClouds())+';\n'));
const file = path.join(root, 'LittleDays.js');
let source = fs.readFileSync(file, 'utf8');
const line = source.split('\n').find(l => l.startsWith('const html='));
let html = JSON.parse(line.slice(11).replace(/;$/, ''));
const font = fs.readFileSync(path.join(root, 'assets/fonts/fusion-pixel-12px-zh_hans.woff2')).toString('base64');
const css = fs.readFileSync(path.join(root, 'ui/pixel.css'), 'utf8').trim().replace('/* PIXEL_THEME_END */',()=>fs.readFileSync(path.join(root,'ui/workspace.css'),'utf8')+'\n/* PIXEL_THEME_END */').replace('__PIXEL_FONT__', 'data:font/woff2;base64,' + font);
const sounds = Object.fromEntries(['complete','delete','tap','nav','toggle'].map(kind=>[kind,fs.readFileSync(path.join(root,'assets/sounds',kind+'.wav')).toString('base64')]));
const js = fs.readFileSync(path.join(root, 'ui/interactions.js'), 'utf8').replace('/* FEEDBACK_ASSETS */null',()=>JSON.stringify(sounds));
const sceneImages=Object.fromEntries([['base','countryside-foreground-v5.webp'],['tree','oak-concept-v2.webp']].map(([key,name])=>[key,'data:image/webp;base64,'+fs.readFileSync(path.join(root,'assets/scene',name)).toString('base64')]));
const scene = fs.readFileSync(path.join(root,'ui/scene.js'),'utf8').replace('/* SCENE_ASSETS */null',()=>JSON.stringify(sceneImages)).replace('/* WINDOW_PIXELS */null',()=>JSON.stringify(JSON.parse(fs.readFileSync(path.join(root,'assets/scene/window-panes.json'),'utf8'))));
if (!html.includes('/* PIXEL_THEME_START */') || !html.includes('// Shared WebView/browser UI interactions') || !html.includes('/* SCENE_MODULE_START */')) throw Error('UI source markers missing');
const shared=source.slice(source.indexOf('// Pure date and recurrence helpers'),source.indexOf('const fm=FileManager.local()'));
html=html.replace(/\/\/ Pure date and recurrence helpers[\s\S]*?(?=let db=null)/,()=>shared+'\n');
html = html.replace(/\/\* PIXEL_THEME_START \*\/[\s\S]*?\/\* PIXEL_THEME_END \*\//, () => css);
html = html.replace(/\/\/ Shared WebView\/browser UI interactions[\s\S]*?(?=document.addEventListener\('pointerdown',swipeStart\))/, () => js + '\n');
html = html.replace(/\/\* SCENE_MODULE_START \*\/[\s\S]*?\/\* SCENE_MODULE_END \*\//, () => scene.trim());
for(const [name,marker] of [['icons','ICON'],['pickers','PICKER'],['task-form','TASK_FORM'],['astronomy','ASTRONOMY'],['environment','ENVIRONMENT'],['theme','THEME'],['viewport','VIEWPORT'],['weather-scene','WEATHER_SCENE'],['developer','DEVELOPER'],['clouds','CLOUDS'],['calendar','CALENDAR'],['settings','SETTINGS'],['workspace','WORKSPACE']]){
 const module=fs.readFileSync(path.join(root,'ui',name+'.js'),'utf8');
 const pattern=new RegExp('/\\* '+marker+'_MODULE_START \\*/[\\s\\S]*?/\\* '+marker+'_MODULE_END \\*/');
 if(!pattern.test(html))throw Error('Missing '+marker+' module');
 html=html.replace(pattern,()=>module.trim());
}
source = source.replace(line, () => 'const html=' + JSON.stringify(html) + ';');
fs.writeFileSync(file, source);
console.log('Updated embedded UI and offline font');

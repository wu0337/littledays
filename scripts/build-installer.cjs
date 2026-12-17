// Pin the short Scriptable installer to the exact committed single-file source.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'LittleDays.js'),'utf8');
const widget=fs.readFileSync(path.join(root,'LittleDays-Widget.js'),'utf8');
const revision=cp.execFileSync('git',['rev-list','-1','HEAD','--','LittleDays.js','LittleDays-Widget.js'],{cwd:root,encoding:'utf8'}).trim();
for(const [file,text] of [['LittleDays.js',source],['LittleDays-Widget.js',widget]]){
 const committed=cp.execFileSync('git',['show',revision+':'+file],{cwd:root,encoding:'utf8',maxBuffer:8*1024*1024});
 if(text!==committed)throw Error('Commit '+file+' before pinning its installer.');
}
const version=source.match(/^\/\/ Little Days v([^ ]+)/)[1];
const widgetVersion=widget.match(/^\/\/ Little Days Widget v([^ ]+)/)[1];
const template=fs.readFileSync(path.join(__dirname,'lib/installer-template.js.txt'),'utf8');
fs.writeFileSync(path.join(root,'LittleDays-Installer.js'),template
 .replace('__SOURCE_REVISION__',revision).replace('__SOURCE_LENGTH__',source.length).replace('__SOURCE_VERSION__',version)
 .replace('__WIDGET_LENGTH__',widget.length).replace('__WIDGET_VERSION__',widgetVersion));
console.log('Built combined installer for main v'+version+' / widget v'+widgetVersion+' @ '+revision.slice(0,7));

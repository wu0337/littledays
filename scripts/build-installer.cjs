// Pin the short Scriptable installer to the exact committed single-file source.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'LittleDays.js'),'utf8');
const revision=cp.execFileSync('git',['rev-list','-1','HEAD','--','LittleDays.js'],{cwd:root,encoding:'utf8'}).trim();
const committed=cp.execFileSync('git',['show',revision+':LittleDays.js'],{cwd:root,encoding:'utf8',maxBuffer:8*1024*1024});
if(source!==committed)throw Error('Commit the main script before pinning its installer.');
const version=source.match(/^\/\/ Little Days v([^ ]+)/)[1];
const template=fs.readFileSync(path.join(__dirname,'lib/installer-template.js.txt'),'utf8');
fs.writeFileSync(path.join(root,'LittleDays-Installer.js'),template
 .replace('__SOURCE_REVISION__',revision).replace('__SOURCE_LENGTH__',source.length).replace('__SOURCE_VERSION__',version));
console.log('Built short installer for v'+version+' @ '+revision.slice(0,7));

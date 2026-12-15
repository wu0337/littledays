/* DEVELOPER_MODULE_START */
// Session-only illustration overrides. Domain dates, recurrences and Apple sync always use real time.
const sceneDebug={enabled:false,when:null,weather:null,cloudStyle:null,speed:1,baseAt:0};
function sceneNow(actual=new Date()){return sceneDebug.enabled&&sceneDebug.when!==null?new Date(sceneDebug.when+(actual.getTime()-sceneDebug.baseAt)*sceneDebug.speed):actual;}
function debugWeather(){return sceneDebug.enabled?sceneDebug.weather:null;}
function sceneDebugLabel(){return sceneDebug.enabled?'开发者预览 · '+sceneNow().toLocaleString('zh-CN',{hour12:false})+(sceneDebug.weather?' · '+weatherDescription(sceneDebug.weather.code)+' / 云量 '+sceneDebug.weather.cloudCover+'%':' · 实时天气'):'';}
function applySceneDebug(value){
 if(!validDate(value.day)||!/^\d{2}:\d{2}$/.test(value.time))throw Error('请填写正确的测试日期和时间');
 const [h,m]=value.time.split(':').map(Number);if(h>23||m>59)throw Error('时间无效');
 const when=new Date(value.day+'T'+value.time+':00').getTime();if(!Number.isFinite(when))throw Error('测试时间无效');
 const code=Number(value.code),cover=value.code==='real'?cloudCover(realWeatherView()):Number(value.cloudCover),speed=Number(value.speed);
 if(value.code!=='real'&&![0,1,2,3,45,61,71,95,1000].includes(code)||!Number.isFinite(cover)||cover<0||cover>100||![0,1,60,360].includes(speed))throw Error('测试参数无效');
 Object.assign(sceneDebug,{enabled:true,when,baseAt:Date.now(),speed,weather:value.code==='real'?null:{code,cloudCover:cover,temperature:20,windSpeed:code===1000?45:0}});
 closeModal();render();startSceneClock();
}
function resetSceneDebug(){Object.assign(sceneDebug,{enabled:false,when:null,weather:null,cloudStyle:null,speed:1,baseAt:0});closeModal();render();}
function developerPanel(){
 const now=sceneNow(),day=ymd(now),time=pad(now.getHours())+':'+pad(now.getMinutes()),weather=debugWeather(),live=realWeatherView(),selected=weather?.code??'real',cover=weather?cloudCover(weather):live?cloudCover(live):50;
 modal('<div class="sheethead"><h2>开发者 · 场景测试</h2><button class="close" data-action="close" aria-label="关闭">'+pixelSVG('close')+'</button></div><p class="hint">仅模拟 Banner；任务日期、完成记录、系统提醒与真实天气缓存不受影响。退出预览或重启即恢复。</p><form id="sceneDebugForm"><div class="fields"><div><label class="field" for="debugDay">测试日期</label><input id="debugDay" name="day" value="'+day+'" placeholder="YYYY-MM-DD" pattern="[0-9]{4}-[0-9]{2}-[0-9]{2}" required></div><div><label class="field" for="debugTime">测试时间</label><input id="debugTime" name="time" value="'+time+'" placeholder="HH:mm" pattern="[0-9]{2}:[0-9]{2}" required></div></div><div class="debug-time-presets">'+[['06:00','清晨'],['12:00','正午'],['17:00','傍晚'],['22:00','夜晚']].map(([t,n])=>'<button type="button" class="secondary mini" data-action="debugTime" data-time="'+t+'">'+n+'</button>').join('')+'</div><label class="field" for="debugWeather">天气</label><select id="debugWeather" name="code">'+[['real','使用真实天气'],[0,'晴'],[1,'少云'],[2,'多云'],[3,'阴'],[45,'雾'],[61,'雨'],[71,'雪'],[95,'雷雨'],[1000,'大风']].map(([k,n])=>'<option value="'+k+'" '+(String(selected)===String(k)?'selected':'')+'>'+n+'</option>').join('')+'</select><label class="field" for="debugCover">云量 · <output id="debugCoverValue">'+cover+'%</output></label><input id="debugCover" name="cloudCover" type="range" min="0" max="100" step="1" value="'+cover+'" '+(selected==='real'?'disabled':'')+'><p class="hint">'+(live?'当前实况：'+weatherDescription(live.code)+' · 云量 '+cloudCover(live)+'%（Open-Meteo）':'真实天气尚未开启或暂未取得数据。')+'云量仅在模拟天气时可调。</p><label class="field">时间流速</label><select name="speed">'+[[0,'冻结时间'],[1,'正常流速'],[60,'1 秒 = 1 分钟'],[360,'1 秒 = 6 分钟']].map(([v,n])=>'<option value="'+v+'" '+(sceneDebug.speed===v?'selected':'')+'>'+n+'</option>').join('')+'</select><p class="hint">日期可用于查看不同季节、月相与月出；时间按手机时区输入，天文计算使用已设置的位置。实时天气不随测试日期改变。</p><div class="actions"><button type="button" class="secondary" data-action="resetDebug">恢复真实环境</button><button class="primary" type="submit">应用预览</button></div></form><button class="secondary full" style="margin-top:12px" data-action="cloudReferences">云的四种画法参考</button>');
}
function debugSceneBar(){return sceneDebug.enabled?'<div class="scene-debug-bar"><button data-action="developer">'+esc(sceneDebugLabel())+'</button><button data-action="resetDebug">退出预览</button></div>':'';}
/* DEVELOPER_MODULE_END */

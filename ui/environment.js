/* ENVIRONMENT_MODULE_START */
const DEFAULT_SCENE_PLACE={name:'上海',latitude:31.2304,longitude:121.4737};
function scenePlace(){const place=typeof db!=='undefined'&&db?.settings?.sceneLocation;return place&&Number.isFinite(place.latitude)&&Number.isFinite(place.longitude)?place:DEFAULT_SCENE_PLACE;}
const sceneWeather={key:null,value:null,at:0,pending:false,error:false};
function weatherDescription(code){if(code===1000)return '大风';if(code===0)return '晴';if(code===1)return '少云';if(code===2)return '多云';if(code===3)return '阴';if([45,48].includes(code))return '雾';if([51,53,55,56,57].includes(code))return '毛毛雨';if([61,63,65,66,67,80,81,82].includes(code))return '雨';if([71,73,75,77,85,86].includes(code))return '雪';if([95,96,99].includes(code))return '雷雨';return '天气';}
function weatherKey(place){return place.latitude.toFixed(1)+','+place.longitude.toFixed(1);}
function realWeatherView(){if(typeof db==='undefined'||!db.settings.weather)return null;const place=scenePlace();return sceneWeather.key===weatherKey(place)?sceneWeather.value:null;}
function weatherView(){return typeof debugWeather==='function'&&debugWeather()||realWeatherView();}
function cloudCover(value){if(!value)return 25;if(Number.isFinite(value.cloudCover))return Math.max(0,Math.min(100,value.cloudCover));return value.code===0?0:value.code===1?20:value.code===2?60:value.code===1000?35:100;}
function weatherCaption(){const value=weatherView();return value?(value.windSpeed>=30&&value.code!==1000?'大风 · ':'')+weatherDescription(value.code)+' '+Math.round(value.temperature)+'°':typeof db!=='undefined'&&db.settings.weather?(sceneWeather.error?'天气暂不可用':'天气更新中'):'日夜随本地天文时间变化';}
function updateWeatherCaption(){if(typeof document.querySelectorAll==='function')document.querySelectorAll('.banner-weather').forEach(node=>{node.textContent=scenePlace().name+' · '+weatherCaption();});}
async function ensureSceneWeather(force=false){
  if(typeof db==='undefined'||!db.settings.weather||sceneWeather.pending||typeof fetch!=='function'||document.hidden)return;
  const place=scenePlace(),key=weatherKey(place),now=Date.now();
  if(!force&&sceneWeather.key===key&&now-sceneWeather.at<1800000)return;
  try{const cached=JSON.parse(localStorage.getItem('LittleDays.weather.v3')||'null');if(!force&&cached?.key===key&&now-cached.at<1800000){Object.assign(sceneWeather,cached,{error:false});updateWeatherCaption();refreshPixelScene();return;}}catch(_){}
  if(sceneWeather.key!==key){sceneWeather.value=null;sceneWeather.at=0;}sceneWeather.pending=true;sceneWeather.key=key;sceneWeather.error=false;
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
  try{
    const url='https://api.open-meteo.com/v1/forecast?latitude='+place.latitude.toFixed(1)+'&longitude='+place.longitude.toFixed(1)+'&current=temperature_2m,weather_code,is_day,cloud_cover,wind_speed_10m&timezone=auto';
    const response=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!response.ok)throw Error('weather');
    const data=await response.json(),value={temperature:Number(data.current?.temperature_2m),code:Number(data.current?.weather_code),cloudCover:Number.isFinite(data.current?.cloud_cover)?data.current.cloud_cover:null,windSpeed:Number(data.current?.wind_speed_10m)||0};
    if(!Number.isFinite(value.temperature)||!Number.isFinite(value.code))throw Error('weather');
    // A disabled/changed setting cannot apply a response from an old location.
    if(db.settings.weather&&weatherKey(scenePlace())===key){Object.assign(sceneWeather,{value,at:Date.now(),error:false});try{localStorage.setItem('LittleDays.weather.v3',JSON.stringify({key,value,at:sceneWeather.at}));}catch(_){}}
  }catch(_){sceneWeather.error=true;sceneWeather.at=Date.now()-1500000;}
  finally{clearTimeout(timeout);sceneWeather.pending=false;updateWeatherCaption();refreshPixelScene();if(db.settings.weather&&weatherKey(scenePlace())!==key)setTimeout(()=>ensureSceneWeather(),0);}
}
function environmentEditor(){const p=scenePlace();modal('<div class="sheethead"><h2>日夜位置与天气</h2><button class="close" data-action="close" aria-label="关闭">'+pixelSVG('close')+'</button></div><p class="hint">上海为默认位置。天文计算在本地完成；定位只在点击时读取，不持续追踪。</p><button class="secondary full" data-action="locateScene">使用当前位置</button><form id="sceneLocationForm"><label class="field">地点名称</label><input name="placeName" maxlength="30" value="'+esc(p.name)+'"><div class="fields"><div><label class="field">纬度</label><input name="latitude" type="number" step="any" min="-90" max="90" value="'+p.latitude+'" required></div><div><label class="field">经度</label><input name="longitude" type="number" step="any" min="-180" max="180" value="'+p.longitude+'" required></div></div><p class="hint">可直接填写城市中心坐标。天气开启后会向 Open-Meteo 发送约 10km 精度的区域坐标；不发送任务内容。</p><div class="actions"><button type="button" class="secondary" data-action="resetScenePlace">恢复上海</button><button type="submit" class="primary">保存位置</button></div></form>');}
/* ENVIRONMENT_MODULE_END */

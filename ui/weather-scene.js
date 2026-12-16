/* WEATHER_SCENE_MODULE_START */
function sceneWeatherKind(value){if(!value)return 'clear';const c=value.code;if([95,96,99].includes(c))return 'storm';if([71,73,75,77,85,86].includes(c))return 'snow';if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(c))return 'rain';if([45,48].includes(c))return 'fog';if(c===1000||(value.windSpeed||0)>=30)return 'wind';return c===3?'overcast':'clear';}
function weatherSceneHTML(s){
 const kind=sceneWeatherKind(weatherView()),random=cloudRandom(sceneCloudSeed(s)+41),delay=(period)=>'-'+((s.seconds+random()*period)%period).toFixed(2)+'s';let out='';
 if(kind==='overcast')out='<rect class="weather-shade scene-wind" x="0" y="-300" width="640" height="556" fill="url(#weather-veil)"/>';
 if(kind==='rain'||kind==='storm')for(let i=0;i<(kind==='storm'?30:22);i++){const x=Math.round(110+random()*550),y=Math.round(-130+random()*380),duration=.7+random()*.5;out+='<g transform="translate('+x+' '+y+')"><path class="weather-rain scene-wind" d="M0 0l-3 11" fill="none" stroke="#d3e2e3" stroke-width=".65" style="--period:'+duration+'s;animation-delay:'+delay(duration)+'"/></g>';}
 if(kind==='snow')for(let i=0;i<22;i++){const x=Math.round(110+random()*550),y=Math.round(-120+random()*380),duration=5+random()*4;out+='<g transform="translate('+x+' '+y+')"><rect class="weather-snow scene-wind" width="'+(i%3===0?1.5:1)+'" height="'+(i%3===0?1.5:1)+'" fill="#f8f3df" style="--period:'+duration+'s;animation-delay:'+delay(duration)+'"/></g>';}
 if(kind==='fog')for(let i=0;i<3;i++)out+='<rect class="weather-fog scene-wind" x="70" y="'+(140+i*25)+'" width="620" height="45" fill="url(#weather-mist)" style="--period:'+(17+i*5)+'s;animation-delay:'+delay(17+i*5)+'"/>';
 if(kind==='wind')for(let i=0;i<8;i++){const duration=2.4+random()*1.8;out+='<g transform="translate('+Math.round(125+random()*480)+' '+Math.round(142+random()*95)+')"><path class="weather-wind scene-wind" d="M0 0h'+(7+i%4*3)+'" stroke="#d6dfcd" stroke-width=".8" style="--period:'+duration+'s;animation-delay:'+delay(duration)+'"/></g>';}
 if(kind==='storm')out+='<rect style="animation-delay:-'+(s.seconds%13).toFixed(2)+'s" class="weather-flash scene-wind" x="0" y="-300" width="640" height="556" fill="#fff3d7"/><path style="animation-delay:-'+(s.seconds%13).toFixed(2)+'s" class="weather-lightning scene-wind" d="M466 68l-9 19h8l-5 16 18-23h-9l7-12Z" fill="#f5e8b6"/>';
 return out;
}
function sceneViewport(){
 const root=typeof document!=='undefined'?document.documentElement:null,style=typeof getComputedStyle==='function'&&root?getComputedStyle(root):null;
 const safe=Math.max(0,parseFloat(style?.getPropertyValue('--scene-safe-top'))||0),base=Math.max(1,parseFloat(style?.getPropertyValue('--scene-base-height'))||144);
 const width=Math.min(620,root?.clientWidth||(typeof window!=='undefined'&&window.innerWidth)||528),height=(base+safe)*528/width;
 return {top:256-height,height};
}
/* WEATHER_SCENE_MODULE_END */

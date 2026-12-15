/* ASTRONOMY_MODULE_START */
// Original implementation of standard low-precision orbital/spherical equations.
// References and numerical scope are recorded in docs/ASTRONOMY.md. No ephemeris downloads.
const skyMath=(()=>{
  const R=Math.PI/180,sd=x=>Math.sin(x*R),cd=x=>Math.cos(x*R),at=(y,x)=>Math.atan2(y,x)/R;
  const mod=(x,n=360)=>(x%n+n)%n,wrap=x=>mod(x+180)-180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function eccentric(mean,e){let E=mean*R+e*Math.sin(mean*R);for(let i=0;i<6;i++)E-=(E-e*Math.sin(E)-mean*R)/(1-e*Math.cos(E));return E;}
  function equatorial(lon,lat,obliquity){const x=cd(lon)*cd(lat),y=sd(lon)*cd(lat)*cd(obliquity)-sd(lat)*sd(obliquity),z=sd(lon)*cd(lat)*sd(obliquity)+sd(lat)*cd(obliquity);return {ra:mod(at(y,x)),dec:Math.asin(clamp(z,-1,1))/R};}
  function horizontal(eq,jd,latitude,longitude){
    const T=(jd-2451545)/36525,lst=mod(280.46061837+360.98564736629*(jd-2451545)+.000387933*T*T-T*T*T/38710000+longitude),hourAngle=wrap(lst-eq.ra);
    const altitude=Math.asin(clamp(sd(latitude)*sd(eq.dec)+cd(latitude)*cd(eq.dec)*cd(hourAngle),-1,1))/R;
    const azimuth=mod(at(sd(hourAngle),cd(hourAngle)*sd(latitude)-Math.tan(eq.dec*R)*cd(latitude))+180);
    return {altitude,azimuth,hourAngle};
  }
  function calculate(date,latitude=31.2304,longitude=121.4737){
    const jd=date.getTime()/86400000+2440587.5,d=jd-2451543.5,ob=23.4393-.0000003563*d;
    const Ms=mod(356.0470+.9856002585*d),ws=282.9404+.0000470935*d,es=.016709-.000000001151*d,Es=eccentric(Ms,es);
    const solarLongitude=mod(at(Math.sqrt(1-es*es)*Math.sin(Es),Math.cos(Es)-es)+ws),sunEq=equatorial(solarLongitude,0,ob),sun=horizontal(sunEq,jd,latitude,longitude);
    const N=mod(125.1228-.0529538083*d),i=5.1454,w=mod(318.0634+.1643573223*d),M=mod(115.3654+13.0649929509*d),e=.0549,E=eccentric(M,e);
    const xv=60.2666*(Math.cos(E)-e),yv=60.2666*Math.sqrt(1-e*e)*Math.sin(E),v=at(yv,xv);let distance=Math.hypot(xv,yv);
    const u=v+w,x=distance*(cd(N)*cd(u)-sd(N)*sd(u)*cd(i)),y=distance*(sd(N)*cd(u)+cd(N)*sd(u)*cd(i)),z=distance*sd(u)*sd(i);
    let lon=at(y,x),lat=at(z,Math.hypot(x,y));const L=M+w+N,D=L-(Ms+ws),F=L-N;
    lon+=-1.274*sd(M-2*D)+.658*sd(2*D)-.186*sd(Ms)-.059*sd(2*M-2*D)-.057*sd(M-2*D+Ms)+.053*sd(M+2*D)+.046*sd(2*D-Ms)+.041*sd(M-Ms)-.035*sd(D)-.031*sd(M+Ms)-.015*sd(2*F-2*D)+.011*sd(M-4*D);
    lat+=-.173*sd(F-2*D)-.055*sd(M-F-2*D)-.046*sd(M+F-2*D)+.033*sd(F+2*D)+.017*sd(2*M+F);
    distance+=-.58*cd(M-2*D)-.46*cd(2*D);
    const moonEq=equatorial(lon,lat,ob),moon=horizontal(moonEq,jd,latitude,longitude);moon.altitude-=Math.asin(1/distance)/R*cd(moon.altitude);
    const elongation=Math.acos(clamp(cd(lon-solarLongitude)*cd(lat),-1,1)),fraction=(1-Math.cos(elongation))/2,phase=mod(lon-solarLongitude)/360;
    const phaseName=phase<.03||phase>.97?'新月':phase<.22?'蛾眉月':phase<.28?'上弦月':phase<.47?'盈凸月':phase<.53?'满月':phase<.72?'亏凸月':phase<.78?'下弦月':'残月';
    return {sun,moon:{...moon,fraction,phase,phaseName,waxing:phase<.5},latitude,longitude};
  }
  function point(body){return {x:Math.round(445+145*Math.sin(body.hourAngle*R)),y:Math.round(185-110*Math.sin(Math.max(-8,body.altitude)*R))};}
  return {calculate,point,clamp};
})();
/* ASTRONOMY_MODULE_END */

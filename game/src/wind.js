export function createWind(){return {level:1,time:0,gust:0,gustCooldown:5,force:0};}
export function updateWind(wind,dt,score,random){
  wind.time+=dt;wind.difficulty=1+wind.time/60;wind.level=Math.floor(wind.difficulty);
  wind.gustCooldown-=dt;wind.gust=Math.max(0,wind.gust-dt);
  if(wind.gustCooldown<=0){const storm=wind.level%3===0;wind.gust=storm?3.2:2.2;wind.gustCooldown=Math.max(7,16-wind.level*.6);wind.force=(random()<.5?-1:1)*(storm?250:130+wind.level*12);return true;}
  return false;
}

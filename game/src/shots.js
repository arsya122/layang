import {spawnRival} from './rivals.js';
import {updateRivals} from './rivals.js';
import {steerKite} from './kite.js';
import {findCuts} from './cutting.js';
import {updateWind} from './wind.js';
import {burst} from './particles.js';

/** Fly a fresh world through the real steering, rival and cut systems before framing the shot. */
export function simulateAutopilot(state,random,seconds=6){
  const step=1/60,steps=Math.floor(seconds/step);
  for(let i=0;i<steps;i++){
    updateWind(state.wind,step,state.score,random);
    let target=null,best=Infinity;
    for(const rival of state.rivals){if(!rival.alive)continue;const distance=Math.hypot(rival.x-state.player.x,rival.y-state.player.y);if(distance<best){best=distance;target=rival;}}
    const controls={left:false,right:false,up:false,down:false,pointer:target?{active:true,x:target.x+85,y:target.y-65}:{active:true,x:640,y:330}};
    steerKite(state.player,controls,step,1280,720,state.wind.gust>0?state.wind.force:0);
    updateRivals(state.rivals,state.player,step,state.wind.level,random);
    for(const rival of state.rivals){if(!rival.alive)continue;const result=findCuts(state.player,[rival]);if(!result)continue;if(result.above){rival.alive=false;state.kitesCut++;state.score+=100;burst(rival.x,rival.y,12,rival.color,random,180);}}
  }
}
/** Deterministic presentation states assembled by the same world objects and renderer as play. */
export function shotSetup(name,state,random){
  state.wind.time=58;state.wind.level=2;state.score=1250;state.lives=3;state.rivals=[];state.player.x=680;state.player.y=365;state.player.oldX=625;state.player.oldY=405;
  if(name==='cover'){state.rivals.push(Object.assign(spawnRival(random,0),{x:650,y:385,oldX:660,oldY:365,anchor:{x:880,y:610}}));state.player.x=690;state.player.y=340;state.player.oldX=625;state.player.oldY=425;state.flash=.3;state.cutPop=1;burst(650,385,22,'#ffe2a1',random,240);state.phase='play';}
  else if(name==='traffic'){for(let i=0;i<3;i++)state.rivals.push(Object.assign(spawnRival(random,i),{x:370+i*245,y:320+i%2*70,anchor:{x:200+i*350,y:610}}));state.wind.gust=1.5;state.combo=2;state.comboTime=.6;state.score=2850;state.phase='play';}
  else if(name==='storm'){state.wind.level=6;state.wind.gust=2.2;state.lives=1;state.score=4680;for(let i=0;i<5;i++)state.rivals.push(Object.assign(spawnRival(random,i,true),{x:240+i*190,y:280+(i%2)*105,anchor:{x:120+i*220,y:620}}));state.phase='play';}
  else if(name==='gameover'){state.lives=0;state.score=6840;state.kitesCut=37;state.bestCombo=6;state.wind.level=8;for(let i=0;i<4;i++){const r=spawnRival(random,i);r.alive=false;state.rivals.push(r);}state.phase='game-over';}
  else {state.phase='play';state.rivals=[spawnRival(random,0)];}
}

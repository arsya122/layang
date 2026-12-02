const COLORS=['#f6d36d','#f18765','#93d6c7','#d8a9e8','#f6f0df','#83aee0'];
export function spawnRival(random,index=0,storm=false) {
  const x=170+random()*940,y=250+random()*245;
  return {x,y,oldX:x,oldY:y,vx:(random()-.5)*80,vy:0,anchor:{x:180+random()*920,y:624},color:COLORS[index%COLORS.length],state:'drift',timer:.25+random()*.25,alive:true,angle:0,storm};
}
export function updateRivals(rivals,player,dt,windLevel,random) {
  for(const rival of rivals){
    if(!rival.alive)continue;
    rival.oldX=rival.x;rival.oldY=rival.y;rival.timer-=dt;
    if(rival.timer<=0){
      const distance=Math.hypot(player.x-rival.x,player.y-rival.y);
      if(rival.state==='drift')rival.state=distance<370?'hunt':'drift';
      else if(rival.state==='hunt')rival.state=distance>490?'flee':'hunt';
      else rival.state='drift';
      rival.timer=.2+random()*.3;
    }
    const targetX=rival.state==='hunt'?player.x:rival.anchor.x+Math.sin(performance.now()/1100+rival.y)*130;
    const targetY=rival.state==='hunt'?player.y-24:280+Math.sin(performance.now()/800+rival.x)*48;
    const speed=(92+windLevel*17)*Math.sqrt(1+windLevel/4);
    rival.vx+=(Math.sign(targetX-rival.x)*speed-rival.vx)*dt*1.4;
    rival.vy+=(Math.sign(targetY-rival.y)*speed*.72-rival.vy)*dt*1.2;
    rival.x=Math.max(100,Math.min(1180,rival.x+rival.vx*dt));rival.y=Math.max(195,Math.min(525,rival.y+rival.vy*dt));
  }
}

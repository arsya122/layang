import {drawKite} from './kite.js';
import {drawParticles} from './particles.js';
export function drawWorld(ctx,state,time){
  const sky=ctx.createLinearGradient(0,0,0,720);sky.addColorStop(0,state.wind.level>=5?'#5a5362':'#e88d67');sky.addColorStop(.5,'#efb07a');sky.addColorStop(1,'#7ab0a4');ctx.fillStyle=sky;ctx.fillRect(0,0,1280,720);
  ctx.fillStyle='#ffe0a0';ctx.beginPath();ctx.arc(1000,465,67,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#f8d39a33';for(let i=0;i<9;i++){const x=(i*183+time*8)%1450-80;ctx.beginPath();ctx.ellipse(x,230+i%3*48,75,9,0,0,Math.PI*2);ctx.fill();}
  for(let i=0;i<18;i++){const x=i*83-30,h=90+(i*47)%145;ctx.fillStyle=i%3?'#31535a':'#284951';ctx.fillRect(x,635-h,70,h);ctx.fillStyle='#203f48';ctx.beginPath();ctx.moveTo(x-8,635-h);ctx.lineTo(x+34,610-h);ctx.lineTo(x+78,635-h);ctx.fill();}
  // A mosque silhouette gives the skyline a local sense of place.
  ctx.fillStyle='#25464f';ctx.fillRect(833,515,82,120);ctx.fillRect(855,469,38,46);ctx.beginPath();ctx.moveTo(850,469);ctx.lineTo(874,433);ctx.lineTo(899,469);ctx.fill();ctx.fillRect(871,390,6,43);ctx.beginPath();ctx.arc(874,390,5,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#714c45';ctx.lineWidth=2;ctx.setLineDash([5,7]);for(const r of state.rivals){if(!r.alive)continue;ctx.beginPath();ctx.moveTo(r.anchor.x,r.anchor.y);ctx.lineTo(r.x,r.y+12);ctx.stroke();}ctx.setLineDash([]);
  ctx.strokeStyle='#ffe8c9';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(state.player.anchor.x,state.player.anchor.y);ctx.lineTo(state.player.x,state.player.y+12);ctx.stroke();
  for(const r of state.rivals){if(r.alive)drawKite(ctx,r,r.color,1);}
  drawKite(ctx,state.player,'#e65248',1+state.player.dive*.08);drawParticles(ctx);
  if(state.wind.gust>0){ctx.save();ctx.strokeStyle='#fff6df88';ctx.lineWidth=2;for(let i=0;i<19;i++){const y=(i*43+time*220)%560+90,x=(i*177+time*155)%1300-10;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+45+state.wind.level*4,y-8);ctx.stroke();}ctx.restore();}
  if(state.flash>0){ctx.fillStyle=`rgba(255,247,210,${Math.min(.55,state.flash*.7)})`;ctx.fillRect(0,0,1280,720);}
}

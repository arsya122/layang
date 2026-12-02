const pool=Array.from({length:72},()=>({active:false,x:0,y:0,vx:0,vy:0,life:0,max:0,color:'#fff',size:2}));
let trauma=0,freeze=0;
export function burst(x,y,count,color,random,speed=220){
  let made=0;for(const p of pool){if(p.active)continue;const angle=random()*Math.PI*2,magnitude=speed*(.3+random()*.7);Object.assign(p,{active:true,x,y,vx:Math.cos(angle)*magnitude,vy:Math.sin(angle)*magnitude,life:.35+random()*.45,max:.8,color,size:2+random()*4});if(++made>=count)break;}trauma=Math.max(trauma,count>20?.78:.38);freeze=Math.max(freeze,count>20?.11:.055);
}
export function updateParticles(dt){for(const p of pool){if(!p.active)continue;p.life-=dt;if(p.life<=0){p.active=false;continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.985;p.vy=p.vy*.985+36*dt;}trauma=Math.max(0,trauma-dt*1.25);freeze=Math.max(0,freeze-dt);}
export function drawParticles(ctx){for(const p of pool){if(!p.active)continue;ctx.globalAlpha=Math.min(1,p.life*2);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size*Math.min(1,p.life*3),0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}
export function shakeOffset(time){const amount=trauma*trauma*12;return {x:Math.sin(time*53)*amount,y:Math.sin(time*71+2)*amount};}
export function hitStop(){return freeze;}

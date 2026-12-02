export function createKite(x = 465, y = 360) {
  return { x, y, vx:0, vy:0, oldX:x, oldY:y, tilt:0, dive:0, anchor:{x:360,y:616}, invulnerable:0 };
}

export function steerKite(kite, controls, dt, width, height, windX = 0) {
  let dx = (controls.right ? 1 : 0) - (controls.left ? 1 : 0);
  let dy = (controls.down ? 1 : 0) - (controls.up ? 1 : 0);
  if (controls.pointer?.active) {
    dx += Math.max(-1, Math.min(1, (controls.pointer.x - kite.x) / 110));
    dy += Math.max(-1, Math.min(1, (controls.pointer.y - kite.y) / 110));
  }
  const magnitude = Math.hypot(dx,dy) || 1;
  kite.oldX = kite.x; kite.oldY = kite.y;
  kite.vx += (dx / magnitude * 390 + windX - kite.vx) * Math.min(1, dt * 3.5);
  kite.vy += (dy / magnitude * 330 - 18 - kite.vy) * Math.min(1, dt * 3.5);
  kite.x = Math.max(90, Math.min(width-90, kite.x + kite.vx * dt));
  kite.y = Math.max(185, Math.min(height-195, kite.y + kite.vy * dt));
  kite.tilt = Math.max(-0.55,Math.min(0.55,kite.vx/720));
  kite.dive = Math.max(0,Math.min(1,(kite.vy+150)/430));
  kite.invulnerable = Math.max(0,kite.invulnerable-dt);
}

export function stringSegment(kite) { return [kite.anchor, {x:kite.x,y:kite.y+12}]; }

export function drawKite(ctx, kite, color, scale = 1) {
  ctx.save(); ctx.translate(kite.x,kite.y); ctx.rotate(kite.tilt); ctx.scale(scale,scale);
  ctx.beginPath();ctx.moveTo(0,-27);ctx.lineTo(20,0);ctx.lineTo(0,27);ctx.lineTo(-20,0);ctx.closePath();
  ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#fff4d6';ctx.lineWidth=2;ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(0,23);ctx.moveTo(-16,0);ctx.lineTo(16,0);ctx.strokeStyle='#fff7df99';ctx.lineWidth=1.4;ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,27);ctx.quadraticCurveTo(9,41,Math.sin(performance.now()/150)*8,54);ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();
  ctx.restore();
}

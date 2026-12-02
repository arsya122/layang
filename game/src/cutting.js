export function segmentsCross(a,b,c,d) {
  const cross=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);
  const ab1=cross(a,b,c),ab2=cross(a,b,d),cd1=cross(c,d,a),cd2=cross(c,d,b);
  return ab1*ab2<0 && cd1*cd2<0;
}
export function distanceToSegment(p,a,b) {
  const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));
  return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);
}
export function findCuts(player, rivals) {
  const from={x:player.oldX,y:player.oldY+12},to={x:player.x,y:player.y+12};
  for(const rival of rivals){
    if(!rival.alive)continue;
    const a=rival.anchor,b={x:rival.x,y:rival.y+12};
    if(segmentsCross(from,to,a,b))return {rival,above:player.y<rival.y+8};
  }
  return null;
}

export function pointerFilter(){
 let x=0,y=0,readyAt=0
 function reset(){x=y=0;readyAt=performance.now()+125}
 return {reset,add(dx,dy,sens){
  if(performance.now()<readyAt||!Number.isFinite(dx+dy)||Math.abs(dx)>320||Math.abs(dy)>185)return
  x+=Math.min(68,Math.max(-68,dx))*.003*sens
  y+=Math.min(42,Math.max(-42,dy))*.0025*sens
 },take(dt){
  let a=Math.min(.105,dt*5.6),b=Math.min(.056,dt*3.2)
  const result=[Math.min(a,Math.max(-a,x)),Math.min(b,Math.max(-b,y))]
  x=y=0;return result
 }}
}

import {Vector3} from 'three'
import {detour} from './wayfinding.js'

// One closure snapshot for navigation, pedestrians, traffic and patrols.
// Rebuild only when a barricade changes or a disabled car moves.
export function closures(){
 let stamp='',zones=[],revision=0
 function update(gates,vehicles){
  const next=[]
  for(const g of gates)if(g.root.visible&&g.height>.42){
   const p=g.root.position,a=g.root.rotation.y
   for(const b of g.bars)if(!b.broken)next.push([p.x+Math.cos(a)*b.j*1.42,p.z-Math.sin(a)*b.j*1.42,.77])
  }
  for(const v of vehicles)if(v.root.visible&&(v.burning||v.wreck)){
   const p=v.root.position;next.push([p.x,p.z,v.bike?1:2.05])
  }
  const hash=next.flat().map(v=>Math.round(v*4)).join('/')
  if(stamp!==hash){stamp=hash;revision++;zones=next}
 }
 function closed(x,z,r=.28){
  return zones.some(([a,b,s])=>(a-x)**2+(b-z)**2<(s+r)**2)
 }
 function patrol(u,p,heading,time,blocked){
  if(u.routeVersion!==revision){u.skirt=null;u.planAt=0;u.routeVersion=revision}
  const test=(x,z)=>closed(x,z,1.16)||blocked(x,z,1.16,u.v)
  if(!u.skirt?.length||time>=u.retry){
   if(time<(u.planAt||0))return heading
   u.planAt=time+.38
   const dx=Math.sin(heading),dz=-Math.cos(heading)
   if(![2.6,4.3,6,7.7].some(d=>test(p.x+dx*d,p.z+dz*d)))return heading
   u.skirt=detour(p,new Vector3(p.x+dx*12,0,p.z+dz*12),test)
   u.retry=time+1.5
  }
  while(u.skirt.length&&p.distanceToSquared(u.skirt[0])<1.2)u.skirt.shift()
  const dest=u.skirt[0]
  return dest?Math.atan2(dest.x-p.x,p.z-dest.z):heading
 }
 return {closed,update,patrol,get revision(){return revision}}
}

// Plan a lateral lane change on the existing road curve. Sample the whole
// corridor first and never choose a route through the player or a pedestrian.
export function laneOffset(car,at,axis,parked,people,player,cars,dt,road){
 const old=car.offset||0
 car.planIn=(car.planIn||0)-dt
 if(car.planIn<=0||car.roadRevision!==road.revision){
  car.planIn=.27;car.roadRevision=road.revision
  const path=Array.from({length:17},(_,i)=>at(i))
  function usable(side){
   for(let j=0;j<path.length;j++){
    const off=old+(side-old)*Math.min(1,j/6)
    const x=path[j].x-axis.z*off,z=path[j].z+axis.x*off
    if(road.blocked(x,z,1.09,car)||road.closed(x,z,1.16))return false
    if(side&&((player.x-x)**2+(player.z-z)**2<2.56||people.some(o=>o.p.root.visible&&Math.hypot(o.p.root.position.x-x,o.p.root.position.z-z)<1.48)))return false
    for(const v of parked)if(v.root.visible&&Math.abs(v.speed||0)<.9&&Math.hypot(v.root.position.x-x,v.root.position.z-z)<(v.bike?1.68:2.58))return false
    if(side&&cars.some(v=>v!==car&&v.root.visible&&Math.hypot(v.root.position.x-x,v.root.position.z-z)<2.66))return false
   }
   return true
  }
  car.lane=[0,...(old<0?[-3.35,3.35]:[3.35,-3.35]),5.6,-5.6].find(usable)??old
 }
 const v=dt*Math.min(4.5,1.5+(car.pace||0)*.45)
 return old+Math.max(-v,Math.min(v,(car.lane||0)-old))
}

// Expand building footprints by rotor radius. Start climbing before crossing
// a roof and hold horizontal movement until the next segment is clear.
export function airspace(blocks){
 function floor(a,b,pad=6){
  let h=0
  for(const o of blocks){
   if(o.gone||o.roof+pad<=h||Math.max(a.x,b.x)<o.l-pad||Math.min(a.x,b.x)>o.h+pad||Math.max(a.z,b.z)<o.u-pad||Math.min(a.z,b.z)>o.b+pad)continue
   let lo=0,hi=1
   for(const [p,d,min,max] of [[a.x,b.x-a.x,o.l-pad,o.h+pad],[a.z,b.z-a.z,o.u-pad,o.b+pad]]){
    if(!d)continue
    const u=(min-p)/d,v=(max-p)/d
    lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))
   }
   if(lo<=hi)h=Math.max(h,o.roof+pad)
  }
  return h
 }
 function move(p,goal,dt,speed){
  const altitude=Math.max(goal.y,floor(p,goal))
  const next=goal.clone().setY(p.y).sub(p).clampLength(0,dt*speed).add(p)
  p.y+=Math.max(-dt*5,Math.min(dt*12,altitude-p.y))
  if(p.y+.001>=floor(p,next)){p.x=next.x;p.z=next.z}
 }
 return {floor,move}
}

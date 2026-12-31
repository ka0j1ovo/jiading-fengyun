import {Vector3,MathUtils} from 'three'
const {clamp,damp,lerp}=MathUtils

export function seatNearby(p,benches,blocked,occluded=()=>false){
 let best=null,nearest=Infinity
 for(const b of benches){
  if(b.moving)continue
  const dx=p.x-b.x,dz=p.z-b.z,front=dx*b.tz-dz*b.tx,along=dx*b.tx+dz*b.tz
  // Distance to the full seat edge, not just the centre of the cushion.
  const d=front**2+Math.max(0,Math.abs(along)-.8)**2
  if(d>2.25**2||d>=nearest||Math.abs(along)>2.05||front<-.55)continue
  const offset=clamp(along,-.46,.46)
  const center=new Vector3(b.x+b.tx*offset,0,b.z+b.tz*offset)
  if(occluded(p,center))continue
  for(const side of [0,-.46,.46]){
   const stand=center.clone().add(new Vector3(b.tz+side*b.tx,0,-b.tx+side*b.tz))
   if(blocked(stand.x,stand.z,.29))continue
   nearest=d
   best={center,stand,from:p.clone(),yaw:Math.atan2(b.tz,b.tx),progress:0,blend:0,leaving:false}
   break
  }
 }
 return best
}
export function sitPose(seat,hero,dt,time){
 const v=seat.progress=clamp(seat.progress+(seat.leaving?-1:1)*dt/.68,0,1)
 const k=seat.blend=v*v*(3-2*v),mid=Math.sin(Math.PI*k)
 const p=hero.root.position
 p.lerpVectors(seat.leaving?seat.stand:seat.from,seat.center,k)
 hero.pose(time*2,0,false,false,time)
 hero.hips.position.y=lerp(hero.hips.position.y,.586,k)
 hero.chest.rotation.x=-mid*.51-k*.055
 for(const j of hero.joints){
  j.thigh.rotation.x=lerp(j.thigh.rotation.x,1.43,k)
  j.knee.rotation.x=lerp(j.knee.rotation.x,-1.48,k)
  j.ankle.rotation.x=-j.thigh.rotation.x-j.knee.rotation.x
  j.arm.rotation.x=.25*mid+.19*k
  j.elbow.rotation.x=.15+1.14*k
 }
 return v===0&&seat.leaving
}
export function walkingView(){
 let focus=0,distance=4.6,desired=4.6,held=false
 return {
  get focus(){return focus},get held(){return held},
  press(){held=true},release(){held=false},
  scroll(delta){desired=clamp(desired+Math.sign(delta)*.46,2.15,6.15)},
  reset(){focus=0;held=false;distance=desired=4.6},
  advance(dt,walking){
   if(!walking)held=false
   focus=damp(focus,held?1:0,15,dt)

   distance=damp(distance,desired,11,dt)
  },
  place(aim,yaw,cast,probe,armed=false){
   const direction=new Vector3(Math.cos(yaw),0,Math.sin(yaw))
   const amount=lerp(clamp(distance*.24,.72,1.38),.87,focus)
   if(amount>.002){
    cast.set(aim,direction)
    aim.addScaledVector(direction,Math.max(0,probe(cast.ray,amount+.2)-.2))
   }
   return lerp(distance,2.06,focus)
  },
  // Keep the centre and both near-plane corners clear of walls.
  limit(aim,offset,yaw,len,cast,probe){
   let available=len
   const origin=aim.clone()
   for(const side of [0,-.17,.17]){
    origin.set(aim.x+side*Math.cos(yaw),aim.y,aim.z+side*Math.sin(yaw))
    cast.set(origin,offset)
    available=Math.min(available,probe(cast.ray,len+.23)-.23)
   }
   return Math.max(.31,available)
  }
 }
}

import {Vector3,MathUtils} from 'three'
const {clamp,damp,lerp}=MathUtils

export function seatNearby(p,benches,blocked){
 for(const b of benches){
  const dx=p.x-b.x,dz=p.z-b.z
  if(dx*dx+dz*dz>2.5)continue
  const front=dx*b.tz-dz*b.tx,along=dx*b.tx+dz*b.tz
  if(front<.46||Math.abs(along)>.92)continue
  const offset=clamp(along,-.34,.34)
  const center=new Vector3(b.x+b.tx*offset,0,b.z+b.tz*offset)
  const stand=center.clone().add(new Vector3(b.tz,0,-b.tx))
  if(blocked(stand.x,stand.z,.29))continue
  return {center,stand,from:p.clone(),yaw:Math.atan2(b.tz,b.tx),progress:0,blend:0,leaving:false}
 }
 return null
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
 let focus=0,side=1,shoulder=0,distance=4.6,desired=4.6,held=false
 return {
  get focus(){return focus},get held(){return held},get side(){return side},
  press(){held=true},release(){held=false},swap(){side=-side},
  scroll(delta){desired=clamp(desired+Math.sign(delta)*.46,2.15,6.15)},
  reset(){focus=shoulder=0;held=false;distance=desired=4.6;side=1},
  advance(dt,walking){
   if(!walking)held=false
   focus=damp(focus,held?1:0,15,dt)
   shoulder=damp(shoulder,side*focus,13,dt)
   distance=damp(distance,desired,11,dt)
  },
  place(aim,yaw,cast,probe,armed=false){
   const direction=new Vector3(Math.cos(yaw)*(armed?side:Math.sign(shoulder)),0,Math.sin(yaw)*(armed?side:Math.sign(shoulder)))
   const amount=armed?.76+.13*focus:.59*Math.abs(shoulder)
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

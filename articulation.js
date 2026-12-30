import {Vector3,Quaternion} from 'three'
const down=new Vector3(0,-1,0)
// Verlet chains with a moving shoulder/hip anchor. Each endpoint collides with the ground.
export function looseLimbs(chains,dt,blend,impulse){
 for(const chain of chains){
  const {upper,lower,length}=chain
  const anchor=upper.getWorldPosition(new Vector3())
  if(!chain.points){
   chain.points=[anchor,lower.getWorldPosition(new Vector3()),lower.localToWorld(new Vector3(0,-length,0))]
   chain.prev=chain.points.map(p=>p.clone())
   for(let i=1;i<=2;i++)chain.prev[i].addScaledVector(impulse,-.018*i)
  }
  const pts=chain.points,prev=chain.prev,steps=Math.max(1,Math.ceil(dt*90)),h=dt/steps
  for(let n=0;n<steps;n++){
   pts[0].lerp(anchor,1/(steps-n))
   for(let i=1;i<3;i++){
    const p=pts[i],v=p.clone().sub(prev[i]).multiplyScalar(Math.exp(-h*3.4))
    prev[i].copy(p);p.add(v);p.y-=9.81*h*h
   }
   for(let k=0;k<6;k++){
    for(let i=1;i<3;i++){
     const p=pts[i],a=pts[i-1],v=p.clone().sub(a)
     const r=Math.max(.0001,v.length())
     v.multiplyScalar((r-length)/r*(i===1?1:.5))
     p.sub(v);if(i===2)a.add(v)
     if(p.y<.1){p.y=.1;prev[i].lerp(p,.47)}
    }
   }
  }
  for(let i=0;i<2;i++){
   const bone=i?lower:upper
   const axis=pts[i+1].clone().sub(pts[i]).normalize().applyQuaternion(bone.parent.getWorldQuaternion(new Quaternion()).invert())
   const target=new Quaternion().setFromUnitVectors(down,axis)
   bone.quaternion.identity().slerp(target,blend)
  }
 }
}
export function recover(chains){
 for(const {upper,lower} of chains){upper.rotation.set(0,0,0);lower.rotation.set(0,0,0)}
 for(const chain of chains)chain.points=null
}

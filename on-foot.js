import {Vector3} from 'three'

// Seat coordinates are measured along the seat and across its backrest.
export function crossing(p,heading,benches,blocked,traffic){
 const dx=Math.sin(heading),dz=-Math.cos(heading)
 for(const seat of benches){
  if(seat.moving)continue
  const x=p.x-seat.x,z=p.z-seat.z
  if(x*x+z*z>3.25)continue
  const offset=x*seat.tx+z*seat.tz,side=z*seat.tx-x*seat.tz
  const toward=dz*seat.tx-dx*seat.tz
  if(Math.abs(offset)>.75||side*toward>=0||Math.abs(toward)<.77)continue
  const sign=Math.sign(toward)
  const end=new Vector3(seat.x+offset*seat.tx-sign*seat.tz*1.06,0,seat.z+offset*seat.tz+sign*seat.tx*1.06)
  const clear=q=>!blocked(q.x,q.z,.31)&&!traffic.some(o=>o.root.position.distanceTo(q)<2.6)
  if(!clear(end)||!clear(end.clone().lerp(p,.12)))continue
  return {from:p.clone(),end,t:0,yaw:Math.atan2(end.x-p.x,p.z-end.z)}
 }
 return null
}
export function vaultStep(v,hero,dt){
 v.t=Math.min(1,v.t+dt/.62)
 const u=v.t,t=u*u*(3-2*u),lift=Math.sin(Math.PI*u),arc=Math.sin(Math.PI*t)
 hero.root.position.lerpVectors(v.from,v.end,t)
 hero.root.position.y=1.16*arc
 hero.root.rotation.y=-v.yaw
 hero.pose(u*5,.22*lift,false)
 hero.chest.rotation.x-=lift*.65
 hero.chest.rotation.y+=lift*.22
 for(let j of hero.joints){
  j.thigh.rotation.x+=lift*(1.14+.28*j.d)
  j.knee.rotation.x-=lift*1.32
  j.arm.rotation.x=lift*(1.36+.32*j.d)
  j.arm.rotation.z=j.d*(.1+.34*lift)
 }
 if(u===1){hero.root.position.copy(v.end);return true}
 return false
}

export function startle(crowd,source,radius,now,except,blockedSight){
 for(const o of crowd){
  if(o===except||o.down||o.angry>0)continue
  const p=o.p.root.position,d=p.distanceTo(source)
  if(d>radius||blockedSight(source,p))continue
  o.fearPoint=source.clone()
  o.pause=0;o.watch=null;o.dodge=null
  o.emotion='害怕'
  o.freezeUntil=now+(d<3.7?.68+.12*(o.id%4):.08)
  o.until=now+3.3+(o.id%5)*.47
 }
}
export function crowdResponse(o,time){
 if(o.emotion!=='害怕'||!o.fearPoint||time>=o.until)return null
 if(time<o.freezeUntil)return {cower:true,speed:0}
 const p=o.p.root.position,away=p.clone().sub(o.fearPoint)
 away.y=0
 if(away.lengthSq()<.001)away.set(1,0,0)
 const distance=away.length()
 away.normalize().applyAxisAngle(new Vector3(0,1,0),((o.id%5)-2)*.18)
 return {cower:false,dest:away.add(p),speed:distance<15?4.25:0}
}

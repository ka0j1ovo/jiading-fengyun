import {laneOffset} from './world-paths.js'
import {CurvePath,LineCurve3,QuadraticBezierCurve3} from 'three'

// Keep the campus centreline and round only the corners of each junction.
export function circuit(points){
 const path=new CurvePath(),corners=points.map((p,i)=>{
  const toward=j=>p.clone().lerp(points[j],Math.min(.2,5.3/p.distanceTo(points[j])))
  return {a:toward((i+points.length-1)%points.length),p,b:toward((i+1)%points.length)}
 })
 corners.forEach(({a,p,b},i)=>{
  path.add(new QuadraticBezierCurve3(a,p,b))
  path.add(new LineCurve3(b,corners[(i+1)%corners.length].a))
 })
 return path
}
export function desiredPace(cruise,gap,lead,wet){
 const braking=wet?2.3:3.8
 const space=Math.max(0,gap-1.25)
 const safe=Math.sqrt(lead*lead+2*braking*space)
 return Math.min(cruise,safe,space*1.05+lead)
}
export function moveTraffic(path,cars,parked,people,player,wet,dt,road){
 const length=path.getLength()
 for(let car of cars){
  if(car.wreck||car.burning){car.pace=0;continue}
  const at=meters=>path.getPoint((car.travel+meters/length)%1)
  const p=at(0),axis=at(.9).sub(p).normalize(),next=at(8).sub(at(6)).normalize()
  const turn=axis.x*next.z-axis.z*next.x
  const previous=car.offset||0
  const offset=road?laneOffset(car,at,axis,parked,people,player,cars,dt,road):0
  p.x-=axis.z*offset;p.z+=axis.x*offset
  let gap=Infinity,lead=0
  function ahead(q,radius,half,pace=0){
   const x=q.x-p.x,z=q.z-p.z,forward=x*axis.x+z*axis.z
   if(q.y>2||forward<=0||forward>28||Math.abs(x*axis.z-z*axis.x)>radius)return
   const clearance=forward-half-(car.bus?2.3:2.08)
   if(clearance<gap){gap=clearance;lead=pace}
  }
  ahead(player,1.36,.35)
  for(let o of people)if(!o.down&&o.p.root.visible)ahead(o.p.root.position,1.31,.3)
  for(let o of cars)if(o!==car)ahead(o.root.position,1.9,2.1,Math.max(0,(o.pace||0)*Math.cos(car.yaw-o.yaw)))
  for(let o of parked)ahead(o.root.position,o.bike?1.24:1.87,o.bike?1:2.1,Math.max(0,o.speed*Math.cos(car.yaw-o.yaw)))
  const speed=car.pace||0
  const cruise=(car.bus?5.6:8.3)*(wet?.82:1)/(1+Math.abs(turn)*1.1)
  const target=desiredPace(cruise,gap,lead,wet)
  const accel=Math.max(gap<2?-10:-5.2,Math.min(car.bus?1.65:2.9,(target-speed)*2.6))
  car.pace=Math.max(0,Math.min(speed+dt*accel,Math.max(0,gap-.45)/dt))
  const goal=at(car.pace*dt)
  goal.x-=axis.z*offset;goal.z+=axis.x*offset
  if(road&&(road.closed(goal.x,goal.z,1.08)||road.blocked(goal.x,goal.z,1.01,car))){
   car.pace=0;car.planIn=0
   if(!car.started)car.root.position.copy(at(0))
   continue
  }
  car.offset=offset;car.started=true
  car.travel=(car.travel+car.pace*dt/length)%1
  car.root.position.copy(goal)
  car.yaw=Math.atan2(axis.x,-axis.z)+Math.atan2(offset-previous,Math.max(.04,car.pace*dt))*.56;car.root.rotation.y=-car.yaw
  car.root.visible=car.root.position.distanceToSquared(player)<165**2
  if(car.brakes)car.brakes.emissiveIntensity=accel<-.85||car.pace<.2?3:.24
  car.body.rotation.x=accel*.005
  car.body.rotation.z=turn*car.pace*.009
  for(let w of car.wheels){
   w.rotation.x-=dt*car.pace/.357
   if(w.position.z<0){w.rotation.order='YXZ';w.rotation.y=-turn*.33}
  }
 }
}

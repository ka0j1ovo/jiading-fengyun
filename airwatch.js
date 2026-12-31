import {T,s,V} from './campus.js'
import {group,block} from './actors.js'
export function airWatch(flight){
 const root=group(s),rotor=group(root,0,1.35,0),tail=group(root,.22,.72,5)
 const ink=0x17273c,white=0xdce7ec
 block(root,0,0,0,2.14,1.8,4.4,white,.78)
 block(root,0,.16,-1.13,2.18,1.39,2.36,0x294861,.57)
 block(root,0,-.34,0,2.19,.42,4.22,ink,.2)
 block(root,0,.28,3.15,.48,.56,4.2,ink,.19).rotation.x=-.14
 block(root,0,.86,5,.24,1.66,.63,white).rotation.x=.32
 block(root,0,1,0,.22,.83,.22,ink)
 for(let j=0;j<2;j++){
  block(rotor,0,0,0,10,.055,.21,ink).rotation.y=j*Math.PI/2
  block(tail,0,0,0,.07,.1,1.52,ink).rotation.x=j*Math.PI/2
  const d=j?1:-1
  block(root,d,-1.28,0,.12,.12,3.72,ink)
  for(let z of [-1,1])block(root,d*.86,-.95,z,.1,.78,.1,ink).rotation.z=d*.45
 }
 const spot=new T.SpotLight(0xfff2cf,3500,65,.23,.7)
 root.add(spot);s.add(spot.target)
 const ring=new T.Mesh(new T.RingGeometry(4.8,5,64),new T.MeshBasicMaterial({transparent:true,opacity:.58,color:0xffda80,depthWrite:false}))
 ring.rotation.x=-Math.PI/2;s.add(ring)
 root.visible=ring.visible=false
 const ray=new T.Raycaster(),last=new V()
 let patrol=0,sample=0,seen=false,orbit=0
 function update(dt,on,p,walls){
  if(!on){root.visible=ring.visible=false;return false}
  if(!root.visible){spot.visible=true;root.visible=true;last.copy(p);root.position.set(p.x+37,31,p.z-33);root.position.y=Math.max(31,flight.floor(root.position,root.position));patrol=sample=orbit=0;seen=false}
  rotor.rotation.y+=dt*31;tail.rotation.x+=dt*45;orbit+=dt*.48
  patrol=(patrol+dt)%24
  const turning=patrol>15
  sample-=dt
  if(sample<=0){
   const dir=p.clone().add(new V(0,1,0)).sub(root.position),len=dir.length()
   ray.set(root.position,dir.normalize());ray.far=len-.3
   seen=!turning&&len<45&&!ray.intersectObject(walls).length
   if(seen)last.copy(p)
   sample=.18
  }
  const goal=new V(last.x+Math.cos(orbit)*(turning?34:17),27+Math.sin(orbit)*2,last.z+Math.sin(orbit)*(turning?34:17))
  flight.move(root.position,goal,dt,14)
  root.rotation.y=Math.atan2(root.position.x-last.x,root.position.z-last.z)
  spot.target.position.copy(last)
  if(!seen)spot.target.position.x+=Math.sin(orbit*4)*9
  ring.position.copy(spot.target.position);ring.position.y=.08;ring.visible=seen
  return seen
 }
 return {root,update,disable(){spot.visible=ring.visible=false;seen=false}}
}

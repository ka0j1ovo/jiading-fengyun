import {T,V,s} from './campus.js'
import {person,cycle,group,block} from './actors.js'

export function contactArt(){
 const root=group(s),ship=group(root),field=group(root),room=group(root,86,168,12)
 const cold=0xa6f9ff,metal=0x38546a
 const material=(color,lit=false,opacity=1)=>lit?new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide,blending:opacity<1?T.AdditiveBlending:T.NormalBlending}):new T.MeshStandardMaterial({color,metalness:.35,roughness:.37})
 const mesh=(parent,geo,mat,x,y,z)=>{
  const o=new T.Mesh(geo,mat);parent.add(o);o.position.set(x,y,z);return o
 }
 const sphere=new T.SphereGeometry(1,24,16)
 function oval(parent,mat,x,y,z,a,b,d){
  const o=mesh(parent,sphere,mat,x,y,z);o.scale.set(a,b,d);return o
 }
 const glow=material(cold,true),steel=material(metal),skin=material(0xbad0cb),black=material(0x020914,true)
 function ring(parent,r,y,color=cold,w=.06){
  const m=mesh(parent,new T.TorusGeometry(r,w,7,80),material(color,true),0,y,0);m.rotation.x=Math.PI/2;return m
 }
 oval(ship,steel,0,0,0,9.2,1.75,9.2)
 oval(ship,material(0x29698d,true),0,1,0,4.5,2.3,4.5)
 oval(ship,black,0,-1.15,0,4.6,.77,4.6)
 for(const [r,y] of [[9.14,0],[8.7,-.53],[6.4,-1.19],[3.8,-1.58],[2.45,-1.82]])ring(ship,r,y,r<5?cold:0x56caff,.085)
 const rotor=group(ship)
 for(let i=0;i<36;i++){
  const a=i*Math.PI/18
  const m=oval(rotor,i%3?glow:material(0xffbc62,true),8*Math.sin(a),-.91,8*Math.cos(a),.33,.135,.13)
  m.rotation.y=a
 }
 const core=oval(ship,glow,0,-1.89,0,1.86,.25,1.86)
 const lights=group(root)
 for(let i=0;i<3;i++)oval(lights,glow,Math.sin(i*2.094)*4,Math.cos(i*2.094)*2,0,.34,.34,.34)
 const shaft=mesh(field,new T.CylinderGeometry(1.63,4.3,1,48,1,true),material(0x69cbff,true,.125),0,0,0)
 const pool=mesh(field,new T.CircleGeometry(4.3,52),material(0x58dcff,true,.48),0,.066,0);pool.rotation.x=-Math.PI/2
 ring(field,4.25,.07)
 const dust=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({size:.105,color:cold,transparent:true,opacity:.82}))
 const points=new T.BufferAttribute(new Float32Array(120*3),3)
 dust.geometry.setAttribute('position',points);dust.frustumCulled=false;field.add(dust)
 const light=new T.PointLight(0x69dfff,0,17);light.position.y=4;field.add(light)
 function beam(t,h){
  shaft.position.y=h*.5;shaft.scale.y=h;light.intensity=185+32*Math.sin(t*11)
  for(let i=0;i<points.count;i++){
   const u=(i*.618+t*.24)%1,a=i*1.87+t*2,r=(4-2.5*u)*(.5+(i%11)/22)
   points.setXYZ(i,Math.cos(a)*r,u*h,Math.sin(a)*r)
  }
  points.needsUpdate=true
 }
 function visitor(parent,x,y,z){
  const a=group(parent,x,y,z)
  oval(a,skin,0,2.04,0,.26,.355,.23)
  oval(a,skin,0,1.43,0,.21,.45,.145)
  for(const d of [-1,1]){
   oval(a,black,d*.112,2.018,-.188,.097,.052,.043).rotation.z=d*.43
   oval(a,glow,d*.11,2.035,-.226,.012,.013,.009)
   oval(a,skin,d*.265,1.23,0,.046,.53,.055).rotation.z=d*.14
   oval(a,skin,d*.111,.6,0,.077,.61,.086)
  }
  return a
 }
 const alien=visitor(root,75,0,1)
 const lin=person(0x213949,0x182136),chen=person(0x244951,0x222633)
 lin.gear(3);chen.gear(1);root.add(lin.root,chen.root)
 block(lin.root,0,1.16,.21,.435,.55,.22,0x432d23,.06)
 const torch=mesh(chen.chains[0].lower,new T.CylinderGeometry(.04,.05,.22,10),steel,0,-.28,0)
 oval(torch,glow,0,-.11,0,.045,.02,.045)
 lin.root.position.set(108,0,21)
 const scooter=cycle(0,0,0,true).root;root.add(scooter)
 const rack=group(root,88,0,12)
 for(let i=0;i<12;i++){
  const b=cycle(0,0,0).root;rack.add(b);b.position.set((i%6-2.5)*1.3,0,i<6?-3:3)
 }
 const cube=group(root)
 const gem=mesh(cube,new T.BoxGeometry(.34,.34,.34),black,0,0,0)
 gem.add(new T.LineSegments(new T.EdgesGeometry(gem.geometry),new T.LineBasicMaterial({color:cold})))
 const debris=group(root,87,0,5)
 const ash=mesh(debris,new T.CircleGeometry(5,42),new T.MeshBasicMaterial({color:0x150f20,transparent:true,opacity:.69}),0,.072,0)
 ash.rotation.x=-Math.PI/2
 for(let i=0;i<19;i++){
  const a=i*2.4,r=.7+i*.21
  mesh(debris,new T.TetrahedronGeometry(.22+(i%6)*.18),i%4?steel:glow,Math.sin(a)*r,.12,Math.cos(a)*r).rotation.set(a,a,.3)
 }
 const shock=ring(root,1,.19,0x8deaff,.023)
 // The abduction uses a separate set above the field, viewed from the table.
 mesh(room,new T.SphereGeometry(8,36,24),new T.MeshBasicMaterial({color:0x10182c,side:T.BackSide}),0,0,0)
 for(let i=1;i<6;i++)ring(room,i,4.5-i*.31,0x62f3ff,.025)
 block(room,0,.45,0,1.2,.35,2.7,metal)
 for(const x of [-1,0,1]){
  const a=visitor(room,x*.78,0,x?-.44:-1.09)
  a.rotation.order='YXZ';a.rotation.y=Math.atan2(x*.78,a.position.z);a.rotation.x=-.06
 }
 const lamp=new T.PointLight(cold,3.9,6);lamp.position.set(0,1.5,0);room.add(lamp)
 const hand=group(room)
 const arm=oval(room,skin,0,0,0,.06,.06,.06),shoulder=new V(.65,1.59,-.53),up=new V(0,1,0)
 const forearm=oval(room,skin,0,0,0,.051,.05,.051)
 function bone(mesh,a,b){
  mesh.position.copy(a).lerp(b,.5)
  mesh.scale.y=.5*a.distanceTo(b)+.025
  mesh.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
 }
 for(let i=-2;i<=2;i++)oval(hand,skin,i*.042,0,0,.018,.17,.024).rotation.z=-i*.13
 oval(hand,skin,0,.17,0,.107,.135,.058)
 root.visible=false
 return {root,ship,field,lin,chen,lights,alien,room,scooter,rack,cube,debris,shock,beam,
 spin(t){rotor.rotation.y=t*1.7;core.scale.y=.26+.1*Math.sin(t*6);cube.rotation.set(t,t*1.4,.55)},
 cabin(camera,t){
  room.visible=true;hand.position.set(.32-.064*t,2.10-.278*t,-.54+.081*t)
  const wrist=hand.position.clone().add(new V(.01,.22,0))
  const elbow=shoulder.clone().lerp(wrist,.48).add(new V(.06,.18,.16))
  bone(arm,shoulder,elbow);bone(forearm,elbow,wrist)
  camera.position.copy(room.position).add(new V(0,.56,0));camera.lookAt(room.position.clone().add(new V(.055*Math.sin(t),2.19,-.77)))
 }}
}

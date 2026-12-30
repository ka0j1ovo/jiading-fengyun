import {T,s,walls,trim,decorations,clamp} from './campus.js'
const falls=[],history=[]
export function restoreWalls(blocks){
 const p=walls.geometry.attributes.position
 for(const f of history.reverse()){
  for(const [i,y,a,b] of f.faces){p.setY(i,y);p.setY(i+1,a);p.setY(i+2,b)}
  for(const [i,y] of f.boxes)trim.instanceMatrix.array[i*16+13]=y
  s.remove(f.mesh);f.mesh.geometry.dispose();f.mesh.material.dispose();f.mesh.dispose()
 }
 p.needsUpdate=trim.instanceMatrix.needsUpdate=true
 history.length=falls.length=0
 for(const b of blocks)b.gone=false
}
function belongs(b,x,z,pad){
 if(x<b.l-pad||x>b.h+pad||z<b.u-pad||z>b.b+pad)return false
 let inside=false
 for(let i=0,j=b.p.length-1;i<b.p.length;j=i++){
  const [a,c]=b.p[j],[u,v]=b.p[i],dx=u-a,dz=v-c
  if((c>z)!==(v>z)&&x<a+dx*(z-c)/dz)inside=!inside
  const t=clamp(((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz||1),0,1)
  if((x-a-dx*t)**2+(z-c-dz*t)**2<=pad*pad)return true
 }
 return inside
}
export function collapseBuilding(point,blocks,exact=null){
 const b=exact||blocks.filter(b=>!b.gone&&belongs(b,point.x,point.z,1)).sort((a,b)=>a.center.distanceTo(point)-b.center.distanceTo(point))[0]
 if(!b)return false
 b.gone=true
 const p=walls.geometry.attributes.position,faces=[],boxes=[],parts=[]
 const delay=(x,z)=>Math.min(1.05,Math.hypot(x-point.x,z-point.z)/48)
 let height=4
 for(let i=0;i<p.count;i+=3){
  const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3
  if(!belongs(b,x,z,.85))continue
  const y=[p.getY(i),p.getY(i+1),p.getY(i+2)]
  height=Math.max(height,...y)
  faces.push([i,...y,delay(x,z)])
 }
 decorations.forEach(([x,y,z],i)=>{if(belongs(b,x,z,1.25))boxes.push([i,y,delay(x,z)])})
 // Divide the footprint into wall bays and storeys, stagger failure by distance.
 const floors=Math.min(10,Math.ceil(height/3.6)),dh=height/floors
 for(let i=0;i<b.p.length;i++){
  const [x,z]=b.p[i],[u,v]=b.p[(i+1)%b.p.length],l=Math.hypot(u-x,v-z)
  if(l<.4)continue
  const bays=Math.ceil(l/3.6),a=Math.atan2(v-z,u-x)
  for(let k=0;k<bays;k++){
   const t=(k+.5)/bays,X=x+t*(u-x),Z=z+t*(v-z)
   for(let j=0;j<floors;j++){
    const spin=Math.random()*2-1
    parts.push({x:X,z:Z,y:dh*(j+.5),a,w:l/bays,spin,start:delay(X,Z)+j*.035,depth:.14+Math.random()*.18})
   }
  }
 }
 if(parts.length){
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  mesh.frustumCulled=false;mesh.receiveShadow=true
  parts.forEach((_,i)=>mesh.setColorAt(i,new T.Color([0x94897b,0xb0a293,0x716b64,0xa28b73][i%4])))
  s.add(mesh)
  falls.push({t:0,faces,boxes,mesh,parts,dh});history.push(falls.at(-1))
 }
 return true
}
const temp=new T.Object3D()
export function updateRuins(dt){
 const p=walls.geometry.attributes.position
 for(const f of falls.slice()){
  f.t+=dt
  for(const [i,y,a,b,d] of f.faces){
   const h=f.t>3?1000:28*Math.max(0,f.t-d)**2
   p.setY(i,y-h);p.setY(i+1,a-h);p.setY(i+2,b-h)
  }
  for(const [i,y,d] of f.boxes)trim.instanceMatrix.array[i*16+13]=f.t>3?-1000:y-22*Math.max(0,f.t-d)**2
  trim.instanceMatrix.needsUpdate=p.needsUpdate=true
  f.parts.forEach(({x,y,z,a,w,spin,start,depth},i)=>{
   const age=Math.max(0,f.t-start),duration=Math.sqrt(y/10),u=Math.min(1,age/duration)
   const bounce=Math.max(0,age-duration)
   const lift=.52*Math.abs(Math.sin(bounce*11))*Math.exp(-bounce*5)
   const offset=spin*3*u
   temp.position.set(x+Math.sin(a)*offset,Math.max(.12+depth+spin*.1,y-10*age*age)+lift,z-Math.cos(a)*offset)
   temp.rotation.set(u*(Math.PI*.5+spin*.15),-a+spin*u*.32,spin*u*.45,'YXZ')
   temp.scale.set(w*.94,f.dh*.91,depth).multiplyScalar(Math.min(1,age*12))
   temp.updateMatrix();f.mesh.setMatrixAt(i,temp.matrix)
  })
  f.mesh.instanceMatrix.needsUpdate=true
  if(f.t>3)falls.splice(falls.indexOf(f),1)
 }
}

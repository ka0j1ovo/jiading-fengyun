import {T,s,walls,trim,decorations,clamp} from './campus.js'
const falls=[]
export function collapseBuilding(point,blocks){
 let b=blocks.filter(b=>!b.gone&&point.x>b.l-1&&point.x<b.h+1&&point.z>b.u-1&&point.z<b.b+1).sort((a,b)=>a.center.distanceTo(point)-b.center.distanceTo(point))[0]
 if(!b)return
 b.gone=true
 let p=walls.geometry.attributes.position,faces=[],boxes=[]
 const match=(x,z)=>x>b.l-1&&x<b.h+1&&z>b.u-1&&z<b.b+1
 for(let i=0;i<p.count;i+=3){
  if(!match((p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3))continue
  faces.push([i,p.getY(i),p.getY(i+1),p.getY(i+2),Math.random()*.56])
 }
 decorations.forEach(([x,y,z],i)=>{if(match(x,z))boxes.push([i,y,Math.random()*.38])})
 const rubble=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0x93654d}),150)
 const particles=Array.from({length:150},()=>[b.l+Math.random()*(b.h-b.l),Math.random()*15,b.u+Math.random()*(b.b-b.u),Math.random()*3])
 rubble.frustumCulled=false;s.add(rubble)
 falls.push({t:0,faces,boxes,rubble,particles})
}
export function updateRuins(dt){
 const p=walls.geometry.attributes.position
 for(let f of falls.slice()){
 f.t+=dt
 for(let [i,y,a,b,d] of f.faces){
  let h=13*Math.max(0,f.t-d)**2
  p.setY(i,y-h);p.setY(i+1,a-h);p.setY(i+2,b-h)
 }
 for(let [i,y,d] of f.boxes)trim.instanceMatrix.array[i*16+13]=y-14*Math.max(0,f.t-d)**2
 trim.instanceMatrix.needsUpdate=p.needsUpdate=true
 let o=new T.Object3D()
 f.particles.forEach(([x,y,z,a],i)=>{
  o.position.set(x,Math.max(a*.23,y+f.t*6-f.t*f.t*9),z);o.rotation.set(a,Math.min(f.t,1.8)*a,a*.2);o.scale.set(1+a,.35+a*.2,2);o.updateMatrix();f.rubble.setMatrixAt(i,o.matrix)
 })
 f.rubble.instanceMatrix.needsUpdate=true
 if(f.t>3)falls.splice(falls.indexOf(f),1)
 }
}

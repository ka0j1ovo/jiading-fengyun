import {doors} from './places.js'
import {instruments} from './instruments.js'
import {T,s,c,data} from './campus.js'
import {prop,attach} from './movables.js'
import parts from './street.json'
import {block,group} from './actors.js'
export const furniture=[],benches=[],sites=[]
export function district(paved,blocked){
 const transforms=[[],[]],bodies=[[],[]]
 for(let road of data.roads.slice(0,20)){
  const list=road.g[0],w=parseFloat(road.t.width)||4
  if(w<5)continue
  for(let i=1;i<list.length;i++){
   const [x,z]=list[i-1],[a,b]=list[i],len=Math.hypot(a-x,b-z)
   for(let j=18;j<len-6;j+=47){
    const side=j%2?1:-1,dx=(a-x)/len,dz=(b-z)/len
    let X=x+j*dx-side*dz*(w/2+1.3),Z=z+j*dz+side*dx*(w/2+1.3)
    if(paved(X,Z)||blocked(X,Z,1.9)||doors.some(d=>Math.hypot(X-d.p.x,Z-d.p.z)<5)||sites.some(b=>Math.hypot(X-b.x,Z-b.z)<54))continue
    const kind=['bench','bin','bench','locker','bin'][sites.length%5]
    const site={x:X,z:Z,tx:dx*side,tz:dz*side,kind}
    sites.push(site)
    if(kind==='locker')continue
    const pivot=new T.Object3D();pivot.position.set(X,.025,Z);pivot.rotation.y=Math.atan2(-dz*side,dx*side);pivot.updateMatrix()
    if(kind==='bin'){
     pivot.translateX(-1.48);pivot.updateMatrix();transforms[1].push(pivot.matrix)
     const bin=[X,Z];furniture.push(bin)
     bodies[1].push(prop('bin',X,Z,.31,.29,.96,.72,[bin]))
     continue
    }
    transforms[0].push(pivot.matrix);benches.push(site)
    const pos=u=>[X+u*dx*side,Z+u*dz*side],legs=[-.6,0,.6].map(pos)
    furniture.push(...legs)
    bodies[0].push(prop('bench',X,Z,.87,.31,.96,1.1,legs,benches.at(-1)))

   }
  }
 }
 for(const bucket of [0,1]){
 const geo=new T.BufferGeometry(),verts=[],colors=[]
 for(let [key,arr] of Object.entries(parts)){
  const col=new T.Color('#'+key)
  // The exported bin starts beyond the right end of the bench.
  for(let i=0;i<arr.length;i+=9)if(Number(arr[i]>1)===bucket){
   verts.push(...arr.slice(i,i+9))
   for(let j=0;j<3;j++)colors.push(col.r,col.g,col.b)
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 const seats=new T.InstancedMesh(geo,new T.MeshStandardMaterial({vertexColors:true}),transforms[bucket].length)
 transforms[bucket].forEach((m,i)=>{seats.setMatrixAt(i,m);attach(bodies[bucket][i],seats,i)});seats.castShadow=seats.receiveShadow=true;s.add(seats)
 }
}
export function dashboard(){
 const dash=group(c);s.add(c)
 block(dash,0,-.412,-.625,1.58,.26,.33,0x202734,.08)
 block(dash,0,-.279,-.47,1.48,.018,.06,0x758697)
 for(let i of [-1,1]){
  block(dash,i*.535,-.04,-.58,.046,1.18,.06,0x242938).rotation.z=i*.26


 }
 block(dash,0,.408,-.59,1.78,.09,.11,0x191f2a)
 for(let d of [-1,1]){
  block(dash,d*.297,-.269,-.448,.148,.071,.031,0x101722)
  for(let h of [-.018,0,.018])block(dash,d*.297,-.269+h,-.43,.129,.005,.01,0x525d69)
 }
 const wheel=group(dash,0,-.251,-.455)
 wheel.add(new T.Mesh(new T.TorusGeometry(.126,.014,10,48),new T.MeshStandardMaterial({color:0x20232b})))
 block(wheel,0,0,0,.245,.037,.028,0x373d47)
 block(wheel,0,0,.018,.08,.06,.025,0xcc912a)
 dash.traverse(m=>m.castShadow=false);dash.visible=false
 return instruments(dash,wheel)
}
export function roadMarks(){
 const marks=new T.InstancedMesh(new T.PlaneGeometry(.143,.62),new T.MeshBasicMaterial({color:0x151a21,transparent:true,opacity:.42,depthWrite:false}),240)
 const p=new T.Object3D();marks.count=0;marks.frustumCulled=false;s.add(marks)
 let index=0,prev=new T.Vector3()
 return v=>{
  if(!v||v.bike||v.air||v.root.position.y>.04||Math.abs(v.slide)<1.7||prev.distanceTo(v.root.position)<.37)return
  prev.copy(v.root.position)
  for(let d of [-1,1]){
   p.position.set(.83*d,.037,1.2).applyQuaternion(v.root.quaternion).add(prev)
   p.rotation.set(-Math.PI/2,-v.yaw,0,'YXZ');p.updateMatrix()
   marks.setMatrixAt(index++%240,p.matrix);marks.count=Math.min(index,240)
  }
  marks.instanceMatrix.needsUpdate=true
 }
}




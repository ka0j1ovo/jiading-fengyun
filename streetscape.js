import {doors} from './places.js'
import {prop,attach} from './movables.js'
import {T,s,canvas,tex} from './campus.js'

// Bake soft occlusion in campus coordinates. Rebuild only after a footprint changes.
export function streetscape(blocks,benches,blocked,obstacles,lockers=[]){
 const g=canvas(2048),map=tex(g)
 const plane=new T.Mesh(new T.PlaneGeometry(800,800),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))
 plane.rotation.x=-Math.PI/2;plane.position.y=.014;s.add(plane)
 const boxes=[],round=[],solids=[]
 function bake(){
  g.clearRect(0,0,2048,2048);g.save();g.translate(1024,1024);g.scale(2.56,2.56)
  g.lineJoin='round'
  for(let b of blocks){
   if(b.gone)continue
   g.beginPath();for(let [x,z] of b.p)g.lineTo(x,z);g.closePath()
   for(const w of [6,3.6,2,1,.55]){
    g.lineWidth=w;g.strokeStyle='rgba(24,21,29,.108)';g.stroke()
   }
  }
  for(let {x,z,kind} of benches){if(kind!=='bench')continue
   g.beginPath();g.arc(x,z,1.32,0,Math.PI*2)
   const shade=g.createRadialGradient(x,z,0,x,z,1.32)
   shade.addColorStop(0,'#14172288');shade.addColorStop(1,'#14172200');g.fillStyle=shade;g.fill()
  }
  g.restore();map.needsUpdate=true
 }
 bake()
 for(let [i,b] of benches.entries()){
  if(b.kind==='bin')continue
  const {tx,tz}=b,angle=Math.atan2(-tz,tx)
  const pos=(u,v)=>[b.x+tx*u-tz*v,b.z+tz*u+tx*v]
  let body=null
  const add=(list,u,y,v,w,h,d,col)=>{const [x,z]=pos(u,v);list.push([x,y,z,w,h,d,col,angle,body])}
  const box=(...a)=>add(boxes,...a),tube=(...a)=>add(round,...a)
  const point=(u,v=0)=>{const p=pos(u,v);solids.push(p);body.points.push(p)}
  const free=(u,r,kind,width,depth,h,mass)=>{
   const [x,z]=pos(u,0)
   if(blocked(x,z,r)||doors.some(d=>Math.hypot(d.p.x-x,d.p.z-z)<3.5+r))return false
   body=prop(kind,x,z,width,depth,h,mass,[]);point(u);return true
  }
  if(b.kind==='bench'&&i%3!==1&&free(-2,.5,'post',.2,.19,.81,.85)){
   if(i%3===0){
    tube(-2,.09,0,.21,.18,.21,0x363f4a)
    tube(-2,.44,0,.137,.69,.137,0xba3424)
    tube(-2,.64,0,.155,.078,.155,0xfde4a7)
    tube(-2,.83,0,.17,.12,.17,0xd94729)
    box(-2,.47,0,.48,.15,.155,0x972717)
   }else{
    tube(-2,.32,0,.12,.64,.12,0x475362)
    tube(-2,.48,0,.124,.075,.124,0xffc147)
    tube(-2,.63,0,.124,.052,.124,0xc9c9bb)
   }
  }
  if(b.kind==='bench'&&i%2===0&&free(3.55,1.28,'board',1,.28,2,1.2)){
   for(let j of [-1,1]){
    box(3.55+j*.86,1,0,.07,2,.075,0x264648)
    point(3.55+j*.86);point(3.55+j*.43)
   }
   box(3.55,1.34,0,1.91,1.08,.115,0x225154)
   box(3.55,1.29,-.065,1.78,.85,.026,0xe8e0c6)
   box(3.55,1.96,0,2.16,.095,.61,0x18474b)
   for(let n=0;n<4;n++){
    const x=2.94+n*.4
    box(x,1.28,-.092,.34,.62,.013,[0xcc5735,0x23738e,0xe3b444,0x377564][n])
    for(let j=0;j<3;j++)box(x,1.44-j*.062,-.104,.24-j*.033,.018,.01,0xfff5db)
   }
  }
  if(b.kind==='locker'&&free(0,1.32,'locker',1.12,.35,2.1,1.65)){
   const [px,pz]=pos(0,-.47)
   body.ref=new T.Vector3(px,0,pz);lockers.push(body.ref)
   // Parcel lockers with a central screen and recessed handles.
   box(0,1,0,2.22,2,.57,0x194051)
   box(0,2.04,0,2.35,.09,.84,0xe5ae46)
   for(let j=-2;j<=2;j++){
    const x=j*.43
    if(j)point(x)
    for(let k=0;k<5;k++){
     const y=.27+k*.37,screen=j===0&&k===3
     box(x,y,-.303,.405,.344,.047,screen?0x0b2029:j===0?0xd69831:0xe8eee6)
     box(x+(screen?0:.136),y,-.335,screen?.28:.07,screen?.17:.036,.022,screen?0x80dfeb:0x41545e)
    }
   }
  }
  body=null
  if(b.kind==='bench'&&i%4===1){
   body=prop('canopy',...pos(0,.28),1,.18,2.4,1.2,[])
   point(-.83,.28);point(.83,.28)
   for(let j of [-1,1])box(j*.83,1.18,.28,.06,2.36,.065,0x364f54)
   for(let j=-4;j<=4;j++)box(j*.25,2.34,0,.252,.075,1.56,j%2?0xf8ebca:0x2a7467)
  }
  body=null
  tube(.25,.028,-2.7,.337,.018,.337,0x444846)
  tube(.25,.04,-2.7,.29,.012,.29,0x747877)
  for(let j=-2;j<=2;j++)box(.25,.05,-2.7+j*.083,.34,.01,.025,0x393f46)
 }
 obstacles.add(solids,.29)
 for(const [list,geo] of [[boxes,new T.BoxGeometry()],[round,new T.CylinderGeometry(1,1,1,14)]]){
  const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.65,metalness:.19}),list.length)
  const o=new T.Object3D()
  list.forEach(([x,y,z,w,h,d,col,a,owner],i)=>{o.position.set(x,y,z);o.rotation.y=a;o.scale.set(w,h,d);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);if(owner)attach(owner,mesh,i);mesh.setColorAt(i,new T.Color(col))})
  mesh.castShadow=mesh.receiveShadow=true;s.add(mesh)
 }
 return bake
}

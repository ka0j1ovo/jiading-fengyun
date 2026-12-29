import {s,T,data,canvas,tex} from './campus.js'
export function paintRoads(){
 const positions=[],colors=[]
 function stripe(x,z,u,v,w,l,color,y=.026){
  let rgb=new T.Color(color)
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
   positions.push(x+(i*l*u-j*w*v)/2,y,z+(i*l*v+j*w*u)/2);colors.push(rgb.r,rgb.g,rgb.b)
  }
 }
 for(const road of data.roads){
  let width=parseFloat(road.t.width)
  if(!(width>=6.5))continue
  let p=road.g[0]
  for(let i=1;i<p.length;i++){
   const [x,z]=p[i-1],[a,b]=p[i],length=Math.hypot(x-a,z-b)
   if(length<23)continue
   const u=(a-x)/length,v=(b-z)/length
   for(let j=9;j<length-7;j+=6)stripe(x+u*j,z+v*j,u,v,.093,2.3,0xf2d58a)
   for(let d of [-1,1]){
    const k=d*(width*.5-.44)
    for(let j=6;j<length-6;j+=24){
     const l=Math.min(24,length-6-j)
     stripe(x+u*(j+l/2)-v*k,z+v*(j+l/2)+u*k,u,v,.075,l,0xe2e0d6)
     const X=x+u*j-v*(k+d*.22),Z=z+v*j+u*(k+d*.22)
     stripe(X,Z,u,v,.29,.63,0x484849)
     for(let h=-.23;h<.25;h+=.076)stripe(X+u*h,Z+v*h,u,v,.24,.038,0x252729,.033)
    }
   }
  }
 }
 for(let z of [36,-64,-150])for(let j=-5;j<=5;j++)stripe(130+j*.64,z,0,1,.34,2.2,0xf4f1e2,.036)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 const mesh=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1}))
 mesh.receiveShadow=true;s.add(mesh)
}
export function contact(){
 const ctx=canvas(64),grad=ctx.createRadialGradient(32,32,1,32,32,32)
 grad.addColorStop(0,'rgba(12,14,24,.63)');grad.addColorStop(.64,'rgba(15,15,25,.36)');grad.addColorStop(1,'rgba(15,15,25,0)')
 ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
 const shadows=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:tex(ctx),transparent:true,depthWrite:false}),256)
 s.add(shadows);shadows.frustumCulled=false;const m=new T.Object3D()
 return (hero,cars,people)=>{
  let i=0
  function add(root,w,h){
   if(!root.visible||root.position.y>1.6||i>=256)return
   m.position.copy(root.position);m.position.y=.046;m.rotation.set(-Math.PI/2,root.rotation.y,0,'YXZ')
   m.scale.set(w,h,1).multiplyScalar(1-root.position.y*.28);m.updateMatrix()
   shadows.setMatrixAt(i++,m.matrix)
  }
  add(hero,.97,.83)
  for(let car of cars)add(car.root,car.bike?1:2.8,car.bike?2.3:5.5)
  for(let person of people)add(person.p.root,.85,.71)
  shadows.count=i;shadows.instanceMatrix.needsUpdate=true
 }
}

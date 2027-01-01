import {T} from './campus.js'

// Each body owns the instance indices and the pedestrian collision points of one prop.
export const props=[]
export function prop(kind,x,z,width,depth,height,weight,points,ref){
 const body={kind,x,z,x0:x,z0:z,width,depth,height,weight,points,ref,parts:[],moving:false}
 props.push(body)
 return body
}
export function attach(body,mesh,i){
 const m=new T.Matrix4()
 mesh.getMatrixAt(i,m)
 body.parts.push([mesh,i,m])
}
export function movableWorld(grid,fx,bake,solid,noise){
 const active=new Set(),delta=new T.Matrix4(),tmp=new T.Matrix4()
 let dirty=false
 for(const a of props){
  a.original=a.points.map(([x,z])=>[x,z])
  if(a.ref)a.home=[a.ref.x,a.ref.z]
 }
 function place(a,h=0,roll=0){
  const dx=a.x-a.x0,dz=a.z-a.z0
  delta.makeTranslation(a.x,h+a.height/2,a.z)
  if(roll)delta.multiply(tmp.makeRotationAxis(a.axis,roll))
  delta.multiply(tmp.makeTranslation(-a.x0,-a.height/2,-a.z0))
  for(const [mesh,i,m] of a.parts){
   mesh.setMatrixAt(i,tmp.multiplyMatrices(delta,m));mesh.instanceMatrix.needsUpdate=true
  }
  if(a.ref){
   a.ref.x=a.home[0]+dx;a.ref.z=a.home[1]+dz;a.ref.moving=a.moving
  }
  for(let i=0;i<a.points.length;i++)grid.relocate(a.points[i],a.original[i][0]+dx,a.original[i][1]+dz,h>.55)
 }
 function settle(a){
  active.delete(a);a.moving=a.beamed=false;place(a)
  if(a.kind==='bench')dirty=true
  if(a.kind==='post'&&(a.x!==a.x0||a.z!==a.z0))a.cleanup=20
 }
 function hit(p,car,dir,dt){
  const vx=dir.x*car.speed-dir.z*(car.slide||0),vz=dir.z*car.speed+dir.x*(car.slide||0)
  const speed=Math.hypot(vx,vz)
  if(speed<.08)return
  const dx=vx/speed,dz=vz/speed
  for(const a of props){
   if(a.removed)continue
   if(Math.abs(a.x-p.x)>4||Math.abs(a.z-p.z)>4||a.moving&&a.age<a.flight)continue
   let contact=false
   for(const [x,z] of a.points){
    const u=x-p.x,v=z-p.z
    const along=u*dir.x+v*dir.z,side=u*dir.z-v*dir.x
    if(Math.abs(along)>(car.bike?1:2.08)+a.depth||Math.abs(side)>(car.bike?.37:.93)+a.depth)continue
    if(u*dx+v*dz<-.2)continue
    contact=true;break
   }
   if(!contact)continue
   const power=speed*(car.bike?.48:1)/a.weight
   const loud=!a.moving||a.age>.32
   if(a.moving&&!loud&&a.speed>=speed)continue
   a.moving=true;a.age=0;active.add(a)
   a.axis=new T.Vector3(dz,0,-dx);a.dx=dx;a.dz=dz
   a.speed=Math.min(34,Math.max(speed*1.13+1,power*1.32))
   a.flight=power>6?Math.min(1.32,.38+power*.034):0
   if(loud&&speed>2){
    noise(a.kind,speed)
    if(power>6)fx.burst(new T.Vector3(a.x,.44,a.z),'impact')
    car.speed*=1-Math.min(.065,.023*a.weight)
   }
   // Clear the leading edge immediately, even on a slow crawl.
   advance(a,Math.min(dt,.035))
  }
 }
 function advance(a,dt){
  a.age+=dt
  const t=a.flight?Math.min(1,a.age/a.flight):1
  const h=a.beamed?25*Math.sin(t*Math.PI)**2:5.8*a.flight*a.flight*t*(1-t)
  const n=Math.ceil(a.speed*dt/.24)||1
  for(let i=0;i<n;i++){
   const x=a.x+a.dx*a.speed*dt/n,z=a.z+a.dz*a.speed*dt/n
   if(solid(x,z,a.width)){a.speed=0;break}
   a.x=x;a.z=z
  }
  a.speed*=Math.exp(-(t<1?1.65:5)*dt)
  if(t===1&&a.speed<.18)settle(a)
  else place(a,h,t<1?2*Math.PI*t:0)
 }
 function pulse(p,radius=19,force=13){
  for(const a of props){
   if(a.removed)continue
   const dx=a.x-p.x,dz=a.z-p.z,d=Math.hypot(dx,dz)||.1
   if(d>radius)continue
   a.dx=dx/d;a.dz=dz/d;a.axis=new T.Vector3(a.dz,0,-a.dx)
   a.age=0;a.beamed=false;a.speed=force*(1-d/radius)/a.weight;a.flight=.85;a.moving=true;active.add(a)
  }
 }
 function beam(p){
  const a=props.find(b=>!b.removed&&!b.moving&&Math.hypot(b.x-p.x,b.z-p.z)<4.5)
  if(!a)return
  a.moving=true;a.age=0;a.flight=10.9;a.axis=new T.Vector3(0,1,0)
  a.speed=a.dx=a.dz=0;a.beamed=true;active.add(a)
 }
 return {hit,pulse,beam,step(dt){
  for(const a of active)advance(a,dt)
  for(const a of props)if(a.cleanup&&!a.moving&&(a.cleanup-=dt)<=0){
   a.cleanup=0;a.removed=true;place(a,1000)
  }
  if(dirty&&!active.size){bake();dirty=false}
 },save:()=>props.flatMap((a,i)=>a.x!==a.x0||a.z!==a.z0?[[i,a.x,a.z]]:[]),
 restore(rows=[]){
  for(const a of props){a.cleanup=0;a.removed=false}
  for(const a of props)if(a.moving||a.x!==a.x0||a.z!==a.z0){a.x=a.x0;a.z=a.z0;settle(a)}
  for(const [i,x,z] of rows){
   const a=props[i]
   if(!a||!Number.isFinite(x+z)||solid(x,z,a.width))continue
   a.x=x;a.z=z;settle(a)
  }
  if(dirty){bake();dirty=false}
 }}
}

// Keep the obstacle radii and collision model identical to the world renderer.
export function obstacleGrid(){
 const cells=new Map(),key=(x,z)=>x*10000+z
 const entries=new WeakMap()
 function add(points,radius){
  for(const point of points){
   const [x,z]=point
   const id=key(Math.floor(x/8),Math.floor(z/8))
   if(!cells.has(id))cells.set(id,[])
   const item={x,z,radius,id};cells.get(id).push(item);entries.set(point,item)
  }
 }
 function test(x,z,pad,vehicle=false){
  const span=pad+.32
  for(let u=Math.floor((x-span)/8);u<=Math.floor((x+span)/8);u++){
   for(let v=Math.floor((z-span)/8);v<=Math.floor((z+span)/8);v++){
    let list=cells.get(key(u,v));if(!list)continue
    for(let p of list)if(!p.removed&&(!vehicle||p.radius===.16)&&(p.x-x)**2+(p.z-z)**2<(pad+p.radius)**2)return true
   }
  }
  return false
 }
 function relocate(point,x,z,removed){
  const item=entries.get(point),id=key(Math.floor(x/8),Math.floor(z/8))
  if(id!==item.id){
   const old=cells.get(item.id);old.splice(old.indexOf(item),1)
   if(!cells.has(id))cells.set(id,[])
   cells.get(id).push(item);item.id=id
  }
  item.x=point[0]=x;item.z=point[1]=z;item.removed=removed
 }
 return {add,test,relocate,remove(x,z){for(const p of cells.get(key(Math.floor(x/8),Math.floor(z/8)))||[])if(p.x===x&&p.z===z)p.removed=true},restore(){for(const list of cells.values())for(const p of list)p.removed=false}}
}
// Wall triangles keep their horizontal footprint during destruction.
// Read live vertex heights on each cast so debris never leaves an invisible wall.
export function cameraGrid(T,walls){
 const a=walls.geometry.attributes.position,cells=new Map()
 const v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),hit=new T.Vector3()
 for(let i=0;i<a.count;i+=3){
  v1.fromBufferAttribute(a,i);v2.fromBufferAttribute(a,i+1);v3.fromBufferAttribute(a,i+2)
  for(let x=Math.floor(Math.min(v1.x,v2.x,v3.x)/16);x<=Math.floor(Math.max(v1.x,v2.x,v3.x)/16);x++)
   for(let z=Math.floor(Math.min(v1.z,v2.z,v3.z)/16);z<=Math.floor(Math.max(v1.z,v2.z,v3.z)/16);z++){
    const id=x*10000+z
    if(!cells.has(id))cells.set(id,[])
    cells.get(id).push(i)
   }
 }
 return (ray,max)=>{
  const start=ray.origin,end=v1.copy(start).addScaledVector(ray.direction,max)
  const x0=Math.floor(Math.min(start.x,end.x)/16),x1=Math.floor(Math.max(start.x,end.x)/16)
  const z0=Math.floor(Math.min(start.z,end.z)/16),z1=Math.floor(Math.max(start.z,end.z)/16)
  let best=max
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
   const list=cells.get(x*10000+z);if(!list)continue
   for(let i of list){
    v1.fromBufferAttribute(a,i);v2.fromBufferAttribute(a,i+1);v3.fromBufferAttribute(a,i+2)
    if(ray.intersectTriangle(v1,v2,v3,false,hit))best=Math.min(best,start.distanceTo(hit))
   }
  }
  return best
 }
}

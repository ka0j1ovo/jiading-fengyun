import {Vector3} from 'three'
// Bounded local A* on a metre grid. Never cut through a blocked diagonal.
export function detour(p,target,blocked){
 const start={x:0,z:0,g:0,f:0},open=[start],best=new Map(),valid=new Map()
 const cost=(x,z)=>Math.hypot(target.x-p.x-x,target.z-p.z-z)
 const free=(x,z)=>{
  const key=x+z*64
  if(!valid.has(key))valid.set(key,!blocked(p.x+x,p.z+z,.28))
  return valid.get(key)
 }
 let end=start,remaining=cost(0,0)
 best.set(0,0)
 for(let count=0;open.length&&count<102;count++){
  let i=0
  for(let j=1;j<open.length;j++)if(open[j].f<open[i].f)i=j
  const node=open.splice(i,1)[0]
  const d=cost(node.x,node.z)
  if(d<remaining){remaining=d;end=node}
  if(d<.78||Math.max(Math.abs(node.x),Math.abs(node.z))>=9)break
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
   if(!dx&&!dz)continue
   const x=node.x+dx,z=node.z+dz,k=x+64*z,g=node.g+(dx&&dz?1.414:1)
   if(best.get(k)<=g||!free(x,z))continue
   if(dx&&dz&&(!free(x,node.z)||!free(node.x,z)))continue
   best.set(k,g);open.push({x,z,g,f:g+cost(x,z),parent:node})
  }
 }
 const route=[]
 for(;end.parent;end=end.parent)route.unshift(new Vector3(p.x+end.x,0,p.z+end.z))
 return route
}
export function waypoint(o,p,dest,time,blocked){
 if(o.pathGoal&&o.pathGoal.distanceToSquared(dest)>16)o.path=null
 while(o.path?.length&&p.distanceToSquared(o.path[0])<.09)o.path.shift()
 if(o.path?.length&&time<o.pathExpiry)return o.path[0]
 const ahead=dest.clone().sub(p).clampLength(0,.86).add(p)
 if(time>=(o.planAfter||0)&&blocked(ahead.x,ahead.z,.27)){
  o.path=detour(p,dest,blocked);o.pathGoal=dest.clone()
  o.planAfter=time+.9;o.pathExpiry=time+4
  return o.path[0]||dest
 }
 return dest
}

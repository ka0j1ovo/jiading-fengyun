import {T,trees,trunk,crown,leaves,trim,decorations} from './campus.js'
export function roadside(grid,fx){
 const falling=[],items=[],cells=new Map()
 function add(x,z,tree,parts){
  const o={x,z,tree,parts,id:items.length},k=Math.floor(x/6)*10000+Math.floor(z/6)
  items.push(o);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(o)
 }
 trees.forEach(([x,z],i)=>add(x,z,true,[[trunk,i,1],[leaves,4*i,4],[crown,10*i,10]]))
 decorations.forEach(([x,y,z,w,h],i)=>{if(h===5.4&&w===.16)add(x,z,false,[[trim,i,decorations[i+1]?.[4]===.22?2:1]])})
 const axis=new T.Vector3(),matrix=new T.Matrix4(),base=new T.Matrix4()
 function pose(o,t){
  axis.set(o.dz,0,-o.dx).normalize()
  base.makeTranslation(o.x,0,o.z).multiply(matrix.makeRotationAxis(axis,1.55*t*t)).multiply(matrix.makeTranslation(-o.x,0,-o.z))
  for(const [mesh,i,original] of o.saved){mesh.setMatrixAt(i,matrix.multiplyMatrices(base,original));mesh.instanceMatrix.needsUpdate=true}
 }
 function clear(o){
  matrix.makeTranslation(o.x,-100,o.z)
  for(const [mesh,i] of o.saved){mesh.setMatrixAt(i,matrix);mesh.instanceMatrix.needsUpdate=true}
 }
 function drop(o,dx,dz,silent){
  if(!o||o.saved)return
  o.dx=dx;o.dz=dz;o.saved=[];o.age=0
  for(const [mesh,start,n] of o.parts)for(let i=start;i<start+n;i++){mesh.getMatrixAt(i,matrix);o.saved.push([mesh,i,matrix.clone()])}
  if(o.tree)grid.remove(o.x,o.z)
  if(silent)clear(o)
  else{falling.push(o);fx.burst(new T.Vector3(o.x,.6,o.z),'impact')}
 }
 return {
  hit(p,o,dir){
   if(o.bike)return
   const speed=Math.abs(o.speed),sign=Math.sign(o.speed)
   for(let x=Math.floor((p.x-1.2)/6);x<=Math.floor((p.x+1.2)/6);x++)
   for(let z=Math.floor((p.z-1.2)/6);z<=Math.floor((p.z+1.2)/6);z++)
   for(const a of cells.get(x*10000+z)||[]){
    if(a.saved||speed<(a.tree?11:3)||Math.hypot(p.x-a.x,p.z-a.z)>1.16)continue
    drop(a,dir.x*sign,dir.z*sign);o.speed*=a.tree?.87:.97
   }
  },
  step(dt){for(let i=falling.length-1;i>=0;i--){const o=falling[i];if(o.age<.57)pose(o,Math.min(1,(o.age+dt)/.57));o.age+=dt;if(o.age>=20){clear(o);falling.splice(i,1)}}},
  save:()=>items.filter(o=>o.saved).map(o=>[o.id,o.dx,o.dz]),
  restore(rows=[]){
   falling.length=0;grid.restore()
   for(const o of items)if(o.saved){pose(o,0);o.saved=null}
   for(const [id,x,z] of rows)drop(items[id],x,z,true)
  }
 }
}

// Sample the actual campus polylines, connecting nearby samples at junctions.
export function network(roads,closures){
 const nodes=[],cells=new Map(),size=3
 function join(a,b){
  const weight=Math.hypot(a.x-b.x,a.z-b.z)
  a.links.set(b,weight);b.links.set(a,weight)
 }
 function add(x,z,prev){
  const a={x,z,links:new Map()},i=Math.floor(x/size),j=Math.floor(z/size)
  for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++)
   for(let b of cells.get(u*1000+v)||[])if((x-b.x)**2+(z-b.z)**2<6.25)join(a,b)
  if(prev)join(a,prev)
  const id=i*1000+j
  if(!cells.has(id))cells.set(id,[])
  cells.get(id).push(a);nodes.push(a);return a
 }
 for(let road of roads){
  const line=road.g[0];let last=add(...line[0])
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[a,b]=line[i],n=Math.ceil(Math.hypot(x-a,z-b)/2)
   for(let k=1;k<=n;k++)last=add(x+(a-x)*k/n,z+(b-z)*k/n,last)
  }
 }
 function nearest(p){
  let d=Infinity,result
  for(let a of nodes){const q=(a.x-p.x)**2+(a.z-p.z)**2;if(q<d){d=q;result=a}}
  return result
 }
 // Reverse shortest-path tree remains valid while the destination stays put.
 let end,via=new Map(),revision=-1
 return (p,q)=>{
  if(Math.hypot(p.x-q.x,p.z-q.z)<12)return []
  let start=nearest(p),goal=nearest(q)
  if(goal!==end||revision!==closures?.revision){
   revision=closures?.revision
   via.clear();end=goal
   const costs=new Map([[goal,0]]),queue=new Set([goal])
   while(queue.size){
    let min=Infinity,current
    for(let a of queue)if(costs.get(a)<min){min=costs.get(a);current=a}
    queue.delete(current)
    for(let [a,len] of current.links)if((!costs.has(a)||min+len<costs.get(a))&&!closures?.closed(a.x,a.z,1.18)){
     costs.set(a,min+len);via.set(a,current);queue.add(a)
    }
   }
  }
  if(!via.has(start))return []
  const result=[]
  for(let n=start;n;n=via.get(n))result.push(n)
  return result
 }
}

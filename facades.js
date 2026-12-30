// Wall-aligned instances join the existing building batch and collapse animation.
export function equipment(buildings){
 const rows=[]
 for(const b of buildings){
  if(b.style!=='dorm')continue
  const p=b.g[0],levels=Number(b.t['building:levels']),height=Number(b.t.height)
  if(!levels||!height)continue
  let area=0
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[u,v]=p[(i+1)%p.length];area+=x*v-u*z
  }
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[u,v]=p[(i+1)%p.length],len=Math.hypot(u-x,v-z)
   if(len<17)continue
   const dx=(u-x)/len,dz=(v-z)/len,a=Math.atan2(dz,dx),sign=Math.sign(area)
   function add(t,y,out,w,h,d,color){
    rows.push([x+dx*t+sign*dz*out,y,z+dz*t-sign*dx*out,w,h,d,color,a])
   }
   for(let j=1;j<=levels;j++){
    const y=(j-.74)*height/levels
    for(let t=3.4;t<len-2;t+=6.8){
     add(t,y,.21,.94,.56,.39,'#e2dfce')
     add(t-.12,y,.42,.53,.43,.036,'#455560')
     for(let k=-1;k<=1;k++)add(t-.12,y+k*.11,.445,.54,.025,.022,'#c4c6b9')
     add(t+.32,y,.416,.09,.31,.025,'#92a7aa')
     for(let k of [-1,1])add(t+k*.34,y-.31,.21,.05,.065,.48,'#505961')
    }
   }
   for(let t of [1.35,len-1.35]){
    add(t,height*.5,.12,.13,height,.13,'#c0b7a7')
    for(let j=1;j<levels;j++)add(t,height*j/levels,.12,.17,.09,.17,'#56636a')
   }
  }
 }
 return rows
}

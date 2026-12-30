import {Vector3} from 'three'
// Vertices are evaluated in body space. Never mutate shared fleet geometries.
// A damped spring overlays transient compression on the permanent dent.
export function deform(v,dt=0){
 if(v.air||v.bike||!v.body)return
 if(!v.damage){v.impacts=[];v.crumple=null}
 const spring=v.crumple
 if(spring&&dt){
  let t=Math.min(dt,.12)
  while(t>0){
   const h=Math.min(t,1/120)
   spring.speed-=(spring.x*375+spring.speed*22)*h
   spring.x+=spring.speed*h;t-=h
  }
  if(Math.abs(spring.x)+Math.abs(spring.speed)<.009)v.crumple=null
 }
 const hits=v.impacts?.length?v.impacts:v.damage?[[0,-2,v.damage]]:[]
 const recoil=v.crumple?Math.round(v.crumple.x*40)/40:0
 const signature=JSON.stringify(hits)+':'+recoil
 if(signature===v.shape||(!v.shape&&!hits.length))return
 v.shape=signature
 const p=new Vector3()
 for(const part of v.body.children){
  if(!part.isMesh||part.position.y>1.48)continue
  if(!part.rest){
   part.rest=part.geometry
   part.geometry=part.geometry.clone()
  }
  if(!hits.length){
   part.geometry.dispose();part.geometry=part.rest;part.rest=null;part.visible=true;continue
  }
  const src=part.rest.attributes.position,dst=part.geometry.attributes.position
  part.updateMatrix()
  const inverse=part.matrix.clone().invert()
  for(let i=0;i<dst.count;i++){
   p.fromBufferAttribute(src,i).applyMatrix4(part.matrix)
   for(let h=0;h<hits.length;h++){
    const [x,z,n]=hits[h]
    let radius=(p.x-x)**2+(p.z-z)**2+2*(p.y-.72)**2
    let crush=Math.min(.48,n*.011)*(h===hits.length-1?1+recoil:1)*Math.exp(-radius*1.24)
    p.z-=Math.sign(z)*crush;p.x-=x*crush*.45;p.y+=crush*(.27+.09*Math.cos(p.x*21))
   }
   p.applyMatrix4(inverse);dst.setXYZ(i,p.x,p.y,p.z)
  }
  dst.needsUpdate=true;part.geometry.computeVertexNormals()
  part.visible=!hits.some(([x,z,n])=>n>=14&&Math.abs(part.position.z)>2&&part.position.y>.75&&Math.abs(part.position.x-x)<.72&&part.position.z*z>0)
 }
}
export function compression(o,dt){
 if(o.bike||o.air)return
 let total=0
 for(let wheel of o.wheels){
  const p=wheel.position
  const bump=o.grip<.7?.018*Math.sin((o.root.position.z+p.z)*5+(o.root.position.x+p.x)*8):0
  const target=bump+o.bank*p.x-o.tilt*p.z
  const y=wheel.travel||0
  wheel.spring=((wheel.spring||0)+(target-y)*245*dt)*Math.exp(-dt*19)
  wheel.travel=Math.max(-.09,Math.min(.09,y+wheel.spring*dt))
  total+=wheel.travel
 }
 o.body.position.y=total*.25
}

export const ease=(x,y,k,t)=>y+(x-y)*Math.exp(-k*t)
const cap=(n,a,b)=>Math.max(a,Math.min(b,n))
export function streets(roads){
 const grid=new Map()
 for(const {g,t} of roads)for(let i=1;i<g[0].length;i++){
  const [x,z]=g[0][i-1],[a,b]=g[0][i],dx=a-x,dz=b-z,w=(parseFloat(t.width)||4)/2
  const segment={x,z,dx,dz,w,len:dx*dx+dz*dz||1}
  for(let u=Math.floor((Math.min(x,a)-w)/12);u<=Math.floor((Math.max(x,a)+w)/12);u++)
   for(let v=Math.floor((Math.min(z,b)-w)/12);v<=Math.floor((Math.max(z,b)+w)/12);v++){
    const k=u*1000+v;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(segment)
   }
 }
 return (x,z)=>{
  for(const a of grid.get(Math.floor(x/12)*1000+Math.floor(z/12))||[]){
   let u=x-a.x,v=z-a.z,h=cap((u*a.dx+v*a.dz)/a.len,0,1)
   if((u-h*a.dx)**2+(v-h*a.dz)**2<=a.w*a.w)return true
  }
  return false
 }
}
export function drive(o,dt,f,d,brake,rain,paved){
 const v=o.speed,abs=Math.abs(v),p=o.root.position,air=o.air||p.y>.05
 const sx=Math.sin(o.yaw),cz=Math.cos(o.yaw)
 let grip=0
 for(let w of o.wheels){
  const {x,z}=w.position
  w.grip=air?1:paved(p.x+x*cz-z*sx,p.z+x*sx+z*cz)?rain?.93:1:rain?.76:.83
  grip+=w.grip
 }
 grip/=o.wheels.length||1
 if(!grip)grip=1
 o.grip=grip
 const top=(o.top||26)*(1-(o.damage||0)*.006),stop=f*v<0
 const power=stop?21:f<0?6:(o.bike?6:o.bus?6.5:11)*(1-.55*Math.min(1,abs/top))
 const hand=brake&&!o.air
 let nv=v+dt*f*power*grip
 let drag=dt*((hand?16*grip:!f?2.7:.35)+abs*(1-grip)*.33)
 o.speed=Math.sign(nv)*cap(Math.abs(nv)-drag,0,nv<0?(o.bike?2:7):top)
 o.steer=ease(o.steer||0,d,d?10:16,dt)
 const turn=o.steer*cap(v/4,-1,1)*(o.bus?1.23:1.91)*(hand?1.5:1)*Math.sqrt(grip)/(1+abs*abs*.00165)
 o.yaw+=turn*dt
 const traction=(hand?2.3:o.bike?17:10)*grip
 o.slide=cap(((o.slide||0)-turn*v*dt)*Math.exp(-traction*dt),-11,11)
 o.tilt=ease(o.tilt||0,cap((o.speed-v)/dt*.004,-.084,.055),8,dt)
 o.bank=ease(o.bank||0,turn*(o.bike?-.17:.036),7,dt)
 for(let wheel of o.wheels)if(!o.air&&wheel.position.z<0){
  wheel.rotation.order='YXZ';wheel.rotation.y=-o.steer*.42/(1+abs*.045)
 }
 return turn
}
export function clock(step=1/90){
 let budget=0
 return {reset(){budget=0},advance(dt,fn){
  budget=Math.min(budget+dt,.12)
  while(budget>=step){fn(step);budget-=step}
 }}
}

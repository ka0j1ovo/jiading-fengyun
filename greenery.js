import {T,s,V} from './campus.js'
const tau=2*Math.PI
export function wildlife(blocked){
 const sites=[['田径场南草坪',113,17],['北侧草坪',48,-116],['操场西南角',48,38]].map(([name,x,z],id)=>({name,id,p:new V(x,0,z),flight:0}))
 const birds=[]
 for(let site of sites)for(let i=0;i<8;i++){
  let p=site.p.clone()
  for(let j=0;j<9;j++){
   p.set(site.p.x+Math.sin(i*3.7+j)*2.5,0,site.p.z+Math.cos(i*5.45+j)*2)
   if(!blocked(p.x,p.z,.3))break
  }
  birds.push({site,p,i:i+8*site.id})
 }
 const dummy=new T.Object3D(),tint=new T.Color()
 const flock=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({roughness:.84}),birds.length*9)
 flock.frustumCulled=false;flock.castShadow=true;s.add(flock)
 let n=0
 function part(x,y,z,w,h,l,yaw,roll,color){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,l);dummy.rotation.set(0,yaw,roll,'YXZ');dummy.updateMatrix()
  flock.setMatrixAt(n,dummy.matrix);flock.setColorAt(n++,tint.set(color))
 }
 return {sites,
 nearby(p,radius){return sites.find(o=>o.p.distanceTo(p)<radius)},
 update(t,dt,player,speed,loud,night){
  for(let site of sites){
   const d=site.p.distanceTo(player)
   if(!site.flight&&(d<2.2||d<5.4&&speed>2||d<9&&speed>5||d<18&&loud))site.flight=.01
   if(site.flight){site.flight+=dt;if(site.flight>13)site.flight=0}
  }
  n=0
  for(let {site,p,i} of birds){
   if(site.p.distanceToSquared(player)>85**2||night>.82)continue
   const u=site.flight/13,fly=Math.min(1,Math.sin(u*Math.PI)*3),phase=i*2.4+t*2.3
   const x=p.x+Math.cos(phase*.38)*.48+fly*6*Math.sin(u*tau+i*.5)
   const y=.144+Math.sin(u*Math.PI)*(7+i%4)
   const z=p.z+Math.sin(phase*.38)*.48+fly*7*Math.cos(u*tau+i*.5)
   const a=fly?Math.PI*.5-u*tau-i*.5:phase*.38+.7
   const sx=Math.sin(a),cz=Math.cos(a),peck=fly?0:Math.max(0,Math.sin(phase*1.9))
   const col=i%4===0?0xeae3d8:0x53647a
   part(x,y,z,.102,.1,.193,-a,0,col)
   part(x+sx*.134,y+.127-.103*peck,z-cz*.134,.072,.08,.073,-a,0,0x28454b)
   part(x+sx*.209,y+.117-.135*peck,z-cz*.209,.023,.021,.051,-a,0,0xffb04b)
   for(let sign of [-1,1]){
    const flap=.97*Math.sin(i+t*19)*fly,offset=sign*(.087+fly*.134)*Math.cos(flap)
    part(x+cz*offset,y+(fly?.22*Math.sin(flap):0),z+sx*offset,.036+fly*.16,.034,.14,-a,sign*flap,i%4===0?0xb9b8b5:0x313a4b)
    part(x+cz*sign*.044,y-.092,z+sx*sign*.044,.012,.061,.013,-a,0,0xd38252)
    part(x+sx*.16+cz*sign*.064,y+.14-.103*peck,z-cz*.16+sx*sign*.064,.011,.012,.011,0,0,0x101219)
   }
  }
  flock.count=n;flock.instanceMatrix.needsUpdate=true;if(flock.instanceColor)flock.instanceColor.needsUpdate=true
 }}
}

export function borders(){
 const rows=[]
 for(let z=-142;z<47;z+=.23){
  if([36,24,0,-32,-64,-101,-133].some(k=>Math.abs(z-k)<4.2))continue
  const x=122.55+.31*Math.sin(z*177)
  rows.push([x,.145,z,.24,.15+.06*Math.cos(z*26),.22,z>0?0x607f36:0x537a36])
  if(Math.sin(z*78)>.35)rows.push([x,.32,z,.066,.057,.068,Math.cos(z*77)>0?0xffbd47:0xffebda])
 }
 const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshStandardMaterial({roughness:1}),rows.length)
 const m=new T.Object3D(),c=new T.Color()
 rows.forEach(([x,y,z,w,h,d,col],i)=>{m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=z*79;m.updateMatrix();mesh.setMatrixAt(i,m.matrix);mesh.setColorAt(i,c.set(col))})
 mesh.receiveShadow=true;s.add(mesh)
}


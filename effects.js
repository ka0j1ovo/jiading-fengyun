import {T,s,canvas,tex,V} from './campus.js'
export function effects(){
 const g=canvas(64),gradient=g.createRadialGradient(32,32,0,32,32,32)
 gradient.addColorStop(0,'#fff');gradient.addColorStop(.45,'#ffffff7a');gradient.addColorStop(1,'#fff0')
 g.fillStyle=gradient;g.fillRect(0,0,64,64)
 const film=tex(g),dust=[],bits=[]
 const fragments=new T.InstancedMesh(new T.TetrahedronGeometry(1),new T.MeshStandardMaterial({roughness:.39,metalness:.27}),220)
 fragments.frustumCulled=false;fragments.count=0;s.add(fragments)
 const temp=new T.Object3D(),light=new T.PointLight(0xffb757,0,16);s.add(light)
 let index=0,timer=0
 function puff(p,size,color,life,opacity){
  let k=index++%76
  if(!dust[k]){
   let m=new T.Sprite(new T.SpriteMaterial({map:film,transparent:true,depthWrite:false}))
   s.add(m);dust[k]={m}
  }
  const o=dust[k];Object.assign(o,{size,life,t:0,opacity,wind:Math.random()-.5})
  o.m.position.copy(p);o.m.scale.setScalar(size*.25);o.m.visible=true;o.m.material.color.set(color);o.m.material.opacity=opacity
 }
 function burst(p,kind){
  const big=kind==='collapse',glass=kind==='glass',n=big?115:glass?37:13
  if(big){light.position.copy(p);light.position.y+=1;light.intensity=480}
  for(let i=0;i<n;i++){
   const angle=Math.random()*6.283,speed=(big?12:4)*Math.random()
   const v=new V(Math.sin(angle)*speed,(big?9:4)*Math.random()+1,Math.cos(angle)*speed)
   bits.push({p:p.clone(),v,t:0,life:big?3:1.18,size:(.4+Math.random())*(big?.29:glass?.059:.036),color:new T.Color(big?i%2?0x908178:0xb8aa94:glass?0xaeeaff:0xffb938)})
   if(big&&i%4===0)puff(p.clone().addScaledVector(v,.83),6+Math.random()*8,0xc6b69f,3+Math.random()*2,.65)
  }
  if(bits.length>220)bits.splice(0,bits.length-220)
 }
 function update(dt,car,rain){
  light.intensity*=Math.exp(-dt*11)
  timer-=dt
  if(timer<=0&&car&&!car.bike&&!car.air&&car.root.position.y<.05&&Math.abs(car.slide)>1.52){
   timer=.052
   for(let side of [-1,1])puff(car.root.localToWorld(new V(side*.85,.21,1.24)),rain?1.48:2.1,rain?0xb5d6ed:0xe4e2dd,.95,.45)
  }
  for(let o of dust){
   if(!o.m.visible)continue
   const u=(o.t+=dt)/o.life
   if(u>=1){o.m.visible=false;continue}
   o.m.position.x+=dt*o.wind;o.m.position.y+=dt*(.45+o.size*.12);o.m.scale.setScalar(o.size*(.27+u));o.m.material.opacity=o.opacity*(1-u)
  }
  let count=0
  for(let i=bits.length-1;i>=0;i--){
   const b=bits[i];b.t+=dt
   if(b.t>=b.life){bits.splice(i,1);continue}
   b.v.y-=14*dt;b.p.addScaledVector(b.v,dt)
   if(b.p.y<.06){b.p.y=.06;b.v.y=Math.abs(b.v.y)*.31;b.v.x*=.68;b.v.z*=.68}
   temp.position.copy(b.p);temp.rotation.set(b.t*8,i*.33,b.t*13)
   temp.scale.set(1,.42,1.7).multiplyScalar(b.size*Math.min(1,(b.life-b.t)*3))
   temp.updateMatrix();fragments.setMatrixAt(count,temp.matrix);fragments.setColorAt(count++,b.color)
  }
  fragments.count=count;fragments.instanceMatrix.needsUpdate=true;if(count)fragments.instanceColor.needsUpdate=true
 }
 return {puff,burst,update,get count(){return fragments.count}}
}
export function fracture(v){
 if(!v.hinges||v.bus)return
 if(!v.damage||!v.impacts?.some(h=>h[1]<0&&h[2]>=7.7)){if(v.cracks)v.cracks.visible=false;return}
 
 if(!v.cracks){
  const pts=[]
  for(let sign of [-1,1])for(let n=0;n<11;n++){
   let a=n*2.4,x=sign*.28,y=1.17
   for(let i=0;i<4;i++){
    const X=x+Math.cos(a)*.074,Y=y+Math.sin(a)*.059
    pts.push(new V(x,y,-1.115+(y-1.17)*.875),new V(X,Y,-1.115+(Y-1.17)*.875))
    x=X;y=Y;a+=.34*Math.sin(i*5+n)
   }
  }
  v.cracks=new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xe2f6ff,transparent:true,opacity:.74}))
  v.body.add(v.cracks)
 }
 v.cracks.visible=true
}

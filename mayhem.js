import {T,s,V,clamp} from './campus.js'
import {group,block} from './actors.js'
export function mayhem(fx,blocked,dist,emit,impact,highWall=()=>false){
 const clouds=[],fire=new Map(),waves=[],vehicles=new Set(),balls=[]
 const shared=new T.SphereGeometry(1,18,12)
 function update(dt,time,all){
  for(const v of all){
   if(v.bike||v.air)continue
   if(v.damage<80&&(v.wreck||fire.has(v))){
    fire.delete(v);v.wreck=v.burning=false;v.body.rotation.z=0
    v.body.traverse(m=>{if(m.userData.beforeBurn){m.material=m.userData.beforeBurn;delete m.userData.beforeBurn}})
    vehicles.delete(v)
   }
   if(v.wreck){v.speed=v.pace=0;continue}
   if(v.damage>=80&&!fire.has(v)){
    fire.set(v,{left:v.damage>=100?1.55:5,smoke:0});vehicles.add(v);v.burning=true
    emit('fire',v)
   }
  }
  for(const [v,state] of fire){
   state.left-=dt;state.smoke-=dt
   const p=v.root.position.clone();p.y+=1
   if(state.smoke<=0){
    state.smoke=.045
    const q=p.clone();q.x+=Math.random()-.5;q.z+=Math.random()*2-1
    fx.puff(q,2.5,0xff6200,.57,.96);fx.puff(q,1.4,0xffe577,.27,.94)
    fx.puff(p,4.2,0x242432,2.2,.69)
   }
   if(state.left>0)continue
   fire.delete(v);v.wreck=true;v.burning=false;v.speed=v.pace=0;v.damage=100
   char(v)
   fx.burst(p,'collapse')
   for(let j=0;j<17;j++){
    const q=p.clone().add(new V(Math.random()*5-2.5,Math.random()*4,Math.random()*5-2.5))
    fx.puff(q,6+Math.random()*4,j%2?0xff5820:0xffc331,.7+Math.random()*.6,.95)
   }
   const wave=new T.Mesh(shared,new T.MeshBasicMaterial({color:0xffab43,blending:T.AdditiveBlending,transparent:true,opacity:.86,depthWrite:false}))
   wave.position.copy(p);s.add(wave);waves.push({wave,t:0})
   emit('blast',v)
   for(const other of all){
    if(v===other||other.wreck||other.bike||!other.root.visible)continue
    const range=p.distanceTo(other.root.position)
    if(range>12)continue
    other.damage=Math.min(100,(other.damage||0)+(range<7.6?100:42))
    if(fire.has(other))fire.get(other).left=Math.min(.55,fire.get(other).left)
   }
  }
  for(const w of waves.slice()){
   w.t+=dt;w.wave.scale.setScalar(1+11*(1-Math.exp(-w.t*3.6)));w.wave.material.opacity=.83*Math.max(0,1-w.t/.65)**2
   if(w.t>.65){s.remove(w.wave);w.wave.material.dispose();waves.splice(waves.indexOf(w),1)}
  }
 }
 function char(v){
  vehicles.add(v);v.wreck=true
  v.body.traverse(m=>{if(m.isMesh&&!m.userData.beforeBurn){m.userData.beforeBurn=m.material;m.material=charcoal}})
 }
 const charcoal=new T.MeshStandardMaterial({color:0x282329,roughness:1})
 const points=new T.BufferGeometry().setFromPoints(Array.from({length:46},()=>new V()))
 const arc=new T.Line(points,new T.LineDashedMaterial({color:0xffdd78,dashSize:.32,gapSize:.17}))
 s.add(arc);arc.visible=false;arc.frustumCulled=false
 let charge=-1
 function launch(p,yaw,pitch){
  const power=8+Math.min(charge,1)*10,a=clamp(.44-pitch,-.45,1.25)
  return {p:p.clone().add(new V(0,1.44,0)),v:new V(Math.sin(yaw)*Math.cos(a),Math.sin(a),-Math.cos(yaw)*Math.cos(a)).multiplyScalar(power)}
 }
 function tick(b,dt){
  b.v.y-=15*dt
  const q=b.p.clone().addScaledVector(b.v,dt)
  if(q.y<2.15?blocked(q.x,q.z,.08):highWall(q)){b.v.x*=-.46;b.v.z*=-.46;q.x=b.p.x;q.z=b.p.z}
  if(q.y<.12){
   q.y=.12;b.v.y*=-.43;b.v.x*=.65;b.v.z*=.65
   if(b.v.y<1.3)b.v.setScalar(0)
  }
  b.p.copy(q)
 }
 function release(p,yaw,pitch,kind){
  if(charge<0||!kind)return cancel()
  const b=launch(p,yaw,pitch);cancel()
  b.kind=kind;b.root=group(s);b.life=12
  const pad=kind==='弹簧垫'
  if(kind==='烟雾球'||kind==='水气球'){
   const sphere=block(b.root,0,0,0,.32,.32,.32,kind==='烟雾球'?0xb3bed3:0x19c1ef,.16)
   sphere.rotation.z=.32
  }else block(b.root,0,0,0,pad?.52:.32,.14,pad?.52:.18,pad?0x49dbbb:0xffcd31,.06)
  block(b.root,0,.087,0,.14,.09,.14,0xf5f7f7)
  b.root.position.copy(b.p);balls.push(b)
 }
 function cancel(){charge=-1;arc.visible=false}
 function smokeBetween(a,b){
  return clouds.some(o=>new T.Line3(a,b).closestPointToPoint(o.p,true,new V()).distanceTo(o.p)<4.3)
 }
 function toss(dt,p,yaw,pitch,people){
  for(const cloud of clouds.slice()){
   cloud.t-=dt;cloud.delay-=dt
   if(cloud.t<0){clouds.splice(clouds.indexOf(cloud),1);continue}
   if(cloud.delay<=0){
    cloud.delay=.09
    for(let j=0;j<3;j++)fx.puff(cloud.p.clone().add(new V(Math.random()*4-2,Math.random(),Math.random()*4-2)),7,0xb0c1cc,2.2,.94)
   }
  }
  if(charge>=0){
   charge=Math.min(1,charge+dt);arc.visible=true
   const path=launch(p,yaw,pitch),a=points.attributes.position
   for(let i=0;i<a.count;i++){a.setXYZ(i,path.p.x,path.p.y,path.p.z);for(let j=0;j<4;j++)tick(path,1/60)}
   a.needsUpdate=true;arc.computeLineDistances()
  }
  for(const b of balls.slice()){
   b.life-=dt
   for(let t=dt;t>0;t-=1/60){
    if(b.v.lengthSq())tick(b,Math.min(t,1/60))
    const hit=people.find(o=>o.p.root.visible&&!o.down&&dist(o.p.root.position,b.p)<.77&&b.p.y<1.91)
    if((hit||b.p.y<=.121)&&(b.kind==='烟雾球'||b.kind==='水气球')){
     if(b.kind==='烟雾球')clouds.push({p:b.p.clone(),t:6,delay:0})
     else{
      for(let j=0;j<12;j++)fx.puff(b.p.clone().add(new V(Math.random()*2-1,Math.random(),Math.random()*2-1)),1.5,0x64dbff,.64,.83)
      for(const o of people)if(!o.down&&o.p.root.visible&&dist(o.p.root.position,b.p)<2.4)impact(o,b.kind)
     }
     b.life=0;break
    }
    if(hit){impact(hit,b.kind);b.life=0;break}
   }
   b.root.position.copy(b.p);b.root.rotation.x=b.v.lengthSq()?b.life*9:0
   if(b.life<=0){s.remove(b.root);balls.splice(balls.indexOf(b),1)}
  }
 }
 function reset(){
  cancel()
  for(const v of vehicles){v.damage=0;v.wreck=v.burning=false;v.body.traverse(m=>{if(m.userData.beforeBurn){m.material=m.userData.beforeBurn;delete m.userData.beforeBurn}})}
  vehicles.clear();fire.clear()
  for(const b of balls)s.remove(b.root)
  for(const w of waves){s.remove(w.wave);w.wave.material.dispose()}
  clouds.length=balls.length=waves.length=0
 }
 return {char,smokeBetween,update,reset,toss,release,cancel,balls,fire,begin(){charge=0},get charging(){return charge>=0}}
}

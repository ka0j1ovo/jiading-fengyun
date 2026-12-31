import {T,s,V} from './campus.js'

export function mayhem(fx,dist,emit){
 const fire=new Map(),waves=[],vehicles=new Set()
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
 function reset(){
  for(const v of vehicles){v.damage=0;v.wreck=v.burning=false;v.body.traverse(m=>{if(m.userData.beforeBurn){m.material=m.userData.beforeBurn;delete m.userData.beforeBurn}})}
  vehicles.clear();fire.clear()
  for(const w of waves){s.remove(w.wave);w.wave.material.dispose()}
  waves.length=0
 }
 return {char,update,reset,fire}
}

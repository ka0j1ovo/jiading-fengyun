import {T,s,V,clamp} from './campus.js'
import {block,group} from './actors.js'
const fabric=[0xf36c49,0x74c9c3,0xf8b837,0x385594,0x684376].map(color=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.65}))
const dome=new T.ConeGeometry(.77,.28,10,1,true),pole=new T.CylinderGeometry(.012,.012,1.28,5),metal=new T.MeshStandardMaterial({color:0x434554})
export function streetLife(o,rain,night,dt,time){
 const visible=o.p.root.visible
 const shelter=visible&&rain&&!o.down&&!(o.angry>0)&&o.emotion!=='害怕'&&!o.spring
 if(shelter&&!o.umbrella){
  const handle=o.umbrella=group(o.p.root,0,2.12,0)
  const roof=new T.Mesh(dome,fabric[o.id%5]);roof.castShadow=true
  const post=new T.Mesh(pole,metal);post.position.set(.117,-.39,-.31);post.rotation.z=.20;post.rotation.x=.555
  handle.add(roof,post)
 }
 if(o.umbrella){
  o.umbrella.visible=!!shelter
  if(shelter)o.p.shelter()
  o.umbrella.position.y=2.12+.021*Math.sin(time*7+o.id)
 }
 if(o.a)o.v=(o.baseSpeed??=o.v)*(rain?1.44:night>.7?1.19:1)
}
export function pets(cats,blocked){
 for(let [i,k] of cats.entries()){
  k.name=['小橘','团子','芝麻','花卷'][i]
  k.legs=k.root.children.filter(o=>o.position.y===.13)
  k.mood='散步';k.scared=0
  if(i)k.root.children.slice(0,2).forEach(m=>{m.material=m.material.clone();m.material.color.set([0,0xeedecb,0x51565b,0xce975d][i])})
  block(k.root,0,.339,-.19,.285,.048,.12,[0xb24531,0x347564,0xe5ae4c,0x2e538c][i])
 }
 return (dt,time,p,driving,rain,night,loud)=>{
  for(const [i,k] of cats.entries()){
   if(k.dead)continue;const m=k.root,q=m.position,d=q.distanceTo(p)
   m.visible=d<95;k.follow=Math.max(0,k.follow-dt)
   if(d>115&&!k.follow&&q.distanceToSquared(new V(k.x,0,k.z))<16)continue
   k.scared=Math.max(0,k.scared-dt)
   if(d<7&&(loud||driving&&Math.abs(driving.speed)>4))k.scared=1.4
   const flee=k.scared>0,follow=k.follow>0&&!driving,nap=!follow&&!flee&&(night>.68||rain||Math.sin(time*.105+i)>.89)
   const goal=flee?q.clone().sub(p).normalize().multiplyScalar(4).add(q):follow?p:new V(k.x+(nap?0:2.3*Math.sin(time*.33+i)),0,k.z+(nap?0:2*Math.cos(time*.44+i)))
   let pace=flee?5:follow?Math.min(6,d*.98):.91
   if(q.distanceTo(goal)<(follow?1.17:.32))pace=0
   k.mood=flee?'受惊':follow?'跟随':nap&&!pace?'打盹':pace?'散步':'休息'
   if(pace){
    let a=Math.atan2(goal.x-q.x,q.z-goal.z)
    for(let da of [0,.8,-.8,1.56,-1.56]){
     let x=q.x+Math.sin(a+da)*pace*dt,z=q.z-Math.cos(a+da)*pace*dt
     if(!blocked(x,z,.14)){q.set(x,0,z);m.rotation.y=-a-da;break}
    }
   }
   k.legs.forEach((l,j)=>l.rotation.x=pace?.49*Math.sin(time*(pace>2?18:9)+(j%2)*Math.PI):0)
   k.tail.rotation.z=Math.sin(time*4+i)*.41
   m.scale.y+=((nap&&!pace?.58:1)-m.scale.y)*(1-Math.exp(-5*dt))
  }
 }
}
export function encounter(folks,dist,player,life){
 let pair=null,expiry=0,next=9
 return {
  get current(){return pair?.[0]?.p.root.position},
  update(t,heat,racing){
   if(pair&&(heat||t>expiry||pair.some(o=>o.down||o.angry>0))){this.clear();next=t+34}
   if(pair||heat||racing||t<next)return
   next=t+6
   const near=folks.filter(o=>!o.offDuty&&!o.down&&!(o.angry>0)&&o.id!==life.date&&o.emotion!=='害怕'&&dist(o.p.root.position,player)<42)
   for(let a of near){
    const b=near.find(o=>o!==a&&dist(o.p.root.position,a.p.root.position)<5.5)
    if(!b)continue
    pair=[a,b];expiry=t+42
    for(let o of pair){o.dispute=true;o.emotion='争执';o.until=expiry;o.watch=o===a?b:a;o.pause=42}
    return a.name+' 和 '+b.name+' 在争论谁弄丢了钥匙 · 靠近按 I 劝解'
   }
  },
  clear(){
   for(let o of pair||[]){o.dispute=false;o.watch=null;o.pause=0;if(o.emotion==='争执')o.emotion='平静'}
   pair=null
  },
  near(){return pair?.some(o=>dist(player,o.p.root.position)<4.8)},
  settle(t,remember){
   if(!this.near()||pair.some(o=>o.down))return false
   for(let o of pair){life.friends[o.id]=(life.friends[o.id]||0)+2;remember?.(o,'help')}
   life.mediations=(life.mediations||0)+1
   this.clear();next=t+85;return true
  }
 }
}


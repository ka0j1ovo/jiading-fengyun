import {MathUtils,Vector3} from 'three'
const clamp=MathUtils.clamp
export function fight(){
 const f={}
 function reset(){
  Object.assign(f,{stage:0,last:-10,queue:0,contact:0,shock:0,flash:0,kick:0,speed:0,bloom:0,frame:0,guard:0})
 }
 reset()
 function start(time){
  f.stage=time-f.last>.82?1:f.stage%3+1
  f.last=time;f.contact=f.stage===3?.162:.103;f.queue=0;f.guard=1
  return f.stage===3?.53:.315
 }
 function advance(dt){
  f.guard=Math.max(0,f.guard-dt*.85)
  f.flash=Math.max(0,f.flash-dt)
  f.bloom*=Math.exp(-dt*6.4)
  for(let left=dt;left>0;left-=.008){
   const h=Math.min(.008,left)
   f.speed-=(f.kick*225+f.speed*20)*h
   f.kick=clamp(f.kick+f.speed*h,0,.08)
  }
 }
 function fire(n,focus){
  f.speed+=[0,.65,.29,.54,1.19][n]*(1-focus*.44)
  f.bloom=Math.min(1,f.bloom+[0,.35,.23,.25,.85][n])
 }
 function hit(heavy,melee){
  f.flash=.17
  if(melee)f.shock=heavy?.07:.036
 }
 function clock(dt){
  const stopped=Math.min(dt,f.shock);f.shock-=stopped
  return dt-stopped*.84
 }
 function pose(hero,weapon,punch,hand,loading,pitch){
  const guard=clamp(f.guard*3,0,1)
  const heavy=f.stage===3
  const phase=1-clamp(punch/(heavy?.46:.31),0,1)
  const peak=heavy?.35:.33
  const reach=phase<peak?MathUtils.smoothstep(phase,0,peak):1-MathUtils.smoothstep(phase,peak,.96)
  if(weapon){
   const two=weapon!==1
   const [support,grip]=hero.joints
   grip.arm.rotation.set(1.38-pitch*.68+f.kick*2-loading*.78,0,.06)
   grip.elbow.rotation.x=.19+loading*.79
   if(two||loading){
    support.arm.rotation.set(1.06-pitch*.52-loading*.24,-.55,-.06)
    support.elbow.rotation.x=.68+loading*.64
   }
   hero.chest.rotation.y=.13-loading*.19
   hero.head.rotation.x=-pitch*.64
   hero.head.rotation.y=-.13
  }else if(guard){
   for(const [i,j] of hero.joints.entries()){
    const active=i===hand?reach:0
    j.arm.rotation.x=MathUtils.lerp(j.arm.rotation.x,.61+active*(heavy?1.12:.96),guard)
    j.arm.rotation.z=j.d*(.18+active*(heavy?.34:.05))
    j.elbow.rotation.x=MathUtils.lerp(j.elbow.rotation.x,1.89-active*(heavy?1.18:1.75),guard)
   }
   hero.chest.rotation.y=(hand?1:-1)*(reach*(heavy?.79:.47)-.14)*guard
   hero.chest.rotation.x=-.1-reach*(heavy?.33:.17)
   hero.head.rotation.y=-hero.chest.rotation.y*.76
  }
 }
 return Object.assign(f,{pose,clock,advance,reset,start,fire,hit})
}
export function stagger(actor,away,dt,blocked){
 const p=actor.p.root.position
 actor.stun=Math.max(0,actor.stun-dt)
 const phase=actor.stun/.31
 const next=p.clone().addScaledVector(away,dt*phase*2.45)
 if(!blocked(next.x,next.z,.22))p.copy(next)
 actor.p.pose(0,0);actor.p.root.rotation.x=.31*Math.sin(phase*Math.PI)
 for(const arm of actor.p.arms)arm.rotation.x=1.14*phase
}

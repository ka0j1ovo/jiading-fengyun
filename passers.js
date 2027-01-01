import {V,s} from './campus.js'
import {block,group} from './actors.js'
import {props} from './movables.js'

// Short diversions from an existing walk. Reserve one spot, release on interruption.
export function routines(blocked,occluded){
 const spots=props.filter(b=>['bench','bin','locker'].includes(b.kind))
 const used=new Map()
 function stop(o){
  const a=o.errand
  if(!a)return
  if(a.spot)used.delete(a.spot)
  if(a.spot?.door)a.spot.door.visible=false
  if(o.items?.drink.parent===s)o.p.chains[0].lower.add(o.items.drink)
  if(o.items)o.items.drink.position.set(0,-.32,0)
  if(o.items)for(const obj of Object.values(o.items))obj.visible=false
  if(a.sat)o.p.root.position.copy(a.dest)
  o.errand=null
 }
 function plan(o,time){
  const p=o.p.root.position
  let nearest=6.8,spot,dest,yaw
  for(const b of spots){
   if(b.moving||used.has(b))continue
   const d=Math.hypot(p.x-b.x,p.z-b.z)
   if(d>nearest)continue
   const q=b.kind==='bench'?new V(b.x+b.ref.tz*.85,0,b.z-b.ref.tx*.85):
    b.kind==='locker'?b.ref.clone():p.clone().sub(new V(b.x,0,b.z)).normalize().multiplyScalar(.72).add(new V(b.x,0,b.z))
   if(blocked(q.x,q.z,.21)||occluded(p,q))continue
   nearest=d;dest=q;spot=b;yaw=b.kind==='bench'?-Math.atan2(b.ref.tz,b.ref.tx):-Math.atan2(b.x-q.x,q.z-b.z)
  }
  if(spot)used.set(spot,o)
  o.errand={spot,dest,yaw,kind:spot?.kind||(Math.random()<.53?'drink':'phone'),timeout:time+10}
  o.restAt=time+22+Math.random()*19
 }
 function step(o,time,allow){
  if(!allow||o.errand?.spot?.moving){stop(o);return}
  if(!o.errand&&time>=(o.restAt??=time+1+Math.random()*9))plan(o,time)
  const a=o.errand
  if(!a)return
  const p=o.p.root.position
  if(!a.start&&a.dest&&p.distanceTo(a.dest)>.18){
   if(time>a.timeout){stop(o);return}
   return a.dest
  }
  a.start??=time
  if(time-a.start>(a.kind==='bench'?7:a.kind==='phone'?4:2.6)){stop(o);return}
  return false
 }
 function pose(o,time){
  const a=o.errand
  if(!a||a.start==null)return
  const t=time-a.start,m=o.p.root,arm=o.p.arms[0],lower=o.p.chains[0].lower
  if(a.spot)m.rotation.y=a.yaw
  if(a.kind==='bench'){
   const k=Math.min(1,t*3,(7-t)*3)
   a.sat=true;m.position.lerpVectors(a.dest,new V(a.spot.x,0,a.spot.z),k);m.position.y=-.38*k
   for(const i of [1,3]){o.p.chains[i].upper.rotation.x=1.52*k;o.p.chains[i].lower.rotation.x=-1.52*k}
  }
  if(!o.items){
   const phone=group(lower,0,-.32,0),drink=group(lower,0,-.32,0)
   block(phone,0,0,0,.093,.16,.023,0x162334)
   block(phone,0,0,.014,.075,.14,.005,0x7adfff)
   block(drink,0,0,0,.077,.155,.077,0x4fc4bf,.038)
   block(drink,0,.088,0,.057,.024,.057,0xffffff)
   o.items={phone,drink}
  }
  const phone=a.kind==='phone'||a.kind==='bench',sip=a.kind==='drink',toss=a.kind==='bin'
  o.items.phone.visible=phone;o.items.drink.visible=sip||toss&&t<1.25
  if(toss&&t>=1.25&&t<1.8){
   const cup=o.items.drink,b=a.spot,f=(t-1.25)/.55
   if(!a.release){a.release=cup.getWorldPosition(new V());s.add(cup)}
   cup.visible=true;cup.position.lerpVectors(a.release,new V(b.x,.82,b.z),f)
   cup.position.y+=1.2*f*(1-f)
  }
  if(a.kind==='locker'){
   const b=a.spot
   if(!b.door){
    const hinge=b.door=group(s,b.x,1.01,b.z)
    hinge.rotation.y=a.yaw
    const panel=group(hinge,-.20,0,.348)
    block(panel,.20,0,0,.405,.344,.04,0xe7a034)
    block(panel,.335,0,.023,.067,.04,.025,0x263f50)
   }
   b.door.visible=true
   b.door.children[0].rotation.y=-1.37*Math.max(0,Math.min(1,(t-.43)*3,(2.32-t)*3))
  }
  const k=Math.min(1,t*2,Math.max(0,(2.6-t)*2))
  arm.rotation.x=phone?.61:sip?.43+.53*k:toss?.6+.72*Math.sin(t*1.32):1.2+.19*Math.sin(t*7)
  lower.rotation.x=phone?1.62:sip?1.65*k:.48
  o.items.phone.rotation.x=-2.1;o.items.drink.rotation.x=a.release?t*11:-arm.rotation.x-lower.rotation.x+(sip?k:0)
 }
 return {step,pose,stop,plan,occupied:b=>spots.some(a=>a.ref===b&&used.has(a))}
}

export function lostCard({voices,walkers,player,dist,blocked,occluded,pickup,finish}){
 const card=group(s,0,.18,0)
 block(card,0,0,0,.24,.15,.012,0xf4ffe6)
 block(card,0,.046,.009,.23,.045,.012,0x15918a)
 block(card,-.065,-.025,.009,.063,.067,.012,0x305277)
 card.visible=false
 let next=35,q,lastSpot
 function clear(time=0,delay=16){
  if(q){q.o.pause=0;q.o.asking=false}
  card.visible=false;q=null;next=time+Math.max(35,delay);if(!time)lastSpot=null
 }
 function tick(time,free){
  if(q){
   const {o}=q
   if(!free||o.down||o.dead||o.stun||o.angry||o.emotion==='害怕'||time>q.until||dist(player,o.p.root.position)>18){
    clear(time,50);return
   }
   o.pause=.5;o.watch=null
   card.rotation.y=time*2;card.position.y=.18+.04*Math.sin(time*3)
   return
  }
  if(lastSpot&&dist(lastSpot,player)>23)lastSpot=null
  if(!free||time<next||lastSpot)return
  next=time+3
  const o=walkers.find(n=>{
   const p=n.p.root.position,d=dist(p,player)
   return d>2&&d<6&&!n.errand&&!n.pause&&!n.dead&&!n.down&&!n.stun&&!n.angry&&!n.offDuty&&n.p.root.visible&&n.emotion!=='害怕'&&!occluded(p,player)
  })
  if(!o)return
  lastSpot=player.clone();next=time+55
  if(Math.random()>=.14)return
  for(let i=0;i<12;i++){
   const a=i*2.4+o.id,p=o.p.root.position
   const x=p.x+Math.sin(a)*4,z=p.z+Math.cos(a)*4
   if(blocked(x,z,.4)||occluded(p,new V(x,0,z)))continue
   card.position.set(x,.18,z)
   q={o,until:time+12,phase:0};o.asking=true;o.pause=1;o.watch=null;o.waveUntil=time+1.35
   voices.chat(o,'同学！能帮我找一下校园卡吗？刚从这儿掉的。');return
  }
 }
 function offer(add,time){
  if(!q)return
  const {o,phase}=q
  if(phase===1)add(card.position,.34,.29,2.75,'捡起校园卡',()=>{
   pickup?.(card.position);q.phase=2;card.visible=false;voices.chat(o,'就是那张，蓝色边的！')
  })
  add(o.p.root.position,1.85,.34,4,['回应求助','询问线索','归还校园卡'][phase],()=>{
   if(!phase){q.phase=1;q.until=time+65;card.visible=true;voices.chat(o,'谢谢！就在附近几米，卡套是蓝色的。')}
   else if(phase===1)voices.chat(o,'应该就在我旁边的地上，转一圈看看？')
   else{clear(time,185);finish(o);voices.chat(o,'太好了！这二十块请你喝杯奶茶。')}
  },'E',o)
 }
 return {tick,clear,offer,get current(){return q},card}
}

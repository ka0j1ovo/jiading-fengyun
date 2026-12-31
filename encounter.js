import {T,V,c,data,$} from './campus.js'
import {network} from './routing.js'
import {waypoint} from './wayfinding.js'
import {castMember,scooter,animate,drinkProp} from './encounter-cast.js'
import {script,endings,after} from './encounter-script.js'
import {timeline} from './event-director.js'
import {cycle} from './actors.js'
import {canTake} from './inventory.js'

const pt=(x,z)=>new V(x,0,z),start=pt(-42,91),yard=pt(-42,94)
const initial=[[-41,97],[-40,92],[-26,94],[-46,94],[-46,87],[-38,86]]
const place=o=>o.p.root.position
const face=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
const phase=(q,k)=>{q.phase=k;q.line=q.t=0}
const release='RE-001　/　'
export function wrongBike(api){
 const {life,dist,blocked,occluded,player,hero,notify,crime,beep}=api
 const people=initial.map((_,i)=>castMember(i)),[zhou,chen,lin]=people
 const bikes=[scooter(0),scooter(1)],bike=bikes[0],other=bikes[1],car=bike.root.position
 const parked=[-50,-49,-48].map((x,i)=>cycle(x,93+i*.27,.3,i===1))
 const path=network(data.roads)(start,pt(-59,220)).map(n=>pt(n.x,n.z)).filter(v=>v.x<start.x-1)
 const cup=drinkProp(hero),caption=$('reLine'),marks=[$('reHelp'),$('reBike')]
 let w,phrase=null,drink=0,away=0
 const state=()=>life.re001
 const live=()=>!!state()?.phase
 function reset(){
  for(const o of people){o.p.root.visible=false;o.path=null;o.planAfter=0;o.p.root.rotation.set(0,0,0)}
  for(const v of bikes){v.root.visible=false;v.damage=0;v.body.rotation.z=0;v.speed=0;v.wreck=v.taken=false}
  phrase=null;away=drink=0;caption.hidden=true;marks.forEach(m=>m.hidden=true);cup(player,0,0,true)
 }
 function ready(world){
  w=world
  const d=dist(world.p,start)
  if(world.weather===1||world.time%960>=400||state()?.result||world.time<(life.reNext||0)||d>83||people.slice(0,3).some(o=>o.dead))return false
  // Out of draw distance, behind camera or behind a building.
  const ndc=start.clone().project(c)
  return d>56||Math.abs(ndc.x)>1.5||ndc.z>1||occluded(world.p,start)
 }
 function prepare(){
  life.re001={phase:'ready',t:0,line:0,index:0,route:[],speed:0,seen:0}
  people.forEach((o,i)=>{o.p.root.position.copy(pt(...initial[i]));o.p.root.visible=true;o.path=null;o.angry=o.stun=o.down=0})
  for(const [i,v] of bikes.entries()){
   v.root.visible=true;v.root.position.copy(i?place(lin):start);v.root.rotation.y=1.25;v.yaw=-1.25
  }
 }
 function save(){
  const q=state();if(!live())return
  q.poses=[...people.map(o=>o.p.root),...bikes.map(v=>v.root)].map(m=>[m.position.x,m.position.z,m.rotation.y])
 }
 function resume(){
  const q=state();if(!live())return
  const list=[...people.map(o=>o.p.root),...bikes.map(v=>v.root)]
  list.forEach((m,i)=>{const [x,z,y]=q.poses[i];m.position.set(x,0,z);m.rotation.y=y;m.visible=true})
  for(const v of bikes)v.yaw=-v.root.rotation.y
 }
 function sound(k){
  const tones={unlock:[1250,1560],alert:[645,915,1180],bell:[710,710],brake:[630,482,324,191],laugh:[455,365,514,402,540,376],sip:[335,375,490,360,610]}
  tones[k]?.forEach((f,i)=>setTimeout(()=>beep(f,k==='brake'?.05:.085),i*(k==='brake'?52:123)))
 }
 function say(i,text,k){
  const o=people[i]
  if(o.dead||!o.p.root.visible||dist(place(o),api.pos())>47)return
  phrase={i,text,left:Math.max(2,1+text.length*.115)}
  api.say(o,text)
  if(k)sound(k)
 }
 function go(o,d,speed,dt,act='idle'){
  if(o.down||o.dead)return
  const p=place(o),gap=dist(p,d),to=gap>.3?waypoint(o,p,d,w.time,blocked):d
  o.p.root.rotation.y=-face(p,to)
  if(gap>.3&&speed){
   const next=to.clone().sub(p).setY(0).clampLength(0,speed*dt).add(p)
   if(!blocked(next.x,next.z,.17))p.copy(next)
  }
  animate(o,act,w.time,gap>.3?Math.min(.98,speed*.32):0)
 }
 function ride(o,v){
  place(o).copy(v.root.position);o.p.root.rotation.y=v.root.rotation.y
  animate(o,'ride',w.time)
  v.wheels.forEach(m=>m.rotation.x-=w.dt*5)
  if(v.duck)v.duck.rotation.x=Math.sin(w.time*7)*.45
 }
 function stop(q,how){
  q.how=how;q.speed=0;phase(q,'wait')
  place(chen).copy(car).addScaledVector(pt(Math.cos(bike.yaw),Math.sin(bike.yaw)),1.05)
  if(blocked(place(chen).x,place(chen).z,.24))place(chen).copy(car).multiplyScalar(2).sub(car.clone().addScaledVector(pt(Math.cos(bike.yaw),Math.sin(bike.yaw)),1.05))
 }
 function settle(result){
  const q=state()
  if(!q||q.result)return
  q.result=result;phase(q,'out')
  const [title,news]=endings[result]
  if(result==='F'){interrupt();return}
  const score=(i,n)=>{const id=people[i].id;life.friends[id]=(life.friends[id]||0)+n}
  if(result==='A'||result==='B'){
   const n=result==='B'?2:1
   api.pay(50*n);score(0,2);if(n===2)score(1,3)
   life.milkDue=(life.milkDue||0)+n;life.mistake=1;if(n===2)life.detective=1
   notify(title+'　+¥'+(50*n)+'　珍珠奶茶 ×'+n)
  }else{
   if(result==='C'){score(1,-3);crime(1)}
   if(result==='D'){for(let i=0;i<3;i++)score(i,-3);crime(2)}
   notify(release+title)
  }
  life.reNews=news;life.news=news;api.persist()
 }
 function interrupt(){
  const q=state()
  if(!q)return
  for(const o of people)o.p.root.visible=false
  for(const v of bikes)if(!v.taken)v.root.visible=false
  if(q.phase==='ready'){delete life.re001;return}
  if(q.result&&q.result!=='F'){
   life.re001={result:q.result,phase:'memory',t:0,line:0,route:[],index:0,speed:0,seen:0}
   people.forEach((o,i)=>{if(!o.dead)place(o).copy(pt(...initial[i]))})
  }
  else{life.reNext=api.now()+Math.max(90,960-api.now()%960);life.reMissed=(life.reMissed||0)+1;delete life.re001}
  phrase=null;away=0
 }
 function steal(v){
  if(!live()||state().result||v.taken)return
  v.taken=true;api.addBike(v);settle('D')
 }
 function react(i){
  const q=state()
  if(q.result){
   say(i,['C','D'].includes(q.result)?'别过来！我还记得你。':after[i]);return
  }
  if(i===0){
   if(q.checked&&['wait','argue'].includes(q.phase)){
    q.proved=true;say(0,'你说什么？那是 0816？');return
   }
   q.asked=true
   say(0,'尾号 0618！有只小黄鸭，后挡泥板还划了一道！')
   notify('周子航的车　0618 · 黄鸭挂件 · 挡泥板划痕')
  }else if(i===1){
   if(q.phase==='chase'||q.phase==='intro'&&q.t>=5)stop(q,'call')
   else if(['wait','argue'].includes(q.phase)){
    q.checked=true;say(1,'你自己看，0816。哪来的鸭子？')
    notify('核对车牌　0816 · 无挂件 · 挡泥板完好')
   }else say(1,'我还得去吃饭呢。')
  }else say(2,'我帮室友充了个电。')
 }
 function aim(offer){
  const q=state();if(!live()||q.phase==='ready')return
  const riding=api.riding(),p=api.pos(),dir=c.getWorldDirection(new V())
  const picks=[]
  function add(pos,h,r,label,run,v){
   const x=pos.clone();x.y+=h
   if(dist(p,pos)>r||occluded(p,pos))return
   const a=x.sub(c.position),along=a.dot(dir),gap=a.addScaledVector(dir,-along).length()
   const aimed=along>.01&&gap<.64+along*.06
   if(!aimed&&dist(p,pos)>4)return
   const choice={label,run,v,score:aimed?gap/along-.15:10+dist(p,pos)+Math.min(.65,gap*.14)}
   picks.push(choice);offer?.(choice)
  }
  if(!q.result&&!riding)for(const v of bikes)if(v.root.visible){
   add(v.root.position,.76,3.8,v===bike&&['wait','argue'].includes(q.phase)?'检查车牌':'查看电动车',()=>{
    if(v===bike)react(1);else notify('0618 · 黄色小鸭 · 挡泥板划痕')
   },v)
  }
  people.slice(0,3).forEach((o,i)=>{
   if(!o.p.root.visible||o.dead||o.down)return
   const moving=i===1&&(q.phase==='chase'||q.phase==='intro'&&q.t>=5)
   if(riding&&!moving)return
   const label=moving?'喊停白头盔骑手':q.result?'交谈 · '+o.name:i===0?(q.checked?'指出车牌不符':'询问失主'):i===1&&['wait','argue'].includes(q.phase)?'核对车辆信息':'交谈 · '+o.name
   add(place(o),1.24,moving?11:4,label,()=>react(i),moving?bike:i===2&&!q.result?other:null)
  })
  return picks.sort((a,b)=>a.score-b.score)[0]
 }
 function hit(o){
  if(live()&&!state().result&&people.includes(o))settle('C')
 }
 function extraVehicles(){return bikes.filter(v=>v.root.visible&&!v.taken)}
 function step(dt,world){
  w={...world,dt}
  const q=state(),p=w.p,d=dist(p,start),k=q.phase
  q.t+=dt
  const t=q.t
  if(k==='memory'){
   people.forEach((o,i)=>{
    if(o.dead||o.down)return
    if(i>=3){o.p.root.visible=false;return}
    const dest=pt(...initial[i])
    if(!o.p.root.visible&&d<32&&dist(place(o),dest)>10&&!occluded(p,dest))return
    o.p.root.visible=d<86
    if(!o.p.root.visible)place(o).copy(dest)
    if(o.p.root.visible)go(o,dist(p,place(o))<5?p:dest,dist(p,place(o))<5?0:1.4,dt)
   })
   if(d<14&&t>15&&!q.gossip&&people[0].p.root.visible){q.gossip=true;say(0,['C','D'].includes(q.result)?'咱们还是离远点吧。':after[0])}
   return
  }
  if(k==='ready'){
   if(w.time%960>=400||d>110){interrupt();return}
   if(w.heat||w.race>=0||w.weather===1)return
   if(d<35&&!occluded(p,start)){phase(q,'intro');q.route=[[car.x,car.z]]}
   return
  }
  if(!q.result){
   if(people.some(o=>o.down||o.dead||o.stun>0)||bikes.some(v=>v.damage>0||v.wreck))return settle('C')
   if(w.car&&Math.abs(w.car.speed)>2){
    for(const o of people)if(dist(p,place(o))<(w.car.bike?1.25:2.35)&&Math.abs(p.y)<1){
     api.fall(o);w.car.speed*=.52;return settle('C')
    }
   }
   const far=Math.min(dist(p,car),dist(p,place(zhou)))
   away=far>46?away+dt:0
   if(away>6||far>88)return settle('F')
   if(far<26)q.seen+=dt
  }
  if(k==='out'){
   timeline(q,script[q.result]||[],say)
   people.forEach((o,i)=>{
    const chase=q.result==='D'&&i<3&&t<9
    const dest=chase?p:i<3?pt(...initial[i]):pt(...initial[i]).add(pt(i%2?12:-15,-5))
    go(o,dest,chase?5.4:t<5?0:1.6,dt,t<4&&i===0?'scratch':'idle')
   })
   if(t>12&&Math.min(dist(p,car),dist(p,other.root.position))>30&&people.every(o=>dist(place(o),p)>18))interrupt()
   else if(t>25&&bikes.every(v=>v.taken||dist(p,v.root.position)>26))interrupt()
   return
  }
  timeline(q,script[k]||[],(i,text,fx)=>say(i,k==='wait'&&q.how==='block'?'你会不会开车啊？！':text,fx))
  const crowd=k==='watch'||k==='intro'&&t<13?place(zhou):car
  people.slice(3).forEach((o,i)=>{
   const target=crowd.clone().add(pt(2+i*.8,-3+i*2))
   go(o,target,dist(place(o),target)>1.4?2.8:0,dt,i===1?'phone':k==='reveal'&&t>17?'wave':'idle')
  })
  if(k==='intro'||k==='chase'){
   if(k==='intro'&&t<5){go(chen,car,1.42,dt,t>3?'mount':'pocket');if(t>3)chen.p.root.rotation.y=-bike.yaw}
   else{
    const dest=path[q.index]
    if(!dest)return stop(q,'arrival')
    const dir=dest.clone().sub(car).normalize(),rel=p.clone().sub(car),ahead=rel.dot(dir)
    if(ahead>0&&ahead<(w.car?5:2.2)&&rel.addScaledVector(dir,-ahead).length()<(w.car?1.85:.76))return stop(q,'block')
    q.speed=Math.min(k==='intro'?1.75:dist(p,car)<12?7:5.4,q.speed+dt*3)
    const next=waypoint(chen,car,dest,w.time,blocked)
    const pos=next.clone().sub(car).clampLength(0,q.speed*dt).add(car)
    bike.yaw=face(car,pos);bike.root.rotation.y=-bike.yaw
    if(!blocked(pos.x,pos.z,.28)){car.copy(pos);q.stuck=0}else q.stuck=(q.stuck||0)+dt
    if(q.stuck>2.5)return stop(q,'block')
    if(dist(car,dest)<.42)q.index++
    if(dist(car,pt(...q.route.at(-1)))>1.2)q.route.push([car.x,car.z])
    ride(chen,bike)
    if(k==='chase'&&t<8)chen.p.root.children[0].rotation.y=.86*Math.sin(t*2)
   }
   if(k==='intro'){
    go(zhou,t<5?pt(...initial[0]):t<11?yard:car,t<11?1.7:1.2,dt,t<5?'idle':t<9?'pocket':t<11?'look':t<16?'point':'wave')
    if(t>21)phase(q,'chase')
   }else{
    if(dist(p,car)<16)q.follow=true
    go(zhou,car,t<2||q.follow?4.5:0,dt,t<2||q.follow?'idle':'pant')
    if(t>6&&!q.follow&&dist(p,yard)<30)phase(q,'watch')
   }
  }else if(k==='watch'){
   go(zhou,place(lin),0,dt,'pant')
   const dest=path[q.index]
   if(dest){car.add(dest.clone().sub(car).clampLength(0,5.4*dt));bike.root.rotation.y=-face(car,dest);if(dist(car,dest)<.4)q.index++;ride(chen,bike)}
   if(t>12)settle('E')
  }else{
   const z=place(zhou)
   go(zhou,car,dist(z,car)>2.3?5.8:0,dt,k==='wait'?'idle':k==='reveal'&&t>21?'sorry':k==='reveal'?'scratch':t<3?'pant':'point')
   go(chen,k==='reveal'?place(lin):z,0,dt,k==='argue'&&t>17?'phone':'shrug')
   if(k==='wait'&&(dist(z,car)<3||t>36)&&t>2.6)phase(q,'argue')
   if(k==='argue'&&q.proved&&t>=3)phase(q,'clue')
   if(k==='argue'&&t>=30||k==='clue'&&t>=7)phase(q,'reveal')
   if(k==='reveal'&&t>29)settle(q.proved?'B':'A')
  }
  const goal=(q.phase==='watch'?place(zhou):car).clone().add(pt(2.8,2.4))
  const lp=other.root.position
  if(!other.taken){
   const speed=k==='intro'?0:k==='chase'&&!q.follow?4:8
   if(k==='chase'&&!q.follow)goal.copy(place(zhou)).add(pt(3,3))
   else if(k==='chase'||k==='wait'||k==='argue'&&t<26&&!q.checked){
    const behind=q.route[Math.max(0,q.route.length-10)]
    if(behind)goal.copy(pt(...behind))
   }
   const target=waypoint(lin,lp,goal,w.time,blocked)
   if(dist(lp,goal)>.4&&speed){
    other.yaw=face(lp,target);other.root.rotation.y=-other.yaw
    const next=target.clone().sub(lp).clampLength(0,speed*dt).add(lp)
    if(!blocked(next.x,next.z,.2))lp.copy(next)
   }
   ride(lin,other)
  }
 }
 function contact(probe,v){
  const q=state()
  if(!q||q.result||q.phase==='ready'||Math.abs(v.speed)<2)return false
  const n=extraVehicles().find(a=>dist(a.root.position,probe)<(v.bike?.82:1.25))
  if(!n)return false
  const rider=n===bike?chen:lin
  if(dist(place(rider),n.root.position)<1.2)api.fall(rider)
  n.body.rotation.z=1.21;n.damage=55;settle('C');return true
 }
 function points(){
  const q=state()
  if(!live()||q.result||q.phase==='ready')return []
  return [['!',place(zhou)],['车',car]]
 }
 function display(dt,show,first,yaw){
  if(show)drink=Math.max(0,drink-dt)
  cup(player,yaw,drink,first||!show||!!api.riding())
  if(phrase&&show)phrase.left-=dt
  caption.hidden=!show||!phrase||phrase.left<=0
  if(phrase)caption.textContent=people[phrase.i].name+'：'+phrase.text
  const dots=points()
  marks.forEach((m,i)=>{
   const p=dots[i]?.[1],v=p?.clone().add(new V(0,i?2.12:2.46,0)).project(c)
   m.hidden=!show||!p||Math.abs(v.x)>.96||Math.abs(v.y)>.91||Math.abs(v.z)>1||occluded(api.pos(),p)
   if(!m.hidden&&(!phrase||phrase.left<=0||dist(place(people[phrase.i]),p)>3)){m.style.left=(v.x+1)*50+'%';m.style.top=(1-v.y)*50+'%'}else m.hidden=true
  })
 }
 function sip(){sound('sip')}
 return {background:()=>state()?.phase==='memory',contact,parked,people,bikes,live,ready,prepare,step,reset,resume,save,interrupt,steal,hit,aim,points,display,sip,extraVehicles,
  talking:()=>phrase?.left>0,collect(){
   if(life.milkDue&&canTake(life,'珍珠奶茶')){life.bag.push('珍珠奶茶');api.receive?.('珍珠奶茶');life.milkDue--;if(life.milkDue)notify('背包腾出位置后自动领取剩余奶茶')}
  }}
}

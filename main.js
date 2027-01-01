import {materialHit,collisionAudio,reloadClip} from './foley.js'
import {dispatch} from './dispatch.js'
import {broadcast} from './live.js'
import {mayhem} from './mayhem.js'
import {grassTufts} from './campus.js'
import {fight,stagger} from './fight.js'
import {roam} from './roam.js'
import {waypoint} from './wayfinding.js'
import {loadFoley,sample,stepSound} from './foley.js'
import {arsenal,equipment,delay,capacity,reloadTime} from './arsenal.js'
import {airWatch} from './airwatch.js'
import {sweep,patrolMap,wantedDisplay} from './pursuit.js'
import {screenMode} from './screen-mode.js'
import {streetscape} from './streetscape.js'
import {effects,fracture} from './effects.js'
import {seatNearby,sitPose,walkingView} from './walking-view.js'
import {crossing,vaultStep,startle,crowdResponse} from './on-foot.js'
import {movableWorld,props} from './movables.js'
import {benches,sites} from './district.js'
import {daylight} from './atmosphere.js'
import {pets,streetLife} from './pedestrians.js'
const lighting=daylight()
let hand=0
import {jobs,service,taskPanel,progressOf,damageAt} from './campus-life.js'
import {deform,compression} from './bodywork.js'
import {T,s,c,r,surface,ambient,sun,sky,V,clamp,pi,data,trees,walls,$,canvas,tex,path} from './campus.js'
import {car,person} from './actors.js'

import {drive,ease,clock,streets} from './motion.js'
import {district,dashboard,roadMarks,furniture} from './district.js'
import {ambience} from './sound.js'
import {paintRoads,contact as contactShadows} from './avenue.js'
paintRoads();const shadowPass=contactShadows()
const paved=streets(data.roads),physics=clock(),dash=dashboard(),track=roadMarks(),velocity=new V()
let transition=null,impact=0,sound,landing=0,stride=0,boom=0
const sin=Math.sin,cos=Math.cos,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),wrap=x=>Math.atan2(sin(x),cos(x))
const pt=(x,z)=>new V(x,0,z),forward=a=>pt(sin(a),-cos(a))
import {loadStudent,alignWeapon} from './student-animation.js'
import {gestures} from './handoff.js'
const hero=student(),player=hero.root.position
const handoff=gestures(()=>time,()=>room,()=>materialHit('bounce_small',.15))
const clipsReady=loadStudent(hero).catch(error=>{console.warn('GLB 加载失败，使用原骨骼',error);return []})
const fleet=[[131.5,32,0,0xffa818,'琥珀 GT'],[16,-108.65,pi/2,0x2bb2af,'青岚'],[-119,-134,0,0xef4833,'赤焰'],[130,169,0,0xe4e6dc,'白鹭'],[-62,-184.5,pi/2,0x8d6ae9,'紫电']].map(a=>car(...a))
fleet.push(cycle(127.5,40,0),cycle(131.8,44,0,true),shuttle(129.5,103,0))
const slots=fleet.map(o=>[o.root.position.clone(),o.yaw])
import {closures,airspace} from './world-paths.js'
const campus=data.boundary,blocks=data.buildings.map(o=>{
 let p=o.g[0],xs=p.map(v=>v[0]),zs=p.map(v=>v[1])
 let l=Math.min(...xs),u=Math.min(...zs),h=Math.max(...xs),b=Math.max(...zs)
 return {p,l,u,h,b,roof:parseFloat(o.t?.height)||3.6*(parseFloat(o.t?.['building:levels'])||5),name:o.name,center:pt((l+h)/2,(u+b)/2)}
})
function within(x,z,p,pad=0){
 let yes=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  let [a,b]=p[j],[u,v]=p[i],dx=u-a,dz=v-b
  if((v>z)!=(b>z)&&x<a+dx*(z-b)/dz)yes=!yes
  if(pad){let t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1)
   if((x-a-dx*t)**2+(z-b-dz*t)**2<pad*pad)return true}
 }
 return yes
}
import {obstacleGrid,cameraGrid} from './proximity.js'
import {roadside} from "./roadside.js"
const obstacles=obstacleGrid()
obstacles.add(trees,.16)
const roads=closures(),flight=airspace(blocks)
roads.blocked=blocked
const pedBlocked=(x,z,pad)=>roads.closed(x,z,pad)||blocked(x,z,pad)
let patrol
function blocked(x,z,pad,skip=null,allowExit=false){
 if(patrol?.collision(x,z,pad,skip))return true

 if(!allowExit&&!within(x,z,campus))return true
 for(let o of blocks)if(!o.gone&&x>=o.l-pad&&x<=o.h+pad&&z>=o.u-pad&&z<=o.b+pad&&within(x,z,o.p,pad))return true
 if(obstacles.test(x,z,pad,!!skip))return true

 for(let o of fleet)if(o!==skip){
 let dx=x-o.root.position.x,dz=z-o.root.position.z
 if(Math.abs(dx*cos(o.yaw)+dz*sin(o.yaw))<(o.bike?.39:.94)+pad&&Math.abs(dx*sin(o.yaw)-dz*cos(o.yaw))<(o.bike?1:2.08)+pad)return true
 }
 return false
}
district(paved,blocked);obstacles.add(furniture,.32)
const lockers=[],bakeShadows=streetscape(blocks,sites,blocked,obstacles,lockers),fx=effects()

const walkers=[],colors=[0xbf543f,0xeaa034,0x477fac,0x367556,0xd5d1b1,0x934e76]
for(let [j,road] of data.roads.slice(0,20).entries()){
 if(j===12)continue
 const list=road.g[0]
 for(let i=1;i<list.length;i++){
  const a=pt(...list[i-1]),b=pt(...list[i]),d=b.clone().sub(a),len=d.length()
  if(len<30)continue
  const yaw=Math.atan2(d.x,-d.z)
  for(let k=0;k<Math.ceil(len/80);k++){
   const p=person(colors[walkers.length%6],0x313854),offset=forward(yaw+pi/2).multiplyScalar((k%2?1:-1)*(parseFloat(road.t.width)*.37||1.6))
   walkers.push({p,a:a.clone().add(offset),d,len,yaw,t:(.21+k*.32+j*.183)%1,v:.95+(walkers.length%5)*.16})
  }
 }
}
const sprintHeld=()=>!!(keys.ShiftLeft||keys.ShiftRight)
let riding=null,keys={},active=false,begun=false,atlas=false,camYaw=0,pitch=.26,look=0,nearCam=false,step=0,vy=0,angle=0,time=0,toast=0,marker=null,drag=null,lookReady=false
const pos=()=>riding?riding.root.position:player
const near=()=>[...fleet,...traffic,...cops.filter(u=>u.v.root.visible).map(u=>u.v)].filter(v=>dist(v.root.position,player)<4.8&&v.root.position.y<2).sort((a,b)=>dist(a.root.position,player)-dist(b.root.position,player))[0]
function read(k,v){try{return localStorage.getItem('jiading.'+k)??v}catch{return v}}
function save(k,v){try{localStorage.setItem('jiading.'+k,v)}catch{}}
import {student,cycle,shuttle,block} from './actors.js'
import {doors,interior,climate} from './places.js'

import {pointerFilter} from './look.mjs'
const filter=pointerFilter(),weatherFX=climate(),inside=interior()
const skyNames=['晴','雨','雾'],outfits=[0x10625f,0x4051ac,0xe55e39,0x8e485c,0x30efd6]
let cash=120,heat=0,caught=0,weather=0,phone=false,room=-1,bonus=0,autosave=0,style=0,owned=[0],camDistance=4.6,guardRoute=null
let nextWeather=155
const police=car(0,0,0,0xe9e8db,'校园巡逻')
block(police.body,-.28,1.56,0,.54,.142,.29,0xe93f32)
block(police.body,.28,1.56,0,.54,.142,.29,0x167af3)
police.root.visible=false
const traffic=[car(0,0,0,0x6f8595,'访客'),shuttle(0,0,0),car(0,0,0,0xc67941,'访客')]
import {circuit,moveTraffic} from './traffic.js'
const roadPath=circuit([pt(129,-158),pt(33,-158),pt(31,60),pt(129,59)])
traffic.forEach((v,i)=>{v.travel=.16+i*.31})

const headlights=new T.SpotLight(0xfff2d5,0,47,.43,.67,1.35)
s.add(headlights,headlights.target)
function beams(){
 const on=riding&&!riding.air&&(surface.night.value>.28||weather>0)
 headlights.intensity=on?(riding.bike?38:92):0
 if(!on)return
 const axis=forward(riding.yaw),p=pos()
 headlights.position.copy(p).addScaledVector(axis,riding.bike?1:2.16)
 headlights.position.y+=1.04
 headlights.target.position.copy(p).addScaledVector(axis,15)
}
function yieldTo(o,p,axis,range){
 const q=o.p.root.position,x=q.x-p.x,z=q.z-p.z
 const front=x*axis.x+z*axis.z,side=-x*axis.z+z*axis.x
 if(o.down||front<.35||front>range||Math.abs(side)>1.68||Math.abs(p.y-q.y)>2)return
 for(let sign of [side<0?-1:1,side<0?1:-1]){
  const t=q.clone(),move=sign*2.45-side
  t.x-=axis.z*move;t.z+=axis.x*move
  if(!blocked(t.x,t.z,.24)){o.dodge=t;o.yieldUntil=time+1.8;break}
 }
}
function driveTraffic(dt){
 roads.update(patrol.gates,[...traffic,...fleet,...cops.map(u=>u.v)])
 moveTraffic(roadPath,contact.lifting?traffic.filter(o=>o.root!==contact.lifting):traffic,fleet.concat(cops.filter(u=>u.v.root.visible).map(u=>u.v),patrol.gates.filter(g=>g.root.visible&&!g.bars.some(b=>b.broken)).map(g=>({root:g.root,speed:0,yaw:0}))),folks,pos(),surface.drops>.18,dt,roads)
 for(let car of traffic)if(car.pace<3&&time>(car.yieldAt||0)){
  car.yieldAt=time+.68
  const axis=forward(car.yaw)
  for(let o of folks)yieldTo(o,car.root.position,axis,7)
 }
}
import {group} from './actors.js'
import {collapseBuilding,updateRuins,restoreWalls} from './ruins.js'
const life={hp:100,energy:100,evil:0,luck:1,drift:0,escapes:0,rumor:false,visited:[],paint:0,tune:0,bag:['饭团'],news:'新生报到 · 田径场旁发现神秘纸箱',friends:{},date:-1}
let hurtAt=-20,roll=0,film=0,reason='',lastCrime=-60,escape=0,combo=0,first=false,weapon=0,attackCD=0,punch=0,seenHit=-100,flashing=0,chatter=17,indoorTimer=0,stunt=0
const depot=pt(246,91),paints=[0xffa818,0xff474b,0x28c6ca,0xc0ff5e,0xb57aff],own=fleet[0]
own.body.traverse(m=>{if(m.material?.color.getHex()===paints[0]){m.material=m.material.clone();m.userData.paint=true}})
function repaint(){own.body.traverse(m=>{if(m.userData.paint)m.material.color.set(paints[life.paint])});own.top=26+life.tune*3}
function headline(t){life.news=t;notify(t)}
function crime(n){heat=clamp(Math.ceil(heat)+n,1,5);lastCrime=time;live.start(stars());escape=0;life.evil+=n*2;flashing=.6}
import {hitFlash} from './feedback.js'
function harm(n,cause,source){
 if(seat)seat.leaving=true
 if(film)return
 if(n>0)hitFlash($('hud'),pos(),camYaw,n,source)
 life.hp=Math.max(0,life.hp-absorb(life,'护盾',Math.ceil(n)));hurtAt=time;flashing=.5;beep(86,.18)
 if(!life.hp)cut(cause||'体力不支')
}
function cut(text){rideStories.end();scenes.stop();field.stop();rummage=null;handoff.clear();request.clear(time);director.interrupt();alarm=null;
 footReset()
 
 if(film)return
 if(transition){for(let h of transition.v.hinges||[])h.rotation.y=0;transition=null}
 dash(null);film=3.65;reason=text;keys={};first=false;room=-1;hero.root.visible=true
 if(riding){player.copy(riding.root.position).addScaledVector(forward(riding.yaw+pi/2),1.7);riding.speed=0;riding=null}
 player.y=0;hero.root.rotation.set(0,-camYaw,0)
 $('cinema').textContent=text;$('cinema').hidden=false;beep(125,.5)
}
function stars(){return clamp(Math.ceil(heat),0,5)}
const cops=[police,car(0,0,0,0xe5e9f4,'巡逻二队'),car(0,0,0,0x20344a,'巡逻三队')].map((v,i)=>{
 v.root.visible=false;let p=person(0x223970,0x142539);p.root.visible=false
 const lights=[-.32,.32].map((x,j)=>{let o=block(v.body,x,1.62,0,.54,.16,.31,0xffffff);o.material=new T.MeshBasicMaterial({color:j?0x267aff:0xff2428});return o})
 return {v,p,lights,rank:i,id:100+i,cop:true,out:false,down:0}
})
function occluded(p,q){
 const d=dist(p,q)
 for(let k=1;k<d;k+=1.6){
  const x=p.x+(q.x-p.x)*k/d,z=p.z+(q.z-p.z)*k/d
  if(blocks.some(b=>!b.gone&&x>b.l&&x<b.h&&z>b.u&&z<b.b&&within(x,z,b.p)))return true
 }
 return false
}
const heli=airWatch(flight),live=broadcast(life,flight)
patrol=dispatch(cops,blocked,dist,forward)
function playBlast(p,level=1){
 if(!ctx||!sound)return
 const here=pos(),d=p.distanceTo(here)
 if(d>160)return
 const pan=((p.x-here.x)*cos(camYaw)+(p.z-here.z)*sin(camYaw))/Math.max(1,d)
 guns.play(ctx,sound.fx,4,level/(1+d*.043),false,pan,d/343,d>45||occluded(here,p))
}
function vehicles(){return [...re.extraVehicles(),...fleet,...traffic,...cops.filter(u=>u.v.root.visible).map(u=>u.v)]}
const chaos=mayhem(fx,dist,(kind,v)=>{
 if(kind==='fire'){if(v===riding)notify('车辆起火！按 F 跳车');return}
 live.event('blasts','车辆爆炸 · 请远离火场')
 const p=v.root.position,d=dist(pos(),p)
 playBlast(p);if(d<55){sample('impactMetal_heavy_000',.7/(1+d*.08));impact=Math.max(impact,.73/(1+d*.18))}
 if(d<9&&!occluded(p,pos()))harm((1-d/9)*105,'爆炸中倒下',p)
 for(const o of [...folks,...cops])if(o.p.root.visible&&!o.down&&dist(o.p.root.position,p)<7&&!occluded(p,o.p.root.position))casualty(o)
 for(const k of catList)if(dist(p,k.root.position)<6&&!occluded(p,k.root.position))casualty(k)
})
function vehicleHit(v,damage){
 if(!v||v.wreck)return
 v.damage=Math.min(100,(v.damage||0)+damage)
 if(v.damage>=80&&chaos.fire.has(v)&&v.damage>=100)chaos.fire.get(v).left=Math.min(.65,chaos.fire.get(v).left)
}
let airborneSight=false,pulseAt=0,previousStars=0
function returnFire(u,origin,air,n,dt){
 u.cool=(u.cool??1.3)-dt
 if(u.cool>0||film)return
 u.cool=(air?1.15:2.19-.21*n-.16*(u.rank||0))+Math.random()*.54
 const a=origin.clone();a.y+=air?-1.4:1.22
 const end=pos().clone();end.y+=riding?.9:1.1
 const radius=(air?1.63:2.16-.16*n-.17*(u.rank||0))+(riding?.65:0)
 const miss=Math.sqrt(Math.random())*radius,theta=Math.random()*2*pi
 end.x+=miss*cos(theta);end.z+=miss*sin(theta)
 guns.tracer(a,end,0xff7050,135)
 guns.play(ctx,sound?.fx,0,air?.08:.13,true)
 if(miss<(riding?1.35:.85)){
  fx.burst(end,'impact')
  if(riding)vehicleHit(riding,3)
  if(time-hurtAt>.39&&(!riding||riding.bike||riding.damage>60))harm(riding&&!riding.bike?3:n+2,'追捕中中弹倒下',a)
 }else{end.y=.04;fx.burst(end,'impact')}
}
function patrolCopy(p,yaw){
 const v=car(p.x,p.z,yaw,0xe9e8db,'巡逻警车')
 v.taken=true;v.patrol=true
 v.beacons=[-1,1].map(d=>block(v.body,.32*d,1.62,0,.54,.16,.31,d<0?0xff2830:0x247aff))
 fleet.push(v);slots.push([p.clone(),yaw]);return v
}
function seize(u){
 const v=patrolCopy(u.v.root.position,-u.v.root.rotation.y)
 v.damage=u.v.damage||0
 u.v.root.visible=u.p.root.visible=u.out=false;u.wait=6
 crime(2);headline('夺取巡逻警车 · 增加两星')
 return v
}
function wanted(dt){
 const n=stars()
 aerial.step(dt,n)
 live.update(dt,n,pos(),riding,velocity.length(),escape>0)
 patrol.aerial(live.watching?live.camera:null)
 patrol.update(n,pos(),riding?riding.yaw:camYaw,time,dt)
 if(n!==previousStars){
  if(n||previousStars)beep(n>previousStars?780:n?470:330,.17)
  previousStars=n
 }
 airborneSight=!aerial.down&&heli.update(dt,n===5,pos(),walls)
 if(n===5&&!aerial.down){
  if(!heli.announced)headline('空中增援抵达');heli.announced=true
  if(airborneSight)returnFire(heli,heli.root.position,true,n,dt)

 }else{heli.cool=1.2;heli.announced=false}
 let closest=999
 for(let [i,u] of cops.entries()){
  const car=u.v.root,man=u.p.root
  if(!heat||i*2>=stars()){patrol.retire(u,dt,pos());continue}
  if(u.wait>0){u.wait-=dt;continue}
  if(u.v.wreck&&car.visible&&patrol.unseen(car.position)&&dist(car.position,pos())>46&&(!u.out||patrol.unseen(man.position))){car.visible=man.visible=u.out=false;u.v.damage=0;u.wait=3;continue}
  if(!car.visible){
   let p=patrol.spawn(pos(),i,traffic)
   if(!p){u.wait=.5;continue}
   car.rotation.y=-Math.atan2(pos().x-p.x,p.z-pos().z)
   u.v.yaw=-car.rotation.y
   car.position.copy(p);car.visible=true;u.last=pos().clone();u.cool=1.25;u.point=null;u.sweepAge=u.round=0;u.armor=i;u.down=0;u.v.damage=0;u.v.body.rotation.z=0
  }
  u.lights.forEach((b,j)=>b.visible=(Math.floor(time*8)%2)===j)
  if(!u.out&&(u.v.damage>=60||dist(car.position,pos())<(riding&&Math.abs(riding.speed)>5?2:n>=3&&(!riding||i===1)?19:7))){
   man.position.copy(car.position).addScaledVector(forward(-car.rotation.y+pi/2),1.6);u.out=man.visible=true
  }
  if(u.out&&dist(man.position,pos())>28&&!u.down&&u.v.damage<60){
   if(dist(man.position,car.position)<1.9)u.out=man.visible=false
   else{const back=car.position.clone().sub(man.position);man.position.addScaledVector(back.normalize(),dt*5);man.rotation.y=-Math.atan2(back.x,-back.z);u.p.pose(time*11,.9);u.searching=true;continue}
  }
  let actor=u.out?man:car,p=actor.position,d=dist(p,pos()),a=Math.atan2(pos().x-p.x,p.z-pos().z)
  if(!u.last)u.last=pos().clone()
  const hidden=d>46||occluded(p,pos())
  u.searching=hidden
  if(u.down){if(u.gun)u.gun.visible=false;u.down=Math.max(0,u.down-dt);const fallBlend=Math.min(1,u.down*4);man.rotation.z=1.49*fallBlend;man.position.y=.29*fallBlend;u.p.tumble(0,fallBlend,dt);continue}
  if(u.stun>0&&u.out){stagger(u,u.recoilDir,dt,blocked);continue}
  man.rotation.x=0
  if(hidden){
   const target=sweep(u,p,i,dt,q=>within(q.x,q.z,campus)&&!blocked(q.x,q.z,u.out?.3:1,u.v))
   a=Math.atan2(target.x-p.x,p.z-target.z);d=dist(p,target)
  }
  else{
   u.point=null;u.sweepAge=0;u.last.copy(pos());closest=Math.min(closest,d)
   if(riding&&!u.out&&d>10){
    const flank=i===1?3.8:i===2?-2.6:0
    let lead=forward(riding.yaw).multiplyScalar(riding.speed*Math.min([.35,1.1,1.75][i],d*.055))
    lead.addScaledVector(forward(riding.yaw+pi/2),flank)
    a=Math.atan2(pos().x+lead.x-p.x,p.z-pos().z-lead.z)
   }
  }
  if(!u.out&&d>6)a=roads.patrol(u,p,a,time,blocked)
  if(riding&&!u.out&&!hidden&&d<4.65&&d>3.8&&n>=3&&Math.abs(riding.speed)>10&&time>(life.pitUntil||0)&&time>(u.ramAt||0)){
   const back=p.clone().sub(pos())
   if(back.dot(forward(riding.yaw))<-2.2&&Math.abs(back.dot(forward(riding.yaw+pi/2)))>.45){
    riding.yaw+=back.dot(forward(riding.yaw+pi/2))>0?.095:-.095
    riding.speed*=.94;vehicleHit(riding,1);impact=.095;life.pitUntil=u.ramAt=time+12;notify('警车撞尾 · 稳住方向')
   }
  }
  man.rotation.z=0
  if(u.out){
   u.p.pose(time*11,.9)
   const aiming=n>=3&&!hidden&&d<23&&d>1.65
   if(aiming&&!u.gun&&guns.models[0]){
    u.gun=guns.models[0].clone();u.p.arms[1].add(u.gun)
    u.gun.position.set(0,-.63,0);u.gun.rotation.set(-pi/2,0,0)
   }
   if(u.gun)u.gun.visible=aiming
   if(aiming){u.p.arms[1].rotation.x=1.51;returnFire(u,p,false,n,dt)}
  }
  for(let da of [0,.58,-.58,1.15,-1.15,1.65,-1.65]){
   let q=p.clone().addScaledVector(forward(a+da),dt*(u.out?4.2+stars()*.43+i*.5:11+stars()*2+i*2))
   if(!within(q.x,q.z,campus)||blocks.some(o=>!o.gone&&q.x>o.l-1&&q.x<o.h+1&&q.z>o.u-1&&q.z<o.b+1&&within(q.x,q.z,o.p,u.out?.27:1)))continue
   if(!u.out){
    const heading=forward(a+da)
    if(dist(q,pos())<(riding?4.02:2.28)||traffic.some(v=>dist(v.root.position,q)<4))continue
    if([-1.16,0,1.16].some(l=>blocked(q.x+heading.x*l,q.z+heading.z*l,.94,u.v)))continue
   }
   if(d>1.05)p.copy(q)
   actor.rotation.y+=wrap(-a-da-actor.rotation.y)*(1-Math.exp(-dt*9))
   if(!u.out)u.v.yaw=-car.rotation.y
   break
  }
 }
 if(!heat){caught=escape=pulseAt=0;return}
 if(closest<8&&time>=pulseAt){
  sound?.hit(96,.14,.27)
  pulseAt=time+.32+.055*closest
 }
 caught=closest<(riding?2.5:1.62)?caught+dt:Math.max(0,caught-2*dt)
 if(caught>2.9){cut('已被逮捕');return}
 escape=!airborneSight&&time-lastCrime>4&&closest>29+2*n?escape+dt:0
 if(escape>=4+(n-1)*.65){heat=Math.max(0,heat-1);escape=0;if(!heat){life.escapes++;cash+=live.finish('成功脱离');headline('摆脱追捕 · 警报解除')}else notify('已甩开一队巡逻车')}
}
function special(air){
 let root=group(s),body=group(root),wheels=[]
 block(body,0,.57,0,1,.45,1.57,air?0x258f96:0xe84e33,.15)
 block(body,0,1,.4,.77,.66,.18,0x202939)
 if(air){
  for(let x of [-1,1])for(let z of [-1,1]){
   block(body,x*.65,.63,z*.6,1.3,.09,.16,0x374955)
   let rotor=group(body,x*1.29,.82,z*.66);wheels.push(rotor);block(rotor,0,0,0,1.22,.04,.13,0xffcd39)
  }
 }else for(let x of [-.43,.43])for(let z of [-.54,.54])block(body,x,.21,z,.21,.42,.42,0x15252b,.1)
 return {name:air?'四旋翼飞行椅':'极速购物车',root,body,wheels,yaw:0,speed:0,bike:true,odd:true,air,top:air?19:16}
}
for(let [i,o] of [special(false),special(true)].entries()){
 let p=(i?[[168,113],[130,-212],[33,-190]]:[[130,84],[130,139],[181,113]])[Math.floor(Math.random()*3)]
 o.root.position.set(p[0],0,p[1]);fleet.push(o);slots.push([o.root.position.clone(),0])
}
const ramps=[pt(129.7,-103),pt(32,-38),pt(130,2),pt(32,-114)]
for(const p of ramps){
 const slope=group(s,p.x,.295,p.z);slope.rotation.x=p.x>100?.13:-.13
 block(slope,0,0,0,2.45,.15,4.2,0x425365)
 for(const side of [-1,1]){
  block(slope,side*1.17,.081,0,.095,.016,4.2,0xffbe31)
  for(let j=-1;j<=1;j++)block(slope,side*.44,.092,j*.93,1.09,.02,.14,0xffb734).rotation.y=side*(p.x>100?-.55:.55)
 }
}
const npcs=walkers
walkers.forEach((o,i)=>Object.assign(o,{id:i,name:['小陆','阿宁','小程','林同学','阿哲','小余','许同学','阿禾','季同学','小满','小邵','陈同学','小杨','小唐','安安','周同学','小乔','阿扬','小齐','苏同学','阿遥','小溪','阿梓','晓晓','阿青','李同学','小卢','吴同学'][i%28],down:0,emotion:'平静',until:0}))
const resident={p:person(0xbf552e,0x263755),id:98,name:'小嘉',down:0,emotion:'好奇',until:0}
resident.p.root.position.set(118,0,52)
resident.role=0
const staff=[resident]
for(const [role,name,x,z,color] of [[1,'阿岑',134,100,0xe6a134],[2,'林墨',-138,-96,0x4c7180],[3,'小景',37,-153,0x9669b8],[4,'阿橘',125,40,0x398466],[5,'小驰',130,-87,0x3656ad]]){
 const o={role,name,id:300+role,p:person(color,0x27354c),down:0,emotion:'平静',until:0}
 outer:for(let r=0;r<10;r+=.7)for(let i=0;i<12;i++){
  const X=x+r*cos(i*pi/6),Z=z+r*sin(i*pi/6)
  if(!blocked(X,Z,.48)){o.p.root.position.set(X,0,Z);break outer}
 }
 staff.push(o)
}

const folks=[...staff,...walkers]
for(const o of staff){
 o.home=o.p.root.position.clone()
 o.round=[o.home]
 for(let i=0;i<4;i++){
  const angle=i*pi/2+o.role*.5
  for(let r=12;r>=4;r-=2){
   if(Array.from({length:r},(_,k)=>k+1).every(k=>!blocked(o.home.x+k*cos(angle),o.home.z+k*sin(angle),.4))){
    o.round.push(pt(o.home.x+r*cos(angle),o.home.z+r*sin(angle)),o.home);break
   }
  }
 }
 o.roundIndex=1%o.round.length
 o.p.gear(o.role)
}

const catList=[[126,36],[141,-199],[34,63],[-140,-104]].map(([x,z])=>{
 const root=group(s,x,0,z)
 block(root,0,.265,0,.27,.26,.56,0xe29a45,.11);block(root,0,.44,-.267,.29,.29,.25,0xffb75e,.098)
 for(let i of [-1,1]){block(root,i*.105,.59,-.26,.065,.113,.074,0xe58442);block(root,i*.071,.46,-.396,.038,.034,.018,0x292731);for(let j of [-1,1])block(root,i*.095,.13,j*.158,.074,.253,.085,0xf7ecdf)}
 const tail=block(root,0,.425,.346,.064,.45,.067,0xc27b35);return {root,tail,x,z,follow:0}
})
import {wildlife,borders} from './greenery.js'
const flock=wildlife(blocked)
borders()
let seat=null
const lens=walkingView()
function availableSeat(){
 if(seat||riding||room>=0||heat||vault||roll||transition||player.y>0)return null
 return seatNearby(player,benches.filter(b=>!daily.occupied(b)),blocked,occluded)
}
function rest(){
 if(seat){seat.leaving=true;return}
 if(heat)return notify('先摆脱追捕再休息')
 seat=availableSeat()
 if(!seat)return notify('靠近长椅按 F 休息')
 quiet=false;stride=0;velocity.setScalar(0)
 punch=weapon=0;keys={};lens.release()
}
let quiet=false,vault=null,winded=false
let jumpQueue=0,airBlend=0,followHeight=null
const outing=roam(life,doors,lockers,blocked,notify)
function footReset(){combat.reset();outing.stop();jumpQueue=airBlend=0;followHeight=null;seat=null;lens.reset();vault=null;winded=false}
function benchAhead(){
 if(riding||room>=0||player.y||roll||transition||vault)return null
 return crossing(player,camYaw,benches,blocked,traffic)
}
function jumpOrVault(){
 if(riding||roll||vault||seat)return
 if(player.y){if(vy<0)jumpQueue=.145;return}
 const next=benchAhead()
 if(next){
  if(life.energy<12)return notify('体力不足 · 休息后再翻越')
  vault=next;life.energy-=12;velocity.setScalar(0);vy=0;angle=next.yaw
 }else vy=7.1

}
function birdView(){
 if(room>=0||riding)return null
 const site=flock.nearby(player,13)
 if(!site)return null
 const d=dist(player,site.p),screen=site.p.clone().project(c)
 return {site,ready:!site.flight&&d<8&&screen.z<1&&screen.z>0&&Math.abs(screen.x)<.83&&Math.abs(screen.y)<.94,night:surface.night.value>.82}
}
const catStep=pets(catList,blocked)
const containers=props.filter(a=>a.kind==='bin'||a.kind==='locker')
let rummage=null
const dayNumber=()=>Math.floor((time+320)/960)
function beginSearch(body){
 if(rummage||body.moving)return
 const id=body.kind+':'+body.x0.toFixed(2)+','+body.z0.toFixed(2)
 if(life.searched?.[id]===dayNumber())return notify('今天已搜过，明天再来')
 const bin=body.kind==='bin'
 const pool=['饭团','猫粮','矿泉水','面包','牛奶']
 const name=bin?rubbish():pool[Math.floor(Math.random()*pool.length)]
 const mask=life.field?.cards||0
 const missing=Array.from({length:13},(_,i)=>i).filter(i=>!(mask&1<<i))
 const card=!bin&&missing.length&&(!mask||Math.random()<.35)?missing[Math.floor(Math.random()*missing.length)]:null
 if(card===null&&!canTake(life,name))return notify('背包已满 · 去 2 号宿舍储物柜存放')
 velocity.setScalar(0);rummage={body,id,name,card,start:time,from:player.clone()}
 angle=Math.atan2(body.x-player.x,player.z-body.z);hero.root.rotation.y=-angle
 handoff.play('search',body.kind)
}
function searchStep(){
 if(!rummage)return
 const {body,id,name,start,from}=rummage
 if(body.moving||room>=0||film||riding||vault||seat||firing||player.distanceTo(from)>.55||contact.locked()||Math.hypot(body.x-player.x,body.z-player.z)>2.65){
  rummage=null;handoff.clear();return
 }
 if(time-start<2)return
 const card=rummage.card
 rummage=null
 if(card!=null){(life.searched??={})[id]=dayNumber();field.collect(card);return}
 if(take(name,new V(body.x,body.kind==='bin'?.85:1.18,body.z))){
  (life.searched??={})[id]=dayNumber()
  if(treasure[name]?.[0]>=120){notify('稀有发现 · '+name+'　¥'+treasure[name][0]);beep(912,.34);life.rareFind=1}
 }
}
block(s,depot.x,.9,depot.z+3,4,1.8,1.7,0x20815c)
block(s,depot.x,1.81,depot.z+3,3.95,.04,1.65,0x102b2b)
for(const d of [-1,1]){
 block(s,depot.x,1.96,depot.z+3+d*.79,4.12,.34,.16,0xffb634)
 block(s,depot.x+d*1.96,1.96,depot.z+3,.16,.34,1.48,0xffb634)
}
for(const k of [-1.5,-.5,.5,1.5])obstacles.add([[depot.x+k,depot.z+3]],.8)
block(s,depot.x,.025,depot.z+1.5,8,.05,7,0x999b95)
for(const x of [-2.45,2.45])block(s,depot.x+x,1.55,depot.z+3.7,.12,3.1,.12,0x374954)
block(s,depot.x,3.13,depot.z+2.8,5.6,.15,2.8,0x167964)
{
 const g=canvas(512);g.canvas.height=88;g.fillStyle='#11614e';g.fillRect(0,0,512,88)
 g.font='bold 51px sans-serif';g.textAlign='center';g.fillStyle='#fff5ca';g.fillText('东门 · 废品回收站',256,62)
 for(const d of [-1,1]){
  const board=new T.Mesh(new T.PlaneGeometry(5.6,.78),new T.MeshBasicMaterial({map:tex(g)}))
  board.position.set(depot.x,3.32,depot.z+2.8+d*1.414);board.rotation.y=d<0?pi:0;s.add(board)
 }
}
const closeTo=(list,r)=>list.filter(a=>a.root.visible&&dist(a.root.position,player)<r).sort((a,b)=>dist(a.root.position,player)-dist(b.root.position,player))[0]
function talker(){return folks.filter(o=>o.p.root.visible&&!o.down&&dist(o.p.root.position,player)<3.9).sort((a,b)=>dist(a.p.root.position,player)-dist(b.p.root.position,player))[0]}
function take(name,point){if(!canTake(life,name)){notify('背包已满 · 可到 2 号宿舍右侧储物柜存放');return false}life.bag.push(name);handoff.play(point&&point.y<.6?'pick':'receive',name,{point});notify('获得 '+name);return true}
// The prompt and the action use the same camera ray and candidate ranking.
import {fieldWorld} from './field.js'
const field=fieldWorld({life,player,props,cat:catList[0].root,time:()=>time,blocked,notify,beep,earn:n=>cash+=n,
 cats:catList,
 listen:p=>{
  for(const o of walkers){
   const q=o.p.root.position
   if(dist(q,p)>18||o.asking||o.dead||o.down||o.scripted||o.angry||o.errand)continue
   o.pause=4;o.watch=null;o.p.root.rotation.y=Math.atan2(q.x-p.x,q.z-p.z)
  }
 },
 chirp:(i,k,v)=>{if(ctx)syllable(ctx,i,String.fromCharCode(21550+k),v*.32*Number($('vol').value)*Number($('ambientVol').value))},
 space:()=>layout(life).some(v=>!v),
 danger:()=>heat||film||contact.locked()||riding||room>=0,
 take:n=>{
  if(!canTake(life,n)){notify('背包已满 · 请先腾出空间');return false}
  life.bag.push(n);return true
 },
 show:n=>handoff.play('show',n),
 prepare:fish=>{
  keys={};weapon=reload=reloading=punch=0;firing=false;velocity.setScalar(0);first=false;lens.release();handoff.clear()
  if(fish){angle=camYaw=pi;hero.root.rotation.y=-pi;pitch=.19}
 }
})
obstacles.add([-.68,0,.68].map(dx=>[field.station.p.x+dx,field.station.p.z]),.4)
import {littleScenes} from './street-scenes.js'
import {rides} from './rides.js'
const rideStories=rides({hero,player,life,dist,beep,bicycle:fleet[5],vehicle:()=>riding,
 free:()=>room<0&&!film&&!transition&&!heat&&!challenge.active&&!field.special&&!contact.live()&&!re.talking()&&!street.focus&&!scenes.active&&!request.current,
 ok:()=>room<0&&!film&&!heat&&!transition&&!contact.live(),
 face:p=>{angle=Math.atan2(p.x-player.x,player.z-p.z);hero.root.rotation.y=-angle},
 voice:(i,ch)=>{if(ctx)syllable(ctx,i%6,ch,.72*Number($('vol').value)*Number($('actionVol').value))},
 mount:v=>{riding=v;hero.root.visible=true;velocity.setScalar(0);stride=vy=0;hero.root.rotation.set(0,0,0);if(v){player.copy(v.root.position);camYaw=v.yaw;look=0}},
 reward:id=>{if(id===5){cash+=80;life.batteryDay=Math.floor((time+320)/960)+1;notify('两分二十秒 · 车费 ¥80 · 明日旧电池三倍价')}else notify('麻烦你往旁边坐坐 · 钥匙已找回');autosave=61}})
const scenes=littleScenes({hero,player,life,dist,beep,blocked,benches,folks,cars:fleet,depot,
 clock:()=>time,seat:()=>seat,vehicle:()=>riding,save:()=>{autosave=61},
 free:()=>!rideStories.active&&!request.current&&room<0&&!film&&!transition&&!heat&&!field.special&&!contact.live()&&!re.talking()&&!street.focus&&!vault&&!rummage,
 wall:(p,d,len)=>wallDistance(new T.Ray(p,d),len),
 pier:()=>[-32,0,42].some(x=>dist(player,pt(x,242.77+(x+60.7)*75.95/155.46))<6),
 face:p=>{angle=Math.atan2(p.x-player.x,player.z-p.z);hero.root.rotation.y=-angle},
 show:n=>handoff.play('show',n),give:npc=>handoff.play('give','耳机',{npc}),
 voice:(i,ch)=>{if(ctx)syllable(ctx,i,ch,.72*Number($('vol').value)*Number($('actionVol').value))},
 rain:()=>surface.drops>.18})
function focusTargets(){
 if(field.special)return {}
 if(rummage)return {E:{label:'翻找中 · '+Math.max(0,2-time+rummage.start).toFixed(1)+' 秒',run:()=>{}}}
 const targets={}
 if(room>=0)return indoorTargets()
 if(seat||transition||vault)return targets
 const ray=new T.Ray(c.position,c.getWorldDirection(new V())),wall=wallDistance(ray,14)
 // Aim breaks ties within a key. A reachable action never requires a ray hit.
 function choose(key,label,run,score,person){
  if(!targets[key]||score<targets[key].score)targets[key]={key,label,run,score,person}
 }
 const nearby=contact.action()
 if(nearby)choose('E',...nearby,-1)
 re.aim(t=>{
  choose('E',t.label,t.run,t.score)
  if(!riding&&t.v&&!life.re001?.result&&dist(player,t.v.root.position)<4.8)
   choose('F','骑走',()=>board(t.v),t.score)
 })
 if(riding)return targets
 function offer(p,h,r,range,label,run,key='E',person){
  const distance=dist(player,p)
  if(distance>range||occluded(player,p))return
  const a=p.clone(),b=p.clone(),hit=new V()
  a.y+=Math.min(h*.5,r);b.y+=Math.max(h*.5,h-r)
  const miss=Math.sqrt(Math.max(0,ray.distanceSqToSegment(a,b,hit))),depth=hit.distanceTo(c.position)
  const aimed=depth>.01&&depth<=wall+r&&miss<=r+depth*.055
  const rank=aimed?Math.max(0,miss-r)/depth+miss/depth*.26+depth*.002:10+distance+Math.min(.65,miss*.14)
  choose(key,label,run,rank,person)
 }
 const bench=availableSeat()
 if(bench)offer(bench.center,.95,.49,3.1,'坐下恢复体力',rest,'F')
 field.offer(offer)
 for(const {p,key,label} of arcSites)offer(p,2,.68,3,'玩'+label,()=>gallery.play(key),'E')
 request.offer(offer,time)
 for(const o of folks)if(!o.asking&&o.p.root!==contact.lifting&&!o.scripted&&!o.down&&!o.dead&&o.p.root.visible)offer(o.p.root.position,1.85,.34,3.9,street.prompt(o)+' · '+o.name,()=>street.talk(o),'E',o)
 for(const o of catList)if(!o.dead&&o.root.visible)offer(o.root.position,.55,.32,2.4,'喂食 · '+o.name,()=>interact(o,'cat'))
 for(const v of [...fleet,...traffic,...cops.map(u=>u.v)])if(v.root!==contact.lifting&&v.root.visible&&!v.wreck&&!v.burning&&v.root.position.y<2)offer(v.root.position,1.6,v.bike?.6:1.15,4.8,'上车 · '+v.name,()=>board(v),'F')
 for(const b of containers){
  if(b.moving||Math.hypot(b.x-player.x,b.z-player.z)>2.45)continue
  const bin=b.kind==='bin'
  offer(pt(b.x,b.z),bin?.95:2,bin?.35:.8,2.45,bin?'翻找垃圾桶 · 2 秒':'打开补给柜 · 2 秒',()=>beginSearch(b))
 }
 offer(depot,2,1.6,6,'卖掉废品',()=>interact(null,'sell'))

 const bonus=targets.E?.person?.asking?null:street.extra(targets.E?.person)
 if(scenes.touch)targets.E=scenes.touch
 if(scenes.active?.id===21&&!scenes.touch)delete targets.E
 if(bonus&&!targets.F)choose('F',...bonus,1)
 return targets
}
function interact(target,type){
 if(type==='sell'){
  const sold=life.bag.find(n=>recycle[n]);let value=0;life.bag=life.bag.filter(n=>{let cost=recycle[n]||0;if(n==='旧电池'&&life.batteryDay===Math.floor((time+320)/960))cost*=3;value+=cost;return !cost})
  if(life.field?.cards===8191)value=Math.round(value*1.2)
  if(value)handoff.play('sell',sold,{point:new V(depot.x,1.9,depot.z+3)})
  life.recycle=(life.recycle||0)+value;cash+=value;notify('东门回收 · 收入 '+value);return
 }
 let cat=type==='cat'&&target
 if(cat){let i=life.bag.indexOf('猫粮');if(i<0)i=life.bag.indexOf('饭团');if(i>=0){handoff.play('feed',life.bag[i],{cat});life.bag.splice(i,1);life.fed=(life.fed||0)+1;scenes.fed();cat.follow=90;cat.scared=0;sound?.call(0,.053,true);notify(cat.name+' · 开始跟随你')}else notify('找志愿者领猫粮，或喂饭团');return}
}
function remember(o,event){
 const history=life.memories??={}
 const record=history[o.id]??={talks:0,gifts:0,hits:0}
 record[event]=(record[event]||0)+1
 record.last=event
 return record
}
function unlock(){return progressOf(life).level}
let lastStage=-2
function trackTask(){
 const q=progressOf(life)
 if(lastStage!==-2&&lastStage!==q.index)notify(q.tasks[lastStage]?.reward?'已解锁 '+q.tasks[lastStage].reward:q.summary)
 lastStage=q.index
}
function visitNext(){
 if(challenge.active)return '请先结束单圈挑战。'
 let d=doors.filter(d=>!life.visited.includes(d.id)).sort((a,b)=>dist(a.p,pos())-dist(b.p,pos()))[0]
 if(!d)return '五个地点你都去过了。'+progressOf(life).summary
 marker=d.p.clone()
 return '已导航至'+d.name+'，到入口按 E。'
}
const casualties=[],boundaryHUD=document.createElement('div')
boundaryHUD.style.cssText='position:absolute;top:30%;width:100%;text-align:center;font:800 26px system-ui;color:#ffb966;text-shadow:0 2px 4px #200;pointer-events:none'
$('hud').append(boundaryHUD)
let outside=0
function checkBoundary(dt){
 const p=pos()
 if(room>=0||film||within(p.x,p.z,campus)){outside=0;boundaryHUD.hidden=true;return}
 outside+=dt;boundaryHUD.hidden=false
 boundaryHUD.textContent='已越界 · 请在 '+Math.max(0,5-outside).toFixed(1)+' 秒内返回校园'
 if(outside>=5-1e-7){boundaryHUD.hidden=true;outside=0;life.hp=0;cut('未及时返回校园')}
}
function cleanBodies(dt){
 for(const o of [...folks,...catList])if(o.dead){
  o.remains=Math.max(0,(o.remains??0)-dt)
  if(!o.remains)(o.p?.root||o.root).visible=false
 }
 for(let i=casualties.length-1;i>=0;i--){
  const m=casualties[i]
  if((m.userData.remains-=dt)<=0){m.removeFromParent();casualties.splice(i,1)}
 }
}
function casualty(o){
 if(o.dead)return
 o.remains=24
 if(o.root&&!o.p){
  o.dead=true;o.follow=0;o.root.rotation.z=1.56;o.root.position.y=.13
  return
 }
 if(!o.cop){if(alarm?.witness===o){if(alarm.shot)alarm.witness=null;else alarm=null};fall(o,1);o.dead=true;return}
 const body=o.p.root
 body.rotation.z=1.54;body.position.y=.27;o.p.tumble(.5,1,.03)
 body.userData.remains=24;casualties.push(body)
 if(o.v.root.visible&&!o.v.wreck){
  const abandoned=patrolCopy(o.v.root.position,-o.v.root.rotation.y)
  abandoned.damage=o.v.damage||0
 }
 o.p=person(0x223970,0x142539);o.p.root.visible=false
 o.gun=null;o.down=o.stun=0;o.wait=6;o.out=o.v.root.visible=false
}
function revive(){
 for(const o of folks)if(o.dead){o.dead=false;o.down=o.angry=o.stun=0;o.p.root.rotation.set(0,0,0);o.p.root.position.y=0;o.p.root.visible=!o.scripted}
 for(const k of catList)if(k.dead){k.dead=false;k.root.visible=true;k.root.rotation.z=0;k.root.position.set(k.x,0,k.z)}
 for(const m of casualties)s.remove(m)
 casualties.length=0
}
function fall(o,duration){
 if(o.dead)return
 if(!o.cop){
  const away=o.p.root.position.clone().sub(pos()).setY(0)
  o.knock=away.lengthSq()>.01?away.normalize():forward(camYaw)
 }
 o.fallDuration=duration;o.down=duration;o.emotion='害怕';o.until=time+12;if(!o.cop){remember(o,'hits');life.friends[o.id]=(life.friends[o.id]||0)-2;if(life.date===o.id)life.date=-1}}
const combat=fight()
const guns=arsenal(hero.joints[1].wrist,c)
let firing=false,ammo=capacity.slice(),reload=0,reloading=0
function reloadGun(){
 if(!weapon||reload||ammo[weapon]>=capacity[weapon])return
 reload=reloadTime[weapon];reloading=weapon;reloadClip(weapon,false)
}
function gunStep(dt){
 combat.advance(dt)
 if(combat.contact>0){
  combat.contact=Math.max(0,combat.contact-dt)
  if(!combat.contact&&!weapon&&!riding&&!vault&&!seat&&!film)resolveStrike()
 }
 if(combat.queue>0){
  combat.queue=Math.max(0,combat.queue-dt)
  if(!attackCD&&!weapon){combat.queue=0;strike()}
 }
 if(reload){
  reload=Math.max(0,reload-dt)
  if(!reload){ammo[reloading]=capacity[reloading];reloadClip(reloading,true);reloading=0}
 }
 if(firing&&(weapon===2||weapon===3)&&document.pointerLockElement)strike()
}
function strike(){
 if(handoff.held||handoff.eating)return
 rummage=null;handoff.clear()
 if(vault||seat||contact.locked())return
 if(room>=0||riding&&(!weapon||weapon>3)||film||!active||atlas||phone||transition)return
 if(attackCD>0){if(!weapon&&attackCD<=.17)combat.queue=.19;return}
 if(weapon&&reload)return
 if(weapon&&!ammo[weapon]){reloadGun();return}
 hand=1-hand
 if(!weapon){
  attackCD=combat.start(time);punch=combat.stage===3?.46:.31
  sound?.hit(290,.115,.14);return
 }
 combat.fire(weapon,lens.focus);attackCD=delay[weapon];punch=.32
 if(weapon){
  guns.play(ctx,sound?.fx,weapon-1,.48)
  if(!--ammo[weapon])reloadGun()
  impact=[0,.045,.037,.071,.27][weapon]
 }
 resolveStrike()
}
function resolveStrike(){
 let dir=c.getWorldDirection(new V()),target=null,range=weapon?80:combat.stage===3?2.46:2.14
 const ray=new T.Raycaster(c.position,dir,0,120),hit=ray.intersectObject(walls)[0]
 const shoulder=pos().clone().add(new V(0,1.37,0))
 const lineStart=riding?riding.root.localToWorld(new V(dir.dot(new V(1,0,0).applyQuaternion(riding.root.quaternion))>0?1.04:-1.04,1.21,-.35)):weapon?guns.muzzle(weapon,first):shoulder
 // Block shots even when the tip has already clipped through a wall.
 function blockedShot(end){
  const blockRay=new T.Ray()
  for(const [a,b] of [[shoulder,lineStart],[lineStart,end]]){
   const d=a.distanceTo(b)
   if(d<.025)continue
   blockRay.set(a,b.clone().sub(a).normalize())
   const len=wallDistance(blockRay,d)
   if(len<d-.025){
    const stop=blockRay.at(len,new V())
    if(weapon===4)playBlast(stop);guns.tracer(a,stop,0xffba45);fx.burst(stop,'impact');return true
   }
  }
  return false
 }
 if(hit&&weapon)range=Math.min(range,hit.point.distanceTo(lineStart)+.2)
 for(let o of [...folks,...cops]){
  if(!o.p.root.visible||o.down)continue
  let q=o.p.root.position.clone();q.y+=1.04
  let d=q.distanceTo(lineStart)
  if(weapon&&q.clone().sub(lineStart).dot(dir)<0)continue
  if(d<range&&!occluded(player,q)&&(!weapon?q.sub(lineStart).normalize().dot(forward(camYaw))>.53:ray.ray.distanceToPoint(q)<.74)){range=d;target=o}
 }
 if(weapon){
  let animal=null
  for(const k of catList){
   const v=k.root.position.clone();v.y+=.36
   if(!k.dead&&k.root.visible&&dist(v,player)<range&&ray.ray.distanceToPoint(v)<.41&&!occluded(player,v)){animal=k;range=dist(v,player)}
  }
  let vehicle=null
  for(const v of vehicles()){
   if(v===riding||!v.root.visible||v.wreck||v.bike&&!v.reBike)continue
   const q=v.root.position.clone().add(new V(0,.85,0)),d=q.distanceTo(lineStart)
   if(d<range&&q.clone().sub(lineStart).dot(dir)>0&&ray.ray.distanceToPoint(q)<1.34&&!occluded(player,q)){vehicle=v;range=d}
  }
  const drum=field.hit(ray.ray,range,lineStart,blockedShot)
  if(drum){guns.tracer(lineStart,drum,0xffd178);fx.burst(drum,'glass');combat.flash=.13;beep(163,.2);return}
  const aircraft=aerial.aim(ray,range,lineStart)
  if(aircraft){
   if(blockedShot(aircraft.p))return
   if(weapon===4)playBlast(aircraft.p)
   guns.tracer(lineStart,aircraft.p,0x9deaff);combat.flash=.13;aerial.hit(aircraft,weapon);return
  }
  if(animal&&!vehicle){if(blockedShot(animal.root.position))return;if(weapon===4)playBlast(animal.root.position);guns.tracer(lineStart,animal.root.position,0xffbc5a);casualty(animal);reportIncident('伤害动物',1);return}
  if(vehicle){
   const q=vehicle.root.position.clone().add(new V(0,.85,0))
   if(blockedShot(q))return
   if(weapon===4)playBlast(q)
   guns.tracer(lineStart,q,0xffbc5a);fx.burst(q,weapon===4?'glass':'impact')
   const before=vehicle.damage||0
   vehicleHit(vehicle,[0,13,7,16,100][weapon])
   if(!before||before<80&&vehicle.damage>=80)crime(1)
   startle(folks,q,24,time,null,occluded);return
  }
 }
 if(weapon||target)startle(folks,player,weapon===4?32:weapon?20:10,time,target,occluded)
 if(weapon){
  let end=target?target.p.root.position.clone().add(new V(0,1,0)):hit?.point||c.position.clone().addScaledVector(dir,80)
  if(!target&&hit&&weapon!==4)fx.burst(hit.point,'impact')
  if(blockedShot(end))return
  const muzzle=lineStart
  guns.tracer(muzzle,end,weapon===4?0xff7824:0xffdc78,weapon===4?180:72)
  if(weapon===4){
   impact=.44;if(hit||target)playBlast(end)
   if(!target&&hit&&collapseBuilding(hit.point,blocks)){
    sample('impactWood_heavy_000',.7);sample('impactGlass_heavy_000',.45);fx.burst(end,'collapse');bakeShadows();startle(folks,end,45,time,null,()=>false)
    crime(3);live.event('buildings','现场建筑坍塌');headline('火箭炮冲击 · 建筑坍塌');return
   }
   if(target||hit)fx.burst(end,'glass')
  }
 }
 if(!target&&weapon)return
 if(!target){for(let u of cops){if(!u.v.root.visible)continue;let v=u.v.root.position;if(dist(v,player)<(weapon?Math.min(65,range):3)&&!occluded(player,v)&&ray.ray.distanceToPoint(v)<2.1){crime(1);u.v.damage=(u.v.damage||0)+20;u.v.body.rotation.z=.14;if(u.v.damage>=60){u.out=true;u.p.root.position.copy(v).addScaledVector(forward(camYaw+pi/2),1.5);u.p.root.visible=true}break}}return}
 if(target.scripted)re.hit(target)
 const finish=weapon||combat.stage===3
 combat.hit(!!finish,!weapon)
 impact=Math.max(impact,finish?.13:.062)
 sound?.hit(finish?245:490,.18,finish?.72:.42)
 if(weapon||!target.reportedAt||time-target.reportedAt>1.4){if(target.cop)crime(2);else if(weapon)reportIncident('枪击',2,target,true);else reportIncident('街头冲突',1,target);target.reportedAt=time}
 if(target.cop&&target.armor>0&&finish&&weapon!==4){target.armor--;target.stun=.36;target.recoilDir=forward(camYaw);notify("护甲受击 · "+["巡警","机动警员","特勤"][target.rank]);return}
 if(!finish){
  target.stun=.31;target.recoilDir=forward(camYaw);target.pause=0
  if(!target.cop){target.angry=5;target.emotion='生气'}
  return
 }
 target.stun=0;if(weapon)casualty(target);else fall(target,1.6)
 if(!target.cop){target.emotion='生气';target.angry=7}

 if(target.cop)headline('巡逻队呼叫增援')
}

function npcStep(o,dt){
 if(o.dead&&!o.remains){o.p.root.visible=false;return}
 let m=o.p.root,p=m.position,d=dist(p,pos());m.visible=room<0&&d<85
 if(o.errand&&(o.down||o.stun||o.dead))daily.stop(o)
 if(o.down>0){
  if(o.knock){
   const q=p.clone().addScaledVector(o.knock,dt*5.6)
   if(!blocked(q.x,q.z,.23))p.copy(q)
   o.knock.multiplyScalar(Math.exp(-dt*5))
  }
  if(o.home)o.p.work(time,false);o.down=Math.max(o.dead?.55:0,o.down-dt);const age=Math.max(0,(o.fallDuration||o.down)-o.down)
  const k=T.MathUtils.smoothstep(age,0,.24)*T.MathUtils.smoothstep(o.down,0,.48)
  m.rotation.z=(o.id%2?-1:1)*1.54*k
  p.y=k*.24+(Math.abs(sin(age*11))*.22*Math.exp(-age*4))
  m.rotation.x=k*.14*sin(age*8)
  o.p.tumble(age,k,dt,o.knock);return}
 m.rotation.z=m.rotation.x=0;p.y=0
 if(o.stun>0){stagger(o,o.recoilDir,dt,blocked);return}
 if(!riding&&d<.77&&!o.angry&&player.y<1&&o.down<=0){
  const away=d>.001?p.clone().sub(player).setY(0).normalize():forward(camYaw)
  const q=p.clone().addScaledVector(away,.77-d)
  if(!blocked(q.x,q.z,.19))p.copy(q)
 }
 if(!o.asking&&!o.errand&&!street.focus&&!riding&&!heat&&!weapon&&d<5&&!o.pause&&!o.angry&&o.emotion==='平静'&&life.friends[o.id]>=3&&time>=(o.helloAt||0)&&life.date!==o.id){
  o.waveUntil=time+1.35;o.helloAt=time+55;o.pause=1.5;o.watch=null
 }
 if(!o.pause&&!o.errand&&!o.asking&&street.focus!==o&&!o.angry&&o.a&&d<32&&o.emotion==='平静'&&time>(o.activityAt??=time+1+Math.random()*10)){
  o.pause=1.2+Math.random()*3;o.activityAt=time+10+Math.random()*22
  o.watch=walkers.find(n=>n!==o&&n!==street.focus&&!n.errand&&!n.asking&&n.p.root.visible&&dist(n.p.root.position,p)<3)
  if(o.watch){o.watch.pause=o.pause;o.watch.watch=o}
 }
 if(time>o.until)o.emotion='平静'
 o.pause=Math.max(0,(o.pause||0)-dt)
 let dest=null,speed=0;const reaction=crowdResponse(o,time)
 const diversion=o.a&&!o.scripted?daily.step(o,time,d<32&&!o.pause&&!o.asking&&!o.angry&&!reaction&&o.emotion!=='害怕'&&!heat&&!o.down&&!o.dead&&street.focus!==o&&life.date!==o.id&&!(o.dodge&&time<o.yieldUntil)&&surface.drops<.18&&(!seat||dist(p,seat.center)>7)):undefined
 if(o.angry>0){o.angry=Math.max(0,o.angry-dt);dest=player;speed=d>1.5?3:0;if(!riding&&d<1.75&&time-hurtAt>1.25)harm(6,null,p)}
 else if(reaction){dest=reaction.dest;speed=reaction.speed}
 else if(o.dodge&&time<o.yieldUntil){dest=o.dodge;speed=dist(p,dest)>.15?3.8:0}
 else if(o.emotion==='害怕'&&d<10){dest=p.clone().sub(pos()).add(p);speed=4.1}
 else if(!o.home&&d<2.5&&d>.15&&life.friends[o.id]<0&&life.memories?.[o.id]?.hits){
  dest=p.clone().sub(player).add(p);speed=1.45
 }
 else if(life.date===o.id&&!riding){dest=player;speed=d>2?4:0}
 else if(o.home&&!o.pause&&street.focus!==o&&d>1.7){
  const home=o.home
  dest=o.round[o.roundIndex]
  if(dist(p,dest)<.55){
   o.restUntil??=time+3+Math.random()*5
   if(time>o.restUntil){o.restUntil=null;o.roundIndex=(o.roundIndex+1)%o.round.length;dest=o.round[o.roundIndex]}
  }
  if(o.role===4&&dest===home&&o.restUntil){
   let cat=catList.find(k=>dist(k.root.position,home)<7&&! (k.follow>0))
   if(cat)dest=cat.root.position
  }
  if(o.role===1&&dest===home&&o.restUntil&&dist(own.root.position,home)<9)dest=own.root.position
  speed=dist(p,dest)>(o.round.includes(dest)?.5:o.role===1?2.6:1.2)?1.33:0
  if(!speed&&dest!==home)m.rotation.y=-Math.atan2(dest.x-p.x,p.z-dest.z)
  if(o.role===3&&!speed)m.rotation.y=.8+sin(time*.32)*.52
 }
 else if(diversion!==undefined){if(diversion){dest=diversion;speed=1.6}}
 else if(!o.pause&&o.a){
  o.t+=dt*o.v/o.len;let t=o.t%2;dest=o.a.clone().addScaledVector(o.d,t>1?2-t:t);speed=o.v*1.45
 }
 if(dest&&speed){
  if(o.roadRevision!==roads.revision){o.path=null;o.planAfter=0;o.roadRevision=roads.revision}
  if(d<34&&!reaction||roads.closed(p.x,p.z,6))dest=waypoint(o,p,dest,time,pedBlocked)
  let a=Math.atan2(dest.x-p.x,p.z-dest.z);m.rotation.y=-a
  let q=p.clone().addScaledVector(forward(a),Math.min(speed*dt,dist(p,dest)))
  if(!pedBlocked(q.x,q.z,.18))p.copy(q)
  else for(let offset of [1.14,-1.14,1.65,-1.65]){
   q.copy(p).addScaledVector(forward(a+offset),speed*dt)
   if(!pedBlocked(q.x,q.z,.18)){p.copy(q);m.rotation.y=-a-offset;break}
  }
  }else if(d<5&&(street.focus===o||o.asking||time<o.waveUntil||o.angry||reaction)){
  m.rotation.y+=wrap(-Math.atan2(player.x-p.x,p.z-player.z)-m.rotation.y)*(1-Math.exp(-dt*9))
 }
 if(o.pause&&o.watch&&!speed){let q=o.watch.p.root.position;m.rotation.y=-Math.atan2(q.x-p.x,p.z-q.z)}
 o.p.pose(time*7,speed?.53:0,false,!!o.watch&&o.pause>0&&!speed)
 const arm=o.p.arms[0],wave=o.waveUntil-time
 arm.rotation.z=0
 if(wave>0&&!speed&&!reaction&&!o.angry&&o.pause){
  const k=Math.min(1,wave*4,(1.35-wave)*4)
  arm.rotation.z=-k*(1.12+.19*sin(time*13))
  arm.rotation.x=.52*k;o.p.chains[0].lower.rotation.x=1.75*k
 }
 if(o.home)o.p.work(time,!reaction&&!speed&&d>3&&!o.pause&&!o.angry&&surface.drops<=.18&&life.date!==o.id)
 if(o.errand)daily.pose(o,time)
 if(reaction?.cower)o.p.cower(1)
 for(let v of [...traffic,...fleet]){
  if(!v.root.visible||dist(v.root.position,p)>3||v.root.position.y>1.5)continue
  let loc=p.clone().sub(v.root.position),yaw=-v.root.rotation.y,side=forward(yaw+pi/2),w=v.bike?.79:1.31
  if(Math.abs(loc.dot(forward(yaw)))>(v.bike?1.15:2.36)||Math.abs(loc.dot(side))>=w)continue
  p.addScaledVector(side,(loc.dot(side)>0?1:-1)*(w+.12)-loc.dot(side))
  if(v===riding&&Math.abs(v.speed)>2){
   if(Math.abs(v.speed)>13)casualty(o);else fall(o,2.3);v.speed*=.89
   if(time-seenHit<40||o.hit){crime(2);headline('连续碰撞 · 巡逻队出动')}else notify('撞到行人 · 请减速')
   seenHit=time;o.hit=true
   if(!o.dead&&!v.bike&&!v.bus&&fleet.includes(v)&&!life.vignettes?.[8])life.earCase={person:folks.indexOf(o),car:fleet.indexOf(v)}
  }
 }
}
function useItem(){
 const i=life.bag.indexOf('饭团')
 if(i<0)return notify('没有饭团')
 handoff.play('eat','饭团');life.bag.splice(i,1);life.hp=life.energy=100;notify('饭团 · '+empower(life,'饭团'))
}
function coast(o,dt){
 if(o===riding||o.wreck)return
 if(o.root.position.y>0)o.root.position.y=Math.max(0,o.root.position.y-9*dt)
 if(!o.speed)return
 o.steer=ease(o.steer||0,0,7,dt);o.body.rotation.z*=Math.exp(-dt*6);o.body.rotation.x*=Math.exp(-dt*6)
 for(let w of o.wheels)if(!o.air){w.rotation.x-=dt*o.speed/.357;w.rotation.y*=Math.exp(-dt*7)}
 const q=o.root.position.clone().addScaledVector(forward(o.yaw),dt*o.speed)
 if(blocked(q.x,q.z,.96,o)){o.damage=clamp((o.damage||0)+damageAt(o.speed),0,100);o.speed=0;return}
 o.root.position.copy(q);o.speed=Math.sign(o.speed)*Math.max(0,Math.abs(o.speed)-dt*4)
}
function simulation(dt){
 request.tick(time,!riding&&!seat&&!heat&&!weapon&&!scenes.active&&!rideStories.active&&!street.focus&&!contact.live()&&!re.talking()&&(!re.live()||re.background()||life.re001?.phase==='ready')&&!film&&life.date<0)
 let p=pos()
 punch=Math.max(0,punch-dt);attackCD=Math.max(0,attackCD-dt)
 flashing=Math.max(0,flashing-dt);roll=Math.max(0,roll-dt)
 if(time-hurtAt>6)life.hp=Math.min(100,life.hp+5*dt)
 const sprinting=!riding&&!vault&&(!winded||life.effects?.耐力?.value>0)&&sprintHeld()&&velocity.length()>4
 life.energy=clamp(life.energy+(sprinting?-absorb(life,'耐力',(life.tea>0||life.effects?.省力?7:14)*dt):(vault?0:seat?30:10)*dt),0,100)
 if(life.energy<1&&!life.effects?.耐力?.value)winded=true
 if(life.energy>=22)winded=false
 for(let o of fleet)if(o.root!==contact.lifting&&!tossed.some(a=>a.obj===o.root))coast(o,dt)
 if(!riding){
  if(!vault&&!seat&&!transition&&!contact.locked()){
   const loading=reload?Math.sin(pi*reload/reloadTime[reloading]):0
   const aim=()=>combat.pose(hero,weapon,punch,hand,loading,pitch)
   if(hero.blend)hero.blend(time,dt,step,stride,airBlend,vy,Math.cos(Math.atan2(velocity.x,-velocity.z)-angle),weapon,aim)
   else aim()
   alignWeapon(hero,weapon,pitch,combat.kick,loading)
  }
  hero.root.rotation.z=roll?pi*2*roll/.78:0
  hero.root.rotation.x=0
  for(let v of traffic)if(dist(v.root.position,player)<2.07){let push=player.clone().sub(v.root.position);push.y=0;if(!push.lengthSq())push.x=1;player.addScaledVector(push.normalize(),2.12-dist(v.root.position,player))}
 }else{
  let o=riding,k=o.root.position
  if(o.air){k.y=clamp(k.y+dt*((keys.Space?10:0)-(sprintHeld()?10:0)),0,48);for(let rotor of o.wheels){rotor.rotation.x=0;rotor.rotation.y+=dt*26}}
  else{
   if(!k.y&&ramps.some(r=>dist(r,k)<1.95)&&Math.abs(o.speed)>7&&!challenge.active){life.jumps=(life.jumps||0)+1;o.jump=6.4;cash+=10;notify('飞跃跳台　+10')}
   o.jump=(o.jump||0)-17*dt;k.y=Math.max(0,k.y+o.jump*dt);if(!k.y)o.jump=0
   if(o.bike&&keys.KeyX&&Math.abs(o.speed)>3){o.body.rotation.x=.58;life.wheelie=1;stunt+=dt;life.wheelTime=(life.wheelTime||0)+dt;if(life.wheelTime>=5){life.wheelTime-=5;cash+=3}}
   if(!o.bike&&keys.Space&&Math.abs(o.slide)>.64&&Math.abs(o.speed)>3){let points=dt*Math.abs(o.speed)*5;combo+=points;life.drift+=points}
   else if(combo>0){notify('漂移 +'+Math.floor(combo));cash+=Math.floor(combo/12);combo=0}
  }
  if(o.bike){player.copy(k);hero.root.rotation.z=o.body.rotation.z;hero.root.rotation.x=o.body.rotation.x}
 }
 for(let o of folks){
  if(o.p.root===contact.lifting||tossed.some(a=>a.obj===o.p.root))continue
  if(o.resident&&!o.down&&!o.stun&&!o.angry&&!(o.emotion==="害怕"&&o.until>time))continue
  if(o.scripted){if(o.down&&o.p.root.visible)npcStep(o,dt);continue}
  if(o.errand&&dist(p,o.p.root.position)>32)daily.stop(o)
  if(o.a&&o.id%3!==0&&!o.down&&!o.angry&&life.date!==o.id&&!(o.dodge&&time<o.yieldUntil)&&dist(p,o.p.root.position)>34){
   if(surface.night.value>.8){o.offDuty=true;o.p.root.visible=false;continue}
   o.offDuty=false
  }
  if(o.offDuty&&surface.night.value>.8&&o.id!==life.date)continue
  o.offDuty=false
  const interval=life.date===o.id?1:budget.interval(o,dist(p,o.p.root.position))
  o.pendingDt=(o.pendingDt||0)+dt
  if(interval>1&&(tick+(o.id|0))%interval!==0&&o.pendingDt<.15)continue
  const slice=Math.min(.18,o.pendingDt);o.pendingDt=0
  npcStep(o,slice);if(o.dead)continue;streetLife(o,surface.drops>.18,surface.night.value,slice,time)

 }
 flock.update(time,dt,p,riding?Math.abs(riding.speed):velocity.length(),heat>2||punch>.06,surface.night.value)
 if(riding&&Math.abs(riding.speed)>6)for(const k of catList)if(dist(k.root.position,p)<1.35)casualty(k)
 catStep(dt,time,p,riding,surface.drops>.18,surface.night.value,punch>.06||heat>2)
 for(const cat of catList)if(!cat.dead){
  const target=contact.target()
  if(target&&dist(cat.root.position,target.position)<83){
   cat.root.lookAt(target.position.x,cat.root.position.y,target.position.z)
   cat.root.rotation.y+=Math.PI;cat.root.rotation.x=.27
  }else cat.root.rotation.x=0
 }
 streetPhysics.step(dt);roadsideFX.step(dt);visual(dt);updateRuins(dt);fx.update(dt,riding,surface.drops>.18)
}
function tickFilm(dt){
 film-=dt
 let t=3.65-film,a=camYaw+t*.82
 
  hero.root.rotation.z=reason==='已被逮捕'?0:Math.min(1.5,t*1.8)
 hero.pose(t,.15,true);if(reason==='已被逮捕')for(let j of hero.joints)j.arm.rotation.z=j.d*Math.min(2.6,t*4);hero.root.position.y=-.26*Math.min(1,t)
 c.position.copy(player).addScaledVector(forward(a),3.7+t*.32);c.position.y=1.55+t*.58;c.lookAt(player.x,.84,player.z)
 $('cinema').style.background='rgba(6,12,19,'+clamp((t-2.35)*.86,.13,1)+')'
 if(film<=0){
  film=0;$('cinema').hidden=true;life.effects={};life.hp=life.energy=100;hero.root.rotation.set(0,0,0);roll=0;heat=caught=0
  live.finish(reason);revive();carHome();const stat=reason==='已被逮捕'?'arrests':'deaths';life[stat]=(life[stat]||0)+1
  velocity.setScalar(0);player.set(129.2,0,34.4);camYaw=angle=vy=0;pitch=.24;keys={};filter.reset();notify('回到田径场');writeSave()
 }
}
import {chatter as npcVoices,syllable} from './chatter.js'
import {wrongBike} from './encounter.js'
import {eventDirector} from './event-director.js'
function addEventBike(v){
 if(!fleet.includes(v)){v.root.visible=true;v.taken=true;fleet.push(v);slots.push([v.root.position.clone(),v.yaw])}
}
const re=wrongBike({receive:n=>handoff.play('receive',n),life,player,hero,pos,dist,blocked,occluded,notify,crime,beep,now:()=>time,riding:()=>riding,
 pay:n=>cash+=n,fall:o=>fall(o,2.3),persist:()=>{autosave=61},addBike:addEventBike,say:(o,line)=>voices.chat(o,line)})
import {thirdContact} from './contact.js'
import {airCombat} from './air-combat.js'
const shake=k=>impact=Math.max(impact,k)
const contact=thirdContact({receive:n=>handoff.play('receive',n),flight,life,dist,player,pos,notify,beep,fx,shake,now:()=>time,raise:p=>streetPhysics.beam(p),car:()=>riding,
 free:()=>!seat&&!vault&&!transition&&!riding&&room<0,save:()=>autosave=61,pay:n=>cash+=n,
 pick:p=>{
  const car=[...fleet,...traffic].find(v=>v!==riding&&!v.wreck&&v.root.visible&&dist(v.root.position,p)<4.5)
  const npc=folks.find(o=>!o.dead&&!o.down&&!o.scripted&&o.p.root.visible&&dist(o.p.root.position,p)<4)
  return car?.root||npc?.p.root
 },
 pulse:(p,crash)=>{
  if(crash)playBlast(p,1.22)
  for(const v of fleet)if(dist(v.root.position,p)<48){v.speed=v.slide=0;v.disabledUntil=time+4}
  streetPhysics.pulse(p)
 },
 capture:()=>{pendingPhoto='异常曝光';$('flashShot').animate([{opacity:.68},{opacity:0}],{duration:320})},
 obscured:p=>wallDistance(new T.Ray(c.position,p.clone().sub(c.position).normalize()),150)<p.distanceTo(c.position)-4,
 stop:()=>{firing=false;keys={};velocity.setScalar(0);vy=0;player.y=0;lens.release()},
 wake:()=>{time+=960-time%960;player.set(88,0,12);pitch=.24;camYaw=0;followHeight=null;keys={};vy=0;filter.reset()}
})
const aerial=airCombat(heli,live,contact,fx,headline,shake,playBlast)
const director=eventDirector(life,[contact,re])
const voices=npcVoices(folks.slice(),dist,occluded,(id,ch,v)=>{
 if(active)syllable(ctx,id,ch,v*Number($('vol').value)*Number($('actionVol').value))
},()=>life.reNews?'我当时就在旁边，俩人骑的车长得一模一样。':'')
import {streetTalk} from './street-talk.js'
import {routines,lostCard} from './passers.js'
const daily=routines(pedBlocked,occluded)
const request=lostCard({voices,walkers,player,dist,blocked:pedBlocked,occluded,pickup:point=>handoff.play('pick','校园卡',{point}),finish(o){
 handoff.play('give','校园卡',{npc:o})
 cash+=20;life.friends[o.id]=(life.friends[o.id]||0)+2;remember(o,'help')
 notify('归还校园卡　+¥20');autosave=61
}})
const street=streetTalk({gift:npc=>handoff.play('give','饭团',{npc}),life,voices,jobs,remember,hero,dist,now:()=>time,away:()=>riding||room>=0||film,
 danger:()=>heat>0||weapon&&lens.held,
 context:o=>({rain:surface.drops>.18,night:surface.night.value>.55,sky:!!contact.target(),
  car:dist(o.p.root.position,own.root.position)<5,cat:catList.some(k=>!k.dead&&dist(o.p.root.position,k.root.position)<4)}),
 service(o){
  if(!o.role)return visitNext()
  const before=life.bag.length,result=service(o.role,life,own,cash,time)
  if(o.role===4&&life.bag.length>before)handoff.play('receive','猫粮',{npc:o})
  if(result.delta)handoff.play(o.role===5?'receive':'give',({1:'现金',2:'废书',3:'照片',5:'现金'})[o.role],{npc:o})
  if(o.role===2)life.books=(life.books||0)+result.delta/18
  cash+=result.delta
  if(o.role===1)deform(own)
  return result.text
 }
})
folks.push(...re.people,...scenes.pair)
for(const v of re.parked)obstacles.add([[v.root.position.x,v.root.position.z]],.45)
const amber=new T.PointLight(0xff1d20,0,13);s.add(amber)
function visual(dt){
 amber.position.copy(police.root.position);amber.position.y+=2.4;amber.intensity=heat&&police.root.visible?64:0;amber.color.set(sin(time*10)>0?0xff1320:0x154fff)
 life.luck=1+Math.min(6,Math.floor((Object.keys(life.medals||{}).length)/3))
 for(let v of fleet){
  v.root.visible=v===riding||dist(v.root.position,pos())<188
  if(!v.root.visible)continue
  if(v.beacons)v.beacons.forEach((lamp,i)=>lamp.visible=v!==riding||Math.floor(time*8)%2===i)
  deform(v,dt);fracture(v)
  if(v.damage>52&&!v.bike&&!v.wreck){
   if(!v.steam)v.steam=Array.from({length:7},()=>{let m=new T.Mesh(new T.IcosahedronGeometry(.18),new T.MeshBasicMaterial({color:0x494b51,transparent:true,opacity:.36,depthWrite:false}));v.root.add(m);return m})
   v.steam.forEach((m,i)=>{let t=(time*1.2+i/7)%1;m.visible=true;m.position.set(.27*sin(i*8+time),1+t*1.75,-1.48+t*.65);m.scale.setScalar(.45+t*1.82);m.material.opacity=(1-t)*.51})
  }else if(v.steam)for(let m of v.steam)m.visible=false
 }
}

function board(target){lens.release();
 const v=riding||target||near()
 if(!v||cops.some(u=>u.v===v)||v.bike||v.bus||v.air||Math.abs(v.speed)>3||traffic.includes(v)){enter(v);return}
 const side=player.clone().sub(v.root.position).dot(forward(v.yaw+pi/2))>0?1:-1
 const door=v.root.position.clone().addScaledVector(forward(v.yaw+pi/2),side*1.39)
 if(blocked(door.x,door.z,.25,v)){enter(v);return}
 transition={v,side,door,from:player.clone(),elapsed:0,exit:!!riding}
 velocity.setScalar(0)
}
function boarding(dt){
 const b=transition,{v,side,door,from,exit}=b,t=Math.min(1,(b.elapsed+=dt)/.68)
 const hinge=v.hinges?.[side>0?1:0]
 if(hinge)hinge.rotation.y=side*1.05*sin(pi*t)
 if(!exit&&t<.64){player.lerpVectors(from,door,t/.64);hero.root.rotation.y=-v.yaw+side*pi/2;hero.pose(t*10,.6)}
 if(!b.done&&t>=(exit?.42:.64)){
  b.done=true;sound?.hit(430,.16,.55);enter(v,side);hud()
 }
 if(t===1){if(hinge)hinge.rotation.y=0;
 transition=null;sound?.hit(190,.24,.76)}
}
function enter(selected=null,side=-1){
 footReset()
 quiet=false
 
 velocity.setScalar(0);stride=0

 if(!riding){
  let v=selected||near();if(!v)return notify('请靠近车辆')
  if(v.wreck||v.burning)return notify("车辆已损毁，请远离")
  if(heat)live.event("cars","目标更换载具")
  const unit=cops.find(u=>u.v===v&&v.root.visible)
  if(unit)v=seize(unit)
  if(traffic.includes(v)){
   traffic.splice(traffic.indexOf(v),1);fleet.push(v);slots.push([v.root.position.clone(),v.yaw]);v.speed=v.pace||0
   let o=walkers.find(a=>!a.p.root.visible)
   if(o){o.p.root.position.copy(v.root.position).addScaledVector(forward(v.yaw+pi/2),1.9);o.angry=6}
  }
  if(v.reBike&&!v.taken)re.steal(v)
  if(v!==own&&v!==fleet[5]&&!(v.odd&&!v.air)&&!v.taken){v.taken=true;reportIncident('车辆被抢',1)}
  riding=v;player.copy(v.root.position);hero.root.visible=!!v.bike;camYaw=v.yaw;pitch=first?.06:.26;look=0;return
 }
 const o=riding
 for(let a of [side*pi/2,-side*pi/2,pi,0]){
  let q=o.root.position.clone().addScaledVector(forward(o.yaw+a),Math.abs(sin(a))>.5?1.72:3)
  if(blocked(q.x,q.z,.28))continue
  outing.stats().parked=q.clone().setY(0).toArray();player.copy(q);vy=0;angle=o.yaw;hero.root.visible=true;hero.root.rotation.set(0,-angle,0);riding=null
  if(Math.abs(o.speed)>3||q.y>2){roll=.78;harm(Math.abs(o.speed)*2.35+q.y*2);notify('跳车 · 休息可回血')}
  return
 }
 notify('没有落脚点')
}
























function paintJacket(){
 for(let actor of [hero,inside.avatar])actor.root.traverse(o=>{if(o.userData.coat)o.material.color.set(outfits[style])})
}
function checkEntrance(){
 if(field.special)return
 if(room>=0||riding&&!riding.bike||transition||vault||seat||film||player.y>.75||contact.locked()||alarm||heat>=5)return
 for(const door of doors){
  const dx=player.x-door.p.x,dz=player.z-door.p.z,n=door.normal
  const depth=dx*n.x+dz*n.z
  if(depth<-.6||depth>(riding?1.48:.29)||Math.abs(dx*n.z-dz*n.x)>1.37)continue
  if(!riding&&velocity.dot(n)>-.02)continue
  goInside(door.id);return
 }
}
function roomNear(){return doors.findIndex(d=>dist(player,d.p)<3.7)}
function goInside(id=roomNear()){
 request.clear(time)
 keys={}
if(riding&&(!riding.bike||riding.odd)){notify('请先下车');return}
 if(room<0&&(alarm||heat>=5)){notify('事件进行中 · 暂时无法进屋');return}
 if(room!==-1){
 const d=doors[room],out=d.p.clone().addScaledVector(d.normal,1.72)
 if(!riding&&!blocked(out.x,out.z,.3))player.copy(out)
 angle=camYaw=Math.atan2(d.normal.x,-d.normal.z);velocity.setScalar(0)
 room=-1;keys={};filter.reset();return
 }
 if(id<0){notify('请走到青色入口　·　P 手机导航');return}
director.interrupt();room=id;inside.open(id);keys={};vy=player.y=0
 footReset();if(!life.visited.includes(id)){life.visited.push(id);cash+=25}
 inside.bike.visible=!!riding;if(riding){crime(1);indoorTimer=4;notify('禁止骑行 · 即将被驱离')}else notify(id===0?'2 号宿舍 · 右侧储物柜，靠近按 E':'靠近设施按 E 互动，回到入口离开')
}
function indoorAction(){
 if(riding)return notify('请先离开室内');if(room===0&&heat)return notify('请先摆脱追捕');if(room===0){time=(Math.floor(time/960)+1)*960;nextWeather=time+110;heat=0;notify('休息到次日 08:00')}
 if(room===1){if(cash<8)return notify('校园币不足');handoff.play('eat','热汤面');cash-=8;life.hp=life.energy=100;notify('热汤面 · '+empower(life,'热汤面'))}
 if(room===2||room===3){time+=40;life.energy=100;notify('休息一小时 · 体力恢复')}
 if(room===4){if(cash<5)return notify('余额不足');if(take('饭团'))cash-=5}
}
function events(dt){
 trackTask()
 bonus=Math.max(0,bonus-dt);effectsStep(life,dt)
 if(time>=nextWeather){weather=(weather+1)%3;nextWeather=time+145;notify('天气变化　·　'+skyNames[weather])}
 if(room>=0&&riding&&(indoorTimer-=dt)<=0){room=-1;notify('已被驱离')}
}













function writeSave(index=0){
 re.save()
 if(!Number.isInteger(index))index=0
 if(!begun||film)return false
 award()
 const slot={ver:2,saved:Date.now(),shot,moved:streetPhysics.save(),fallen:roadsideFX.save(),dead:folks.flatMap((o,i)=>o.dead?[[i,...o.p.root.position.toArray()]]:[]),lost:catList.map(k=>!!k.dead),cats:catList.map(o=>[...o.root.position.toArray(),o.follow||0]),siteVersion:2,pending:alarm&&{...alarm,witness:folks.indexOf(alarm.witness)},ruins:blocks.flatMap((b,i)=>b.gone?[i]:[]),chase:live.run,life,weapon,ammo,taken:fleet.map(o=>o.taken),stolen:fleet.slice(10).map(o=>o.name),roomPos:inside.avatar.root.position.toArray(),player:(rideStories.active?.out&&rideStories.locked&&!riding&&['pull','rise','point','loan'].includes(rideStories.active.phase)?rideStories.active.safe:seat?.stand||vault?.from||player).toArray(),angle,camYaw,pitch,time,cash,heat,style,owned,weather,nextWeather,room,bonus,best,marker:marker?.toArray(),race:-1,elapsed:0,seat:fleet.indexOf(riding),cars:fleet.map(o=>[o.root.position.x,o.root.position.z,o.yaw,o.damage||0,o.impacts||[],!!o.wreck]),nearCam}
 try{localStorage.setItem(slotKey(index),JSON.stringify(slot));$('load').hidden=false;return true}catch{return false}
}
function loadSave(input){
 challenge?.cancel()
 try{
 const a=validate(input?.ver?input:JSON.parse(read('slot','null')))
 clearWorld()
 catList.forEach((o,i)=>{const v=a.cats?.[i];if(v){o.root.position.fromArray(v);o.follow=v[3]}})
 if(a.pending&&(folks[a.pending.witness]||a.pending.shot)&&Number.isFinite(a.pending.left)&&Number.isFinite(a.pending.n))alarm={...a.pending,witness:folks[a.pending.witness]}
 roadsideFX.restore(a.fallen);streetPhysics.restore(a.siteVersion===2?a.moved:[])
 for(const [i,x,y,z] of a.dead||[])if(folks[i]){const o=folks[i];o.p.root.position.set(x,y,z);o.down=.55;o.dead=true;o.remains=0;o.p.root.visible=false;o.fallDuration=1}
 catList.forEach((k,i)=>{if(a.lost?.[i]){casualty(k);k.remains=0;k.root.visible=false}})
 shot=a.shot||''
 for(const i of a.ruins||[]){const b=blocks[i];if(b)collapseBuilding(b.center,blocks,b)}
 updateRuins(4)
 if(a.chase){live.start(a.chase.peak);Object.assign(live.run,a.chase)}
 Object.assign(life,{arcade:{},vignettes:{},issued:0,batteryDay:null,earCase:null,lapChat:0,rareFind:0,effects:{},field:{},searched:{},locker:[],fridge:0,bindings:[],travel:null,memories:{},birdPhotos:[],submitted:0,cashedDrift:0,foodAt:0,track:true},a.life||{});repaint();weapon=0
 for(let name of a.stolen||[]){if(fleet.length>=a.cars.length)break;const special=re.bikes.find(v=>v.name===name);if(special){addEventBike(special);continue}if(name==='巡逻警车'){patrolCopy(new V(129,0,39),0);continue}let i=traffic.findIndex(v=>v.name===name);if(i>=0){let v=traffic.splice(i,1)[0];fleet.push(v);slots.push([v.root.position.clone(),v.yaw])}}
 issueWeapons(life,unlock(),notify);weapon=life.bag.includes(equipment[a.weapon])?clamp(a.weapon||0,0,unlock()):0;ammo=capacity.map((cap,i)=>clamp(a.ammo?.[i]??cap,0,cap));reload=reloading=0;firing=false
 player.fromArray(a.player);vy=0;player.y=0
 ;({angle,camYaw,pitch,time,cash,heat,style,owned,weather,nextWeather,room,bonus,nearCam}=a)
 heat=stars();caught=escape=pulseAt=0;lastCrime=time;best=a.life?.field?.lapBest||0;marker=a.marker?new V().fromArray(a.marker):null
 for(let [i,[x,z,yaw,damage,impacts,wreck]] of a.cars.entries()){
  let v=fleet[i];if(!v)continue;v.taken=a.taken?.[i];v.root.position.set(x,0,z);v.root.rotation.y=-(v.yaw=yaw);v.impacts=impacts||[];v.damage=damage;deform(v);if(wreck)chaos.char(v);v.speed=0
 }
 re.resume();contact.load()
 riding=fleet[a.seat]||null;hero.root.visible=!riding||!!riding.bike
 if(weapon&&!ammo[weapon])reloadGun()
 if(room>=0){inside.open(room);inside.bike.visible=!!riding;indoorTimer=4;if(a.roomPos)inside.avatar.root.position.fromArray(a.roomPos)}
 paintJacket();start();notify('已读取本地存档')
 }catch(e){console.warn(e);$('load').textContent='存档无法读取'}
}
$('load').hidden=!read('slot','');$('load').onclick=loadSave
window.addEventListener('pagehide',writeSave)
import {phoneUI} from './phone-ui.js'
let phonePage=''
function togglePhone(){
 lens.release();phone=!phone;phonePage='';keys={};drag=null;filter.reset();$('phone').hidden=!phone
 if(phone){document.exitPointerLock?.();showPhone()}else{hud();bagUI();lock()}
}
function showPhone(note=''){
 hud()
 const minutes=Math.floor(8*60+time*1.5)%1440
 const clock=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
 $('phone').innerHTML=phoneUI({page:phonePage,note,life,doors,outing,car:riding||near(),own,live,cash,sky:skyNames[weather],clock,style,owned,best})
}
$('phone').onclick=e=>{
 const cmd=e.target.closest('[data-do]')?.dataset.do
 if(!cmd)return
 if(cmd.startsWith('app-')||cmd==='back'){phonePage=cmd==='back'?'':cmd.slice(4);showPhone();return}
 let msg='',o=riding||near()
 const out=outing.action(cmd,pos(),room>=0)
 if(out?.isVector3){marker=out;togglePhone();notify('已开启导航');return}
 if(typeof out==='string'){showPhone(out);return}
 if(cmd==='close')return togglePhone()
 if(cmd==='visit'){const text=visitNext();togglePhone();notify(text);return}

 if(cmd==='mine'||cmd==='junk'){marker=cmd==='mine'?own.root.position.clone():depot.clone();togglePhone();return}
 if(cmd==='paint'||cmd==='tune'){
  let cost=cmd==='paint'?15:40
  if(cash<cost)msg='余额不足'
  else if(cmd==='tune'&&life.tune>=4)msg='已满级'
  else{cash-=cost;if(cmd==='paint')life.paint=(life.paint+1)%paints.length;else life.tune++;repaint();msg='改装完成 · 动力等级 '+life.tune}
 }
 else if(cmd==='repair'){
  if(!o||room>=0)msg='请在室外靠近要维修的车辆'
  else if(!o.damage)msg='车辆完好'
  else if(cash<20)msg='余额不足'
  else{cash-=20;o.damage=0;deform(o);msg='已修复车辆'}
 }else if(cmd==='coat'){
  let id=(style+1)%4
  if(!owned.includes(id)&&cash<30)msg='余额不足'
  else{if(!owned.includes(id)){owned.push(id);cash-=30}style=id;paintJacket();msg='已换上新外套'}
 }else if(cmd==='weather'){weather=(weather+1)%3;nextWeather=time+155;msg='天气已更新'}
 else if(cmd==='dusk'||cmd==='night'||cmd==='midnight'){
  if(contact.live()||re.live()&&!re.background()&&life.re001?.phase!=='ready')msg='请先结束当前奇遇'
  else if(heat||riding||challenge.active||room>=0)msg='请在无通缉、未比赛时步行到室外'
  else{
   const hour=cmd==='dusk'?17.7:cmd==='midnight'?24:21
   time+=((hour-8)*40-time%960+960)%960
   nextWeather=time+150;lighting(pos(),time,weather);msg=cmd==='dusk'?'傍晚 17:42':cmd==='midnight'?'凌晨 00:00':'夜间 21:00'
  }
 }
 else if(cmd==='save')msg=writeSave()?'已保存在本机':'浏览器禁止本地存储'
 else{
  if(challenge.active)return showPhone('先完成或取消当前挑战')
  marker=cmd==='home'?pt(129,34):doors[+cmd].p.clone()
  togglePhone();notify(room<0?'已设定目的地':'回到入口按 E 离开后查看路线');return
 }
 showPhone(msg)
}
import {cinema} from './cinema.js'
import {sceneBudget} from './scene-budget.js'
const budget=sceneBudget(read,save)
const post=cinema(r,s,c)
let cinematic=false
function setQuality(){
 cinematic=$('quality').value==='cinema'
 if(cinematic&&!r.extensions.has('EXT_color_buffer_float')){
  cinematic=false;$('quality').value='high';notify('显卡不支持影院模式，已使用精细画质')
 }
 if(!cinematic)post.dispose()
 let low=$('quality').value==='low'
 grassTufts.visible=!low
 budget.resize();r.shadowMap.enabled=!low
 save('quality',$('quality').value)
}
$('quality').value=read('quality','high');$('quality').onchange=setQuality;setQuality()

let best=0
for(let k of ['sens','vol','ambientVol','trafficVol','actionVol','hintMode']){$(k).value=read(k,$(k).value);$(k).oninput=()=>save(k,$(k).value)}
function notify(text){$('toast').textContent=text;toast=2.7}

















let alarm
function resetExtras(){bagOpen=false;alarm=null;life.arcade={};life.vignettes={};life.issued=0;life.batteryDay=null;life.earCase=null;life.lapChat=0;life.searched={};life.effects={};life.field={};life.rareFind=0;life.locker=[];life.fridge=0;for(const u of cops)u.ramAt=0}
function reportIncident(text,n,victim,shot=false){
 if(shot){
  const origin=pos(),end=victim.p.root.position
  const sees=p=>[origin,end].some(v=>dist(p,v)<45&&!occluded(p,v))
  if(heat||cops.some(u=>[u.v.root,u.p.root].some(r=>r.visible&&sees(r.position)))){
   alarm=null;crime(n);headline('枪击 · 警方已响应');return
  }
  const witness=folks.find(o=>o!==victim&&!o.dead&&!o.down&&o.p.root.visible&&sees(o.p.root.position))
  if(witness){witness.emotion='害怕';witness.until=time+6}
  const left=Math.min(alarm?.left??Infinity,witness?1.5:4)
  alarm={text,n,witness:witness||null,shot:true,left}
  headline(witness?'有人目击枪击，正在报警':'附近传出枪声，警方正在核查')
  return
 }
 if(heat||cops.some(u=>u.v.root.visible&&dist(pos(),u.v.root.position)<26&&!occluded(pos(),u.v.root.position)))return crime(n)
 if(alarm)return
 const witness=folks.find(o=>o!==victim&&!o.down&&o.p.root.visible&&dist(o.p.root.position,pos())<24&&!occluded(o.p.root.position,pos()))
 if(!witness)return notify('附近无人目击')
 witness.emotion='害怕';witness.pause=3
 alarm={witness,text,n,left:3}
}
function points(){
 const list=[]
 if(alarm?.witness)list.push(['报',alarm.witness.p.root.position])
 return list
}
import {absorb,empower,effectsHUD,effectsStep,treasure,rubbish} from './rewards.js'
import {foods,books,price,recycle,stationery,windowsMenu,shelves} from './campus-goods.js'
function consume(n){
 const [,hp,energy,boost]=foods[n],i=life.bag.indexOf(n)
 if(i<0)return false
 life.bag.splice(i,1);life.hp=Math.min(100,life.hp+hp);life.energy=Math.min(100,life.energy+energy)
 const effect=empower(life,n)
 handoff.play('eat',n);notify(n+' · '+effect)
 return true
}
function buy(n){
 if(cash<price(n))return notify('余额不足')
 if(n==='热汤面')return indoorAction()
 if(take(n))cash-=price(n)
}
function indoorTargets(){
 const o=inside.nearby(),t={}
 if(!o||riding&&o.key!=='exit')return t
 const offer=(key,label,run)=>t[key]={key,label,run:()=>{
  if(inside.nearby()!==o)return
  const a=inside.avatar.root,p=a.position
  a.rotation.y=Math.atan2(p.x-o.x,p.z-o.z)
  run()
 }}
 if(o.key==='exit')offer('E',o.label,()=>goInside())
 else if(o.key==='counter'||room===4){
  if(room===4&&o.key==='desk')offer('F','每日刮刮乐',()=>gallery.play('scratch'))
  const options=o.key==='counter'?windowsMenu[o.index]:o.key==='desk'?['饭团']:shelves[o.index]
  options.forEach((n,i)=>offer(i?'F':'E',(n==='热汤面'?'堂食 ':'购买 ')+n+' ¥'+price(n),()=>buy(n)))
 }
 else if(room===3){
  if(o.key==='shelf'){
   const book=Object.keys(books)[o.index]
   offer('E','翻阅《'+book+'》',()=>{handoff.play('show',book);notify(books[book]);life.energy=Math.min(100,life.energy+12)})
   offer('F','借走 · 押金 ¥10',()=>{
    if(life.bag.includes(book)||life.locker.includes(book))return notify('已经借过这本了')
    if(cash<10)return notify('押金不足')
    if(take(book))cash-=10
   })
  }else{
   const n=life.bag.find(n=>books[n])
   offer('E',n?'归还《'+n+'》 · 退 ¥10':'查看借阅规则',()=>{
    if(!n)return notify('到书架前按 F 借书，带回服务台归还可退 10 元')
    life.bag.splice(life.bag.indexOf(n),1);cash+=10;handoff.play('give',n);notify('归还成功 · 押金已退')
   })
   offer('F','自习一小时',indoorAction)
  }
 }
 else if(o.key==='lectern'){
  offer('E','交一套文具 · ¥20',()=>{
   const missing=stationery.filter(n=>!life.bag.includes(n))
   if(missing.length)return notify('还缺'+missing.join('、')+'，找找各列课桌')
   for(const n of stationery)life.bag.splice(life.bag.indexOf(n),1)
   cash+=20;handoff.play('give','笔记本');notify('文具已交给失物招领处 · 收入 ¥20')
  })
 }
 else if(o.key==='class'){
  const n=stationery[o.index]
  offer('E','拾取'+n,()=>{
   const id='desk'+o.index
   if(life.searched?.[id]===dayNumber())return notify('这列课桌今天已找过')
   if(take(n))(life.searched??={})[id]=dayNumber()
  })
  offer('F','课间休息一小时',indoorAction)
 }
 else if(o.key==='locker')offer('E',o.label,()=>openBag(true))
 else if(o.key==='fridge'){
  offer('E','冷藏饭团',()=>{
   const i=life.bag.indexOf('饭团')
   if(i<0)return notify('背包里没有饭团')
   life.bag.splice(i,1);life.fridge++;handoff.play('give','饭团');notify('已经冷藏 · 共 '+life.fridge+' 个')
  })
  if(life.fridge)offer('F','取回饭团 ×'+life.fridge,()=>{if(take('饭团'))life.fridge--})
 }else if(o.key==='tv')offer('E',o.label,()=>{inside.news(life.news,skyNames[weather]);notify(life.news)})
 else if(o.key==='mirror')offer('E',o.label,()=>{
  if(owned.length<2)return notify('目前只有这一件外套')
  style=owned[(owned.indexOf(style)+1)%owned.length];paintJacket();notify('已换装')
 })
 else{
  offer('E',o.label,indoorAction)
  if(o.key==='bed')offer('F','小睡 90 分钟',()=>{if(heat)return notify('先摆脱追捕');time+=90;life.energy=100;notify('体力已恢复')})
 }
 return t
}
function openBag(store=false){
 if(handoff.held)handoff.clear()
 bagOpen=true;$('hud').hidden=false;keys={};firing=false;lens.release();document.exitPointerLock?.()
 pack.open(store);bagUI()
}
function extras(dt){
 const lines=[];
 if(alarm){
  if((alarm.left-=dt)<=0){crime(alarm.n);headline(alarm.witness?alarm.text+' · 目击者已报警':'枪击 · 警方已出动');alarm=null}
  else lines.push((alarm.witness?'目击者报警中　':'警方核查枪声　')+alarm.left.toFixed(1)+' s')
 }
 if(heat)lines.push(['','巡警','巡警','机动组','机动组','特勤组'][stars()]+' · '+(riding?'车辆拦截':'地面搜索'))
 around(dt,lines);const str=lines.join('\n');if($('extra').textContent!==str)$('extra').textContent=str
}


function reset(){outside=0;boundaryHUD.hidden=true;challenge?.cancel();rideStories.end();scenes.reset();field.stop();rummage=null;handoff.clear();request.clear();for(const o of walkers)daily.stop(o);gravityStep(3);for(const o of walkers){o.waveUntil=o.helloAt=0}for(const v of fleet)v.disabledUntil=0;hudBox.clear();director.reset();street.clear();voices.clear();revive();resetExtras();hurtAt=-20;patrol.clear();live.reset();aerial.reset();live.offline=false;chaos.reset();heli.update(0,false);heli.announced=false;airborneSight=false;rotorAt=0;for(const u of cops)u.wait=0;weapon=attackCD=punch=reload=reloading=0;ammo=capacity.slice();firing=false;footReset();quiet=false;lastStage=-2;transition=null;physics.reset();velocity.setScalar(0);impact=landing=boom=stride=0;for(let o of fleet){o.unstuckAt=0;o.lastBump=-1;o.steer=o.bank=o.tilt=0;if(o.hinges)for(let h of o.hinges)h.rotation.y=0}first=false;film=0;$('cinema').hidden=true;for(let u of cops)u.p.root.visible=u.out=u.v.root.visible=false;room=-1;heat=caught=escape=pulseAt=previousStars=0;police.root.visible=false;camDistance=4.6;filter.reset();
 fleet.forEach((o,i)=>{o.slide=0;o.root.position.copy(slots[i][0]);o.root.rotation.y=-(o.yaw=slots[i][1]);o.speed=0;o.body.rotation.set(0,0,0);o.body.position.y=0;for(let w of o.wheels)w.spring=w.travel=0})
 riding=null;player.set(129.2,0,34.4);hero.root.visible=true;angle=camYaw=vy=look=step=0;pitch=.24;marker=null;toast=0;$('toast').textContent=''
}
import {catalog} from './journal.js'
import {archive,slotKey,validate} from './archive.js'
const defaults=structuredClone(life)
let shot='',nextShot=0,checking=0
function medals(l=life){return catalog(l,progressOf(l).tasks)}
import {hudLayout} from './hud-layout.js'
const hudBox=hudLayout()
function award(){
 life.medals??={}
 const fresh=[]
 medals().forEach(a=>{const i=a.id
  if(a.value>=a.max&&!life.medals[i]){
   life.medals[i]=Date.now();fresh.push(a)
   if(i===38){cash+=100}
  }
 })
 if(fresh.length){hudBox.notify(fresh);autosave=61}
}
function carHome(){
 own.root.position.copy(slots[0][0]);own.yaw=slots[0][1];own.root.rotation.set(0,-own.yaw,0)
 own.speed=own.slide=own.jump=own.bank=own.steer=own.tilt=own.damage=0
 own.root.visible=true;deform(own);chaos.update(0,time,[own]);repaint()
}
function unstuck(o){
 if(time<(o.unstuckAt||0)&&o.unstuckAt-time<=4)return notify('脱困冷却中')
 if(Math.abs(o.speed)>2||o.jump>0)return notify('停稳后再脱困')
 const p=o.root.position
 // Prefer the original heading with room to drive away; allow a turn in tight gaps.
 const offsets=o.bike?[-.68,0,.68]:[-1.42,0,1.42]
 const pad=o.bike?.53:1.16
 for(const turn of [0,pi/2,-pi/2,pi/4,-pi/4]){
  const yaw=o.yaw+turn,axis=forward(yaw)
  for(let d=1.5;d<=8;d+=.5)for(let i=0;i<24;i++){
   const v=p.clone().addScaledVector(forward(o.yaw+pi+i*pi/12),d).setY(0)
   if(traffic.some(t=>dist(v,t.root.position)<4))continue
   const fits=k=>!blocked(v.x+k*axis.x,v.z+k*axis.z,pad,o)
   if(!offsets.every(fits)||!fits(offsets[2]+.9)&&!fits(offsets[0]-.9))continue
   o.unstuckAt=time+4;o.yaw=yaw;p.copy(v);o.root.rotation.set(0,-yaw,0)
   o.slide=o.jump=o.speed=o.steer=o.bank=o.tilt=0
   o.body.rotation.set(0,0,0)
   if(o===riding){
    player.copy(v);hero.root.visible=!!o.bike;camYaw=yaw;look=vy=0
    for(const h of o.hinges||[])h.rotation.y=0
   }
   return notify('原地脱困 · '+d+' m')
  }
 }
 notify('附近没有安全落点')
}
function clearWorld(){rideStories.end();scenes.reset();field.stop();rummage=null;handoff.clear();director.reset();roadsideFX.restore();streetPhysics.restore();
 restoreWalls(blocks);shot='';nextShot=0
 for(const v of fleet.splice(10)){if(v.reBike||v.name==='巡逻警车')v.root.visible=false;else traffic.push(v)}
 slots.length=10
 for(const k of Object.keys(life))delete life[k]
 Object.assign(life,structuredClone(defaults),{issued:0,bindings:[]},{photos:[],birdPhotos:[],medals:{},done:{}})
 for(const v of fleet){v.damage=0;v.taken=false;v.wreck=v.burning=false;deform(v)}
 for(const o of catList){o.follow=o.scared=0;o.root.position.set(o.x,0,o.z)}
 for(const o of staff){o.restUntil=null;o.roundIndex=1%o.round.length;o.p.root.position.copy(o.home)}
 for(const o of folks){o.watch=null;o.pendingDt=o.angry=o.down=o.stun=o.pause=o.until=0;o.emotion='平静';o.reportedAt=0}
 for(const o of traffic){o.wreck=o.burning=false;o.damage=0;deform(o)}
 autosave=0;checking=0
 reset()
}
function newRun(){
 if((begun||read('slot',''))&&!confirm('新游戏将替换自动存档。手动存档保留，确定继续？'))return
 clearWorld();time=weather=style=bonus=best=0;cash=120;owned=[0];nextWeather=155;repaint();paintJacket();start();writeSave()
}
function diary(dt){
 contact.give();re.collect();if(life.tea>0)life.tea=Math.max(0,life.tea-dt)
 life.seconds=(life.seconds||0)+dt;life.peak=Math.max(life.peak||0,stars())
 life.top=Math.max(life.top||0,Math.abs(riding?.speed||0)*3.6)
 checking-=dt;if(checking<=0||autosave>=60){checking=.4;award()}
}
function snapshot(){
 const el=document.createElement('canvas');el.width=320;el.height=180
 el.getContext('2d').drawImage(r.domElement,0,0,320,180)
 shot=el.toDataURL('image/jpeg',.69)
}

function complete(id){
 life.done??={};life.done[id]=1;autosave=61
}
const roadsideFX=roadside(obstacles,fx)
const streetPhysics=movableWorld(obstacles,fx,bakeShadows,
 (x,z,r)=>!within(x,z,campus)||blocks.some(b=>!b.gone&&x>=b.l-r&&x<=b.h+r&&z>=b.u-r&&z<=b.b+r&&within(x,z,b.p,r)),
 (kind,speed)=>materialHit(({bench:'hit_tree_mid',bin:'bounce_small',tree:'hit_tree_mid',bush:'hit_bush',locker:'crumple_mid'})[kind]||'hit_post',Math.min(.58,speed*.03)))
let bagOpen=false
function around(dt,lines){
 if(contact.hint())lines.push(contact.hint())
 if(life.lowG>time)lines.push('低重力　'+Math.ceil(life.lowG-time)+' s')
 if(life.skyQueue?.length)lines.push('奇遇奖励待领取 · 腾出背包位置')
 if(life.tea>0)lines.push('珍珠奶茶　'+Math.ceil(life.tea)+' s')
 if(life.milkDue>0)lines.push('奶茶待领取 ×'+life.milkDue+' · 腾出背包后自动领取')
 if(room<0&&roomNear()>=0&&!life.visited.includes(roomNear()))lines.push('首次探索 · 主线进度与奖金')
 
 
 if(caught>0)lines.push('逮捕倒计时 '+Math.max(0,2.9-caught).toFixed(1)+'s · 拉开距离')
 bagUI()
}
import {inventory,canTake,layout} from './inventory.js'
const tossed=[]
function toss(p,range,force){
 streetPhysics.pulse(p,range,force)
 for(const o of [...fleet,...folks]){
  const obj=o.root||o.p.root
  if(!obj.visible||o===riding||obj===contact.lifting||o.dead||o.scripted||o.down||dist(obj.position,p)>range||tossed.some(x=>x.obj===obj))continue
  tossed.push({obj,t:0,height:force*.4})
 }
}
function gravityStep(dt){
 for(let i=tossed.length-1;i>=0;i--){
  const a=tossed[i]
  a.t=Math.min(1,a.t+dt/1.85)
  a.obj.position.y=4*a.t*(1-a.t)*a.height
  if(a.t>=1)tossed.splice(i,1)
 }
}
import {issueWeapons} from './inventory.js'
function equip(g){
 if(!life.bag.includes(equipment[g])||g>unlock()||riding||room>=0||transition)return false
 const n=g===weapon?0:g
 handoff.clear();combat.reset();punch=0;weapon=n;firing=false;reload=reloading=0;notify(equipment[n]);if(n&&!ammo[n])reloadGun()
 return true
}
function quickUse(n,slot){
 if(foods[n]||n==='饭团'||n==='珍珠奶茶'){
  if(riding||film||transition||field.special||!life.bag.includes(n))return false
  if(handoff.held?.name===n&&handoff.held.slot===slot){handoff.clear();return true}
  firing=false;weapon=reload=reloading=punch=0;combat.reset();lens.release()
  handoff.play('hold',n,{slot})
  return true
 }
 return useNow(n)
}
function eatHeld(){
 const held=handoff.held
 if(!held)return
 const {name,slot}=held,slots=layout(life)
 if(slots[slot]?.[0]!==name){handoff.clear();return}
 if(--slots[slot][1]===0)slots[slot]=null
 useNow(name);firing=false;hud()
}
function useNow(n){
 if(equipment.indexOf(n)>0)return equip(equipment.indexOf(n))
 if(foods[n])return consume(n)
 if(books[n]&&life.bag.includes(n)){handoff.play('show',n);notify(books[n]);return true}
 if(stationery.includes(n))return false
 if(n==='异常曝光的照片'||n==='不属于地球的金属')return false
 if(n==='未知立方体'||n==='重力发生器'){
  if(room>=0||riding||transition||seat||!life.bag.includes(n)){notify('步行到室外使用');return false}
  const cube=n==='未知立方体',key=cube?'cubeAt':'pulseAt'
  if(life[key]>time){notify('冷却中 · '+Math.ceil(life[key]-time)+' 秒');return false}
  handoff.play('show',n);life[key]=time+(cube?180:30)
  if(cube){life.lowG=time+15;streetPhysics.pulse(player,9,1)}
  else{toss(player,13,14);shake(.25)}
  fx.burst(player,'impact');beep(83,.9);notify(n+' · 已激活');return true
 }
 if(n==='珍珠奶茶'){
  const i=life.bag.indexOf(n);if(i<0)return false
  life.bag.splice(i,1);life.hp=Math.min(100,life.hp+30);life.energy=100;life.tea=60
  handoff.play('eat',n);re.sip();notify('珍珠奶茶 · 体力充满，60 秒内跑步消耗减半');return true
 }
 if(n==='饭团')useItem(true)
 else{notify(n==='猫粮'?'靠近猫按 E 喂食':'东门回收站按 E 出售');return false}
 return true
}
const pack=inventory($('pack'),life,{transfer:(store,n)=>{if(store&&equipment[weapon]===n){weapon=reload=reloading=0;firing=false}handoff.play(store?'give':'receive',n);writeSave()},discard:n=>handoff.play('drop',n),unlock,equipment,active:()=>weapon,use:quickUse,close(){
 bagOpen=false;bagUI();lock()
}})
function bagUI(){
 issueWeapons(life,unlock(),notify)
 if(weapon&&!life.bag.includes(equipment[weapon])){weapon=reload=reloading=0;firing=false}
 const el=$('pack')
 el.hidden=atlas||phone||!!film||!bagOpen&&(!!riding||room>=0)
 if(!el.hidden||!bagOpen)pack.paint(bagOpen)
}
function packKey(k){pack.key(k)}

import {playground} from './playground.js'
const challenge=playground(life,notify,blocked,(score,record)=>{
 best=record;life.lapChat=score;cash+=60;complete(21);beep(790,.18);autosave=61
})
reset()
function control(dt){
 if(rideStories.locked)return
 if(field.fishing.active)return
 if(contact.locked())return
 if(seat){
  angle+=wrap(seat.yaw-angle)*(1-Math.exp(-dt*13))
  hero.root.rotation.y=-angle
  if(heat||keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD)seat.leaving=true
  if(sitPose(seat,hero,dt,time))seat=null
  return
 }
 if(vault){
  if(vaultStep(vault,hero,dt)){vault=null;landing=.11;stride=0;materialHit('hit_ground_soft',.32)}
  return
 }
 let key=k=>keys[k]?1:0,f=key('KeyW')-key('KeyS'),d=key('KeyD')-key('KeyA'),run=sprintHeld()
 f=outing.input(riding,f,d,key('Space'))
 if(riding){
  let o=riding,p=o.root.position,brake=key('Space')
  const old=o.yaw
  if(o.wreck||o.disabledUntil>time){o.speed=0;return}
  drive(o,dt,f,d,brake,surface.rain.value>.25,paved)
  if(first&&look>0)camYaw+=wrap(o.yaw-old)
  let dir=forward(o.yaw),q=p.clone().addScaledVector(dir,dt*o.speed).addScaledVector(forward(o.yaw+pi/2),dt*o.slide)
  if(!(o.air&&p.y>2)){
   const probe=q.clone().addScaledVector(dir,(o.speed<0?-1:1)*(o.bike?.6:1.21))
   if(p.y<1.1)streetPhysics.hit(q,o,dir,dt)
   roadsideFX.hit(probe,o,dir);roadsideFX.hit(q,o,dir)
   if(re.contact(probe,o)){o.speed*=.35;fx.burst(probe,'impact');impact=.21}
   const collider=patrol.collision(probe.x,probe.z,o.bike?.36:.94,o)
   if(collider?.box&&!o.bike&&Math.abs(o.speed)>10){
    const firstBreak=patrol.gates.find(g=>g.bars.includes(collider))
    if(!firstBreak.bars.some(b=>b.broken)){life.broken=1;live.event('gates','目标冲开封锁线');headline('冲破路障')}
    for(const b of firstBreak.bars)if(Math.abs(b.j-collider.j)<=1)b.broken=true
    fx.burst(probe,'impact');sample('impactMetal_heavy_000',.52);impact=.27;o.speed*=.68;vehicleHit(o,5)
   }else if(collider?.root&&Math.abs(o.speed)>4&&time-(o.lastBump??-1)>.65){
    vehicleHit(collider,Math.ceil(Math.abs(o.speed)*1.65));if(heat<5)crime(1)
   }
  }
  if(!(o.air&&p.y>2)&&((o.bike?[-.6,.6]:[-1.21,0,1.21]).some(l=>blocked(q.x+l*dir.x,q.z+l*dir.z,o.bike?.36:.91,o,true))||traffic.some(v=>dist(q,v.root.position)<2.8&&dist(q,v.root.position)<dist(p,v.root.position)))){
if(damageAt(o.speed)&&time-(o.lastBump??-1)>.65){o.lastBump=time;impact=Math.min(.33,Math.abs(o.speed)*.017);if(!collisionAudio(o.speed))sound?.space.crash(Math.abs(o.speed),Math.abs(o.speed)>18);const end=o.speed>0?-1:1
 const side=forward(o.yaw+pi/2),nose=q.clone().addScaledVector(dir,-end*1.86)
 const touch=[-1,1].filter(k=>blocked(nose.x+side.x*k*.79,nose.z+side.z*k*.79,.35,o,true))
 fx.burst(nose.clone().add(new V(0,.86,0)),Math.abs(o.speed)>18?'glass':'impact')
 const lateral=touch.length===1?touch[0]*.8:clamp(o.slide*.2,-.72,.72)
 o.crumple={x:0,speed:Math.min(26,Math.abs(o.speed))}
 o.impacts??=[];o.impacts.push([lateral,end*2,damageAt(o.speed)*1.55]);if(o.impacts.length>8)o.impacts.shift()
 o.damage=clamp((o.damage||0)+damageAt(o.speed),0,100);if(Math.abs(o.speed)>11)harm(Math.abs(o.speed)-11);notify('碰撞 · 耐久 −'+damageAt(o.speed)+'　剩余 '+(100-o.damage)+'%');beep(96,.13)}
   o.slide=0
   const slideTo=[pt(q.x,p.z),pt(p.x,q.z)].sort((a,b)=>dist(b,p)-dist(a,p)).find(v=>dist(v,p)>dist(q,p)*.42&&!traffic.some(t=>dist(v,t.root.position)<2.8)&&[-1.21,0,1.21].every(l=>!blocked(v.x+l*dir.x,v.z+l*dir.z,o.bike?.36:.91,o,true)))
   if(slideTo&&[-1.21,0,1.21].every(k=>!blocked(slideTo.x+k*sin(old),slideTo.z-k*cos(old),o.bike?.36:.91,o,true))){p.x=slideTo.x;p.z=slideTo.z;o.speed*=.96}
   else o.speed*=-.12;
   o.yaw=old;for(let w of o.wheels)w.spring=-.88
  }else{outing.advance(q,o,dist(q,p));p.copy(q)}
  o.root.rotation.y=-o.yaw;o.body.rotation.z=o.bank;o.body.rotation.x=o.tilt;compression(o,dt)
  if(o.brakes)o.brakes.emissiveIntensity=brake||f*o.speed<0?3:.24
  o.wheels.forEach(w=>w.rotation.x-=dt*o.speed/.357)
  player.copy(p);if(o.bike){hero.root.rotation.y=-o.yaw;step+=dt*o.speed;hero.pose(step,o.top===8?1:0,false,true)}
  if(look<=0)camYaw+=wrap(o.yaw+Math.atan2(o.slide,Math.max(5,Math.abs(o.speed)))*.38-camYaw)*(1-Math.exp(-dt*(first?16:5.1+Math.abs(o.speed)*.11)))
 }else{
  let dir=forward(camYaw).multiplyScalar(f).addScaledVector(forward(camYaw+pi/2),d).normalize()
  run=run&&(!winded&&life.energy>1||life.effects?.耐力?.value>0)
  if(run){quiet=false}
  let speed=quiet?1.32:run?(bonus>0||life.effects?.疾跑?9:7):3.65,prev=player.clone()
  velocity.lerp(dir.multiplyScalar(speed),1-Math.exp(-dt*(player.y?3.7:d||f?12:17)))

  const dx=velocity.x*dt,dz=velocity.z*dt
  if(!blocked(player.x+dx,player.z,.29,null,true))player.x+=dx;else velocity.x=0
  if(!blocked(player.x,player.z+dz,.29,null,true))player.z+=dz;else velocity.z=0
  jumpQueue=Math.max(0,jumpQueue-dt)
  vy-=(life.lowG>time?7:20)*dt;player.y=Math.max(0,player.y+vy*dt)
  if(!player.y){if(vy< -3){landing=.13;sound?.hit(350,.24,.64)}vy=0
   if(jumpQueue>0){jumpQueue=0;vy=7.1}
  }
  let moved=Math.hypot(player.x-prev.x,player.z-prev.z),lastStep=step
  cash+=outing.advance(player,null,moved)
  stride=ease(stride,Math.min(1,moved/dt/5.7),15,dt)
  if(!player.y)step+=moved*(quiet?3.9:2.58-.62*stride)
  if(!player.y&&Math.floor(lastStep/pi)!==Math.floor(step/pi)){
   const hard=paved(player.x,player.z),power=quiet?.08:.19+.13*stride
   if(!stepSound(hard?'concrete':'grass',power*1.36))sound?.hit(hard?620+Math.random()*120:1180+Math.random()*360,hard?.11:.17,power)
   if(surface.drops>.18)sound?.hit(3300,.14,power*.35)
  }
  const facing=weapon||punch||lens.held||first
  if(!facing&&moved>.00001)angle+=wrap(Math.atan2(velocity.x,-velocity.z)-angle)*(1-Math.exp(-dt*15))
  if(facing)angle+=wrap(camYaw-angle)*(1-Math.exp(-dt*24))
  const bearing=moved>.00001?Math.atan2(player.x-prev.x,prev.z-player.z)-angle:0
  airBlend=ease(airBlend,player.y>0?1:0,player.y?19:25,dt)
  hero.root.rotation.y=-angle
  hero.pose(step,stride,player.y>0,false,time,landing,0,cos(bearing),sin(bearing),airBlend,vy)

 }
}
const checkpoint=new T.Group();s.add(checkpoint)
const glow=new T.MeshBasicMaterial({color:0xffb530,transparent:true,opacity:.68,side:T.DoubleSide})
const hoop=new T.Mesh(new T.TorusGeometry(3.4,.135,8,48),glow);hoop.rotation.x=pi/2;hoop.position.y=.14;checkpoint.add(hoop)
const beacon=new T.Mesh(new T.OctahedronGeometry(.75),glow);checkpoint.add(beacon)
function goal(){return rideStories.goal||challenge.target||marker}
function progress(dt){
 let target=goal()
 if(!rideStories.goal&&!challenge.active&&target&&dist(target,pos())<3){notify('已到达标记地点');marker=null}
 target=goal();checkpoint.visible=!challenge.active&&!!target&&!doors.some(d=>dist(d.p,target)<1)
 if(target){checkpoint.position.copy(target);beacon.position.y=3.3+.25*sin(time*3);beacon.rotation.y=time*2}
}
const cast=new T.Raycaster(),wallDistance=cameraGrid(T,walls)
function camera(dt=.016){
 const speed=Math.abs(riding?.speed||0)
 if(first||riding||!begun)followHeight=null
 lens.advance(dt,walkInput())
 const focus=riding?0:lens.focus
 const seated=seat?.blend||0
 const target=(first?69:58+Math.min(10,speed*.46)*budget.zoom+(!riding?stride*3*budget.sway:0))-focus*(first?24:16)-seated*3
 c.fov=ease(c.fov,target,focus>.01?12:6,dt);c.updateProjectionMatrix()
 boom=ease(boom,(riding?.tilt||0)*7,5,dt)

 dash(!rideStories.locked&&first&&riding&&!riding.bike&&!riding.air&&!riding.bus?riding:null,weather,time)

 if(!begun){
  c.position.set(123.5+sin(performance.now()*.00019)*4,3.4+cos(performance.now()*.0002),39.2);c.lookAt(128,1.1,29)
 }else{
  hero.root.visible=!first&&(!riding||!!riding.bike)
  if(first){
   c.position.copy(pos()).addScaledVector(forward(riding?riding.yaw:camYaw),riding&&!riding.bike?2.36:.12)
   c.position.y+=(riding?.bus?2.12:1.62)-landing-.34*seated+(!riding?.024*budget.sway*stride*sin(step*2)*(1-focus):0)
   c.rotation.order='YXZ';c.rotation.set(-pitch,-camYaw,0)
  }else{
  let aim=pos().clone();aim.y+=(riding?1.16:1.61)-landing-.31*seated+.19*focus
  // Smooth vertical movement before collision probes so walls still retract the camera immediately.
  if(!riding){
   const h=aim.y
   if(followHeight===null||Math.abs(h-followHeight)>1.7)followHeight=h
   followHeight=ease(followHeight,h,focus>.1?24:11,dt)
   aim.y=clamp(followHeight,h-.36,h+.32)
  }
  let length=riding?nearCam?4.6:7.6:lens.place(aim,camYaw,cast,wallDistance,!!weapon)
  let offset=forward(camYaw).multiplyScalar(-cos(pitch));offset.y=sin(pitch)
  length+=boom*budget.sway+speed*.026*budget.zoom;cast.set(aim,offset);cast.far=length+.2
  const hit=wallDistance(cast.ray,cast.far)
  if(!riding){
   length=lens.limit(aim,offset,camYaw,length,cast,wallDistance)
   if(length<.86||aim.distanceToSquared(player.clone().setY(aim.y))<.16)hero.root.visible=false
  }else if(hit<cast.far)length=Math.max(.48,hit-.2)
  camDistance=Math.min(length,ease(camDistance,length,focus>.01?11:5.5,dt));length=camDistance
  // Raise the sightline without dragging the chase camera through the ground.
  if(pitch<0)length=Math.min(length,(aim.y-.42)/Math.max(.01,-sin(pitch)))
  c.position.copy(aim).addScaledVector(offset,length);c.position.y=Math.max(.42,c.position.y)
  if(pitch<0){
   c.rotation.order='YXZ';c.rotation.set(-pitch,-camYaw,0)
   const weight=clamp(-pitch*5,0,1),soft=c.quaternion.clone()
   c.lookAt(aim.addScaledVector(forward(camYaw),riding?2.9:.75));c.quaternion.slerp(soft,weight)
   if(!riding&&pitch<-.92)hero.root.visible=false
  }else c.lookAt(aim.addScaledVector(forward(camYaw),riding?2.9:.75))
 }
 }
 if(!riding&&weapon)c.rotateX(combat.kick*budget.shake)
 if(impact>.002){c.position.y+=sin(time*91)*impact*budget.shake*.4;c.rotateZ(impact*budget.shake*.085*sin(time*61))}
 sky.position.copy(c.position);sun.target.position.copy(pos())
 lighting(pos(),time,weather,contact.power());budget.shadow(pos(),speed)
}
let ctx
function audio(){
 if(!ctx&&window.AudioContext){
 ctx=new AudioContext();sound=ambience(ctx);
 }
 if(ctx){guns.init(ctx);loadFoley(ctx,sound.fx)}
 ctx?.resume()
}
function beep(freq,duration){
 if(!ctx)return
 let osc=ctx.createOscillator(),g=ctx.createGain();osc.frequency.value=freq;osc.connect(g).connect(sound.fx)
 g.gain.setValueAtTime(.23,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration)
 osc.start();osc.stop(ctx.currentTime+duration)
}
const radar=$('radar'),g=radar.getContext('2d'),base=canvas(1520)
base.scale(2,2);base.translate(380,380)
base.fillStyle='#18323a';base.fillRect(-380,-380,760,760)
path(base,campus);base.fillStyle='#405d52';base.fill()
for(let o of data.sports){path(base,o.g[0]);base.fillStyle=o.t.sport==='athletics'?'#a86f56':'#649763';base.fill()}
for(let road of data.roads)for(let p of road.g){path(base,p);base.strokeStyle='#b5c2ac';base.lineWidth=+road.t.width||3;base.stroke()}
for(let b of blocks){path(base,b.p);base.fillStyle='#798e8e';base.fill();base.strokeStyle='#a3b7b1';base.lineWidth=1;base.stroke()}
function dot(p,r,col){g.beginPath();g.arc(p.x,p.z,r,0,pi*2);g.fillStyle=col;g.fill()}

import {guidance} from './guidance.js'
let pendingPhoto=''
import {network} from './routing.js'
import {arcade,list} from './arcade.js'
const gallery=arcade(life,()=>{
 active=false;keys={};firing=false;lens.release();stopHorn();$('hud').hidden=true;document.exitPointerLock?.()
},()=>{active=true;$('hud').hidden=false;writeSave();lock()},dayNumber,n=>cash+=n,item=>{
 cash+=30
 const fits=canTake(life,item)
 if(fits)life.bag.push(item);else cash+=10
 writeSave()
 return fits?item+' ×1　＋ ¥30':'背包已满，物品折现　共 ¥40'
})
let catCooldown=0
function catAction(button){
 if(time<catCooldown)return
 catCooldown=time+.45
 sound?.call(0,.053,true)
 if(!button){for(const o of folks)if(!o.down&&o.p.root.visible&&dist(o.p.root.position,player)<6){o.pause=1;o.watch=null;o.p.root.lookAt(player);o.p.root.rotateY(Math.PI)};return}
 startle(folks,player,2.8,time,null,occluded)
 velocity.addScaledVector(forward(camYaw),3)
 notify('挥爪！')
}
const arcSites=[]
const anchors=[[139,46],[29,-143],[148,-206],[128,14],[-40,102],[155,123],[-108,52],[0,-184],[-55,-59],[-141,-92],[119,197],[178,-70],[35,156],[-156,160],[56,-191]]
const stamps=['🎯','🥏','🎳','⇦ ⇧ ⇩ ⇨','◎','🧸','▦','🚀','🎨','▥','🐹','🏍️','⚡','🫧','🐈']
for(const [i,[x,z]] of anchors.entries()){
 const [key,label]=list[i]
 const p=new V(),n=new V()
 // Prefer long blank sections of a facade. Keep the access apron and doors clear.
 const candidates=[]
 for(const b of blocks)for(let k=0;k<b.p.length;k++){
  const [ax,az]=b.p[k],[bx,bz]=b.p[(k+1)%b.p.length],len=Math.hypot(bx-ax,bz-az)
  if(len<5)continue
  const ux=(bx-ax)/len,uz=(bz-az)/len
  for(let d=2;d<len-2;d+=2.4){
   const X=ax+d*ux,Z=az+d*uz,side=within(X+uz*.1,Z-ux*.1,b.p)?-1:1
   candidates.push({x:X+.88*uz*side,z:Z-.88*ux*side,nx:uz*side,nz:-ux*side,score:Math.hypot(x-X,z-Z)})
  }
 }
 const site=candidates.sort((a,b)=>a.score-b.score).find(q=>{
  p.set(q.x,0,q.z);n.set(q.nx,0,q.nz)
  if(arcSites.some(a=>dist(a.p,p)<21)||doors.some(a=>dist(a.p,p)<4.4))return false
  if(p.x>34&&p.x<126&&p.z>-153&&p.z<26)return false
  for(const reach of [0,1.55])for(const side of [-.61,0,.61]){
   const X=p.x+n.x*reach+n.z*side,Z=p.z+n.z*reach-n.x*side
   if(paved(X,Z)||blocked(X,Z,.42))return false
  }
  return true
 })
 if(!site)continue
 const m=group(s,p.x,0,p.z);m.rotation.y=Math.atan2(n.x,n.z)
 const accent=new T.Color().setHSL(i*.618%1,.85,.58).getHex()
 block(m,0,.035,.42,1.75,.07,2.1,0x555c60)
 block(m,0,2.37,0,1.85,.1,1.62,0x25374a)
 block(m,0,2.32,.79,1.85,.08,.08,accent)
 for(const side of [-1,1])block(m,.81*side,1.16,-.59,.08,2.32,.08,0x25374a)
 block(m,0,.91,0,1.16,1.82,.79,0x183151)
 block(m,0,.96,.49,1.15,.12,.4,accent)
 block(m,-.32,1.1,.55,.07,.19,.07,0xffce51)
 for(let j=0;j<3;j++)block(m,.1+j*.15,1.04,.55,.09,.06,.09,0xffde77)
 block(m,0,1.98,0,1.21,.32,.84,accent)
 const g=canvas(512);g.canvas.height=512
 g.fillStyle='#102237';g.fillRect(0,0,512,512);g.textAlign='center'
 const tint='#'+accent.toString(16).padStart(6,'0')
 g.fillStyle=tint;g.font='bold 40px monospace';g.fillText('JD  /  ARCADE   '+String(i+1).padStart(2,'0'),256,62)
 for(let j=0;j<24;j++){g.fillRect(j*113%512,85+j*47%310,5,5)}
 g.font='200px "Segoe UI Emoji", sans-serif';g.fillText(stamps[i],256,320,475)
 g.fillStyle='white';g.font='bold 56px sans-serif';g.fillText('▶  PRESS  E',256,466)
 function panel(ctx,w,h,y,z){
  const sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(ctx)}));m.add(sign);sign.position.set(0,y,z)
 }
 panel(g,1.04,.72,1.41,.403)
 const top=canvas(512);top.canvas.height=128;top.fillStyle='#122739';top.fillRect(0,0,512,128);top.fillStyle='#fff';top.textAlign='center';top.font='900 88px sans-serif';top.fillText(label,256,96,485)
 panel(top,1.14,.27,1.98,.43)
 arcSites.push({p,key,label,n});obstacles.add([[p.x,p.z]],.55)
}
const guide=guidance({gate:challenge.gate,sites:arcSites,focusTargets,lockers,outing,directions:network(data.roads,roads),doors,depot,ramps,own,fleet,catList,resident,staff,jobs,cops,life,dist,pt,radar,g,near,closeTo,talker,roomNear,unlock,notify,
 availableSeat,benchAhead,flock,birdView,get:()=>({seat,held:handoff.held?.name,focused:lens.held,vault,winded,quiet,weather,night:surface.night.value,atlas,p:pos(),room,riding,target:goal(),combo,hp:life.hp,weapon,heat,firstView:first,time}),
 mark:p=>{marker=p;toggleMap()},reward:v=>cash+=v,capture:name=>{pendingPhoto=name;scenes.photo()},redraw:drawMap})
function drawMap(){
 const p=pos(),scale=atlas?1:3.6
 const width=atlas?760:1144
 if(radar.width!==width)radar.width=width
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#18323a';g.fillRect(0,0,width,760)
 g.translate(width/2,380);g.scale(scale,scale);if(!atlas)g.translate(-p.x,-p.z)
 g.drawImage(base.canvas,-380,-380,760,760)
 if(atlas){
  g.font='bold 14px Microsoft YaHei';g.textAlign='center';g.fillStyle='#fff'
  for(let [label,x,z] of [['北门',-140,-293],['联合图书馆',-143,-49],['田径场',80,-60],['东门',215,91],['大礼堂',65,233],['第一教学楼',-53,126],['宿舍区',178,-32],['体育馆',87,-185],['第一食堂',164,-239],['第二食堂',-59,220]])g.fillText(label,x,z)
 }
 for(const gate of patrol.gates)if(gate.root.visible&&!gate.bars.some(b=>b.broken)){
  const q=gate.root.position;g.save();g.translate(q.x,q.z);g.rotate(-gate.root.rotation.y);g.fillStyle='#ff4e21';g.fillRect(-6,-1.35,12,2.7);g.restore()
 }
 if(heat)patrolMap(g,cops,time)
 const highlights=[...points(),...re.points(),...contact.points()]
 if(heat===5&&!aerial.down&&heli.root.visible)highlights.push(['空',heli.root.position])
 guide.draw(highlights)

 if(goal()){
  let t=goal().clone()
  if(!atlas)t.sub(p).clampLength(0,95).add(p)
  dot(t,11/Math.sqrt(scale),'#ffa724');dot(t,4/Math.sqrt(scale),'#fff3be')
 }
 g.translate(p.x,p.z);g.rotate(riding?riding.yaw:camYaw)
 let k=atlas?1:1.9/scale;g.scale(k,k)
 path(g,[[0,-16],[-11,12],[0,7],[11,12],[0,-16]]);g.fillStyle='white';g.fill();g.strokeStyle='#11242c';g.lineWidth=2;g.stroke()
}
const showWanted=wantedDisplay($('wanted'))
function hud(){
 drawMap()
 const hp=clamp(Math.ceil(life.hp),0,100)
 $('cash').dataset.risk=hp<=25?'low':hp<=50?'warn':'ok'
 $('boosts').innerHTML=effectsHUD(life)
 $('hpNum').textContent=hp
 $('hpTrack').setAttribute('aria-valuenow',hp)
 for(const bar of $('hpTrack').children)bar.style.transform='scaleX('+hp/100+')'
 $('energyBar').style.setProperty('--energy',clamp(life.energy,0,100)+'%')
 $('funds').textContent='¥ '+cash+'　'+skyNames[weather]
 $('equipped').textContent=riding?riding.name:handoff.held?.name||equipment[weapon]
 $('roamStatus').textContent=outing.label()
 $('magazine').hidden=!weapon||!!riding&&weapon>3
 $('magazine').textContent=ammo[weapon]+' / '+capacity[weapon]+(reload?'　换弹 '+reload.toFixed(1)+'s':riding?'　自动换弹':'　R 换弹')
 showWanted(stars(),cops,caught,escape,atlas||phone||film,airborneSight)
 $('radar').hidden=room>=0
 if(room>=0){
  $('where').textContent=doors[room].name;$('goal').textContent=''
  $('speed').textContent='';guide.tips();return
 }
 const p=pos(),close=near(),target=goal()
 let minutes=Math.floor(8*60+time*1.5)%1440
 $('time').textContent='JIADING  /  '+String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
 let nearest=blocks.filter(x=>x.name).reduce((a,b)=>dist(p,a.center)<dist(p,b.center)?a:b)
 $('where').textContent=p.x>30&&p.x<136&&p.z>-157&&p.z<57?'田径场':nearest.name+'附近'
 $('goal').textContent=!atlas&&target?'◆ '+Math.round(dist(p,target))+' m':''
 guide.tips()
 $('speed').innerHTML=riding?riding.name+'　'+(riding.air?'飞行':riding.speed<-.1?'R':Math.abs(riding.speed)<.12?'N':'D'+(1+Math.floor(Math.abs(riding.speed)/7)))+'　'+(100-(riding.damage||0))+'%<br><strong>'+Math.round(Math.abs(riding.speed)*3.6)+'</strong> km/h':''

}
function lock(){filter.reset();
 if(!active||phone||atlas||document.pointerLockElement)return
 try{$('world').requestPointerLock?.()?.catch(()=>{})}catch{}
}
const enterScreen=screenMode($('autoFull'),notify)
function start(){
 begun=active=true;atlas=false;keys={};drag=null;lookReady=false;$('hud').className='';$('hud').hidden=false;$('home').hidden=true
 lock();enterScreen()
 audio();hud()
}
function pause(){field.station.stop();field.fishing.press(false);bagOpen=false;lens.release();street.clear();voices.clear();writeSave();phone=false;$('phone').hidden=true;filter.reset();
 active=false;keys={};atlas=false;drag=null;lookReady=false;$('home').hidden=false;$('hud').hidden=true;$('restart').hidden=false
 $('start').innerHTML='继续漫游<b>↗</b>';document.exitPointerLock?.();ctx?.suspend()
}
$('start').onclick=start
$('help').onclick=()=>{$('controls').hidden=!$('controls').hidden;$('help').innerHTML='操作与设置<b>'+($('controls').hidden?'＋':'−')+'</b>'}
$('restart').onclick=newRun
$('fresh').onclick=newRun
archive({main:progressOf,all:medals,life,played:()=>begun,save:writeSave,load:loadSave})
if(read('slot','')){$('start').innerHTML='继续游戏<b>↗</b>';$('start').onclick=()=>begun?start():loadSave()}

document.onpointerlockchange=()=>{firing=false;filter.reset();lookReady=false;drag=null;if(active&&!atlas&&!phone&&!bagOpen&&!document.pointerLockElement)pause()}
document.onfullscreenchange=()=>{filter.reset();if(active&&!document.fullscreenElement)pause()}
onblur=()=>{if(active)pause()}
$('world').onclick=()=>{if(active&&!atlas&&!phone&&!bagOpen&&!document.pointerLockElement)lock()}
$('world').onmousedown=e=>{if(active&&!atlas&&!phone&&!bagOpen&&!document.pointerLockElement&&e.button===0)drag={x:e.clientX,y:e.clientY}}
function walkInput(){return !field.special&&!bagOpen&&active&&!atlas&&!phone&&!film&&!riding&&!transition&&room<0}
$('world').oncontextmenu=e=>e.preventDefault()
$('world').addEventListener('mousedown',e=>{if(e.button===2&&walkInput()){lens.press();hud()}})
$('world').addEventListener('wheel',e=>{
 if(!walkInput()||first||e.ctrlKey)return
 e.preventDefault();lens.scroll(e.deltaY)
},{passive:false})
onmouseup=e=>{if(e.button===0){field.fishing.press(false);drag=null;firing=false};if(e.button===2){stopHorn();lens.release()}}
onmousemove=e=>{
 if(!active||bagOpen||atlas||phone||room>=0||film)return
 let dx,dy
 if(document.pointerLockElement){
  // 进入指针锁定后的首个事件可能带着锁定前的光标位移，先丢弃。
  if(!lookReady){lookReady=true;return}
  dx=e.movementX;dy=e.movementY
 }else{
  // 浏览器拒绝指针锁定时，用真实光标位置差来拖动视角，避免 movement 字段跳动。
  if(!(e.buttons&1)){drag=null;return}
  if(!drag){drag={x:e.clientX,y:e.clientY};return}
  dx=e.clientX-drag.x;dy=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY}
 }
 filter.add(dx,dy,Number($('sens').value)*(1-.43*lens.focus))
}
function toggleMap(){lens.release();
 atlas=!atlas;keys={};$('hud').hidden=false;$('hud').classList.toggle('big',atlas)
 if(atlas)document.exitPointerLock?.();else lock()
 hud()
}
radar.oncontextmenu=e=>{e.preventDefault();marker=null;hud()}
radar.onclick=e=>{
 if(!atlas)return
 let x=e.offsetX*760/radar.clientWidth-380,z=e.offsetY*760/radar.clientHeight-380
 if(!within(x,z,campus))return
 for(let i=0;i<=60;i++)for(let j=0;j<24;j++){
  let u=x+i*cos(j*pi/12),v=z+i*sin(j*pi/12)
  if(!blocked(u,v,.32)){marker=pt(u,v);toggleMap();notify('已标记目的地');return}
 }
}
onkeyup=e=>{keys[e.code]=false}
onkeydown=e=>{
 if(!active||film)return
 if(rideStories.active&&!atlas&&!phone&&!bagOpen&&e.code!=='Escape'){
  if(e.code==='KeyE'&&rideStories.touch&&!e.repeat){e.preventDefault();rideStories.touch.run();return}
  if(rideStories.locked||(['chase','follow'].includes(rideStories.active.phase)&&e.code==='KeyF')){e.preventDefault();return}
 }
 if(contact.locked()&&e.code!=='Escape')return
 const tab=e.code==='Tab',back=e.code==='Escape'||tab&&(atlas||phone)
 if((back||tab)&&!e.isComposing&&!e.altKey&&!e.ctrlKey&&!e.metaKey)e.preventDefault()
 if(e.repeat||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return
 let k=back?'Escape':e.code
 if(field.fishing.active&&k!=='Escape'){
  if(k==='KeyF'){field.stop();hud()}
  e.preventDefault();return
 }
 if(field.cat&&k!=='Escape'&&!['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','Space'].includes(k))return
 if(vault&&k!=='Escape')return
 if(k==='KeyP'&&!atlas&&!bagOpen){togglePhone();return}
 if(phone){if(k==='Escape'){if(phonePage){phonePage='';showPhone()}else togglePhone()}return}
 if(bagOpen){e.preventDefault();if(tab){bagOpen=false;bagUI();lock()}else packKey(k);return}
 if(!atlas&&!transition&&tab){openBag();return}
 if(transition&&riding&&k==='KeyR'&&!atlas){
  for(const h of transition.v.hinges||[])h.rotation.y=0
  transition=null
 }
 if(transition&&k!=='Escape'){

  if(/^Key[WASD]$|^Shift|^Space$/.test(k))keys[k]=true
  return
 }
 if(!atlas&&k==='KeyE'&&scenes.touch){e.preventDefault();scenes.touch.run();hud();return}
 if(seat&&!atlas&&!['Escape','KeyM','KeyC','KeyK'].includes(k)){
  if(k==='Space')e.preventDefault()
  if(['KeyF','KeyW','KeyA','KeyD','KeyS','Space'].includes(k))seat.leaving=true
  return
 }
 if((k==='KeyF'||k==='KeyE')&&!atlas){
  e.preventDefault?.()
  if(room>=0){const t=indoorTargets()[k.slice(-1)];if(t)t.run();else if(k==='KeyE')notify('靠近设施互动，回到入口离开')}
  else if(riding&&k==='KeyF')board()
  else{
   const t=focusTargets()[k.slice(-1)]
   if(t)t.run()
  
   else if(!riding)notify(k==='KeyF'?'靠近载具或长椅':'靠近可互动目标')
  }
  hud();return
 }
 if(room>=0&&k!=='Escape'){keys[k]=true;return}
 if(k==='Escape'){if(atlas)toggleMap();else pause();return}
 if(k==='KeyM'){toggleMap();return}
 if(atlas)return
 if(k==='KeyR'){
  e.preventDefault?.()
  if(riding)unstuck(riding)
  else reloadGun()
  return
 }
 if(outing.keys(k,riding)){e.preventDefault();return}
 keys[k]=true
 if(k==='Space'){e.preventDefault();jumpOrVault()}
 if(k==='KeyO'&&!riding){quiet=!quiet;notify(quiet?'轻步 · 冲刺或 O 恢复':'正常步行')}
 if(k==='KeyK'){
  if(contact.photo())return
  if(lens.held&&!riding){
   scenes.photo();pendingPhoto='随拍-'+Date.now()
   $('flashShot').animate([{opacity:.7},{opacity:0}],{duration:260})
  }else guide.picture()
 }
 if(!riding&&/^Digit[1-5]$/.test(k)){
  const i=Number(k.at(-1))-1,g=pack.binding(i)
  if(!g){
   const item=layout(life)[i]
   return item?quickUse(item[0],i):notify('空快捷格 · Tab 配置')
  }
  equip(g)
 }
 
 if(k==='KeyC'){first=!first;pitch=.09;filter.reset()}

}
worldClick()
import {dispatchAudio} from './dispatch-audio.js'
let horn
function stopHorn(){
 if(!horn)return
 for(const node of horn.nodes)node.stop()
 horn=null
}
addEventListener('blur',stopHorn)
function honk(){
 if(horn||!ctx||!sound)return
 const gain=ctx.createGain();gain.gain.value=.11;gain.connect(sound.fx)
 const clip=riding.beacons&&dispatchAudio(ctx).clips.siren
 const nodes=clip?[ctx.createBufferSource()]:[ctx.createOscillator(),ctx.createOscillator()]
 nodes.forEach((n,i)=>{
  if(clip){n.buffer=clip;n.loop=true;gain.gain.value=.58}
  else {n.type='sawtooth';n.frequency.value=i?405:323}
  n.connect(gain);n.start();n.onended=()=>gain.disconnect()
 })
 horn={car:riding,nodes}
}
function worldClick(){ $('world').addEventListener('mousedown',e=>{
 if(active&&!atlas&&!phone&&!bagOpen&&!film&&!transition&&!rideStories.locked&&!contact.locked()&&(e.button===0||e.button===2)){
  if(field.cat){catAction(e.button);return}
  if(riding){
   if(e.button===2){honk();return}
   if(!weapon||weapon>3)weapon=[1,2,3].find(i=>i<=unlock()&&life.bag.includes(equipment[i]))||0
   if(!weapon)return notify('背包中没有可用的车载枪械')
   firing=true;strike();return
  }
 }
 if(!e.button&&active&&field.fishing.active){field.fishing.press(true);return}if(e.button||!active||atlas||phone||bagOpen||film||transition||rideStories.locked||contact.locked())return
 if(handoff.held){eatHeld();return}
 if(!handoff.eating&&document.pointerLockElement&&walkInput()){firing=true;strike()}}) }
let last=performance.now(),tick=0
let nextFeed=0
function frame(now){
 if(gallery.opened){last=now;requestAnimationFrame(frame);return}
 if(horn&&(horn.car!==riding||!active||atlas||phone||bagOpen||film||transition))stopHorn()
 const frameTime=(now-last)/1000,dt=combat.clock(clamp(frameTime,0,.1));last=now
 if(active&&!atlas&&!phone&&!film&&!bagOpen){
  time+=dt;look-=dt;autosave+=dt
  budget.step(frameTime,pos(),[...fleet,...traffic,...cops.map(u=>u.v)],surface.night.value)
  let [mx,my]=filter.take(dt)
  if(mx||my){camYaw+=mx;pitch=clamp(pitch+my,-1.54,1.14);look=1.6}
  if(room<0){
   director.step(dt,{p:pos(),car:riding,time,heat,race:challenge.active?1:-1,weather,film,busy:!!(scenes.active||rideStories.active||request.current)})
   driveTraffic(dt)
   if(transition)boarding(Math.min(.14,Math.max(dt,frameTime)));else physics.advance(dt,control)
   track(riding);impact*=Math.exp(-dt*9);landing*=Math.exp(-dt*14)
   progress(dt);simulation(dt);gunStep(dt);
   gravityStep(dt);if(contact.lift>0){hero.root.position.y=contact.lift;hero.root.visible=!contact.locked()||life.contact.t<4}
   chaos.update(dt,time,vehicles());if(!film)wanted(dt)
  }
  checkBoundary(dt);cleanBodies(dt);checkEntrance();searchStep();field.step(dt);challenge.step(dt,time,riding,pos(),field.cat);rideStories.step(dt);scenes.step(dt)
  extras(dt)
  events(dt)
  diary(dt);if(autosave>=60&&!rideStories.locked){if(!writeSave())notify('自动保存失败 · 检查存储空间');autosave=0}
  if(tick%6===0)for(let d of doors)d.tag.visible=dist(pos(),d.p)<60
  if((toast-=dt)<=0)$('toast').textContent=''
  if(tick++%4===0)hud()
 }
 if(!begun||active&&!atlas&&!phone){
  if(!begun)for(let o of walkers)o.p.root.position.copy(o.a).addScaledVector(o.d,o.t)
  if(film)tickFilm(dt);else{camera(dt);contact.camera()}












 }
 c.updateMatrixWorld()
 re.display(active?dt:0,active&&!atlas&&!phone&&!film&&!bagOpen&&room<0,first,angle)
 street.tick(pos());voices.step(Math.min(.1,frameTime),null,pos(),active&&!phone&&!atlas&&!film&&!bagOpen&&room<0&&(street.focus||re.talking()||!heat&&Math.abs(riding?.speed||0)<5),surface.drops>.18,surface.night.value>.5)
 contact.display(active&&!atlas&&!phone&&!bagOpen&&!film&&room<0)
 if(active&&!atlas&&!phone&&!bagOpen&&!film){
  scenes.caption();rideStories.display();hudBox.next(Math.min(.15,frameTime))
  if(!$('speech').hidden)$('reLine').hidden=true
  hudBox.arrange()
  if(!$('speech').hidden&&$('speech').style.visibility==='hidden'&&re.talking()){
   $('reLine').hidden=false;hudBox.arrange()
  }
 }
 if(sound){
  sound.field(time,pos(),camYaw,traffic,surface.night.value,surface.drops>.18,room)
  sound.levels(active&&!atlas&&!phone?Number($('vol').value):0,room>=0,first&&riding&&!riding.bike,+$('ambientVol').value,+$('trafficVol').value,+$('actionVol').value)
  sound.update(riding,surface.drops>.18,keys.KeyW,!!riding&&!paved(pos().x,pos().z),surface.wind.value)
  if(active&&!phone&&!atlas){
   const yaw=camYaw
   sound.space.update(time,room,pos(),yaw,cops,film?0:heat,occluded,folks,sound.hit,heli.root.visible&&!aerial.down?heli.root.position:null,live.craft.visible&&!live.offline?live.craft.position:null)
   sound.space.step(room,room>=0?inside.avatar.root.position:player,(f,d,v)=>{if(!stepSound(room===0?'wood':'concrete',v))sound.hit(f,d,v)})
  }

 }

 const gesture=handoff.sample(riding||film||!begun||contact.locked()||!!handoff.held&&(field.special||rideStories.locked||!life.bag.includes(handoff.held.name)))
 guns.view(!gesture&&!contact.locked()&&!riding&&!film&&room<0&&begun?weapon:0,first,dt,Math.max(0,punch/.32),reload?Math.sin(pi*reload/reloadTime[reloading]):0,{gesture,focus:lens.focus,hand,stage:combat.stage,punch,step,stride,time,color:outfits[style],show:!contact.locked()&&!riding&&!film&&room<0&&begun})
 $('pulse').style.opacity=active&&!phone&&!film?Math.max(flashing,heat?.19+.12*sin(time*9):0):0
 $('aim').classList.toggle('confirmed',combat.flash>0)
 $('aim').style.transform='scale('+(1+combat.bloom*.96+(weapon?stride*.32:0)-lens.focus*.19)+')'
 $('aim').hidden=field.special||!active||phone||atlas||room>=0||film||riding&&(!weapon||weapon>3)||bagOpen

 if(room>=0)inside.render(r,active&&!phone?keys:{},active&&!phone?dt:0,time,handoff.draw)
 else{
  handoff.draw(hero,s,first?guns.palm:null);field.draw(hero,camYaw,pitch,stride);scenes.draw();rideStories.draw()
  weatherFX(weather,clamp(ambient.intensity/1.65,0,1),pos(),active&&!phone&&!atlas?dt:0)
  shadowPass(hero.root,[...fleet,...traffic],folks)
  outing.lights(c,riding,time,dt,beep,active&&!atlas&&!phone&&!film)
  beams()
  const feed=$('feed')
  feed.hidden=!(live.watching||aerial.lost&&stars()===5)||!!film||atlas||phone||room>=0
  if(!feed.hidden&&aerial.lost){if(now>nextFeed){aerial.staticFrame(feed);nextFeed=now+70}}else if(!feed.hidden&&now>nextFeed){
   nextFeed=now+50
   const was=hero.root.visible,ratio=r.getPixelRatio(),view=r.getViewport(new T.Vector4()),clip=r.getScissor(new T.Vector4()),test=r.getScissorTest()
   const w=Math.min(384,r.domElement.width,Math.floor(r.domElement.height*16/9)),h=Math.floor(w*9/16)
   hero.root.visible=!riding||!!riding.bike;live.craft.visible=false
   r.setViewport(0,0,w/ratio,h/ratio);r.setScissor(0,0,w/ratio,h/ratio);r.setScissorTest(true)
   r.render(s,live.camera)
   feed.getContext('2d').drawImage(r.domElement,0,r.domElement.height-h,w,h,0,0,384,216)
   r.setViewport(view);r.setScissor(clip);r.setScissorTest(test)
   live.craft.visible=true;hero.root.visible=was
  }
  if(cinematic)post.draw(dt,surface.night.value);else r.render(s,c)
  budget.measure()
  if(active&&now>nextShot){nextShot=now+5000;snapshot()}
  if(pendingPhoto){
   const name=pendingPhoto;pendingPhoto=''
   r.domElement.toBlob(blob=>{if(!blob)return;const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='嘉定风云-'+name+'.jpg';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)},'image/jpeg',.94)
  }
 }
 scenes.finish();field.fishing.finish();handoff.finish()
 requestAnimationFrame(frame)
}
checkpoint.visible=false
requestAnimationFrame(frame)














for(const [button,page] of [['prefs','prefsPage'],['displayTab','displayPage'],['binds','bindPage']]){
 $(button).onclick=()=>{for(const id of ['prefsPage','displayPage','bindPage'])$(id).hidden=id!==page}
}



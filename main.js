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
import {benches} from './district.js'
import {daylight} from './atmosphere.js'
import {pets,streetLife,encounter} from './pedestrians.js'
const lighting=daylight()
let dodgeTime=0,dodgeAxis=new V(),sideStep=0,hand=0
import {jobs,service,taskPanel,progressOf,damageAt} from './campus-life.js'
import {deform,compression} from './bodywork.js'
import {T,s,c,r,surface,ambient,sun,sky,V,clamp,pi,data,trees,walls,$,canvas,tex,path} from './campus.js'
import {car,person} from './actors.js'

import {drive,ease,clock,streets} from './motion.js'
import {district,dashboard,roadMarks,furniture} from './district.js'
import {ambience} from './sound.js'
import {paintRoads,contact} from './avenue.js'
paintRoads();const shadowPass=contact()
const paved=streets(data.roads),physics=clock(),dash=dashboard(),track=roadMarks(),velocity=new V()
let transition=null,impact=0,sound,landing=0,stride=0,boom=0
const sin=Math.sin,cos=Math.cos,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),wrap=x=>Math.atan2(sin(x),cos(x))
const pt=(x,z)=>new V(x,0,z),forward=a=>pt(sin(a),-cos(a))
const hero=student(),player=hero.root.position
const fleet=[[131.5,32,0,0xffa818,'琥珀 GT'],[16,-108.65,pi/2,0x2bb2af,'青岚'],[-119,-134,0,0xef4833,'赤焰'],[130,169,0,0xe4e6dc,'白鹭'],[-62,-184.5,pi/2,0x8d6ae9,'紫电']].map(a=>car(...a))
fleet.push(cycle(127.5,40,0),cycle(131.8,44,0,true),shuttle(129.5,103,0))
const slots=fleet.map(o=>[o.root.position.clone(),o.yaw])
const campus=data.boundary,blocks=data.buildings.map(o=>{
 let p=o.g[0],xs=p.map(v=>v[0]),zs=p.map(v=>v[1])
 let l=Math.min(...xs),u=Math.min(...zs),h=Math.max(...xs),b=Math.max(...zs)
 return {p,l,u,h,b,name:o.name,center:pt((l+h)/2,(u+b)/2)}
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
let patrol
function blocked(x,z,pad,skip=null){
 if(patrol?.collision(x,z,pad,skip))return true

 if(!within(x,z,campus))return true
 for(let o of blocks)if(!o.gone&&x>=o.l-pad&&x<=o.h+pad&&z>=o.u-pad&&z<=o.b+pad&&within(x,z,o.p,pad))return true
 if(obstacles.test(x,z,pad,!!skip))return true

 for(let o of fleet)if(o!==skip){
 let dx=x-o.root.position.x,dz=z-o.root.position.z
 if(Math.abs(dx*cos(o.yaw)+dz*sin(o.yaw))<(o.bike?.39:.94)+pad&&Math.abs(dx*sin(o.yaw)-dz*cos(o.yaw))<(o.bike?1:2.08)+pad)return true
 }
 return false
}
district(paved,blocked);obstacles.add(furniture,.32)
const lockers=[],bakeShadows=streetscape(blocks,benches,blocked,obstacles,lockers),fx=effects()
const route=[[130,24],[130,-66],[129,-158],[83,-158],[33,-158],[32,-58],[31,60],[81,60],[130,59],[130,24]].map(a=>pt(...a))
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
let riding=null,keys={},active=false,begun=false,atlas=false,hide=false,camYaw=0,pitch=.26,look=0,nearCam=false,step=0,vy=0,angle=0,time=0,toast=0,marker=null,race=-1,elapsed=0,muted=false,drag=null,lookReady=false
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
const roadPath=circuit([pt(129,-158),route[4],route[6],pt(129,59)])
traffic.forEach((v,i)=>{v.travel=.16+i*.31})
let hornAt=-1,lightMode=0
const headlights=new T.SpotLight(0xfff2d5,0,47,.43,.67,1.35)
s.add(headlights,headlights.target)
function beams(){
 const on=riding&&!riding.air&&lightMode!==2&&(lightMode===1||surface.night.value>.28||weather>0)
 headlights.intensity=on?(riding.bike?38:92):0
 if(!on)return
 const axis=forward(riding.yaw),p=pos()
 headlights.position.copy(p).addScaledVector(axis,riding.bike?1:2.16)
 headlights.position.y+=1.04
 headlights.target.position.copy(p).addScaledVector(axis,15)
}
function honk(){
 if(!riding||time-hornAt<.5)return
 hornAt=time
 if(riding.bike)beep(1120,.45)
 else{beep(358,.52);beep(446,.54)}
 const axis=forward(riding.yaw),p=pos()
 for(let o of folks)yieldTo(o,p,axis,15)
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
 moveTraffic(roadPath,traffic,fleet.concat(cops.filter(u=>u.v.root.visible).map(u=>u.v),patrol.gates.filter(g=>g.root.visible&&!g.bars.some(b=>b.broken)).map(g=>({root:g.root,speed:0,yaw:0}))),folks,pos(),weather===1,dt)
 for(let car of traffic)if(car.pace<3&&time>(car.yieldAt||0)){
  car.yieldAt=time+.68
  const axis=forward(car.yaw)
  for(let o of folks)yieldTo(o,car.root.position,axis,7)
 }
}
import {group} from './actors.js'
import {collapseBuilding,updateRuins,restoreWalls} from './ruins.js'
const life={hp:100,energy:100,evil:0,luck:1,drift:0,escapes:0,rumor:false,visited:[],paint:0,tune:0,bag:['饭团','水气球','烟雾球'],news:'新生报到 · 田径场旁发现神秘纸箱',friends:{},date:-1}
let hurtAt=-20,roll=0,film=0,reason='',lastCrime=-60,escape=0,combo=0,first=false,weapon=0,attackCD=0,punch=0,seenHit=-100,flashing=0,chatter=17,indoorTimer=0,stunt=0
const depot=pt(219,113),paints=[0xffa818,0xff474b,0x28c6ca,0xc0ff5e,0xb57aff],own=fleet[0]
own.body.traverse(m=>{if(m.material?.color.getHex()===paints[0]){m.material=m.material.clone();m.userData.paint=true}})
function repaint(){own.body.traverse(m=>{if(m.userData.paint)m.material.color.set(paints[life.paint])});own.top=26+life.tune*3}
function headline(t){life.news=t;notify(t)}
function crime(n){heat=clamp(Math.ceil(heat)+n,1,5);lastCrime=time;live.start(stars());escape=0;life.evil+=n*2;flashing=.6}
function harm(n,cause){
 if(seat)seat.leaving=true
 if(film)return
 life.hp=Math.max(0,life.hp-Math.ceil(n));hurtAt=time;flashing=.5;beep(86,.18)
 if(!life.hp)cut(cause||'体力不支')
}
function cut(text){cleanScene();life.story=null;raid=fishing=alarm=null;life.job=null;
 footReset()
 dodgeTime=sideStep=0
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
const heli=airWatch(),live=broadcast(life)
patrol=dispatch(cops,blocked,dist,forward)
function vehicles(){return [...fleet,...traffic,...cops.filter(u=>u.v.root.visible).map(u=>u.v)]}
const chaos=mayhem(fx,blocked,dist,(kind,v)=>{
 if(kind==='fire'){if(v===riding)notify('车辆起火！按 F 跳车');return}
 live.event('blasts','车辆爆炸 · 请远离火场')
 const p=v.root.position,d=dist(pos(),p)
 if(d<55){guns.play(ctx,sound?.fx,4,.89/(1+d*.06));sample('impactMetal_heavy_000',.7/(1+d*.08));impact=Math.max(impact,.73/(1+d*.18))}
 if(d<9&&!occluded(p,pos()))harm((1-d/9)*105,'爆炸中倒下')
 for(const o of [...folks,...cops])if(o.p.root.visible&&!o.down&&dist(o.p.root.position,p)<7&&!occluded(p,o.p.root.position))casualty(o)
 for(const k of catList)if(dist(p,k.root.position)<6&&!occluded(p,k.root.position))casualty(k)
},(o,kind)=>{
 o.spring=kind==='弹簧垫';fall(o,o.spring?3:1.6);if(o.cop)crime(1)
 headline(kind+'命中 · '+(o.name||'巡逻员'))
},q=>blocks.some(b=>!b.gone&&q.x>b.l&&q.x<b.h&&q.z>b.u&&q.z<b.b&&within(q.x,q.z,b.p)))
function vehicleHit(v,damage){
 if(!v||v.wreck)return
 v.damage=Math.min(100,(v.damage||0)+damage)
 if(v.damage>=80&&chaos.fire.has(v)&&v.damage>=100)chaos.fire.get(v).left=Math.min(.65,chaos.fire.get(v).left)
}
let airborneSight=false,rotorAt=0,pulseAt=0,previousStars=0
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
 guns.play(ctx,sound?.fx,0,air?.08:.13)
 if(miss<(riding?1.35:.85)){
  fx.burst(end,'impact')
  if(riding)vehicleHit(riding,3)
  if(time-hurtAt>.39&&(!riding||riding.bike||riding.damage>60))harm(riding&&!riding.bike?3:n+2,'追捕中中弹倒下')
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
 live.update(dt,n,pos(),riding,velocity.length(),escape>0)
 patrol.aerial(live.watching?live.camera:null)
 patrol.update(n,pos(),riding?riding.yaw:camYaw,time,dt)
 if(n!==previousStars){
  if(n||previousStars)beep(n>previousStars?780:n?470:330,.17)
  previousStars=n
 }
 airborneSight=heli.update(dt,n===5,pos(),walls)&&!chaos.smokeBetween(heli.root.position,pos())
 if(n===5){
  if(!heli.announced)headline('空中增援抵达');heli.announced=true
  if(airborneSight)returnFire(heli,heli.root.position,true,n,dt)
  if(time>=rotorAt){sound?.hit(75,.09,.12);rotorAt=time+.13}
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
  const hidden=d>46||occluded(p,pos())||chaos.smokeBetween(p,pos())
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
const ramps=[pt(129.7,-103),pt(32,-38)]
for(let p of ramps){let a=block(s,p.x,.14,p.z,2.45,.17,3.25,0x425365);a.rotation.x=p.x>100?.13:-.13;block(s,p.x,.27,p.z,2.43,.07,.17,0xffad26)}
const npcs=walkers
walkers.forEach((o,i)=>Object.assign(o,{id:i,name:['小陆','阿宁','小程','林同学','阿哲','小余'][i%6]+(i+1),down:0,emotion:'平静',until:0}))
const resident={p:person(0xbf552e,0x263755),id:98,name:'小嘉',down:0,emotion:'好奇',until:0}
resident.p.root.position.set(127,0,30)
resident.role=0
const staff=[resident]
for(const [role,name,x,z,color] of [[1,'阿岑',134,38,0xe6a134],[2,'林墨',-138,-96,0x4c7180],[3,'小景',120,29,0x9669b8],[4,'阿橘',125,40,0x398466],[5,'小驰',133,21,0x3656ad]]){
 const o={role,name,id:300+role,p:person(color,0x27354c),down:0,emotion:'平静',until:0}
 outer:for(let r=0;r<10;r+=.7)for(let i=0;i<12;i++){
  const X=x+r*cos(i*pi/6),Z=z+r*sin(i*pi/6)
  if(!blocked(X,Z,.48)){o.p.root.position.set(X,0,Z);break outer}
 }
 staff.push(o)
}
walkers.forEach((o,i)=>o.role=i%jobs.length)
const folks=[...staff,...walkers]
for(const o of staff){
 o.home=o.p.root.position.clone()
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
 if(seat||riding||room>=0||heat||vault||roll||dodgeTime||transition||player.y>0)return null
 return seatNearby(player,benches,blocked)
}
function rest(){
 if(seat){seat.leaving=true;return}
 if(heat)return notify('先摆脱追捕再休息')
 seat=availableSeat()
 if(!seat)return notify('靠近长椅正面按 N 休息')
 crouching=quiet=false;crouch=0;stride=0;velocity.setScalar(0)
 punch=weapon=0;keys={};lens.release()
}
let quiet=false,crouching=false,crouch=0,vault=null,winded=false
let jumpQueue=0,airBlend=0,followHeight=null
const outing=roam(life,doors,lockers,blocked,notify)
function footReset(){chaos.cancel();combat.reset();outing.stop();jumpQueue=airBlend=0;followHeight=null;seat=null;lens.reset();crouching=false;crouch=0;vault=null;winded=false}
function benchAhead(){
 if(riding||room>=0||player.y||roll||dodgeTime||transition||vault)return null
 return crossing(player,camYaw,benches,blocked,traffic)
}
function jumpOrVault(){
 if(riding||dodgeTime||roll||vault||seat)return
 if(player.y){if(vy<0)jumpQueue=.145;return}
 const next=benchAhead()
 if(next){
  if(life.energy<12)return notify('体力不足 · 休息后再翻越')
  vault=next;life.energy-=12;velocity.setScalar(0);vy=0;angle=next.yaw
 }else vy=7.1
 crouching=false
}
function birdView(){
 if(room>=0||riding)return null
 const site=flock.nearby(player,13)
 if(!site)return null
 const d=dist(player,site.p),screen=site.p.clone().project(c)
 return {site,ready:!site.flight&&d<8&&screen.z<1&&screen.z>0&&Math.abs(screen.x)<.83&&Math.abs(screen.y)<.94,night:surface.night.value>.82}
}
const catStep=pets(catList,blocked),dispute=encounter(folks,dist,player,life)
const loot=[]
function item(x,z,name){
 let root=group(s,x,0,z);block(root,0,.28,0,.347,.516,.344,name==='旧瓶'?0x34abb2:name==='饭团'?0xfceebc:0xc257cb,.058)
 block(root,0,.46,0,.355,.061,.35,0xffd452)
 loot.push({root,name,ready:0})
}
item(128,32,'香蕉皮');item(129,38,'旧瓶')
for(let j=0;j<65;j++){
 let pts=data.roads[j%20].g[0],p=pt(...pts[0]).lerp(pt(...pts.at(-1)),Math.random())
 if(!blocked(p.x,p.z,.18))item(p.x,p.z,['旧瓶','旧瓶','废书','香蕉皮','饭团','弹簧垫','水气球','烟雾球'][j%8])
}
block(s,219,1,116,4,2,1.7,0x20815c);block(s,219,2.06,116,4.15,.15,1.8,0xffb634)
const closeTo=(list,r)=>list.filter(a=>a.root.visible&&dist(a.root.position,player)<r).sort((a,b)=>dist(a.root.position,player)-dist(b.root.position,player))[0]
function talker(){return folks.filter(o=>o.p.root.visible&&!o.down&&dist(o.p.root.position,player)<3.9).sort((a,b)=>dist(a.p.root.position,player)-dist(b.p.root.position,player))[0]}
function take(name){if(life.bag.length>=10){notify('背包已满 · 东门回收');return false}life.bag.push(name);notify('获得 '+name);return true}
function interact(){
 if(riding||outing.pickup(player,time,take))return
 if(dist(player,depot)<6){
  let value=0;life.bag=life.bag.filter(n=>{let cost=({'旧瓶':6,'废书':12})[n]||0;value+=cost;return !cost})
  life.recycle=(life.recycle||0)+value;cash+=value;notify('东门回收 · 收入 '+value);return
 }
 let l=closeTo(loot,2.4)
 if(l){if(take(l.name)){l.ready=time+55;l.root.visible=false}return}
 let cat=closeTo(catList.filter(k=>!k.dead),2.1)
 if(cat){let i=life.bag.indexOf('猫粮');if(i<0)i=life.bag.indexOf('饭团');if(i>=0){life.bag.splice(i,1);life.fed=(life.fed||0)+1;cat.follow=90;cat.scared=0;sound?.call(0,.053,true);notify(cat.name+' · 开始跟随你')}else notify('找志愿者领猫粮，或喂饭团');return}
 openTalk()
}
function remember(o,event){
 const history=life.memories??={}
 const record=history[o.id]??={talks:0,gifts:0,hits:0}
 record[event]=(record[event]||0)+1
 record.last=event
 return record
}
function chat(choice=0){
 let o=talker()
 if(!o||riding)return notify('走近同学再交谈')
 let a=life.friends[o.id]||0;o.pause=4
 if(choice===3){if(a<4)return notify('好感 4 级后可以约会');life.date=life.date===o.id?-1:o.id;notify(life.date<0?'结束同行':o.name+' 接受了散步邀请');return}
 if(choice===2){let i=life.bag.indexOf('饭团');if(i<0)return notify('需要饭团');life.bag.splice(i,1);a+=2}
 else if(a>=0&&(o.last==null||time-o.last>15)){a++;o.last=time}
 remember(o,choice===2?'gifts':'talks')
 life.friends[o.id]=a
 if(choice===2)notify(o.name+' 收到了饭团 · 好感 '+a)
}
function unlock(){return progressOf(life).level}
let lastStage=-2
function trackTask(){
 const q=progressOf(life)
 if(lastStage!==-2&&lastStage!==q.index)notify(q.tasks[lastStage]?.reward?'已解锁 '+q.tasks[lastStage].reward:q.summary)
 lastStage=q.index
}
function visitNext(){
 if(race>=0)return '请先结束环场计时。'
 let d=doors.filter(d=>!life.visited.includes(d.id)).sort((a,b)=>dist(a.p,pos())-dist(b.p,pos()))[0]
 if(!d)return '五个地点你都去过了。'+progressOf(life).summary
 marker=d.p.clone()
 return '已导航至'+d.name+'，到入口按 E。'
}
const casualties=[]
function casualty(o){
 if(o.dead)return
 if(o.root&&!o.p){
  o.dead=true;o.follow=0;o.root.rotation.z=1.56;o.root.position.y=.13
  if(life.story?.id===10&&o===catList[0]){cleanScene();life.story=null;notify('小橘已离开 · 本次委托中止')}
  return
 }
 if(!o.cop){if(alarm?.witness===o)alarm=null;fall(o,1);o.dead=true;o.spring=false;return}
 const body=o.p.root
 body.rotation.z=1.54;body.position.y=.27;o.p.tumble(.5,1,.03)
 casualties.push(body)
 if(o.v.root.visible&&!o.v.wreck){
  const abandoned=patrolCopy(o.v.root.position,-o.v.root.rotation.y)
  abandoned.damage=o.v.damage||0
 }
 o.p=person(0x223970,0x142539);o.p.root.visible=false
 o.gun=null;o.down=o.stun=0;o.wait=6;o.out=o.v.root.visible=false
}
function revive(){
 for(const o of folks)if(o.dead){o.dead=false;o.down=o.angry=o.stun=0;o.p.root.rotation.set(0,0,0);o.p.root.position.y=0;o.p.root.visible=true}
 for(const k of catList)if(k.dead){k.dead=false;k.root.rotation.z=0;k.root.position.set(k.x,0,k.z)}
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
const guns=arsenal(hero.joints[1].elbow,c)
let firing=false,ammo=capacity.slice(),reload=0,reloading=0
function reloadGun(){
 if(!weapon||riding||reload||ammo[weapon]>=capacity[weapon])return
 reload=reloadTime[weapon];reloading=weapon;sound?.hit(870,.09,.19)
}
function gunStep(dt){
 combat.advance(dt)
 if(combat.contact>0){
  combat.contact=Math.max(0,combat.contact-dt)
  if(!combat.contact&&!weapon&&!riding&&!vault&&!seat&&!dodgeTime&&!film)resolveStrike()
 }
 if(combat.queue>0){
  combat.queue=Math.max(0,combat.queue-dt)
  if(!attackCD&&!weapon){combat.queue=0;strike()}
 }
 if(reload){
  reload=Math.max(0,reload-dt)
  if(!reload){ammo[reloading]=capacity[reloading];reloading=0;sound?.hit(620,.12,.28)}
 }
 if(firing&&(weapon===2||weapon===3)&&document.pointerLockElement)strike()
}
function strike(){
 if(dodgeTime>0||vault||seat)return
 if(room>=0||riding||film||!active||atlas||phone||transition)return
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
  if(!guns.play(ctx,sound?.fx,weapon-1,.48))beep(280,.13)
  if(!--ammo[weapon])reloadGun()
  impact=[0,.045,.037,.071,.27][weapon]
 }
 resolveStrike()
}
function resolveStrike(){
 let dir=c.getWorldDirection(new V()),target=null,range=weapon?80:combat.stage===3?2.46:2.14
 const ray=new T.Raycaster(c.position,dir,0,120),hit=ray.intersectObject(walls)[0]
 let lineStart=player.clone().add(new V(0,1.32-crouch*.34,0))
 if(hit&&weapon)range=Math.min(range,hit.point.distanceTo(lineStart)+.2)
 for(let o of [...folks,...cops]){
  if(!o.p.root.visible||o.down)continue
  let q=o.p.root.position.clone();q.y+=1.04
  let d=q.distanceTo(lineStart)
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
   if(!v.root.visible||v.wreck||v.bike)continue
   const q=v.root.position.clone().add(new V(0,.85,0)),d=q.distanceTo(lineStart)
   if(d<range&&q.clone().sub(lineStart).dot(dir)>0&&ray.ray.distanceToPoint(q)<1.34&&!occluded(player,q)){vehicle=v;range=d}
  }
  if(animal&&!vehicle){guns.tracer(lineStart,animal.root.position,0xffbc5a);casualty(animal);reportIncident('伤害动物',1);return}
  if(vehicle){
   const q=vehicle.root.position.clone().add(new V(0,.85,0))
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
  const muzzle=first?c.localToWorld(new V(.17,-.12,-.68)):lineStart.addScaledVector(forward(camYaw),.65)
  guns.tracer(muzzle,end,weapon===4?0xff7824:0xffdc78,weapon===4?180:72)
  if(weapon===4){
   impact=.44;guns.play(ctx,sound?.fx,4,.64)
   if(!target&&hit&&collapseBuilding(hit.point,blocks)){
    sample('impactWood_heavy_000',.7);sample('impactGlass_heavy_000',.45);fx.burst(end,'collapse');bakeShadows();startle(folks,end,45,time,null,()=>false)
    crime(3);live.event('buildings','现场建筑坍塌');headline('火箭炮冲击 · 建筑坍塌');return
   }
   if(target||hit)fx.burst(end,'glass')
  }
 }
 if(!target&&weapon)return
 if(!target){for(let u of cops){if(!u.v.root.visible)continue;let v=u.v.root.position;if(dist(v,player)<(weapon?Math.min(65,range):3)&&!occluded(player,v)&&ray.ray.distanceToPoint(v)<2.1){crime(1);u.v.damage=(u.v.damage||0)+20;u.v.body.rotation.z=.14;if(u.v.damage>=60){u.out=true;u.p.root.position.copy(v).addScaledVector(forward(camYaw+pi/2),1.5);u.p.root.visible=true}break}}return}
 const finish=weapon||combat.stage===3
 combat.hit(!!finish,!weapon)
 impact=Math.max(impact,finish?.13:.062)
 sound?.hit(finish?245:490,.18,finish?.72:.42)
 if(weapon||!target.reportedAt||time-target.reportedAt>1.4){if(target.cop)crime(2);else reportIncident('街头冲突',1,target);target.reportedAt=time}
 if(target.cop&&target.armor>0&&finish&&weapon!==4){target.armor--;target.stun=.36;target.recoilDir=forward(camYaw);notify("护甲受击 · "+["巡警","机动警员","特勤"][target.rank]);return}
 if(!finish){
  target.stun=.31;target.recoilDir=forward(camYaw);target.pause=0
  if(!target.cop){target.angry=5;target.emotion='生气'}
  return
 }
 target.stun=0;if(weapon)casualty(target);else fall(target,1.6)
 if(!target.cop){target.emotion='生气';target.angry=7}

 headline(target.cop?'巡逻队呼叫增援':'附近同学受到惊吓')
}

function npcStep(o,dt){
 let m=o.p.root,p=m.position,d=dist(p,pos());m.visible=room<0&&d<85
 if(o.down>0){
  if(o.knock){
   const q=p.clone().addScaledVector(o.knock,dt*5.6)
   if(!blocked(q.x,q.z,.23))p.copy(q)
   o.knock.multiplyScalar(Math.exp(-dt*5))
  }
  if(o.home)o.p.work(time,false);o.down=Math.max(o.dead?.55:0,o.down-dt);const age=Math.max(0,(o.fallDuration||o.down)-o.down)
  const k=T.MathUtils.smoothstep(age,0,.24)*T.MathUtils.smoothstep(o.down,0,.48)
  m.rotation.z=(o.id%2?-1:1)*1.54*k
  p.y=k*.24+(o.spring?Math.abs(sin(o.down*pi))*o.down:Math.abs(sin(age*11))*.22*Math.exp(-age*4))
  m.rotation.x=k*.14*sin(age*8)
  o.p.tumble(age,k,dt,o.knock);return}
 m.rotation.z=m.rotation.x=0;p.y=0;o.spring=false
 if(o.stun>0){stagger(o,o.recoilDir,dt,blocked);return}
 if(!riding&&d<.77&&!o.angry&&player.y<1&&o.down<=0){
  const away=d>.001?p.clone().sub(player).setY(0).normalize():forward(camYaw)
  const q=p.clone().addScaledVector(away,.77-d)
  if(!blocked(q.x,q.z,.19))p.copy(q)
 }
 if(!o.angry&&o.a&&d<32&&o.emotion==='平静'&&time>(o.activityAt??=time+1+Math.random()*10)){
  o.pause=1.2+Math.random()*3;o.activityAt=time+10+Math.random()*22
  o.watch=walkers.find(n=>n!==o&&n.p.root.visible&&dist(n.p.root.position,p)<3)
  if(o.watch&&!o.watch.dispute){o.watch.pause=o.pause;o.watch.watch=o}
 }
 if(time>o.until)o.emotion='平静'
 o.pause=Math.max(0,(o.pause||0)-dt)
 let dest=null,speed=0;const reaction=crowdResponse(o,time)
 if(o.angry>0){o.angry=Math.max(0,o.angry-dt);dest=player;speed=d>1.5?3:0;if(!riding&&d<1.75&&time-hurtAt>1.25)harm(6)}
 else if(reaction){dest=reaction.dest;speed=reaction.speed}
 else if(o.dodge&&time<o.yieldUntil){dest=o.dodge;speed=dist(p,dest)>.15?3.8:0}
 else if(o.emotion==='害怕'&&d<10){dest=p.clone().sub(pos()).add(p);speed=4.1}
 else if(!o.home&&!o.dispute&&d<2.5&&d>.15&&life.friends[o.id]<0&&life.memories?.[o.id]?.hits){
  dest=p.clone().sub(player).add(p);speed=1.45
 }
 else if(o.dispute&&o.watch){
  dest=o.watch.p.root.position;speed=dist(p,dest)>1.7?1.24:0
 }
 else if(life.date===o.id&&!riding){dest=player;speed=d>2?4:0}
 else if(o.home&&!o.pause&&d>3.9){
  const home=o.home
  dest=home
  if(o.role===4){
   let cat=catList.find(k=>dist(k.root.position,home)<7&&! (k.follow>0))
   if(cat)dest=cat.root.position
  }
  if(o.role===1&&dist(own.root.position,home)<9)dest=own.root.position
  speed=dist(p,dest)>(dest===home?.4:o.role===1?2.6:1.2)?1.33:0
  if(!speed&&dest!==home)m.rotation.y=-Math.atan2(dest.x-p.x,p.z-dest.z)
  if(o.role===3&&!speed)m.rotation.y=.8+sin(time*.32)*.52
 }
 else if(!o.pause&&o.a){
  o.t+=dt*o.v/o.len;let t=o.t%2;dest=o.a.clone().addScaledVector(o.d,t>1?2-t:t);speed=o.v*1.45
 }
 if(dest&&speed){
  if(d<34&&!reaction)dest=waypoint(o,p,dest,time,blocked)
  let a=Math.atan2(dest.x-p.x,p.z-dest.z);m.rotation.y=-a
  let q=p.clone().addScaledVector(forward(a),Math.min(speed*dt,dist(p,dest)))
  if(!blocked(q.x,q.z,.18))p.copy(q)
  else for(let offset of [1.14,-1.14,1.65,-1.65]){
   q.copy(p).addScaledVector(forward(a+offset),speed*dt)
   if(!blocked(q.x,q.z,.18)){p.copy(q);m.rotation.y=-a-offset;break}
  }
 }else if(d<5)m.rotation.y=-Math.atan2(player.x-p.x,p.z-player.z)
 if(o.pause&&o.watch&&!speed){let q=o.watch.p.root.position;m.rotation.y=-Math.atan2(q.x-p.x,p.z-q.z)}
 o.p.pose(time*7,speed?.53:0,false,o.pause>0&&!speed);if(o.home)o.p.work(time,!reaction&&!speed&&d>3&&!o.pause&&!o.angry&&weather!==1&&life.date!==o.id)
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
  }
 }
}
const throwables=['香蕉皮','弹簧垫','烟雾球','水气球']
function chosen(){return life.bag.includes(life.tossItem)?life.tossItem:life.bag.find(n=>throwables.includes(n))}
function useItem(food){
 let i=life.bag.findIndex(n=>food?n==='饭团':n===chosen())
 if(i<0)return notify(food?'没有饭团':'没有整蛊道具')
 let n=life.bag.splice(i,1)[0]
 if(food){life.hp=life.energy=100;notify('已恢复全部体力和生命');return}
 chaos.release(player,camYaw,pitch,n);notify('已投出'+n)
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
 let p=pos()
 punch=Math.max(0,punch-dt);attackCD=Math.max(0,attackCD-dt)
 flashing=Math.max(0,flashing-dt);roll=Math.max(0,roll-dt)
 if(time-hurtAt>6)life.hp=Math.min(100,life.hp+5*dt)
 const sprinting=!riding&&!vault&&!winded&&(keys.ShiftLeft||keys.ShiftRight)&&velocity.length()>4
 life.energy=clamp(life.energy+(sprinting?-14:vault?0:seat?30:10)*dt,0,100)
 if(life.energy<1)winded=true
 if(life.energy>=22)winded=false
 for(let o of fleet)coast(o,dt)
 if(!riding){
  if(!vault&&!seat&&!transition)combat.pose(hero,weapon,punch,hand,reload?Math.sin(pi*reload/reloadTime[reloading]):0,pitch)
  hero.root.rotation.z=roll?pi*2*roll/.78:sideStep*.29
  hero.root.rotation.x=0
  for(let v of traffic)if(dist(v.root.position,player)<2.07){let push=player.clone().sub(v.root.position);push.y=0;if(!push.lengthSq())push.x=1;player.addScaledVector(push.normalize(),2.12-dist(v.root.position,player))}
 }else{
  let o=riding,k=o.root.position
  if(o.air){k.y=clamp(k.y+dt*((keys.Space?10:0)-(keys.ShiftLeft?10:0)),0,48);for(let rotor of o.wheels){rotor.rotation.x=0;rotor.rotation.y+=dt*26}}
  else{
   if(!k.y&&ramps.some(r=>dist(r,k)<1.95)&&Math.abs(o.speed)>7&&race<0){life.jumps=(life.jumps||0)+1;o.jump=6.4;cash+=10;notify('飞跃跳台　+10')}
   o.jump=(o.jump||0)-17*dt;k.y=Math.max(0,k.y+o.jump*dt);if(!k.y)o.jump=0
   if(o.bike&&keys.KeyX&&Math.abs(o.speed)>3){o.body.rotation.x=.58;life.wheelie=1;stunt+=dt;life.wheelTime=(life.wheelTime||0)+dt;if(life.wheelTime>=5){life.wheelTime-=5;cash+=3}}
   if(!o.bike&&keys.Space&&Math.abs(o.slide)>.64&&Math.abs(o.speed)>3){let points=dt*Math.abs(o.speed)*5;combo+=points;life.drift+=points}
   else if(combo>0){notify('漂移 +'+Math.floor(combo));cash+=Math.floor(combo/12);combo=0}
  }
  if(o.bike){player.copy(k);hero.root.rotation.z=o.body.rotation.z;hero.root.rotation.x=o.body.rotation.x}
 }
 const news=dispute.update(time,heat,race>=0||riding)
 if(news)headline(news)
 for(let o of folks){
  if(o.a&&o.id%3!==0&&!o.down&&!o.angry&&!o.dispute&&life.date!==o.id&&!(o.dodge&&time<o.yieldUntil)&&dist(p,o.p.root.position)>34){
   if(surface.night.value>.8){o.offDuty=true;o.p.root.visible=false;continue}
   o.offDuty=false
  }
  if(o.offDuty&&surface.night.value>.8&&o.id!==life.date)continue
  o.offDuty=false
  npcStep(o,dt);if(o.dead)continue;streetLife(o,weather===1,surface.night.value,dt,time)

 }
 for(let o of loot){o.root.visible=time>=o.ready&&dist(o.root.position,p)<48;o.root.rotation.y+=dt}
 flock.update(time,dt,p,riding?Math.abs(riding.speed):velocity.length(),heat>2||punch>.06||time-hornAt<.43,surface.night.value)
 if(riding&&Math.abs(riding.speed)>6)for(const k of catList)if(dist(k.root.position,p)<1.35)casualty(k)
 catStep(dt,time,p,riding,weather===1,surface.night.value,punch>.06||heat>2)
 roadsideFX.step(dt);visual(dt);updateRuins(dt);fx.update(dt,riding,weather===1)
}
function tickFilm(dt){
 film-=dt
 let t=3.65-film,a=camYaw+t*.82
 
  hero.root.rotation.z=reason==='已被逮捕'?0:Math.min(1.5,t*1.8)
 hero.pose(t,.15,true);if(reason==='已被逮捕')for(let j of hero.joints)j.arm.rotation.z=j.d*Math.min(2.6,t*4);hero.root.position.y=-.26*Math.min(1,t)
 c.position.copy(player).addScaledVector(forward(a),3.7+t*.32);c.position.y=1.55+t*.58;c.lookAt(player.x,.84,player.z)
 $('cinema').style.background='rgba(6,12,19,'+clamp((t-2.35)*.86,.13,1)+')'
 if(film<=0){
  film=0;$('cinema').hidden=true;life.hp=life.energy=100;hero.root.rotation.set(0,0,0);roll=0;heat=caught=0
  live.finish(reason);revive();carHome();const stat=reason==='已被逮捕'?'arrests':'deaths';life[stat]=(life[stat]||0)+1
  velocity.setScalar(0);player.set(129.2,0,34.4);camYaw=angle=vy=race=0;race=-1;pitch=.24;keys={};filter.reset();notify('回到田径场');writeSave()
 }
}
let conversation=null
function portrait(o){
 const p=o.p.root.position
 const a=dist(p,player)>.3?Math.atan2(player.x-p.x,p.z-player.z):camYaw+pi
 const focus=p.clone();focus.y+=1.29
 let best=0,axis=a
 for(let da of [0,.51,-.51,1.1,-1.1,pi]){
  cast.set(focus,forward(a+da))
  let room=wallDistance(cast.ray,2.28)-.2
  if(room>best){axis=a+da;best=room}
  if(best>1.8)break
 }
 o.p.root.rotation.y=-axis
 o.p.pose(0,0);if(o.home)o.p.work(time,false);if(o.umbrella?.visible)o.p.shelter()
 hero.root.visible=false
 c.position.copy(focus).addScaledVector(forward(axis),Math.max(.65,best))
 c.position.y=1.61;c.fov=45;c.updateProjectionMatrix();c.lookAt(focus)
}
function openTalk(){lens.release();
 if(riding||room>=0)return
 const o=talker()
 if(!o)return notify('走近同学后交谈')
 chat();conversation=o;portrait(o);phone=true;keys={};filter.reset();document.exitPointerLock?.()
 $('dialog').hidden=false
 const [title,,label,greeting]=jobs[o.role]
 const score=life.friends[o.id]||0
 $('who').textContent=o.name+' · '+title+'　'+o.emotion+'　好感 '+score
 const memory=life.memories?.[o.id]
 const recall=memory?.help?'还记得那串钥匙吗？多亏你帮忙。':memory?.gifts?'上次的饭团很好吃，谢谢你。':memory?.talks>1?'又见面了。':''
 $('said').textContent=score<0?(memory?.hits>1?'你已经撞倒或打倒我 '+memory.hits+' 次了。':'上次的事我还记着。')+'先道个歉吧。':recall+greeting
 $('deal').textContent=score<0?'道歉':label
 $('topic').textContent='任务进度'
 $('local').textContent=['探索记录','查看车况','清点废书','查看作品','附近的猫','漂移技巧'][o.role]
 $('say').value='';$('say').focus()
}
function closeTalk(){
 $('say').blur();$('dialog').hidden=true;conversation=null;phone=false;keys={};filter.reset()
 if(active){camera(0);lock()}
}
function answer(topic){
 const o=conversation
 if(!o)return
 const role=o.role
 let text
 if(topic==='task')text=progressOf(life).summary+'。'+(progressOf(life).next?.hint||'装备已全部解锁。')
 else if(topic==='local'){
  text=[doors.map(d=>(life.visited.includes(d.id)?'✓ ':'○ ')+d.name).join('　'),'爱车耐久 '+(100-(own.damage||0))+'%。高速撞击会伤到驾驶员。','你带着 '+life.bag.filter(x=>x==='废书').length+' 本废书，旧瓶可以去东门外卖。','拍了 '+life.photos.length+'/5 处，已结算 '+(life.submitted||0)+' 张。','最近的小猫距离你 '+Math.round(Math.min(...catList.map(k=>dist(k.root.position,player))))+' 米。地图上找「猫」。','现在有 '+Math.floor(life.drift)+' 分。先加速，入弯时轻点空格，车尾甩出后反打方向。'][role]
 }else if(life.friends[o.id]<0){
  life.friends[o.id]=0;remember(o,'apology');o.angry=0;o.emotion='平静';$('deal').textContent=jobs[role][2];text='好吧，这次就算了。'+jobs[role][3]
 }else if(!role)text=visitNext()
 else{
  const result=service(role,life,own,cash,time)
  if(role===2)life.books=(life.books||0)+result.delta/18;cash+=result.delta;text=result.text
  if(role===1)deform(own)
 }
 $('who').textContent=o.name+' · '+jobs[role][0]+'　好感 '+(life.friends[o.id]||0)+'　余额 ¥'+cash
 $('said').textContent=text
 hud()
}
$('deal').onclick=()=>answer('deal')
$('topic').onclick=()=>answer('task')
$('local').onclick=()=>answer('local')
$('dialog').onsubmit=e=>{
 e.preventDefault()
 const o=conversation,text=$('say').value.trim()
 if(!o||!text)return
 let a=life.friends[o.id]||0
 $('say').value=''
 if(/任务|进度|传闻|解锁|武器|枪|炮/.test(text))return answer('task')
 if(/道歉|对不起/.test(text)&&a<0)return answer('deal')
 if(/约会|散步|朋友/.test(text))$('said').textContent=a>=4?'按 Y，我们一起去逛逛。':'好感到 4 再来约我吧，可以按 J 分享饭团。'
 else if(/车|猫|废书|作品|摄影|漂移|探索/.test(text)&&[/探索/,/车/,/废书/,/作品|摄影/,/猫/,/漂移/][o.role].test(text))answer('local')
 else $('said').textContent=jobs[o.role][3]+' 需要的话点「'+$('deal').textContent+'」。'
}
$('bye').onclick=closeTalk
const amber=new T.PointLight(0xff1d20,0,13);s.add(amber)
function visual(dt){
 amber.position.copy(police.root.position);amber.position.y+=2.4;amber.intensity=heat&&police.root.visible?64:0;amber.color.set(sin(time*10)>0?0xff1320:0x154fff)
 life.luck=1+Math.min(6,Math.floor((life.completed||0)/3))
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

function board(){lens.release();
 const v=riding||near()
 if(!v||cops.some(u=>u.v===v)||v.bike||v.bus||v.air||Math.abs(v.speed)>3||traffic.includes(v)){enter();return}
 const side=player.clone().sub(v.root.position).dot(forward(v.yaw+pi/2))>0?1:-1
 const door=v.root.position.clone().addScaledVector(forward(v.yaw+pi/2),side*1.39)
 if(blocked(door.x,door.z,.25,v)){enter();return}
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
 if(t===1){if(hinge)hinge.rotation.y=0;if(b.race&&riding){race=0;elapsed=0;marker=null}
 transition=null;sound?.hit(190,.24,.76)}
}
function enter(selected=null,side=-1){
 footReset()
 quiet=false
 dodgeTime=sideStep=0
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
  if(v!==own&&v!==fleet[5]&&!(v.odd&&!v.air)&&!v.taken){v.taken=true;reportIncident('车辆被抢',1)}
  riding=v;hero.root.visible=!!v.bike;camYaw=v.yaw;pitch=first?.06:.26;look=0;return
 }
 const o=riding
 for(let a of [side*pi/2,-side*pi/2,pi,0]){
  let q=o.root.position.clone().addScaledVector(forward(o.yaw+a),Math.abs(sin(a))>.5?1.72:3)
  if(blocked(q.x,q.z,.28))continue
  outing.stats().parked=q.clone().setY(0).toArray();player.copy(q);vy=0;angle=o.yaw;hero.root.visible=true;hero.root.rotation.set(0,-angle,0);riding=null;race=-1
  if(Math.abs(o.speed)>3||q.y>2){roll=.78;harm(Math.abs(o.speed)*2.35+q.y*2);notify('跳车 · 休息可回血')}
  return
 }
 notify('没有落脚点')
}
























function paintJacket(){
 for(let actor of [hero,inside.avatar])actor.root.traverse(o=>{if(o.userData.coat)o.material.color.set(outfits[style])})
}
function roomNear(){return doors.findIndex(d=>dist(player,d.p)<3.7)}
function goInside(){
 keys={}
if(riding&&(!riding.bike||riding.odd)){notify('请先下车');return}
 if(room<0&&(alarm||raid||fishing||heat>=5)){notify('事件进行中 · 暂时无法进屋');return}
 if(room!==-1){room=-1;filter.reset();return}
 let id=roomNear()
 if(id<0){notify('请走到青色入口　·　P 手机导航');return}
room=id;inside.open(id);keys={};vy=player.y=0
 footReset();if(!life.visited.includes(id)){life.visited.push(id);cash+=25}
 inside.bike.visible=!!riding;if(riding){crime(1);indoorTimer=4;notify('禁止骑行 · 即将被驱离')}else notify(doors[id].name)
}
function indoorAction(){
 if(riding)return notify('请先离开室内');if(room===0&&heat)return notify('请先摆脱追捕');if(room===0){time=(Math.floor(time/960)+1)*960;nextWeather=time+110;heat=0;notify('休息到次日 08:00')}
 if(room===1){if(cash<8)return notify('校园币不足');cash-=8;life.hp=life.energy=100;bonus=120;notify('热汤面　·　两分钟跑步加速')}
 if(room===2||room===3){time+=40;life.energy=100;notify('休息一小时 · 体力恢复')}
 if(room===4){if(cash<5)return notify('余额不足');if(take('饭团'))cash-=5}
}
function events(dt){
 trackTask()
 bonus=Math.max(0,bonus-dt)
 if(time>=nextWeather){weather=(weather+1)%3;nextWeather=time+145;notify('天气变化　·　'+skyNames[weather])}
 if(room>=0&&riding&&(indoorTimer-=dt)<=0){room=-1;notify('已被驱离')}
}













function writeSave(index=0){
 if(!Number.isInteger(index))index=0
 if(!begun||film)return false
 award()
 const slot={ver:2,saved:Date.now(),shot,fallen:roadsideFX.save(),dead:folks.flatMap((o,i)=>o.dead?[[i,...o.p.root.position.toArray()]]:[]),lost:catList.map(k=>!!k.dead),cats:catList.map(o=>[...o.root.position.toArray(),o.follow||0]),loot:loot.map(o=>o.ready),pending:alarm&&{...alarm,witness:folks.indexOf(alarm.witness)},ruins:blocks.flatMap((b,i)=>b.gone?[i]:[]),raid,fishing,chase:live.run,life,weapon,ammo,taken:fleet.map(o=>o.taken),stolen:fleet.slice(10).map(o=>o.name),roomPos:inside.avatar.root.position.toArray(),player:(seat?.stand||vault?.from||player).toArray(),angle,camYaw,pitch,time,cash,heat,style,owned,weather,nextWeather,room,bonus,best,marker:marker?.toArray(),race,elapsed,seat:fleet.indexOf(riding),cars:fleet.map(o=>[o.root.position.x,o.root.position.z,o.yaw,o.damage||0,o.impacts||[],!!o.wreck]),nearCam,muted}
 try{localStorage.setItem(slotKey(index),JSON.stringify(slot));$('load').hidden=false;return true}catch{return false}
}
function loadSave(input){
 try{
 const a=validate(input?.ver?input:JSON.parse(read('slot','null')))
 clearWorld()
 catList.forEach((o,i)=>{const v=a.cats?.[i];if(v){o.root.position.fromArray(v);o.follow=v[3]}})
 loot.forEach((o,i)=>o.ready=a.loot?.[i]||0)
 if(a.pending&&folks[a.pending.witness]&&Number.isFinite(a.pending.left)&&Number.isFinite(a.pending.n))alarm={...a.pending,witness:folks[a.pending.witness]}
 roadsideFX.restore(a.fallen)
 for(const [i,x,y,z] of a.dead||[])if(folks[i]){const o=folks[i];o.p.root.position.set(x,y,z);o.down=.55;o.dead=true;o.fallDuration=1}
 catList.forEach((k,i)=>{if(a.lost?.[i])casualty(k)})
 shot=a.shot||'';raid=a.raid||null;fishing=a.fishing||null
 for(const i of a.ruins||[]){const b=blocks[i];if(b)collapseBuilding(b.center,blocks,b)}
 updateRuins(4)
 if(a.chase){live.start(a.chase.peak);Object.assign(live.run,a.chase)}
 Object.assign(life,{travel:null,memories:{},birdPhotos:[],submitted:0,cashedDrift:0,foodAt:0,track:true},a.life||{});repaint();weapon=0
 for(let name of a.stolen||[]){if(fleet.length>=a.cars.length)break;if(name==='巡逻警车'){patrolCopy(new V(129,0,39),0);continue}let i=traffic.findIndex(v=>v.name===name);if(i>=0){let v=traffic.splice(i,1)[0];fleet.push(v);slots.push([v.root.position.clone(),v.yaw])}}
 weapon=clamp(a.weapon||0,0,unlock());ammo=capacity.map((cap,i)=>clamp(a.ammo?.[i]??cap,0,cap));reload=reloading=0;firing=false
 player.fromArray(a.player);vy=0;player.y=0
 ;({angle,camYaw,pitch,time,cash,heat,style,owned,weather,nextWeather,room,bonus,race,elapsed,nearCam,muted}=a)
 heat=stars();caught=escape=pulseAt=0;lastCrime=time;best=a.best||0;marker=a.marker?new V().fromArray(a.marker):null
 for(let [i,[x,z,yaw,damage,impacts,wreck]] of a.cars.entries()){
  let v=fleet[i];if(!v)continue;v.taken=a.taken?.[i];v.root.position.set(x,0,z);v.root.rotation.y=-(v.yaw=yaw);v.impacts=impacts||[];v.damage=damage;deform(v);if(wreck)chaos.char(v);v.speed=0
 }
 riding=fleet[a.seat]||null;hero.root.visible=!riding||riding.bike
 if(weapon&&!ammo[weapon])reloadGun()
 if(room>=0){inside.open(room);inside.bike.visible=!!riding;indoorTimer=4;if(a.roomPos)inside.avatar.root.position.fromArray(a.roomPos)}
 paintJacket();start();notify('已读取本地存档')
 }catch(e){console.warn(e);$('load').textContent='存档无法读取'}
}
$('load').hidden=!read('slot','');$('load').onclick=loadSave
window.addEventListener('pagehide',writeSave)
function togglePhone(){chaos.cancel();lens.release();
 phone=!phone;keys={};drag=null;filter.reset();$('phone').hidden=!phone
 if(phone){document.exitPointerLock?.();showPhone();$('phone').scrollTop=0}else lock()
}
function showPhone(note=''){
 hud()
 const button=(id,label,cl='')=>'<button class="'+cl+'" data-do="'+id+'">'+label+'</button>'
 let car=riding||near()
 $('phone').innerHTML='<small>JIADING / 单人漫游</small><h2>¥ '+cash+'</h2><p>热搜　'+life.news+'<br>恶名 '+life.evil+'　运气 '+life.luck+'　漂移 '+Math.floor(life.drift)+'<br>背包 '+life.bag.length+'/10　'+life.bag.join(' · ')+'<br>观鸟手册 '+(life.birdPhotos?.length||0)+'/3　调解纠纷 '+(life.mediations||0)+' 次'+'</p>'+(life.lastChase?'<details class="journal"><summary>逃亡战绩</summary>'+live.summary()+'</details>':'')+outing.panel(button)+taskPanel(life,doors,button)+'<div id="apps">'+
 button('mine','红标 · 找爱车','hot')+button('junk','东门回收站')+button('paint','爱车喷漆 · 15')+button('tune','动力升级 · 40')+button('repair','维修 · 20')+button('coat','换装 · 30')+


 button('save','立即存档')+button('weather','切换天气')+button('dusk','等到日落')+button('night','等到夜晚')+
 doors.map(d=>button(d.id,'↗ '+d.name)).join('')+button('home','↗ 田径场')+
 button('close','收起手机　 P','wide')+'</div><p class="note">'+note+'</p><p>点击地点设置步行或驾车目标。'+(car?car.name+'　耐久 '+Math.round(100-(car.damage||0))+'%':'靠近载具后可维修')+'</p>'
}
$('phone').onclick=e=>{
 let cmd=e.target.dataset.do;if(!cmd)return
 let msg='',o=riding||near()
 const out=outing.action(cmd,pos(),room>=0)
 if(out?.isVector3){race=-1;marker=out;togglePhone();notify('已开启导航');return}
 if(typeof out==='string'){showPhone(out);$('phone details').open=true;notify(out);return}
 if(cmd==='close')return togglePhone()
 if(cmd==='visit'){const text=visitNext();togglePhone();notify(text);return}
 if(cmd==='track'){life.track=life.track===false;showPhone();return}
 if(cmd==='mine'||cmd==='junk'){race=-1;marker=cmd==='mine'?own.root.position.clone():depot.clone();togglePhone();return}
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
 else if(cmd==='dusk'||cmd==='night'){
  if(heat||riding||race>=0||room>=0)msg='请在无通缉、未比赛时步行到室外'
  else{
   const hour=cmd==='dusk'?17.7:21
   time+=((hour-8)*40-time%960+960)%960
   nextWeather=time+150;lighting(pos(),time,weather);msg=cmd==='dusk'?'傍晚 17:42':'夜间 21:00'
  }
 }
 else if(cmd==='save')msg=writeSave()?'已保存在本机':'浏览器禁止本地存储'
 else{
  if(race>=0)return showPhone('先完成或取消当前挑战')
  marker=cmd==='home'?pt(129,34):doors[+cmd].p.clone()
  togglePhone();notify(room<0?'已设定目的地':'按 E 离开室内后查看路线');return
 }
 showPhone(msg)
}
import {cinema} from './cinema.js'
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
 r.setPixelRatio(low?.78:Math.min(devicePixelRatio,cinematic?1.15:1.5));r.shadowMap.enabled=!low
 save('quality',$('quality').value)
}
$('quality').value=read('quality','high');$('quality').onchange=setQuality;setQuality()

let best=Number(read('best',0))
for(let k of ['sens','vol','ambientVol','trafficVol','actionVol','hintMode']){$(k).value=read(k,$(k).value);$(k).oninput=()=>save(k,$(k).value)}
function notify(text){$('toast').textContent=text;toast=2.7}

















let alarm,raid,fishing,choice=0
const floatMesh=new T.Mesh(new T.SphereGeometry(.15,12,8),new T.MeshBasicMaterial({color:0xff4521}))
const cord=new T.Line(new T.BufferGeometry().setFromPoints([pt(0,0),pt(0,0)]),new T.LineBasicMaterial({color:0xeafffb}))
s.add(floatMesh,cord);floatMesh.visible=cord.visible=false;cord.frustumCulled=false
function floatStep(){
 floatMesh.visible=cord.visible=!!fishing
 if(!fishing)return
 floatMesh.position.set(-60,.24+sin(time*6)*.08-(fishing.t<0?.21:0),248)
 const a=cord.geometry.attributes.position
 a.setXYZ(0,player.x,1,player.z);a.setXYZ(1,...floatMesh.position.toArray());a.needsUpdate=true
}
const shore=pt(-61,240),vaultSite=pt(155,120),boardSite=pt(129,34)
const home=['电视','冰箱 · 存饭团','冰箱 · 取饭团','储物柜 · 存背包末件','储物柜 · 取末件','镜子 · 换装','睡到下个时段','收藏陈列']
const fishNames=['银鲫','青鲤','锦鲤','月光鳜']
const sideNames=['遗失的相机','古籍碎页','走失的猫']
function resetExtras(){bagOpen=false;dismissSurprise();floatMesh.visible=cord.visible=false;alarm=raid=fishing=null;choice=0;life.job=null;life.locker=[];life.fridge=0;life.collection=[];life.alert=0;life.jobsDone=0;life.cooldown=0;for(const u of cops)u.ramAt=0}
function reportIncident(text,n,victim){
 if(heat||cops.some(u=>u.v.root.visible&&dist(pos(),u.v.root.position)<26&&!occluded(pos(),u.v.root.position)))return crime(n)
 if(alarm)return
 const witness=folks.find(o=>o!==victim&&!o.down&&o.p.root.visible&&dist(o.p.root.position,pos())<24&&!occluded(o.p.root.position,pos()))
 if(!witness)return notify('附近无人目击')
 witness.emotion='害怕';witness.pause=3
 alarm={witness,text,n,left:life.alert&&dist(pos(),vaultSite)<36?1:3}
}
function points(){
 const list=[['钓',shore],['险',vaultSite]]
 if(destination)list.push(['★',destination]);if(life.job)list.push(['!',doors[life.job.route[life.job.step]].p])
 if(alarm)list.push(['报',alarm.witness.p.root.position])
 return list
}
function site(){
 if(riding||room>=0||heat||alarm||life.story&&![4,9].includes(life.story.id))return ''
 if(life.job&&dist(player,doors[life.job.route[life.job.step]].p)<5)return [['询问目击者','取回相机','归还相机'],['核对书目','拾取碎页','交还失主'],['查看食盆','寻找猫咪','送猫回家']][life.job.id][life.job.step]
 if(dist(player,shore)<7)return '抛竿'
 if(dist(player,vaultSite)<5)return '进入虚构金库挑战'
 if(life.story)return '';if(life.job&&dist(player,boardSite)<6)return '放弃委托'
 return ''
}
function action(){
 if(startNearby())return
 if(life.story&&(life.story.id===4&&dist(player,vaultSite)>5||life.story.id===9&&dist(player,shore)>7||![4,9].includes(life.story.id))&&!raid&&!fishing){sceneStep(0,'use');return}
 if(film||riding||transition)return
 if(room===0){
  if(heat)return notify('先摆脱追捕')
  const l=life.locker,b=life.bag,i=b.indexOf('饭团')
  if(!choice)inside.news(life.news,skyNames[weather]);if(!choice)return notify(life.news+' · '+skyNames[weather]+' · '+(life.lastChase?.score||0)+' 分')
  if(choice===1&&i>=0){b.splice(i,1);life.fridge++;return notify('冷藏成功')}
  if(choice===2&&life.fridge){if(take('饭团'))life.fridge--;return}
  if(choice===3&&b.length&&l.length<30){life.stored=1;l.push(b.pop());return notify('存入 '+l.at(-1))}
  if(choice===4&&l.length){if(take(l.at(-1)))l.pop();return}
  if(choice===5){style=owned[(owned.indexOf(style)+1)%owned.length];paintJacket();return notify('已穿戴拥有的外套 '+style)}
  if(choice===6){time+=90;life.energy=100;return notify('休息 90 秒 · 体力恢复')}
  if(choice===7)return notify('委托 '+life.jobsDone+' · 鱼谱 '+(life.collection.join('、')||'尚无收藏'))
  return notify('没有可转移的物品或储物柜已满')
 }
 if(room>=0)return
 if(fishing){
  const t=fishing.t;fishing=null
  if(t>0||t< -1.55){if(life.story?.id===9)life.story.step=0;return notify('脱钩了')}
  const luck=Math.random()+.006*(life.luck-1)+(weather===1?.06:0)+(surface.night.value>.5?.05:0)
  const i=luck>.96?3:luck>.8?2:luck>.48?1:0,name=fishNames[i]
  if(life.story?.id===9){life.story.step++;if(life.story.step===3){life.giant=true;cash+=88;notify('河中巨物 · ¥88')}}if(surface.night.value>.5)life.nightFish=1;if(!life.collection.includes(name))life.collection.push(name)
  const price=[6,12,26,58][i];cash+=price;return notify(name+' · 已出售 ¥'+price)
 }
 if(raid){
  if(raid.escape||dist(player,vaultSite)>7)return
  if(Math.abs(sin(raid.t*3))<.42){raid.hits++;raid.t+=.64;beep(820,.1)}
  else raid.left-=2
  if(raid.hits>=3){raid.escape=true;raid.left=130;crime(life.story?.id===4?5:2);headline('金库警报 · 带着筹码脱离追捕')}
  return
 }
 const a=site()
 if(life.job&&a&&dist(player,doors[life.job.route[life.job.step]].p)<5){
  const j=life.job;j.step++
  if(j.step===3){complete(15+j.id);cash+=115;life.jobsDone++;life.job=null;return notify('委托完成 · ¥115')}
  return notify([['同学在图书馆看见相机','找到了相机'],['缺页落在教学楼','碎页已收好'],['找到一串猫爪印','小猫跟上来了']][j.id][j.step-1]+' · 目标已更新')
 }
 if(heat||alarm)return notify('先脱离追捕')
 if(a==='抛竿'){fishing={t:2+Math.random()*4};beep(380,.14)}
 if(a==='进入虚构金库挑战'){
  if(life.cooldown>0||life.job)return notify('区域冷却或已有委托')
  raid={hits:0,t:0,left:14};life.alert=90;reportIncident('金库警报',1)
 }
 if(a==='放弃委托'){life.job=null;return notify('委托已取消')}
 if(a==='接随机委托'){
  const id=Math.floor(Math.random()*3)
  life.job={id,step:0,route:[[2,3,0],[3,2,1],[1,4,0]][id],left:300}
 }
}
function extras(dt){floatStep()
 const lines=[];if(life.story)lines.push(sceneStep(dt))
 life.alert=Math.max(0,life.alert-dt);life.cooldown=Math.max(0,life.cooldown-dt)
 if(alarm){
  if((alarm.left-=dt)<=0){crime(alarm.n);headline(alarm.text+' · 目击者已报警');alarm=null}
  else lines.push('目击者报警中　'+alarm.left.toFixed(1)+' s')
 }
 if(life.alert&&dist(pos(),vaultSite)<36)lines.push('区域警戒　'+Math.ceil(life.alert)+' s')
 if(room===0)lines.push('[ / ] 选择　Enter 使用　B 过夜',home[choice]+'　冷藏 '+life.fridge+'　储物 '+life.locker.length+'/30')
 if(life.job){
  const j=life.job,d=doors[j.route[j.step]]
  if((j.left-=dt)<=0){life.job=null;notify('委托超时')}
  else lines.push(sideNames[j.id]+' '+(j.step+1)+'/3　'+Math.ceil(j.left)+' s',d.name+' · '+Math.round(dist(pos(),d.p))+' m')
 }
 if(raid){
  const a=raid;a.t+=dt;a.left-=dt
  if(a.left<=0||(!a.escape&&(riding||dist(player,vaultSite)>7))){raid=null;life.cooldown=60;notify('金库挑战失败')}
  else if(a.escape&&!heat&&dist(pos(),vaultSite)>36){complete(18);if(life.story?.id===4)life.story.step=1;cash+=230;life.cooldown=150;raid=null;notify('筹码兑现 · ¥230')}
  else lines.push(a.escape?'离开警戒区并消星':('Enter 对齐 '+a.hits+'/3　'+(Math.abs(sin(a.t*3))<.42?'◆ 现在！':'◇ 等待')),Math.ceil(a.left)+' s')
 }else if(fishing){
  let t=fishing.t;fishing.t-=dt
  if(t>0&&fishing.t<=0)beep(960,.2)
  if(t< -1.55||riding||heat||dist(player,shore)>7){if(life.story?.id===9)life.story.step=0;fishing=null;notify('鱼跑了')}
  else lines.push(t>0?'浮漂起伏 '+('·'.repeat(1+Math.floor(t*3)%3)):'鱼咬钩！Enter 收竿')
 }else if(site())lines.push('Enter · '+site())
 if(heat)lines.push(['','巡警','巡警','机动组','机动组','特勤组'][stars()]+' · '+(riding?'车辆拦截':'地面搜索'))
 around(dt,lines);const str=lines.join('\n');if($('extra').textContent!==str)$('extra').textContent=str
}


function reset(){revive();resetExtras();hurtAt=-20;patrol.clear();live.reset();chaos.reset();heli.update(0,false);heli.announced=false;airborneSight=false;rotorAt=0;for(const u of cops)u.wait=0;weapon=attackCD=punch=reload=reloading=0;ammo=capacity.slice();firing=false;footReset();quiet=false;dispute.clear();sideStep=dodgeTime=0;hornAt=-1;lightMode=0;lastStage=-2;transition=null;physics.reset();velocity.setScalar(0);impact=landing=boom=stride=0;for(let o of fleet){o.lastBump=-1;o.steer=o.bank=o.tilt=0;if(o.hinges)for(let h of o.hinges)h.rotation.y=0}first=false;film=0;$('cinema').hidden=true;for(let u of cops)u.p.root.visible=u.out=u.v.root.visible=false;room=-1;heat=caught=escape=pulseAt=previousStars=0;police.root.visible=false;camDistance=4.6;filter.reset();
 fleet.forEach((o,i)=>{o.slide=0;o.root.position.copy(slots[i][0]);o.root.rotation.y=-(o.yaw=slots[i][1]);o.speed=0;o.body.rotation.set(0,0,0);o.body.position.y=0;for(let w of o.wheels)w.spring=w.travel=0})
 riding=null;player.set(129.2,0,34.4);hero.root.visible=true;angle=camYaw=vy=look=step=0;pitch=.24;race=-1;marker=null;toast=0;$('toast').textContent=''
}
import {stories,catalog} from './journal.js'
import {archive,slotKey,validate} from './archive.js'
const defaults=structuredClone(life)
let shot='',nextShot=0,checking=0
function medals(l=life){return catalog(l,progressOf(l).tasks)}
function award(){life.completed=Object.keys(life.done||{}).length
 life.medals??={}
 const fresh=[]
 medals().forEach((a,i)=>{
  if(a.value>=a.max&&!life.medals[i]){
   life.medals[i]=Date.now();fresh.push(a.name)
   if(i===9||i===19||i===38){cash+=100;fresh.push('奖金 ¥100')}
   if(i===15){if(!owned.includes(4))owned.push(4);fresh.push('极光外套')}
  }
 })
 if(fresh.length){$('trophy').textContent='🏆 '+fresh.join(' · ');$('trophy').animate([{opacity:1},{opacity:1,offset:.82},{opacity:0}],{duration:3700});autosave=61}
}
function carHome(){
 own.root.position.copy(slots[0][0]);own.yaw=slots[0][1];own.root.rotation.set(0,-own.yaw,0)
 own.speed=own.slide=own.jump=own.bank=own.steer=own.tilt=own.damage=0
 own.root.visible=true;deform(own);chaos.update(0,time,[own]);repaint()
}
function unstuck(o){
 if(time<(o.unstuckAt||0))return notify('脱困冷却中')
 if(Math.abs(o.speed)>2||o.jump>0)return notify('停稳后再脱困')
 const p=o.root.position
 for(let d=1;d<=8;d+=.5)for(let i=0;i<24;i++){
  const v=p.clone().addScaledVector(forward(o.yaw+pi+i*pi/12),d)
  if(traffic.some(t=>dist(v,t.root.position)<4))continue
  if([-1.65,0,1.65].some(k=>{const q=v.clone().addScaledVector(forward(o.yaw),o.bike?k*.45:k);return blocked(q.x,q.z,o.bike?.48:1.08,o)}))continue
  o.unstuckAt=time+4;v.y=0;p.copy(v);o.root.rotation.set(0,-o.yaw,0)
  o.slide=o.jump=o.speed=o.steer=o.bank=o.tilt=0;race=-1
  return notify('原地脱困 · '+d+' m')
 }
 notify('附近没有安全落点')
}
function clearWorld(){roadsideFX.restore();
 cleanScene();restoreWalls(blocks);shot='';nextShot=0
 for(const v of fleet.splice(10)){if(v.name==='巡逻警车')v.root.visible=false;else traffic.push(v)}
 slots.length=10
 for(const k of Object.keys(life))delete life[k]
 Object.assign(life,structuredClone(defaults),{photos:[],birdPhotos:[],medals:{},done:{}})
 for(const v of fleet){v.damage=0;v.taken=false;v.wreck=v.burning=false;deform(v)}
 for(const o of catList){o.follow=o.scared=0;o.root.position.set(o.x,0,o.z)}
 for(const o of loot)o.ready=0
 for(const o of folks){o.angry=o.down=o.stun=o.pause=o.until=0;o.emotion='平静';o.reportedAt=0}
 for(const o of traffic){o.wreck=o.burning=false;o.damage=0;deform(o)}
 autosave=0;checking=0
 reset()
}
function newRun(){
 if((begun||read('slot',''))&&!confirm('新游戏将替换自动存档。手动存档保留，确定继续？'))return
 clearWorld();time=weather=style=bonus=best=elapsed=0;cash=120;owned=[0];nextWeather=155;repaint();paintJacket();start();writeSave()
}
function diary(dt){
 life.seconds=(life.seconds||0)+dt;life.peak=Math.max(life.peak||0,stars())
 life.top=Math.max(life.top||0,Math.abs(riding?.speed||0)*3.6)
 checking-=dt;if(checking<=0||autosave>=60){checking=.4;award()}
}
function snapshot(){
 const el=document.createElement('canvas');el.width=320;el.height=180
 el.getContext('2d').drawImage(r.domElement,0,0,320,180)
 shot=el.toDataURL('image/jpeg',.69)
}

const double=student(), anomaly=group(s),dish=group(s),trial=group(s),phantom=group(s)
const extrasCast=group(s)
for(let i=0;i<6;i++){
 const passer=person(colors[i],0x283347)
 extrasCast.add(passer.root);passer.root.position.set(129+(i<3?i-3:i-2)*1.3,0,16);passer.root.rotation.y=Math.PI
}
const masks=folks.map(()=>{const cat=catList[0].root.clone();s.add(cat);cat.visible=false;return cat})
const lightOrb=new T.Mesh(new T.SphereGeometry(.24),new T.MeshBasicMaterial({color:0x52efff}))
inside.avatar.root.parent.add(lightOrb)
const saucer=new T.Mesh(new T.SphereGeometry(4,28,14),new T.MeshStandardMaterial({color:0x273464,emissive:0x371663}))
saucer.scale.y=.25;dish.add(saucer)
for(let i=0;i<14;i++)block(dish,cos(i*.45)*3.9,0,sin(i*.45)*3.9,.34,.25,.34,0x66ffea)
for(let j=0;j<6;j++)block(phantom,0,j*2.5,0,7,2.25,6,j%2?0x653a9d:0x1e2545)
for(let i=0;i<3;i++){
 const tower=group(trial,(i-1)*3,0,0)
 for(let j=0;j<5;j++)block(tower,0,.5+j,0,2,.94,2,j%2?0xf2be56:0x485772)
}
const pin=new T.Mesh(new T.OctahedronGeometry(.42),new T.MeshBasicMaterial({color:0x60ffda}))
anomaly.add(pin)
let destination=null,maskOn=false
function cleanScene(){
 for(const o of [extrasCast,double.root,anomaly,dish,trial,phantom,lightOrb])o.visible=false
 if(maskOn)folks.forEach((o,i)=>{masks[i].visible=false;o.p.root.visible=!o.offDuty})
 maskOn=false;destination=null
}
cleanScene()
function selectQuest(id){
 if(raid||fishing||film||room>=0){alert('请先结束事件并回到室外');return false}
 cleanScene();life.job=null
 life.story=life.story?.id===id?null:{id,step:0,age:0,hold:0,trail:[],shots:[],actor:0}
 if(!active){writeSave();start()}return true
}
function complete(id){
 life.done??={};life.done[id]=1;autosave=61
}
function sceneStep(dt,key=''){
 const q=life.story
 if(!q)return ''
 const id=q.id,p=pos(),field=pt(129,34),night=surface.night.value>.48
 const at=(x,z)=>pt(x,z),enter=key==='use',photo=key==='photo'
 const seen=(v,range=42)=>{let u=v.clone();u.y+=1;u.project(c);return dist(v,p)<range&&Math.abs(u.x)<.85&&Math.abs(u.y)<.91&&u.z<1&&u.z>0&&!occluded(p,v)}
 let text='',win=false,target=null
 q.age+=dt
 const go=(v,msg)=>{target=v;text=msg;return enter&&dist(p,v)<5&&room<0&&!riding}
 function face(v){double.root.visible=true;double.root.position.copy(v);double.root.lookAt(p.x,0,p.z);double.pose(time*7,.6)}
 switch(id){
 case 0:
  go(doors[3].p,'图书馆入口 · Enter 等到凌晨两点')
  if(enter&&room<0&&dist(p,target)<5){time+=((720-time%960)+960)%960;q.step=1}
  if(room===3){
   lightOrb.visible=q.step===1;lightOrb.position.set(3,1,-5)
   text=q.step?'靠近蓝光 · Enter 调查':'先到室外入口等待'
   win=q.step&&enter&&dist(inside.avatar.root.position,lightOrb.position)<2.5
  }else if(q.step)text='E 进入图书馆寻找蓝光'
  break
 case 1:case 11:{
  const u=id===11,v=at(129,16)
  if(!night&&!q.step){dish.visible=double.root.visible=extrasCast.visible=false;if(go(field,'田径场 · Enter 等到夜晚'))time+=(520-time%960+960)%960;break}
  if(q.step){dish.visible=false;win=go(v,'Enter 回收坠落样本');break}
  if(u){dish.visible=true;dish.position.set(129+sin(time)*2,9,16);dish.rotation.y=time}
  else{extrasCast.visible=true;double.root.visible=false;if(lens.held||photo)face(v)}
  go(v,u?'对准飞碟按 K':'右键聚焦 · K 拍六人中间的第七人')
  if(photo&&seen(u?dish.position:v)){pendingPhoto=stories[id][0]+Date.now();photoCast=id;if(u)q.step++;else win=true}
  break}
 case 2:case 12:{
  const v=[doors[2].p,doors[3].p,doors[0].p][q.step]
  if(id===12){
   maskOn=true;folks.forEach((o,i)=>{let m=masks[i];m.visible=!o.offDuty&&!o.dead;m.position.copy(o.p.root.position);m.rotation.y=o.p.root.rotation.y;o.p.root.visible=false})
  }else if(q.step===2){phantom.visible=true;phantom.position.copy(v);phantom.position.y=8+sin(time)}
  if(go(v,(id===12?'解除变猫信标':'调查异界入口')+' '+(q.step+1)+'/3 · Enter'))win=++q.step===3
  break}
 case 3:{
  const car=fleet[4]
  if(riding===car)q.step=1
  if(!q.step||riding!==car)go(car.root.position,'找到紫电 · F 驾驶')
  else{go(field,car.damage>25?'先维修至损伤不超过25%':'开到田径场并停车');win=dist(p,field)<8&&Math.abs(car.speed)<1&&!(car.damage>25)}
  break}
 case 4:go(vaultSite,'超市外 Enter 挑战金库 · 五星脱身');if(raid)text='完成金库并脱身';win=q.step===1;break
 case 5:
  if(!q.step){if(go(field,'Enter 开始五星挑战')){crime(5);q.step=1}}
  else if(q.step===1){if(stars()<5)crime(1);q.hold+=dt;text='坚持五星 '+Math.floor(q.hold)+'/180 s';if(q.hold>=180)q.step=2}
  else{text='甩开所有追兵';win=!heat}
  break
 case 6:{
  let o=folks[q.actor]
  if(!o?.p.root.visible||o.dead){q.actor=folks.findIndex(a=>a.p.root.visible&&!a.dead);o=folks[q.actor]}
  if(o){go(o.p.root.position,'悬赏 · 拍摄 '+o.name+'（K）');win=photo&&seen(target,15)}
  break}
 case 7:{
  q.last??=p.clone().addScaledVector(forward(camYaw),-10).toArray()
  const v=new V().fromArray(q.last),d=dist(v,p)
  if(d>3)v.lerp(p,Math.min(1,dt*2.7/d))
  face(v);q.last=v.toArray()
  if(!q.step){text='回头寻找跟踪者 · K 拍照';if(photo&&seen(v,16))q.step++}
  else{text='拉开 35 米距离';win=d>35}
  break}
 case 8:{
  const targets=[...cops.filter(o=>o.v.root.visible).map(o=>o.v.root.position),...catList.map(o=>o.root.position),fleet[7].root.position]
  const group=q.step===0?targets.slice(0,-5):q.step===1?targets.slice(-5,-1):targets.slice(-1)
  text='K 拍摄'+['出勤的巡逻车','校园猫','巴士'][q.step]+' '+(q.step+1)+'/3'
  target=group[0];if(photo&&group.some(v=>seen(v,30)))win=++q.step===3
  break}
 case 9:go(shore,'滨河钓点 · 连续成功收线 '+q.step+'/3');win=q.step>=3;break
 case 10:{
  const cat=catList[0]
  if(!q.step){go(cat.root.position,'按 B 喂标记的猫');if(cat.follow>0){q.step++;cat.follow=0}}
  else{const v=doors[0].p;cat.root.position.lerp(v,dt*.45);win=go(v,'跟随橘猫 · Enter 拾取礼物');if(win)take('饭团')}
  break}
 case 13:{
  q.last??=p.toArray()
  if(dist(p,new V().fromArray(q.last))>1&&q.step===0){q.last=p.toArray();q.trail.push(q.last);if(q.trail.length>=20){q.step=1;q.age=0}}
  text='移动留下脚印 '+q.trail.length+'/20'
  if(q.step){const v=new V().fromArray(q.trail[Math.floor(q.age*2)%20]);face(v);win=go(v,'截住分身 · Enter')}
  break}
 case 14:
  if(!q.step){if(go(field,'Enter 开启独立拆迁模拟'))q.step=1}
  else{
   trial.visible=true;trial.position.set(129,0,20)
   q.at??={}
   let best=Infinity,hit=-1
   trial.children.forEach((t,i)=>{
    const a=q.at[i]==null?0:Math.min(1,(q.age-q.at[i])*1.35)
    t.visible=true;t.scale.y=1-.96*a*a;t.rotation.z=.16*a
    const v=t.getWorldPosition(new V());v.y+=.3
    const off=Math.abs(v.clone().project(c).x)
    if(photo&&!q.shots.includes(i)&&seen(v,24)&&off<best){best=off;hit=i}
   })
   if(hit>=0){q.shots.push(hit);q.at[hit]=q.age;const v=trial.children[hit].getWorldPosition(new V());fx.burst(v,'collapse');impact=.2}
   text='朝向模拟楼 · K 逐座拆除 '+q.shots.length+'/3';win=q.shots.length===3&&q.age-q.at[q.shots[2]]>.85
  }break
 }
 if(win){
  complete(id);life.story=null;cash+=160;cleanScene();notify(stories[id][0]+' · ¥160');return ''
 }
 destination=target;anomaly.visible=!!target&&room<0
 if(target){anomaly.position.copy(target);anomaly.position.y=2.8+sin(time*3)*.18;pin.rotation.y=time;text+=' · '+Math.round(dist(p,target))+'m'}
 return stories[id][0]+'\n'+text
}

const roadsideFX=roadside(obstacles,fx)
const hiddenStories=[1,2,7,11,12,13]
const markers=[]
function missionRing(id,x,z,name,secret=false){
 let p=pt(x,z)
 outer:for(let d=0;d<14;d++)for(let i=0;i<16;i++){
  const a=x+d*cos(i*pi/8),b=z+d*sin(i*pi/8)
  if(within(a,b,campus)&&!blocked(a,b,.45)&&markers.every(m=>dist(m.p,pt(a,b))>6)){p=pt(a,b);break outer}
 }
 const root=group(s,p.x,.12,p.z),color=secret?0xcd8aff:0xffc34f
 const halo=new T.Mesh(new T.RingGeometry(1.88,2.12,48),new T.MeshBasicMaterial({color,side:T.DoubleSide}))
 halo.rotation.x=-pi/2;root.add(halo)
 const glow=new T.Mesh(new T.CylinderGeometry(2,2,.45,48,1,true),new T.MeshBasicMaterial({color,transparent:true,opacity:.19,side:T.DoubleSide,depthWrite:false}))
 glow.position.y=.24;root.add(glow)
 const g=canvas(512);g.canvas.height=96;g.fillStyle='#092231e6';g.fillRect(0,0,512,96);g.fillStyle=secret?'#e0b7ff':'#ffdd85';g.textAlign='center';g.font='bold 35px Microsoft YaHei';g.fillText(name,256,61,488)
 const tag=new T.Sprite(new T.SpriteMaterial({map:tex(g)}));tag.scale.set(3.3,.62,1);tag.position.y=2.35;root.add(tag)
 const m={id,p,root,name,secret,tag};markers.push(m);return m
}
for(const [id,x,z] of [[0,-141,-88],[3,32,-38],[4,155,111],[5,130,-65],[6,145,-198],[8,-40,91],[9,-65,236],[10,122,39],[14,129,48],[15,129,34],[16,-136,-100],[17,150,120]])missionRing(id,x,z,id<15?stories[id][0]:sideNames[id-15])
let surprise=null,bagOpen=false,selected=0
function dismissSurprise(){
 if(!surprise)return
 s.remove(surprise.root);surprise.root.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
 markers.splice(markers.indexOf(surprise),1);surprise=null
}
function nearestMission(){
 if(room>=0||heat||life.job||life.story||alarm||raid||fishing)return null
 return markers.find(m=>dist(pos(),m.p)<3.1)
}
function startNearby(){
 const m=nearestMission()
 if(!m)return false
 if(riding){notify('下车后按 Enter 接取');return true}
 if(m.id===10&&catList[0].dead){notify('小橘不在，重生后再来');return true}
 if(m.id===4&&life.cooldown>0){notify('区域冷却中');return true}
 if(m.id<15){selectQuest(m.id);dismissSurprise();life.encounterIn=75}
 else{const id=m.id-15;life.job={id,step:0,route:[[2,3,0],[3,2,1],[1,4,0]][id],left:300}}
 notify('已接取 · '+m.name);return true
}
function around(dt,lines){
 const idle=room<0&&!life.story&&!life.job&&!raid&&!heat&&!fishing&&!alarm
 if(idle){
  life.encounterIn=(life.encounterIn??32)-dt
  if(!surprise&&life.encounterIn<=0){
   const pool=hiddenStories.filter(i=>!life.done?.[i])
   const ids=pool.length?pool:hiddenStories,id=ids[Math.floor(Math.random()*ids.length)]
   const v=pos().clone().addScaledVector(forward(camYaw),15);if(!within(v.x,v.z,campus))v.copy(pos())
   surprise=missionRing(id,v.x,v.z,'？ '+stories[id][0],true)
   life.encounterIn=65;notify('附近发生异常 · 紫色问号')
  }else if(surprise&&life.encounterIn<=0){dismissSurprise();life.encounterIn=45}
 }
 let close=null
 for(const m of markers){
  const d=dist(m.p,pos())
  m.root.visible=idle&&d<82;m.tag.visible=d<29&&d>4.5&&dist(c.position,m.p)>5;m.tag.position.y=2.45+.13*sin(time*3)
  if(idle&&d<24&&(!close||d<dist(close.p,pos())))close=m
 }
 if(close){
  const d=dist(close.p,pos())
  lines.push((close.secret?'奇遇 · ':'支线 · ')+close.name+'　'+Math.ceil(d)+'m')
  lines.push(d<3.1?(riding?'F 下车再接取':'Enter 接取'):(close.secret?'紫圈 · 限时 '+Math.ceil(life.encounterIn)+'s':'走进金色光圈')+(life.done?.[close.id]?' · 已完成':' · 可解锁成就'))
 }
 if(room<0&&roomNear()>=0&&!life.visited.includes(roomNear()))lines.push('E 首次探索 · 主线进度与奖金')
 if(room<0&&dist(pos(),shore)<12&&life.collection.length<4)lines.push('鱼类图鉴 '+life.collection.length+'/4 · Enter 抛竿')
 if(room<0&&!riding&&life.bag.includes('饭团')&&life.hp<80)lines.push('Q 吃饭团恢复生命')
 if(riding&&Math.abs(riding.speed)<2)lines.push('R 附近脱困 · B 后视 · F 下车')
 if(caught>0)lines.push('逮捕倒计时 '+Math.max(0,2.9-caught).toFixed(1)+'s · 拉开距离')
 bagUI()
}
function bagUI(){
 const el=$('pack'),bag=life.bag
 if(selected>=bag.length)selected=0
 const names=bag.map((n,i)=>i===selected&&bagOpen?'【'+n+'】':n)
 const txt=bagOpen?'背包 '+bag.length+'/10　← → 选择　Enter 使用 / 装备　Delete 丢弃　B 返回\n'+(names.join('　')||'空背包'):'Shift+B 背包 '+bag.length+'/10　Q 饭团 ×'+bag.filter(n=>n==='饭团').length+'　Z '+(chosen()||'无投掷物')
 if(el.textContent!==txt)el.textContent=txt
 el.classList.toggle('opened',bagOpen)
 el.hidden=atlas||phone||!!film||!!riding||room>=0||hide
}
function packKey(k){
 const bag=life.bag
 if(k==='Escape'||k==='KeyB')bagOpen=false
 if(k==='ArrowRight'||k==='ArrowLeft')selected=(selected+(k==='ArrowRight'?1:-1)+bag.length)%(bag.length||1)
 if(k==='Delete')bag.splice(selected,1)
 if(k==='Enter'&&bag.length){
  const n=bag[selected]
  if(n==='饭团')useItem(true)
  else if(throwables.includes(n)){life.tossItem=n;notify('已装备 '+n+' · 按住 Z')}
  else notify(n==='猫粮'?'靠近猫按 B 喂食':'东门回收站按 B 出售')
  bagOpen=false
 }
 bagUI()
}

reset()
function control(dt){
 if(seat){
  angle+=wrap(seat.yaw-angle)*(1-Math.exp(-dt*13))
  hero.root.rotation.y=-angle
  if(heat||keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD)seat.leaving=true
  if(sitPose(seat,hero,dt,time))seat=null
  return
 }
 if(vault){
  if(vaultStep(vault,hero,dt)){vault=null;landing=.11;stride=0;sound?.hit(390,.18,.37)}
  return
 }
 let key=k=>keys[k]?1:0,f=key('KeyW')-key('KeyS'),d=key('KeyD')-key('KeyA'),run=key('ShiftLeft')||key('ShiftRight')
 f=outing.input(riding,f,d,key('Space'))
 if(riding){
  let o=riding,p=o.root.position,brake=key('Space')
  const old=o.yaw
  if(o.wreck){o.speed=0;return}
  drive(o,dt,f,d,brake,weather===1,paved)
  if(first&&look>0)camYaw+=wrap(o.yaw-old)
  let dir=forward(o.yaw),q=p.clone().addScaledVector(dir,dt*o.speed).addScaledVector(forward(o.yaw+pi/2),dt*o.slide)
  if(!(o.air&&p.y>2)){
   const probe=q.clone().addScaledVector(dir,(o.speed<0?-1:1)*(o.bike?.6:1.21))
   roadsideFX.hit(probe,o,dir);roadsideFX.hit(q,o,dir)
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
  if(!(o.air&&p.y>2)&&((o.bike?[-.6,.6]:[-1.21,0,1.21]).some(l=>blocked(q.x+l*dir.x,q.z+l*dir.z,o.bike?.36:.91,o))||traffic.some(v=>race<0&&dist(q,v.root.position)<2.8&&dist(q,v.root.position)<dist(p,v.root.position)))){
if(damageAt(o.speed)&&time-(o.lastBump??-1)>.65){o.lastBump=time;impact=Math.min(.33,Math.abs(o.speed)*.017);sound?.hit(1300,.36,.54);sound?.space.crash(Math.abs(o.speed),Math.abs(o.speed)>18);sample('impactMetal_heavy_000',Math.min(.62,Math.abs(o.speed)/39));if(Math.abs(o.speed)>18)sample('impactGlass_heavy_000',.53);const end=o.speed>0?-1:1
 const side=forward(o.yaw+pi/2),nose=q.clone().addScaledVector(dir,-end*1.86)
 const touch=[-1,1].filter(k=>blocked(nose.x+side.x*k*.79,nose.z+side.z*k*.79,.35,o))
 fx.burst(nose.clone().add(new V(0,.86,0)),Math.abs(o.speed)>18?'glass':'impact')
 const lateral=touch.length===1?touch[0]*.8:clamp(o.slide*.2,-.72,.72)
 o.crumple={x:0,speed:Math.min(26,Math.abs(o.speed))}
 o.impacts??=[];o.impacts.push([lateral,end*2,damageAt(o.speed)*1.55]);if(o.impacts.length>8)o.impacts.shift()
 o.damage=clamp((o.damage||0)+damageAt(o.speed),0,100);if(Math.abs(o.speed)>11)harm(Math.abs(o.speed)-11);notify('碰撞 · 耐久 −'+damageAt(o.speed)+'　剩余 '+(100-o.damage)+'%');beep(96,.13)}
   o.slide=0
   const slideTo=[pt(q.x,p.z),pt(p.x,q.z)].sort((a,b)=>dist(b,p)-dist(a,p)).find(v=>dist(v,p)>dist(q,p)*.42&&!traffic.some(t=>dist(v,t.root.position)<2.8)&&[-1.21,0,1.21].every(l=>!blocked(v.x+l*dir.x,v.z+l*dir.z,o.bike?.36:.91,o)))
   if(slideTo){p.x=slideTo.x;p.z=slideTo.z;o.speed*=.96}
   else o.speed*=-.12;o.yaw=old;for(let w of o.wheels)w.spring=-.88
  }else{outing.advance(q,o,dist(q,p));p.copy(q)}
  o.root.rotation.y=-o.yaw;o.body.rotation.z=o.bank;o.body.rotation.x=o.tilt;compression(o,dt)
  if(o.brakes)o.brakes.emissiveIntensity=brake||f*o.speed<0?3:.24
  o.wheels.forEach(w=>w.rotation.x-=dt*o.speed/.357)
  if(o.bike){player.copy(p);hero.root.rotation.y=-o.yaw;step+=dt*o.speed;hero.pose(step,o.top===8?1:0,false,true)}
  if(look<=0)camYaw+=wrap(o.yaw+Math.atan2(o.slide,Math.max(5,Math.abs(o.speed)))*.38-camYaw)*(1-Math.exp(-dt*(first?16:5.1+Math.abs(o.speed)*.11)))
 }else{
  let dir=forward(camYaw).multiplyScalar(f).addScaledVector(forward(camYaw+pi/2),d).normalize()
  run=run&&!winded&&life.energy>1
  if(run){quiet=false;crouching=false}
  crouch=ease(crouch,crouching?1:0,13,dt)
  dodgeTime=Math.max(0,dodgeTime-dt)
  const phase=Math.sin(Math.PI*dodgeTime/.39)
  sideStep=ease(sideStep,phase*(dodgeAxis.dot(forward(camYaw+pi/2))),24,dt)
  let speed=crouching?1.58:quiet?1.32:run?(bonus>0?9:7):3.65,prev=player.clone()
  velocity.lerp(dir.multiplyScalar(speed),1-Math.exp(-dt*(player.y?3.7:d||f?12:17)))
  if(dodgeTime>0)velocity.copy(dodgeAxis).multiplyScalar(2.1+phase*7.2)
  const dx=velocity.x*dt,dz=velocity.z*dt
  if(!blocked(player.x+dx,player.z,.29))player.x+=dx;else velocity.x=0
  if(!blocked(player.x,player.z+dz,.29))player.z+=dz;else velocity.z=0
  jumpQueue=Math.max(0,jumpQueue-dt)
  vy-=20*dt;player.y=Math.max(0,player.y+vy*dt)
  if(!player.y){if(vy< -3){landing=.13;sound?.hit(350,.24,.64)}vy=0
   if(jumpQueue>0){jumpQueue=0;vy=7.1;crouching=false}
  }
  let moved=Math.hypot(player.x-prev.x,player.z-prev.z),lastStep=step
  cash+=outing.advance(player,null,moved)
  stride=ease(stride,Math.min(1,moved/dt/5.7),15,dt)
  if(!player.y)step+=moved*(quiet||crouching?3.9:2.58-.62*stride)
  if(!player.y&&Math.floor(lastStep/pi)!==Math.floor(step/pi)){
   const hard=paved(player.x,player.z),power=crouching?.042:quiet?.08:.19+.13*stride
   if(!stepSound(hard?'concrete':'grass',power*1.36))sound?.hit(hard?620+Math.random()*120:1180+Math.random()*360,hard?.11:.17,power)
   if(weather===1)sound?.hit(3300,.14,power*.35)
  }
  const facing=weapon||punch||lens.held||first
  if(!facing&&moved>.00001)angle+=wrap(Math.atan2(velocity.x,-velocity.z)-angle)*(1-Math.exp(-dt*15))
  if(facing)angle+=wrap(camYaw-angle)*(1-Math.exp(-dt*24))
  const bearing=moved>.00001?Math.atan2(player.x-prev.x,prev.z-player.z)-angle:0
  airBlend=ease(airBlend,player.y>0?1:0,player.y?19:25,dt)
  hero.root.rotation.y=-angle
  hero.pose(step,stride,player.y>0,false,time,landing,crouch,cos(bearing),sin(bearing),airBlend,vy)
  hero.chest.rotation.x-=phase*.54
  hero.hips.position.y-=phase*.16
  for(let j of hero.joints)j.arm.rotation.z+=phase*j.d*.45

 }
}
const checkpoint=new T.Group();s.add(checkpoint)
const glow=new T.MeshBasicMaterial({color:0xffb530,transparent:true,opacity:.68,side:T.DoubleSide})
const hoop=new T.Mesh(new T.TorusGeometry(3.4,.135,8,48),glow);hoop.rotation.x=pi/2;hoop.position.y=.14;checkpoint.add(hoop)
const beacon=new T.Mesh(new T.OctahedronGeometry(.75),glow);checkpoint.add(beacon)
function goal(){return race>=0?route[race]:marker}
function progress(dt){
 let target=goal()
 if(target&&dist(target,pos())<(race>=0?5:3)){
  if(race<0){notify('已到达标记地点');marker=null}

  else{
   beep(670,.15)
   if(++race===route.length){
    complete(21);race=-1;cash+=60
    if(!best||elapsed<best){best=elapsed;save('best',best);notify('新纪录　'+elapsed.toFixed(2)+' 秒')}
    else notify('完赛　'+elapsed.toFixed(2)+' 秒')
   }else if(race===1){elapsed=0;notify('计时开始')}
  }
 }
 if(race>0)elapsed+=dt
 target=goal();checkpoint.visible=!!target
 if(target){checkpoint.position.copy(target);beacon.position.y=3.3+.25*sin(time*3);beacon.rotation.y=time*2}
}
const cast=new T.Raycaster(),wallDistance=cameraGrid(T,walls)
function camera(dt=.016){
 const speed=Math.abs(riding?.speed||0)
 if(first||riding||!begun)followHeight=null
 lens.advance(dt,walkInput())
 const focus=riding?0:lens.focus
 const seated=seat?.blend||0
 const target=(first?69:58+Math.min(10,speed*.46)+(!riding?stride*3:0))-focus*(first?24:16)-seated*3
 c.fov=ease(c.fov,target,focus>.01?12:6,dt);c.updateProjectionMatrix()
 boom=ease(boom,(riding?.tilt||0)*7,5,dt)
 const rear=riding&&keys.KeyB
 dash(!rear&&first&&riding&&!riding.bike&&!riding.air&&!riding.bus?riding:null,weather,time)

 if(!begun){
  c.position.set(123.5+sin(performance.now()*.00019)*4,3.4+cos(performance.now()*.0002),39.2);c.lookAt(128,1.1,29)
 }else{
  hero.root.visible=!first&&(!riding||riding.bike)
  if(rear){
   const start=pos().clone();start.y+=riding.bus?2.75:1.88
   const direction=forward(riding.yaw+pi)
   if(first){
    c.position.copy(start);c.rotation.set(-.08,-riding.yaw-pi,0,'YXZ')
   }else{
    const offset=forward(riding.yaw);offset.y=.29;offset.normalize()
    cast.set(start,offset)
    c.position.copy(start).addScaledVector(offset,Math.max(.35,wallDistance(cast.ray,6.85)-.2))
    c.lookAt(start.addScaledVector(direction,3.1))
   }
  }else if(first){
   c.position.copy(pos()).addScaledVector(forward(riding?riding.yaw:camYaw),riding&&!riding.bike?2.36:.12)
   c.position.y+=(riding?.bus?2.12:1.62)-landing-.36*crouch-.34*seated+(!riding?.024*stride*sin(step*2)*(1-focus):0)
   c.rotation.order='YXZ';c.rotation.set(-pitch,-camYaw,0)
  }else{
  let aim=pos().clone();aim.y+=(riding?1.16:1.28)-landing-.33*crouch-.31*seated+.19*focus
  // Smooth vertical movement before collision probes so walls still retract the camera immediately.
  if(!riding){
   const h=aim.y
   if(followHeight===null||Math.abs(h-followHeight)>1.7)followHeight=h
   followHeight=ease(followHeight,h,focus>.1?24:11,dt)
   aim.y=clamp(followHeight,h-.36,h+.32)
  }
  let length=riding?nearCam?4.6:7.6:lens.place(aim,camYaw,cast,wallDistance,!!weapon)
  let offset=forward(camYaw).multiplyScalar(-cos(pitch));offset.y=sin(pitch)
  length+=boom+speed*.026;cast.set(aim,offset);cast.far=length+.2
  const hit=wallDistance(cast.ray,cast.far)
  if(!riding){
   length=lens.limit(aim,offset,camYaw,length,cast,wallDistance)
   if(length<.86)hero.root.visible=false
  }else if(hit<cast.far)length=Math.max(.48,hit-.2)
  camDistance=Math.min(length,ease(camDistance,length,focus>.01?11:5.5,dt));length=camDistance
  c.position.copy(aim).addScaledVector(offset,length);c.position.y=Math.max(.45,c.position.y)
  c.lookAt(aim.addScaledVector(forward(camYaw),riding?2.9:.75))
 }
 }
 if(!riding&&weapon)c.rotateX(combat.kick)
 if(impact>.002){c.position.y+=sin(time*91)*impact*.4;c.rotateZ(impact*.085*sin(time*61))}
 sky.position.copy(c.position);sun.target.position.copy(pos())
 lighting(pos(),time,weather)
}
let ctx,motor,gain
function audio(){
 if(!ctx&&window.AudioContext){
 ctx=new AudioContext();sound=ambience(ctx);motor=ctx.createOscillator();motor.type='triangle';gain=ctx.createGain();gain.gain.value=0;motor.connect(gain).connect(sound.traffic);motor.start()
 }
 if(ctx){guns.init(ctx);loadFoley(ctx,sound.fx)}
 ctx?.resume()
}
function beep(freq,duration){
 if(!ctx||muted)return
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
let photoCast=-1,pendingPhoto=''
import {network} from './routing.js'
const guide=guidance({markers,lockers,outing,directions:network(data.roads),doors,depot,ramps,route,own,fleet,catList,resident,staff,jobs,loot,cops,life,dist,pt,radar,g,near,closeTo,talker,roomNear,unlock,notify,
 availableSeat,benchAhead,flock,birdView,get:()=>({seat,focused:lens.held,crouching,vault,winded,quiet,dispute,weather,night:surface.night.value,atlas,p:pos(),room,riding,target:goal(),race,combo,hp:life.hp,weapon,heat,firstView:first,time}),
 mark:p=>{marker=p;race=-1;toggleMap()},reward:v=>cash+=v,capture:name=>pendingPhoto=name,redraw:drawMap})
function drawMap(){
 const p=pos(),scale=atlas?1:3.6
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#18323a';g.fillRect(0,0,760,760)
 g.translate(380,380);g.scale(scale,scale);if(!atlas)g.translate(-p.x,-p.z)
 g.drawImage(base.canvas,-380,-380,760,760)
 if(atlas){
  g.font='bold 14px Microsoft YaHei';g.textAlign='center';g.fillStyle='#fff'
  for(let [label,x,z] of [['北门',-140,-293],['联合图书馆',-143,-49],['田径场',80,-60],['东门',203,86],['大礼堂',65,233],['第一教学楼',-53,126],['宿舍区',178,-32],['体育馆',87,-185],['第一食堂',164,-239],['第二食堂',-59,220]])g.fillText(label,x,z)
 }
 for(const gate of patrol.gates)if(gate.root.visible&&!gate.bars.some(b=>b.broken)){
  const q=gate.root.position;g.save();g.translate(q.x,q.z);g.rotate(-gate.root.rotation.y);g.fillStyle='#ff4e21';g.fillRect(-6,-1.35,12,2.7);g.restore()
 }
 for(const [name,p] of points()){
  g.save();g.fillStyle='#073044';dot(p,10/Math.sqrt(scale),'#073044');g.fillStyle='#61ffdb';g.font='bold '+14/Math.sqrt(scale)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(name,p.x,p.z);g.restore()
 }
 if(heat)patrolMap(g,cops,time)
 if(heat===5&&heli.root.visible){
  const h=heli.root.position;dot(h,11/Math.sqrt(scale),'#171d2e')
  g.save();g.fillStyle='#ffcf66';g.font='bold '+(14/Math.sqrt(scale))+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('空',h.x,h.z);g.restore()
 }
 guide.draw()
 if(race>=0){path(g,route.map(t=>[t.x,t.z]));g.strokeStyle='#ffbd4877';g.lineWidth=4;g.stroke()}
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
 $('hpNum').textContent=hp
 $('hpTrack').setAttribute('aria-valuenow',hp)
 for(const bar of $('hpTrack').children)bar.style.transform='scaleX('+hp/100+')'
 $('energyBar').style.setProperty('--energy',clamp(life.energy,0,100)+'%')
 $('funds').textContent='¥ '+cash+'　'+skyNames[weather]
 $('equipped').textContent=riding?riding.name:equipment[weapon]
 $('roamStatus').textContent=outing.label()
 $('magazine').hidden=!weapon||!!riding
 $('magazine').textContent=ammo[weapon]+' / '+capacity[weapon]+(reload?'　换弹 '+reload.toFixed(1)+'s':'　R 换弹')
 showWanted(stars(),cops,caught,escape,atlas||phone||film,airborneSight)
 $('radar').hidden=room>=0
 if(room>=0){
  $('where').textContent=doors[room].name;$('goal').innerHTML='室内探索　·　P 手机'+(life.track===false?'':'<br>'+progressOf(life).summary)
  $('speed').textContent='';guide.tips();return
 }
 const p=pos(),close=near(),target=goal()
 let minutes=Math.floor(8*60+time*1.5)%1440
 $('time').textContent='JIADING  /  '+String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
 let nearest=blocks.filter(x=>x.name).reduce((a,b)=>dist(p,a.center)<dist(p,b.center)?a:b)
 $('where').textContent=p.x>30&&p.x<136&&p.z>-157&&p.z<57?'田径场':nearest.name+'附近'
 $('goal').innerHTML=atlas?'点击地图放置标记　·　右键清除<br>红色爱车 · 青色其他车辆　 M 返回':target?(race>=0?(race===0?'驶过起点开始计时':'环场计时　'+race+'/9　'+elapsed.toFixed(1)+' s'):'目的地')+'<br>◆　'+Math.round(dist(p,target))+' m　'+(race>=0?'G 取消':'M 地图'):'自由探索　 /　 P 手机<br>环场纪录　'+(best?best.toFixed(2)+' s':'暂无')
 if(!atlas&&race<0&&life.track!==false)$('goal').innerHTML+='<br><span class="tracking">'+progressOf(life).summary+'</span>'
 guide.tips()
 $('speed').innerHTML=riding?riding.name+'　'+(riding.air?'飞行':riding.speed<-.1?'R':Math.abs(riding.speed)<.12?'N':'D'+(1+Math.floor(Math.abs(riding.speed)/7)))+'　'+(100-(riding.damage||0))+'%<br><strong>'+Math.round(Math.abs(riding.speed)*3.6)+'</strong> km/h':''

}
function lock(){filter.reset();
 if(!active||phone||atlas||document.pointerLockElement)return
 try{$('world').requestPointerLock?.()?.catch(()=>{})}catch{}
}
const enterScreen=screenMode($('autoFull'),notify)
function start(){
 begun=active=true;atlas=false;hide=false;keys={};drag=null;lookReady=false;$('hud').className='';$('hud').hidden=false;$('home').hidden=true
 lock();enterScreen()
 audio();hud()
}
function pause(){bagOpen=false;chaos.cancel();lens.release();conversation=null;$('dialog').hidden=true;writeSave();phone=false;$('phone').hidden=true;filter.reset();
 active=false;keys={};atlas=false;drag=null;lookReady=false;$('home').hidden=false;$('hud').hidden=true;$('restart').hidden=false
 $('start').innerHTML='继续漫游<b>↗</b>';document.exitPointerLock?.();ctx?.suspend()
}
$('start').onclick=start
$('help').onclick=()=>{$('controls').hidden=!$('controls').hidden;$('help').innerHTML='操作与设置<b>'+($('controls').hidden?'＋':'−')+'</b>'}
$('restart').onclick=newRun
$('fresh').onclick=newRun
archive({where:id=>hiddenStories.includes(id)?'自由漫游时随机出现 · 留意紫圈':['图书馆','','','跳台附近','超市北侧','田径场东侧','第一食堂','','第一教学楼','滨河水岸','田径场南侧','','','','宿舍西侧'][id]+' · 金色光圈',main:progressOf,all:medals,life,played:()=>begun,save:writeSave,load:loadSave,select:selectQuest})
if(read('slot','')){$('start').innerHTML='继续游戏<b>↗</b>';$('start').onclick=()=>begun?start():loadSave()}

document.onpointerlockchange=()=>{firing=false;filter.reset();lookReady=false;drag=null;if(active&&!atlas&&!phone&&!bagOpen&&!document.pointerLockElement)pause()}
document.onfullscreenchange=()=>{filter.reset();if(active&&!document.fullscreenElement)pause()}
onblur=()=>{if(active)pause()}
$('world').onclick=()=>{if(active&&!atlas&&!phone&&!bagOpen&&!document.pointerLockElement)lock()}
$('world').onmousedown=e=>{if(active&&!atlas&&!phone&&!bagOpen&&!document.pointerLockElement&&e.button===0)drag={x:e.clientX,y:e.clientY}}
function walkInput(){return !bagOpen&&active&&!atlas&&!phone&&!film&&!riding&&!transition&&room<0}
$('world').oncontextmenu=e=>e.preventDefault()
$('world').addEventListener('mousedown',e=>{if(e.button===2&&walkInput()){lens.press();hud()}})
$('world').addEventListener('wheel',e=>{
 if(!walkInput()||first||e.ctrlKey)return
 e.preventDefault();lens.scroll(e.deltaY)
},{passive:false})
onmouseup=e=>{if(e.button===0){drag=null;firing=false};if(e.button===2)lens.release()}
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
function toggleMap(){chaos.cancel();lens.release();
 atlas=!atlas;keys={};hide=false;$('hud').hidden=false;$('hud').classList.toggle('big',atlas)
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
  if(!blocked(u,v,.32)){marker=pt(u,v);race=-1;toggleMap();notify('已标记目的地');return}
 }
}
onkeyup=e=>{keys[e.code]=false;if(e.code==='KeyZ'&&chaos.charging){if(walkInput()&&!seat&&!transition&&!vault)useItem(false);else chaos.cancel()}}
onkeydown=e=>{
 if(!active||film)return
 const back=e.code==='Escape'||e.code==='Tab'
 if(back&&!e.isComposing&&!e.altKey&&!e.ctrlKey&&!e.metaKey)e.preventDefault()
 if(e.repeat||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return
 let k=back?'Escape':e.code
 if(conversation){if(k==='Escape'&&!e.isComposing)closeTalk();return}
 if(vault&&k!=='Escape')return
 if(k==='KeyP'&&!atlas){togglePhone();return}
 if(phone){if(k==='Escape')togglePhone();return}
 if(bagOpen){packKey(k);return}
 if(!atlas&&!riding&&room<0&&e.shiftKey&&k==='KeyB'){bagOpen=true;keys={};bagUI();return}
 if(transition&&k!=='Escape'){
  if(k==='KeyG'&&!transition.exit)transition.race=true
  if(/^Key[WASD]$|^Shift|^Space$/.test(k))keys[k]=true
  return
 }
 if(seat&&!atlas&&!['Escape','KeyM','KeyC','KeyH','KeyV','KeyL','KeyK'].includes(k)){
  if(k==='Space')e.preventDefault()
  if(['KeyN','KeyW','KeyA','KeyD','KeyS','Space'].includes(k))seat.leaving=true
  return
 }
 if(!atlas&&k==='Enter'&&!e.repeat){action();return}
 if(!atlas&&room===0&&['BracketLeft','BracketRight'].includes(k)){choice=(choice+(k==='BracketRight'?1:home.length-1))%home.length;return}
 if(k==='KeyE'&&!atlas){goInside();hud();return}
 if(room>=0&&k!=='Escape'){if(k==='KeyB')indoorAction();keys[k]=true;return}
 if(k==='Escape'){if(atlas)toggleMap();else pause();return}
 if(k==='KeyM'){toggleMap();return}
 if(atlas)return
 if(outing.keys(k,riding,e.shiftKey)){e.preventDefault();return}
 keys[k]=true
 if(k==='Space'){e.preventDefault();jumpOrVault()}
 if(k==='KeyI'&&!riding&&dispute.settle(time,remember)){cash+=15;headline('找回了钥匙 · 好感各 +2　¥15');beep(680,.2)}
 if(k==='KeyU'&&!riding&&!player.y&&!dodgeTime&&!roll&&life.energy>=22){
  const f=Number(!!keys.KeyW)-Number(!!keys.KeyS),d=Number(!!keys.KeyD)-Number(!!keys.KeyA)
  dodgeAxis.copy(forward(camYaw)).multiplyScalar(f||d?f:-1).addScaledVector(forward(camYaw+pi/2),d).normalize()
  crouching=false;dodgeTime=.39;life.energy-=22;sound?.hit(1240,.17,.28)
 }
 if(k==='KeyN'){if(riding)honk();else rest()}
 if(k==='KeyL'&&!riding){lens.swap();notify(lens.side>0?'右肩视角':'左肩视角')}
 if(k==='KeyL'&&riding&&!riding.air){lightMode=(lightMode+1)%3;notify('车灯 · '+['自动','开启','关闭'][lightMode])}
 if(k==='KeyO'&&!riding){crouching=false;quiet=!quiet;notify(quiet?'轻步 · 冲刺或 O 恢复':'正常步行')}
 if(k==='KeyK'){
  if(life.story&&[1,6,7,8,11,14].includes(life.story.id)){sceneStep(0,'photo');return}
  if(lens.held&&!riding){
   pendingPhoto='随拍-'+Date.now()
   $('flashShot').animate([{opacity:.7},{opacity:0}],{duration:260})
  }else guide.picture()
 };if(k==='KeyB'){e.preventDefault();if(!riding)interact()}
 if(k==='KeyT'){e.preventDefault();openTalk()}
 if(k==='KeyJ')chat(2)
 if(k==='KeyY')chat(3)
 if(k==='KeyQ')useItem(true)

 if(k==='KeyZ'&&!riding&&!seat){
  if(chosen()){
   const list=throwables.filter(n=>life.bag.includes(n))
   if(e.shiftKey){life.tossItem=list[(list.indexOf(chosen())+1)%list.length];notify('已选择 '+chosen());return}
   chaos.begin();notify(chosen()+' · 松开 Z 投出')
  }
  else notify('背包中没有可投掷的道具')
 }
 if(k==='KeyX'&&!riding)strike()
 if(/^Digit[0-4]$/.test(k)){
  const n=Number(k.at(-1))
  if(n>unlock())return notify(progressOf(life).summary+' · P 查看主线')
  if(n!==weapon){combat.reset();punch=0;weapon=n;firing=false;reload=reloading=0;notify(equipment[n]);if(n&&!ammo[n])reloadGun()}
 }
 if(k==='KeyR'&&!riding)reloadGun()
 if(k==='KeyF')board()
 if(k==='KeyC'){first=!first;pitch=.09;filter.reset()}
 if(k==='KeyV'){muted=!muted;notify(muted?'声音关闭':'声音开启')}
 if(k==='KeyH'){$('hud').hidden=hide=!hide;if(hide)notify('H 恢复界面')}
 if(k==='KeyR'&&riding)unstuck(riding)
 if(k==='KeyG'){
  if(!riding){if(!player.y&&!dodgeTime){crouching=!crouching;quiet=false;notify(crouching?'蹲行 · G 站起':'站立')}return}
  race=race<0?0:-1;elapsed=0;marker=null
  notify(race===0?'环场计时　·　驶向金色标记':'已取消计时')
 }
}
worldClick()
function worldClick(){ $('world').addEventListener('mousedown',e=>{if(!e.button&&document.pointerLockElement&&walkInput()){firing=true;strike()}}) }
let last=performance.now(),tick=0
let nextFeed=0
function frame(now){
 const frameTime=(now-last)/1000,dt=combat.clock(clamp(frameTime,0,.1));last=now
 if(active&&!atlas&&!phone&&!film&&!bagOpen){
  time+=dt;look-=dt;autosave+=dt
  let [mx,my]=filter.take(dt)
  if(mx||my){camYaw+=mx;pitch=clamp(pitch+my,-.08,.94);look=1.6}
  if(room<0){
   driveTraffic(dt)
   if(transition)boarding(Math.min(.14,Math.max(dt,frameTime)));else physics.advance(dt,control)
   track(riding);impact*=Math.exp(-dt*9);landing*=Math.exp(-dt*14)
   progress(dt);simulation(dt);gunStep(dt);chaos.toss(dt,player,camYaw,pitch,[...folks,...cops]);chaos.update(dt,time,vehicles());if(!film)wanted(dt)
  }
  extras(dt)
  events(dt)
  diary(dt);if(autosave>=60){if(!writeSave())notify('自动保存失败 · 检查存储空间');autosave=0}
  if(tick%6===0)for(let d of doors)d.tag.visible=dist(pos(),d.p)<60
  if((toast-=dt)<=0)$('toast').textContent=''
  if(tick++%4===0&&!hide)hud()
 }
 if(conversation){conversation.p.speak(now*.001);if(conversation.umbrella?.visible)conversation.p.shelter()}
 if(!begun||active&&!atlas&&!phone){
  if(!begun)for(let o of walkers)o.p.root.position.copy(o.a).addScaledVector(o.d,o.t)
  if(film)tickFilm(dt);else camera(dt)












 }
 if(gain){
  let v=Math.abs(riding?.speed||0)
  sound.field(time,pos(),camYaw,traffic,surface.night.value,weather===1,room)
  sound.levels(active&&!atlas&&!phone&&!muted?Number($('vol').value):0,room>=0,first&&riding&&!riding.bike,+$('ambientVol').value,+$('trafficVol').value,+$('actionVol').value)
  sound.update(riding,weather===1,keys.KeyW)
  if(active&&!phone&&!atlas){
   const yaw=camYaw+(riding&&keys.KeyB?pi:0)
   sound.space.update(time,room,pos(),yaw,cops,film?0:heat,occluded,folks,sound.hit)
   sound.space.step(room,room>=0?inside.avatar.root.position:player,(f,d,v)=>{if(!stepSound(room===0?'wood':'concrete',v))sound.hit(f,d,v)})
  }
  motor.frequency.setTargetAtTime(42+v*1.5+v%7*6,ctx.currentTime,.08)
  gain.gain.setTargetAtTime(active&&riding&&!riding.bike&&!phone&&!muted&&!atlas?(.036+v*.0018):0,ctx.currentTime,.05)
 }

 guns.view(!riding&&!film&&room<0&&begun?weapon:0,first,dt,Math.max(0,punch/.32),reload?Math.sin(pi*reload/reloadTime[reloading]):0,{focus:lens.focus,hand,stage:combat.stage,punch,step,stride,time,color:outfits[style],show:!riding&&!film&&room<0&&begun})
 $('pulse').style.opacity=active&&!phone&&!film?Math.max(flashing,heat?.19+.12*sin(time*9):0):0
 $('aim').classList.toggle('confirmed',combat.flash>0)
 $('aim').style.transform='scale('+(1+combat.bloom*.96+(weapon?stride*.32:0)-lens.focus*.19)+')'
 $('aim').hidden=!active||phone||atlas||room>=0||film||riding||(!first&&!weapon&&!lens.held&&!combat.flash)

 if(room>=0)inside.render(r,active&&!phone?keys:{},active&&!phone?dt:0,time)
 else{
  weatherFX(weather,clamp(ambient.intensity/1.65,0,1),pos(),active&&!phone&&!atlas?dt:0)
  shadowPass(hero.root,[...fleet,...traffic],folks)
  outing.lights(c,riding,time,dt,beep,active&&!atlas&&!phone&&!film)
  beams()
  const feed=$('feed')
  feed.hidden=!live.watching||!!film||atlas||phone||room>=0||hide
  if(!feed.hidden&&now>nextFeed){
   nextFeed=now+50
   const was=hero.root.visible,ratio=r.getPixelRatio(),view=r.getViewport(new T.Vector4()),clip=r.getScissor(new T.Vector4()),test=r.getScissorTest()
   const w=Math.min(384,r.domElement.width,Math.floor(r.domElement.height*16/9)),h=Math.floor(w*9/16)
   hero.root.visible=!riding||riding.bike;live.craft.visible=false
   r.setViewport(0,0,w/ratio,h/ratio);r.setScissor(0,0,w/ratio,h/ratio);r.setScissorTest(true)
   r.render(s,live.camera)
   feed.getContext('2d').drawImage(r.domElement,0,r.domElement.height-h,w,h,0,0,384,216)
   r.setViewport(view);r.setScissor(clip);r.setScissorTest(test)
   live.craft.visible=true;hero.root.visible=was
  }
  if(photoCast===1)double.root.visible=extrasCast.visible=true;else if(photoCast===11)dish.visible=true
  if(cinematic)post.draw(dt,surface.night.value);else r.render(s,c)
  if(active&&now>nextShot){nextShot=now+5000;snapshot()}
  if(pendingPhoto){
   if(photoCast===1)double.root.visible=extrasCast.visible=false;else if(photoCast===11)dish.visible=false;photoCast=-1;const name=pendingPhoto;pendingPhoto=''
   r.domElement.toBlob(blob=>{if(!blob)return;const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='嘉定风云-'+name+'.jpg';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)},'image/jpeg',.94)
  }
 }
 requestAnimationFrame(frame)
}
checkpoint.visible=false
requestAnimationFrame(frame)














$('prefs').onclick=()=>{$('prefsPage').hidden=false;$('bindPage').hidden=true}
$('binds').onclick=()=>{$('prefsPage').hidden=true;$('bindPage').hidden=false}

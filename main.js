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
const obstacles=obstacleGrid()
obstacles.add(trees,.16)
function blocked(x,z,pad,skip=null){

 if(!within(x,z,campus))return true
 for(let o of blocks)if(!o.gone&&x>=o.l-pad&&x<=o.h+pad&&z>=o.u-pad&&z<=o.b+pad&&within(x,z,o.p,pad))return true
 if(obstacles.test(x,z,pad))return true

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
const skyNames=['晴','雨','雾'],outfits=[0x10625f,0x4051ac,0xe55e39,0x8e485c]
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
 moveTraffic(roadPath,traffic,fleet,folks,pos(),weather===1,dt)
 for(let car of traffic)if(car.pace<3&&time>(car.yieldAt||0)){
  car.yieldAt=time+.68
  const axis=forward(car.yaw)
  for(let o of folks)yieldTo(o,car.root.position,axis,7)
 }
}
import {group} from './actors.js'
import {collapseBuilding,updateRuins} from './ruins.js'
const life={hp:100,energy:100,evil:0,xp:0,luck:1,drift:0,escapes:0,rumor:false,visited:[],paint:0,tune:0,bag:['饭团'],news:'新生报到 · 田径场旁发现神秘纸箱',friends:{},date:-1}
let hurtAt=-20,roll=0,film=0,reason='',lastCrime=-60,escape=0,combo=0,first=false,weapon=0,attackCD=0,punch=0,seenHit=-100,flashing=0,chatter=17,indoorTimer=0,stunt=0,prank=0
const depot=pt(219,113),paints=[0xffa818,0xff474b,0x28c6ca,0xc0ff5e,0xb57aff],own=fleet[0]
own.body.traverse(m=>{if(m.material?.color.getHex()===paints[0]){m.material=m.material.clone();m.userData.paint=true}})
function repaint(){own.body.traverse(m=>{if(m.userData.paint)m.material.color.set(paints[life.paint])});own.top=26+life.tune*3}
function headline(t){life.news=t;notify(t)}
function crime(n){heat=clamp(Math.ceil(heat)+n,1,5);lastCrime=time;escape=0;life.evil+=n*2;flashing=.6}
function harm(n){
 if(seat)seat.leaving=true
 if(film)return
 life.hp=Math.max(0,life.hp-Math.ceil(n));hurtAt=time;flashing=.5;beep(86,.18)
 if(!life.hp)cut('体力不支')
}
function cut(text){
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
 return {v,p,lights,id:100+i,cop:true,out:false,down:0}
})
function occluded(p,q){
 const d=dist(p,q)
 for(let k=1;k<d;k+=1.6){
  const x=p.x+(q.x-p.x)*k/d,z=p.z+(q.z-p.z)*k/d
  if(blocks.some(b=>!b.gone&&x>b.l&&x<b.h&&z>b.u&&z<b.b&&within(x,z,b.p)))return true
 }
 return false
}
const heli=airWatch()
let airborneSight=false,rotorAt=0,pulseAt=0,previousStars=0
function returnFire(u,origin,air,n,dt){
 u.cool=(u.cool??1.3)-dt
 if(u.cool>0||film)return
 u.cool=(air?1.45:2.45-.23*n)+Math.random()*.54
 const a=origin.clone();a.y+=air?-1.4:1.22
 const end=pos().clone();end.y+=riding?.9:1.1
 const radius=(air?2.65:3.3-.27*n)+(riding?1:0)
 const miss=Math.sqrt(Math.random())*radius,theta=Math.random()*2*pi
 end.x+=miss*cos(theta);end.z+=miss*sin(theta)
 guns.tracer(a,end,0xff7050,135)
 guns.play(ctx,sound?.fx,0,air?.08:.13)
 if(miss<(riding?1.35:.85)){
  fx.burst(end,'impact')
  if(riding)riding.damage=Math.min(100,(riding.damage||0)+1)
  else if(time-hurtAt>.65)harm(n===5?3:2)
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
 if(n!==previousStars){
  if(n||previousStars)beep(n>previousStars?780:n?470:330,.17)
  previousStars=n
 }
 airborneSight=heli.update(dt,n===5,pos(),walls)
 if(n===5){
  if(!heli.announced)headline('空中增援抵达');heli.announced=true
  if(airborneSight)returnFire(heli,heli.root.position,true,n,dt)
  if(time>=rotorAt){sound?.hit(75,.09,.12);rotorAt=time+.13}
 }else{heli.cool=1.2;heli.announced=false}
 let closest=999
 for(let [i,u] of cops.entries()){
  const car=u.v.root,man=u.p.root
  if(!heat||i*2>=stars()){man.visible=car.visible=u.out=false;continue}
  if(u.wait>0){u.wait-=dt;continue}
  if(!car.visible){
   let p=data.roads.slice(0,12).flatMap(o=>o.g[0]).map(q=>pt(...q)).filter(q=>dist(q,pos())>24+i*12&&within(q.x,q.z,campus)).sort((a,b)=>dist(a,pos())-dist(b,pos()))[i]
   if(!p)continue
   car.position.copy(p);car.visible=true;u.last=pos().clone();u.cool=1.25;u.point=null;u.sweepAge=u.round=0;u.down=0;u.v.damage=0;u.v.body.rotation.z=0
  }
  u.lights.forEach((b,j)=>b.visible=(Math.floor(time*8)%2)===j)
  if(!u.out&&dist(car.position,pos())<(n>=3&&!riding?14:7)){
   man.position.copy(car.position).addScaledVector(forward(-car.rotation.y+pi/2),1.6);u.out=man.visible=true
  }
  if(u.out&&dist(man.position,pos())>28&&!u.down)u.out=man.visible=false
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
    let lead=forward(riding.yaw).multiplyScalar(riding.speed*Math.min(.65,d*.025))
    a=Math.atan2(pos().x+lead.x-p.x,p.z-pos().z-lead.z)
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
   let q=p.clone().addScaledVector(forward(a+da),dt*(u.out?4.4+stars()*.47:10+stars()*2))
   if(!within(q.x,q.z,campus)||blocks.some(o=>!o.gone&&q.x>o.l-1&&q.x<o.h+1&&q.z>o.u-1&&q.z<o.b+1&&within(q.x,q.z,o.p,u.out?.27:1)))continue
   if(d>1.05)p.copy(q);actor.rotation.y+=wrap(-a-da-actor.rotation.y)*(1-Math.exp(-dt*9));break
  }
 }
 if(!heat){caught=escape=pulseAt=0;return}
 if(closest<8&&time>=pulseAt){
  sound?.hit(96,.14,.27)
  pulseAt=time+.32+.055*closest
 }
 caught=closest<(riding?2.5:1.62)?caught+dt:Math.max(0,caught-2*dt)
 if(caught>1.45){cut('已被逮捕');return}
 escape=!airborneSight&&time-lastCrime>4&&closest>29+2*n?escape+dt:0
 if(escape>=4+(n-1)*.65){heat=Math.max(0,heat-1);escape=0;if(!heat){life.escapes++;headline('摆脱追捕 · 警报解除')}else notify('已甩开一队巡逻车')}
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
function footReset(){combat.reset();outing.stop();jumpQueue=airBlend=0;followHeight=null;seat=null;lens.reset();crouching=false;crouch=0;vault=null;winded=false}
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
 if(!blocked(p.x,p.z,.18))item(p.x,p.z,['旧瓶','旧瓶','废书','香蕉皮','饭团','弹簧垫'][j%6])
}
block(s,219,1,116,4,2,1.7,0x20815c);block(s,219,2.06,116,4.15,.15,1.8,0xffb634)
const closeTo=(list,r)=>list.filter(a=>a.root.visible&&dist(a.root.position,player)<r).sort((a,b)=>dist(a.root.position,player)-dist(b.root.position,player))[0]
function talker(){return folks.filter(o=>o.p.root.visible&&!o.down&&dist(o.p.root.position,player)<3.9).sort((a,b)=>dist(a.p.root.position,player)-dist(b.p.root.position,player))[0]}
function take(name){if(life.bag.length>=10){notify('背包已满 · 东门回收');return false}life.bag.push(name);notify('获得 '+name);return true}
function interact(){
 if(riding||outing.pickup(player,time,take))return
 if(dist(player,depot)<6){
  let value=0;life.bag=life.bag.filter(n=>{let cost=({'旧瓶':6,'废书':12})[n]||0;value+=cost;return !cost})
  cash+=value;notify('东门回收 · 收入 '+value);return
 }
 let l=closeTo(loot,2.4)
 if(l){if(take(l.name)){l.ready=time+55;l.root.visible=false}return}
 let cat=closeTo(catList,2.1)
 if(cat){let i=life.bag.indexOf('猫粮');if(i<0)i=life.bag.indexOf('饭团');if(i>=0){life.bag.splice(i,1);cat.follow=90;cat.scared=0;sound?.call(0,.053,true);notify(cat.name+' · 开始跟随你')}else notify('找志愿者领猫粮，或喂饭团');return}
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
function fall(o,duration){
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
    crime(3);headline('火箭炮冲击 · 建筑坍塌');return
   }
   if(target||hit)fx.burst(end,'glass')
  }
 }
 if(!target){for(let u of cops){if(!u.v.root.visible)continue;let v=u.v.root.position;if(dist(v,player)<(weapon?Math.min(65,range):3)&&!occluded(player,v)&&ray.ray.distanceToPoint(v)<2.1){crime(1);u.v.damage=(u.v.damage||0)+20;u.v.body.rotation.z=.14;if(u.v.damage>=60){u.out=true;u.p.root.position.copy(v).addScaledVector(forward(camYaw+pi/2),1.5);u.p.root.visible=true}break}}return}
 const finish=weapon||combat.stage===3
 combat.hit(!!finish,!weapon)
 impact=Math.max(impact,finish?.13:.062)
 sound?.hit(finish?245:490,.18,finish?.72:.42)
 if(weapon||!target.reportedAt||time-target.reportedAt>1.4){crime(target.cop?2:1);target.reportedAt=time}
 if(!finish){
  target.stun=.31;target.recoilDir=forward(camYaw);target.pause=0
  if(!target.cop){target.angry=5;target.emotion='生气'}
  return
 }
 target.stun=0;fall(target,weapon?4:1.6)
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
  if(o.home)o.p.work(time,false);o.down=Math.max(0,o.down-dt);const age=Math.max(0,(o.fallDuration||o.down)-o.down)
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
   fall(o,2.3);v.speed*=.72
   if(time-seenHit<40||o.hit){crime(2);headline('连续碰撞 · 巡逻队出动')}else notify('撞到行人 · 请减速')
   seenHit=time;o.hit=true
  }
 }
}
const trap=block(s,0,0,0,.94,.084,.72,0xf8c32c);trap.visible=false
function useItem(food){
 let i=life.bag.findIndex(n=>food?n==='饭团':['香蕉皮','弹簧垫'].includes(n))
 if(i<0)return notify(food?'没有饭团':'没有整蛊道具')
 let n=life.bag.splice(i,1)[0]
 if(food){life.hp=life.energy=100;notify('已恢复全部体力和生命');return}
 trap.position.copy(player).addScaledVector(forward(camYaw),1.7);trap.position.y=.08;trap.visible=true;prank=n;notify('放置了'+n)
}
function coast(o,dt){
 if(o===riding)return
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
   if(!k.y&&ramps.some(r=>dist(r,k)<1.95)&&Math.abs(o.speed)>7&&race<0){o.jump=6.4;life.xp+=10;notify('飞跃跳台　+10')}
   o.jump=(o.jump||0)-17*dt;k.y=Math.max(0,k.y+o.jump*dt);if(!k.y)o.jump=0
   if(o.bike&&keys.KeyX&&Math.abs(o.speed)>3){o.body.rotation.x=.58;stunt+=dt;life.xp+=dt*2}
   if(!o.bike&&keys.Space&&Math.abs(o.slide)>.64&&Math.abs(o.speed)>3){let points=dt*Math.abs(o.speed)*5;combo+=points;life.drift+=points}
   else if(combo>0){notify('漂移 +'+Math.floor(combo));life.xp+=combo/10;combo=0}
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
  npcStep(o,dt);streetLife(o,weather===1,surface.night.value,dt,time)
  if(trap.visible&&dist(o.p.root.position,trap.position)<1){trap.visible=false;o.spring=prank==='弹簧垫';fall(o,o.spring?3:1.4);headline('整蛊成功 · '+o.name+' 滑倒了')}
 }
 for(let o of loot){o.root.visible=time>=o.ready&&dist(o.root.position,p)<48;o.root.rotation.y+=dt}
 flock.update(time,dt,p,riding?Math.abs(riding.speed):velocity.length(),heat>2||punch>.06||time-hornAt<.43,surface.night.value)
 catStep(dt,time,p,riding,weather===1,surface.night.value,punch>.06||heat>2)
 visual(dt);updateRuins(dt);fx.update(dt,riding,weather===1)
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
  for(let u of cops)u.v.root.visible=u.p.root.visible=u.out=false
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
  cash+=result.delta;text=result.text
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
 life.luck=1+Math.min(6,Math.floor(life.xp/100))
 for(let v of fleet){
  v.root.visible=v===riding||dist(v.root.position,pos())<188
  if(!v.root.visible)continue
  if(v.beacons)v.beacons.forEach((lamp,i)=>lamp.visible=v!==riding||Math.floor(time*8)%2===i)
  deform(v,dt);fracture(v)
  if(v.damage>52&&!v.bike){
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
  const unit=cops.find(u=>u.v===v&&v.root.visible)
  if(unit)v=seize(unit)
  if(traffic.includes(v)){
   traffic.splice(traffic.indexOf(v),1);fleet.push(v);slots.push([v.root.position.clone(),v.yaw]);v.speed=v.pace||0
   let o=walkers.find(a=>!a.p.root.visible)
   if(o){o.p.root.position.copy(v.root.position).addScaledVector(forward(v.yaw+pi/2),1.9);o.angry=6}
  }
  if(v!==own&&v!==fleet[5]&&!(v.odd&&!v.air)&&!v.taken){v.taken=true;if(Math.random()<.72){crime(1);headline('车辆失主报警')}else notify('无人注意到你')}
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
 if(room!==-1){room=-1;filter.reset();return}
 let id=roomNear()
 if(id<0){notify('请走到青色入口　·　P 手机导航');return}
room=id;inside.open(id);keys={};vy=player.y=0
 footReset();if(!life.visited.includes(id)){life.visited.push(id);life.xp+=25}
 inside.bike.visible=!!riding;if(riding){crime(1);indoorTimer=4;notify('禁止骑行 · 即将被驱离')}else notify(doors[id].name)
}
function indoorAction(){
 if(riding)return notify('请先离开室内');if(room===0&&heat)return notify('请先摆脱追捕');if(room===0){time=(Math.floor(time/960)+1)*960;nextWeather=time+110;heat=0;notify('休息到次日 08:00')}
 if(room===1){if(cash<8)return notify('校园币不足');cash-=8;life.hp=life.energy=100;bonus=120;notify('热汤面　·　两分钟跑步加速')}
 if(room===2||room===3){time+=40;life.xp+=4;notify('休息一小时 · 能力 +4')}
 if(room===4){if(cash<5)return notify('余额不足');if(take('饭团'))cash-=5}
}
function events(dt){
 trackTask()
 bonus=Math.max(0,bonus-dt)
 if(time>=nextWeather){weather=(weather+1)%3;nextWeather=time+145;notify('天气变化　·　'+skyNames[weather])}
 if(room>=0&&riding&&(indoorTimer-=dt)<=0){room=-1;notify('已被驱离')}
}













function writeSave(){
 if(!begun||film)return false
 const slot={ver:1,life,weapon,ammo,taken:fleet.map(o=>o.taken),stolen:fleet.slice(10).map(o=>o.name),roomPos:inside.avatar.root.position.toArray(),player:(seat?.stand||vault?.from||player).toArray(),angle,camYaw,pitch,time,cash,heat,style,owned,weather,nextWeather,room,bonus,best,marker:marker?.toArray(),race,elapsed,seat:fleet.indexOf(riding),cars:fleet.map(o=>[o.root.position.x,o.root.position.z,o.yaw,o.damage||0,o.impacts||[]]),nearCam,muted}
 try{localStorage.setItem('jiading.slot',JSON.stringify(slot));$('load').hidden=false;return true}catch{return false}
}
function loadSave(){
 try{
 const a=JSON.parse(read('slot','null'))
if(a?.ver!==1)throw Error()
 reset()
 Object.assign(life,{travel:null,memories:{},birdPhotos:[],submitted:0,cashedDrift:0,foodAt:0,track:true},a.life||{});repaint();weapon=0
 for(let name of a.stolen||[]){if(fleet.length>=a.cars.length)break;if(name==='巡逻警车'){patrolCopy(new V(129,0,39),0);continue}let i=traffic.findIndex(v=>v.name===name);if(i>=0){let v=traffic.splice(i,1)[0];fleet.push(v);slots.push([v.root.position.clone(),v.yaw])}}
 weapon=clamp(a.weapon||0,0,unlock());ammo=capacity.map((cap,i)=>clamp(a.ammo?.[i]??cap,0,cap));reload=reloading=0;firing=false
 player.fromArray(a.player);vy=0;player.y=0
 ;({angle,camYaw,pitch,time,cash,heat,style,owned,weather,nextWeather,room,bonus,race,elapsed,nearCam,muted}=a)
 heat=stars();caught=escape=pulseAt=0;lastCrime=time;best=best&&a.best?Math.min(best,a.best):best||a.best;marker=a.marker?new V().fromArray(a.marker):null
 for(let [i,[x,z,yaw,damage,impacts]] of a.cars.entries()){
  let v=fleet[i];if(!v)continue;v.taken=a.taken?.[i];v.root.position.set(x,0,z);v.root.rotation.y=-(v.yaw=yaw);v.impacts=impacts||[];v.damage=damage;deform(v);v.speed=0
 }
 riding=fleet[a.seat]||null;hero.root.visible=!riding||riding.bike
 if(weapon&&!ammo[weapon])reloadGun()
 if(room>=0){inside.open(room);inside.bike.visible=!!riding;indoorTimer=4;if(a.roomPos)inside.avatar.root.position.fromArray(a.roomPos)}
 paintJacket();start();notify('已读取本地存档')
 }catch{$('load').textContent='存档无法读取'}
}
$('load').hidden=!read('slot','');$('load').onclick=loadSave
window.addEventListener('pagehide',writeSave)
function togglePhone(){lens.release();
 phone=!phone;keys={};drag=null;filter.reset();$('phone').hidden=!phone
 if(phone){document.exitPointerLock?.();showPhone();$('phone').scrollTop=0}else lock()
}
function showPhone(note=''){
 hud()
 const button=(id,label,cl='')=>'<button class="'+cl+'" data-do="'+id+'">'+label+'</button>'
 let car=riding||near()
 $('phone').innerHTML='<small>JIADING / 单人漫游</small><h2>¥ '+cash+'</h2><p>热搜　'+life.news+'<br>恶名 '+life.evil+'　能力 '+Math.floor(life.xp)+'　运气 '+life.luck+'　漂移 '+Math.floor(life.drift)+'<br>背包 '+life.bag.length+'/10　'+life.bag.join(' · ')+'<br>观鸟手册 '+(life.birdPhotos?.length||0)+'/3　调解纠纷 '+(life.mediations||0)+' 次'+'</p>'+outing.panel(button)+taskPanel(life,doors,button)+'<div id="apps">'+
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

















function reset(){heli.update(0,false);heli.announced=false;airborneSight=false;rotorAt=0;for(const u of cops)u.wait=0;weapon=attackCD=punch=reload=reloading=0;ammo=capacity.slice();firing=false;footReset();quiet=false;dispute.clear();sideStep=dodgeTime=0;hornAt=-1;lightMode=0;lastStage=-2;transition=null;physics.reset();velocity.setScalar(0);impact=landing=boom=stride=0;for(let o of fleet){o.lastBump=-1;o.steer=o.bank=o.tilt=0;if(o.hinges)for(let h of o.hinges)h.rotation.y=0}first=false;film=0;$('cinema').hidden=true;for(let u of cops)u.p.root.visible=u.out=u.v.root.visible=false;room=-1;heat=caught=escape=pulseAt=previousStars=0;police.root.visible=false;camDistance=4.6;filter.reset();
 fleet.forEach((o,i)=>{o.slide=0;o.root.position.copy(slots[i][0]);o.root.rotation.y=-(o.yaw=slots[i][1]);o.speed=0;o.body.rotation.set(0,0,0);o.body.position.y=0;for(let w of o.wheels)w.spring=w.travel=0})
 riding=null;player.set(129.2,0,34.4);hero.root.visible=true;angle=camYaw=vy=look=step=0;pitch=.24;race=-1;marker=null;toast=0;$('toast').textContent=''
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
  drive(o,dt,f,d,brake,weather===1,paved)
  if(first&&look>0)camYaw+=wrap(o.yaw-old)
  let dir=forward(o.yaw),q=p.clone().addScaledVector(dir,dt*o.speed).addScaledVector(forward(o.yaw+pi/2),dt*o.slide)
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
   o.speed*=-.16;o.yaw=old;for(let w of o.wheels)w.spring=-.88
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
    race=-1;cash+=60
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
  c.position.set(123.5,3.4,39.2);c.lookAt(128,1.1,29)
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
  let length=riding?nearCam?4.6:7.6:lens.place(aim,camYaw,cast,wallDistance)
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
let pendingPhoto=''
import {network} from './routing.js'
const guide=guidance({lockers,outing,directions:network(data.roads),doors,depot,ramps,route,own,fleet,catList,resident,staff,jobs,loot,cops,life,dist,pt,radar,g,near,closeTo,talker,roomNear,unlock,notify,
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
function pause(){lens.release();conversation=null;$('dialog').hidden=true;writeSave();phone=false;$('phone').hidden=true;filter.reset();
 active=false;keys={};atlas=false;drag=null;lookReady=false;$('home').hidden=false;$('hud').hidden=true;$('restart').hidden=false
 $('start').innerHTML='继续漫游<b>↗</b>';document.exitPointerLock?.();ctx?.suspend()
}
$('start').onclick=start
$('help').onclick=()=>{$('controls').hidden=!$('controls').hidden;$('help').innerHTML='操作与设置<b>'+($('controls').hidden?'＋':'−')+'</b>'}
$('restart').onclick=()=>{reset();start()}
document.onpointerlockchange=()=>{firing=false;filter.reset();lookReady=false;drag=null;if(active&&!atlas&&!phone&&!document.pointerLockElement)pause()}
document.onfullscreenchange=()=>{filter.reset();if(active&&!document.fullscreenElement)pause()}
onblur=()=>{if(active)pause()}
$('world').onclick=()=>{if(active&&!atlas&&!phone&&!document.pointerLockElement)lock()}
$('world').onmousedown=e=>{if(active&&!atlas&&!phone&&!document.pointerLockElement&&e.button===0)drag={x:e.clientX,y:e.clientY}}
function walkInput(){return active&&!atlas&&!phone&&!film&&!riding&&!transition&&room<0}
$('world').oncontextmenu=e=>e.preventDefault()
$('world').addEventListener('mousedown',e=>{if(e.button===2&&walkInput()){lens.press();hud()}})
$('world').addEventListener('wheel',e=>{
 if(!walkInput()||first||e.ctrlKey)return
 e.preventDefault();lens.scroll(e.deltaY)
},{passive:false})
onmouseup=e=>{if(e.button===0){drag=null;firing=false};if(e.button===2)lens.release()}
onmousemove=e=>{
 if(!active||atlas||phone||room>=0||film)return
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
onkeyup=e=>keys[e.code]=false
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
 if(k==='KeyE'&&!atlas){goInside();hud();return}
 if(room>=0&&k!=='Escape'){if(k==='KeyB')indoorAction();keys[k]=true;return}
 if(k==='Escape'){if(atlas)toggleMap();else pause();return}
 if(k==='KeyM'){toggleMap();return}
 if(atlas)return
 if(outing.keys(k,riding,e.shiftKey)){e.preventDefault();return}
 keys[k]=true
 if(k==='Space'){e.preventDefault();jumpOrVault()}
 if(k==='KeyI'&&!riding&&dispute.settle(time,remember)){headline('找回了钥匙 · 两人好感各 +2　能力 +15');beep(680,.2)}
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
  if(lens.held&&!riding){
   pendingPhoto='随拍-'+Date.now()
   $('flashShot').animate([{opacity:.7},{opacity:0}],{duration:260})
  }else guide.picture()
 };if(k==='KeyB'){e.preventDefault();if(!riding)interact()}
 if(k==='KeyT'){e.preventDefault();openTalk()}
 if(k==='KeyJ')chat(2)
 if(k==='KeyY')chat(3)
 if(k==='KeyQ')useItem(true)
 if(k==='KeyZ')useItem(false)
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
 if(k==='KeyR'&&riding){
  if(heat>0)return notify('通缉中无法归位 · 消星后再试')
  let [p,a]=slots[fleet.indexOf(riding)];riding.root.position.copy(p);riding.slide=riding.jump=riding.speed=riding.steer=riding.bank=riding.tilt=0;camYaw=riding.yaw=a;riding.root.rotation.y=-a;race=-1;notify('车辆已回到停车点')
 }
 if(k==='KeyG'){
  if(!riding){if(!player.y&&!dodgeTime){crouching=!crouching;quiet=false;notify(crouching?'蹲行 · G 站起':'站立')}return}
  race=race<0?0:-1;elapsed=0;marker=null
  notify(race===0?'环场计时　·　驶向金色标记':'已取消计时')
 }
}
worldClick()
function worldClick(){ $('world').addEventListener('mousedown',e=>{if(!e.button&&document.pointerLockElement&&walkInput()){firing=true;strike()}}) }
let last=performance.now(),tick=0
function frame(now){
 const frameTime=(now-last)/1000,dt=combat.clock(clamp(frameTime,0,.1));last=now
 if(active&&!atlas&&!phone&&!film){
  time+=dt;look-=dt;autosave+=dt
  let [mx,my]=filter.take(dt)
  if(mx||my){camYaw+=mx;pitch=clamp(pitch+my,-.08,.94);look=1.6}
  if(room<0){
   driveTraffic(dt)
   if(transition)boarding(Math.min(.14,Math.max(dt,frameTime)));else physics.advance(dt,control)
   track(riding);impact*=Math.exp(-dt*9);landing*=Math.exp(-dt*14)
   progress(dt);simulation(dt);gunStep(dt);wanted(dt)
  }
  events(dt)
  if(autosave>15){writeSave();autosave=0}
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
  beams();if(cinematic)post.draw(dt,surface.night.value);else r.render(s,c)
  if(pendingPhoto){
   const name=pendingPhoto;pendingPhoto=''
   r.domElement.toBlob(blob=>{if(!blob)return;const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='嘉定风云-'+name+'.jpg';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)},'image/jpeg',.94)
  }
 }
 requestAnimationFrame(frame)
}
checkpoint.visible=false
requestAnimationFrame(frame)










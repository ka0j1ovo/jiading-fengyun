import {T,V,s,c,$,clamp} from './campus.js'
import {contactArt} from './contact-art.js'
import {canTake} from './inventory.js'
const point=(x,z,y=0)=>new V(x,y,z),centre=point(87,5)
const script={
 warning:[[0,'林知远','你刚才看到了吗？'],[3,'林知远','别看我，看上面！那三个亮点。'],[6,'林知远','它已经绕着学校飞了三圈了。']],
 intro:[[0,'我','无人机吧？'],[2.4,'林知远','你见过没声音、还能直角转弯的无人机吗？'],[6,'老陈','这么晚了还不回去？最近别在这儿待着。'],[9,'林知远','陈叔，你是不是也见过？'],[12,'老陈','……你们赶紧走。'],[16,'老陈','哎！我的车！！'],[20,'林知远','那道光在扫地面……'],[23,'林知远','跑道那头，站着个人。']],
 photo:[[0,'林知远','拍到了？快给我看看！'],[2.7,'我','怎么只有一片白光？'],[5,'林知远','……把亮度调低。里面有人。']],
 talk:[[0,'未知声音','你……认识……这里？'],[3,'我','你是谁？'],[5,'未知声音','上一次……这里……没有这些建筑。']],
 captured:[[0,'林知远','跑出光圈！'],[5,'未知声音','样本……重复。'],[9,'记录','失去意识的时间无法确认。']],
 dawn:[[0,'林知远','你终于醒了！'],[2,'我','我睡了多久？'],[4,'林知远','七分钟。'],[6,'我','……现在不是早上了吗？']],
 ruin:[[0,'老陈','别靠太近！那堆东西还在响。']],
 after:[[0,'老陈','昨晚你有没有看见我的车？'],[3,'我','不是被天上那个东西吸走了吗？'],[6,'老陈','……小伙子，少熬夜。']]
}
const prizes={
 A:['异常曝光的照片','校园上空出现不明光源，有关人员称可能与气象观测有关。'],
 B:['未知立方体','田径场出现无重力现象，目击者称看见灰色人影。'],
 C:['不属于地球的金属','十二辆单车一夜之间排成两列。监控丢失了七分钟。'],
 D:['重力发生器','气象气球坠落。现场金属碎片均为常规气象设备零件。']
}
export const phaseNames=Object.keys(script).concat(['hunt','gift','crash'])
export function thirdContact(api){
 const {life,dist,player,fx,notify,beep}=api
 let a,phrase='',until=0,away=0,hold=0,lastTone=0,victim=null
 const state=()=>life.contact,now=api.now
 const ready=w=>(life.skyMiss&&w.time%960<320&&dist(w.p,point(100,8))<16)||w.time%960>=640&&w.time%960<800&&w.time>=(life.skyNext||0)&&dist(w.p,centre)<59
 const live=()=>!!state()
 function release(){
  if(!victim)return
  const {obj,y,z}=victim;obj.position.y=y;obj.rotation.z=z;victim=null
 }
 function reset(){
  release();$('hud').classList.remove('contactFilm');$('flashShot').style.background='';$('flashShot').style.opacity='';if(a)a.root.visible=false
  away=hold=lastTone=until=0;phrase=''
 }
 function start(k){
  release()
  const q=state();q.stage=k;q.t=q.line=hold=until=0
  if(k==='captured')api.stop()
  if(k==='crash'){q.origin=a.ship.position.toArray();api.shake(.79)}
  if(k==='dawn'){$('flashShot').style.background='';$('flashShot').style.opacity='';api.wake();finish('C',false)}
 }
 function load(){
  reset();if(!live())return
  a??=contactArt();a.root.visible=true
  if(state().stage==='captured')api.stop()
  draw()
 }
 function prepare(){
  const after=life.skyMiss&&now()%960<320
  if(after)life.skyMiss=false
  life.contact={stage:after?'after':'warning',t:0,line:0,hp:250,age:0}
  load()
 }
 function give(){
  if(!Array.isArray(life.skyQueue)||!life.skyQueue.length)return
  const n=life.skyQueue[0]
  if(canTake(life,n)){life.bag.push(life.skyQueue.shift());api.receive?.(n);notify('获得 '+n);api.save()}
 }
 function close(){
  if(!live())return
  const t=now();life.skyNext=t-t%960+(t%960<640?640:1600)
  reset();delete life.contact;api.save()
 }
 function interrupt(){
  if(!live())return
  if(!state().earned&&state().stage!=='after'){life.skyMiss=true;life.news='田径场留下圆形焦痕，夜班工作人员正在寻找电动车。'}
  close()
 }
 function finish(id,done=true){
  const q=state();if(!q||q.earned)return
  q.earned=id
  const [n,news]=prizes[id]
  life.news=life.skyNews=news
  life.contacts??={}
  if(!life.contacts[id]){
   life.contacts[id]=true
   if(id==='A'||id==='D')api.pay(id==='A'?500:3000)
   ;(life.skyQueue??=[]).push(n)
   give()
   if(life.skyQueue.length)notify('背包已满 · 腾出位置后自动领取')
  }else notify('已记录这次目击')
  api.save();if(done)close()
 }
 function say(who,text){
  phrase=who+'：'+text;until=now()+2.85
  beep(who==='未知声音'?112:390,.075)
 }
 function draw(){
  const q=state(),k=q.stage,t=q.t
  const intro=k==='intro',hunt=k==='hunt',crash=k==='crash',caught=k==='captured'
  a.room.visible=false
  a.lights.visible=k==='warning'||intro&&t<14
  a.lights.position.set(84+Math.min(25,q.age*2)+(q.age%9>6?12:0),32,-16)
  a.lin.root.visible=!['after','ruin','captured'].includes(k)
  a.lin.root.position.set(k==='dawn'?90:108,0,k==='dawn'?11:21)
  a.lin.root.rotation.y=k==='dawn'?1.6:.68
  a.lin.pose(q.age,0,false,k==='warning')
  a.chen.root.visible=k==='after'||intro&&t>4||hunt||k==='ruin'
  const z=intro?8+Math.max(0,14-t)*2.35:8
  a.chen.root.position.set(k==='after'?100:94+(intro?clamp((t-14)*3,0,2):2),intro&&t<14?.38:0,z)
  a.chen.root.rotation.z=intro?Math.sin(clamp((t-14)/4,0,1)*Math.PI)*1.39:0
  a.chen.pose(q.age,0,false,intro&&t>14)
  a.scooter.visible=intro&&t>=4&&t<21
  a.scooter.position.set(94,Math.max(0,t-15)**2*.94,z);a.scooter.rotation.set(0,Math.max(0,t-15)*2,Math.min(.65,Math.max(0,t-15)*.42))
  a.rack.visible=k==='dawn'
  a.alien.visible=hunt||k==='talk'||intro&&t>23
  a.alien.position.y=.06+Math.sin(q.age*2)*.05
  a.alien.rotation.y=Math.atan2(75-api.pos().x,1-api.pos().z)
  a.cube.visible=k==='gift'||k==='talk'&&t>7
  a.cube.position.set(75,.95+.15*Math.sin(t*2),1)
  a.debris.visible=k==='ruin'||k==='after'
  a.shock.visible=crash&&t>2.45
  a.shock.position.set(87,.23,5);a.shock.scale.setScalar(Math.max(.1,(t-2.45)*17))
  a.ship.visible=intro&&t>=13||hunt||caught&&t<4||k==='photo'||k==='talk'||crash&&t<2.5
  const sp=a.ship.position
  sp.set(94,34+Math.sin(q.age),8)
  if(intro)sp.y+=Math.max(0,16-t)*9
  if(hunt){
   const phase=t%20,turn=Math.floor(t/20)
   const theta=(turn+clamp(phase/9,0,1))*2.4
   sp.x=87+7*Math.cos(theta);sp.z=8+13*Math.sin(theta)
   if(q.track){
    const mix=clamp((t-q.track[2])/3,0,1)
    sp.x+=(q.track[0]-sp.x)*mix;sp.z+=(q.track[1]-sp.z)*mix
   }
   if(q.hp<=37)sp.y-=Math.min(9,t*.14)
  }
  if(hunt||intro)sp.y=Math.max(sp.y,api.flight.floor(sp,sp,10))
  if(crash)sp.fromArray(q.origin).lerp(point(87,5,1),Math.min(1,(t/2.5)**2))
  if(caught)sp.set(player.x,34,player.z)
  if(k==='photo'||k==='talk')sp.y+=t*t*2
  a.ship.rotation.set(crash?t*2:.04,q.age*.26,crash?t:hunt&&q.hp<=37?.32*Math.sin(t*6):0)
  a.field.visible=intro&&t>=14&&t<21||hunt&&!q.track&&t%20>=9||caught&&t<4
  a.field.position.set(sp.x,0,sp.z)
  if(a.field.visible)a.beam(q.age,sp.y)
  a.spin(q.age)
 }
 function step(dt,w){
  const q=state(),k=q.stage
  q.age+=dt;q.t+=dt
  const t=q.t,d=dist(w.p,centre)
  if(!['captured','dawn','photo','crash'].includes(k)){
   away=d>100?away+dt:0
   if(away>5||k==='warning'&&t>70||w.heat||w.race>=0||k==='hunt'&&t>210){interrupt();return}
  }
  draw()
  if(q.age>lastTone&&a.ship.visible){beep(a.field.visible?67:46,.6);lastTone=q.age+.73}
  const line=script[k]?.[q.line]
  if(line&&t>=line[0]){say(line[1],line[2]);q.line++}
  if(k==='warning'&&t>13&&d<59)start('intro')
  else if(k==='intro'&&t>=25)start('hunt')
  else if(k==='hunt'){
   if(a.field.visible){
    if(t%20-dt<9)api.raise(a.field.position)
    const near=dist(player,a.field.position)<4.3&&!w.car&&api.free()
    hold=near?hold+dt:0
    if(hold>=3){start('captured');return}
    if(!victim){
     const obj=api.pick(a.field.position)
     if(obj)victim={obj,y:obj.position.y,z:obj.rotation.z}
    }
    if(victim){
     const {obj,y}=victim
     obj.position.y=y+Math.sin((t%20-9)/11*Math.PI)**2*25
     obj.rotation.z+=dt
    }
   }else{release();hold=0}
   if(!w.car&&dist(player,a.alien.position)<4&&q.hp===250)start('talk')
   if(q.track){
    const speed=1-Math.exp(-dt*.7)
    q.track[0]+=(w.p.x+6-q.track[0])*speed;q.track[1]+=(w.p.z-5-q.track[1])*speed
   }
   if(q.hp<=37&&Math.floor(t*7)!==Math.floor((t-dt)*7))fx.puff(a.ship.position,4,0x182534,1.8,.88)
  }else if(k==='talk'&&t>9)start('gift')
  else if(k==='photo'&&t>8)finish('A')
  else if(k==='captured'&&t>11)start('dawn')
  else if(k==='dawn'&&t>11)close()
  else if(k==='crash'){
   if(t>=2.5&&t-dt<2.5){
    fx.burst(centre,'collapse');api.shake(1);api.pulse(centre,true)
   }
   if(t>4.5)start('ruin')
  }else if(k==='ruin'&&Math.floor(t*4)!==Math.floor((t-dt)*4))fx.puff(centre,3,0x394957,2,.72)
  else if(k==='after'&&t>9)close()
 }
 function action(){
  if(!live()||api.car()||!api.free())return
  const k=state().stage
  if(k==='warning'&&dist(player,a.lin.root.position)<5)return ['询问林知远',()=>start('intro')]
  if(k==='gift'&&dist(player,a.cube.position)<4)return ['拾取未知立方体',()=>finish('B')]
  if(k==='ruin'&&dist(player,centre)<6)return ['搜查飞碟残骸',()=>finish('D')]
 }
 function damage(n){
  const q=state(),before=q.hp
  if(q.stage==='intro')start('hunt')
  q.hp=Math.max(0,q.hp-n)
  if(!q.hp){start('crash');return}
  if(before>100&&q.hp<=100){api.pulse(a.ship.position);notify('电磁脉冲 · 引擎短暂停机')}
  if(before>175&&q.hp<=175){q.track=[player.x+6,player.z-5,q.t];release();notify('飞碟正在追踪你的信号')}
 }
 function photo(){
  const ship=target()
  if(!ship||api.car())return false
  const p=ship.position,v=p.clone().project(c),d=p.distanceTo(c.position)
  const r=9/(d*Math.tan(c.fov*Math.PI/360))
  if(Math.abs(v.z)>1||Math.abs(v.x)+r/c.aspect>1||Math.abs(v.y)+r>1||r<.085||api.obscured(p)){
   notify('让完整飞碟进入画面，避开屋顶遮挡');return true
  }
  start('photo');api.capture();return true
 }
 function target(){return live()&&(state().stage==='hunt'||state().stage==='intro'&&state().t>=13)?a.ship:null}
 function points(){
  if(!live())return []
  const k=state().stage
  if(k==='warning')return [['!',a.lin.root.position]]
  if(k==='ruin')return [['?',centre]]
  if(k==='gift')return [['?',a.cube.position]]
  if(k==='hunt')return [...(state().hp===250?[['?',a.alien.position]]:[]),...(a.field.visible?[['光',a.field.position]]:[])]
  return []
 }
 function power(){
  if(!live())return 1
  const {stage:k,t}=state()
  if(k==='crash'||k==='ruin'&&t<5)return .02
  if(k==='warning'&&t<6)return Math.sin(t*9)>0?.12:1
  return k==='intro'||k==='hunt'?.46:1
 }
 function camera(){
  if(!locked())return
  const t=state().t
  if(t<4){c.position.set(player.x+5,3+t*7,player.z+7);c.lookAt(player.x,1+t*6,player.z)}
  else if(t<9)a.cabin(c,t-4)
  else{a.room.visible=false;c.position.set(86,200,12);c.lookAt(86,201,12)}
 }
 function display(show){
  $('hud').classList.toggle('contactFilm',locked())
  if(!live())return
  const q=state(),k=q.stage
  if(show&&now()<until){
   $('speech').hidden=true;$('reLine').hidden=false;$('reLine').textContent=phrase
  }
  if(show&&k==='captured'){
   $('flashShot').style.background=q.t>=9?'black':'white'
   $('flashShot').style.opacity=q.t>9?'1':String(Math.max(0,1-Math.abs(q.t-4)*2))
  }
 }
 function hint(){
  if(!live())return ''
  const q=state()
  switch(q.stage){
   case 'warning':return '田径场南侧 · 有人正在拍天空'
   case 'hunt':return hold>0?'离开光圈可挣脱　'+(3-hold).toFixed(1)+' s':q.hp<250?'飞碟　'+q.hp+' / 250':'K 拍摄飞碟　·　跑道西侧有个人影'
   case 'gift':return '观察者留下了一个黑色立方体'
   case 'ruin':return '搜查田径场的坠落残骸'
   default:return ''
  }
 }
 function locked(){return state()?.stage==='captured'}
 return {points,power,ready,live,prepare,step,reset,interrupt,load,action,damage,photo,target,camera,display,hint,locked,give,
 get art(){return a},get lifting(){return victim?.obj},
 get lift(){return locked()?Math.min(31,state().t*6):hold*.24}}
}

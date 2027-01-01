import {T,s,c,V,canvas,tex,$} from './campus.js'
import {group,block,person} from './actors.js'
import {propModel} from './handoff.js'

const vec=(x,z,y=0)=>new V(x,y,z)
const ease=(v,a,b)=>T.MathUtils.smoothstep(v,a,b)
const at=(p,x,y,z)=>p.localToWorld(new V(x,y,z))
function face(m,p){m.rotation.y=Math.atan2(m.position.x-p.x,m.position.z-p.z)}
function sheet(w,h,paint){
 const g=canvas(512);g.canvas.height=320;paint(g)
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(g),side:T.DoubleSide}))
 s.add(m);return m
}
function note(value){
 return sheet(.275,.145,g=>{
  g.fillStyle=value===10?'#a6cadd':'#eb9c97';g.fillRect(0,0,512,320)
  g.strokeStyle=g.fillStyle=value===10?'#105077':'#932433'
  g.lineWidth=8;g.strokeRect(13,13,486,294);g.font='bold 155px serif';g.fillText(value,32,229)
  g.font='bold 35px sans-serif';g.fillText('校园券　　拾光银行',32,63)
  for(let i=0;i<8;i++){g.beginPath();g.arc(406,167,72-i*6,0,Math.PI*2);g.stroke()}
  g.font='bold 34px sans-serif';g.fillText('¥ '+value,367,283)
 })
}
// Two joint reach. Clamp the target to the character's arm span.
function aim(bone,axis,dir){
 const q=bone.parent.getWorldQuaternion(new T.Quaternion()).invert()
 bone.quaternion.setFromUnitVectors(axis,dir.normalize().applyQuaternion(q))
}
export function reach(a,b,goal,side){
 const base=a.getWorldPosition(new V()),d=goal.clone().sub(base)
 const u=b.position.length(),v=u>.30?.34:.267,len=Math.min(u+v-.001,Math.max(.095,d.length()))
 d.normalize()
 const f=(u*u-v*v+len*len)/(2*len)
 const bend=new V(side*.34,-1,.18);bend.addScaledVector(d,-bend.dot(d)).normalize()
 const mid=d.clone().multiplyScalar(f).addScaledVector(bend,Math.sqrt(Math.max(0,u*u-f*f)))
 const down=new V(0,-1,0)
 aim(a,down,mid.clone());aim(b,down,d.multiplyScalar(len).sub(mid))
 return at(b,0,-v,0)
}
export function hold(actor,point,i=1){
 const {upper,lower}=actor.chains[i*2]
 return reach(upper,lower,point,i?1:-1)
}
export function littleScenes(api){
 const {hero,life,player,dist,beep,blocked}=api
 const people=[0xbd6a31,0x258683,0x795291,0x3e74b2,0x996753,0xd3a846,0x325e57,0x9a495d,0x42536b].map((j,i)=>person(j,0x273448))
 const cleaner=person(0xeb721b,0x223645);cleaner.gear(1)
 for(const y of [1.03,1.29])block(cleaner.root.children[0],0,y,-.148,.45,.041,.015,0xf1ea75)
 const all=people
 const paper=sheet(.48,.32,g=>{
  g.fillStyle='#fff7df';g.fillRect(0,0,512,320);g.strokeStyle='#465563';g.lineWidth=5
  for(const x of [90,212]){
   g.beginPath();g.moveTo(x,48);g.lineTo(x+12,168);g.lineTo(x-28,208);g.quadraticCurveTo(x-43,256,x+76,224);g.lineTo(x+59,48);g.stroke()
  }
  g.beginPath();g.ellipse(387,203,84,43,0,0,6.29);g.stroke()
  g.beginPath();g.moveTo(336,171);g.lineTo(329,125);g.lineTo(362,144);g.lineTo(397,121);g.lineTo(396,170);g.stroke()
 })
 const pencil=group(s);block(pencil,0,.083,0,.017,.21,.017,0xf8b632)
 block(pencil,0,-.033,0,.014,.037,.014,0x30231b)
 const ten=note(10),hundred=note(100)
 const bud=group(s)
 block(bud,0,-.038,0,.04,.115,.037,0xf7ffff,.018)
 block(bud,0,.022,0,.107,.088,.079,0xffffff,.04)
 block(bud,-.035,.025,0,.055,.048,.085,0x152734,.02)
 block(bud,0,-.066,.021,.021,.012,.01,0x59f7ff)
 const table=group(s);block(table,0,.81,0,1.14,.078,.76,0xb68352)
 for(const d of [-1,1])for(const e of [-1,1])block(table,d*.46,.4,e*.28,.05,.8,.05,0x486270)
 const umbrella=group(s);block(umbrella,0,.06,0,.023,.81,.023,0x3a414a)
 block(umbrella,0,-.32,0,.068,.22,.067,0x2683a9)
 const cloth=new T.Mesh(new T.CylinderGeometry(.024,.105,.56,9),new T.MeshStandardMaterial({color:0x2962ab}));umbrella.add(cloth);cloth.position.y=.15
 const book=propModel('废书'),ticket=note(1),phone=group(s)
 block(phone,0,0,0,.107,.203,.023,0x223442);block(phone,0,0,.014,.095,.18,.006,0x85d4d6)
 s.add(book)
 const objects=[paper,pencil,ten,hundred,bud,table,umbrella,book,ticket,phone]
 function hide(){for(const a of all)a.root.visible=false;for(const m of objects)m.visible=false}
 hide()
 let q=null,now=0,restores=[],touch=null,next=0
 const seen=()=>life.vignettes??={}
 function stop(done=false){
  if(q&&done){seen()[q.id]=true;api.save();quietUntil=now+(api.cooldown??55);if(q.id===7)after=now}
  if(q?.driver)q.driver.pause=0

  if(q)next=now+1
  hide();q=null;touch=null
 }
 function start(id,p,extra={}){
  if(q||seen()[id]||!api.free()||!chance(id,p))return false
  q={id,p:p.clone(),t:0,phase:0,caption:'',last:'',...extra}
  return true
 }
 function line(str,person){
  q.caption=str
  if(str&&person){const arm=person.arms?.[1],rot=arm?.quaternion.clone();person.speak(now);if(rot)arm.quaternion.copy(rot)}
  if(str!==q.last){q.last=str;q.print=0}
  if(str&&q.print<str.length&&now>=(q.soundAt||0)){
   api.voice(q.id%6,str[q.print++]);q.soundAt=now+.049
  }
 }
 function script(lines){
  let l=lines.find(([end])=>q.t<end)
  if(l)line(l[1],typeof l[2]==='number'?people[l[2]]:l[2])
 }
 function actor(w,p,look=player,walk=0){
  const a=typeof w==='number'?people[w]:w
  a.root.visible=true;a.root.position.copy(p);face(a.root,look);a.pose(now*9,walk)
  return a
 }
 function put(m,p,x=0,y=0,z=0){m.visible=true;m.position.copy(p);m.rotation.set(x,y,z)}
 function prompt(label,run){touch={label,run}}
 function advance(){q.phase++;q.t=0;touch=null}
 function nearby(p,d=2.6){return dist(player,p)<d}
 function anchor(p,r=1.45){
  for(let i=0;i<14;i++){
   const a=i*2.4,pt=p.clone().add(vec(Math.cos(a)*r,Math.sin(a)*r))
   if(!blocked(pt.x,pt.z,.35)&&dist(pt,player)>.78)return pt
  }
  return p.clone().add(vec(r,0))
 }
 const wind=vec(110,24),queue=vec(-151,-99),pack=vec(82,-39)
 // These two residents live outside the pooled scene cast, including during other events.
 const student=person(0xbd6a31,0x273448),garden=vec(99,20)
 student.root.name='寻钞男生';cleaner.root.name='花坛保洁'
 const pair=[student,cleaner].map((p,i)=>({p,id:790+i,name:p.root.name,resident:true,emotion:'平静',until:0,down:0,angry:0}))
 const busy=o=>o.down||o.dead||o.stun>0||o.angry>0||o.emotion==='害怕'&&o.until>(api.clock?.()??now)
 const broom=group(s)
 block(broom,0,.69,0,.032,1.35,.032,0xad7340)
 block(broom,0,.105,0,.42,.08,.088,0x357886)
 for(let j=-8;j<=8;j++)block(broom,j*.024,.045,0,.021,.092,.066,0xdaba78)
 cleaner.work(0,false)
 let after=null,search=0
 function resident(a,p,target,walk,dt){
  const root=a.root
  const o=pair.find(v=>v.p===a)
  if(busy(o)){o.returning=true;return}
  if(o.returning){
   const gap=p.clone().sub(root.position)
   if(gap.length()>.2){target=p;p=root.position.clone().addScaledVector(gap.normalize(),dt*1.6);walk=.8}
   else o.returning=false
  }
  root.visible=true;root.position.copy(p)
  const angle=Math.atan2(p.x-target.x,p.z-target.z),delta=angle-root.rotation.y
  root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-7*dt))
  a.pose(now*9,walk)
  for(const i of [0,2]){
   const {upper,lower}=a.chains[i]
   upper.rotation.set(upper.rotation.x,0,0);lower.rotation.set(lower.rotation.x,0,0)
  }
 }
 function residents(dt){
  if(q?.id===7&&pair.some(busy))stop()
  const done=seen()[7],live=q?.id===7
  if(!done)after=null
  else if(after===null)after=now-14
  const t=done?now-after:0,meet=plusGarden(1.04,.42)
  const approach=ease(t,0,6.6),away=Math.max(0,t-9)
  search+=((live||done?0:1.24*Math.sin(now*.59))-search)*(1-Math.exp(-dt*(live?2:4)))
  const p=wind.clone().lerp(meet,approach)
  p.x+=search
  // Keep walking a circuit on the infield after collecting the notes.
  const a=away*.135
  p.x+=8*Math.sin(a);p.z+=7*(Math.cos(a)-1)
  const g=plusGarden(0,-2*(1-Math.cos(away*.39)))
  const looking=live&&q.phase||done&&t<9
  const target=away?vec(p.x+Math.cos(a),p.z-Math.sin(a)):looking?g:live?player:vec(p.x+Math.cos(now*.59)*2,23.5)
  resident(student,p,target,away?.64:t>0&&t<6.6?1:live?0:.42*Math.abs(Math.cos(now*.59)),dt)
  resident(cleaner,g,looking?(done?p:player):plusGarden(-1,1),away?.22:0,dt)
  if(busy(pair[1])){broom.visible=false;return}
  const sweep=looking?0:Math.sin(now*3)
  put(broom,at(cleaner.root,-.31+.22*sweep,.01,-.49),0,cleaner.root.rotation.y,.22*sweep)
  hold(cleaner,at(broom,0,1,0),0)
  if(!looking)hold(cleaner,at(broom,0,1.23,0))
  if(done&&t<8.6){
   const f=ease(t,6.4,7.45),down=ease(t,7.5,8.6)
   const give=at(cleaner.root,.15,1.81-.62*ease(t,5,6.6),-.39)
   const take=at(student.root,.12,1.17,-.39).lerp(at(student.root,.21,.91,-.04),down)
   const point=give.lerp(take,f)
   hold(cleaner,point)
   if(t>5.7)hold(student,point)
   put(hundred,point,0,cleaner.root.rotation.y)
   put(ten,plusGarden(-.34,1.99).setY(.09).lerp(point.clone().add(vec(0,0,.04)),ease(t,5,6.2)),1.57*(1-ease(t,5,6)),0)
  }else if(done){hundred.visible=ten.visible=false}
 }
 function plusGarden(x,z){return garden.clone().add(vec(x,z))}

 const attempts=new Map()
 let quietUntil=0
 function chance(id,p){
  const last=attempts.get(id)
  if(last||now<quietUntil)return false
  attempts.set(id,{p:p.clone(),at:now,seat:api.seat()})
  return (api.roll||Math.random)()<({4:.22,7:.4,8:.38,10:.25,17:.32,19:.45,20:.65,21:.33,22:.22,24:.4}[id]??.3)
 }
 function trigger(){
  if(api.seat()?.progress===1&&start(4,api.seat().center,{seat:api.seat()}))return
  if(api.seat()||api.vehicle())return
  if(!pair.some(o=>busy(o)||o.returning)&&nearby(wind,4)&&start(7,wind))return
  if(nearby(queue,10)&&start(17,queue))return
  if(life.field?.cards&&life.field.cards!==8191&&nearby(pack,4)&&start(19,pack))return
  if(nearby(api.depot,5)&&life.bag.includes('废书')&&start(21,api.depot.clone().add(vec(1.5,0))))return
  if(life.bag.includes('破雨伞')&&api.pier()&&start(20,player,{base:anchor(player,2)}))return
  if(life.lapChat&&nearby(vec(130,24),16)&&start(24,vec(126,25)))return
  if(life.earCase){
   const {person,car}=life.earCase,o=api.folks[person],v=api.cars[car]
   if(o&&!o.dead&&!o.down&&v&&!v.wreck&&nearby(o.p.root.position,5.5))start(8,o.p.root.position,{driver:o,v})
  }
 }
 function step(dt){
  now+=dt;touch=null
  for(const [id,x] of attempts){
   if(id===4?api.seat()!==x.seat:!nearby(x.p,17)||([10,22,24].includes(id)&&now-x.at>45))attempts.delete(id)
  }
  residents(dt)
  if(!api.free()){if(q)stop();return}
  if(!q&&now>=next)trigger()
  if(!q)return
  const {id,p,phase}=q
  if(!nearby(p,id===8?65:35)||api.vehicle()&&id!==24||api.seat()&&id!==4){stop();return}
  q.t+=dt;const t=q.t;q.caption=''
  if(id===4){
   const seat=api.seat()
   if(!seat||seat.leaving||seat!==q.seat){stop();return}
   const a=q.seat.yaw,side=vec(Math.cos(a),Math.sin(a)),front=vec(Math.sin(a),-Math.cos(a))
   if(!q.side){
    const b=api.benches.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]
    q.side=(b.x-p.x)*side.x+(b.z-p.z)*side.z<0?-1:1
   }
   const m=p.clone().addScaledVector(side,.69*q.side)
   const artist=actor(0,m,m.clone().add(front))
   artist.root.position.y=-.34
   for(const j of [1,3]){artist.chains[j].upper.rotation.x=1.44;artist.chains[j].lower.rotation.x=-1.46}
   if(!phase){
    script([[2.3,'画画的同学：等一下，千万别起来！',0],[4,'我：怎么了？'],[7.4,'画画的同学：你坐着我的素描纸呢，一起身就飞了。',0],[9.7,'我：那你拿好，我帮你抽出来。']])
    if(t>=7.4)prompt('抽出素描纸',advance)
   }else{
    script([[2.6,'我：接好了。'],[5.4,'画画的同学：别动啊，鞋还差两笔。',0],[8,'画画的同学：好了。你看，猫睡在你脚边。',0]])
    if(t>=8)stop(true)
   }
  }else if(id===7){
   const a=student,end=garden,b=cleaner
   if(!phase){
    if(!nearby(p,4)){q.t=0;if(!nearby(p,6))stop();return}
    script([[2.6,'男生：同学，看见十块钱飞过去没？',a],[4.7,'我：你手里这张不就是吗？'],[8,'男生：我丢的是一百！扔张十块的，看看风往哪吹。',a]])
    const hand=hold(a,at(a.root,.35,1.27,-.43))
    put(ten,hand,0,a.root.rotation.y);q.launch=hand.clone()
    if(t>=8)advance()
   }else{
    const f=Math.min(1,t/5),bill=q.launch.clone().lerp(end,f)
    bill.x+=Math.sin(f*12)*.63;bill.z+=Math.sin(f*8)*1.25+f
    bill.y=1.31+.55*Math.sin(f*15)-1.22*f**5
    put(ten,bill,f*11,f*8,f*3)
    if(f===1){
     const palm=hold(b,at(b.root,.34,1.38+.44*ease(t,5,5.9)+.05*Math.sin(6*t),-.26))
     put(hundred,palm.add(vec(0,0,.095)),0,b.root.rotation.y,.13*Math.sin(5*t))
     if(nearby(end,4)){
      q.met??=t
      line(t-q.met<3?'保洁阿姨：谁丢了一百块？我在花坛边捡的！':'保洁阿姨：这十块也是他的？快叫他别扔了！',b)
      if(t-q.met>6)stop(true)
     }else line('男生：跟着那十块钱！',a)
    }
    if(t>65)stop()
   }
  }else if(id===8){
   const o=q.driver
   if(o.dead||o.down||q.v.wreck||Math.abs(q.v.speed)>1){stop();return}
   o.pause=.5;face(o.p.root,player)
   const sill=at(q.v.root,.89,1.12,.12)
   if(!phase){
    script([[2.8,o.name+'：上回开车撞我的，是你吧？',o.p],[5,'我：对不住，腿好点没？'],[8.1,o.name+'：腿没事。你开窗看看，我耳机又连上了。',o.p]])
    if(t>=8)advance()
   }else if(phase===1){
    put(bud,sill)
    if(nearby(sill,2.6))prompt('摸索车窗缝',()=>{api.face(sill);advance()})
    else line(o.name+'：在那辆'+q.v.name+'的侧窗边。',o.p)
   }else if(phase===2){
    if(!nearby(sill,2.75)){stop();return}
    line(t<2.4?'我：摸到了……卡在胶条下面了。':'我：还真是你的！')
    if(t>3.5)advance()
   }else if(phase===3){
    if(nearby(o.p.root.position,2.4))prompt('把耳机还给'+o.name,()=>{api.give(o);advance()})
    else line('我：拿去还给'+o.name+'。')
   }else{
    line(o.name+'：谢谢。下次见你，我先把耳机摘了。',o.p)
    if(t>3.3){delete life.earCase;stop(true)}
   }
  }else if(id===10){
   actor(0,q.base)
   script([[2.7,'志愿者：别喊小橘，这里四只都叫小橘。',0],[4.8,'我：那刚才这只叫什么？'],[6.6,'志愿者：礼拜三。',0],[8.5,'我：星期三捡到的？'],[12,'志愿者：它只在星期三来。那天食堂有鱼。',0]])
   if(t>12)stop(true)
  }else if(id===17){
   if(!phase&&nearby(p,9))advance()
   for(let i=0;i<9;i++){
    const d=phase?Math.max(0,t-10-i*.37):0
    const z=Math.min(d,6)*1.13
    const a=actor(i,p.clone().add(vec(i*.96+Math.sin(i*5)*.15,-z+.12*Math.cos(i))),p.clone().add(vec(i*.96-(d?0:1),-z-(d?2:0))),d>0&&d<6?.69:0)
    if(!i&&!d)face(a.root,p.clone().add(vec(0,2)))
   }
   if(phase){
    script([[2.5,'队尾的男生：领校庆纪念品是这儿吗？',8],[5.3,'前面的同学：不知道啊，看有人排就排了。',7],[7.6,'男生：那最前面的大叔总知道吧？',8],[11.4,'大叔：我等我老婆下班呢！你们跟着我干吗？',0],[14.1,'前面的同学：哎，动了动了！快跟上！',7]])
    if(t>19)stop(true)
   }
  }else if(id===19){
   put(table,p)
   actor(0,p.clone().add(vec(1,0)))
   if(!nearby(p,6)){stop();return}
   line(t<3?'大爷：你手里那张金牌，哪儿翻出来的？':t<5?'我：就在路边的柜子里。':'大爷：我在别的柜子也见过。你凑凑，说不定有一整套。',t<3||t>=5?people[0]:null)
   if(t>9)stop(true)
  }else if(id===20){
   actor(0,q.base);actor(1,q.base.clone().add(vec(1,0)))
   script([[2.5,'阿姨：蓝把的！别丢，是我的！',0],[4.8,'大爷：什么你的，明明是我的。',1],[6.6,'我：写名字了吗？'],[9.6,'阿姨：我写的名字，他刻的电话。',0],[13,'大爷：那时候我们俩还没离婚。',1]])
   if(phase){put(umbrella,q.base.clone().add(vec(.5,0,.14)),0,0,1.49);if(t>2)stop(true)}
   else if(t>12)prompt('把伞放在两人中间',()=>{
    const i=life.bag.indexOf('破雨伞')
    if(i<0)return stop()
    life.bag.splice(i,1);api.show('破雨伞');advance()
   })
  }else if(id===21){
   actor(0,p)
   script([[2,'回收员：书先别扔，抖一抖。',0],[4,'我：怕夹着钱？'],[7,'回收员：上次有个学生翻了俩钟头，就为找他爸写的一封信。',0]])
   if(!phase&&t>=3)prompt('抖一抖旧书',advance)
   if(phase){line('我：是张车票，背面写着“东门上车，别坐反了”。');if(t>4)stop(true)}
  }else if(id===22){
   actor(0,q.base)
   script([[2.6,'路人：刚才是不是把我拍进去了？',0],[4.3,'我：抱歉，我删了吧。'],[6.3,'路人：等等！让我看一眼。',0],[10.5,api.rain()?'路人：正好发给理发师看看，什么叫一淋雨就塌。':'路人：能发我一份吗？我头发难得这么听话。',0]])
   if(t>10.5)stop(true)
  }else if(id===24){
   actor(0,p)
   script([[2.3,'跑步的同学：刚才那圈多长时间？',0],[4.5,'我：'+Math.floor(life.lapChat)+' 秒。'],[7.4,'同学：你跑得这么快，怎么练的？',0],[9,'我：我开的车。'],[13,'同学：那快把运动软件关了！你刚把我们班第一挤下去了。',0]])
   if(t>13)stop(true)
  }
 }

 function finish(){for(const restore of restores)restore();restores=[]}
 function keep(m){
  const rotation=m.rotation.clone(),p=m.position.clone()
  restores.push(()=>{m.rotation.copy(rotation);m.position.copy(p)})
 }
 function hand(goal,i=1){
  const {arm,elbow}=hero.joints[i]
  keep(arm);keep(elbow)
  return reach(arm,elbow,goal,i?1:-1)
 }
 function closeup(eye,look){
  const ray=look.clone().sub(eye)
  if(api.wall(eye,ray.normalize(),eye.distanceTo(look))<eye.distanceTo(look)-.05)return
  hero.root.visible=true;c.position.copy(eye);c.lookAt(look);c.updateMatrixWorld()
 }
 function draw(){
  if(!q)return
  const {id,t,phase,p}=q
  const root=hero.root
  if(id===4){
   const a=people[0],d=q.side>0?1:0,n=1-d,sign=q.side
   const f=phase?t:0,rise=ease(f,0,.54)*(1-ease(f,1.27,2.45))
   keep(hero.hips);keep(hero.chest)
   hero.hips.position.y+=.15*rise
   hero.chest.rotation.x-=.24*rise;hero.chest.rotation.z+=sign*rise*.21
   const origin=at(root,0,.526,-.055),edge=at(root,sign*.32,.57,-.19)
   const lift=at(root,sign*.34,.94,-.39),desk=at(a.root,0,1.15,-.45)
   const center=origin.clone().lerp(edge,ease(f,.31,1.05)).lerp(lift,ease(f,1,1.8)).lerp(desk,ease(f,2.05,3.05))
   const yaw=root.rotation.y
   const pitch=-1.57+.38*ease(f,.99,1.82)-.15*ease(f,2.2,3.15)
   put(paper,center,pitch,yaw);paper.rotation.order='YXZ'
   if(f>.03&&f<3.2){
    const target=at(paper,-sign*.155,-.085,0)
    const start=at(root,.26*sign,.86,-.39)
    hand(start.lerp(target,ease(f,0,.45)*(1-ease(f,2.12,3.2))),d)
   }
   const corner=at(paper,sign*.175,-.045,0)
   hold(a,at(a.root,sign*.21,.97,-.29).lerp(corner,ease(f,1.3,1.83)),d)
   const ink=ease(f,2.75,3.38)*(1-ease(f,6.2,6.72))
   const point=at(paper,sign*(-.08+.041*Math.sin(f*12)),.04*Math.cos(f*9),.006)
   const goal=at(a.root,-sign*.27,1.19,-.33).lerp(point.clone().add(vec(0,0,.086)),ink)
   const grip=hold(a,goal,n)
   put(pencil,grip,-.36,yaw,-.24*sign)
   if(ink>.75){
    pencil.quaternion.setFromUnitVectors(new V(0,1,0),grip.clone().sub(point).normalize())
    pencil.position.copy(point).addScaledVector(new V(0,1,0).applyQuaternion(pencil.quaternion),.052)
    const g=paper.material.map.image.getContext('2d')
    g.fillStyle='#30383b';g.fillRect(256+sign*(-.08+.041*Math.sin(f*12))*1067,160-.04*Math.cos(f*9)*1000,4,4)
    paper.material.map.needsUpdate=true
   }
   if(phase)closeup(at(root,sign*.33,1.48,-1.91),at(root,sign*.345,.94,-.12))
  }
  if(id===8&&phase===2){
   const sill=at(q.v.root,.96,1.09,.12)
   const scan=ease(t,0,.67)*(1-ease(t,2.25,3.18))
   keep(hero.chest);hero.chest.rotation.x-=.4*scan
   const swipe=at(q.v.root,.99,1.08,.12+.26*Math.sin(6*t)*(1-ease(t,1.7,2.34)))
   const out=at(root,.26,1.45,-.44)
   const grip=hand(out.clone().lerp(swipe,scan))
   put(bud,sill.lerp(grip,ease(t,2.04,2.39)),0,root.rotation.y)
   closeup(at(q.v.root,2.14,1.75,-1.39),sill.clone().lerp(out,.35))
  }
  if(id===8&&phase===3)put(bud,at(hero.joints[1].wrist,0,-.05,-.035))
  if(id===21&&phase){
   const grip=hand(at(root,.26,1.23+.11*Math.sin(t*13)*Number(t<1.8),-.51))
   put(book,grip,-.36,root.rotation.y,.15*Math.sin(t*13))
   if(t>.82)put(ticket,grip.clone().lerp(at(root,.24,.09,-.61),ease(t,.82,2.2)),Math.min(t*4,7.85),root.rotation.y)
  }
  if(id===22&&t>3.5)put(phone,hand(at(root,.25,1.34,-.51)),.14,root.rotation.y)
 }
 function caption(){
  if(!q)return
  if(q.caption){$('speech').hidden=true;$('reLine').hidden=false;$('reLine').textContent=q.caption}
  if(touch)$('tip').innerHTML='<kbd>E</kbd> '+touch.label
 }
 function photo(){
  if(q||!api.free())return
  const base=anchor(player,1.9)
  start(22,player,{base})
 }
 function fed(){start(10,player,{base:anchor(player,2.1)})}
 return {pair,step,draw,caption,photo,fed,finish,stop,reset(){stop();attempts.clear();quietUntil=next=0;after=null},get active(){return q},get touch(){return touch}}
}

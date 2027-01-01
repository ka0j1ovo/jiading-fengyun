import {T,s,c,V,$,canvas,tex} from './campus.js'
import {group,person,cycle,block as box} from './actors.js'
import {hold,reach} from './street-scenes.js'
const P=(x,y,z)=>new V(x,y,z),at=(m,x,y,z)=>m.localToWorld(P(x,y,z)),plus=(p,...a)=>p.clone().add(P(...a))
const {sin,cos,PI}=Math,S=T.MathUtils.smoothstep,L=(a,b,f)=>a.clone().lerp(b,f)
const blue=0x1257b9,white=0xfffdf0,dark=0x172435,gold=0xffba23,orange=0xf96714
function place(m,p,y=0){m.visible=true;m.position.copy(p);m.rotation.set(0,y,0);return m}
function label(m,text,w,h,x,y,z,rot=0){
 const g=canvas(512);g.canvas.height=128;g.fillStyle='#0d253e';g.fillRect(0,0,512,128);g.fillStyle='#fff3b6';g.font='bold 75px sans-serif';g.textAlign='center';g.fillText(text,256,90,490)
 const a=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(g)}));m.add(a);a.position.set(x,y,z);a.rotation.y=rot;return a
}
function foam(real){
 const root=group(s),lid=group(root,0,.17,-.17),remote=group(root,0,.055,0),toy=group(root)
 box(root,0,.02,0,.52,.045,.36,white)
 for(const k of [-1,1]){
  box(root,.24*k,.1,0,.04,.17,.36,white)
  box(root,0,.1,.16*k,.48,.17,.04,white)
  box(root,0,.12,.181*k,.49,.019,.004,blue)
  box(remote,k*.064,.028,0,.029,.03,.032,dark)
  box(remote,k*.064,.049,0,.042,.012,.042,gold)
  box(remote,k*.09,0,-.07,.013,.014,.094,dark)
 }
 box(remote,0,0,0,.21,.045,.115,dark,.018)
 box(lid,0,.035,.17,.54,.066,.38,white)
 for(const x of [-.18,.18])box(lid,x,.069,.17,.043,.004,.365,0xe8ad50)
 label(root,'校队  07',.19,.05,0,.076,.183)
 box(toy,0,.106,0,.33,.032,.157,blue)
 box(toy,-.117,.14,0,.088,.04,.155,0xff5724)
 if(real){
  box(toy,.018,.132,0,.161,.022,.138,0x168663)
  box(toy,.032,.153,0,.069,.023,.068,dark)
  for(let i=0;i<8;i++)box(toy,-.05+i*.018,.15,.054,.008,.01,.012,gold)
  for(const x of [-.12,.12])for(const z of [-.106,.106]){
   const wheel=new T.Mesh(new T.CylinderGeometry(.049,.049,.044,20),new T.MeshStandardMaterial({color:dark}))
   toy.add(wheel);wheel.rotation.x=PI/2;wheel.position.set(x,.098,z)
   box(toy,x,.151,z,.012,.009,.056,gold)
   box(toy,x,.112,Math.sign(z)*.13,.012,.087,.006,gold)
  }
 }else box(toy,.03,.142,0,.16,.053,.117,0x94cbe7)
 remote.visible=!real
 return {root,lid,remote,toy}
}
function coach(){
 const root=group(s),wheels=[],door=group(root,1.11,1.43,-3.83),window=group(root,1.11,2,-2.15)
 box(root,0,.86,0,2.24,1.15,8.4,blue,.09)
 box(root,0,2.73,0,2.3,.26,8.45,white,.1)
 box(root,0,1.46,.42,2.19,.12,7.45,white)
 for(const k of [-1,1]){
  box(root,k*1.12,1,0,.03,.12,8.32,white)
  for(let i=0;i<4;i++){
   const z=-.95+i*1.48
   box(root,k*1.1,2,z,.045,1.14,1.49,0x254369)
   box(root,k*1.12,2,z-.74,.05,1.16,.058,white)
   box(root,k*.75,1.82,z,.46,.74,.28,0x408e96)
  }
  for(const z of [-4.13,-2.69,-1.69,4.1])box(root,k*1.075,2,z,.09,1.28,.105,white)
  for(const z of [-2.14,2.7]){
   const w=group(root,k*1,.51,z);wheels.push(w)
   for(const [r,d,col] of [[.51,.34,dark],[.28,.36,0xadb7be],[.125,.38,dark]]){
    const a=new T.Mesh(new T.CylinderGeometry(r,r,d,24),new T.MeshStandardMaterial({color:col}));w.add(a);a.rotation.z=PI/2
   }
   box(w,.195*k,0,0,.02,.07,.45,white)
  }
  box(root,k*.8,.79,-4.21,.48,.18,.04,0xffe7ac)
  box(root,k*1.27,1.99,-4.08,.19,.45,.13,dark)
 }
 function pane(p,x,y,z,w,h,d){
  const a=box(p,x,y,z,w,h,d,0x90d6ea);a.material=a.material.clone();Object.assign(a.material,{transparent:true,opacity:.24,depthWrite:false})
 }
 pane(root,0,2,-4.15,2.08,1.21,.036);pane(window,0,0,0,.04,1.1,.94)
 pane(root,-1.1,2,-2.96,.04,1.13,2.3)
 box(root,0,2,4.15,2.19,1.19,.04,dark)
 box(root,0,1.42,-3.83,2.08,.19,.51,dark)
 for(let i=0;i<3;i++)box(root,1.15+i*.17,1.18-i*.36,-3.35,.21,.14,1.05,dark)
 box(door,.055,-.51,.52,.07,1.22,1.12,blue)
 pane(door,.055,.57,.52,.053,1.07,1.11)
 for(let i of [0,1.04])box(door,.06,.05,i,.09,2.22,.054,dark)
 label(root,'校队专车',1.5,.29,0,2.56,-4.21,PI);label(root,'嘉定  •  机场',2,.37,1.13,.71,.25,PI/2)
 return {root,door,window,wheels}
}

function roadProps(){
 const helmet=group(s),radio=group(s),gate=group(s),arm=group(gate,0,1,0),wall=group(s),coat=group(s)
 const dome=new T.Mesh(new T.SphereGeometry(.174,24,12,0,PI*2,0,PI/2),new T.MeshStandardMaterial({color:gold}))
 helmet.add(dome);box(helmet,0,0,-.03,.38,.036,.43,gold,.018)
 box(radio,0,0,0,.1,.19,.061,dark);box(radio,.03,.14,0,.015,.132,.018,dark);box(radio,0,.038,.033,.062,.036,.01,0x81efd7)
 box(gate,0,.57,0,.38,1.14,.43,gold)
 box(arm,-3.2,0,0,6.48,.16,.135,white)
 for(let i=0;i<8;i++)box(arm,-.34-i*.8,0,0,.38,.165,.14,0xe64132)
 box(wall,0,.36,0,.31,.72,5,0xad725c);box(wall,0,.73,0,.42,.105,5.15,white)
 for(let i=0;i<9;i++)box(wall,1,.24,i*.52-2,.99,.47,.54,0x547f46,.19)
 box(coat,0,.055,0,.56,.1,.72,orange)
 for(let k of [-1,1]){
  box(coat,k*.31,.058,0,.174,.1,.63,orange).rotation.y=k*.44
  box(coat,0,.111,k*.233,.54,.015,.056,white)
 }
 const ring=new T.Mesh(new T.TorusGeometry(.09,.009,8,32),new T.MeshStandardMaterial({color:gold}))
 coat.add(ring);ring.rotation.x=PI/2;ring.position.y=.142
 for(let i=0;i<6;i++){
  const m=group(coat,0,.13+i*.004,0);m.rotation.y=i*PI/3
  box(m,0,0,.146,.019,.013,.128,0xd8dce0)
  box(m,0,0,.093,.057,.018,.048,dark)
  box(m,.014,0,.192,.032,.013,.015,gold)
  box(m,0,0,.245,.082,.01,.092,i%2?white:gold)
  label(m,'沪 '+(307+i*32),.081,.034,0,.007,.245).rotation.x=-PI/2
 }
 return {helmet,radio,gate,arm,wall,coat}
}
export function rides(api){
 const {hero,player,life,dist,voice,beep}=api
 const man=person(0x187c79,dark),boy=person(0xb34246,dark),driver=person(0x6caad2,dark),worker=person(orange,dark),guard=person(0x254068,dark),thief=person(0x364556,dark)
 for(const a of [guard,driver]){box(a.root.children[0],0,1.8,0,.37,.13,.35,dark);box(a.root.children[0],0,1.76,-.17,.34,.027,.16,dark)}
 for(const y of [1.04,1.32])box(worker.root.children[0],0,y,0,.464,.054,.315,0xe8eeaa)
 const bike=cycle(0,0,0,true),bus=coach(),real=foam(true),fake=foam(false),{helmet,radio,gate,arm,wall,coat}=roadProps()
 const watch=group(s);box(watch,0,0,0,.154,.267,.026,dark);label(watch,'02:20',.147,.076,0,0,.014)
 const all=[man,boy,driver,worker,guard,thief,bike,bus,real,fake].map(o=>o.root).concat(helmet,radio,gate,wall,coat,watch)
 const passed=new Set()
 const library=P(-141,0,-96),north=P(-139,0,-286),east=P(211,0,97),exit=P(129,0,-163),keys=P(124,0,-163)
 let q,clock=0,eye,look,touch,caption='',last='',cool=0,t=0,goal=null,syll=0
 const clear=()=>{for(const o of all)o.visible=false;eye=look=touch=goal=null;caption=''}
 clear()
 const cam=(a,b)=>{eye=a;look=b}
 function npc(a,p,to,v=0){
  place(a.root,p,Math.atan2(p.x-to.x,p.z-to.z));a.pose(clock*10,v)
  for(let i of [0,2])a.chains[i].upper.rotation.set(a.chains[i].upper.rotation.x,0,0)
  return a
 }
 function grip(a,m){for(let i of [0,1])hold(a,at(m,(i?1:-1)*.247,.09,0),i)}
 function say(str,a){
  caption=str
  if(str!==last){last=str;syll=0}
  if(syll<str.length&&clock>=(q.next||0)){voice(q.id,str[syll++]);q.next=clock+.055}
  if(a){const h=a.arms[1],r=h.quaternion.clone();a.speak(clock);h.quaternion.copy(r)}
 }
 function lines(...list){const item=list.find(([end])=>t<end);if(item)say(item[1],item[2])}
 const go=phase=>{q.phase=phase;q.t=0;touch=null}
 function ask(label,run){touch={label,run}}
 function end(done=false){
  if(!q)return
  const {v,id}=q
  v.hinges.forEach(h=>{h.rotation.y=0;h.children[1].scale.y=1});v.brakes.emissiveIntensity=.24
  for(const [m,mat] of q.glass){m.material.dispose();m.material=mat}
  if(!q.out&&api.vehicle()){hero.root.visible=false;player.copy(v.root.position).setY(0)}
  if(id===6&&q.out){hero.root.rotation.x=hero.root.rotation.z=0;v.taken=true;if(!done&&!api.vehicle()&&['pull','rise','point','loan'].includes(q.phase))player.copy(q.safe)}
  if(done){(life.vignettes??={})[id]=true;api.reward(id)}
  q=null;clear();cool=clock+7
 }
 function begin(id,v){
  q={v,id,t:0,phase:'wait',glass:[]}
  v.body.traverse(m=>{if(m.material?.color.getHex()===0x2c495c){q.glass.push([m,m.material]);m.material=m.material.clone();Object.assign(m.material,{transparent:true,opacity:.23,depthWrite:false})}})
 }
 function sit(a,p,yaw){
  npc(a,p,p);a.root.rotation.y=yaw
  for(let i of [1,3]){a.chains[i].upper.rotation.x=1.39;a.chains[i].lower.rotation.x=-1.4}
 }
 function driveBus(offset=0,open=0,down=0){
  place(bus.root,P(211+offset,0,87),-PI/2)
  bus.door.rotation.y=open*1.62;bus.window.position.y=2-down*.97
  bus.wheels.forEach(w=>w.rotation.x=-offset*2)
  sit(driver,at(bus.root,-.46,.48,-3.35),-PI/2)
  for(let i of [0,1])hold(driver,at(bus.root,-.63+i*.36,1.72,-3.88),i)
 }
 function scooter(a){
  const p=plus(library,2*sin(a),0,1.36*cos(a))
  place(bike.root,p,Math.atan2(-2*cos(a),1.36*sin(a)))
  bike.wheels.forEach(w=>w.rotation.x=-a*5)
  const h=at(bike.root,-.49,0,-.14)
  npc(man,h,at(bike.root,-.39,0,-1),.57)
  hold(man,at(bike.root,-.32,1.16,-.51))
  place(real.root,at(bike.root,0,.918,.27),bike.root.rotation.y)
  real.lid.rotation.x=0
 }
 function showBox(b,p,yaw,opening){
  place(b.root,p,yaw);b.lid.rotation.x=-1.88*opening
 }
 function lab(){
  const {v,phase}=q,r=v.root,A=(...args)=>at(r,...args),d=dist(r.position,library),speed=Math.abs(v.speed)
  if(phase==='wait'){
   scooter(clock*.96)
   if(d<12&&speed<4){q.a=clock*.96;q.from=man.root.position.clone();go('run')}
   return
  }
  if(phase==='run'){
   if(d>17)return end()
   scooter(q.a)
   const dest=A(1.53,0,-.36),f=S(t,0,Math.max(1,q.from.distanceTo(dest)/3.5))
   npc(man,L(q.from,dest,f),A(0,1,-.36),f<1?1:0)
   hold(man,plus(man.root.position,.21,1.89,.09+.17*sin(t*10)))
   say('师兄：同学！东门那辆蓝色大巴，还有两分二十秒开。赶得上吗？',man)
   if(f===1&&speed<.8)ask('捎师兄去东门',()=>{q.pick=real.root.position.clone();q.start=dest;v.speed=v.slide=0;go('box')})
   return
  }
  if(phase==='box'){
   scooter(q.a)
   const span=Math.max(.95,q.start.distanceTo(q.pick)/4),f=S(t,0,span)-S(t,span+.85,2*span+.85),u=t-2*span-.85
   const h=L(q.start,at(bike.root,-.54,0,.27),f)
   npc(man,h,t<span+.63?q.pick:r.position,f>0&&f<1?.98:0)
   const b=L(q.pick,at(man.root,0,1.04,-.365),S(t,span,span+.65))
   showBox(real,b,man.root.rotation.y,S(u,2,3)-S(u,8.7,9.5));grip(man,real.root)
   if(u<0){cam(plus(h,3,2.3,3),plus(h,0,1,0));say('你：赶得上，快上来！');return}
   if(u<2){cam(A(2.9,1.96,-2),A(1.44,1.27,-.4));say('你：您赶着去机场？')}
   else{
    cam(at(real.root,.27,.81,-.2),at(real.root,0,.13,0))
    if(u<3.3||u>8.6)hold(man,at(real.lid,.18,.04,.31))
    lines([2*span+5,'师兄：我不去。它去。',man],[2*span+7.4,'师兄：这台有电路板，四个轮子都绑好了。这才是比赛的真车。',man],[2*span+10.5,'师兄：他们带上大巴的是展示用的空壳，根本跑不起来！',man])
   }
   if(u>=9.5){
    v.hinges[1].rotation.y=1.15*(S(u,9.5,10)-S(u,11,11.6))
    const seat=A(.43,-.35,-.31);man.root.position.lerp(seat,S(u,10,11))
    real.root.position.copy(at(man.root,0,1,-.33));grip(man,real.root)
    cam(A(3,1.83,-2.2),A(.91,1,-.33));say('师兄：走！我给你计时。',man)
    if(u>11.65)go('drive')
   }
   return
  }
  if(phase==='drive'){
   if(dist(r.position,library)<60){place(bike.root,plus(library,2*sin(q.a),0,1.36*cos(q.a)),bike.root.rotation.y)}
   driveBus();goal=east
   sit(man,A(.45,-.35,-.31),r.rotation.y)
   showBox(real,A(.44,.86,-.54),r.rotation.y,0);grip(man,real.root)
   if(t<1.6){place(watch,A(.4,1.18,-.52),r.rotation.y+PI);hold(man,watch.position);cam(A(.54,1.29,-1.1),watch.position)}
   const left=Math.ceil(140-t)
   say('东门蓝色大巴  ·  '+Math.floor(left/60)+'分'+String(left%60).padStart(2,'0')+'秒  ·  在标记附近停车')
   if(t>=140){go('late');return}
   if(dist(r.position,east)<8&&speed<1.5){v.speed=v.slide=0;go('wave')}
   return
  }
  if(phase==='late'){driveBus(t*t);say('师兄：开走了……我给队里打电话。');if(t>4){passed.delete(5);end()}return}
  if(phase==='wave'){
   const f=S(t,0,.85)
   driveBus(0,0,S(t,2,3))
   sit(man,A(.49+.26*f,-.34,-.35),r.rotation.y)
   showBox(real,A(.44,.86,-.54),r.rotation.y,0)
   v.hinges[1].children[1].scale.y=1-.95*f
   hold(man,A(1.16,1.54+.12*sin(t*11),-.29+.19*cos(t*10)))
   if(t<2){cam(A(2.6,1.7,-1.87),A(.8,1.22,-.39));say('师兄：师傅！等一下！比赛的车没上去！',man)}
   else{
    driver.root.rotation.y=-2.5;hold(driver,at(bus.root,-.12,2.28,-3.12))
    cam(at(bus.root,2.52,2.35,-5.86),driver.root.localToWorld(P(0,1.54,0)))
    say('司机：小陈，拿上你脚边那箱！快下去换！',driver)
   }
   if(t>5){v.hinges[1].children[1].scale.y=1;go('swap')}
   return
  }

  fake.remote.rotation.x=0;fake.remote.position.set(0,.055,0);fake.toy.position.setScalar(0)
  if(phase==='swap'){
   driveBus(0,S(t,0,.7)-S(t,8.6,9.3),1)
   const x=214.36,seat=A(.44,-.35,-.31),outside=A(1.57,0,-.31),meet=P(x,0,91.24)
   const duration=Math.max(1.5,dist(outside,meet)/4),u=t-duration-1
   const a=L(L(seat,outside,S(t,.26,1)),meet,S(t,1,duration+1)-S(u,3,3+duration))
   const b=L(P(x,.55,87.47),P(x,0,90.1),S(t,.6,2.35)-S(u,3,4.7))
   v.hinges[1].rotation.y=1.08*(S(t,0,.4)-S(u,3+duration,3.6+duration))
   npc(man,a,u>3?outside:b,u<0||u>3?1:0);npc(boy,b,u>3?bus.root.position:a,t<2.35||u>3?1:0)
   const f=S(u,.28,1.35),g=S(u,1.5,2.65)
   const one=L(at(man.root,.21,1,-.39),at(boy.root,-.21,1,-.39),f)
   const two=L(at(boy.root,.21,.97,-.39),at(man.root,-.21,.97,-.39),g)
   showBox(real,one,0,0);showBox(fake,two,0,0)
   hold(man,at((f<1?real:fake).root,.18,.09,0),1);hold(boy,at((g<1?fake:real).root,-.18,.09,0),1)
   hold(man,at(fake.root,.13,.1,0),0);hold(boy,at(real.root,-.13,.1,0),0)
   if(t<2.25)cam(P(217,2.19,92),plus(b,0,1,0))
   else if(u<0)cam(P(218,3,94),L(a,b,.5).add(P(0,1,0)))
   else if(u<3)cam(P(215.62,2.42,91.19),P(x,1.13,90.67))
   else cam(P(218,2.8,94),P(214,1.3,89))
   if(u>4.7){boy.root.visible=false;real.root.visible=false}
   if(u>3.65+duration)go('leave')
   return
  }
  driveBus(.85*t*t,0,1-S(t,0,.9))
  sit(man,A(.45,-.34,-.31),r.rotation.y)
  showBox(fake,A(.45,.932,-.51),r.rotation.y,S(t,6,7))
  grip(man,fake.root)
  if(t<3.3)cam(P(217,3.26,97),P(213+.7*t*t,1.37,87))
  else if(t<6){cam(A(1.91,1.54,-1.48),A(.45,1.18,-.31));man.root.rotation.y+=.25}
  else {
   const f=S(t,7.2,8.4),g=S(t,8.6,10)
   fake.toy.position.set(-.26*f,.2*f,0);fake.remote.position.set(.01*g,.055+.185*g,-.012);fake.remote.rotation.x=-.36*g
   hold(man,t<7.2?at(fake.lid,.17,.03,.31):at(fake.remote,.132,-.036,0))
   hold(man,at(fake.toy,-.13,.13,0),0)
   cam(at(fake.root,-.072,.444,-.104),at(fake.root,0,.12+.103*g,0))
  }
  lines([3.3,'师兄：呼……赶上了。车费转你了！',man],[6.4,'师兄：明天东门收旧电池，三倍价。记得去啊。',man],[8.6,'你：怎么了？又拿错了？'],[12,'师兄：没有。……这帮人把遥控器落我这儿了。',man])
  if(t>12)end(true)
 }
 function ride(a,b,p,yaw,speed){
  place(b.root,p,yaw);b.wheels.forEach(w=>w.rotation.x=-clock*speed*3)
  sit(a,at(b.root,0,-.015,.1),yaw)
  for(let i of [0,1]){
   hold(a,at(b.root,i?.25:-.25,1.16,-.51),i)
   const leg=a.chains[1+2*i];leg.upper.rotation.x=.86+.53*sin(clock*9+PI*i);leg.lower.rotation.x=-leg.upper.rotation.x*1.45
  }
 }
 const route=[[-139,-275],[-122,-251],[-43,-251],[-43,-230],[130,-226],[129,-164]]
 function flee(dt){
  const v=q.v,r=v.root
  if(q.index>=route.length){sit(worker,at(r,-.44,-.34,-.32),r.rotation.y);return}
  const [x,z]=route[q.index],d=P(x,0,z).sub(r.position),len=d.length(),step=Math.min(len,dt*14)
  if(len>.001){v.yaw=Math.atan2(d.x,-d.z);r.rotation.y=-v.yaw;r.position.addScaledVector(d,step/len);v.wheels.forEach(w=>w.rotation.x-=step/.357)}
  if(step>=len)q.index++
  sit(worker,at(r,-.44,-.34,-.32),r.rotation.y)
 }
 function radioCall(){
  place(radio,at(guard.root,.17,1.52,-.21),guard.root.rotation.y)
  hold(guard,radio.position)
 }
 function theft(dt){
  const {v,phase}=q,r=v.root,A=(...args)=>at(r,...args),b=api.bicycle
  const trap=()=>{place(gate,P(132.5,0,-159));place(wall,P(125,0,-163));arm.rotation.z=-1.52}
  if(phase==='wait'){
   const p=plus(north,1.75,0,0)
   npc(worker,p,r.position)
   place(helmet,at(worker.root,-.12,1.14,-.268));hold(worker,helmet.position,0)
   hold(worker,at(worker.root,.48+.22*sin(8*clock),1.8,-.19))
   if(dist(north,r.position)<14)say('橙衣工人：同学！能捎我去南边工地吗？再迟到我今天就没活干了！',worker)
   if(dist(north,r.position)<8&&Math.abs(v.speed)<.75){
    q.from=p;v.speed=v.slide=0;q.safe=A(-1.86,0,-.33);go('around')
   }
   return
  }
  if(phase==='around'){
   const a=S(t,0,1.6),u=S(t,1.6,3.6)*PI
   const p=L(q.from,A(1.62*cos(u),0,-.36-2.32*sin(u)),a)
   npc(worker,p,r.position,t<3.6?.87:0)
   place(helmet,at(worker.root,-.12,1.14,-.27));hold(worker,helmet.position,0)
   if(t<3.5)cam(A(0,2.98,-6.3),A(0,.9,-.65))
   else {cam(A(-3.26,1.94,1.1),A(-1.15,1.14,-.39));worker.root.rotation.x=-.11}
   lines([2.75,'橙衣工人：哎，谢谢啊，我就坐前面。',worker],[3.95,'你：副驾在那边……'],[5.7,'橙衣工人：麻烦你往旁边坐坐。',worker])
   if(t>5.7){q.out=true;api.mount(null);go('pull')}
   return
  }
  if(phase==='pull'){
   const f=S(t,.45,1.46),g=S(t,1.1,1.83),h=S(t,1.77,2.93)
   v.hinges[0].rotation.y=-1.24*(S(t,0,.49)-S(t,2.72,3.12))
   const w=A(-1.43-.98*f+1.96*h,-.35*h,.47-.77*h)
   npc(worker,w,r.position,.44);place(helmet,A(-1.17,1.21*(1-S(t,0,.6)),1.1))
   hero.root.visible=true;player.copy(A(-.44-1.48*f,-.51*(1-f)+.23*g,-.29))
   hero.root.rotation.set(0,r.rotation.y,1.48*g,'YXZ');hero.pose(clock,.08,false,f<.4)
   hold(worker,t<.46?at(v.hinges[0],-.05,.1,.91):t<1.48?at(hero.root,0,1.23,0):A(-1,.87,.21))
   cam(A(-4.74,2.16,-2.5),A(-1.38,.88,-.2))
   if(t>3.2){q.fall=player.clone();q.yaw=r.rotation.y;q.index=0;q.bikeFrom=plus(q.safe,1.45,0,-11);go('rise')}
   return
  }
  if(phase==='rise'||phase==='point'||phase==='loan'||phase==='chase'){
   flee(dt);trap()
   const p=plus(q.safe,1.22,0,-1.43)
   if(phase==='rise'){
    const f=S(t,1,3.25)
    player.copy(L(q.fall,q.safe,f));hero.root.rotation.z=1.48*(1-f);hero.pose(clock,0,false,false,clock,0,sin(f*PI))
    ride(guard,b,L(q.bikeFrom,p,S(t,1.6,4.32)),PI,6)
    cam(plus(q.safe,-3.7,2.32,-4.2),plus(q.safe,.94,1,1.1))
    if(t>2.5&&!q.bell){beep(1330,.14);q.bell=true}
    if(t>4.4)go('point')
   }else if(phase==='point'){
    ride(guard,b,p,PI,0);cam(plus(p,-2.93,1.7,0),plus(p,-.56,1.16,.73))
    say('保安：橙衣服那个，往哪儿跑了？',guard)
    ask('指向自己那辆车的尾灯',()=>go('loan'))
   }else if(phase==='loan'){
    const f=S(t,1.55,2.45),g=S(t,2.45,3.55)
    const tail=at(r,.61,.81,2.06)
    api.face(tail)
    const a=hero.joints[1]
    hero.pose(clock,0);reach(a.arm,a.elbow,L(at(hero.root,.26,.85,0),tail,S(t,.04,.51)*(1-S(t,1.4,2))),1)
    place(b.root,L(p,plus(q.safe,.48,0,-.25),g),PI)
    npc(guard,plus(p,.62*f,0,g*.68),player,.28)
    hold(guard,at(b.root,-.28,1.16,-.51),0)
    if(t>2.65&&t<4.7){
     const j=hero.joints[0];reach(j.arm,j.elbow,at(b.root,.26,1.16,-.51),-1)
    }
    if(t>3.4)radioCall()
    if(t<1.12)cam(plus(player,-2.05,1.8,-1.1),plus(player,.32,1.35,.64));else if(t<2.07)cam(A(1.6,1.37,5.3),A(0,.82,1.87));else cam(plus(p,-2.92,1.95,2.15),plus(p,-.23,1.18,.77))
    lines([1.7,'你：那边！看见那对红尾灯了吗？'],[3.6,'保安：骑我的车！穿过操场，去东北角堵他！',guard],[6.6,'保安：门岗注意，橙衣男抢车，准备落闸！',guard])
    if(t>6.6){b.yaw=PI;b.speed=0;api.mount(b);go('chase')}
   }else{
    goal=exit;say('骑车追赶  ·  抄近路去田径场东北角拦车')
    if(dist(b.root.position,exit)<19&&q.index===route.length){b.speed=b.slide=0;go('barrier')}
    else if(q.index===route.length) say('保安：他被堵在田径场东北角，快来！')
   }
   return
  }

  trap();arm.rotation.z=phase==='barrier'?-1.52*(1-S(t,.2,1.5)):0
  const gpos=P(127,0,-165)
  if(phase==='barrier'){
   const f=S(t,1.8,3.35),u=S(t,3.56,4.48),jump=S(t,5,6.28)
   place(r,P(129-2.42*f,0,-164+2.26*S(t,0,1.27)-2.18*f),PI-.71*f)
   v.yaw=-r.rotation.y;v.wheels.forEach(w=>w.rotation.x=7*f)
   v.brakes.emissiveIntensity=1+sin(t*17)
   v.hinges[1].rotation.y=1.14*(S(t,3.3,3.8)-S(t,4.51,5.2))
   const w=L(A(.36,-.34,-.31),P(125.61,0,-162),u)
   w.x-=jump*2.7;w.y+=1.05*sin(PI*jump)
   npc(worker,w,keys,1)
   if(jump>0)hold(worker,P(125,.8,-162))
   cam(t<3.5?P(134,3.55,-154):P(121,2.34,-158),t<3.5?r.position.clone().setY(.92):plus(w,0,1,0))
   if(t>1.5&&t<3.8)say('门岗：道闸关了！他在倒车！')
   if(t>6.35){v.brakes.emissiveIntensity=.24;api.mount(null);player.copy(b.root.position);player.x-=.8;q.walk=player.clone();go('follow')}
   return
  }
  place(coat,keys,.3)
  if(phase==='follow'){
   if(dist(player,keys)>70){q.safe=player.clone();end();return}
   const f=Math.min(1,t*4/Math.max(1,dist(q.walk,gpos)))
   const p=f<1?L(q.walk,gpos,f):L(gpos,P(123.5,0,-164),S(t-dist(q.walk,gpos)/4,0,2))
   p.y=p.x<125.7&&p.x>124.3?.97:0
   npc(guard,p,keys,dist(p,keys)>1.2?1:0)
   goal=keys;say('保安：跟上！绕到矮墙后，看看他丢下了什么。')
   if(dist(player,keys)<2.4&&dist(p,keys)<1.6)ask('查看橙色工作服',()=>go('keys'))
   return
  }
  npc(guard,P(123.86,-.43,-163.62),keys)
  for(let i of [1,3]){guard.chains[i].upper.rotation.x=1.4;guard.chains[i].lower.rotation.x=-2}
  hold(guard,plus(keys,.16*sin(t*6),.19,0),0);radioCall()
  if(t<2.54)cam(plus(keys,.21,.86,.49),plus(keys,0,.11,0))
  else if(t<7)cam(plus(keys,1,1.49,1.33),plus(keys,0,.82,-.38))
  else{
   const f=t-7
   ride(thief,b,plus(q.walk,-.8-f*3,0,0),PI/2,4)
   cam(plus(q.walk,-4,1.74,5),plus(b.root.position,0,1,0))
  }
  lines([2.54,'你：每把钥匙上都贴着一个车牌号……'],[5.65,'保安：找到了，停车场丢的钥匙都在。对，车也找着了。',guard],[7.92,'保安：同学，我自行车呢？',guard],[10.7,'你：……你看操场那边。'])
  if(t>10.7){b.yaw=PI/2;end(true)}
 }
 function step(dt){
  clear();clock+=dt
  const v=api.vehicle()
  if(!q){
   for(const [id,p] of [[5,library],[6,north]])if(dist(v?.root.position||player,p)>65)passed.delete(id)
   if(clock<cool||!v?.hinges||v.bus||v.bike||v.air||!api.free())return
   for(const [id,p] of [[5,library],[6,north]])if(!life.vignettes?.[id]&&!passed.has(id)&&dist(v.root.position,p)<38){
    passed.add(id)
    if((api.roll||Math.random)()<.38)begin(id,v)
    break
   }
   if(!q)return
  }
  if(!api.ok()||q.v.wreck||q.v.burning||(!q.out&&v!==q.v)||q.phase==='chase'&&v!==api.bicycle)return end()
  if(q.phase==='wait'&&dist(q.v.root.position,q.id===5?library:north)>42)return end()
  q.t+=dt;t=q.t
  if(q.id===5)lab();else theft(dt)
  if(q&&!q.out&&v){
   player.copy(at(v.body,-.415,-.51,-.29))
   hero.root.rotation.set(0,v.root.rotation.y,0)
   hero.pose(clock,0,false,true)
  }
 }
 function draw(){
  if(!q)return
  if(eye){c.position.copy(eye);c.lookAt(look);c.updateMatrixWorld()}
  if(!q.out&&api.vehicle())hero.root.visible=!!eye
  if(q.out&&['pull','rise','point','loan'].includes(q.phase))hero.root.visible=true
 }
 function display(){
  if(!q)return
  if(caption){$('speech').hidden=true;$('reLine').hidden=false;$('reLine').textContent=caption}
  if(touch){$('tip').hidden=false;$('tip').innerHTML='<kbd>E</kbd> '+touch.label}
 }
 return {step,draw,display,end,get touch(){return touch},get goal(){return goal},get active(){return q},
 get locked(){return !!q&&!['wait','run','drive','chase','follow'].includes(q.phase)}}
}


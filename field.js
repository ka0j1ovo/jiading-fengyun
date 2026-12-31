import {T,V,s,c,$,canvas,tex} from './campus.js'
import {group,block} from './actors.js'
import {radio} from './radio.js'
import {angling} from './angling.js'

const bits=n=>n.toString(2).split('1').length-1
export function fieldWorld(api){
 const {player,life,props,notify,time,beep,earn,blocked}=api
 const fishing=angling(api),status=document.createElement('div')
 status.id='activity';$('hud').append(status)
 const state=()=>life.field??={}
 const items=[],drums=[],posters=[],cards=[]
 const add=(p,label,run,visible=()=>true,r=2.2)=>items.push({p,label,run,visible,r})
 const v=(x,z,y=0)=>new V(x,y,z)
 const cat=api.cat.clone()
 s.add(cat);cat.visible=false
 const leaves=new T.DodecahedronGeometry(1,0)
 function blob(parent,x,y,z,a,b,d,color){
  const m=new T.Mesh(leaves,new T.MeshStandardMaterial({color}));m.position.set(x,y,z);m.scale.set(a,b,d);parent.add(m)
 }
 function print(parent,text,w,h,y,bg,font,color){
  const g=canvas(256);g.canvas.height=320;g.fillStyle=bg;g.fillRect(0,0,256,320);g.fillStyle=color
  g.textAlign='center';g.font='bold '+font+'px system-ui';text.forEach((t,i)=>g.fillText(t,128,160+(i-(text.length-1)/2)*72+18,238))
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(g),side:T.DoubleSide}))
  m.position.y=y;parent.add(m);return m
 }
 const station=radio(api,print)
 let catUntil=0
 for(const [x,z] of [[114,18],[51,-45],[89,-132],[40,26]]){
  if(blocked(x,z,.55))continue
  const b=group(s,x,0,z)
  for(let i=0;i<7;i++)blob(b,Math.sin(i)*.56,.44,Math.cos(i)*.48,.58,.5,.56,i%2?0x51812e:0x346642)
  const fruit=group(b)
  for(let i=0;i<9;i++)blob(fruit,.7*Math.sin(i*2.3),.88+.08*Math.sin(i*3),.65*Math.cos(i*2.3),.095,.117,.095,0xff5573)
  const ready=()=>time()>=(state().berry||0)
  add(b.position,'？？？',()=>{
   state().berry=time()+100;state().cat=1;catUntil=time()+30;api.prepare();beep(700,.13)
  },ready)
  posters.push([fruit,ready])
 }
 const boards=props.filter(b=>b.kind==='board')
 const notes=['阿南，信我撕了三次。','明天拆掉旧报栏之前，','记得来取走背后的底片。']
 boards.forEach((b,i)=>{
  const g=group(s),k=i%3
  const a=b.parts[0][2].elements
  g.rotation.y=Math.atan2(a[8],a[10])
  const paper=print(g,['寻人启事','雨天遗失','第 '+(k+1)+' 页'],.62,.81,1.36,'#f6e5b8',42,'#4a3427')
  paper.position.z=.084
  const available=()=>!b.moving&&!(state().letters&1<<k)
  posters.push([g,()=>{g.position.set(b.x,0,b.z);return available()}])
  add(g.position,'揭开旧海报',()=>{
   const f=state();f.letters=(f.letters||0)|1<<k
   api.show('照片')
   notify(notes[k]+'　'+bits(f.letters)+'/3')
   if(f.letters===7){earn(100);f.clue=true}
  },available,2.65)
  add(g.position,'取下底片',()=>{state().clue=false;state().negative=1;earn(160);api.show('照片');notify('照片上，毕业的两个人正从报栏两侧探头。　+¥160')},()=>state().clue&&!b.moving)
 })
 let reserved=-1
 const faces=['A','2','3','4','5','6','7','8','9','10','J','Q','K']
 faces.forEach((n,i)=>{
  const a=i*2.4,r=1.4+Math.sqrt(i)*1.8
  const g=group(s,80+Math.cos(a)*r,0,-39+Math.sin(a)*r)
  const card=print(g,[n,'♦'],.39,.56,.52,'#ffd361',76,'#7b221d')
  cards.push(g)
  add(g.position,'收集金牌 ♦ '+n,()=>collect(i),()=>g.visible&&reserved!==i,1.75)
 })
 function collect(i){
   if(state().cards&1<<i)return
   const f=state();f.cards=(f.cards||0)|1<<i
   beep(460+i*35,.08);api.show('校园卡')
   if(f.cards===8191){earn(520);notify('金色同花顺 · ¥520　永久解锁回收加价 20%')}
   else notify('金色扑克牌　'+bits(f.cards)+' / 13')
 }
 // River surface follows the existing southern bank.
 const bank=[[-247.99,137.37],[-161.19,184.34],[-60.7,244.15],[94.76,320.1],[150.85,344.84],[216.04,355.55]]
 const water=new T.Shape()
 for(const [i,[x,z]] of bank.entries())i?water.lineTo(x,-z):water.moveTo(x,-z)
 for(const [x,z] of [[208.19,392.98],[102.11,369.01],[34.34,336.59],[-121.41,253.2],[-261.86,172.47]])water.lineTo(x,-z)
 const lake=new T.Mesh(new T.ShapeGeometry(water),new T.MeshStandardMaterial({color:0x267880,roughness:.26,metalness:.14,side:T.DoubleSide}))
 lake.rotation.x=-Math.PI/2;lake.position.y=.065;s.add(lake)
 const waves=[]
 for(const x of [-32,0,42]){
  const z=244.15+(x+60.7)*75.95/155.46
  const p=v(x,z-1.38)
  const pier=group(s,x,0,z)
  for(let i=-6;i<4;i++)block(pier,0,.045,i*.37,3.22,.085,.349,i%2?0x996a44:0xb58555)
  for(const d of [-1,1])for(const j of [-2,1])block(pier,d*1.52,.31,j,.135,.69,.135,0x694a38)
  block(pier,1.48,.57,-2,.12,1.11,.12,0x684333)
  for(let j=0;j<14;j++){
   const xx=(j%2?1:-1)*(2.8+Math.floor(j/2)*.57)
   const reed=group(pier,xx,0,.488*xx+.33*Math.sin(21*j))
   for(let k=0;k<3;k++){
    const h=.42+.24*Math.cos(7*j+k)
    const leaf=block(reed,.08*k,h/2,0,.061,h,.05,k===1?0x889f41:0x558340)
    leaf.rotation.z=(k-1)*.38
   }
   block(reed,0,.42,0,.027,.84,.027,0x647b36)
   block(reed,0,.81,0,.065,.21,.06,0x9a622f)
  }
  const marker=print(pier,['河 岸','垂 钓'],.76,.91,1.14,'#124456',59,'#f9ce67');marker.position.x=1.48;marker.position.z=-2;marker.rotation.y=Math.PI
  add(p,'河岸垂钓 · 抛竿',()=>{
   if(!api.space())return notify('背包已满 · 请先腾出一格')
   if(api.danger())return notify('甩开追捕后再来')
   api.prepare(true);player.copy(p);player.y=.085;fishing.begin(p)
  },()=>true,3.45)
  for(let j=0;j<27;j++)waves.push(block(pier,Math.sin(j*21)*8,.079,5+j*.58,.67,.008,.032,0x73b9b4))
  for(let j=0;j<2;j++){
   const index=drums.length,root=group(s,x+(j?4:-4),.36,z+7+j*4)
   const barrel=new T.Mesh(new T.CylinderGeometry(.43,.43,1.23,24),new T.MeshStandardMaterial({color:0xf3bf2b}));root.add(barrel)
   for(const h of [-.5,.5]){const rim=new T.Mesh(new T.TorusGeometry(.435,.04,6,24),new T.MeshStandardMaterial({color:0x293335}));rim.rotation.x=1.57;rim.position.y=h;root.add(rim)}
   const mark=print(root,['☢'],.56,.6,.08,'#f3bf2b',150,'#171b1c');mark.rotation.y=Math.PI;mark.position.z=-.44
   drums.push(root)
  }
 }
 function hit(ray,limit,origin,occluded){
  let nearest=-1
  drums.forEach((m,i)=>{
   const d=m.position.distanceTo(origin)
   if(m.visible&&d<limit&&ray.distanceToPoint(m.position)<.64){limit=d;nearest=i}
  })
  if(nearest<0)return
  const m=drums[nearest]
  if(occluded(m.position))return
  const f=state();f.drums=(f.drums||0)|1<<nearest;m.visible=false
  if(f.drums===63){earn(600);notify('河道清理完成 · ¥600')}
  else notify('废料桶　'+bits(f.drums)+' / 6')
  return m.position
 }
 function offer(fn){
  station.offer(fn)
  for(const q of items)if(player.distanceTo(q.p)<q.r&&q.visible())fn(q.p,1,.45,q.r,q.label,()=>{if(q.visible()&&player.distanceTo(q.p)<q.r)q.run()})
 }
 function stop(){station.stop();if(fishing.active)player.y=0;fishing.stop();cat.visible=false;catUntil=0;status.textContent=''}
 function step(dt){
  station.step(dt)
  if(api.danger()&&fishing.active)stop()
  const wasFishing=fishing.active;fishing.step(dt);if(wasFishing&&!fishing.active)player.y=0
  const f=state(),t=time()
  cards.forEach((g,i)=>{if(i===reserved)return;g.rotation.x=0;g.visible=!(f.cards&1<<i)&&player.distanceTo(g.position)<54;g.rotation.y=t*1.4+i;g.position.y=.08*Math.sin(t*2+i)})
  drums.forEach((g,i)=>{g.visible=!(f.drums&1<<i);g.position.y=.34+.07*Math.sin(t*2+i);g.rotation.z=.14*Math.sin(t+i)})
  waves.forEach((g,i)=>g.scale.x=.86+.68*Math.sin(t*2+i))
  for(const [g,visible] of posters)g.visible=visible()
 }
 function draw(hero,yaw,pitch,stride){
  const left=catUntil-time()
  cat.visible=left>0
  if(left>0){
   hero.root.visible=false;cat.position.copy(player);cat.rotation.y=hero.root.rotation.y
   cat.children.forEach((m,i)=>{if(m.position.y===.13)m.rotation.x=Math.sin(time()*14+i*2)*stride*.68})
   const dir=new V(Math.sin(yaw),0,-Math.cos(yaw))
   c.position.copy(player).addScaledVector(dir,-1.78);c.position.y+=.85
   c.lookAt(player.clone().addScaledVector(dir,1.6).setY(player.y+.48-pitch));c.updateMatrixWorld()
  }
  if(fishing.active){hero.root.visible=true;fishing.draw(hero)}
  const text=fishing.active?fishing.label()+'　·　F 离开':left>0?'校园猫　'+Math.ceil(left)+' 秒':station.label()
  if(status.innerHTML!==text)status.innerHTML=text
 }
 return {collect,card:i=>cards[i],reserve(i){if(reserved>=0){const a=reserved*2.4,r=1.4+Math.sqrt(reserved)*1.8;cards[reserved].position.set(80+Math.cos(a)*r,0,-39+Math.sin(a)*r)}reserved=i},station,step,draw,offer,stop,hit,fishing,get cat(){return catUntil>time()},get special(){return catUntil>time()||fishing.active}}
}

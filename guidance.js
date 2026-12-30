import {T,V,$} from './campus.js'
export function guidance(state){
 const {doors,depot,ramps,route,own,fleet,catList,resident,loot,cops,life,dist,pt,radar,g,near,closeTo,talker,roomNear,unlock,notify}=state
 const categories=['全部','设施','载具','活动','人物','拾取']
 const colors=['#fff','#63ead5','#76caff','#ffc14a','#f8a6d7','#b9e46d']
 const shots=[['东侧看台',118,28],['北门花园',-139,-267],['联合图书馆',-120,-101],['大礼堂',63,195],['绿茵场',36,-94]]
 life.photos??=[];life.birdPhotos??=[]
 let filter=0,pins=[],visible=[],picked=''
 function places(){
  const a=[],add=(p,type,icon,label,help,col=colors[type])=>a.push({p,type,icon,label,help,col})
  doors.forEach((d,i)=>add(d.p,1,['宿','餐','课','书','店'][i],d.name,'E 进入 · B '+d.action))
  for(const o of state.flock.sites)add(o.p,3,life.birdPhotos.includes(o.id)?'✓':'鸟',o.name+' · 观鸟','白天按 O 轻步靠近，镜头对准后按 K')
  for(const q of state.lockers)add(q,1,'柜','快递柜','步行靠近按 B · 每日补给')
  const scene=state.get().dispute.current
  if(scene)add(scene,3,'！','寻找钥匙','靠近争执的两人，按 I 劝解','#ff824c')
  add(depot,1,'收','东门回收站','B 卖掉旧瓶和废书')
  for(const m of state.markers||[])add(m.p,3,m.secret?'？':life.done?.[m.id]?'✓':'!',m.name,'步行进入光圈 · Enter 接取',m.secret?'#d7a3ff':'#ffc34f')
  add(route[0],3,'旗','环场计时赛','上车后按 G 开赛')
  ramps.forEach((p,i)=>add(p,3,'跃',i?'西侧跳台':'东侧跳台','驾车加速冲过跳台'))
  shots.forEach(([name,x,z],i)=>add(pt(x,z),3,life.photos.includes(i)?'✓':'拍',name+' · 摄影','步行到附近按 K 拍照',life.photos.includes(i)?'#9eb5b6':colors[3]))
  for(const o of state.staff){if(o.dead)continue;const [title,icon,label]=state.jobs[o.role];add(o.p.root.position,4,icon,o.name+' · '+title,'T '+label)}
  for(let o of fleet)if(o!==state.get().riding)add(o.root.position,2,o===own?'我':o.air?'飞':o.bus?'巴':o.bike?'骑':'车',o.name,o===own?'F 上车 · P 改装':'F 上车',o===own?'#ff595d':o.air?'#c095ff':colors[2])
  for(let o of catList)if(!o.dead)add(o.root.position,4,'猫',o.name+' · '+o.mood,'B 喂猫粮或饭团')
  for(let o of cops)if(o.v.root.visible)add((o.out?o.p:o.v).root.position,4,'警','巡逻队','注意追捕距离','#ff784b')
  for(let o of loot)if(o.ready<=state.get().time)add(o.root.position,5,'拾',o.name,'B 拾取')
  return a
 }
 function picture(){
  let {p,riding,room}=state.get()
  if(room>=0||riding)return
  let i=shots.findIndex(([,x,z])=>dist(p,pt(x,z))<7)
  if(i<0){
   const bird=state.birdView()
   if(!bird)return notify('去地图上的「拍」或「鸟」标记附近拍照')
   if(bird.night)return notify('鸟群已经归巢，白天再来吧')
   if(!bird.ready)return notify(bird.site.flight?'等鸟群落地再拍':'按 O 轻步靠近，镜头对准鸟群')
   const {site}=bird,fresh=!life.birdPhotos.includes(site.id)
   if(fresh){life.birdPhotos.push(site.id);state.reward(35)}
   $('flashShot').animate([{opacity:.84},{opacity:0}],{duration:350})
   state.capture('观鸟-'+site.name);notify('观鸟 '+life.birdPhotos.length+'/3'+(fresh?' · 收入 35 元':' · 照片已保存'));return
  }
  if(!life.photos.includes(i)){life.photos.push(i);state.reward(15)}
  $('flashShot').animate([{opacity:.85},{opacity:0}],{duration:360})
  state.capture(shots[i][0]);notify('已拍摄 · '+shots[i][0]+'　'+life.photos.length+'/5')
 }
 function select(a){
  if(!a)return
  state.mark(a.p.clone());notify('已标记 · '+a.label)
 }
 function list(){
  let p=state.get().p
  visible=places().filter(a=>!filter?a.type!==5:a.type===filter).sort((a,b)=>dist(p,a.p)-dist(p,b.p))
  $('filters').innerHTML=categories.map((t,i)=>'<button data-tab="'+i+'" class="'+(i===filter?'sel':'')+'">'+t+'</button>').join('')
  $('destinations').innerHTML=visible.map((a,i)=>'<button data-idx="'+i+'"><i style="background:'+a.col+'">'+a.icon+'</i>'+a.label+'<span>'+Math.round(dist(p,a.p))+' m</span></button>').join('')
  $('destinations').scrollTop=0
 }
 $('filters').onclick=e=>{if(e.target.dataset.tab!=null){filter=+e.target.dataset.tab;list();paint()}}
 $('destinations').onclick=e=>select(visible[e.target.closest('button')?.dataset.idx])
 function info(a){$('mapnote').textContent=a?a.label+'　/　'+a.help:'选择地点导航　·　右键清除　·　M 返回'}
 function focus(a){if(picked===a)return;picked=a;info(a);paint()}
 $('destinations').onmouseover=e=>focus(visible[e.target.closest('button')?.dataset.idx])
 $('destinations').onmouseleave=()=>focus(null)
 function at(e){
  let x=e.offsetX*760/radar.clientWidth-380,z=e.offsetY*760/radar.clientHeight-380
  return pins.find(a=>Math.hypot(a.x-x,a.z-z)<17)?.a
 }
 radar.onmousemove=e=>{if(state.get().atlas)focus(at(e))}
 radar.onmouseleave=()=>{if(state.get().atlas)focus(null)}
 radar.addEventListener('click',e=>{let a=at(e);if(state.get().atlas&&a){e.stopImmediatePropagation();select(a)}},true)
 function paint(){state.redraw()}
 let wasMap=false
 function draw(){
  const {atlas,p,target,race}=state.get()
  if(atlas&&!wasMap){picked=null;filter=0;list();info(null)}
  wasMap=atlas
  let scale=atlas?1:3.6,r=atlas?14:8.4
  if(target){
   g.save();g.setLineDash([]);g.lineJoin="round";g.lineCap="round";g.strokeStyle='#ffcc55';g.lineWidth=4/scale;g.beginPath();g.moveTo(p.x,p.z);for(const node of state.directions(p,target))g.lineTo(node.x,node.z);g.lineTo(target.x,target.z);g.stroke();g.restore()
  }
  pins=[]
  let entries=atlas?visible:places().filter(a=>dist(a.p,p)<94&&(a.type!==5||dist(a.p,p)<28)).sort((a,b)=>dist(a.p,p)-dist(b.p,p))
  for(let a of entries){
   let x=a.p.x,z=a.p.z
   if(atlas&&a.type===5&&!filter)continue
   let clear=false
   for(let j=0;j<120;j++){
    let radius=j?Math.ceil(j/12)*r*1.48:0,ang=j*2.4
    x=a.p.x+Math.cos(ang)*radius;z=a.p.z+Math.sin(ang)*radius
    if(Math.hypot(x-p.x,z-p.z)<r*1.9||(!atlas&&Math.hypot(x-p.x,z-p.z)>96)||pins.some(b=>Math.hypot(b.x-x,b.z-z)<r*2.08))continue
    clear=true;break
   }
   if(!clear)continue
   pins.push({a,x,z})
   if(x!==a.p.x){g.beginPath();g.moveTo(a.p.x,a.p.z);g.lineTo(x,z);g.strokeStyle=a.col;g.lineWidth=r*.14;g.stroke()}
  }
  for(let {a,x,z} of pins){
   let size=r*(atlas&&a===picked?1.3:1)
   g.beginPath();g.arc(x,z,size,0,Math.PI*2);g.fillStyle=a.col;g.fill();g.strokeStyle=a===picked?'white':'#102633';g.lineWidth=r*.17;g.stroke()
   g.fillStyle='#071e28';g.font='bold '+size*1.36+'px Microsoft YaHei';g.textAlign='center';g.textBaseline='middle';g.fillText(a.icon,x,z+size*.05)
  }
 }
 let lastMode=null,expires=0
 function tips(){
  const {p,atlas,room,riding,race,combo,hp,weapon,heat,firstView,time}=state.get()
  if(atlas){$('hints').textContent='';return}
  let main=[],extra=[]
  const add=(k,v,secondary=false)=>(secondary?extra:main).push('<kbd>'+k+'</kbd> '+v)
  if(state.get().focused){
   add('K','自由随拍');if(!firstView)add('L','切换左右肩');if(state.get().seat)add('N','起身')
  }else if(state.get().seat){
   add('N','起身');add('右键','聚焦随拍',true);add('C','切换视角',true)
  }else if(room>=0){add('B',doors[room].action);add('E','离开');add('WASD','室内走动',true)}
  else if(riding){
   const fast=Math.abs(riding.speed)>3||p.y>2
   add('F',fast?'跳车 · 可能受伤':'下车')
   if(riding.air){add('空格','上升');add('Shift','下降')}
   else if(riding.bike)add('X','翘头')
   else add('空格',combo?'漂移 +'+Math.floor(combo):'手刹漂移')
   add('G',race>=0?'取消计时':'环场计时',true)
   if(!riding.bike&&!riding.bus&&riding.speed>4)add('O','定速巡航',true)
   if(riding.damage>0)add('P','维修',true)
   add('B','按住后视',true);if(!riding.air){add('N','鸣笛',true);if(state.get().weather||state.get().night>.3)add('L','车灯',true)}add('R','停稳脱困',true);add('C',firstView?'第三人称':'第一人称',true)
  }else{
   let person=talker(),v=near(),id=roomNear(),l=closeTo(loot,2.4),cat=closeTo(catList.filter(k=>!k.dead),2.1)
   const {crouching,vault,winded}=state.get()
   if(state.availableSeat())add('N','坐下休息')
   if(vault)add('空格','翻越中')
   else if(state.benchAhead())add('空格','翻越长椅')
   if(state.get().night>.3)add('Shift+L','手电筒',true)
   if(crouching)add('G','站起')
   if(winded)add('Shift','体力恢复中',true)
   const bird=state.birdView()
   if(bird&&!bird.night){
    if(bird.ready)add('K','拍摄鸟群')
    else if(!state.get().quiet)add('O','轻步观鸟')
    else add('O',bird.site.flight?'等待落地 · 退出轻步':'轻步中 · 对准鸟群')
   }else if(state.get().quiet)add('O','恢复步行')
   if(state.get().dispute.near())add('I','劝解争执')
   if(hp<95&&life.bag.includes('饭团'))add('Q','吃饭团回血')
   if(state.outing.here(p)>=0)add('B','领取每日补给')
   else if(dist(p,depot)<6)add('B','卖掉废品')
   else if(l)add('B','拾取'+l.name)
   else if(cat)add('B','喂'+cat.name+' · '+cat.mood)
   if(id>=0)add('E','进入'+doors[id].name)
   if(shots.some(([,x,z])=>dist(p,pt(x,z))<7))add('K','拍照打卡')
   if(person){add('T',person.name+' · '+state.jobs[person.role][0]);add('J','送饭团',true);if(life.friends[person.id]>=4)add('Y',life.date===person.id?'结束同行':'约会',true)}
   if(v)add('F',(v===own?'驾驶':'上车 · ')+v.name)
   if(weapon){add('右键','聚焦',true);if(!firstView)add('L','切换肩侧',true)}
   if(heat||weapon||person)add('左键','攻击',true)
   if(heat||weapon)add('U','方向闪避',true)
   if(unlock())add('0–'+unlock(),'切换装备',true);if(weapon)add('R','换弹',true)
   if(life.bag.some(n=>['香蕉皮','弹簧垫','水气球','烟雾球'].includes(n)))add('Z','蓄力投掷 · Shift+Z 切换',true)
   if(!extra.length){add('WASD','走动',true);add('Shift','跑',true);add('空格','跳',true);add('C','视角',true);if(!crouching)add('G','蹲行',true);add('右键','聚焦',true);if(!firstView)add('滚轮','镜头距离',true)}
  }
  const overflow=main.splice(3)
  const primary=main.join('　')
  if($('tip').innerHTML!==primary)$('tip').innerHTML=primary
  let all=[...overflow,...extra]
  if(all.length>4){const from=Math.floor(time/4)%Math.ceil(all.length/4)*4;all=all.slice(from,from+4)}
  const mode=[room,riding?.name,!!heat,weapon,firstView,!!state.get().seat,state.get().focused,!!state.get().crouching,!!state.get().winded,!!talker(),!!state.get().dispute.near()].join('/')
  if(lastMode!==mode){lastMode=mode;expires=performance.now()+9200}
  const pref=$('hintMode').value
  const show=pref==='always'||(pref==='auto'&&(main.length>0||performance.now()<expires||room>=0||heat||state.get().focused))
  const secondary=show?all.join('　'):''
  if($('hints').innerHTML!==secondary)$('hints').innerHTML=secondary
 }
 return {draw,tips,picture}
}





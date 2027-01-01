import {T,V,$} from './campus.js'
export function guidance(state){
 const {doors,depot,ramps,own,fleet,catList,resident,cops,life,dist,pt,radar,g,near,closeTo,talker,roomNear,unlock,notify}=state
 const categories=['全部','设施',null,'活动']
 const colors=['#fff','#63ead5','#76caff','#ffc14a','#f8a6d7','#b9e46d']
 const shots=[['田径场东侧',118,28],['北门花园',-139,-267],['联合图书馆',-120,-101],['大礼堂',63,195],['绿茵场',36,-94]]
 life.photos??=[];life.birdPhotos??=[]
 let filter=0,pins=[],visible=[],picked=''
 function places(){
  const a=[],add=(p,type,icon,label,help,col=colors[type])=>a.push({p,type,icon,label,help,col})
  for(const {p,label} of state.sites)add(p,3,"游",label,"靠近街机按 E")
  add(state.gate,3,"门","跑道特技挑战","驾车向北穿门")
  doors.forEach((d,i)=>add(d.p,1,['宿','餐','课','书','店'][i],d.name,'走入黄色门框，靠近设施互动'))
  for(const o of state.flock.sites)add(o.p,3,life.birdPhotos.includes(o.id)?'✓':'鸟',o.name+' · 观鸟','白天按 O 轻步靠近，镜头对准后按 K')
  add(depot,1,'收','东门回收站','E 出售废品')
  ramps.forEach((p,i)=>add(p,3,'跃',['东侧跳台','西侧跳台','东南施工斜板','西北施工斜板'][i],'驾车加速冲过跳台'))
  shots.forEach(([name,x,z],i)=>add(pt(x,z),3,life.photos.includes(i)?'✓':'拍',name+' · 摄影','步行到附近按 K 拍照',life.photos.includes(i)?'#9eb5b6':colors[3]))
  for(let o of cops)if(state.get().heat&&o.v.root.visible)add((o.out?o.p:o.v).root.position,4,'警','巡逻队','注意追捕距离','#ff784b')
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
  $('filters').innerHTML=categories.map((t,i)=>!t?'':'<button data-tab="'+i+'" class="'+(i===filter?'sel':'')+'">'+t+'</button>').join('')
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
 function draw(highlights=[]){
  const {atlas,p,target}=state.get()
  if(atlas&&!wasMap){picked=null;filter=0;list();info(null)}
  wasMap=atlas
  let scale=atlas?1:3.6,r=atlas?14:8.4
  if(target){
   g.save();g.setLineDash([]);g.lineJoin="round";g.lineCap="round";g.strokeStyle='#ffcc55';g.lineWidth=4/scale;g.beginPath();g.moveTo(p.x,p.z);for(const node of state.directions(p,target))g.lineTo(node.x,node.z);g.lineTo(target.x,target.z);g.stroke();g.restore()
  }
  pins=[]
  const priority=a=>a===picked?6:a.type===0?5:a.icon==='警'?4:a.icon==='我'?3:0
  const entries=atlas?visible.slice():places().filter(a=>a.icon==='我'||a.icon==='警'||dist(a.p,p)<(a.type===5?28:94))
  for(const [icon,q] of highlights)entries.push({p:q,type:0,icon,label:icon==='空'?'空中警力':'现场线索',help:'前往该位置',col:icon==='!'?'#76d5ff':'#ffbc53'})
  entries.sort((a,b)=>priority(b)-priority(a)||dist(a.p,p)-dist(b.p,p))
  const end=target?.clone()
  if(end&&!atlas)end.sub(p).clampLength(0,95).add(p)
  const groups=[]
  for(const a of entries){
   const group=!atlas&&!priority(a)&&dist(a.p,p)>24&&groups.find(b=>b.a.icon===a.icon&&dist(a.p,b.a.p)<r*2.45)
   if(group)group.count++
   else groups.push({a,count:1})
  }
  for(const {a,count} of groups){
   const edge=!atlas&&dist(a.p,p)>89
   const centre=edge?a.p.clone().sub(p).clampLength(0,89).add(p):a.p
   let x=centre.x,z=centre.z
   if(atlas&&a.type===5&&!filter)continue
   let clear=false
   for(let j=0;j<120;j++){
    let radius=j?Math.ceil(j/12)*r*1.48:0,ang=j*2.4
    x=centre.x+Math.cos(ang)*radius;z=centre.z+Math.sin(ang)*radius
    if((end&&Math.hypot(x-end.x,z-end.z)<r*2.15)||(atlas&&Math.max(Math.abs(x),Math.abs(z))>360)||Math.hypot(x-p.x,z-p.z)<r*1.9||(!atlas&&Math.hypot(x-p.x,z-p.z)>96)||pins.some(b=>Math.hypot(b.x-x,b.z-z)<r*2.08))continue
    clear=true;break
   }
   if(!clear)continue
   pins.push({a,x,z,count,edge})
   if(!edge&&(x!==a.p.x||z!==a.p.z)){g.beginPath();g.moveTo(a.p.x,a.p.z);g.lineTo(x,z);g.strokeStyle=a.col;g.lineWidth=r*.14;g.stroke()}
  }
  for(let {a,x,z,count,edge} of pins){
   let size=r*(atlas&&a===picked?1.3:1)
   g.beginPath();g.arc(x,z,size,0,Math.PI*2);g.fillStyle=a.col;g.fill();g.strokeStyle=a===picked?'white':'#102633';g.lineWidth=r*.17;g.stroke()
   g.fillStyle='#071e28';g.font='bold '+size*1.36+'px Microsoft YaHei';g.textAlign='center';g.textBaseline='middle';g.fillText(a.icon,x,z+size*.05)
   if(count>1){
    const u=x+size*.72,v=z-size*.67
    g.fillStyle='#112d39';g.beginPath();g.arc(u,v,size*.57,0,Math.PI*2);g.fill()
    g.font='bold '+size*.92+'px sans-serif';g.fillStyle='white';g.fillText(count,u,v)
   }
   if(edge){
    g.save();g.translate(x,z);g.rotate(Math.atan2(a.p.z-p.z,a.p.x-p.x))
    g.beginPath();g.moveTo(size*1.58,0);g.lineTo(size,-size*.45);g.lineTo(size,size*.45);g.fillStyle=a.col;g.fill();g.restore()
   }
  }
 }
 let lastMode=null,expires=0
 function tips(){
  const {p,atlas,room,riding,combo,hp,weapon,heat,firstView,time,held}=state.get()
  if(atlas){$('hints').textContent='';return}
  let main=[],extra=[]
  const add=(k,v,secondary=false)=>(secondary?extra:main).push('<kbd>'+k+'</kbd> '+v)
  const targets=state.focusTargets()
  for(const key of ['E','F'])if(targets[key])add(key,targets[key].label)
  if(state.get().focused){
   add('K','自由随拍');if(state.get().seat)add('F','起身')
  }else if(state.get().seat){
   add('F','起身');add('右键','聚焦随拍',true);add('C','切换视角',true)
  }else if(room>=0){add('Tab','背包',true)}
  else if(riding){
   const fast=Math.abs(riding.speed)>3||p.y>2
   add('F',fast?'跳车 · 可能受伤':'下车')
   if(riding.air){add('Shift','下降')}
   else if(riding.bike)add('X','翘头')
   if(!riding.bike&&!riding.bus&&riding.speed>4)add('O','定速巡航',true)
   
   add('左键','腰射',true)
   add('R','停稳脱困',true);add('C',firstView?'第三人称':'第一人称',true)
  }else{
   
   const {vault,winded}=state.get()
   
   if(winded)add('Shift','体力恢复中',true)
   const bird=state.birdView()
   if(bird&&!bird.night){
    if(bird.ready)add('K','拍摄鸟群')
    else if(!state.get().quiet)add('O','轻步观鸟')
    else add('O',bird.site.flight?'等待落地 · 退出轻步':'轻步中 · 对准鸟群')
   }else if(state.get().quiet)add('O','恢复步行')
   if(shots.some(([,x,z])=>dist(p,pt(x,z))<7))add('K','拍照打卡')
   if(weapon){add('右键','聚焦',true)}
   if(!held&&(heat||weapon))add('左键','攻击',true)
   if(unlock())add('1–5','快捷栏 · 再按收起',true);if(weapon)add('R','换弹',true)
   if(!extra.length){add('Shift','按住跑步',true);add('C','视角',true);add('右键','聚焦',true);if(!firstView)add('滚轮','镜头距离',true)}
  }
  if(riding)extra.unshift(...main.splice(1))
  if(main.length>3){const page=Math.floor(time/4)%Math.ceil(main.length/3);main=main.slice(page*3,page*3+3)}
  const primary=main.join('<br>')
  if($('tip').innerHTML!==primary)$('tip').innerHTML=primary
  if(room<0&&extra.length<=1)extra.push('<kbd>M</kbd> 地图')
  const from=Math.floor(time/4)%Math.ceil(extra.length/3)*3
  const all=extra.slice(from,from+3)
  if(riding)all.unshift('<kbd>右键</kbd> '+(riding.beacons?'警笛':'喇叭'))
  if(held)all.unshift('<kbd>左键</kbd> '+(['矿泉水','苏打水','牛奶','咖啡','酸奶','豆浆','珍珠奶茶'].includes(held)?'喝':'吃')+held)
  all.push('<kbd>P</kbd> 手机')
  const mode=[held,room,riding?.name,!!heat,weapon,firstView,!!state.get().seat,state.get().focused,!!state.get().winded,!!talker()].join('/')
  if(lastMode!==mode){lastMode=mode;expires=performance.now()+9200}
  const pref=$('hintMode').value
  const show=pref==='always'||(pref==='auto'&&(held||main.length>0||performance.now()<expires||room>=0||heat||state.get().focused))
  const secondary=show?all.join('　'):pref==='auto'?'<kbd>P</kbd> 手机':''
  if($('hints').innerHTML!==secondary)$('hints').innerHTML=secondary
 }
 return {draw,tips,picture}
}





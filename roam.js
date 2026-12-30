import {T,V,s,clamp} from './campus.js'
export function roam(life,doors,lockers,blocked,notify){
 const lamp=new T.SpotLight(0xfff0cd,0,32,.31,.62,1.5)
 s.add(lamp,lamp.target)
 const signals=new T.Group(),bulbs=[]
 for(const x of [-1,1])for(const z of [-1,1]){
  const b=new T.Mesh(new T.BoxGeometry(.16,.09,.07),new T.MeshBasicMaterial({color:0xffae18,toneMapped:false}))
  b.position.set(x*.765,.805,z*2.09);signals.add(b);bulbs.push(b)
 }
 signals.visible=false
 let blink=0,turned=false,flash=false,auto=false,cruise=0,gap=0,probe=0,ping=0
 const trail=[2,3,1],here=p=>lockers.findIndex(q=>p.distanceToSquared(q)<6.25)
 function stats(){return life.travel??={foot:0,wheel:0,stamps:0,spots:[],parcel:-1}}
 function stop(){
  blink=cruise=gap=probe=ping=0;auto=turned=flash=false;signals.visible=false;lamp.intensity=0
 }
 function keys(k,car,shift){
  if(!car){
   if(k==='Backquote'){auto=!auto;notify(auto?'自动步行 · WASD 停止':'已停止自动步行');return true}
   if(k==='KeyL'&&shift){flash=!flash;notify(flash?'手电筒开启':'手电筒关闭');return true}
   if(['KeyW','KeyS','KeyD','KeyA','KeyN','KeyU','KeyF','KeyE'].includes(k))auto=false
   return false
  }
  if(car.bike||car.bus)return false
  if(k==='KeyO'){
   cruise=cruise||car.speed<4?0:car.speed
   notify(cruise?'定速 '+Math.round(cruise*3.6)+' km/h · 刹车取消':car.speed<4?'超过 15 km/h 后开启定速':'巡航已取消')
   return true
  }
  const mode={Comma:-1,Period:1,Slash:2}[k]
  if(mode){blink=blink===mode?0:mode;turned=false;return true}
  return false
 }
 function input(v,f,d,brake){
  if(!v)return auto?1:f
  if(brake||f||v.speed<2)cruise=0
  if(blink&&blink!==2){if(d===blink)turned=true;else if(turned&&!d&&Math.abs(v.steer)<.1)blink=0}
  return cruise?clamp((cruise-v.speed)*1.2+.055,0,1):f
 }
 function lights(camera,car,time,dt,beep,playing){
  lamp.intensity=flash&&!car?82:0
  if(lamp.intensity){
   lamp.position.copy(camera.position);lamp.target.position.copy(lamp.position).addScaledVector(camera.getWorldDirection(new V()),10)
  }
  if(car&&blink&&signals.parent!==car.body)car.body.add(signals)
  signals.visible=!!(car&&blink&&time%1<.52)
  if(signals.visible)for(const b of bulbs)b.visible=blink===2||Math.sign(b.position.x)===blink
  if(!car||car.bike||car.bus||car.speed>=-.12){gap=0;return}
  if(!playing)return
  probe-=dt;ping-=dt
  if(probe<=0){
   probe=.085;gap=0
   const a=car.yaw,p=car.root.position
   for(let z=2.25;z<6.1;z+=.25){
    if([-.73,0,.73].some(x=>blocked(p.x+x*Math.cos(a)-z*Math.sin(a),p.z+x*Math.sin(a)+z*Math.cos(a),.2,car))){
     gap=z-2;break
    }
   }
  }
  if(gap&&ping<=0){beep(610+(4-gap)*70,.08);ping=.1+.12*gap}
 }
 function advance(p,car,meters){
  const t=stats()
  if(car){t.wheel+=meters;return 0}
  t.foot+=meters
  const next=t.touring&&doors[trail[t.stamps]]
  if(!next||p.distanceToSquared(next.p)>16)return 0
  t.stamps++
  if(t.stamps===3){t.touring=false;notify('地标集章完成 · ¥95');return 95}
  notify(next.name+'　盖章成功 '+t.stamps+'/3 · P 导航下一站')
  return 0
 }
 function pickup(p,time,take){
  if(here(p)<0)return false
  const t=stats(),day=Math.floor((time+320)/960)
  if(t.parcel===day)notify('今日补给已领 · 明天再来')
  else if(take(['饭团','猫粮','弹簧垫'][day%3]))t.parcel=day
  return true
 }
 function panel(button){
  const t=stats(),place=doors[trail[t.stamps]]
  return '<details class="journal"><summary>漫游手册 · 步行 '+(t.foot/1000).toFixed(2)+' km · 乘车 '+(t.wheel/1000).toFixed(2)+' km</summary><p>地标集章 '+t.stamps+'/3 · 徒步到入口盖章，集齐奖励 ¥95。快递柜每日可领一次补给。</p><div class="actions">'+
   (place?button('tour','集章 · '+place.name):'已完成集章')+button('parcel','最近快递柜')+button('parked','上次离车处')+button('pin','收藏当前位置')+
   t.spots.map((q,i)=>button('spot'+i,'★ '+(i+1)+'　'+Math.round(q[0])+', '+Math.round(q[2]))+button('drop'+i,'删除 '+(i+1))).join('')+
   '</div></details>'
 }
 function action(cmd,p,inside){
  const t=stats()
  if(cmd==='tour'&&t.stamps<3){t.touring=true;return doors[trail[t.stamps]].p.clone()}
  if(cmd==='parked')return t.parked?new V().fromArray(t.parked):'还没有离车记录'
  if(cmd==='parcel')return lockers.slice().sort((a,b)=>a.distanceToSquared(p)-b.distanceToSquared(p))[0]?.clone()||'附近没有快递柜'
  if(cmd==='pin'){
   if(inside)return '请在室外收藏地点'
   if(t.spots.length>=5)return '最多收藏五处，先删除旧地点'
   if(t.spots.some(q=>Math.hypot(q[0]-p.x,q[2]-p.z)<3))return '已收藏附近地点'
   t.spots.push([p.x,0,p.z]);return '已收藏当前位置'
  }
  if(/^spot[0-4]$/.test(cmd))return new V().fromArray(t.spots[+cmd[4]])
  if(/^drop[0-4]$/.test(cmd)){t.spots.splice(+cmd[4],1);return '已删除收藏'}
 }
 function label(){
  return [flash?'手电筒':'',auto?'自动步行':'',cruise?'定速 '+Math.round(cruise*3.6):'',blink===2?'◀ 双闪 ▶':blink===1?'右转 ▶':blink?'◀ 左转':'',gap?'后方 '+gap.toFixed(1)+' m':''].filter(Boolean).join('　')
 }
 return {stop,keys,input,lights,advance,action,panel,pickup,here,label,stats}
}

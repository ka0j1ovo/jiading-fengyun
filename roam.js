import {T,V,s,clamp} from './campus.js'
export function roam(life,doors,lockers,blocked,notify){
 let cruise=0,gap=0,probe=0,ping=0
 const here=p=>lockers.findIndex(q=>p.distanceToSquared(q)<6.25)
 function stats(){return life.travel??={foot:0,wheel:0,spots:[],parcel:-1}}
 function stop(){
  cruise=gap=probe=ping=0
 }
 function keys(k,car){
  if(!car)return false
  if(car.bike||car.bus)return false
  if(k==='KeyO'){
   cruise=cruise||car.speed<4?0:car.speed
   notify(cruise?'定速 '+Math.round(cruise*3.6)+' km/h · 刹车取消':car.speed<4?'超过 15 km/h 后开启定速':'巡航已取消')
   return true
  }
  return false
 }
 function input(v,f,d,brake){
  if(!v)return f
  if(brake||f||v.speed<2)cruise=0
  return cruise?clamp((cruise-v.speed)*1.2+.055,0,1):f
 }
 function lights(camera,car,time,dt,beep,playing){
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
  return 0
 }
 function pickup(p,time,take){
  if(here(p)<0)return false
  const t=stats(),day=Math.floor((time+320)/960)
  if(t.parcel===day)notify('今日补给已领 · 明天再来')
  else if(take(['饭团','猫粮','饭团'][day%3]))t.parcel=day
  return true
 }
 function panel(button){
  const t=stats()
  return '<details class="journal"><summary>漫游手册 · 步行 '+(t.foot/1000).toFixed(2)+' km · 乘车 '+(t.wheel/1000).toFixed(2)+' km</summary><p>快递柜每日可领一次补给。</p><div class="actions">'+
   button('parcel','最近快递柜')+button('parked','上次离车处')+button('pin','收藏当前位置')+
   t.spots.map((q,i)=>button('spot'+i,'★ '+(i+1)+'　'+Math.round(q[0])+', '+Math.round(q[2]))+button('drop'+i,'删除 '+(i+1))).join('')+
   '</div></details>'
 }
 function action(cmd,p,inside){
  const t=stats()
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
  return [cruise?'定速 '+Math.round(cruise*3.6):'',gap?'后方 '+gap.toFixed(1)+' m':''].filter(Boolean).join('　')
 }
 return {stop,keys,input,lights,advance,action,panel,pickup,here,label,stats}
}

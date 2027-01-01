import {T,V,s,$,data} from './campus.js'
import {group,block} from './actors.js'
export function playground(life,notify,blocked,finish){
 // Derive the racing line from the two straights of the athletics polygon.
 const rim=data.sports.find(x=>x.t.sport==='athletics').g[0]
 const east=Math.max(...rim.map(p=>p[0])),west=Math.min(...rim.map(p=>p[0]))
 const cx=(east+west)/2,R=east-cx-4.5
 const ends=rim.filter(([x])=>x===east).map(p=>p[1])
 const south=Math.max(...ends),north=Math.min(...ends),L=south-north,A=Math.PI*R,lap=2*(L+A)
 function point(d,shift=0){
  const r=R+shift
  let a,x,z
  if(d<=L){a=0;x=cx+r;z=south-d}
  else if(d<=L+A){a=(d-L)/R;x=cx+r*Math.cos(a);z=north-r*Math.sin(a)}
  else if(d<=2*L+A){a=Math.PI;x=cx-r;z=north+d-L-A}
  else{a=Math.PI+(d-2*L-A)/R;x=cx+r*Math.cos(a);z=south-r*Math.sin(a)}
  return {p:new V(x,0,z),yaw:a}
 }
 const gate=point(0).p,run=group(s),arches=[],hazards=[]
 const hud=document.createElement('div')
 hud.style.cssText='position:absolute;top:19%;width:100%;text-align:center;color:white;font:bold 20px sans-serif;text-shadow:1px 1px 3px black;pointer-events:none'
 $('hud').append(hud)
 const result=document.createElement('div')
 result.style.cssText='position:absolute;top:23%;left:50%;transform:translateX(-50%);background:#0c2136dd;border-radius:14px;color:white;padding:18px 32px;text-align:center;font:600 17px/1.8 system-ui;pointer-events:none'
 $('hud').append(result);result.hidden=true
 function arch(parent,{p,yaw},col){
  const a=group(parent,p.x,0,p.z);a.rotation.y=yaw
  for(const k of [-1,1])block(a,3.2*k,2,0,.2,4,.32,col)
  block(a,0,4,0,6.6,.38,.42,col)
  for(let j=-2;j<=2;j+=2)block(a,j,4,0,.92,.39,.44,0x162739)
  return a
 }
 arch(s,point(0),0xffbe35)
 const count=20
 const course=Array.from({length:count},(_,i)=>{
  const d=lap*(i+1)/count
  const g=i===count-1?point(0):point(d,(i%2?1:-1)*.9)
  if(i<count-1)arches.push(arch(run,g,0x40ffda))
  return g
 })
 for(const [d,side] of [[10,1],[31,-1],[50,0],[80,1],[105,-1],[135,2],[164,-1],[190,1],[218,-1],[240,1],[258,0],[288,-1],[312,1],[340,-2],[367,1],[394,-1]]){
  const {p,yaw}=point(d,Math.sign(side)*2.16)
  const a=group(run,p.x,0,p.z);a.rotation.y=yaw
  if(!side){
   block(a,0,.38,0,5,.24,4,0xffc837).rotation.x=.2
   const ring=new T.Mesh(new T.TorusGeometry(3.2,.15,8,36),new T.MeshBasicMaterial({color:0xffcd44}))
   a.add(ring);ring.position.set(0,2.65,-7)
  }else for(let j=-2;j<=2;j++)block(a,j*.76,.55,0,.76,1.1,.65,j%2?0xff5137:0xffffff)
  hazards.push({a,side,base:p})
 }
 let car,last,index,start,penalty,until=0,armed=true
 run.visible=false
 function cancel(){run.visible=false;car=last=null;hud.textContent='';mouse.visible=false;result.hidden=true;armed=true}
 function crossing(from,to,{p,yaw}){
  const dx=Math.sin(yaw),dz=Math.cos(yaw)
  const before=(from.x-p.x)*dx+(from.z-p.z)*dz,after=(to.x-p.x)*dx+(to.z-p.z)*dz
  if(before<=0||after>0)return false
  const hit=from.clone().lerp(to,before/(before-after))
  return Math.abs((hit.x-p.x)*dz-(hit.z-p.z)*dx)<3.2&&hit.y<4
 }
 const mouse=group(s);mouse.visible=false
 block(mouse,0,.14,0,.27,.24,.48,0x907f7b)
 block(mouse,0,.12,.38,.044,.045,.4,0xff989c)
 for(const k of [-1,1]){
  block(mouse,.12*k,.27,-.13,.11,.13,.08,0xeb9596)
  block(mouse,.11*k,.18,-.24,.04,.05,.04,0x111111)
 }
 let caught=false
 function step(dt,t,v,p,cat){
  if(cat){
   if(!mouse.visible&&!caught){
    for(let i=0;i<16;i++){
     const x=p.x+5*Math.cos(i*2),z=p.z+5*Math.sin(i*2)
     if(!blocked(x,z,.3)){mouse.visible=true;mouse.position.set(x,0,z);break}
    }
   }
   const m=mouse.position,d=m.distanceTo(p)
   if(mouse.visible&&d<1){caught=true;mouse.visible=false;notify('抓住小老鼠了！')}
   if(mouse.visible){
    const a=Math.atan2(m.x-p.x,m.z-p.z)+Math.sin(t*3)*1.3
    const x=m.x+Math.sin(a)*dt*2.1,z=m.z+Math.cos(a)*dt*2.1
    if(d<8&&!blocked(x,z,.24)){m.set(x,0,z);mouse.rotation.y=a+Math.PI}
   }
   return
  }
  mouse.visible=caught=false
  if(t>=until)result.hidden=true
  if(!v||v.air||car&&v!==car){if(last||car)cancel();return}
  const prev=last?.v===v?last.p:null
  last={v,p:p.clone()}
  if(!armed&&p.distanceTo(gate)>24)armed=true
  if(!car&&armed&&prev&&crossing(prev,p,point(0))){
   car=v;index=penalty=0;start=t;run.visible=true;result.hidden=true
   hazards.forEach(h=>h.touch=false)
   notify('单圈挑战 · 穿青门，撞障碍罚 2 秒')
  }
  if(!car){hud.textContent=armed&&p.distanceTo(gate)<17?'向北穿门 · 75 秒内完赛　「跑道单圈挑战」＋ ¥60':'';return}
  for(const h of hazards){
   const a=h.a
   if(Math.abs(h.side)===2)a.position.copy(h.base).addScaledVector(new V(Math.cos(a.rotation.y),0,-Math.sin(a.rotation.y)),Math.sign(h.side)*1.95*(Math.cos((t-start)*1.7)-1))
   const q=p.clone().sub(a.position).applyAxisAngle(new V(0,1,0),-a.rotation.y)
   const touch=Math.abs(q.x)<(h.side?2.67:2.5)&&Math.abs(q.z)<2&&p.y<1
   if(touch&&!h.touch){
    if(!h.side)v.jump=7.5
    else{penalty+=2;v.speed*=.45;notify('撞上路障 +2 秒')}
   }
   h.touch=touch
  }
  const raw=t-start,total=raw+penalty
  if(total>=75){cancel();notify('挑战超时');return}
  if(prev&&crossing(prev,p,course[index]))index++
  if(index===count){
   const f=life.field??={};f.lapBest=Math.min(f.lapBest||Infinity,total)
   cancel();armed=false;until=t+7
   result.innerHTML='<div style="color:#77ffe0">单圈完赛　＋ ¥60</div><div style="font-size:34px">'+total.toFixed(2)+' 秒</div>用时 '+raw.toFixed(2)+'　罚时 +'+penalty+' 秒<br>个人最佳　'+f.lapBest.toFixed(2)+' 秒'
   result.hidden=false;finish(total,f.lapBest);return
  }
  arches.forEach((a,i)=>a.visible=i===index)
  hud.textContent=(index===count-1?'冲过金色终点门':'穿门 '+index+'/'+count)+'　剩余 '+(75-total).toFixed(1)+' s'
 }
 return {step,cancel,gate,course,hazards,get active(){return !!car},get target(){return car?course[index].p:null}}
}

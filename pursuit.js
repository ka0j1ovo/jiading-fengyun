// Each patrol searches around its own last sighting, never the hidden player.
export function sweep(unit,origin,index,dt,clear){
 unit.sweepAge=(unit.sweepAge||0)+dt
 if(!unit.point&&unit.sweepAge<3&&origin.distanceTo(unit.last)>2)return unit.last
 if(!unit.point||origin.distanceTo(unit.point)<1.8||unit.sweepAge>3){
  unit.sweepAge=0
  for(let i=0;i<12;i++){
   unit.round=(unit.round||0)+1
   const a=index*2.094+unit.round*2.4,r=5+unit.round%4*3
   const q=unit.last.clone()
   q.x+=Math.cos(a)*r;q.z+=Math.sin(a)*r
   if(clear(q)){unit.point=q;break}
  }
 }
 return unit.point||unit.last
}
export function patrolMap(g,cops,time){
 g.save()
 for(const u of cops){
  if(!u.v.root.visible||u.down)continue
  const actor=(u.out?u.p:u.v).root,p=actor.position
  const a=-actor.rotation.y-Math.PI/2
  g.beginPath();g.moveTo(p.x,p.z);g.arc(p.x,p.z,u.out?11:17,a-.52,a+.52);g.closePath()
  g.fillStyle=u.searching?'#ffd46d66':'#ff584f77';g.fill()
  if(u.searching&&u.last){
   g.beginPath();g.arc(u.last.x,u.last.z,13+Math.sin(time*3),0,Math.PI*2)
   g.fillStyle='#fdaa361b';g.fill();g.strokeStyle='#ffce77bb';g.lineWidth=.68;g.setLineDash([2,2]);g.stroke();g.setLineDash([])
  }
 }
 g.restore()
}
export function wantedDisplay(panel){
 const row=panel.querySelector('div'),status=panel.querySelector('span'),bar=panel.querySelector('i')
 for(let i=0;i<5;i++){const star=document.createElement('b');star.textContent='★';row.append(star)}
 let prev=0
 return function(n,cops,caught,escape,hide,air=false){
  const duration=4+(n-1)*.65
  panel.hidden=!n||hide
  if(!n){prev=0;return}
  if(hide)return
  const searching=!air&&cops.every(o=>!o.v.root.visible||o.down||o.searching)
  const state=caught>.01?'danger':escape>0?'fade':searching?'search':'chase'
  panel.dataset.state=state
  for(let i=0;i<5;i++){
   const el=row.children[i]
   el.classList.toggle('lit',i<n)
   if(i>=prev&&i<n&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    el.animate?.([{transform:'scale(1.55)'},{transform:'scale(1)'}],{duration:370})
  }
  prev=n
  status.textContent=state==='danger'?'即将被捕 · 拉开距离':state==='fade'?'脱离追捕　'+(duration-escape).toFixed(1)+' 秒':searching?'失去视线 · 搜寻中':air?'空中锁定 · 寻找遮挡':'追捕中'
  bar.style.transform='scaleX('+Math.min(1,state==='danger'?caught/2.9:escape/duration)+')'
 }
}

import {T,V,$} from './campus.js'
export function airCombat(heli,live,contact,fx,announce,shake,blast=()=>{}){
 const units=[{obj:heli.root,max:185,label:'警用直升机'},{obj:live.craft,max:115,label:'新闻直升机'}]
 let noise=0
 function reset(){
  noise=0
  for(const u of units){u.obj.rotation.z=0;u.obj.rotation.x=0;u.hp=u.max;u.delay=u.fall=0}
 }
 reset()
 function step(dt,n){
  noise=Math.max(0,noise-dt)
  for(const [i,u] of units.entries()){
   if(u.fall){
    u.fall+=dt
    const p=u.obj.position
    p.copy(u.start);p.y-=5*u.fall*u.fall;p.x+=u.fall*3
    u.obj.rotation.y+=dt*4;u.obj.rotation.z+=dt*1.9
    if(Math.random()<dt*17)fx.puff(p,3,0x322f32,1.6,.9)
    if(p.y<=1){
     blast(p);fx.burst(p,'collapse');shake(.32);u.obj.visible=false;u.fall=0;u.obj.rotation.set(0,0,0)
    }
   }
   if(u.delay){
    u.delay=Math.max(0,u.delay-dt)
    if(!u.delay){u.hp=u.max;u.obj.visible=false;if(i===0)heli.announced=false}
   }else if(n<5)u.hp=u.max
   else if(u.obj.visible&&u.hp<u.max*.4&&Math.random()<dt*8)fx.puff(u.obj.position,1.6,0x373942,1,.65)
  }
  live.offline=units[1].delay>0
 }
 function aim(ray,range,from){
  let best
  for(const [i,obj] of [units[0].obj,units[1].obj,contact.target()].entries()){
   if(!obj?.visible||units[i]?.delay)continue
   obj.updateWorldMatrix(true,true)
   const hit=ray.intersectObject(obj,true).find(h=>h.object.isMesh&&h.object.visible)
   if(!hit)continue
   const d=from.distanceTo(hit.point)
   if(d<range&&(!best||d<best.d))best={i,d,p:hit.point}
  }
  return best
 }
 function hit({i,p},weapon){
  const n=[0,15,8,20,135][weapon]
  fx.burst(p,weapon===4?'glass':'impact')
  if(i===2){contact.damage(n);return}
  const u=units[i]
  u.hp=Math.max(0,u.hp-n)
  if(u.hp){announce(u.label+'　'+u.hp+' / '+u.max);return}
  u.delay=i?26:32;u.fall=.001;u.start=u.obj.position.clone()
  if(!i)heli.disable()
  else live.offline=true
  noise=i?26:5
  if(weapon!==4)blast(p,.85)
  fx.burst(p,'collapse');shake(.23);announce(u.label+'坠落 · 直播信号中断')
 }
 const image=$('feed').getContext('2d').createImageData(384,216)
 function staticFrame(canvas){
  const g=canvas.getContext('2d')
  for(let i=0;i<image.data.length;i+=4){
   const n=Math.random()*92
   image.data[i]=n;image.data[i+1]=n+6;image.data[i+2]=n+12;image.data[i+3]=255
  }
  g.putImageData(image,0,0);g.save()
  g.fillStyle='#06111dd9';g.fillRect(0,73,384,71);g.textAlign='center'
  g.fillStyle='#fff';g.font='bold 25px sans-serif';g.fillText('信号中断',192,104)
  g.font='14px monospace';g.fillStyle='#86f8fe';g.fillText('JD LIVE  /  NO SIGNAL',192,130);g.restore()
  $('bulletin').hidden=false;$('bulletin').textContent=units[1].delay?'新闻机失联 · 等待接替':'空中警力坠落 · 正在重连'
 }
 return {step,reset,aim,hit,staticFrame,get down(){return units[0].delay>0},get lost(){return noise>0}}
}

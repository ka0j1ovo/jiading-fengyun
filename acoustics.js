import {dispatchAudio,flyby,playClip} from './dispatch-audio.js'
// World sounds use listener-relative stereo; interface clicks stay centred.
export function bearing(p,q,yaw){
 const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)
 return {d,pan:(dx*Math.cos(yaw)+dz*Math.sin(yaw))/Math.max(1,d)}
}
export function acoustics(ctx,bus,traffic=bus){
 const source=ctx.createGain(),wet=ctx.createGain(),reverb=ctx.createConvolver()
 const impulse=ctx.createBuffer(2,Math.round(ctx.sampleRate*1.32),ctx.sampleRate)
 for(let ch=0;ch<2;ch++){
  const samples=impulse.getChannelData(ch)
  for(let i=0;i<samples.length;i++){
   const t=i/ctx.sampleRate
   samples[i]=t<.014?0:(Math.random()-.5)*Math.exp(-5*t)
  }
 }
 reverb.buffer=impulse
 source.connect(bus);source.connect(reverb).connect(wet).connect(bus)
 wet.gain.value=0
 const target=(node,val,s=.065)=>node.setTargetAtTime(val,ctx.currentTime,s)
 function voice(){
  const filter=ctx.createBiquadFilter(),level=ctx.createGain(),pan=ctx.createStereoPanner()
  filter.type='lowpass';level.gain.value=0
  filter.connect(level).connect(pan).connect(traffic)
  return {input:filter,set(v,x,hz){
   target(level.gain,v);target(pan.pan,Math.max(-1,Math.min(1,x)));target(filter.frequency,hz)
  }}
 }
 const bank=dispatchAudio(ctx)
 function motor(i,air){
  const channel=voice()
  let move,previous=0
  return (q,p,yaw,room,heat,blocked)=>{
   const clip=bank.clips[air?'rotor':'siren']
   if(!clip)return
   move??=flyby(ctx,channel.input,clip,i)
   if(!heat||!q){previous=0;move(null);channel.set(0,0,900);return}
   const {d,pan}=bearing(p,q,yaw),wall=room>=0||blocked(p,q)
   const range=air?Math.hypot(d,(q.y||0)-(p.y||0)):d
   move(range,air?(i?.89:1.035):.91+.026*heat+i*.035)
   if(!air&&i===0&&heat>previous&&bank.clips.alert)playClip(ctx,channel.input,bank.clips.alert,.44)
   previous=heat
   const gain=air?(i?.19:.3)/(1+(range/42)**1.8):.32/(1+(d/21)**1.55)
   channel.set(gain*(wall?.26:1),pan,wall?720:air?4600:5700)
  }
 }
 const patrol=Array.from({length:3},(_,i)=>motor(i,false)),aircraft=[motor(0,true),motor(1,true)]
 function ring(hz,duration,volume,x=0,delay=0){
  const o=ctx.createOscillator(),g=ctx.createGain(),pan=ctx.createStereoPanner(),t=ctx.currentTime+delay
  pan.pan.value=x;o.frequency.value=hz;g.gain.setValueAtTime(volume,t)
  g.gain.exponentialRampToValueAtTime(.00001,t+duration)
  o.connect(g).connect(pan).connect(source);o.start(t);o.stop(t+duration)
 }
 let prevX=0,prevZ=0,travel=0,lastRoom=-1,next=0
 function step(room,point,hit){
  if(room!==lastRoom){travel=0;prevX=point.x;prevZ=point.z;lastRoom=room;return}
  const length=Math.hypot(point.x-prevX,point.z-prevZ)
  prevX=point.x;prevZ=point.z
  if(room<0||length>1)return
  travel+=length
  if(travel>.98){travel-=.98;hit(room===0?440:1140,.13,.27);ring(room===0?102:166,.073,.047)}
 }
 return {source,step,ready:bank.ready,
 crash(speed,broken){
  for(let f of [114,191,375,815])ring(f,.18+Math.random()*.2,Math.min(.074,speed*.004),Math.random()*.8-.4)
  if(broken)for(let j=0;j<22;j++)ring(1800+Math.random()*4300,.075+Math.random()*.18,.029,Math.random()*1.6-.8,Math.random()*.32)
 },
 update(t,room,p,yaw,cops,heat,blocked,people,hit,police,news){
  target(wet.gain,room<0?.018:[.12,.34,.24,.19,.22][room],.17)
  for(let i=0;i<patrol.length;i++){
   const car=cops[i]?.v.root
   patrol[i](car?.visible&&!cops[i].v.wreck?car.position:null,p,yaw,room,heat,blocked)
  }
  aircraft[0](police,p,yaw,room,heat,blocked)
  aircraft[1](news,p,yaw,room,heat,blocked)
  if(t>next&&room<0){
   next=t+.21
   let closest=null,range=9
   for(const o of people){
    if(!o.p.root.visible||o.down||o.pause||!o.a)continue
    const b=bearing(p,o.p.root.position,yaw)
    if(b.d<range){closest=b;range=b.d}
   }
   if(closest&&range>.7){
    hit(820,.097,.12/(1+range*.37),closest.pan)
    next+=.16
   }
  }
 }}
}

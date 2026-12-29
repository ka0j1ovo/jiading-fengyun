// Short procedural animal calls and positional ambience, routed through the master mix.
export function grounds(ctx,bus){
 const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 const samples=buffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 function layer(hz,Q){
  const src=ctx.createBufferSource(),band=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
  src.buffer=buffer;src.loop=true;band.type='bandpass';band.frequency.value=hz;band.Q.value=Q
  gain.gain.value=0;src.connect(band).connect(gain).connect(pan).connect(bus);src.start()
  return (v,x)=>{gain.gain.setTargetAtTime(v,ctx.currentTime,.19);pan.pan.setTargetAtTime(x,ctx.currentTime,.14)}
 }
 const hum=layer(165,1.2),insects=layer(5160,17),leaves=layer(1670,.83),roomTone=layer(330,1.8)
 let next=0
 function call(x,v,cat=false){
  const a=ctx.createOscillator(),level=ctx.createGain(),pan=ctx.createStereoPanner(),t=ctx.currentTime,d=cat?.49:.14
  a.type=cat?'triangle':'sine';pan.pan.value=x
  a.frequency.setValueAtTime(cat?490:2490+Math.random()*680,t)
  a.frequency.exponentialRampToValueAtTime(cat?785:3770,t+d*.33)
  a.frequency.exponentialRampToValueAtTime(cat?425:1940,t+d)
  level.gain.setValueAtTime(.00001,t);level.gain.exponentialRampToValueAtTime(v,t+d*.17);level.gain.exponentialRampToValueAtTime(.00001,t+d)
  a.connect(level).connect(pan).connect(bus);a.start(t);a.stop(t+d)
 }
 return {call,field(t,p,yaw,cars,night,wet,room){
  const inside=room>=0
  let d=120,x=0
  for(let car of cars){
   const q=car.root.position,dx=q.x-p.x,dz=q.z-p.z,range=Math.hypot(dx,dz)
   if(range<d){d=range;x=(dx*Math.cos(yaw)+dz*Math.sin(yaw))/Math.max(1,d)}
  }
  hum((inside?.016:.19)/(1+d*.15),x)
  leaves(inside?.002:.015+.009*Math.sin(t*.8),.46*Math.sin(t*.22))
  insects(inside||wet?0:night*(.018+.009*Math.sin(t*9)),.4)
  roomTone(inside?.024:0,0)
  if(!inside&&t>=next&&!wet&&night<.42){call(Math.random()*1.8-.9,.011);next=t+3+Math.random()*7}
 }}
}

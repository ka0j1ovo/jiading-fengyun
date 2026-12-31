import raw from './reports/world.json'
const banks=new WeakMap()
export function fieldAudio(ctx){
 if(banks.has(ctx))return banks.get(ctx)
 const clips={},bank={clips}
 bank.ready=Promise.all(Object.entries(raw).map(async([id,data])=>{
  const bytes=Uint8Array.from(atob(data),v=>v.charCodeAt())
  clips[id]=await ctx.decodeAudioData(bytes.buffer)
 }))
 banks.set(ctx,bank);return bank
}
export function roadAudio(ctx,mix){
 const bank=fieldAudio(ctx),loops={}
 let rpm=0,previous=0
 bank.ready.then(()=>{
  for(const id of Object.keys(bank.clips).filter(k=>/^(wind|gravel|engine)/.test(k))){
   const src=ctx.createBufferSource(),volume=ctx.createGain()
   src.buffer=bank.clips[id];src.loop=true
   const data=src.buffer.getChannelData(0)
   let energy=0
   for(const v of data)energy+=v*v
   volume.gain.value=0
   src.connect(volume).connect(id==='wind'?mix.world:mix.traffic)
   src.start()
   loops[id]={src,volume,scale:Math.min(3,.12/Math.max(.001,Math.sqrt(energy/data.length)))}
  }
 }).catch(console.warn)
 function layer(id,level,rate){
  const m=loops[id];if(!m)return
  m.volume.gain.setTargetAtTime(level*m.scale,ctx.currentTime,.07)
  m.src.playbackRate.setTargetAtTime(rate,ctx.currentTime,.06)
 }
 return (car,gas,offroad,wind)=>{
  const speed=Math.abs(car?.speed||0),on=car&&!car.bike&&!car.air&&!car.wreck
  const dt=Math.min(.12,ctx.currentTime-previous);previous=ctx.currentTime
  const target=on?Math.min(5,speed*.103+speed%7*.233+(gas?.72:0)):0
  rpm+=(target-rpm)*(1-Math.exp(-dt*8))
  for(let i=0;i<6;i++){
   const weight=Math.max(0,1-Math.abs(rpm-i))
   layer('engine'+i,on?Math.sqrt(weight)*(gas?.63:.38):0,.91+.12*Math.max(-1,Math.min(1,rpm-i)))
  }
  layer('wind',.029+.097*wind+.002*speed,.87+.15*wind)
  layer('gravel',offroad&&!car?.air?Math.min(.36,speed*.026):0,.74+Math.min(.62,speed*.03))
  return !!loops.engine0
 }
}

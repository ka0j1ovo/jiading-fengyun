import raw from './reports/dispatch.json'
const banks=new WeakMap()
export function dispatchAudio(ctx){
 if(banks.has(ctx))return banks.get(ctx)
 const clips={},bank={clips}
 bank.ready=Promise.all(Object.entries(raw).map(async([id,data])=>{
  clips[id]=await ctx.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt()).buffer)
 }))
 banks.set(ctx,bank)
 return bank
}
export function playClip(ctx,bus,buffer,level,rate=1,delay=0){
 const source=ctx.createBufferSource(),gain=ctx.createGain()
 source.buffer=buffer;source.playbackRate.value=rate;gain.gain.value=level
 source.connect(gain).connect(bus);source.start(ctx.currentTime+delay)
}
export function flyby(ctx,input,buffer,slot){
 let loop,last,stamp
 return (d,rate)=>{
  const now=ctx.currentTime
  if(d==null){
   if(loop)loop.stop(now+.35)
   loop=null;last=undefined;return
  }
  if(!loop){
   loop=ctx.createBufferSource();loop.buffer=buffer;loop.loop=true
   loop.connect(input);loop.start(now,slot*.86%buffer.duration)
  }
  const speed=last==null||now-stamp<.005?0:(last-d)/(now-stamp)
  loop.playbackRate.setTargetAtTime(rate*(1+Math.max(-.078,Math.min(.078,speed/343))),now,.09)
  last=d;stamp=now
 }
}

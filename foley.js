import clips from './kenney/foley/clips.json'
const decoded=new Map()
let context,bus,index=0
export function loadFoley(ctx,out){
 if(context)return
 context=ctx;bus=out
 return Promise.all(Object.entries(clips).map(async([id,clip])=>{
  const buffer=await ctx.decodeAudioData(Uint8Array.from(atob(clip),c=>c.charCodeAt(0)).buffer)
  decoded.set(id,buffer)
 })).catch(()=>{})
}
export function sample(name,volume,pan=0){
 const buffer=decoded.get(name)
 if(!buffer)return false
 const source=context.createBufferSource(),gain=context.createGain(),stereo=context.createStereoPanner()
 source.buffer=buffer;source.playbackRate.value=.94+Math.random()*.12
 gain.gain.value=volume;stereo.pan.value=Math.max(-1,Math.min(1,pan))
 source.connect(gain).connect(stereo).connect(bus);source.start()
 return true
}
export function stepSound(surface,level){
 index^=1
 return sample('footstep_'+surface+'_00'+index,level,index?.1:-.1)
}

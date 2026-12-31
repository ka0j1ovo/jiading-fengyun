import {fieldAudio} from './field-audio.js'
import clips from './kenney/foley/clips.json'
const decoded=new Map()
let context,bus,index=0
export function loadFoley(ctx,out){
 if(context)return
 context=ctx;bus=out
 const bank=fieldAudio(ctx)
 return Promise.all([bank.ready.then(()=>{for(const [id,b] of Object.entries(bank.clips))decoded.set(id,b)}),...Object.entries(clips).map(async([id,clip])=>{
  const buffer=await ctx.decodeAudioData(Uint8Array.from(atob(clip),c=>c.charCodeAt(0)).buffer)
  decoded.set(id,buffer)
 })]).catch(console.warn)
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
export function reloadClip(weapon,closing){
 const buffer=decoded.get('mechanism')
 if(!buffer)return false
 const src=context.createBufferSource(),volume=context.createGain()
 src.buffer=buffer;src.playbackRate.value=[1,1.27,1.12,.97,.78][weapon]
 volume.gain.value=closing?.42:.28
 src.connect(volume).connect(bus)
 const t=context.currentTime,d=(closing?buffer.duration-.19:.15)/src.playbackRate.value
 volume.gain.setValueAtTime(0,t)
 volume.gain.linearRampToValueAtTime(closing?.42:.28,t+.003)
 volume.gain.setValueAtTime(closing?.42:.28,t+d-.024)
 volume.gain.linearRampToValueAtTime(0,t+d)
 src.start(t,closing?.19:.033,closing?buffer.duration-.19:.15)
 return true
}
export function stepSound(surface,level){
 index=(index+1)%4
 if(surface==='concrete'&&sample('pavement'+index,level*1.25,index%2?.1:-.1))return true
 return sample('footstep_'+surface+'_00'+(index%2),level,index%2?.1:-.1)
}

const variants={}
export function materialHit(kind,power){
 const i=variants[kind]=1-(variants[kind]||0)
 return sample(kind+i,power)
}
export function collisionAudio(speed){
 const v=Math.abs(speed)
 const done=materialHit(v>18?'crumple_hard':v>9?'crumple_mid':'crumple_soft',Math.min(.76,.21+v*.022))
 if(v>18)materialHit('window_burst',.41)
 else if(v>14)materialHit('window_crack',.28)
 return done
}

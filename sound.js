import {roadAudio} from './field-audio.js'
import {mixer} from './mix.js'
import {acoustics} from './acoustics.js'
import {grounds} from './soundscape.js'
export function ambience(ctx){
 const mix=mixer(ctx),space=acoustics(ctx,mix.fx,mix.traffic)
 const recorded=roadAudio(ctx,mix)
 const buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 function channel(freq,q,bus=mix.traffic){
  let src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
  src.buffer=buf;src.loop=true;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q
  src.connect(filter).connect(gain).connect(bus);gain.gain.value=0;src.start()
  return (v,hz=freq)=>{gain.gain.setTargetAtTime(v,ctx.currentTime,.055);filter.frequency.setTargetAtTime(hz,ctx.currentTime,.075)}
 }
 let air=channel(460,.6,mix.world),road=channel(230,1),slip=channel(1540,6),engine=channel(105,4)
 function hit(freq,duration,level,x=0){
  let src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
  filter.frequency.value=freq;gain.gain.value=level;src.buffer=buf
  const pan=ctx.createStereoPanner();pan.pan.value=Math.max(-1,Math.min(1,x));src.connect(filter).connect(gain).connect(pan).connect(space.source)
  gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);src.start();src.stop(ctx.currentTime+duration)
 }
 return {...grounds(ctx,mix.world),...mix,space,hit,update(v,rain,f,offroad=false,wind=0){
  const speed=Math.abs(v?.speed||0),rpm=80+speed%7*18+speed*3
  air(rain?.09:.019,rain?2300:420+speed*16)
  road(speed*.007,v?.grip<.7?490:210)
  slip(Math.max(0,Math.abs(v?.slide||0)-1.2)*.031,1200+speed*32)
  engine(!recorded(v,f,offroad,wind)&&v&&!v.bike&&!v.air?f?.42:.19:0,rpm)
 }}
}

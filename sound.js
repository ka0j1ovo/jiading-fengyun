import {grounds} from './soundscape.js'
export function ambience(ctx){
 const mix=ctx.createGain();mix.gain.value=0;mix.connect(ctx.destination)
 const buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 function channel(freq,q){
  let src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
  src.buffer=buf;src.loop=true;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q
  src.connect(filter).connect(gain).connect(mix);gain.gain.value=0;src.start()
  return (v,hz=freq)=>{gain.gain.setTargetAtTime(v,ctx.currentTime,.055);filter.frequency.setTargetAtTime(hz,ctx.currentTime,.075)}
 }
 let air=channel(460,.6),road=channel(230,1),slip=channel(1540,6),engine=channel(105,4)
 function hit(freq,duration,level){
  let src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
  filter.frequency.value=freq;gain.gain.value=level;src.buffer=buf
  src.connect(filter).connect(gain).connect(mix)
  gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);src.start();src.stop(ctx.currentTime+duration)
 }
 return {...grounds(ctx,mix),hit,update(volume,v,rain,f){
  mix.gain.setTargetAtTime(volume,ctx.currentTime,.03)
  const speed=Math.abs(v?.speed||0),rpm=80+speed%7*18+speed*3
  air(rain?.09:.019,rain?2300:420+speed*16)
  road(speed*.007,v?.grip<.7?490:210)
  slip(Math.max(0,Math.abs(v?.slide||0)-1.2)*.031,1200+speed*32)
  engine(v&&!v.bike&&!v.air?f?.42:.19:0,rpm)
 }}
}

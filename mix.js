export function mixer(ctx){
 const bus=()=>ctx.createGain(),master=bus(),fx=bus(),world=bus(),traffic=bus()
 const comp=ctx.createDynamicsCompressor()
 comp.threshold.value=-16;comp.ratio.value=4;comp.attack.value=.006;comp.release.value=.18
 master.gain.value=0;master.connect(comp).connect(ctx.destination)
 const wall=ctx.createBiquadFilter()
 wall.type='lowpass';wall.frequency.value=18000
 world.connect(wall);traffic.connect(wall);wall.connect(master);fx.connect(master)
 const adjust=(p,v,sec=.07)=>p.setTargetAtTime(v,ctx.currentTime,sec)
 return {fx,world,traffic,levels(vol,indoor,car,ambient,vehicles,actions){
   adjust(master.gain,vol,.025);adjust(world.gain,ambient);adjust(traffic.gain,vehicles);adjust(fx.gain,actions)
   adjust(wall.frequency,indoor?760:car?5300:18000,.16)
 }}
}

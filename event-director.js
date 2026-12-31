// A single outdoor scene owns the cast and map markers at a time.
export function eventDirector(life,scenes){
 let calm=0,next=0
 function step(dt,w){
  calm=w.heat||w.film||w.race>=0?12:Math.max(0,calm-dt)
  const active=scenes.find(e=>e.live()&&!e.background?.())
  if(active){active.step(dt,w);return}
  for(const scene of scenes)if(scene.background?.())scene.step(dt,w)
  if(calm||w.time<next)return
  next=w.time+.75
  for(const scene of scenes)if(scene.ready(w)){scene.prepare();break}
 }
 function reset(){calm=next=0;scenes.forEach(e=>e.reset())}
 return {step,reset,interrupt(){calm=12;for(const e of scenes)e.interrupt()}}
}
export function timeline(q,lines,say){
 while(q.line<lines.length&&q.t>=lines[q.line][0]){
  const [,who,text,fx]=lines[q.line++];say(who,text,fx)
 }
}


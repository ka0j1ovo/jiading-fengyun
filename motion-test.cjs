const {drive,clock,streets}=require('./motion.js')
const {network}=require('./routing.js')
const assert=require('node:assert/strict')
const roads=require('./jd.json').roads
const paved=streets(roads),route=network(roads)
assert(paved(130,34))
const path=route({x:130,z:34},{x:33,z:-150})
assert(path.length>50)
for(let i=1;i<path.length;i++)assert(Math.hypot(path[i].x-path[i-1].x,path[i].z-path[i-1].z)<2.51)
function run(hz,rain=false,onRoad=true){
 const car={root:{position:{x:130,z:26}},speed:0,yaw:0,wheels:[-1,1].flatMap(x=>[-1,1].map(z=>({position:{x,z},rotation:{}})))}
 const tick=clock()
 for(let i=0;i<2*hz;i++)tick.advance(1/hz,dt=>drive(car,dt,1,0,false,rain,()=>onRoad))
 return car
}
let car=run(60)
assert(Math.abs(car.speed-run(144).speed)<.13)
assert(Math.abs(car.speed-run(30).speed)<.13)
assert(car.speed>run(60,true).speed&&run(60,true).speed>run(60,true,false).speed)
for(let i=0;i<28;i++)drive(car,1/90,1,1,true,false,paved)
assert(car.slide< -1&&car.bank>0)
console.log('motion, drift, grip, navigation OK')

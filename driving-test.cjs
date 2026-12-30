const fs=require('fs'),assert=require('assert/strict'),pw=require('playwright-core')
const {desiredPace,moveTraffic,circuit}=require('./traffic.js')
const T=require('three')
assert(desiredPace(10,6,0,true)<desiredPace(10,6,0,false))
assert(desiredPace(10,6,3,true)>desiredPace(10,6,0,true))
const path=circuit([[129,-158],[33,-158],[31,60],[129,59]].map(([x,z])=>new T.Vector3(x,0,z)))
const car={travel:0,root:new T.Group(),body:new T.Group(),wheels:[],brakes:{}}
const obstacle=path.getPoint(.055),far=new T.Vector3(200,0,300)
const step=(player)=>moveTraffic(path,[car],[],[],player,false,.04)
for(let i=0;i<300;i++)step(obstacle)
assert(car.pace<.01&&car.root.position.distanceTo(obstacle)>2.8)
assert.equal(car.brakes.emissiveIntensity,3)
for(let i=0;i<60;i++)step(far)
assert(car.pace>5)
console.log('following, rain, braking and restart OK')
const extra=`
window.checkCar=()=>{
 reset();begun=active=true;enter()
 const start=pos().clone()
 resident.p.root.position.set(start.x,0,start.z-7)
 honk();if(!resident.dodge)throw Error('no yield')
 first=true;weather=1;camera(.016);beams()
 if(!headlights.intensity||!document.body.classList.contains('cockpit'))throw Error('headlights')
 const axis=c.getWorldDirection(new V())
 keys.KeyB=true;camera(.016)
 if(c.getWorldDirection(new V()).dot(axis)>-.87||document.body.classList.contains('cockpit'))throw Error('rear')
 keys.KeyB=false;camera(.016)
 if(c.getWorldDirection(new V()).dot(axis)<.99||dist(start,pos())>.001)throw Error('restore')
 return true
}`
;(async()=>{
const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1200,height:720}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 await p.context().setOffline(true)
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 await p.setContent(fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script')))
 assert(await p.evaluate(()=>window.checkCar()))
 await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 await p.click('#start');await p.keyboard.press('e');await p.waitForSelector('#speed strong')
 await p.waitForTimeout(900);await p.keyboard.press('c');await p.waitForSelector('body.cockpit')
 await p.keyboard.press('p');await p.click('[data-do=weather]');await p.keyboard.press('p')
 await p.waitForTimeout(1200);await p.screenshot({path:'预览/雨天驾驶.jpg'})
 await p.keyboard.down('b');await p.waitForSelector('body:not(.cockpit)');await p.keyboard.up('b');await p.waitForSelector('body.cockpit')
 assert.deepEqual(errors,[]);console.log('mirror, B rear, lights, horn, rain OK')
}finally{await b.close()}
})()

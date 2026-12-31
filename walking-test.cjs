const fs=require('fs'),assert=require('node:assert/strict'),pw=require('playwright-core')
const extra=`
window.tryBench=()=>{
 reset();active=begun=true;$('hud').hidden=false;$('home').hidden=true
 for(const b of [...benches].sort((a,b)=>dist(player,a)-dist(player,b))){
  player.set(b.x+b.tz*1.15,0,b.z-b.tx*1.15)
  if(!availableSeat())continue
  camYaw=Math.atan2(-b.tz,-b.tx)+.49
  life.energy=23
  rest()
  for(let i=0;i<75;i++){control(1/90);simulation(1/90)}
  if(!seat||seat.blend<.99||hero.hips.position.y>.6||life.energy<44)throw Error('sit')
  camera(.2);hud();return true
 }
 throw Error('no bench')
}
window.leaveBench=()=>{
 rest()
 for(let i=0;i<70;i++)control(1/90)
 if(seat||blocked(player.x,player.z,.29))throw Error('standing blocked')
 return true
}
`
;(async()=>{
const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1080,height:660}}),errors=[]
 p.setDefaultTimeout(16000);p.on('pageerror',e=>errors.push(e.message));await p.context().setOffline(true)
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 await p.setContent(fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script')))
 assert(await p.evaluate(()=>window.tryBench()))
 await p.waitForTimeout(380);await p.screenshot({path:'预览/长椅.jpg'})
 assert(await p.evaluate(()=>window.leaveBench()))
 await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 await p.click('#start');await p.mouse.move(542,365);await p.mouse.wheel(0,-110)
 await p.mouse.down({button:'right'});assert.match(await p.innerText('#tip'),/自由随拍/)
 await p.waitForTimeout(600);await p.screenshot({path:'预览/聚焦.jpg'})
 const shot=p.waitForEvent('download');await p.keyboard.press('k')
 assert.match((await shot).suggestedFilename(),/随拍/)
 await p.mouse.up({button:'right'});await p.waitForFunction(()=>!document.querySelector('#tip').innerText.includes('随拍'))
 assert.deepEqual(errors,[]);console.log('seat, energy, stand, focus, photo, release OK')
}finally{await b.close()}
})()

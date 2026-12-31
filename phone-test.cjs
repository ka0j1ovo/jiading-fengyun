const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=()=>{
 active=begun=true;reset()
 $('home').hidden=true;$('hud').hidden=false
 const key=code=>onkeydown({code,preventDefault(){}})
 window.testBench=()=>{
  let count=0
  for(const b of benches){
   player.set(b.x+b.tz*1.7+b.tx*1.2,0,b.z-b.tx*1.7+b.tz*1.2)
   if(blocked(player.x,player.z,.29)||!availableSeat())continue
   camYaw=Math.atan2(-b.tz,-b.tx)+.35;pitch=.43
   camera(.3);c.updateMatrixWorld();hud()
   if(!$('tip').innerText.includes('坐下'))continue
   key('KeyF');if(!seat)throw Error('cannot sit')
   for(let i=0;i<74;i++)control(1/90)
   hud();if(!$('tip').innerText.includes('起身'))throw Error('no get up')
   key('KeyF');for(let i=0;i<72;i++)control(1/90)
   if(seat||blocked(player.x,player.z,.29))throw Error('failed exit')
   if(++count===3)break
  }
  for(let t=0;t<2;t++)frame(performance.now())
  hud();hudBox.arrange()
  return count
 }
 hud();frame(performance.now());key('KeyP')
 return phone
}
`
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1152,height:720}}),errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e)})
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8').replaceAll('requestAnimationFrame(frame)','void 0')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const url=require('url').pathToFileURL(require('path').resolve('index.html')).href
 await p.route(url,route=>route.fulfill({contentType:'text/html',body:fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script'))}))
 await p.goto(url)
 console.log(await p.evaluate(()=>recheck()))
 p.setDefaultTimeout(6000)
 for(const [width,height] of [[1366,768],[800,600],[640,360]]){
  await p.setViewportSize({width,height})
  console.log(width,await p.locator('#phone main').evaluate(el=>[el.clientHeight,el.scrollHeight]))
  await p.screenshot({path:'预览/手机首页'+width+'.jpg'})
  for(const tab of ['route','tasks','news','profile','garage','day']){
   await p.click('[data-do=app-'+tab+']')
   const bounds=await p.locator('#phone').evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight,el.querySelector('footer').getBoundingClientRect().bottom])
   assert(bounds[0]<2&&bounds[1]<2&&bounds[2]<=height,tab+' '+bounds)
   await p.keyboard.press('Escape')
  }
 }
 await p.setViewportSize({width:1152,height:720});await p.click('[data-do=save]');await p.keyboard.press('p')
 console.log('chairs',await p.evaluate(()=>window.testBench()))
 await p.screenshot({path:'预览/近距离座椅.jpg'})
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

const pw=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
const extra=`
window.checkGear=async()=>{
 const check=(a,b)=>{if(!a)throw Error(b)}
 await guns.ready
 for(let t=0;t<80&&guns.buffers.filter(Boolean).length<5;t++)await new Promise(done=>setTimeout(done,50))
 check(guns.buffers.filter(Boolean).length===5,'decode sounds')
 check(guns.models.filter(Boolean).length===4,'models')
 reset();active=begun=true
 for(const v of [fleet[5],fleet.find(o=>o.odd&&!o.air)]){
  enter(v);check(riding===v&&!heat&&!v.taken,'public vehicle');reset()
 }
 crime(1);wanted(.01);const u=cops[0];player.copy(u.v.root.position)
 board();check(riding?.patrol&&heat===3&&!u.v.root.visible,'patrol theft')
 wanted(.1);check(!u.v.root.visible,'reinforcement delay')
 reset();crime(5);wanted(.01);check(heli.root.visible,'heli spawn')
 heat=4;wanted(.01);check(!heli.root.visible,'heli leaves')
 reset();life.visited=[0,1,2,3,4];life.evil=12;life.escapes=1;life.drift=210;life.bindings=[1,2,3,4,0]
 for(let i=1;i<=4;i++){
  onkeydown({code:'Digit'+i})
  check(weapon===i,'select '+i)
  attackCD=0;ammo[i]=1;strike()
  check(ammo[i]===0&&reload>0,'empty '+i)
  attackCD=0;strike();check(ammo[i]===0,'cooldown')
  gunStep(4);check(ammo[i]===capacity[i]&&!reload,'refill')
 }
 onkeydown({code:'Digit0'});check(weapon===0,'unarmed')
 reset();return 'models, audio, patrol theft, public vehicles, airwatch, task unlocks, reload OK'
}
window.previewGear=()=>{life.hp=21;hurtAt=time;first=true;weapon=3;frame(performance.now());hud()}
window.sceneTest=(mode)=>{
 if(mode==='chase'){crime(4);frame(performance.now())}else heat=4
 if(mode==='search')for(const u of cops)u.searching=true
 if(mode==='danger')caught=.83
 if(mode==='clear')heat=0
 hud()
 return [active,phone,atlas]
}
window.testSearch=()=>{
 let u={last:new V(0,0,0)},p=new V(0,0,0)
 const a=sweep(u,p,0,.02,()=>true)
 const b=sweep(u,a,0,.02,()=>true)
 return a!==b&&a.length()<=14&&b.length()<=14
}
`
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1120,height:710}})
 p.setDefaultTimeout(45000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e);console.log(e.message)})
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8').replaceAll('requestAnimationFrame(frame)','void 0')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const url=require('url').pathToFileURL(require('path').resolve('index.html')).href
 await p.route(url,route=>route.fulfill({contentType:'text/html',body:fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script'))}))
 await p.goto(url)
 await p.click('#start')
 console.log('fullscreen',await p.evaluate(()=>!!document.fullscreenElement))
 console.log(await p.evaluate(()=>checkGear()))
 assert(await p.evaluate(()=>testSearch()))
 await p.evaluate(()=>sceneTest('chase'))
 await p.waitForTimeout(600)
 assert.equal(await p.locator('#wanted .lit').count(),4)
 const box=await p.locator('#wanted').boundingBox()
 assert(Math.abs(box.x+box.width/2-560)<2)
 await p.screenshot({path:'预览/追捕.jpg'})
 await p.evaluate(()=>previewGear())
 assert.equal(await p.locator('#cash').getAttribute('data-risk'),'low')
 assert.equal(await p.innerText('#hpNum'),'21')
 await p.waitForTimeout(1000)
 await p.screenshot({path:'预览/装备.jpg'})
 for(const mode of ['danger','clear']){
  assert(await p.evaluate(m=>{sceneTest(m);let w=document.querySelector('#wanted');return m==='clear'?w.hidden:w.dataset.state===m},mode))
 }
 for(const [key,back] of [['p','Escape'],['m','Tab']]){
  await p.keyboard.press(key)
  await p.waitForTimeout(250)
  assert(await p.evaluate(k=>sceneTest('clear')[k==='p'?1:2],key))
  await p.keyboard.press(back)
  await p.waitForTimeout(200)
  console.log(back,await p.evaluate(()=>[!!document.fullscreenElement,!!navigator.keyboard]))
  assert.deepEqual(await p.evaluate(()=>sceneTest('clear')),[true,false,false])
 }
 await p.keyboard.press('Tab')
 assert(await p.isVisible('#pack.opened'))
 await p.keyboard.press('Tab')
 await p.keyboard.press('Escape')
 assert(await p.isVisible('#home'))
 assert.equal(errors.length,0)
 console.log('pursuit and back controls OK')
 }finally{await b.close()}
})()

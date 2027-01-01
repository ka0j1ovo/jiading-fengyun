const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=async()=>{
 active=begun=true;reset();$('home').hidden=true;time=120
 scenes.step(.02)
 const [student,cleaner]=scenes.pair
 for(const o of folks)o.p.root.visible=false
 reportIncident('枪击',2,student,true)
 if(alarm?.left!==4)throw Error('unseen')
 cleaner.p.root.visible=true;cleaner.p.root.position.copy(player)
 reportIncident('枪击',2,student,true)
 if(alarm.left!==1.5)throw Error('seen')
 casualty(cleaner);extras(1.6)
 if(!heat||!cleaner.dead)throw Error('alarm lost')
 scenes.step(.02);npcStep(cleaner,.1)
 if(arcSites.length!==15)throw Error('missing cabinets')
 const missed=[]
 heat=0
 for(const {p,n,key,label} of arcSites){
  player.copy(p).addScaledVector(n,1.55)
  c.position.copy(player);c.position.y=1.55;c.lookAt(p.clone().setY(1.25));c.updateMatrixWorld()
  if(focusTargets().E?.label!=='玩'+label)missed.push(key)
 }
 if(missed.length)throw Error('focus '+missed)
 const locker=containers.find(b=>b.kind!=='bin')
 player.set(locker.x+1,0,locker.z)
 beginSearch(locker);time+=2.1;searchStep()
 if(!life.field.cards)throw Error('cabinet')
 cleanBodies(25);npcStep(cleaner,.01)
 if(!cleaner.dead||cleaner.p.root.visible)throw Error('body')
 player.set(500,0,0);checkBoundary(4.9);if(film)throw Error('early')
 player.set(80,0,-60);checkBoundary(.1);if(outside)throw Error('return')
 player.set(500,0,0);checkBoundary(5);if(!film||life.hp)throw Error('timeout')
 reset()
 let clock=0
 const drive=p=>challenge.step(.01,clock+=.35,own,p,false)
 drive(challenge.gate.clone().add(pt(0,1)));drive(challenge.gate.clone().sub(pt(0,1)))
 if(!challenge.active)throw Error('start')
 for(const {p,yaw} of challenge.course){
  if(Math.hypot(p.x-80.1,p.z-clamp(p.z,-107,-20))>40)throw Error('off course')
  const dir=pt(Math.sin(yaw),Math.cos(yaw))
  drive(p.clone().add(dir));drive(p.clone().sub(dir))
 }
 if(!life.field.lapBest||challenge.active)throw Error('lap')
 drive(challenge.gate.clone().add(pt(0,1)));drive(challenge.gate.clone().sub(pt(0,1)))
 if(challenge.active)throw Error('restart')
 if(!window.panelOnly){
 reset();audio();await dispatchAudio(ctx).ready
 weapon=1;enter(own);weapon=1
 const original=own.damage,clip=ammo[1]
 const click=button=>$('world').dispatchEvent(new MouseEvent('mousedown',{button}))
 click(0);onmouseup({button:0})
 if(ammo[1]!==clip-1||own.damage!==original)throw Error('drive')
 click(2);if(!horn||horn.nodes.length!==2)throw Error('horn');onmouseup({button:2})
 riding=seize(cops[0]);click(2);if(!horn?.nodes[0].buffer)throw Error('siren');onmouseup({button:2})
 reset();scenes.step(.01)
 for(const o of scenes.pair){
  const p=o.p.root.position
  player.copy(p).add(new V(0,0,2));c.position.copy(player);c.position.y=1.1;c.lookAt(p.clone().setY(1.04));c.updateMatrixWorld()
  weapon=1;first=true;resolveStrike()
  if(!o.dead)throw Error('shot '+o.name)
 }
 console.log('gunfire, horn, siren, both residents OK')
 }
 reset()
 window.playArc=gallery.play;window.winCount=()=>Object.keys(life.arcade?.wins||{}).length
 return ['alarm, focus, card, trial passed',arcSites.length]
}
`
;(async()=>{
 const guard=setTimeout(()=>process.exit(2),160000);guard.unref()
 const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1600,height:900}}),errors=[]
 p.on('pageerror',e=>{console.log(e.stack?.slice(0,360));errors.push(e)})
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8').replace('const scenes=littleScenes({','const scenes=littleScenes({roll:()=>{window.rolls++;return window.roll},').replaceAll('requestAnimationFrame(frame)','void 0')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const url=require('url').pathToFileURL(require('path').resolve('index.html')).href
 await p.route(url,route=>route.fulfill({contentType:'text/html',body:fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script'))}))
 await p.goto(url);p.setDefaultTimeout(7000)
 console.log(await p.evaluate(()=>recheck()))
 await p.reload()
 await p.evaluate(()=>{window.panelOnly=true;return recheck()})
 
 for(const id of 'aim darts disc bowl dance claw brick space art maze mole moto reaction bubble cross scratch'.split(' ')){
 await p.evaluate(k=>playArc(k),id);await p.waitForTimeout(350)
 const frame=p.frames()[1]
 if(id==='aim'){
  await frame.evaluate(()=>{for(let i=0;i<2;i++)parent.postMessage({liveScore:950},'*')})
  await p.waitForTimeout(200)
  assert.equal(await p.evaluate(()=>winCount()),1)
  assert.equal(await p.locator('#arcRoom aside').isVisible(),true)
  assert.ok((await p.locator('#arcRoom').boundingBox()).width<1400)
 }
 console.log(id,await frame.evaluate(()=>[document.body.innerText.trim().slice(0,25),document.querySelectorAll('canvas').length]))
 await frame.evaluate(()=>document.querySelector('#startBtn,#btnStart,#start')?.click())
 await frame.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})));await p.waitForTimeout(150);if(p.frames().length>1)throw Error('exit '+id)
 }
 assert.deepEqual(errors,[]);console.log('PASS: cabinets, goals, exit, gameplay')
 }finally{await b.close()}
})()

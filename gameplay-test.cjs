const pw=require('playwright-core'),assert=require('node:assert'),fs=require('fs')
const extra=`
window.checkGame=async()=>{
 const check=(v,n)=>{if(!v)throw Error(n)}
 const frames=[]
 for(let i=0;i<doors.length;i++){
  const door=doors[i]
  check(!blocked(door.p.x,door.p.z,.29),'blocked '+door.name)
  player.copy(door.p);goInside();check(room===i,'entry '+i)
  inside.render(r,{},.01,5)
  if(i!==4)indoorAction()
  goInside();check(room===-1,'exit')
  frames.push(door.name)
 }
 for(let i of [5,6,7]){
  let v=fleet[i]
  player.copy(v.root.position).add(new V(-1.5,0,0))
  enter();check(riding===v,'enter '+i)
  keys={KeyW:true};control(.03);keys={};v.speed=0;enter();check(!riding,'exit '+i)
  frames.push(v.name)
 }
 reset();let original=cash;life.bag=['旧瓶'];player.copy(depot);interact();check(cash>original,'recycle')
 reset();enter();check(riding===own,'own');riding.speed=17;enter();check(!riding&&life.hp<100&&!heat,'jump out');frames.push('jump '+life.hp)
 life.bag=['饭团'];useItem(true);check(life.hp===100,'food')
 reset();enter();resident.p.root.position.copy(own.root.position);own.speed=9;seenHit=-100;time=0;npcStep(resident,.01);check(heat===0&&resident.down,'first hit')
 resident.down=0;resident.p.root.position.copy(own.root.position);npcStep(resident,.01);check(heat===2,'second hit')
 reset();crime(5);wanted(.04);check(stars()===5&&cops.every(u=>u.v.root.visible),'stars')
 police.root.position.copy(player);for(let j=0;j<40;j++)wanted(.045)
 check(film>0,'cut');tickFilm(4);check(!film&&heat===0&&player.x===129.2,'respawn')
 reset();life.escapes=1;life.rumor=true;life.drift=310;life.evil=14;check(unlock()===2,'quest')
 collapseBuilding(blocks[0].center,blocks);updateRuins(3.1);check(blocks[0].gone,'collapse')
 frames.push('recycle/health/crash/arrest/quest OK')
 heat=2;wanted(.05);check(police.root.visible,'police')
 reset();let npc=traffic[0];npc.root.position.set(128,0,34);enter();check(riding===npc&&!traffic.includes(npc),'steal');enter()
 reset();heat=1;lastCrime=time-10;police.root.visible=true;police.root.position.set(-140,0,-132);for(let j=0;j<100;j++)wanted(.05)
 check(heat===0,'escape')
 reset();player.copy(fleet[5].root.position);enter();fleet[5].root.position.copy(doors[0].p);player.copy(doors[0].p);goInside();events(5);check(room===-1&&heat>0,'eviction')
 reset();filter.reset();let prev=pitch
 for(let i=0;i<150;i++)filter.add(0,100000,3)
 check(filter.take(.02)[1]===0,'jump')
 return frames
}
`
;(async()=>{
const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 let p=await b.newPage({viewport:{width:1120,height:710}})
 let errors=[]
 p.on('pageerror',e=>{errors.push(e);console.log(e.message)});p.setDefaultTimeout(15000)
 await p.context().setOffline(true)
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 await p.setContent(fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script')))
 console.log(await p.evaluate(()=>window.checkGame()))
 await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 await p.click('#start');await p.keyboard.press('c');await p.keyboard.press('c');await p.keyboard.press('p');await p.click('[data-do=coat]');await p.click('[data-do=weather]');await p.click('[data-do=save]')
 await p.screenshot({path:'预览/手机.jpg'})
 let slot=await p.evaluate(()=>JSON.parse(localStorage['jiading.slot']))
 assert.equal(slot.style,1);assert.equal(slot.cash,90)
 await p.reload();await p.click('#load');await p.waitForTimeout(550);await p.keyboard.press('p')
 assert.match(await p.innerText('#phone'),/90/)
 await p.keyboard.press('p');await p.keyboard.press('Escape')
 await p.evaluate(()=>{let a=JSON.parse(localStorage['jiading.slot']);a.player=[137.8,0,45.8];localStorage['jiading.slot']=JSON.stringify(a)})
 await p.click('#load');await p.keyboard.press('e');await p.waitForTimeout(850);await p.screenshot({path:'预览/宿舍.jpg'})
 console.log('room',await p.innerText('#tip'))
 assert.match(await p.innerText('#tip'),/休息/);assert.equal(errors.length,0)
 console.log('save and rooms OK')
}finally{await b.close()}
})()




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
 reset();let original=cash;life.bag=['旧瓶'];player.copy(depot);interact(null,'sell');check(cash>original,'recycle')
 reset();enter();check(riding===own,'own');riding.speed=17;enter();check(!riding&&life.hp<100&&!heat,'jump out');frames.push('jump '+life.hp)
 life.bag=['饭团'];useItem(true);check(life.hp===100,'food')
 reset();enter();resident.p.root.position.copy(own.root.position);own.speed=9;seenHit=-100;time=0;npcStep(resident,.01);check(heat===0&&resident.down,'first hit')
 resident.down=0;resident.p.root.position.copy(own.root.position);npcStep(resident,.01);check(heat===2,'second hit')
 reset();crime(5);wanted(.04);check(stars()===5&&cops.every(u=>u.v.root.visible),'stars')
 police.root.position.copy(player);for(let j=0;j<40;j++)wanted(.045);check(!film,'arrest grace');for(let j=0;j<32&&!film;j++)wanted(.045)
 check(film>0,'cut');tickFilm(4);check(!film&&heat===0&&player.x===129.2,'respawn')
 reset();life.escapes=1;life.rumor=true;life.drift=310;life.evil=14;check(unlock()===4,'quest')
 const intact=walls.geometry.attributes.position
 const before=Array.from(intact.array)
 check(collapseBuilding(blocks[0].center,blocks),'footprint')
 updateRuins(.47)
 check(intact.array.some((v,i)=>i%3===1&&v<before[i]-.1),'moving sections')
 updateRuins(3.1);check(blocks[0].gone,'collapse')
 frames.push('recycle/health/crash/arrest/quest OK')
 heat=2;wanted(.05);check(police.root.visible,'police')
 reset();let npc=traffic[0];npc.root.position.set(128,0,34);enter();check(riding===npc&&!traffic.includes(npc),'steal');enter()
 reset();heat=1;lastCrime=time-10;police.root.visible=true;police.root.position.set(-140,0,-132);for(let j=0;j<100;j++)wanted(.05)
 check(heat===0,'escape')
 reset();player.copy(fleet[5].root.position);enter();fleet[5].root.position.copy(doors[0].p);player.copy(doors[0].p);goInside();events(5);check(room===-1&&heat>0,'eviction')
 reset();filter.reset();let prev=pitch
 for(let i=0;i<150;i++)filter.add(0,100000,3)
 check(filter.take(.02)[1]===0,'jump')
 reset();own.damage=12;own.impacts=[[-.2,-2,12]];visual(.016);check(own.cracks?.visible,'crack')
 own.impacts=[];visual(.016);check(!own.cracks.visible,'repair')
 for(let i=0;i<4;i++)fx.burst(player,'collapse')
 fx.update(.01,null,false);check(fx.count===220,'cap')
 fx.update(6,null,false);check(!fx.count,'reclaim')
 reset();crime(1);wanted(.02);let officer=cops[0];officer.out=true;officer.p.root.position.copy(player);officer.down=3
 for(let i=0;i<40;i++)wanted(.05)
 check(!film,'downed arrest')
 frames.push('cracks, repair, particles, downed arrest OK')
 reset()
 let open=doors.find(o=>!blocked(o.p.x,o.p.z,.29))
 if(open)player.copy(open.p)
 else for(let x=120;x<140;x++)if(!blocked(x,34,1.6)){player.set(x,0,34);break}
 let startX=player.x,peak=0
 keys={KeyD:true};lens.press()
 for(let i=0;i<20;i++){control(.016);peak=Math.max(peak,Math.abs(hero.joints[0].thigh.rotation.z))}
 check(player.x-startX>.4&&peak>.04,'strafe '+[startX,player.x,peak,step,stride,angle])
 keys={};lens.release();jumpOrVault()
 for(let i=0;i<80;i++){control(.01);if(vy<0&&player.y<.45)break}
 check(player.y>0,'airborne');jumpOrVault()
 for(let i=0;i<12;i++)control(.01)
 check(vy>0&&player.y>0,'buffered landing jump')
 frames.push('strafe and jump OK')
 reset();check(hero.skeleton.bones.length>=15,'rig')
 fall(resident,1.6)
 for(let i=0;i<32;i++)npcStep(resident,.016)
 for(const chain of resident.p.chains){
  check(chain.points?.every(p=>Number.isFinite(p.y)),'verlet')
  check(chain.points[2].y>=.099,'limb floor')
 }
 for(let i=0;i<80;i++)npcStep(resident,.016)
 check(!resident.p.chains[0].points&&life.memories[resident.id].hits,'recovery memory')
 own.damage=10;own.impacts=[[.5,-2,10]];own.crumple={x:0,speed:20};deform(own,.05)
 check(own.crumple.x>.1,'elastic crush')
 for(let i=0;i<40;i++)deform(own,.04)
 check(!own.crumple&&own.impacts.length,'permanent dent')
 own.damage=0;deform(own)
 frames.push('section collapse, rig, recovery, memory, dent OK')
 reset();active=begun=true
 const key=(code,shiftKey=false)=>onkeydown({code,shiftKey,preventDefault(){}})
 key('Backquote');check(!outing.input(null,0,0,0),'no auto walk')
 enter(own);own.speed=9;key('KeyO');key('Slash')
 check(outing.label().includes('定速')&&!outing.label().includes('双闪'),'signals')
 outing.input(own,0,0,1);check(!outing.label().includes('定速'),'brake')
 own.speed=-1;const savePos=own.root.position.clone()
 own.root.position.set(900,0,900);outing.lights(c,own,time,.1,()=>{},true);check(outing.label().includes('后方'),'reverse')
 own.root.position.copy(savePos);own.speed=0;enter()
 check(outing.action('parked',player).distanceTo(player)<.01,'parked')
 outing.action('pin',player);check(outing.action('spot0',player).distanceTo(player)<.01,'pin')
 check(lockers.length>0,'lockers')
 const len=life.bag.length;player.copy(lockers[0]);outing.pickup(player,time,take);outing.pickup(player,time,take);check(life.bag.length===len+1,'parcel')
 outing.advance(player,null,9);check(outing.stats().foot>=9,'foot travel');showPhone();check(!$('phone').querySelector('[data-do=tour]')&&$('phone').querySelector('[data-do=app-route]'),'phone controls')
 frames.push('10 roam features OK, lockers '+lockers.length)
 reset();active=begun=true
 for(let o of folks)o.p.root.visible=false
 const foe=resident
 foe.down=foe.stun=0;foe.p.root.visible=true;foe.p.root.position.copy(player).add(new V(0,0,-1.45))
 strike();check(!foe.stun&&!foe.down,'windup')
 gunStep(.12);check(foe.stun>0&&!foe.down,'jab')
 attackCD=.1;strike();check(combat.queue>0,'input buffer')
 attackCD=0;time+=.32;gunStep(.01);gunStep(.12);check(combat.stage===2&&!foe.down,'second hit')
 attackCD=0;time+=.32;strike();gunStep(.18);check(combat.stage===3&&foe.down>0,'finisher')
 combat.fire(3,0);combat.advance(.05);check(combat.kick>0,'kick');combat.advance(1);check(combat.kick<.001,'settle')
 frames.push('melee timing, combo, buffer, recoil OK')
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
 await p.click('#start');await p.keyboard.press('c');await p.keyboard.press('c');await p.keyboard.press('p');await p.click('[data-do=app-profile]');await p.click('[data-do=coat]');await p.click('[data-do=back]');await p.click('[data-do=app-day]');await p.click('[data-do=weather]');await p.click('[data-do=back]');await p.click('[data-do=save]')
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



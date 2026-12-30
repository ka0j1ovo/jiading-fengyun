const fs=require('node:fs'),assert=require('node:assert/strict'),pw=require('playwright-core')
const {service,progressOf,damageAt}=require('./campus-life.js')
assert.deepEqual([4,5,10,20,-20,26,38].map(damageAt),[0,0,2,5,5,7,11])
let life={photos:[0,2],bag:['废书','旧瓶'],drift:205,visited:[0,2,3],escapes:1,evil:12},car={damage:41}
assert.equal(progressOf(life).level,2)
life.visited.push(1,4)
assert.equal(progressOf(life).level,4)
for(let [id,delta] of [[1,-5],[2,18],[2,0],[3,40],[3,0],[4,0],[4,0],[5,30],[5,0]])assert.equal(service(id,life,car,120,0).delta,delta)
assert.deepEqual(life.bag,['旧瓶','猫粮'])
assert.equal(car.damage,6)
const extra=`
window.regress=()=>{
 const check=(v,n)=>{if(!v)throw Error(n)}
 active=begun=true;reset();enter();check(riding===own,'own car')
 riding.root.position.set(130,0,-55);riding.speed=12
 for(let n of [5,1]){
  heat=n;escape=3.95;onkeydown({code:'KeyR'})
  check(riding.root.position.z===-55&&riding.speed===12&&heat===n,'wanted warp')
  hud();check(!$('hints').textContent.includes('车辆归位'),'hints')
 }
 heat=3;riding.speed=0;onkeydown({code:'KeyR'});check(heat===3&&Math.abs(riding.root.position.z+55)<=8.01&&!riding.speed,'local recovery')
 reset();life.visited=[1,2,3];life.escapes=1;life.rumor=false;check(unlock()===2,'public challenge')
 for(let o of staff){
  player.copy(o.p.root.position);openTalk();check(conversation===o,'talk '+o.name)
  $('local').click();check($('said').textContent,'local');$('topic').click();check($('said').textContent.includes('阶段 3/5'),'stage')
  if(o.role===1){own.damage=40;cash=18;$('deal').click();check(own.damage===5&&cash===13,'repair')}
  closeTalk()
 }
 reset();camera(.1);c.updateMatrixWorld()
 const body=player.clone().add(new V(0,1,0)).project(c)
 check(body.x<-.08&&body.y<-.05,'hero framing '+body.toArray())
 const [left,right]=staff
 left.p.root.position.copy(player).add(new V(-1,0,-1))
 right.p.root.position.copy(player).add(new V(1,0,-2.8))
 for(const o of [right,left]){
  c.lookAt(o.p.root.position.clone().add(new V(0,1,0)))
  check(focusTarget()?.label.includes(o.name),'focus '+o.name+' got '+focusTarget()?.label+' camera '+c.position.toArray()+' pos '+o.p.root.position.toArray())
  onkeydown({code:'KeyE'});check(conversation===o,'wrong speaker');closeTalk()
 }
 return staff.map(o=>o.name)
}`
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 let p=await b.newPage({viewport:{width:1200,height:760}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));await p.context().setOffline(true)
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 await p.setContent(fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script')))
 console.log(await p.evaluate(()=>window.regress()))
 await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 await p.click('#start');await p.keyboard.press('p');await p.locator('[data-do=visit]').waitFor()
 await p.screenshot({path:'预览/公开挑战.jpg'})
 await p.click('[data-do=visit]');await p.keyboard.press('p');await p.click('[data-do=save]')
 await p.reload();await p.evaluate(()=>{let a=JSON.parse(localStorage['jiading.slot']);a.player=[125.9,0,32.7];a.camYaw=0;a.pitch=.27;a.life.visited=[0,1,2];a.life.escapes=1;delete a.life.rumor;localStorage['jiading.slot']=JSON.stringify(a)})
 await p.click('#load');await p.waitForSelector('#hud');await p.keyboard.press('e');assert.equal(await p.inputValue('#say'),'');await p.click('#topic');assert.match(await p.innerText('#said'),/阶段 3\/5/)
 await p.screenshot({path:'预览/人物服务.jpg'})
 await p.click('#bye');assert.deepEqual(errors,[]);console.log('warp, NPCs, challenges, old save OK')
 }finally{await b.close()}
})()

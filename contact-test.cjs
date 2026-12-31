const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=()=>{
 active=begun=true;reset()
 const step=n=>{for(let i=0;i<n*10;i++){time+=.1;director.step(.1,{p:pos(),car:riding,time,heat,race,weather:0,film});diary(.1)}}
 const check=(x,msg)=>{if(!x)throw Error(msg+JSON.stringify(life.contact))}
 const key=code=>onkeydown({code,preventDefault(){}})
 const init=()=>{
  clearWorld();time=650;weather=0;player.set(108,0,21)
  check(!blocked(108,21,.25)&&!blocked(75,1,.25)&&!blocked(87,5,.25),'locations')
  step(1);check(contact.action(),'offer');key('KeyE');step(26)
  check(contact.target(),'hunt')
 }
 const aim=p=>{c.position.copy(player).setY(1.68);c.lookAt(p);c.updateMatrixWorld()}
 const filmFrame=()=>{extras(0);hud();camera(.05);contact.camera();c.updateMatrixWorld();contact.display(true);r.render(s,c)}
 init()
 writeSave();loadSave();check(contact.target(),'resume')
 aim(contact.target().position);key('KeyK');pendingPhoto='';step(9);check(life.contacts?.A&&cash===620,'photo')
 time=1610;player.set(108,0,21);step(1);key('KeyE');step(26)
 aim(contact.target().position);key('KeyK');pendingPhoto='';step(9)
 check(cash===620&&life.bag.filter(x=>x==='异常曝光的照片').length===1,'duplicate award')
 init();life.bag=Array(90).fill('饭团');player.set(75,0,1);step(10);key('KeyE')
 check(life.skyQueue.length===1,'deferred');life.bag.splice(0,9);step(1);check(life.bag.includes('未知立方体')&&!life.skyQueue.length,'delivered')
 init();player.set(75,0,1);step(10);key('KeyE');check(life.contacts?.B&&quickUse('未知立方体'),'cube')
 init();step(9);player.copy(contact.art.field.position);step(4);check(contact.locked(),'abduct');step(5);filmFrame();step(7);check(life.contacts?.C&&time%960<20,'wake')
 init();weapon=4;for(let i=0;i<2;i++){aim(contact.target().position);resolveStrike()}
 check(life.contact.stage==='crash','shoot');step(5);player.set(87,0,5);key('KeyE');check(life.contacts?.D&&quickUse('重力发生器'),'gun')
 init();player.set(-50,0,40);step(6);check(!contact.live()&&life.skyMiss,'left')
 time=970;player.set(100,0,8);step(1);check(life.contact?.stage==='after','morning')
 clearWorld();player.set(79,0,10);heat=5;weapon=4;wanted(.05)
 for(const obj of [heli.root,live.craft]){
  aim(obj.position);const ray=new T.Raycaster(c.position,c.getWorldDirection(new V()),0,120)
  const result=aerial.aim(ray,80,player)
  check(result,'ray '+obj.position.toArray());resolveStrike();resolveStrike()
  check(aerial.lost,'offline '+result.d+' '+ray.intersectObject(walls)[0]?.distance+' '+$('toast').textContent)
 }
 check(aerial.down&&live.offline,'both aircraft');wanted(.05);check(!airborneSight&&!live.watching,'gone')
 for(let i=0;i<330;i++)aerial.step(.1,5)
 check(!aerial.down&&!live.offline&&!aerial.lost,'recovery')
 init();step(9);player.set(104,0,40);camYaw=-.78;pitch=-.74;weather=0;nextWeather=time+50;toast=0;hudBox.clear()
 for(let i=0;i<15;i++)gunStep(.1)
 $('home').hidden=true;$('hud').hidden=false
 window.redrawField=()=>{frame(performance.now()+60)}
 window.screenAircraft=()=>{
  clearWorld();time=120;player.set(79,0,10);heat=5;weapon=4;wanted(.05)
  aim(heli.root.position);resolveStrike();resolveStrike()
  check(aerial.down,'police alone');pitch=-.56;camYaw=.84;wanted(.05)
  frame(performance.now()+100)
  check(!$('feed').hidden&&$('bulletin').textContent.includes('重连'),'static window')
 }
 window.screenCabin=()=>{
  init();step(9);player.copy(contact.art.field.position);step(8.5);frame(performance.now()+100)
  check(contact.locked()&&getComputedStyle($('radar')).display==='none','cabin view')
 }
 frame(performance.now()+60)
 return 'A B C D E, reload, two aircraft, recovery OK'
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
 
 await p.waitForTimeout(400)
 await p.evaluate(()=>redrawField())
 await p.screenshot({path:'预览/第三类接触.jpg'})
 await p.evaluate(()=>screenAircraft())
 await p.screenshot({path:'预览/直播中断.jpg'})
 await p.evaluate(()=>screenCabin())
 await p.screenshot({path:'预览/观察者.jpg'})
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()


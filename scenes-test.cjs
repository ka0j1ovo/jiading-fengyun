const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=async()=>{
 await clipsReady;await guns.ready
 active=begun=true;reset();$('home').hidden=$('hud').hidden=true
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 time=120;lighting(player,time,0);field.step(.01)
 const move=(x,z)=>{player.set(x,0,z);hero.pose(0,0)}
 const frameScene=(dt,show=false)=>{
  time+=dt;field.step(dt);scenes.step(dt);scenes.caption()
  if(seat)sitPose(seat,hero,0,time)
  if(show){camera(.12);c.updateMatrixWorld()}
  scenes.draw()
  if(show){r.render(s,c)}
  scenes.finish()
 }
 const id=i=>check(scenes.active?.id===i,'expected '+i+' got '+scenes.active?.id)
 const touch=()=>{check(scenes.touch,'touch '+scenes.active?.id);scenes.touch.run()}
 const done=i=>{check(life.vignettes[i],'unfinished '+i);move(98,10);frameScene(1.3)}
 const b=benches[0];move(b.x+b.tz,b.z-b.tx)
 rest();check(seat,'no seat')
 control(.7);frameScene(.02);id(4);frameScene(8);touch();frameScene(1.6,true)
 window.drawScene=dt=>frameScene(dt,true)
 window.windScene=()=>{
  frameScene(8);seat=null;done(4)
  move(110,26);frameScene(.05);id(7);frameScene(8)
  move(99,22);camYaw=angle=0;pitch=.2;frameScene(6,true)
 }
 window.budScene=()=>{
  frameScene(7);done(7)
  const o=walkers[0];o.p.root.position.set(98,0,10);own.root.position.set(101,0,10);own.root.rotation.y=0
  life.earCase={car:fleet.indexOf(own),person:folks.indexOf(o)}
  frameScene(.05);id(8);frameScene(8);move(102.5,10);frameScene(.02);touch();frameScene(1.35,true)
 }
 window.others=()=>{
  frameScene(2.5);move(98,11);frameScene(.02);touch();frameScene(4);done(8)
  scenes.fed();id(10);frameScene(13);done(10)
  move(-151,-97);frameScene(.02);id(17);frameScene(20);done(17)
  life.field.cards=1;move(82,-38);frameScene(.02);id(19);frameScene(10);done(19)
  life.bag=['破雨伞'];move(0,272.4);frameScene(.1);id(20);frameScene(13);touch();frameScene(2.5);done(20)
  life.bag=['废书'];move(depot.x,depot.z);frameScene(.1);id(21);frameScene(6);touch();frameScene(4.1);done(21)
  scenes.photo();id(22);frameScene(11);done(22)
  life.lapChat=76;move(129,24);frameScene(.1);id(24);frameScene(14);done(24)
  check(writeSave(),'save');return life.vignettes
 }
 return 'sketch ready'

}
`
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1600,height:900}}),errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e)})
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8').replace('const scenes=littleScenes({','const scenes=littleScenes({roll:()=>0,cooldown:0,').replaceAll('requestAnimationFrame(frame)','void 0')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const url=require('url').pathToFileURL(require('path').resolve('index.html')).href
 await p.route(url,route=>route.fulfill({contentType:'text/html',body:fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script'))}))
 await p.goto(url);p.setDefaultTimeout(7000)
 console.log(await p.evaluate(()=>recheck()))
 
 for(const [name,fn] of [['递画',null],['落笔','drawScene(2.6)'],['举钞','windScene()'],['耳机','budScene()']]){
 if(fn)await p.evaluate(fn)
 await p.screenshot({path:'预览/小剧场'+name+'.jpg',quality:90})
 }
 console.log(await p.evaluate(()=>others()))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

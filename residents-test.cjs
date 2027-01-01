const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=async()=>{
 await clipsReady;await guns.ready
 active=begun=true;reset();$('home').hidden=$('hud').hidden=true
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 time=120;lighting(player,time,0);field.step(.01)
 const notes=[]
 window.rolls=0;window.roll=.97
 const bench=benches[0];player.set(bench.x+bench.tz,0,bench.z-bench.tx);rest();control(.7)
 for(let i=0;i<300;i++)scenes.step(.02)
 check(window.rolls===1&&!scenes.active,'repeated seat roll')
 seat=null;scenes.step(.1)
 window.roll=0
 const full={bag:Array(90).fill('饭团'),locker:[]}
 issueWeapons(full,4);issueWeapons(full,4)
 check(full.locker.length===4&&full.bag.length===90,'overflow')
 const legacy={bag:['饭团'],bindings:[1]}
 issueWeapons(legacy,1)
 check(layout(legacy)[0][0]==='手枪'&&layout(legacy)[1][0]==='饭团','old binding')
 player.set(129,0,34)
 for(let z=85;z<=96;z++){
  let l='';for(let x=210;x<=255;x++)l+=blocked(x,z,.38)?'#':paved(x,z)?'=':'.'
  notes.push(z+' '+l)
 }
 const start=staff.map(o=>o.p.root.position.clone())
 for(let i=0;i<40;i++){time+=.05;for(const o of staff)npcStep(o,.05)}
 notes.push(staff.map((o,i)=>[o.name,o.home.x,o.home.z,dist(o.p.root.position,start[i])]))
 const pair=['寻钞男生','花坛保洁'].map(n=>s.getObjectByName(n))
 scenes.step(.1);check(pair.every(a=>a.visible),'before')
 player.set(110,0,25);scenes.step(.1);check(pair.every(a=>a.visible),'during')
 check(scenes.active?.id===7,'start money')
 scenes.step(8);player.set(99,0,22);scenes.step(6);scenes.step(7)
 check(!scenes.active&&life.vignettes[7],'finish money')
 const origin=pair[0].position.clone();scenes.step(4)
 check(pair.every(a=>a.visible)&&dist(pair[0].position,origin)>2,'after')
 check(!blocked(depot.x,depot.z,1)&&paved(226,depot.z)&&!paved(depot.x,depot.z),'road')
 notes.push('seat, banknotes, road, legacy weapons and overflow OK')
 player.copy(depot);camYaw=angle=Math.PI;camera(.1);r.render(s,c)
 return notes
}
`
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1600,height:900}}),errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e)})
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8').replace('const scenes=littleScenes({','const scenes=littleScenes({roll:()=>{window.rolls++;return window.roll},').replaceAll('requestAnimationFrame(frame)','void 0')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const url=require('url').pathToFileURL(require('path').resolve('index.html')).href
 await p.route(url,route=>route.fulfill({contentType:'text/html',body:fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script'))}))
 await p.goto(url);p.setDefaultTimeout(7000)
 console.log(await p.evaluate(()=>recheck()))
 
 await p.screenshot({path:'预览/东门外回收站.jpg',quality:90})
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

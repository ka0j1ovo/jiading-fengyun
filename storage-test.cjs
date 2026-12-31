const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=async()=>{
 await clipsReady;await guns.ready
 active=begun=true;reset();$('home').hidden=$('hud').hidden=true
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 for(const [id,x,z,what] of [[0,-3,-5.9,'fridge'],[0,0,-6,'tv'],[0,3,-6,'mirror'],[0,-3.8,2,'bed'],[1,0,-5,'counter'],[2,0,3.3,'class'],[3,1.5,1,'shelf'],[4,0,-5.65,'desk']]){
  room=id;inside.open(id);check(inside.nearby()?.key==='exit','entry '+id)
  inside.avatar.root.position.set(x,0,z);check(inside.nearby()?.key===what,what);check(focusTargets().E,'prompt')
 }
 room=0;inside.open(0);life.bag=['旧瓶','旧瓶','废书','饭团'];life.locker=['猫粮']
 inside.avatar.root.position.set(0,0,0);check(!focusTargets().E,'middle')
 inside.avatar.root.position.set(5.21,0,5.42)
 $('hud').hidden=false;frame(last+18)
 window.showStore=()=>{focusTargets().E.run();return document.querySelectorAll('.store .pocket').length}
 window.counts=()=>[life.bag.length,life.locker.length]
 return $('tip').textContent

}
`
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1600,height:900}}),errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e)})
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8').replaceAll('requestAnimationFrame(frame)','void 0')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const url=require('url').pathToFileURL(require('path').resolve('index.html')).href
 await p.route(url,route=>route.fulfill({contentType:'text/html',body:fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script'))}))
 await p.goto(url);p.setDefaultTimeout(7000)
 console.log(await p.evaluate(()=>recheck()))
 
 await p.screenshot({path:'预览/宿舍入口.jpg',quality:90})
 assert.equal(await p.evaluate(()=>showStore()),40)
 await p.click('.store [data-i="0"]')
 assert.deepEqual(await p.evaluate(()=>counts()),[3,2])
 await p.click('.store [data-i="10"]')
 assert.deepEqual(await p.evaluate(()=>counts()),[4,1])
 await p.click('.store [data-act=mode]')
 await p.click('.store [data-i="1"]')
 assert.deepEqual(await p.evaluate(()=>counts()),[3,2])
 await p.screenshot({path:'预览/宿舍储物柜.jpg',quality:90})
 console.log(await p.evaluate(()=>document.querySelector('.store').getBoundingClientRect().toJSON()))
 await p.keyboard.press('Escape')
 assert.equal(await p.locator('.store').count(),0)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

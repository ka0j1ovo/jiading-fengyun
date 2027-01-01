const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=async()=>{
 await clipsReady;await guns.ready
 active=begun=true;reset();$('home').hidden=$('hud').hidden=true
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 time=120;lighting(player,time,0);field.step(.01)
 enter(own)
 for(const h of [0,5])for(const view of [false,true]){
  heat=h;first=view;camera(.03);field.draw(hero,camYaw,pitch,stride);scenes.draw();rideStories.draw()
  check(hero.root.visible===false,'driver visible '+h+'/'+view)
 }
 heat=0;first=false;camYaw=0;pitch=.32;camDistance=5
 camera(.1);r.render(s,c)
 enter();camera(.1);check(hero.root.visible===true,'driver missing on exit')
 enter(fleet[5]);camera(.1);check(hero.root.visible===true,'missing cyclist')
 return 'car, pursuit, views, exit and bike OK'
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
 
 await p.screenshot({path:'预览/驾驶修复.jpg',quality:90})
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

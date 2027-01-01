const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=async()=>{
 await clipsReady;await guns.ready
 active=begun=true;reset();$('home').hidden=$('hud').hidden=true
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 time=120;lighting(player,time,0);field.step(.01)
 const speeds=[]
 const move=expected=>{
  for(let i=0;i<32;i++)control(1/60)
  speeds.push(velocity.length().toFixed(2))
  check((velocity.length()>5)===expected,'speed '+speeds)
 }
 const down=code=>onkeydown({code,preventDefault(){}}),up=code=>onkeyup({code})
 down('KeyW');move(false);down('ShiftLeft');move(true);up('ShiftLeft');move(false)
 down('ShiftRight');move(true);down('ShiftLeft');up('ShiftRight');move(true);up('ShiftLeft');move(false)
 down('ShiftLeft');up('ShiftLeft');move(false)
 return speeds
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
 

 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

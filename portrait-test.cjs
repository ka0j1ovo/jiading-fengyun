const pw=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:960,height:600}}),errors=[]
 p.setDefaultTimeout(60000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,400))})
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8').replaceAll('requestAnimationFrame(frame)','void 0')+`
 window.portraitTest=(stage)=>{
  active=begun=true;$('hud').hidden=$('home').hidden=true
  player.set(129,0,34);hero.root.rotation.y=0;hero.pose(.72,stage===2?.82:0,false,false,1)
  c.position.set(129.95,1.32,31.7);c.fov=48;c.updateProjectionMatrix();c.lookAt(129,1.02,34)
  if(stage===1){c.position.set(128.4,1.45,36.5);c.lookAt(129,1.05,34)}
  if(stage===3){c.position.set(123,2.4,40);c.lookAt(129,1.5,12)}
  sky.position.copy(c.position);sun.target.position.copy(player);lighting(player,45,0);shadowPass(hero.root,fleet,folks);r.render(s,c)
 }`,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 await p.context().setOffline(true)
 await p.setContent(fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script')))
 for(let i=0;i<4;i++){
  await p.evaluate(i=>portraitTest(i),i)
  await p.screenshot({path:'预览/'+(process.argv[2]||'新版')+i+'.jpg'})
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
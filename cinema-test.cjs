const pw=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:960,height:600}}),errors=[]
 p.setDefaultTimeout(60000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,400))})
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8').replaceAll('requestAnimationFrame(frame)','void 0')+`
 window.landmark=()=>{
  c.position.set(-83,25,-124);c.lookAt(-135,7,-69);sky.position.copy(c.position)
  sun.target.position.set(-135,0,-69);lighting(sun.target.position,100,0);r.render(s,c)
 }
 window.preview=(mode,t)=>{
  active=begun=true;$('hud').hidden=$('home').hidden=true
  $('quality').value=mode;setQuality();time=t;frame(performance.now())
  return [cinematic,r.info.render.calls]
 }`,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 await p.context().setOffline(true)
 await p.setContent(fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script')))
 for(const [mode,t] of [['cinema',0],['cinema',490],['low',10],['high',20]]){
  const status=await p.evaluate(([m,t])=>preview(m,t),[mode,t])
  console.log(mode,status,errors.slice(0,1))
  assert.equal(status[0],mode==='cinema')
  if(mode==='cinema')await p.screenshot({path:'预览/影院'+t+'.jpg'})
 }
 await p.evaluate(()=>landmark());await p.screenshot({path:'预览/联合图书馆.jpg'})
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

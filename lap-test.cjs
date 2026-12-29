const pw=require('playwright-core'),fs=require('fs'),assert=require('node:assert')
const code=fs.readFileSync('main.js','utf8')+`
window.testLap=()=>{
 let results=[],checks=[]
 for(let o of fleet)checks.push([o.name,blocked(o.root.position.x,o.root.position.z,.88,o)])
 enter();race=0
 for(let tick=0;tick<60*130&&race>=0;tick++){
  let p=pos(),q=goal(),d=dist(p,q),a=wrap(Math.atan2(q.x-p.x,p.z-q.z)-riding.yaw)
  let desired=Math.abs(a)>.3?4.6:Math.min(17,4+d*.48)
  keys={KeyW:riding.speed<desired,Space:riding.speed>desired+1,KeyD:a>.025,KeyA:a<-.025}
  let n=race
  control(1/60);progress(1/60)
  if(n!==race)results.push([race,p.x.toFixed(1),p.z.toFixed(1)])
 }
 return {results,checks,race,best,pos:pos().toArray()}
}
`
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage();await p.context().setOffline(true);p.on('pageerror',e=>console.log(e.message))
 const js=require('esbuild').buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 await p.setContent(fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script')))
 let out=await p.evaluate(()=>window.testLap());console.log(out);assert.equal(out.race,-1)
 }finally{await b.close()}
})()

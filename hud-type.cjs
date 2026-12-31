const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=async()=>{
 await clipsReady;await guns.ready
 active=begun=true;reset();$('home').hidden=$('hud').hidden=true
 player.set(125,0,36);camYaw=angle=.38;pitch=.205
 time=335;weather=2;hero.pose(0,0);hero.root.rotation.y=-angle
 lighting(player,time,weather)
 for(let i=0;i<12;i++)camera(.12)
 c.updateMatrixWorld();r.render(s,c)
 $('hud').hidden=false;cash=929;life.energy=46;hud();bagUI()
 $('where').textContent='2号宿舍楼附近'
 $('tip').innerHTML='<kbd>E</kbd> 继续交谈'
 $('hints').innerHTML='<kbd>P</kbd> 手机'
 $('reLine').hidden=false;$('reLine').textContent='小陆：等雾散了，一起去操场走走？'
 hudBox.arrange()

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
 await p.goto(url)
 console.log(await p.evaluate(()=>recheck()))
 
 await p.waitForTimeout(450)
 const data=await p.evaluate(()=>{
  const hud=document.getElementById('hud')
  for(const e of hud.querySelectorAll('canvas'))if(e.id==='radar')e.style.background='url('+e.toDataURL()+') center/cover'
  return {css:[...document.querySelectorAll('style')].map(x=>x.innerText).join('\n'),html:hud.outerHTML}
 })
 fs.writeFileSync('预览/字样底稿.json',JSON.stringify(data));console.log(data.html.length,data.css.length)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

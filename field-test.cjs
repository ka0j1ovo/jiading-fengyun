const pw=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
const extra=`

window.probe=()=>{
const check=(v,n)=>{if(!v)throw Error(n)}
 reset();begun=active=true
 for(const m of markers){player.copy(m.p);action();check(life.story?.id===m.id||life.job?.id===m.id-15,'trigger '+m.id);cleanScene();life.story=life.job=null}
 life.encounterIn=0;around(.03,[]);check(!!surprise,'secret');player.copy(surprise.p);action();check(hiddenStories.includes(life.story.id),'random')
 reset();crime(3);wanted(.02)
 const u=cops[0];u.out=true;u.p.root.visible=true;u.p.root.position.copy(player);const body=u.p.root
 casualty(u);check(u.p.root!==body&&body.visible&&!u.p.root.visible,'replacement')
 casualty(folks[0]);casualty(catList[0])
 for(let i=0;i<180;i++)npcStep(folks[0],.05)
 check(folks[0].down>0&&catList[0].dead,'stay down')
 const [x,z]=trees[0];own.speed=16;roadsideFX.hit(pt(x,z),own,forward(0));roadsideFX.step(1)
 check(roadsideFX.save().length,'tree')
 writeSave();loadSave()
 check(folks[0].dead&&catList[0].dead&&roadsideFX.save().length,'restore')
 cut('已被逮捕');tickFilm(4);check(!folks[0].dead&&!catList[0].dead,'revive')
 bagOpen=true;bagUI();check(!$('pack').hidden,'bag');packKey('Escape')
 reset();player.copy(boardSite);frame(performance.now());hud()
 return 'markers, encounter, replacement, persistence, tree, respawn and bag OK'
}
`
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1120,height:710}})
 p.setDefaultTimeout(45000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e);console.log(e.message)})
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8').replaceAll('requestAnimationFrame(frame)','void 0')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const url=require('url').pathToFileURL(require('path').resolve('index.html')).href
 await p.route(url,route=>route.fulfill({contentType:'text/html',body:fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script'))}))
 await p.goto(url)
 await p.click('#start')
 console.log('fullscreen',await p.evaluate(()=>!!document.fullscreenElement))

 p.on('console',m=>console.log(m.text()))
 console.log(await p.evaluate(()=>probe()))
 await p.screenshot({path:'预览/校园支线.jpg'})


 assert.equal(errors.length,0)
 }finally{await b.close()}
})()

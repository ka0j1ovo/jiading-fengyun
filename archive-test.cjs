const pw=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
const extra=`

window.probe=()=>{
 const check=(v,m)=>{if(!v)throw Error(m)}
 console.log('badges',medals().length)
 life.seconds=35
 writeSave(1)
 const a=JSON.parse(localStorage['jiading.slot1'])
 a.fishing={t:1};a.life.collection=['青鲤'];a.life.nightFish=1;Object.assign(a.life.medals,{29:1,30:2,63:3,64:4});a.life.story={id:5};a.life.job={id:2};a.raid={};a.life.medals[7]=123;a.life.medals[26]=456;a.life.visited=[0,1,2]
 validate(a);check(!a.fishing&&!a.life.collection&&!a.life.nightFish&&!a.life.medals[29]&&!a.life.medals[64]&&a.life.medals[30]===2&&a.life.medals[63]===3&&medals().find(m=>m.name==='喂养校园猫').id===30&&medals().some(m=>m.id===63),'retired fishing')
 check(!a.life.story&&!a.life.job&&!a.raid&&!a.life.medals[7]&&a.life.medals[26]===456&&progressOf(a.life).level===1,'legacy migration')
 check(medals().length===52&&!document.getElementById('quests'),'free roam')
 const prev=cash;cash=4;loadSave(a);check(cash===prev,'slot restored')
 own.root.position.set(129,0,80);heat=2;unstuck(own);check(heat===2&&dist(own.root.position,pt(129,80))>0&&dist(own.root.position,pt(129,80))<=8.1,'wanted local recovery')
 heat=0;unstuck(own);check(own.root.position.distanceTo(pt(129,80))<=8.1,'short')
 own.damage=95;cut('已被逮捕');tickFilm(4);check(!own.damage&&own.root.position.distanceTo(slots[0][0])<.1,'respawn')
 pause();$('files').click()
 return Object.keys(life.medals)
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
 await p.screenshot({path:'预览/存档管理.jpg'})
 await p.click('#dismiss');await p.click('#awards')
 await p.screenshot({path:'预览/成就大厅.jpg'})
 assert.equal(errors.length,0)
 }finally{await b.close()}
})()


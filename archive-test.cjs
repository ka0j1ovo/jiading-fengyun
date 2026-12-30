const pw=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
const extra=`

window.probe=()=>{
 const check=(v,m)=>{if(!v)throw Error(m)}
 console.log('badges',medals().length)
 life.seconds=35
 for(let i=0;i<15;i++){cleanScene();life.story={id:i,step:0,age:0,hold:0,trail:[],shots:[],actor:0};sceneStep(.03);sceneStep(.03,'photo')}
 life.story=null;cleanScene();selectQuest(2)
 for(const i of [2,3,0]){player.copy(doors[i].p);action()}
 check(life.done[2],'story')
 writeSave(1)
 const a=JSON.parse(localStorage['jiading.slot1'])
 validate(a);check(a.life.medals[7],'badge')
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

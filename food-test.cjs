const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=async()=>{
 await clipsReady;await guns.ready
 active=begun=true;reset();$('home').hidden=$('hud').hidden=true
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 time=120;lighting(player,time,0);field.step(.01)
 life.bag=['饭团','饭团','牛奶','面包','珍珠奶茶','手枪'];life.pockets=[];life.visited=[1,2,3];life.hp=32
 const key=i=>onkeydown({code:'Digit'+i,preventDefault(){}})
 const click=()=>$('world').dispatchEvent(new MouseEvent('mousedown',{button:0}))
 key(1);time+=10;handoff.sample(false);hud()
 check(handoff.held?.name==='饭团'&&life.bag.length===6&&life.hp===32,'premature eat')
 check($('hints').textContent.includes('吃饭团'),'hint')
 key(1);check(!handoff.held&&life.bag.length===6,'put away')
 key(2);key(5);check(!handoff.held&&weapon===1,'switch')
 key(1);click();click();check(!weapon&&life.hp===100&&life.bag.length===5&&!punch&&!firing,'eat once')
 for(let i=2;i<=4;i++){key(i);const n=life.bag.length;check(handoff.held,'select '+i);click();check(life.bag.length===n-1,'consume '+i)}
 key(1);time+=4;handoff.sample(false);hero.pose(0,0);camera(.1);handoff.draw(hero,s);r.render(s,c);handoff.finish()
 return 'hold toggle switch left-click no-attack consumption OK'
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
 
 await p.screenshot({path:'预览/手持饭团.jpg',quality:90})
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

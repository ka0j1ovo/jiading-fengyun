const pw=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
const extra=`

window.checkDispatch=()=>{
 const ok=(v,n)=>{if(!v)throw Error(n)}
 reset();active=begun=true
 room=0;inside.open(0);inside.avatar.root.position.set(5.21,0,5.42);life.bag=['旧瓶'];life.pockets=[]
 indoorTargets().E.run();$('pack').querySelector('[data-i="0"]').click();ok(life.locker.length,'locker')
 $('pack').querySelector('[data-i="10"]').click();ok(!life.locker.length,'retrieve');pack.key('Escape');room=-1

 reset();crime(4);wanted(.05);ok(!live.watching,'no report under five')
 reset();active=begun=true

 c.position.set(129,2,39);c.lookAt(129,1,5);c.updateProjectionMatrix()
 crime(5);wanted(.02)
 ok(cops.every(o=>o.v.root.visible&&patrol.unseen(o.v.root.position)),'offscreen dispatch')
 const u=cops[0],p=u.v.root.position
 ok(blocked(p.x,p.z,.2),'collision')
 p.set(129,0,14);heat=0;wanted(.02);ok(u.v.root.visible,'visible withdrawal')
 p.set(129,0,90);wanted(.02);ok(!u.v.root.visible,'out of sight')
 reset();crime(5);wanted(.05)
 const gate=patrol.gates.find(o=>o.root.visible)
 ok(gate,'deployment')
 for(let j=0;j<15;j++)patrol.update(5,player,0,time,.05)
 ok(patrol.collision(gate.root.position.x,gate.root.position.z,.1)?.box,'solid gate')
 ok(live.watching,'broadcast')
 const bonus=live.finish('成功脱离');ok(bonus&&life.lastChase.peak===5&&!live.watching,'settlement')
 reset();life.hp=5;time=40;heat=4
 const original=Math.random
 try{Math.random=()=>0;returnFire({cool:0},player.clone().add(new V(0,0,9)),false,4,.1)}finally{Math.random=original}
 ok(life.hp===0&&film>0,'lethal')
 tickFilm(4);reset()
 const a=fleet[1],b=fleet[2],oldA=a.root.position.clone(),oldB=b.root.position.clone()
 a.root.position.set(63,0,30);b.root.position.set(68,0,30);a.root.visible=b.root.visible=true
 a.damage=100;b.damage=0
 for(let i=0;i<42;i++)chaos.update(.1,time,[a,b])
 ok(a.wreck&&b.wreck,'chain reaction')
 chaos.reset();a.root.position.copy(oldA);b.root.position.copy(oldB)
 reset();life.hp=100;crime(5);wanted(.035);frame(performance.now());hud()
 return 'visibility, collision, gates, report, live, lethal, chain OK'
}
window.blastScene=()=>{
 first=false;camYaw=0;pitch=.19;fleet[1].root.position.set(129,0,21);fleet[1].root.visible=true;fleet[1].damage=100
 chaos.update(1.6,time,vehicles());chaos.update(.12,time,vehicles());fx.update(.12,null,false);frame(performance.now());hud()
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

 console.log(await p.evaluate(()=>checkDispatch()))
 await p.screenshot({path:'预览/新闻航拍.jpg'})
 await p.evaluate(()=>blastScene())
 await p.screenshot({path:'预览/车辆爆炸.jpg'})
 assert.equal(errors.length,0)
 }finally{await b.close()}
})()

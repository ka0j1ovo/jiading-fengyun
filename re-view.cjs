const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=()=>{
 active=begun=true;reset()
 const step=n=>{for(let i=0;i<n*10;i++){time+=.1;director.step(.1,{p:pos(),car:riding,time,heat,race,weather:0,film});diary(.1)}}
const init=()=>{clearWorld();time=1;weather=0;player.set(-42,0,155);step(1);player.set(-42,0,95);step(1)}

const result=()=>life.re001?.result
const check=(v,msg)=>{if(!v)throw Error(msg+' '+JSON.stringify(life.re001).slice(0,235))}
const list=[]
const key=code=>onkeydown({code,preventDefault(){}})
const faceBike=(n=0)=>{const b=re.bikes[n].root.position;player.copy(b).add(pt(0,2.1));c.position.copy(player).setY(1.5);c.lookAt(b.clone().setY(.75));c.updateMatrixWorld()}

init();step(13);faceBike();key('KeyE');step(13);const v=re.bikes[0].root.position
player.copy(v).add(pt(1,5));camYaw=-.23;pitch=.22;first=false
$('home').hidden=true;$('hud').hidden=false;for(let i=0;i<2;i++)frame(performance.now())
return {q:life.re001.phase,actors:re.people.map(o=>o.p.root.position.toArray())}
}
`
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1152,height:720}}),errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e)})
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8').replaceAll('requestAnimationFrame(frame)','void 0')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const url=require('url').pathToFileURL(require('path').resolve('index.html')).href
 await p.route(url,route=>route.fulfill({contentType:'text/html',body:fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script'))}))
 await p.goto(url)
 console.log(await p.evaluate(()=>recheck()))
 await p.screenshot({path:'预览/认错车.jpg'})
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

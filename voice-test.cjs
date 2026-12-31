const pw=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
const extra=`

window.probe=async()=>{
 reset();active=begun=true
 const a=folks[0],b=folks[1]
 for(const [i,o] of [a,b].entries()){
  o.p.root.visible=true;o.p.root.position.set(128+2*i,0,29);o.down=0;o.offDuty=false;o.angry=0
 }
 c.position.set(129,2.35,36);c.lookAt(129,1,29);c.updateMatrixWorld()
 const speakers=new Set(),tones=[]
 const test=npcVoices([a,b],dist,()=>false,(id,ch,v)=>tones.push([id,ch,v]))
 const original=Math.random
 try{
  Math.random=()=>.23
  for(let i=0;i<150;i++){test.step(.05,null,player,true,false,false);if(!$('speech').hidden)speakers.add($('speaker').textContent)}
 }finally{Math.random=original}
 if(speakers.size!==2||tones.length<8)throw Error('dialogue '+[...speakers]+' '+tones.length)
 const ac=new OfflineAudioContext(1,24000,24000)
 syllable(ac,2,'好',.6)
 const wave=(await ac.startRendering()).getChannelData(0)
 const peak=Math.max(...wave)
 if(!(peak>.005&&peak<1))throw Error('audio '+peak)
 test.chat(a,'小橘今天吃过几顿了？')
 for(let i=0;i<22;i++)test.step(.05,null,player,true,false,false)
 around(.01,[]);r.render(s,c);hud();bagUI()
 return [[...speakers],tones.length,peak]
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
 await p.screenshot({path:'预览/人物气泡.jpg'})


 assert.equal(errors.length,0)
 }finally{await b.close()}
})()





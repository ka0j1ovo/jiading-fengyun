const fs=require('fs'),pw=require('playwright-core'),assert=require('node:assert/strict')
const extra=`
window.recheck=()=>{
 active=begun=true;reset()
 $('home').hidden=true;$('hud').hidden=false
 window.sceneUI=mode=>{
 const car=mode!=='walk'
 riding=car?own:null;weapon=car?0:1;heat=mode==='chase'?5:0;marker=mode==='nav'?pt(32,88):null
 hud();bagUI();$('aim').hidden=car
 $('tip').innerHTML='<kbd>E</kbd> 核对车辆信息<br><kbd>F</kbd> 骑走'
 $('extra').textContent='珍珠奶茶　60 s'
 $('toast').textContent='发现新的线索，按 E 与失主交谈'
 $('result').hidden=mode!=='report'
 $('result').innerHTML='<b>已被逮捕　A　645 分</b><br>5 星　125 秒　极速 120 km/h<br>换车 2　破障 1　爆车 0　坍塌 0<br>徒步 123 m　奖金 ¥0　最佳 645'
 $('feed').hidden=$('bulletin').hidden=mode!=='chase'
 $('bulletin').innerHTML='<b>校园快讯</b>　五星追捕<br>地面警车正在展开拦截。'
 $('reLine').hidden=false;$('reLine').textContent='周子航：同学！帮我拦一下前面那个骑电动车的！'
 hudBox.clear();hudBox.notify([{id:66,name:'嘉定福尔摩斯',group:'奇遇',hint:'在真相揭晓前发现车牌不符'}]);hudBox.next(.01)
 hudBox.arrange()
 }
 window.measureUI=()=>{
 hudBox.arrange()
 const blocked=[]
 const nodes=['tip','radar','pack','trophy','toast','speed','result','feed','bulletin','extra','wanted','reLine','hints','aim','goal','zone','cash'].map(id=>[id,$(id).getBoundingClientRect()]).filter(([id,b])=>b.width&&b.height&&getComputedStyle($(id)).visibility!=='hidden')
 nodes.forEach(([id,a],i)=>{
 if(a.left<-.1||a.top<-.1||a.right>innerWidth+.1||a.bottom>innerHeight+.1)blocked.push('edge '+id)
 for(const [name,b] of nodes.slice(i+1))if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)blocked.push([id,name])
 })
 return blocked
 }
 return 'HUD ready'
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
 for(const [width,height] of [[1920,1080],[1366,768],[1152,720],[1024,576],[800,600],[720,405],[640,360],[1536,640]]){
 await p.setViewportSize({width,height})
 for(const mode of ['walk','report','chase','nav']){
 await p.evaluate(m=>sceneUI(m),mode)
 await p.waitForTimeout(250)
 const hits=await p.evaluate(()=>measureUI())
 if(hits.length){console.log(width,mode,hits);errors.push(hits)}
 if(width===800&&mode==='report')await p.evaluate(()=>{
 const keyStyle=getComputedStyle(document.querySelector('#tip kbd'))
 if(keyStyle.boxShadow!=='none'||keyStyle.textShadow!=='none'||keyStyle.filter!=='none')throw Error('shadow')
 const rect=id=>document.getElementById(id).getBoundingClientRect()
 if(rect('energyBar').top<rect('hpTrack').bottom||rect('energyBar').bottom>rect('cash').bottom+1)throw Error('stamina')
 const css=id=>getComputedStyle(document.getElementById(id))
 if(css('wanted').webkitTextStrokeWidth!=='1.7px'||css('wanted').backgroundColor!=='rgba(0, 0, 0, 0.15)')throw Error('wanted changed')
 if(css('tip').webkitTextStrokeWidth!=='0px'||css('tip').backgroundColor!=='rgba(0, 0, 0, 0)')throw Error('tip')
 if(getComputedStyle(document.querySelector('#tip kbd')).backgroundColor!=='rgb(255, 226, 74)')throw Error('keycap')
 if(!getComputedStyle(document.querySelector('.pocket')).backgroundImage.startsWith('linear-gradient')||!getComputedStyle(document.querySelector('.pocket')).clipPath.startsWith('polygon'))throw Error('slots')
 })
 if([800,1152,640].includes(width)&&['chase','report','walk'].includes(mode))await p.screenshot({path:'预览/布局'+width+mode+'.jpg'})
 }}
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

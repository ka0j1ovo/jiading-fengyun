const {chromium}=require('playwright-core')
;(async()=>{const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{let p=await b.newPage()
await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
await p.click('#start')
for(let [width,height] of [[1366,768],[1120,710],[800,600]]){
 await p.setViewportSize({width,height})
 console.log(width,await p.evaluate(()=>{
 const $=x=>document.getElementById(x)
 $('result').hidden=false;$('result').innerHTML='<b>已被逮捕　A　645 分</b><br>5 星　125 秒　极速 120 km/h<br>换车 2　破障 1　爆车 0　坍塌 0<br>徒步 123 m　奖金 ¥0　最佳 645'
 $('trophy').textContent='🏆 拘留记录 · 再来一次';$('trophy').style.opacity=1
 const box=x=>$(x).getBoundingClientRect()
 return ['goal','quick','result','trophy','tip','speed'].map(x=>[x,...['left','top','bottom'].map(k=>Math.round(box(x)[k]))])
 }))
 if(width===1120)await p.screenshot({path:'预览/右侧结算.jpg'})
}
}finally{await b.close()}})()


const {chromium}=require('playwright-core')
;(async()=>{const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{let p=await b.newPage()
await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
await p.evaluate(()=>document.querySelector('#load').hidden=false)
await p.click('#help')
for(let [width,height] of [[1120,528],[1536,720],[960,450],[768,360],[390,820]]){
 await p.setViewportSize({width,height})
 for(const tab of ['prefs','binds']){
 await p.click('#'+tab)
 console.log(width,tab,await p.evaluate(()=>{
 const rect=id=>document.querySelector('#'+id).getBoundingClientRect()
 const m=rect('panel'),d=rect('controls'),foot=rect('credits')
 return [m.top,d.top,foot.top-Math.max(d.bottom,m.bottom),Math.max(d.left-m.right,d.top-m.bottom),d.bottom-document.querySelector('#controls > div:not([hidden])').getBoundingClientRect().bottom].map(Math.round)
 }))
 if(width===1120&&tab==='prefs')await p.screenshot({path:'预览/首页设置.jpg'})
 }
}
}finally{await b.close()}})()


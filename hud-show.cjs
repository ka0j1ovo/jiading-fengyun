const pw=require('playwright-core')
;(async()=>{
const b=await pw.chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:960}})
p.on('pageerror',console.error)
await p.goto(require('url').pathToFileURL(require('path').resolve('预览/五套界面.html')).href)
await p.waitForTimeout(300)
console.log(await p.locator('#game').boundingBox())
for(let i=0;i<5;i++){
 await p.keyboard.press(String(i+1))
 await p.locator('#states button').nth(1).click()
 await p.locator('#game').screenshot({path:'预览/HUD-'+'ABCDE'[i]+'.jpg',quality:94})
 for(let j=0;j<6;j++){
 if(j===3)await p.click('#zoom')
 await p.locator('#states button').nth(j%3).click()
 const bad=await p.evaluate(()=>{const r=game.getBoundingClientRect();return [...game.children].filter(e=>{const b=e.getBoundingClientRect();return b.left<r.left||b.bottom>r.bottom||b.right>r.right||b.top<r.top}).map(e=>e.className)})
 if(bad.length)console.log(i,j,bad)
 const overlaps=await p.evaluate(()=>{const bad=[],els=[...game.children];for(const [i,a] of els.entries())for(const b of els.slice(i+1)){
 const x=a.getBoundingClientRect(),y=b.getBoundingClientRect()
 if(Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>2&&Math.min(x.right,y.right)-Math.max(x.left,y.left)>2)bad.push([a.className,b.className])
 }return bad})
 if(overlaps.length)console.log(i,j,overlaps)
 if(j===5)await p.click('#zoom')
 }
}
}finally{await b.close()}
})()

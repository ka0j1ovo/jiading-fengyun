const pw=require('playwright-core'),assert=require('node:assert')
;(async()=>{
const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1100,height:660}});p.setDefaultTimeout(6500)
 p.on('pageerror',e=>console.log(e.message))
 await p.context().setOffline(true)
 await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 await p.click('#start');await p.keyboard.press('m');await p.click('[data-tab="3"]')
 console.log(await p.innerText('#destinations'))
 await p.click('#destinations button:has-text("田径场东侧")')
 await p.waitForTimeout(700);console.log(await p.innerText('#goal'))
 await p.keyboard.press('Escape');await p.waitForSelector('#home')
 await p.evaluate(()=>{let a=JSON.parse(localStorage['jiading.slot']);a.player=[118,0,28];localStorage['jiading.slot']=JSON.stringify(a)})
 await p.click('#load');await p.waitForTimeout(650);console.log(await p.innerText('#tip'))
 const got=p.waitForEvent('download');await p.keyboard.press('k');console.log((await got).suggestedFilename())
 await p.keyboard.press('m');await p.waitForTimeout(500);await p.screenshot({path:'预览/校园地图.jpg'})
}finally{await b.close()}
})()

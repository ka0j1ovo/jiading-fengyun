const pw=require('playwright-core'),assert=require('node:assert')
;(async()=>{
const b=await pw.chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1100,height:660}});p.setDefaultTimeout(7000)
 const errors=[]
 p.on('console',x=>{if(x.type()==='error'){console.log(x.text().slice(-400));errors.push(x.text())}});p.on('pageerror',e=>{console.log(e.message);errors.push(e)})
 await p.context().setOffline(true)
 await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 const snap=async n=>{await p.waitForTimeout(650);await p.screenshot({path:'预览/'+n+'.jpg'})}
 const press=k=>p.keyboard.press(k)
 await snap('封面');await p.click('#start');await snap('步行')
 console.log(await p.innerText('#tip'))
 await press('Space');await p.waitForTimeout(900);await press('f');await press('g');await p.keyboard.down('w');await p.waitForTimeout(2300);await p.keyboard.up('w');await snap('驾驶');await press('c');await snap('座舱');await press('c')
 console.log(await p.innerText('#speed'),await p.innerText('#goal'))
 await press('m');await snap('校园地图');await p.locator('#radar').click({position:{x:180,y:166}})
 await press('r');await press('f');await p.waitForTimeout(500);console.log(await p.innerText('#tip'))
 await press('Escape');await p.waitForSelector('#home');await p.click('#start');await p.waitForSelector('#hud');assert.equal(errors.length,0);console.log('ok')
}finally{await b.close()}
})()




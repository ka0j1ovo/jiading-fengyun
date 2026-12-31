const pw=require('playwright-core')
;(async()=>{
const b=await pw.chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage({viewport:{width:1600,height:900}})
await p.goto(require('url').pathToFileURL(require('path').resolve('预览/原位字样对比.html')).href)
await p.keyboard.press('h')
for(let i=0;i<6;i++){
 await p.keyboard.press(String(i))
 console.log(i,await p.evaluate(()=>['radar','pack','cash','zone','tip','reLine'].map(id=>{let e=document.getElementById(id),r=e.getBoundingClientRect();return [r.x,r.y].map(Math.round).join(',')}).join(' ')))
 await p.screenshot({path:'预览/原位'+i+'.jpg',quality:95})
}
await p.setViewportSize({width:860,height:870})
await p.setContent('<body style="margin:0;background:#fafafa;font:16px Microsoft Yahei"><div id="list"></div></body>')
await p.evaluate(async files=>{for(const [i,src] of files.entries()){
const img=new Image();img.src=src;await img.decode()
const c=document.createElement('canvas');c.width=860;c.height=145
const x=c.getContext('2d');x.fillStyle='#163745';x.font='bold 17px Microsoft Yahei';x.fillText(['原版','01','02','03','04','05'][i],12,76)
x.drawImage(img,14,3,290,100,64,21,290,100)
x.drawImage(img,546,691,490,114,357,13,490,114)
list.append(c);c.style.display='block'
}},Array.from({length:6},(_,i)=>'data:image/jpeg;base64,'+require('fs').readFileSync('预览/原位'+i+'.jpg','base64')))
await p.screenshot({path:'预览/原位对照.jpg',quality:97})
}finally{await b.close()}
})()

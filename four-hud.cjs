const pw=require('playwright-core'),fs=require('fs')
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true})
 try{
 const p=await b.newPage({viewport:{width:1440,height:938}})
 p.on('pageerror',console.error)
 await p.goto(require('url').pathToFileURL(require('path').resolve('预览/四款HUD.html')).href)
 await p.waitForFunction(()=>window.ready)
 for(let l of [1,0])for(let i=0;i<4;i++)for(let m of [0,2,1]){
 const issues=await p.evaluate(([i,l,m])=>{
 set(i,l,m)
 const a=['cash','tip','hints','zone','pack','radar','reLine','wanted'].map(id=>[id,d.getElementById(id).getBoundingClientRect()]).filter(([id,r])=>r.width&&r.height)
 const bad=[]
 for(let [j,[id,r]] of a.entries()){
 if(r.right>1600||r.left<0||r.bottom>900||r.top<0)bad.push(id)
 for(const [id2,t] of a.slice(j+1))if(Math.min(r.right,t.right)>Math.max(r.left,t.left)+1&&Math.min(r.bottom,t.bottom)>Math.max(r.top,t.top)+1)bad.push([id,id2])
 }
 return bad
 },[i,l,m])
 if(issues.length)console.log(i,l,m,issues)
 if(m===1)await p.locator('iframe').screenshot({path:'预览/'+(l?'参考':'原位版')+(i+1)+'.jpg',quality:95})
 }
 await p.setViewportSize({width:1440,height:900})
 await p.setContent('<body style="margin:0;background:#f3f6f7"><canvas width="1440" height="900"></canvas></body>')
 for(const kind of ['参考','原位版']){
 await p.evaluate(async files=>{
 const g=document.querySelector('canvas').getContext('2d')
 for(let [i,f] of files.entries()){
 const img=new Image;img.src=f;await img.decode()
 const x=i%2*720,y=Math.floor(i/2)*450
 g.fillStyle='#f3f6f7';g.fillRect(x,y,720,450);g.fillStyle='#142e37';g.font='600 18px Segoe UI';g.fillText(['01    OpenCity','02    BILIBILI THEFT AUTO','03    Run','04    GTA VI    /    Concept'][i],x+12,y+31)
 g.drawImage(img,x+10,y+46,700,394)
 }
 },[1,2,3,4].map(i=>'data:image/jpeg;base64,'+fs.readFileSync('预览/'+kind+i+'.jpg','base64')))
 await p.screenshot({path:'预览/'+kind+'总览.jpg',quality:97})
 }
 }finally{await b.close()}
})()

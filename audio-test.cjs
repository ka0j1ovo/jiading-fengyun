const pw=require('playwright-core'),assert=require('node:assert/strict')
const js=require('esbuild').buildSync({stdin:{contents:`
import {loadFoley,sample} from './foley.js'
import clips from './kenney/foley/clips.json'
window.checkSamples=async()=>{
 const ctx=new OfflineAudioContext(2,48000,48000)
 await loadFoley(ctx,ctx.destination)
 const ok=Object.keys(clips).filter(key=>sample(key,.15)).length
 const out=await ctx.startRendering()
 return [ok,out.getChannelData(0).some(x=>Math.abs(x)>.001)]
}
import {ambience} from './sound.js'
window.measure=async(x,occluded,room,traffic)=>{
 const ctx=new OfflineAudioContext(2,24000,24000),audio=ambience(ctx)
 await audio.space.ready
 audio.levels(1,room>=0,false,0,traffic,0)
 audio.space.update(1,room,{x:0,z:0},0,[{v:{root:{position:{x,z:0},visible:true}}}],1,()=>occluded,[],audio.hit)
 const out=await ctx.startRendering()
 return [0,1].map(i=>Math.sqrt(out.getChannelData(i).slice(14000).reduce((s,x)=>s+x*x,0)/10000))
}`,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
const b=await pw.chromium.launch({channel:'msedge',headless:true})
try{
 const p=await b.newPage();await p.context().setOffline(true);await p.addScriptTag({content:js})
 assert.deepEqual(await p.evaluate(()=>checkSamples()),[9,true]);console.log('9 CC0 samples decoded and rendered')
 const check=(...args)=>p.evaluate(a=>window.measure(...a),args)
 const right=await check(6,false,-1,1),left=await check(-6,false,-1,1),far=await check(40,false,-1,1),wall=await check(6,true,-1,1),inside=await check(6,false,2,1),off=await check(6,false,-1,0)
 console.log({right,left,far,wall,inside,off})
 assert(right[1]>right[0]*3&&left[0]>left[1]*3)
 for(let q of [far,wall,inside,off])assert(q[1]<right[1]*.7)
 assert(off[1]<.001)
 await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 await p.click('#help')
 await p.selectOption('#hintMode','never');await p.locator('#trafficVol').press('Home')
 await p.reload()
 assert.equal(await p.inputValue('#hintMode'),'never');assert.equal(await p.inputValue('#trafficVol'),'0')
 console.log('settings OK')
}finally{await b.close()}
})()

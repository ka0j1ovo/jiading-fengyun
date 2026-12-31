const fs=require('fs'),pw=require('playwright-core')
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true})
 try{
 const p=await b.newPage()
 for(const id of [184412,182794,162261,475780,536773,882916]){
 const {str,duration,peak,rms,graph}=await p.evaluate(async raw=>{
  const c=new OfflineAudioContext(1,1,24000)
  const buf=await c.decodeAudioData(Uint8Array.from(atob(raw),v=>v.charCodeAt()).buffer)
  const a=buf.getChannelData(0),x=new Int16Array(a.length)
  let peak=0,sum=0,graph='',total=0
  for(let i=0;i<a.length;i++){
   x[i]=Math.min(32767,Math.max(-32767,a[i]*32767));peak=Math.max(peak,Math.abs(a[i]))
   sum+=a[i]**2;total+=a[i]**2
   if((i+1)%2400===0){graph+=' .:-=+*#%@'[Math.max(0,Math.floor(9+Math.log10(sum/2400+1e-12)*1.4))];sum=0}
  }
  const bytes=new Uint8Array(x.buffer)
  let str=''
  for(let i=0;i<bytes.length;i+=16384)str+=String.fromCharCode(...bytes.subarray(i,i+16384))
  return {str:btoa(str),duration:buf.duration,peak,rms:Math.sqrt(total/a.length),graph}
 },fs.readFileSync('reports/'+id+'.mp3','base64'))
 console.log(id,duration.toFixed(2),peak.toFixed(3),rms.toFixed(3),graph)
 fs.writeFileSync('reports/'+id+'.pcm',Buffer.from(str,'base64'))
 }
 }finally{await b.close()}
})()

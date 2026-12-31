const fs=require('fs'),pw=require('playwright-core')
;(async()=>{
 const b=await pw.chromium.launch({channel:'msedge',headless:true})
 try{
 const page=await b.newPage(),raw=fs.readFileSync('crash.pack'),n=raw.readUInt32LE(4)
 const keys=['crumple_hard','crumple_mid','crumple_soft','hit_post','hit_tree_mid','window_burst','window_crack','hit_bush','bounce_small','hit_ground_soft']
 const result=await page.evaluate(async({sound,at,keys,wind,road})=>{
 const ctx=new OfflineAudioContext(1,1,48000)
 const decode=s=>ctx.decodeAudioData(Uint8Array.from(atob(s),c=>c.charCodeAt()).buffer)
 const data=await decode(sound),out={}
 function encode(key,buf,start,len,loop=false){
  const count=Math.floor(len/2),bytes=new Uint8Array(44+count*2),dv=new DataView(bytes.buffer)
  const write=(i,t)=>bytes.set(new TextEncoder().encode(t),i)
  write(0,'RIFF');write(8,'WAVEfmt ');write(36,'data')
  for(const [i,v] of [[4,bytes.length-8],[16,16],[24,24000],[28,48000],[40,count*2]])dv.setUint32(i,v,true)
  for(const [i,v] of [[20,1],[22,1],[32,2],[34,16]])dv.setUint16(i,v,true)
  const a=buf.getChannelData(0),f=loop?12000:0
  const samples=new Float32Array(count)
  let peak=0
  for(let i=0;i<count;i++){
   const j=start+i*2
   let x=(a[j]+a[j+1])*.5
   if(i<f)x=x*i/f+a[j+count*2]*(1-i/f)
   if(!loop)x*=Math.min(1,i/50,(count-i)/750)
   samples[i]=x;peak=Math.max(peak,Math.abs(x))
  }
  if(!(peak>.0001))throw Error(key)
  for(let i=0;i<count;i++)dv.setInt16(44+i*2,samples[i]*28600/peak,true)
  let str=''
  for(let i=0;i<bytes.length;i+=16384)str+=String.fromCharCode(...bytes.subarray(i,i+16384))
  out[key]=btoa(str)
 }
 for(const k of keys)for(let i=0;i<2;i++)encode(k+i,data,...at[k][i])
 for(const [k,x] of [['wind',wind],['gravel',road]]){
  const buf=await decode(x)
  encode(k,buf,48000,Math.min(5*48000,buf.length-80000),true)
 }
 return out
 },{sound:raw.subarray(n+8).toString('base64'),keys,at:JSON.parse(raw.subarray(8,n+8)).meta.at,wind:fs.readFileSync('wind_desert.mp3','base64'),road:fs.readFileSync('tires_gravel.mp3','base64')})
 for(let i=0;i<6;i++)result['engine'+i]=fs.readFileSync('loop_'+(i?i+'_':'')+'0.wav','base64')
 for(let i=0;i<4;i++)result['pavement'+i]=fs.readFileSync('step-hard-'+i+'.wav','base64')
 result.mechanism=fs.readFileSync('springyspringo-pump.wav','base64')
 fs.writeFileSync('world.json',JSON.stringify(result));console.log(Object.keys(result).length)
 }finally{await b.close()}
})()

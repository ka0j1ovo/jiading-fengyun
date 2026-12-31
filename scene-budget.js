import {T,s,r,sun,c,$,V,clamp} from './campus.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Sample a compact original sky probe once. Three prefilters it for rough surfaces.
function environment(){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256
 const g=canvas.getContext('2d'),sky=g.createLinearGradient(0,0,0,256)
 for(const [stop,color] of [[0,'#497dac'],[.36,'#bddafe'],[.49,'#fff6dc'],[.53,'#798685'],[1,'#4d594d']])sky.addColorStop(stop,color)
 g.fillStyle=sky;g.fillRect(0,0,512,256)
 for(let x=0;x<512;x+=16){
  const h=5+Math.abs(Math.sin(x*3))*17
  g.fillStyle=x%48?'#546474':'#9c8469';g.fillRect(x,138-h,15,h)
  g.fillStyle='#b9d0de';for(let y=140-h;y<137;y+=5)g.fillRect(x+1,y,12,1)
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 map.mapping=T.EquirectangularReflectionMapping;s.environment=map
}
const lodMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.53,metalness:.21})
const box=new T.BoxGeometry().toNonIndexed()
function proxy(v,far){
 const parts=[]
 function part(x,y,z,w,h,d,color){
  const geo=box.clone().scale(w,h,d).translate(x,y,z),rgb=new Float32Array(108)
  for(let i=0;i<108;i+=3)color.toArray(rgb,i)
  geo.setAttribute('color',new T.BufferAttribute(rgb,3));parts.push(geo)
 }
 const paint=v.body.children[0].material.color,dark=new T.Color(0x152330)
 part(0,.64,0,1.87,.69,4.18,paint)
 part(0,v.bus?1.59:1.19,.15,1.61,v.bus?1.27:.48,v.bus?4.34:2.23,dark)
 if(!far){
  part(0,v.bus?2.24:1.46,.15,1.56,.095,v.bus?4.41:1.94,paint)
  for(const side of [-1,1]){
   for(const z of [-1.3,1.3])part(.86*side,.34,z,.26,.67,.66,dark)
   part(.61*side,.82,-2.1,.44,.13,.06,new T.Color(0xfffbd2))
   part(.61*side,.77,2.1,.45,.16,.06,new T.Color(0xf53022))
  }
 }
 const mesh=new T.Mesh(mergeGeometries(parts),lodMaterial)
 mesh.castShadow=!far;mesh.receiveShadow=true
 for(const part of parts)part.dispose()
 return mesh
}
function vehicleDetail(v,d){
 if(!v.hinges||v.bike||v.air||!v.root.visible)return
 const next=v.wreck||v.burning?0:d>110?2:d>55?1:0
 if(!v.lods&&!next)return
 const paint=v.body.children[0].material.color.getHex()
 if(v.lods&&v.lods.paint!==paint){
  v.lods.mesh.removeFromParent();v.lods.mesh.geometry.dispose();v.lods=null
  v.body.visible=true;for(const w of v.wheels)w.visible=true
 }
 if(!next&&!v.lods)return
 if(v.lods?.tier===next)return
 if(v.lods){v.lods.mesh.removeFromParent();v.lods.mesh.geometry.dispose();v.lods=null}
 v.body.visible=!next
 for(const w of v.wheels)w.visible=!next
 if(next){
  const mesh=proxy(v,next===2)
  v.root.add(mesh);v.lods={mesh,tier:next,paint}
 }
}
export function sceneBudget(read,save){
 environment()
 const meter=$('frameStats'),samples=[],view=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere(new V(),2)
 let quality=1,elapsed=0,tick=0,calls=0,ratio=0
 for(const [id,fallback] of Object.entries({resolution:100,shakeScale:100,swayScale:100,speedZoom:100,autoBudget:1,showFPS:0})){
  const el=$(id),flag=el.type==='checkbox'
  if(flag)el.checked=read(id,String(fallback))==='1'
  else el.value=read(id,String(fallback))
  const label=()=>{if(!flag)el.previousElementSibling.textContent=el.value+'%'}
  label()
  el.oninput=()=>{label();save(id,flag?Number(el.checked):el.value);if(id==='resolution')resize();if(!active())quality=1}
 }
 function active(){return $('autoBudget').checked}
 function resize(){
  const dpr=Math.min(window.devicePixelRatio||1,1.6)
  const scale=$('quality').value==='low'?.78:$('quality').value==='cinema'?Math.min(dpr,1.15):Math.min(dpr,1.5)
  const value=Math.min(4096/Math.max(innerWidth,innerHeight),scale*Number($('resolution').value)/100)
  if(value!==ratio){ratio=value;r.setPixelRatio(value)}
 }
 window.addEventListener('resize',resize)
 function step(dt,p,list,night){
  tick++;elapsed+=dt
  if(dt>0&&dt<.25){samples.push(dt);if(samples.length>90)samples.shift()}
  if(elapsed>.6){
   elapsed=0
   const median=samples.slice().sort((a,b)=>a-b)[samples.length>>1]
   if(median&&samples.length>=20&&active())quality=clamp(quality+(median>.024?-.12:median<.018?.065:0),.36,1)
   if(median)meter.textContent=Math.round(1/median)+' FPS · '+(median*1000).toFixed(1)+' ms · '+calls+' draws · '+Math.round(quality*100)+'%'
  }
  meter.hidden=!$('showFPS').checked
  view.setFromProjectionMatrix(matrix.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
  for(const v of list)vehicleDetail(v,p.distanceTo(v.root.position)/(quality*.4+.6))
  s.environmentIntensity=(.12+.43*(1-night))*($('quality').value==='low'?.45:1)
 }
 function interval(o,d){
  if(d<23||o.angry||o.stun||o.down||o.pause||o.dodge||o.scripted)return 1
  sphere.center.copy(o.p.root.position)
  const on=view.intersectsSphere(sphere)
  return Math.min(12,Math.ceil((d>85?7:d>48?on?3:5:on?1:3)/quality))
 }
 function shadow(p,speed){
  const cam=sun.shadow.camera,span=speed>15?91:speed>4?72:56
  if(cam.right!==span){Object.assign(cam,{left:-span,right:span,top:span,bottom:-span});cam.updateProjectionMatrix()}
  const texel=2*span/sun.shadow.mapSize.x
  const x=Math.round(p.x/texel)*texel-p.x,z=Math.round(p.z/texel)*texel-p.z
  sun.position.x+=x;sun.position.z+=z;sun.target.position.x+=x;sun.target.position.z+=z
 }
 return {step,resize,interval,shadow,measure(){calls=r.info.render.calls},get quality(){return quality},
 get shake(){return +$('shakeScale').value/100},get sway(){return +$('swayScale').value/100},get zoom(){return +$('speedZoom').value/100}}
}

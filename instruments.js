import {T,r,s,$} from './campus.js'
import {block,group} from './actors.js'

function panel(parent,map,x,y,z,width,height){
 const screen=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,toneMapped:false}))
 screen.position.set(x,y,z);parent.add(screen)
 return screen
}
function cluster(dash){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=136
 const g=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 block(dash,0,-.215,-.51,.229,.123,.029,0x101a21,.014)
 panel(dash,map,0,-.193,-.489,.21,.056)
 let prev=''
 return car=>{
  const speed=Math.round(Math.abs(car.speed)*3.6),gear=car.speed<-.1?'R':speed?'D'+(1+Math.floor(speed/25.2)):'N'
  const health=100-(car.damage||0),key=[speed,gear,health].join('/')
  if(key===prev)return
  prev=key
  g.fillStyle='#0a141d';g.fillRect(0,0,512,136)
  g.textAlign='center';g.fillStyle='#ffba52';g.font='bold 44px Arial';g.fillText(gear,76,90)
  g.fillStyle='#efffff';g.font='bold 78px Arial';g.fillText(speed,252,93)
  g.fillStyle='#96b5bf';g.font='bold 22px Arial';g.fillText('KM/H',252,121)
  g.fillStyle=health<30?'#ff6846':'#88eacb';g.font='bold 32px Arial';g.fillText(health+'%',430,89)
  for(let i=0;i<32;i++){
   g.fillStyle=i>speed/4?'#223541':i>24?'#ff8438':'#55ecd9'
   g.fillRect(16+i*15,8,12,8)
  }
  map.needsUpdate=true
 }
}
export function instruments(dash,wheel){
 const display=cluster(dash)
 const rear=new T.PerspectiveCamera(29,3.8,.15,145)
 const buffer=new T.WebGLRenderTarget(380,100,{depthBuffer:true})
 buffer.texture.repeat.x=-1;buffer.texture.offset.x=1
 block(dash,0,.276,-.57,.025,.104,.025,0x14181f)
 block(dash,0,.223,-.552,.252,.077,.021,0x10161e)
 panel(dash,buffer.texture,0,.223,-.54,.236,.062)
 const blades=[-.32,.10].map(x=>{
  const pivot=group(dash,x,-.314,-.65)
  block(pivot,0,.137,0,.006,.274,.009,0x21272c)
  block(pivot,0,.319,0,.009,.291,.012,0x151a22)
  return pivot
 })
 dash.traverse(m=>m.castShadow=false)
 let previous=null,nextRender=0
 return (v,weather,time)=>{
  if(dash.visible!==!!v)document.body.classList.toggle('cockpit',!!v)
  dash.visible=!!v
  if(!v){previous=null;return}
  display(v)
  wheel.rotation.z=-(v.steer||0)*1.6
  for(const w of blades){
   w.visible=weather===1
   w.rotation.z=-1.51+1.56*(.5-.5*Math.cos(time*5.3))
  }
  const now=performance.now()
  if(v===previous&&now<nextRender)return
  previous=v;nextRender=now+($('quality').value==='low'?180:85)
  rear.position.copy(v.root.position);rear.position.y+=1.54
  rear.rotation.set(-.055,Math.PI-v.yaw,0,'YXZ')
  const visible=v.root.visible,old=r.getRenderTarget(),auto=r.shadowMap.autoUpdate
  try{
   dash.visible=false;v.root.visible=false;r.shadowMap.autoUpdate=false
   r.setRenderTarget(buffer);r.render(s,rear)
  }finally{
   r.setRenderTarget(old);r.shadowMap.autoUpdate=auto
   dash.visible=true;v.root.visible=visible
  }
 }
}


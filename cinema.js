import {FXAAPass} from 'three/addons/postprocessing/FXAAPass.js'
// Three.js r180 addons, MIT license bundled by build.cjs.
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js'
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {Vector2} from 'three'
export function cinema(renderer,scene,camera){
 let composer,ao,bloom,width,height,ratio
 const size=new Vector2()
 function dispose(){
  if(!composer)return
  for(const pass of composer.passes)pass.dispose()
  composer.dispose();composer=null
 }
 function draw(dt,night){
  renderer.getSize(size)
  if(!composer){
   composer=new EffectComposer(renderer)
   composer.addPass(new RenderPass(scene,camera))
   ao=new GTAOPass(scene,camera,512,512,{}, {radius:1.25,thickness:.45,samples:8})
   ao.blendIntensity=.53
   // Exclude transparent rain, light sprites and footprints from the depth pass.
   const normalPass=ao.render.bind(ao)
   ao.render=(...args)=>{
    const skip=[]
    scene.traverseVisible(o=>{if(o.userData.noAO||(o.material?.transparent&&!o.material.depthWrite))skip.push(o)})
    for(const o of skip)o.visible=false
    try{normalPass(...args)}finally{for(const o of skip)o.visible=true}
   }
   bloom=new UnrealBloomPass(size,.24,.45,1.08)
   composer.addPass(ao);composer.addPass(bloom);composer.addPass(new OutputPass());composer.addPass(new FXAAPass())
   width=height=0
  }
  if(ratio!==renderer.getPixelRatio()){ratio=renderer.getPixelRatio();composer.setPixelRatio(ratio)}
  if(width!==size.x||height!==size.y){
   width=size.x;height=size.y;composer.setSize(width,height)
  }
  bloom.strength=.18+.23*night
  composer.render(dt)
 }
 return {draw,dispose}
}

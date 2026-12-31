// Rebuild the embedded GLB from the original local tailor geometry. Run with Node.
const fs=require('node:fs'),esbuild=require('esbuild')
const source=fs.readFileSync('actors.js','utf8').replace("import {T,s,V,pi} from './campus.js'","import * as T from 'three';const s=new T.Scene(),V=T.Vector3,pi=Math.PI")
const entry=source+`
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
globalThis.FileReader=class{async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend?.()}}
const actor=student(),bones=actor.skeleton.bones
actor.root.name='Jiading'
bones.forEach((b,i)=>b.name='JD_'+i)
const sets=[[],[]]
bones.forEach((b,i)=>{
 for(const m of b.children.slice())if(m.isMesh){
  const g=m.geometry.clone().applyMatrix4(m.matrixWorld),n=g.attributes.position.count
  const indices=new Uint16Array(n*4),weights=new Float32Array(n*4)
  for(let j=0;j<n;j++){
   indices[j*4]=i;weights[j*4]=1
   if(actor.joints.some(k=>k.knee===b||k.elbow===b)){
    const blend=.38*Math.max(0,1-Math.abs(m.geometry.attributes.position.getY(j))/.09)
    indices[j*4+1]=bones.indexOf(b.parent);weights[j*4]-=blend;weights[j*4+1]=blend
   }
  }
  g.setAttribute('skinIndex',new T.BufferAttribute(indices,4))
  g.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
  sets[+m.userData.coat].push(g);b.remove(m)
 }
})
sets.forEach((parts,i)=>{
 const m=new T.SkinnedMesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.8}))
 m.name=i?'Coat':'Student';actor.root.add(m);m.bind(actor.skeleton)
})
const clips=[]
for(const [name,stride,air,vertical] of [['Idle',0,0,0],['Walk',.49,0,0],['Sprint',1,0,0],['Rise',1,1,7],['Fall',1,1,-5]]){
 const times=[],frames=bones.map(()=>[])
 for(let i=0;i<=32;i++){
  const t=i*Math.PI/16;times.push(i/32)
  actor.pose(t,stride,!!air,false,t/2.75,0,0,1,0,air,vertical)
  if(name==='Idle'){actor.head.rotation.y=.047*Math.sin(t);actor.head.rotation.z=.016*Math.cos(t)}
  bones.forEach((b,j)=>frames[j].push(...b.quaternion.toArray()))
 }
 clips.push(new T.AnimationClip(name,1,bones.map((b,i)=>new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,frames[i]))))
}
bones.forEach(b=>{b.rotation.set(0,0,0);b.scale.setScalar(1)})
actor.hips.position.set(0,.94,0);actor.pack.position.setScalar(0)
new GLTFExporter().parseAsync(actor.root,{binary:true,animations:clips}).then(out=>{
 const b=Buffer.from(out);require('fs').writeFileSync('student.glb',b)
 require('fs').writeFileSync('student-data.json',JSON.stringify(b.toString('base64')))
 console.log(b.length,bones.length,clips.map(c=>c.name))
})
`
const js=esbuild.buildSync({stdin:{contents:entry,resolveDir:process.cwd()},platform:'node',bundle:true,write:false}).outputFiles[0].text
new Function('require','module',js)(require,{})

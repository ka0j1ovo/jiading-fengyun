import {T,r,s,sky,sun,ambient,surface,clamp,lamps,canvas,tex,trees} from './campus.js'

export function daylight(){
 r.toneMapping=T.ACESFilmicToneMapping
 r.toneMappingExposure=1.14
 const uniforms={day:{value:1},sunDir:{value:new T.Vector3()},dusk:{value:0},cloud:{value:0},clock:{value:0}}
 sky.material.dispose()
 sky.material=new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 ray;
 uniform vec3 sunDir;
 uniform float day,cloud,dusk,clock;
 float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 v){
 vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec3 d=normalize(ray);
 float y=clamp(d.y,0.,1.),a=max(0.,dot(d,sunDir)),h=pow(y,.45);
 vec3 horizon=mix(vec3(.13,.18,.29),vec3(.92,.94,.97),day);
 horizon=mix(horizon,vec3(1.,.57,.32),dusk*(.48+.52*a));
 vec3 col=mix(horizon,mix(vec3(.024,.045,.126),vec3(.13,.48,.84),day),h);
 vec2 uv=d.xz/(y+.105)*1.8+vec2(.009*clock,0.);
 float n=noise(uv)*.56+noise(uv*2.1)*.27+noise(uv*4.6)*.12+noise(uv*10.)*.05;
 float cl=smoothstep(.47,.74,n+cloud*.17)*smoothstep(0.,.16,y);
 col=mix(col,mix(vec3(.19,.23,.34),vec3(.99,.96,.92),day)*(1.-cloud*.52),cl*.78);
 col+=vec3(1.,.78,.47)*(pow(a,45.)*.41+smoothstep(.9994,.9998,a))*(1.-cloud);
 col+=vec3(.82,.89,1.)*(1.-day)*smoothstep(.9995,.9998,dot(d,-sunDir));
 col+=step(.997,hash(floor(d.xy*470.)))*smoothstep(.08,.28,y)*pow(1.-day,4.)*.59;
 col=mix(col,mix(vec3(.084,.11,.18),vec3(.58,.67,.74),day),cloud*(.65+.18*n));
 gl_FragColor=vec4(col,1.);}`})
 const ctx=canvas(128),grad=ctx.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#fff');grad.addColorStop(.23,'#fff7');grad.addColorStop(1,'#fff0')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const glow=tex(ctx)
 function circles(rows,size,y,color,blend){
  const m=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:glow,color,blending:blend,transparent:true,depthWrite:false}),rows.length)
  const o=new T.Object3D();o.rotation.x=-Math.PI/2
  rows.forEach(([x,,z],i)=>{o.scale.setScalar(size);o.position.set(x,y,z);o.updateMatrix();m.setMatrixAt(i,o.matrix)})
  s.add(m);return m
 }
 const pools=circles(lamps,13,.048,0xffad4c,T.AdditiveBlending)
 circles(trees.map(([x,z])=>[x,0,z]),3.4,.019,0x1a2514,T.NormalBlending).material.opacity=.51
 const lights=Array.from({length:4},()=>{
  const m=new T.Sprite(new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,color:0xffc486,depthWrite:false}))
  m.scale.setScalar(4);s.add(m);return m
 })
 const lamp=new T.PointLight(0xffd699,0,14,1.75);s.add(lamp)
 const entries=lamps.map(([x,y,z])=>({pos:new T.Vector3(x,y-.22,z),d:0}))
 const noon=new T.Color(0xfff2d6),gold=new T.Color(0xff8e52),blue=new T.Color(0x789ad5)
 let prev,cloud=0,mist=0
 return (p,time,weather,power=1)=>{
  const dt=prev===undefined||time<prev||time-prev>2?100:time-prev
  prev=time
  const approach=(x,y,t)=>x+(y-x)*(1-Math.exp(-dt/t))
  cloud=approach(cloud,[0,.98,.58][weather],3.6)
  mist=approach(mist,weather===2?1:0,5)
  surface.wind.value=approach(surface.wind.value,weather===1?cloud:cloud*.27,1.55)
  surface.drops=approach(surface.drops,weather===1?T.MathUtils.smoothstep(cloud,.62,.9):0,1.65)
  surface.rain.value=approach(surface.rain.value,surface.drops,surface.drops>surface.rain.value?5:19)

  const phase=(8+time/40)*Math.PI/12,alt=-Math.cos(phase)
  const day=T.MathUtils.smoothstep(alt,-.18,.32),dusk=Math.max(0,1-Math.abs(alt-.035)*4.2)*(1-cloud*.75)
  const u=uniforms
  u.sunDir.value.set(-Math.sin(phase),alt,.29).normalize()
  u.day.value=day;u.dusk.value=dusk;u.cloud.value=cloud;u.clock.value=time
  sun.target.position.copy(p)
  sun.position.copy(u.sunDir.value).multiplyScalar(185).add(p)
  sun.position.y=p.y+Math.max(26,Math.abs(alt)*165)
  sun.color.copy(blue).lerp(noon,day).lerp(gold,dusk)
  sun.intensity=.22+day*(2.04-cloud*1.45)
  ambient.intensity=.37+1.34*day
  s.fog.color.set(0x26334f).lerp(new T.Color(0xdce8ec).lerp(new T.Color(0x9fabba),cloud),day).lerp(gold,dusk*.44)
  surface.skyTime.value=time
  s.fog.density=.00255+(1-day)*.00115+(mist*.0068+surface.drops*.0023)
  surface.night.value=1-day
  const evening=power*(1-T.MathUtils.smoothstep(day,.3,.85) )
  pools.visible=evening>0;pools.material.opacity=.42*evening
  if(evening){
   for(let entry of entries)entry.d=p.distanceToSquared(entry.pos)
   entries.sort((a,b)=>a.d-b.d)
  }
  lights.forEach((m,i)=>{m.visible=!!entries[i]&&evening>0;if(m.visible){m.position.copy(entries[i].pos);m.material.opacity=evening*.64}})
  if(entries.length)lamp.position.copy(entries[0].pos)
  lamp.intensity=evening*63
 }
}


import * as T from 'three'
// Anchored to a 0.24 m world grid. Ground colour determines where blades grow.
export function meadow(scene,map,clock,weather){
 const geo=new T.InstancedBufferGeometry()
 const points=[]
 for(let i=0;i<4;i++){
  const a=i*2.4,x=.058*Math.sin(a),z=.058*Math.cos(a)
  points.push(x-.016,0,z,z*.11+x+.016,0,z,x+.034,.085+.018*i,z-.027)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.instanceCount=160*160
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{baseMap:{value:map},clock,night:weather.night,wet:weather.rain},
  vertexShader:`
   uniform sampler2D baseMap;uniform float clock,wet;varying vec3 blade;
   float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
   void main(){
    vec2 tile=floor(cameraPosition.xz/.24)+vec2(gl_InstanceID%160,gl_InstanceID/160)-80.;
    float seed=rand(tile);
    vec2 p=(tile+vec2(seed,rand(tile.yx+14.)))*.24;
    vec3 color=textureLod(baseMap,vec2(.5)+vec2(p.x,-p.y)/870.,0.).rgb;
    float grass=step(color.r*1.09,color.g)*step(color.b*1.3,color.g);
    float fade=1.-smoothstep(10.,18.,distance(p,cameraPosition.xz));
    if(grass*fade<.01){gl_Position=vec4(2.,2.,2.,1.);return;}
    vec3 q=position*vec3(1.,(.39+seed*.72)*fade,1.);
    q.x+=q.y*(.21+wet*.25)*sin(clock*2.6+p.x*.81+p.y*.29);
    blade=color*vec3(.85,1.06,.52)*(.38+seed*.41+position.y*4.);
    gl_Position=projectionMatrix*viewMatrix*vec4(q+vec3(p.x,.005,p.y),1.);
   }`,
  fragmentShader:`
   uniform float night,wet;varying vec3 blade;
   void main(){
    gl_FragColor=vec4(blade*(1.35-night*1.17-wet*.13),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const mesh=new T.Mesh(geo,material);mesh.frustumCulled=false
 // Exclude procedural instances from the standard normals pass.
 mesh.userData.noAO=true;scene.add(mesh)
 return mesh
}
export function wind(mesh,clock,weather){
 const mat=mesh.material=mesh.material.clone()
 mat.onBeforeCompile=shader=>{
  shader.uniforms.breeze=clock;shader.uniforms.storm=weather.wind
  shader.vertexShader='uniform float breeze,storm;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec2 root=instanceMatrix[3].xz;
    float phase=breeze*1.62+root.x*.22+root.y*.13;
    transformed.x+=(.024+storm*.036)*(.7+.3*position.y)*(sin(phase)+.35*sin(phase*2.6));
    transformed.z+=.013*cos(phase*1.64);
  `)
 }
}

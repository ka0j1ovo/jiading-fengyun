import * as T from 'three'
import data from './jd.json'
const $=id=>document.getElementById(id), V=T.Vector3, rng=Math.random, pi=Math.PI, clamp=T.MathUtils.clamp
const r=new T.WebGLRenderer({canvas:$('world'),antialias:true}),s=new T.Scene,c=new T.PerspectiveCamera(58,1,.2,1400)
r.setPixelRatio(Math.min(devicePixelRatio,1.6));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
onresize=()=>{c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();r.setSize(innerWidth,innerHeight)};onresize()
s.background=new T.Color(0xdfeaf0);s.fog=new T.FogExp2(0xf3e3cf,.0037)
const sky=new T.Mesh(new T.SphereGeometry(980,32,16),new T.ShaderMaterial({uniforms:{day:{value:1}},side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float day;varying vec3 p;void main(){vec3 d=normalize(p);gl_FragColor=vec4(mix(vec3(.88,.92,.94),vec3(.25,.58,.85),pow(max(d.y,0.),.46))+vec3(1.,.84,.55)*pow(max(dot(d,normalize(vec3(-1.,1.,.5))),0.),25.),1.);gl_FragColor.rgb=mix(vec3(.075,.13,.235),gl_FragColor.rgb,day);}' }))
const ambient=new T.HemisphereLight(0xe3efff,0xc4ad90,1.65);s.add(sky,ambient)
const sun=new T.DirectionalLight(0xffdfad,2.32);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-119,right:119,bottom:-119,top:119,near:1,far:540});sun.shadow.normalBias=.055;sun.shadow.bias=-.00022;s.add(sun,sun.target)
function canvas(n){let el=document.createElement('canvas');el.width=el.height=n;return el.getContext('2d')}
function tex(ctx){let t=new T.CanvasTexture(ctx.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function path(g,p){g.beginPath();for(let a of p)g.lineTo(...a)}
import {meadow,wind} from './landscape.js'
import landmarkParts from './landmarks.json'
import detail from './details.json'
import {equipment as facadeParts} from './facades.js'
const loader=new T.TextureLoader()
function texture(uri){let t=loader.load(uri);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}

const box=new T.BoxGeometry(),mat=new T.MeshLambertMaterial(),dummy=new T.Object3D(),color=new T.Color()
function batch(geo,m,n){let a=new T.InstancedMesh(geo,m,n);a.castShadow=a.receiveShadow=true;s.add(a);return a}
let trees=[],seed=129
function random(){seed=seed*16807%2147483647;return seed/2147483647}
trees=detail.trees.map(t=>[t.x,t.z,t.h])
let foliage=canvas(256)
for(let n=0;n<250;n++){
 let a=random()*pi*2,d=Math.sqrt(random())*107,x=128+Math.sin(a)*d,y=128+Math.cos(a)*d
 for(let j=0;j<42;j++){
 let l=clamp(Math.floor(175+random()*77-(y-128)*.45),80,255)
 foliage.fillStyle='rgb('+l+','+l+','+l+')';foliage.beginPath();foliage.ellipse(x+random()*24-12,y+random()*24-12,2+random()*4,1+random()*3,random()*pi,0,2*pi);foliage.fill()
 }}
let crown=batch(new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({map:tex(foliage),alphaTest:.43,side:T.DoubleSide}),trees.length*10)
trees.forEach(([x,z,h],i)=>{for(let j=0;j<10;j++){
 let a=j*2.4;dummy.rotation.set((random()-.5)*1.6,a,random()-.5)
 put(crown,i*10+j,x+Math.sin(a)*h*.19,h*(.59+random()*.32),z+Math.cos(a)*h*.19,h*.57,h*.57,1,[0x739945,0x537132,0x88a243,0x496e32][j%4])}})
dummy.rotation.set(0,0,0)
let trunk=batch(new T.CylinderGeometry(.36,.59,1,8),mat,trees.length),leaves=batch(new T.IcosahedronGeometry(1,1),mat,trees.length*4)
function put(a,i,x,y,z,w,h,d,col){dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();a.setMatrixAt(i,dummy.matrix);a.setColorAt(i,color.set(col))}
trees.forEach(([x,z,h],i)=>{put(trunk,i,x,h*.35,z,.36,h*.7,.36,0x5e4937);for(let j=0;j<4;j++){dummy.rotation.y=random()*6;put(leaves,i*4+j,x+Math.cos(j*2)*1.3,h*(.66+j*.058),z+Math.sin(j*2)*1.3,h*.20,h*.23,h*.20,[0x416332,0x527337,0x698939,0x829e45][j])}})
dummy.rotation.set(0,0,0)

const ground=new T.Mesh(new T.PlaneGeometry(870,870),new T.MeshStandardMaterial({roughness:.91,map:texture(detail.ground)}))
ground.rotation.x=-pi/2;ground.receiveShadow=true;s.add(ground)
const coords=[],tints=[]
for(const [pts,col] of detail.faces){
 color.set(col)
 for(let i=2;i<pts.length;i++)for(let p of [pts[0],pts[i-1],pts[i]]){coords.push(...p);tints.push(color.r,color.g,color.b)}
}
const geo=new T.BufferGeometry()
geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));geo.computeVertexNormals()
const walls=new T.Mesh(geo,new T.MeshStandardMaterial({roughness:.78,side:T.DoubleSide,vertexColors:true}))
walls.castShadow=walls.receiveShadow=true;s.add(walls)
// Omit the two tiers of the twelve east sideline stands.
// Omit the old stand blocks and row of square posts across the east driveway.
const decorations=detail.boxes.filter(([x,,z,,,d])=>{
 if(x===210.56&&z===117.8)return false
 if(x===214&&z>=108&&z<=117&&d===.29)return false
 return !((x===121.95||x===122.78)&&z>=-113&&z<=-14&&d===6.1)
}).concat(detail.furniture,landmarkParts,facadeParts(data.buildings)),trim=batch(box,mat,decorations.length)
decorations.forEach(([x,y,z,w,h,d,col,a],i)=>{dummy.rotation.set(0,-a,0);put(trim,i,x,y,z,w,h,d,col)})
for(let {text,p:[x,z],y,w,h,angle,opt} of detail.labels){
 let ctx=canvas(512);ctx.canvas.height=128;ctx.fillStyle=opt.bg||'#583e2d';ctx.fillRect(0,0,512,128)
 ctx.fillStyle=opt.fg||'#fff6dc';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 88px Microsoft YaHei';ctx.fillText(text,256,65,484)
 let plate=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(ctx),side:T.DoubleSide}))
 plate.position.set(x,y,z);plate.rotation.y=-angle;s.add(plate)
 }
export {T,s,c,r,ambient,sun,sky,V,clamp,pi,data,trees,walls,$,canvas,tex,path}


export const surface={wind:{value:0},drops:0,rain:{value:0},night:{value:0},skyTime:{value:0}}
export const grassTufts=meadow(s,ground.material.map,surface.skyTime,surface)
wind(crown,surface.skyTime,surface);wind(leaves,surface.skyTime,surface)
function finish(material,floor){
 material.customProgramCacheKey=()=>floor?'ground01':'wall01'
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,surface)
  shader.vertexShader='varying vec3 siteP; varying vec3 siteN;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsiteP=(modelMatrix*vec4(position,1.)).xyz;siteN=normal;')
  shader.fragmentShader=`varying vec3 siteP;varying vec3 siteN;uniform float rain;uniform float night;uniform float skyTime;
  float grit(vec2 p){vec3 t=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));t+=dot(t,t.yzx+33.33);return fract((t.x+t.y)*t.z);}
  `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   ${floor?`
    vec2 p=siteP.xz;float fine=grit(floor(p*32.));
    float grass=step(diffuseColor.r*1.03,diffuseColor.g);
    
    float base=grit(floor(p*4.));
    float track=step(diffuseColor.g*1.48+.02,diffuseColor.r);
    float pavement=(1.-grass)*(1.-track);
    diffuseColor.rgb*=1.+track*(fine-.5)*.2*(1.-smoothstep(2.,14.,distance(cameraPosition,siteP)));
    float grainFade=1.-smoothstep(4.,27.,distance(cameraPosition,siteP));
    diffuseColor.rgb*=1.+grainFade*((fine-.5)*.23+(base-.5)*.09);
    vec2 cell=abs(fract(p/3.6)-.5);
    float joint=smoothstep(.491,.499,max(cell.x,cell.y));
    vec2 shadeUV=p*.06+vec2(.018,-.008)*skyTime;
    vec2 m=fract(shadeUV);
    m=m*m*(3.-2.*m);
    vec2 ix=floor(shadeUV);
    float mottle=mix(mix(grit(ix),grit(ix+vec2(1.,0.)),m.x),mix(grit(ix+vec2(0.,1.)),grit(ix+1.),m.x),m.y);
    diffuseColor.rgb*=.81+.24*mottle;
    diffuseColor.rgb*=1.-joint*pavement*grainFade*.15;
    diffuseColor.rgb*=mix(vec3(1.),vec3(.84,1.02,.77),grass);
    diffuseColor.rgb*=1.-rain*.22;
    float wet=rain*(1.-grass)*(.5+.5*sin(p.x*.76+sin(p.y*1.6)+p.y*.56));
    diffuseColor.rgb+=vec3(.1,.13,.16)*smoothstep(.68,1.,wet)*(.8+.2*fine);
    diffuseColor.rgb*=1.-.11*grass*grit(floor(p*13.));`:`
    vec2 p=vec2(abs(siteN.x)>.6?siteP.z:siteP.x,siteP.y);
    float windowPane=step(diffuseColor.r*1.18,diffuseColor.b);
    float tile=grit(floor(p*vec2(1.1,2.5)));
    
    float closeUp=1.-smoothstep(9.,48.,distance(cameraPosition,siteP));
    vec2 brick=p*vec2(2.4,5.8);
    brick.x+=.5*mod(floor(brick.y),2.);
    vec2 seam=abs(fract(brick)-.5);
    float mortar=smoothstep(.45,.49,max(seam.x,seam.y));
    diffuseColor.rgb*=.95+.08*tile+closeUp*(.062*grit(floor(p*28.))-.12*mortar*(1.-windowPane));
    vec3 view=normalize(siteP-cameraPosition);
    vec3 refl=reflect(view,normalize(siteN));
    vec3 skyColor=mix(vec3(.09,.135,.12),vec3(.39,.63,.87),smoothstep(-.04,.2,refl.y));
    vec2 glassUV=p+refl.xz*vec2(2.1,.78);
    float facing=grit(floor(vec2(glassUV.x*.21,1.)));
    float skyline=step(refl.y,.025+.22*facing);
    float skylineWindow=step(.54,fract(glassUV.x*.92))*step(.42,fract(glassUV.y*.64));
    skyColor=mix(skyColor,mix(vec3(.05,.1,.14),vec3(.20,.27,.32),skylineWindow),skyline*.65);
    vec2 roomUV=fract(p*vec2(.37,.41)+vec2(dot(view.xz,vec2(.8,.6)),view.y)*.24);
    float blinds=step(.72,fract(roomUV.y*12.))*(1.-smoothstep(.35,.7,roomUV.y));
    float roomID=grit(floor(p*vec2(.37,.41)));
    diffuseColor.rgb*=1.-windowPane*(.13*blinds+.32*roomID);
    float fresnel=pow(1.-abs(dot(view,normalize(siteN))),3.);
    diffuseColor.rgb=mix(diffuseColor.rgb,skyColor,windowPane*(.38+.48*fresnel)*(1.-night));
    vec2 frame=abs(fract(p*vec2(.74,.41))-.5);
    float trim=smoothstep(.461,.49,max(frame.x,frame.y))*(1.-smoothstep(28.,92.,distance(cameraPosition,siteP)));
    float edge=smoothstep(.44,.47,frame.y)*(1.-trim);
    diffuseColor.rgb+=vec3(.082,.106,.12)*windowPane*edge*closeUp;
    float streak=grit(floor(vec2(p.x*6.,p.y*.29)));
    diffuseColor.rgb*=1.-.16*streak*(1.-windowPane)*(1.-smoothstep(.1,2.9,p.y));
    float lit=step(.58,grit(floor(p/vec2(3.7,3.5))));
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(1.65,.92,.31),vec3(2.6,1.86,.87),roomID)*(1.-blinds*.24),windowPane*night*lit);
    if(windowPane>.5 && closeUp>.0){
     // Project a sight line through the opening onto room and furniture planes.
     vec2 pane=fract(p*vec2(.37,.41));
     vec2 slope=vec2(abs(siteN.x)>.6?view.z:view.x,view.y)/max(.24,abs(dot(view,normalize(siteN))));
     vec2 wall=pane+slope*.72,desk=pane+slope*.29;
     float sideWall=step(.5,abs(wall.x-.5)),floorHit=step(wall.y,0.);
     vec3 inside=mix(vec3(.12,.175,.21),vec3(.30,.255,.19),roomID);
     inside*=1.-sideWall*.42-floorHit*.27;
     if(wall.y>1.)inside*=1.32;
     if(abs(wall.y-.86)<.027&&abs(wall.x-.5)<.26)inside=vec3(2.,1.78,1.2);
     if(abs(wall.x-.22)<.105&&wall.y<.7&&wall.y>0.)inside*=.42+.32*step(.86,fract(wall.y*7.));
     if(abs(desk.x-.5)<.36&&abs(desk.y-.31)<.027)inside*=.15;
     if(abs(desk.x-.54)<.113&&abs(desk.y-.43)<.085)inside=mix(vec3(.012),vec3(.18,.48,.66),step(.38,roomID));
     if(roomID>.62){
      vec2 figure=pane+slope*.42-vec2(.5+.31*sin(skyTime*.45+roomID*57.),.52);
      if(length(figure)<.064||(abs(figure.x)<.095&&figure.y<-.056&&figure.y>-.44))inside*=.065;
     }
     inside*=mix(vec3(.74,.86,1.),mix(vec3(.065),vec3(3.6,2.6,1.6),lit),night);
     diffuseColor.rgb=mix(diffuseColor.rgb,inside,closeUp*(1.-fresnel)*(.59+.31*night));
    }
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.065,.092,.114),trim*windowPane);
    diffuseColor.rgb*=.8+.2*smoothstep(0.,1.6,p.y);`}
  `)
  shader.fragmentShader=shader.fragmentShader.replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n"+(floor?"roughnessFactor=mix(.91,.23,wet);":"roughnessFactor=mix(.83,.18,windowPane);"))
 }
}
finish(ground.material,true);finish(walls.material,false)
export const lamps=detail.furniture.filter(row=>row[4]===.22&&row[1]>4)
export {trim,decorations,trunk,leaves,crown}

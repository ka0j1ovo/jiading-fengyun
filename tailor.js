import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
// Cross sections are [height, half width, half depth, forward offset].
export function tailor(){
 const parts=new Map(),fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.78})
 const dye=new T.MeshStandardMaterial({color:0x147662,roughness:.78})
 function put(parent,geometry,color){
  const g=geometry.index?geometry.toNonIndexed():geometry
  g.deleteAttribute('uv')
  const c=new T.Color(color??0xffffff),rgb=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i)
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  if(!parts.has(parent))parts.set(parent,[[],[]])
  parts.get(parent)[color==null?1:0].push(g)
 }
 function cut(parent,rows,color,x=0,n=16){
  const p=[],index=[]
  for(const [y,w,d,z=0] of rows){
   const start=p.length/3
   for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n
    p.push(x+w*Math.sin(a),y,z+d*Math.cos(a))
    if(start){const u=start+i,v=start+(i+1)%n;index.push(u-n,v-n,u,v-n,v,u)}
   }
  }
  const top=p.length/3-n
  for(let i=1;i<n-1;i++)index.push(0,i+1,i,top,top+i,top+i+1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);g.computeVertexNormals()
  put(parent,g,color)
 }
 function oval(parent,x,y,z,w,h,d,color,rz=0){
  put(parent,new T.SphereGeometry(1,14,10).scale(w,h,d).rotateZ(rz).translate(x,y,z),color)
 }
 function cord(parent,pts,r,color){
  put(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),8,r,6,false),color)
 }
 function build(){
  for(const [parent,sets] of parts)sets.forEach((set,i)=>{
   if(!set.length)return
   const mesh=new T.Mesh(mergeGeometries(set),i?dye:fabric)
   mesh.userData.coat=!!i;mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)
   set.forEach(g=>g.dispose())
  })
  parts.clear()
 }
 return {cut,oval,cord,build}
}
const skin=0xe2a078,hair=0x322631,ink=0x1c2b40,cream=0xfff2d8,gold=0xffb329
export function faceAndCoat(t,head,chest,eyes,pack){
 const {cut,oval,cord}=t
 cut(head,[[-.064,.062,.06],[.073,.065,.061]],skin)
 cut(head,[[.039,.045,.063,-.034],[.063,.081,.09,-.024],[.12,.117,.115,-.009],[.189,.124,.121],[.24,.11,.11],[.273,.063,.074]],skin)
 oval(head,0,.121,-.127,.019,.017,.018,0xd88b64)
 cord(head,[[-.032,.092,-.115],[.001,.086,-.12],[.031,.094,-.115]],.0038,0x883e36)
 oval(head,0,.201,.039,.133,.106,.123,hair)
 cut(head,[[.211,.146,.157,.006],[.256,.145,.151,.011],[.296,.115,.119,.015],[.316,.063,.075,.012],[.319,.02,.025]],gold)
 oval(head,0,.318,.014,.018,.01,.018,0x945129)
 oval(head,0,.217,-.142,.145,.012,.111,gold)
 oval(head,0,.262,-.137,.039,.037,.009,ink)
 cord(head,[[-.022,.253,-.147],[0,.274,-.147],[.022,.253,-.147]],.005,cream)
 oval(head,0,.212,.153,.066,.018,.012,ink)
 for(const d of [-1,1]){
  oval(head,d*.121,.132,.008,.022,.035,.024,skin)
  oval(head,d*.105,.189,-.055,.024,.05,.031,hair,d*.28)
  for(let j=0;j<3;j++)oval(head,d*(.022+.033*j),.208,-.109+.011*j,.026,.027,.025,hair,.34)
  oval(eyes,d*.049,0,-.115,.015,.019,.009,0x32202b)
  oval(eyes,d*.049-.003,.005,-.124,.004,.004,.003,0xffffff)
  cord(head,[[d*.024,.178,-.122],[d*.048,.182,-.116],[d*.077,.177,-.099]],.006,hair)
  oval(head,d*.077,.122,-.098,.019,.007,.005,0xd68b6d)
  cord(head,[[d*.012,.316,0],[d*.088,.298,-.069],[d*.113,.258,-.092],[d*.114,.218,-.094]],.0026,0xd88620)
 }
 cut(chest,[[-.081,.174,.136],[.018,.203,.149],[.14,.182,.135],[.29,.223,.15],[.369,.226,.128],[.412,.16,.103],[.428,.087,.076]],null)
 cut(chest,[[-.09,.179,.139],[-.052,.194,.145]],ink)
 cut(chest,[[.389,.117,.105],[.437,.104,.09],[.45,.087,.079]],0x13453f)
 oval(chest,0,.39,.105,.189,.076,.112,0x165444)
 cord(chest,[[0,-.074,-.149],[0,.018,-.155],[0,.134,-.143],[0,.282,-.157],[0,.369,-.135],[0,.408,-.105]],.006,cream)
 oval(chest,-.095,.303,-.143,.028,.029,.009,gold)
 oval(chest,-.095,.303,-.152,.014,.015,.003,ink)
 cut(pack,[[.012,.126,.074,.215],[.043,.17,.1,.215],[.285,.169,.104,.213],[.36,.131,.079,.203],[.387,.08,.056,.197]],ink)
 oval(pack,0,.119,.303,.14,.096,.045,0x3b5160)
 cord(pack,[[-.124,.15,.317],[0,.17,.344],[.124,.15,.317]],.005,0x101929)
 oval(pack,0,.275,.315,.036,.036,.005,gold)
 for(const d of [-1,1]){
  cord(chest,[[d*.13,.045,-.102],[d*.155,.26,-.122],[d*.148,.389,-.085],[d*.15,.411,.04],[d*.136,.33,.172]],.021,ink)
  cord(chest,[[d*.045,.415,-.091],[d*.059,.348,-.146],[d*.053,.263,-.157]],.004,cream)
  cord(pack,[[d*.127,.058,.284],[d*.138,.214,.287],[d*.095,.338,.275]],.008,0x456273)
  oval(pack,d*.154,.103,.23,.035,.078,.069,0x324655)
 }
}
export function limbs(t,{arm,elbow,wrist,thigh,knee,ankle,d}){
 const {cut,oval,cord}=t
 cut(arm,[[-.339,.067,.07],[-.25,.078,.082],[-.09,.085,.093],[.012,.079,.086],[.056,.05,.057],[.07,.019,.022]],null)
 cut(arm,[[-.166,.084,.09],[-.133,.086,.092]],cream)
 cut(arm,[[-.192,.083,.089],[-.181,.084,.09]],gold)
 cut(elbow,[[-.27,.051,.058],[-.19,.071,.074],[-.118,.077,.081],[-.04,.073,.079],[.034,.064,.068]],null)
 cut(elbow,[[-.287,.052,.055],[-.238,.061,.064]],ink)
 oval(wrist,0,-.01,0,.048,.077,.055,skin)
 oval(wrist,-d*.034,.001,-.043,.024,.042,.022,skin)
 cut(thigh,[[-.467,.071,.086],[-.394,.083,.096],[-.19,.092,.118],[-.04,.099,.128],[.038,.091,.108]],0x30415a)
 cut(knee,[[-.37,.06,.069],[-.29,.072,.075],[-.163,.082,.098,.012],[-.066,.077,.087],[.03,.078,.091]],0x293951)
 cut(knee,[[-.388,.064,.07],[-.349,.066,.073]],ink)
 cut(ankle,[[-.09,.089,.159,-.052],[-.05,.09,.155,-.052],[.009,.079,.123,-.023],[.042,.072,.085]],cream)
 cut(ankle,[[-.108,.084,.157,-.053],[-.085,.091,.163,-.053]],0x27303b)
 for(let j=0;j<3;j++)cord(ankle,[[-.039,-.018+j*.011,-.145+j*.02],[0,-.014+j*.011,-.145+j*.02],[.039,-.018+j*.011,-.145+j*.02]],.004,ink)
 oval(ankle,d*.081,-.05,-.033,.008,.017,.074,0xd49427)
}

const T=require('three'),assert=require('node:assert/strict')
const {obstacleGrid,cameraGrid}=require('./proximity.js')
const {trees,faces}=require('./details.json')
const grid=obstacleGrid()
grid.add(trees.map(({x,z})=>[x,z]),.16)
for(let i=0;i<2300;i++){
 const p=trees[i%trees.length],x=p.x+Math.sin(i)*2,z=p.z+Math.cos(i*.78),r=.1+(i%7)/4
 assert.equal(grid.test(x,z,r),trees.some(t=>(t.x-x)**2+(t.z-z)**2<(r+.16)**2))
}
const coords=[]
for(const [pts] of faces)for(let i=2;i<pts.length;i++)coords.push(...pts[0],...pts[i-1],...pts[i])
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
const mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide})),ray=new T.Raycaster(),probe=cameraGrid(T,mesh)
let hits=0
for(let i=0;i<180;i++){
 const pt=new T.Vector3(...faces[(i*97)%faces.length][0][0])
 const dir=new T.Vector3(Math.cos(i),.07,Math.sin(i)).normalize()
 ray.set(pt.addScaledVector(dir,-4).add(new T.Vector3(.03,.12,.02)),dir);ray.far=9
 const nearest=ray.intersectObject(mesh)[0]?.distance??9
 if(nearest<9)hits++
 assert.ok(Math.abs(probe(ray.ray,9)-nearest)<1e-5)
}
assert(hits>10)
console.log('2300 obstacle checks, 180 wall checks passed, hits',hits)

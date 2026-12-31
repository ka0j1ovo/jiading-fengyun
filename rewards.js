// All durations advance only during play. Replacing an effect never adds unlimited time.
export const buffs={
 饭团:['护盾',45,20],矿泉水:['耐力',30,30],咖啡:['疾跑',75,0],牛奶:['护盾',60,25],面包:['耐力',60,50],
 豆浆:['耐力',30,30],牛肉盖饭:['护盾',120,60],热汤面:['疾跑',120,0],番茄炒蛋饭:['耐力',90,75],生煎包:['护盾',60,30],
 珍珠奶茶:['省力',60,0]
}
export function empower(l,n){
 const [type,seconds,amount]=buffs[n]||['省力',45,0]
 const list=l.effects??={},old=list[type]
 list[type]={left:Math.max(old?.left||0,seconds),value:Math.max(old?.value||0,amount),capacity:Math.max(old?.capacity||0,amount)}
 return type+(amount?' +'+amount:'')+' · '+seconds+' 秒'
}
export function absorb(l,type,n){
 const e=l.effects?.[type]
 if(!e||n<=0)return n
 const used=Math.min(n,e.value)
 e.value-=used
 if(e.value<=0)delete l.effects[type]
 return n-used
}
export function effectsStep(l,dt){
 for(const [k,e] of Object.entries(l.effects||{}))if((e.left-=dt)<=0)delete l.effects[k]
}
export function effectsHUD(l){
 return Object.entries(l.effects||{}).map(([n,e])=>'<div>'+n+(e.capacity?' +'+Math.ceil(e.value)+' <i style="background:linear-gradient(to right,'+(n==='护盾'?'#ffcf6b':'#7edaff')+' '+e.value/e.capacity*100+'%,#19304488 0)"></i>':'')+' '+Math.ceil(e.left)+'s</div>').join('')
}
export const treasure={
 玻璃弹珠:[1,'#bccccd'],破雨伞:[2,'#bdcad4'],废灯泡:[2,'#babac2'],旧钥匙:[5,'#d1b78e'],铜线圈:[18,'#80dba4'],
 老式相机:[120,'#65c6ff'],银怀表:[360,'#bf91ff'],金怀表:[1500,'#ffd351'],红宝石戒指:[6800,'#ff596b'],
 鲫鱼:[16,'#93c2cd'],锦鲤:[65,'#ff9d44'],黑鲈:[40,'#92c68a'],金龙鱼:[380,'#ffcc42'],沉船铭牌:[180,'#aaecdc'],河底宝箱:[800,'#ffde74']
}
export function rubbish(r=Math.random(),pick=Math.random()){
 // Thresholds in ten-thousandths. Common 92%, uncommon 6%, valuables 2%.
 const x=r*10000
 if(x<9200){const a=['旧报纸','旧瓶','废书','易拉罐','纸箱'];return a[Math.floor(pick*a.length)]}
 return x<9800?'铜线圈':x<9940?'老式相机':x<9985?'银怀表':x<9999?'金怀表':'红宝石戒指'
}
export function icons(){
 return Object.fromEntries(Object.entries(treasure).map(([n,[price,c]],i)=>{
 const fish=i>=9&&i<=12
 const art=fish?'<path d="M5 17L20 26Q40 6 61 32Q40 57 20 38L5 49L10 32Z"/><circle cx="49" cy="29" r="3" fill="#162e32"/>':i===8?'<circle cx="32" cy="39" r="16" fill="none" stroke="#ffca55" stroke-width="6"/><path d="M17 15L25 7H39L47 15L32 31Z"/>':i===6||i===7?'<circle cx="32" cy="10" r="6"/><circle cx="32" cy="35" r="22"/><path d="M32 19V35L45 39" fill="none" stroke="#213442" stroke-width="4"/>':'<rect x="8" y="12" width="48" height="42" rx="9"/><text x="32" y="42" font-size="24" text-anchor="middle" fill="#133546">'+n[0]+'</text>'
 return [n,[fish?'渔获':'回收','东门回收价 ¥'+price,c,'<g fill="'+c+'">'+art+'</g>']]
 }))
}

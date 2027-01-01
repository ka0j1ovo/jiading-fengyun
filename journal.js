import {goals} from './arcade-goals.js'
export const old=['跑道单圈挑战','校园摄影','鸟类摄影','喂养校园猫','废品回收','旧书交易','漂移奖金','摄影投稿','飞跃跳台','翘头特技','约会','五星脱逃']
export function catalog(l,main){
 const a=[],add=(name,hint,value=0,max=1,group='探索')=>a.push({name,hint,value:Math.min(max,Math.floor(value||0)),max,group})
 main.forEach(t=>add(t.name,t.hint,t.value,t.max,'主线'))
 const values=[0,l.photos?.length,l.birdPhotos?.length,l.fed,l.recycle,l.books,l.cashedDrift,l.submitted,l.jumps,l.wheelie,l.date>=0,l.lastChase?.peak===5&&l.lastChase?.outcome==='成功脱离']
 const hints=['跑完一圈','拍齐五处地标','拍摄鸟群','喂猫一次','卖出废品','向书商出售旧书','兑换漂移分','提交摄影作品','从跳台腾空','骑车翘头','成功约会','从五星脱身']
 old.forEach((n,i)=>add(n,hints[i],l.done?.[21+i+(i>=3?1:0)]?100:values[i],({1:5})[i]||1,'自由活动'))
 for(const [n,k,m,h] of [
 ['初来乍到','seconds',1,'开始漫游'],['流连忘返','seconds',1800,'游玩秒数'],['迷上嘉定','seconds',7200,'游玩秒数'],
 ['猫咪朋友','fed',5,'喂猫'],['铲屎官','fed',10,'喂猫'],
 ['初试漂移','drift',50,'漂移分'],['弯道传奇','drift',1000,'漂移分'],['悬空时刻','jumps',5,'跳台飞跃'],
 ['脱身高手','escapes',5,'逃脱次数'],['无影无踪','escapes',15,'逃脱次数'],['新闻人物','peak',5,'达到五星'],
 ['再来一次','deaths',1,'倒下次数'],['九条命','deaths',9,'倒下次数'],['拘留记录','arrests',1,'被捕次数'],
 ['收藏家','stored',1,'存入住所'],['拾荒大亨','recycle',500,'回收收入'],['调校师','tune',1,'升级爱车'],['一骑绝尘','top',100,'极速 km/h'],
 ['纸上世界','books',5,'售出旧书'],['冲出重围','broken',1,'冲破路障']
 ])add(n,h+' · '+m,l[k],m)
 // Keep legacy achievement IDs after retiring the side quests.
 const records=a.map((v,i)=>({...v,id:i<5?i:i<8?i+21:i<20?i+22:i<22?i+24:i+27}))
 return records.concat([
 ...Object.entries(goals).map(([key,[,,hint,name]],i)=>({id:90+i,name,hint,group:'自由活动',max:1,value:l.arcade?.wins?.[key]?1:0})),
 ...[['无人签收','negative'],['换个高度','cat'],['金色同花顺','cards',8191],['河道清理员','drums',63],['第一竿','caught'],['旧船的名字','wreck'],['意外之财','rareFind'],['金鳞出水','goldFish'],['河底的秘密','sunkenChest']].map(([name,key,goal],i)=>({
 id:71+i,name,hint:['拼好三段信，取回底片','尝过神秘野果','收齐十三张金色扑克牌','清除六只河中废料桶','第一次成功收线','钓起沉船铭牌','在垃圾桶找到珍贵物品','亲手钓起一条金龙鱼','从河底钓起一只宝箱'][i],group:'奇遇',max:1,value:(goal?l.field?.[key]===goal:(key==='rareFind'?l.rareFind:l.field?.[key]))?1:0
 })),
 ...['我有证据','第三类接触','失踪的七分钟','地球防卫军'].map((name,i)=>({
   id:67+i,name,hint:['拍下完整的不明飞行物','接受观察者的礼物','从光束中归来','搜查坠落残骸'][i],
   value:l.contacts?.['ABCD'[i]]?1:0,max:1,group:'奇遇'
 })),
 {id:65,name:'正义的误会',hint:'和平解决认错电动车的风波',value:l.mistake?1:0,max:1,group:'奇遇'},
 {id:66,name:l.detective?'嘉定福尔摩斯':'隐藏成就',hint:l.detective?'在真相揭晓前发现车牌不符':'线索藏在细节里',value:l.detective?1:0,max:1,group:'奇遇'}
 ])
}

export const old=['环场计时','校园摄影','鸟类摄影','鱼类图鉴','喂养校园猫','废品回收','旧书交易','漂移奖金','摄影投稿','飞跃跳台','翘头特技','约会','五星脱逃']
export function catalog(l,main){
 const a=[],add=(name,hint,value=0,max=1,group='探索')=>a.push({name,hint,value:Math.min(max,Math.floor(value||0)),max,group})
 main.forEach(t=>add(t.name,t.hint,t.value,t.max,'主线'))
 const values=[0,l.photos?.length,l.birdPhotos?.length,l.collection?.length,l.fed,l.recycle,l.books,l.cashedDrift,l.submitted,l.jumps,l.wheelie,l.date>=0,l.lastChase?.peak===5&&l.lastChase?.outcome==='成功脱离']
 const hints=['跑完一圈','拍齐五处地标','拍摄鸟群','收集四种鱼','喂猫一次','卖出废品','向书商出售旧书','兑换漂移分','提交摄影作品','从跳台腾空','骑车翘头','成功约会','从五星脱身']
 old.forEach((n,i)=>add(n,hints[i],l.done?.[21+i]?100:values[i],({1:5,3:4})[i]||1,'自由活动'))
 for(const [n,k,m,h] of [
 ['初来乍到','seconds',1,'开始漫游'],['流连忘返','seconds',1800,'游玩秒数'],['迷上嘉定','seconds',7200,'游玩秒数'],
 ['猫咪朋友','fed',5,'喂猫'],['铲屎官','fed',10,'喂猫'],
 ['初试漂移','drift',50,'漂移分'],['弯道传奇','drift',1000,'漂移分'],['悬空时刻','jumps',5,'跳台飞跃'],
 ['脱身高手','escapes',5,'逃脱次数'],['无影无踪','escapes',15,'逃脱次数'],['新闻人物','peak',5,'达到五星'],
 ['再来一次','deaths',1,'倒下次数'],['九条命','deaths',9,'倒下次数'],['拘留记录','arrests',1,'被捕次数'],
 ['收藏家','stored',1,'存入住所'],['拾荒大亨','recycle',500,'回收收入'],['调校师','tune',1,'升级爱车'],['一骑绝尘','top',100,'极速 km/h'],
 ['纸上世界','books',5,'售出旧书'],['冲出重围','broken',1,'冲破路障'],['夜间垂钓','nightFish',1,'夜间钓到鱼']
 ])add(n,h+' · '+m,l[k],m)
 // Keep legacy achievement IDs after retiring the side quests.
 return a.map((v,i)=>({...v,id:i<5?i:i<21?i+21:i<23?i+23:i+26}))
}

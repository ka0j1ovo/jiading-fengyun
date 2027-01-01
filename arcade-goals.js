// Stable keys double as the storage keys for each cabinet.
export const goals={
 darts:['darts_best',24,'24 镖以内完成 301','一镖定局','咖啡',true],
 disc:['disc_best',650,'单局达到 650 分','暮色猎手','巧克力'],
 bowl:['bw_best',100,'一局拿到 100 分','球道高手','牛奶'],
 dance:['danceArrowsBest',18000,'任意难度达到 18000 分','踩准节拍','苏打水'],
 aim:['ts_best',900,'单局达到 900 分','百步穿杨','咖啡'],
 claw:['caught',1,'成功抓出一个娃娃','抓住好运','猫粮'],
 brick:['bricks',200,'单局达到 200 分','拆墙专家','面包'],
 space:['asteroidsBest',300,'单局达到 300 分','星际领航员','巧克力'],
 art:['trace',75,'描摹得分达到 75%','校园画师','牛奶'],
 maze:['mazeBest',35,'35 秒内走出迷宫','认路达人','咖啡',true],
 mole:['moleBest',15,'单局击中 15 只地鼠','眼疾手快','面包'],
 moto:['distance',300,'一次骑行 300 米','沙丘骑士','苏打水'],
 reaction:['reactionBest',250,'反应时间不超过 250 毫秒','快如闪电','巧克力',true],
 bubble:['bubbleBest',500,'单局达到 500 分','彩泡连击','牛奶'],
 cross:['froggerBest',150,'单局达到 150 分','猫咪护送员','猫粮'],
 scratch:['claim',1,'刮开 60% 并领取奖金','初试手气','饭团']
}
export function qualifies(id,v){
 const [,limit,,,,low]=goals[id]
 let score=Number(v)
 if(id==='dance')try{score=Math.max(0,...Object.values(JSON.parse(v)).map(Number))}catch{return false}
 return Number.isFinite(score)&&score>0&&(low?score<=limit:score>=limit)
}

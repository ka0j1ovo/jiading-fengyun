const fs=require('fs'),read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const games={notices:read('NOTICES.txt')}
for(const f of fs.readdirSync(__dirname).filter(x=>x.endsWith('.html')))games[f.slice(0,-5)]=read(f)
games.art=games.art.replace('/*BRUSH*/',()=>require('esbuild').transformSync(read('Brush.ts').replace('export default class','class'),{loader:'ts'}).code)
fs.writeFileSync(__dirname+'/games.json',JSON.stringify(games))

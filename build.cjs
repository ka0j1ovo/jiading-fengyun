require('./arcade/pack.cjs')
const fs=require('node:fs')
const js=require('esbuild').buildSync({entryPoints:['main.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
const html=fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=>js.replace(/<\/script/ig,'<\\/script'))
fs.writeFileSync('index.html',html+'\n<!-- '+fs.readFileSync('node_modules/three/LICENSE','utf8')+' -->\n<!-- Rallybench audio excerpts: '+fs.readFileSync('reports/rally-LICENSE.txt','utf8')+' -->')

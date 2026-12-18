import fs from 'node:fs';
const data=JSON.parse(fs.readFileSync('src/catalogue.json','utf8').replace(/^\uFEFF/,''));
for(const p of data.products){let i=0; for(const im of p.images.slice(0,2)){const path=`/products/${p.id}-${i++}.webp`;fs.mkdirSync('public/products',{recursive:true});const r=await fetch(im.src+'&width=1000');if(!r.ok)throw Error(r.status);fs.writeFileSync('public'+path,Buffer.from(await r.arrayBuffer()));im.local=path;}}
fs.writeFileSync('src/catalogue.json',JSON.stringify(data));

import fs from 'node:fs';
const p='src/GarmentScene.jsx';let s=fs.readFileSync(p,'utf8');
s=s.replace('makeHanger(metal)','makeHanger(metal,asset.width)');
s=s.replace("rack.add(tube([[-6.55,2.24,0],[-3.5,2.03,0],[0,1.95,0],[3.5,2.03,0],[6.55,2.24,0]],.045,metal,128));","rack.add(tube(Array.from({length:33},(_,i)=>{const x=-6.55+i*13.1/32;return [x,1.95+x*x*.00675,0]}),.045,metal,128));");
s=s.replace('x=(i-(count-1)/2)*2.5;y=.08+x*x*.006;z=i===s.index?.25:0;','x=(i-(count-1)/2)*2.5;z=0;');
s=s.replace('if(mobile){x=(i-s.index)*2.5;scale=.93;}','if(mobile){x=(i-s.index)*2.5;}\n     y=1.95+x*x*.00675-1.95;');
s=s.replace('g.rotation.z=THREE.MathUtils.lerp(g.rotation.z,reduced||!s.spin?0:Math.sin(t*.0008+i)*.012,response);','g.rotation.z=0;');
s=s.replace("g.rotation.x=mode==='detail'?-.025:scrollTilt*.018;","g.rotation.x=mode==='rack'?0:mode==='detail'?-.025:scrollTilt*.018;");
fs.writeFileSync(p,s);

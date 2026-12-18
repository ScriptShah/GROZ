import * as THREE from 'three';

const cache = new Map();
let cloth;
function clothTexture() {
 if(cloth) return cloth;
 const size=128,data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const n=(y*size+x)*4;const v=128+Math.sin(x*Math.PI/2)*24+Math.sin(y*Math.PI/2)*24;data[n]=data[n+1]=data[n+2]=v;data[n+3]=255;}
 cloth=new THREE.DataTexture(data,size,size);cloth.wrapS=cloth.wrapT=THREE.RepeatWrapping;cloth.repeat.set(9,9);cloth.needsUpdate=true;return cloth;
}

// Build a closed garment shell from the actual cutout silhouette. Front UVs preserve
// the print, while the unphotographed back is an explicitly approximate fabric surface.
export function loadGarment(url,light=false) {
 if(cache.has(url))return cache.get(url);
 const task=new Promise((resolve,reject)=>new THREE.TextureLoader().load(url,tex=>{
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const img=tex.image,c=document.createElement('canvas');c.width=img.width;c.height=img.height;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);const pixels=ctx.getImageData(0,0,c.width,c.height).data;
  let left=c.width,right=0,top=c.height,bottom=0;
  for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2)if(pixels[(y*c.width+x)*4+3]>220){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
  const w=(right-left)/(bottom-top)*2.8,h=2.8;
  // Continuous oval cross-sections form a real closed volume rather than
  // two image planes. Outline samples follow the supplied garment photograph.
  const rows=128,segments=96,outline=[];
  for(let r=0;r<=rows;r++){
   const py=Math.min(bottom-2,Math.max(top+2,top+r/rows*(bottom-top)));
   let lo=right,hi=left;
   for(let yy=Math.max(top,Math.floor(py)-2);yy<=Math.min(bottom,Math.floor(py)+2);yy++)for(let xx=left;xx<=right;xx++){
    if(pixels[(yy*c.width+xx)*4+3]>210){lo=Math.min(lo,xx);hi=Math.max(hi,xx)}
   }
   if(hi<=lo){lo=outline.at(-1)?.[0]??left+w*.1;hi=outline.at(-1)?.[1]??right;}
   outline.push([lo,hi]);
  }
  // Smooth the outline before meshing to eliminate alpha-edge stair steps.
  for(let pass=0;pass<3;pass++){const copy=outline.map(v=>v.slice());for(let r=1;r<rows;r++)for(let k=0;k<2;k++)outline[r][k]=(copy[r-1][k]+copy[r][k]*2+copy[r+1][k])/4;}
  const positions=[],uvs=[],frontIndices=[],backIndices=[];
  for(let r=0;r<=rows;r++){
   const v=r/rows,y=(.5-v)*h;
   const lo=(outline[r][0]-left)/(right-left)*w-w/2,hi=(outline[r][1]-left)/(right-left)*w-w/2;
   const centre=(lo+hi)/2,half=(hi-lo)/2;
   // Shoulder/sleeve volume transitions smoothly into the rounded torso.
   const depth=.16+.11*Math.sin(Math.PI*Math.min(1,Math.max(0,(v-.2)/.8)));
   for(let j=0;j<=segments;j++){
    const a=j/segments*Math.PI*2,x=centre+half*Math.cos(a);
    const ripple=.008*Math.sin(v*24+x*3)*Math.pow(Math.abs(Math.sin(a)),2);
    const z=(depth+ripple)*Math.sin(a);
    positions.push(x,y,z);
    uvs.push((left+(x/w+.5)*(right-left))/c.width,1-(top+v*(bottom-top))/c.height);
   }
  }
  for(let r=0;r<rows;r++)for(let j=0;j<segments;j++){
   const a=r*(segments+1)+j,b=a+1,d=a+segments+1,e=d+1;
   const indices=j<segments/2?frontIndices:backIndices;indices.push(a,b,d,b,e,d);
  }
  // Close the hem and shoulder end so side views never expose a paper edge.
  for(const r of [0,rows]){const centre=positions.length/3;positions.push(0,(.5-r/rows)*h,0);uvs.push(.5,.5);for(let j=0;j<segments;j++){const a=r*(segments+1)+j;backIndices.push(...(r===0?[centre,a+1,a]:[centre,a,a+1]));}}
  function geometry(indices){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();return g;}
  const front=geometry(frontIndices),back=geometry(backIndices);
  const frontMaterial=new THREE.MeshStandardMaterial({map:tex,roughness:.88,metalness:0,envMapIntensity:.25,bumpMap:clothTexture(),bumpScale:.001,side:THREE.DoubleSide});
  const backMaterial=new THREE.MeshStandardMaterial({color:light?'#d4cbb7':'#202122',roughness:.92,envMapIntensity:.25,bumpMap:clothTexture(),bumpScale:.002,side:THREE.DoubleSide});
  const edge=new THREE.BufferGeometry();edge.setAttribute('position',new THREE.Float32BufferAttribute([],3));
  resolve({front,back,edge,frontMaterial,backMaterial,width:w,height:h});
 },undefined,reject));cache.set(url,task);return task;
}
export function garmentInstance(asset,index){const g=new THREE.Group();for(const [geometry,material] of [[asset.front,asset.frontMaterial],[asset.back,asset.backMaterial],[asset.edge,asset.backMaterial]]){const m=new THREE.Mesh(geometry,material);m.castShadow=true;m.receiveShadow=true;m.userData.garmentIndex=index;g.add(m)}return g;}

export function tube(points,radius,material,segments=64){const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));return new THREE.Mesh(new THREE.TubeGeometry(path,segments,radius,10,false),material);}
export function makeHanger(material,width=2.8){
 const g=new THREE.Group();
 // The hook curls around the rail in depth, with its crown above the rod.
 // The shoulder frame is below the neckline, between the fabric surfaces.
 g.add(tube([[0,1.84,.09],[0,1.94,.10],[0,2.005,.035],[0,1.995,-.055],[0,1.92,-.09],[0,1.66,-.07],[0,1.43,0],[0,1.23,0]],.018,material));
 const shoulder=Math.min(.74,width*.26);
 g.add(tube([[0,1.23,0],[-shoulder*.5,1.12,0],[-shoulder,.93,0],[-shoulder,.88,0],[0,.86,0],[shoulder,.88,0],[shoulder,.93,0],[shoulder*.5,1.12,0],[0,1.23,0]],.018,material));
 return g;
}

export function makePriceTag(price) {
 const g=new THREE.Group(),canvas=document.createElement('canvas');canvas.width=256;canvas.height=144;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#f3e8cf';ctx.fillRect(0,0,256,144);ctx.strokeStyle='#cfc3a8';ctx.lineWidth=3;ctx.strokeRect(5,5,246,134);
 ctx.fillStyle='#9c8e73';ctx.beginPath();ctx.arc(128,20,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#242119';ctx.font='bold 43px Arial';ctx.textAlign='center';ctx.fillText('$'+Number(price).toFixed(2),128,97);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const card=new THREE.Mesh(new THREE.PlaneGeometry(.58,.33),new THREE.MeshStandardMaterial({map:texture,roughness:1,side:THREE.DoubleSide,envMapIntensity:.2}));card.position.set(.02,1.05,.29);card.rotation.z=.09;g.add(card);
 const stringMaterial=new THREE.MeshStandardMaterial({color:'#998b6f',roughness:1});g.add(tube([[0,1.4,.08],[-.025,1.28,.23],[0,1.18,.3]],.006,stringMaterial,16));return g;
}


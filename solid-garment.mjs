import fs from 'node:fs';
const path='src/garment.js';let s=fs.readFileSync(path,'utf8');const start=s.indexOf('  // Retain the source alpha');const end=s.indexOf('\n },undefined,reject)',start);
s=s.slice(0,start)+`  // Continuous oval cross-sections form a real closed volume rather than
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
  resolve({front,back,edge,frontMaterial,backMaterial,width:w,height:h});`+s.slice(end);
fs.writeFileSync(path,s);

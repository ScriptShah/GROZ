import fs from 'node:fs';
const path='src/garment.js';let s=fs.readFileSync(path,'utf8');const start=s.indexOf('  const nx=');const end=s.indexOf('\n },undefined,reject)',start);
s=s.slice(0,start)+`  const w=(right-left)/(bottom-top)*2.8,h=2.8;
  // Retain the source alpha at full texture resolution instead of quantizing
  // the silhouette into square mesh cells. Smooth low-frequency curvature
  // avoids artificial ridges across the photographed fabric.
  const front=new THREE.PlaneGeometry(w,h,48,56);
  const position=front.attributes.position,uv=front.attributes.uv;
  for(let i=0;i<position.count;i++){
   const x=position.getX(i),y=position.getY(i);
   position.setZ(i,.035+.085*Math.cos(x/w*Math.PI)*Math.cos(y/h*Math.PI*.55));
   uv.setXY(i,(left+uv.getX(i)*(right-left))/c.width,(c.height-bottom+uv.getY(i)*(bottom-top))/c.height);
  }
  front.computeVertexNormals();
  const back=front.clone();for(let i=0;i<back.attributes.position.count;i++)back.attributes.position.setZ(i,-back.attributes.position.getZ(i));back.computeVertexNormals();
  const frontMaterial=new THREE.MeshStandardMaterial({map:tex,roughness:1,metalness:0,envMapIntensity:.15,alphaTest:.05,alphaToCoverage:true,side:THREE.FrontSide});
  const backMaterial=new THREE.MeshStandardMaterial({map:tex,color:light?'#c9c0a9':'#171819',roughness:1,envMapIntensity:.15,alphaTest:.05,alphaToCoverage:true,side:THREE.BackSide});
  backMaterial.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',\`#ifdef USE_MAP
   vec4 sampledDiffuseColor = texture2D(map, vMapUv);
   diffuseColor.a *= sampledDiffuseColor.a;
   #endif\`);};
  const edge=new THREE.BufferGeometry();edge.setAttribute('position',new THREE.Float32BufferAttribute([],3));
  resolve({front,back,edge,frontMaterial,backMaterial,width:w,height:h});`+s.slice(end);
fs.writeFileSync(path,s);
const p='src/GarmentScene.jsx';s=fs.readFileSync(p,'utf8');s=s.replace('renderer.shadowMap.enabled=true','renderer.shadowMap.enabled=false').replace('Math.min(devicePixelRatio,1.75)','Math.min(devicePixelRatio,2)');
s=s.replace('  const animate=t=>{','  let previousTime=0;\n  const animate=t=>{\n   const dt=Math.min((t-previousTime)/1000||1/60,.05);previousTime=t;\n   const response=reduced?1:1-Math.exp(-18*dt);');
s=s.replace('(reduced?1:.065)','response').replace('*.012,.06)','*.012,response)').replace('detailAngle+=.003','detailAngle+=.65*dt').replace('const damping=reduced?1:.075;','const damping=reduced?1:1-Math.exp(-(pointerDown?30:22)*dt);');
s=s.replace('g.position.lerp(new THREE.Vector3(x,y,z),damping);g.scale.lerp(new THREE.Vector3(scale,scale,scale),damping);','g.position.x+=(x-g.position.x)*damping;g.position.y+=(y-g.position.y)*damping;g.position.z+=(z-g.position.z)*damping;g.scale.setScalar(g.scale.x+(scale-g.scale.x)*damping);');
fs.writeFileSync(p,s);
fs.appendFileSync('src/showroom.css','\n/* Shorter, responsive transitions. */\n.reveal{transition-duration:.42s}.product-overlay{animation-duration:.24s}.pill-button,.showroom-nav a{transition-duration:.16s}\n');

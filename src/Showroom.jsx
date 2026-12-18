import React,{useEffect,useRef} from 'react';
import * as THREE from 'three';

// Photo-based garment surfaces, shaped in depth; not fabricated 360° product scans.
export default function Showroom({products,index,onChange,onReady}){
 const host=useRef(); const state=useRef({index,onChange});state.current={index,onChange};
 useEffect(()=>{
  const el=host.current;let renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch{onReady(false);return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));el.appendChild(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.1,100);camera.position.set(0,0,11);
  const group=new THREE.Group();scene.add(group);const loader=new THREE.TextureLoader();let disposed=false;
  const meshes=products.map((p,i)=>{
   const tex=loader.load(p.images[0].local,()=>{if(!disposed)onReady(true)});tex.colorSpace=THREE.SRGBColorSpace;
   const geo=new THREE.PlaneGeometry(3.9,3.9,40,40);const pos=geo.attributes.position;
   for(let j=0;j<pos.count;j++){const x=pos.getX(j),y=pos.getY(j);pos.setZ(j,.16*Math.cos(x*1.2)+.025*Math.sin(y*9+x*5));}geo.computeVertexNormals();
   const mat=new THREE.ShaderMaterial({uniforms:{map:{value:tex}},side:THREE.DoubleSide,transparent:true,vertexShader:'varying vec2 vUv; varying float depth; void main(){vUv=uv; depth=position.z; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform sampler2D map; varying vec2 vUv; varying float depth; void main(){ vec4 c=texture2D(map,vUv); float brightness=min(c.r,min(c.g,c.b)); float a=1.0-smoothstep(0.43,0.65,brightness); if(a<0.08)discard; gl_FragColor=vec4(c.rgb*(0.95+depth*0.3),a); }'});
   const mesh=new THREE.Mesh(geo,mat);mesh.userData.index=i;group.add(mesh);return mesh;
  });
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;const ctx=shadowCanvas.getContext('2d');const gradient=ctx.createRadialGradient(64,64,2,64,64,64);gradient.addColorStop(0,'rgba(20,18,15,.26)');gradient.addColorStop(1,'rgba(20,18,15,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
  const shadowTex=new THREE.CanvasTexture(shadowCanvas);const shadows=meshes.map(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(3, .4),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));scene.add(m);return m;});
  const resize=()=>{const {width,height}=el.getBoundingClientRect();renderer.setSize(width,height);camera.aspect=width/height;camera.position.z=width<600?14:10.4;camera.updateProjectionMatrix();};const observer=new ResizeObserver(resize);observer.observe(el);resize();
  let frame,angle=0,drag=0,down=null,pointerX=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start=e=>{down={x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId)};
  const move=e=>{pointerX=(e.clientX/el.clientWidth-.5)*.18;if(down)drag=(e.clientX-down.x)*.003;};
  const end=e=>{if(!down)return;const dx=e.clientX-down.x;if(Math.abs(dx)>35)state.current.onChange(state.current.index+(dx<0?1:-1));else{const rect=el.getBoundingClientRect();const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);const hits=ray.intersectObjects(meshes);if(hits[0])state.current.onChange(hits[0].object.userData.index);}down=null;drag=0;};
  el.addEventListener('pointerdown',start);el.addEventListener('pointermove',move);el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  const animate=t=>{frame=requestAnimationFrame(animate);const target=state.current.index;angle+=(target-angle)*(reduced?1:.065);meshes.forEach((m,i)=>{let d=i-angle;while(d>products.length/2)d-=products.length;while(d< -products.length/2)d+=products.length;const a=d*1.04+drag;m.position.set(Math.sin(a)*4.7,-.05+(reduced?0:Math.sin(t*.0008+i)*.075),Math.cos(a)*2-2);m.rotation.y=-a*.26+pointerX;m.scale.setScalar(.75+.25*Math.max(0,Math.cos(a)));m.visible=Math.cos(a)>-.5;shadows[i].position.set(m.position.x,-2.06,m.position.z);shadows[i].visible=m.visible;});renderer.render(scene,camera);};frame=requestAnimationFrame(animate);
  return()=>{disposed=true;cancelAnimationFrame(frame);observer.disconnect();el.removeEventListener('pointerdown',start);el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',end);el.removeEventListener('pointercancel',end);meshes.forEach(m=>{m.geometry.dispose();m.material.uniforms.map.value.dispose();m.material.dispose()});shadows.forEach(m=>{m.geometry.dispose();m.material.dispose()});shadowTex.dispose();renderer.dispose();renderer.domElement.remove();};
 },[products]);
 return <div ref={host} className="showroom" role="img" aria-label="Interactive 3D garment collection. Drag to rotate, or use the previous and next buttons."/>;
}


import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {loadGarment,garmentInstance,tube,makeHanger,makePriceTag} from './garment';

export default function GarmentScene({items,mode='rack',index=0,onChange,onSelect,side='front',spin=true,onSideChange}){
 const host=useRef(),state=useRef();state.current={index,onChange,onSelect,side,spin,onSideChange};
 const [status,setStatus]=useState('loading');
 useEffect(()=>{
  const el=host.current;let renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch{setStatus('fallback');return;}
  let alive=true,visible=false,frame,hover=-1,pointerDown=null,dragOffset=0,detailAngle=side==='back'?Math.PI:0,rotate=0,lastSide=side;
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=false;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
  el.appendChild(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.1,100);
  const pmrem=new THREE.PMREMGenerator(renderer),environment=new RoomEnvironment();const envMap=pmrem.fromScene(environment,.04);scene.environment=envMap.texture;
  const ambient=new THREE.HemisphereLight(0xffffff,0xc2b5a2,.65);scene.add(ambient);
  const key=new THREE.DirectionalLight(0xfff8eb,1.1);key.position.set(-5,8,9);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-10;key.shadow.camera.right=10;key.shadow.camera.top=6;key.shadow.camera.bottom=-6;key.shadow.normalBias=.035;key.shadow.bias=-.0001;key.shadow.radius=5;scene.add(key);
  const fill=new THREE.DirectionalLight(0xe8efff,.35);fill.position.set(6,4,-3);scene.add(fill);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.ShadowMaterial({opacity:.005}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.75;floor.receiveShadow=true;scene.add(floor);
  const metal=new THREE.MeshStandardMaterial({color:0xc7c9cc,metalness:1,roughness:.2});
  const rack=new THREE.Group();scene.add(rack);
  if(mode==='rack'){
   rack.add(tube(Array.from({length:33},(_,i)=>{const x=-6.55+i*13.1/32;return [x,1.95+x*x*.00675,0]}),.045,metal,128));
   [-1,1].forEach(dir=>{const cap=new THREE.Mesh(new THREE.SphereGeometry(.095,24,16),metal);cap.position.set(dir*6.55,2.24,0);rack.add(cap)});
  }
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const cx=canvas.getContext('2d');const gradient=cx.createRadialGradient(64,64,2,64,64,64);gradient.addColorStop(0,'rgba(36,29,20,.25)');gradient.addColorStop(.35,'rgba(36,29,20,.14)');gradient.addColorStop(1,'rgba(36,29,20,0)');cx.fillStyle=gradient;cx.fillRect(0,0,128,128);const shadowTexture=new THREE.CanvasTexture(canvas);
  let garments=[],shadows=[];const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  Promise.all(items.map(p=>loadGarment(p.cutout,p.light))).then(assets=>{
   if(!alive)return;garments=assets.map((asset,i)=>{const g=garmentInstance(asset,i);if(mode==='rack'||mode==='detail')g.add(makeHanger(metal,asset.width));if(mode==='orbit'||mode==='lineup')g.add(makePriceTag(items[i].variants[0].price));scene.add(g);return g;});
   shadows=assets.map(()=>{const s=new THREE.Mesh(new THREE.PlaneGeometry(3.3,.65),new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,opacity:.65}));s.rotation.x=-Math.PI/2;s.position.y=-1.72;scene.add(s);return s});setStatus('ready');
  }).catch(()=>{if(alive)setStatus('fallback')});
  let mobile=false;
  const resize=()=>{const box=el.getBoundingClientRect();mobile=box.width<600;renderer.setSize(box.width,box.height);camera.aspect=box.width/box.height;const viewWidth=mode==='detail'?(mobile?3.8:5.5):(mobile?(mode==='rack'?2.45:2.8):15.5);const z=viewWidth/(2*Math.tan(THREE.MathUtils.degToRad(16))*camera.aspect);const cameraZ=mobile?(mode==='detail'?4.5:(mode==='rack'?3.15:3.55)):Math.max(mode==='detail'?6.5:7,z);camera.position.set(0,mode==='orbit'?2.3:.8,cameraZ);camera.lookAt(0,mode==='rack'?.25:0,0);camera.updateProjectionMatrix();};
  const ro=new ResizeObserver(resize);ro.observe(el);resize();
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting},{rootMargin:'100px'});io.observe(el);
  const hit=e=>{const r=el.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pointer,camera);return ray.intersectObjects(garments,true).find(h=>h.object.userData.garmentIndex!==undefined)?.object.userData.garmentIndex??-1;};
  const down=e=>{pointerDown={x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId);};
  const move=e=>{if(pointerDown){if(mode==='detail'){detailAngle+=(e.clientX-pointerDown.x)*.012;pointerDown.x=e.clientX;state.current.onSideChange?.('free');}else dragOffset=(e.clientX-pointerDown.x)*.006;}else hover=hit(e);el.style.cursor=pointerDown?'grabbing':hover>=0?'pointer':'grab';};
  const up=e=>{if(!pointerDown)return;const dx=e.clientX-pointerDown.x,dy=e.clientY-pointerDown.y;if(mode!=='detail'){if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)){state.current.onChange?.(state.current.index+(dx<0?1:-1));}else if(Math.abs(dx)<10&&Math.abs(dy)<10){const i=hit(e);if(i>=0){state.current.onChange?.(i);state.current.onSelect?.(items[i]);}}}pointerDown=null;dragOffset=0;};
  const leave=()=>{hover=-1};const cancel=()=>{pointerDown=null;dragOffset=0};
  el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointerleave',leave);el.addEventListener('pointercancel',cancel);
  let previousTime=0;
  const animate=t=>{
   const dt=Math.min((t-previousTime)/1000||1/60,.05);previousTime=t;
   const response=reduced?1:1-Math.exp(-18*dt);
   frame=requestAnimationFrame(animate);if(!visible||!garments.length)return;
   const s=state.current;let target=s.index;const count=items.length;
   while(target-rotate>count/2)target-=count;while(target-rotate< -count/2)target+=count;rotate+=(target-rotate)*response;
   if(mode==='detail'&&s.side!==lastSide){lastSide=s.side;if(s.side==='front')detailAngle=Math.round(detailAngle/(Math.PI*2))*Math.PI*2;else if(s.side==='back')detailAngle=Math.round(detailAngle/(Math.PI*2))*Math.PI*2+Math.PI;}
   const rect=el.getBoundingClientRect();const scrollTilt=reduced?0:THREE.MathUtils.clamp((innerHeight*.5-rect.top)/innerHeight,-1,1);
   garments.forEach((g,i)=>{
    let x=0,y=0,z=0,ry=0,scale=1;
    const float=reduced||!s.spin?0:Math.sin(t*.0007+i*.8)*.035;
    if(mode==='rack'){
     x=(i-(count-1)/2)*2.5;z=0;scale=mobile?1.42:1;
     const face=hover>=0?hover:s.index;ry=i===face?-.06:(i<face?.9:-.9);
     if(mobile){x=(i-s.index)*2.5;}
     y=1.95+x*x*.00675-1.95;
     g.rotation.z=0;
    }else if(mode==='orbit'){
     const angle=(i-rotate)*Math.PI*2/count+dragOffset;
     x=Math.sin(angle)*4.6;z=Math.cos(angle)*2.5-2.5;y=float;ry=-Math.sin(angle)*.2;scale=.96;
     if(mobile)x*=.7;
    }else if(mode==='lineup'){
     let d=i-rotate;while(d>count/2)d-=count;while(d< -count/2)d+=count;
     x=d*(mobile?2.2:2.65)+dragOffset;z=-Math.abs(d)*1.1;y=float;ry=-d*.08;scale=1;
    }else{
     if(!pointerDown&&!reduced&&s.spin&&s.side==='free')detailAngle+=.65*dt;
     ry=detailAngle;y=float;scale=1.16;
    }
    const damping=reduced?1:1-Math.exp(-(pointerDown?30:22)*dt);
    g.position.x+=(x-g.position.x)*damping;g.position.y+=(y-g.position.y)*damping;g.position.z+=(z-g.position.z)*damping;g.scale.setScalar(g.scale.x+(scale-g.scale.x)*damping);g.rotation.y=THREE.MathUtils.lerp(g.rotation.y,ry,damping);g.rotation.x=mode==='rack'?0:mode==='detail'?-.025:scrollTilt*.018;
    shadows[i].position.set(g.position.x,-1.72,g.position.z);shadows[i].scale.setScalar(scale);shadows[i].material.opacity=mode==='rack'?.25:.68;
   });
   renderer.render(scene,camera);
  };frame=requestAnimationFrame(animate);
  return()=>{alive=false;cancelAnimationFrame(frame);ro.disconnect();io.disconnect();el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointerleave',leave);el.removeEventListener('pointercancel',cancel);scene.traverse(o=>{if(o.isMesh&&!o.userData.hasOwnProperty('garmentIndex')){o.geometry.dispose();if(o.material!==metal)o.material.dispose()}});metal.dispose();shadowTexture.dispose();envMap.dispose();environment.dispose();pmrem.dispose();renderer.dispose();renderer.domElement.remove();};
 },[items,mode]);
 return <div className={`garment-scene ${mode}`} ref={host} aria-label={`${mode} interactive 3D garments`} role="img">{status==='loading'&&<span className="scene-loading">Preparing your showroom<span>•••</span></span>}{status==='fallback'&&<div className="scene-fallback">{items.map((p,i)=><button key={p.key} onClick={()=>{onChange?.(i);onSelect?.(p)}}><img src={p.cutout} alt={p.short}/></button>)}</div>}</div>;
}



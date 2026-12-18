import React,{useState,useEffect,useRef,useMemo} from 'react';
import {ArrowUpRight,ArrowRight,ArrowLeft,ShoppingBag,X,Plus,Minus,MoveHorizontal,Check,Menu,Pause,Play,RotateCcw,ChevronDown} from 'lucide-react';
import GarmentScene from './GarmentScene';
import catalogue from './catalogue.json';

const products=catalogue.products;
const names=['We the Kind','Kabul Never Left Me','Loyalty Certified','Best Dad','Love Without Conditions','The Sovereign Mind','Lonely Wolf','The Essential Collection','Unshaken'];
products.forEach((p,i)=>{p.short=names[i];p.key=String(p.id)});
Object.assign(products[1],{cutout:'/garments/kabul.png',colour:'Black'});
Object.assign(products[5],{cutout:'/garments/sovereign.png',colour:'Vintage White',light:true});
Object.assign(products[6],{cutout:'/garments/wolf.png',colour:'Black'});
Object.assign(products[8],{cutout:'/garments/unshaken.png',colour:'Black'});
const ivory={...products[8],key:'unshaken-ivory',cutout:'/garments/unshaken-ivory.png',colour:'Vintage White',light:true};
const featured=[products[6],products[8],products[5],products[1],ivory];
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);
const image=p=>p.cutout||p.images[0].local;
const wrap=n=>(n%featured.length+featured.length)%featured.length;

function SceneSection({mode,title,kicker,number,initial=2,onOpen,spin}){
 const [index,setIndex]=useState(initial);const active=featured[index];
 return <section className={`experience experience-${mode}`} id={mode} aria-label={`${title} interactive collection`}>
  <div className="scene-heading"><span className="eyebrow">{kicker}</span>{mode!=='rack'&&<h2>{title}</h2>}</div>
  <div className="scene-stage"><GarmentScene items={featured} mode={mode} index={index} onChange={n=>setIndex(wrap(n))} onSelect={onOpen} spin={spin}/><button className="round scene-prev" aria-label={`Previous ${mode} garment`} onClick={()=>setIndex(wrap(index-1))}><ArrowLeft size={19}/></button><button className="round scene-next" aria-label={`Next ${mode} garment`} onClick={()=>setIndex(wrap(index+1))}><ArrowRight size={19}/></button></div>
  <div className="scene-caption" aria-live="polite"><strong>{active.short}</strong><span>{money(active.variants[0].price)} <b>·</b> {active.colour}</span></div>
  {mode==='rack'&&<h1>{title}</h1>}
  <button className="pill-button" onClick={()=>onOpen(active)}>See availability <ArrowUpRight size={13}/></button>
  <div className="scene-footer"><span>{number} / {mode.toUpperCase()}</span><span><MoveHorizontal size={14}/>{mode==='rack'?'HOVER TO TURN · CLICK TO DISCOVER':'DRAG TO EXPLORE · CLICK TO SHOP'}</span><div className="dots">{featured.map((p,i)=><button key={p.key} aria-label={`${mode}: ${p.short} ${p.colour}`} aria-pressed={index===i} className={index===i?'active':''} onClick={()=>setIndex(i)}/>)}</div></div>
 </section>;
}

function ProductView({product,onClose,onAdd,onViewBag}){
 const [choice,setChoice]=useState(product),[size,setSize]=useState('M'),[side,setSide]=useState('front'),[spin,setSpin]=useState(false),[added,setAdded]=useState(false);
 const itemList=useMemo(()=>[choice],[choice]);
 const variants=product.variants;const colours=[...new Set(variants.map(v=>v.title.includes(' / ')?v.title.split(' / ')[0]:product.colour||'Original'))];
 const [colour,setColour]=useState(product.colour||colours[0]);
 const current=variants.find(v=>{const parts=v.title.split(' / ');return parts.at(-1)===size&&(parts.length===1||parts[0]===colour)});
 const sizes=[...new Set(variants.map(v=>v.title.split(' / ').at(-1)))];
 const changeColour=c=>{setColour(c);setAdded(false);if(product.id===products[8].id){setChoice(c==='Vintage White'?ivory:c==='Black'?products[8]:{...product,cutout:null,colour:c,images:[products[8].images[2]]});}else setChoice(product)};
 const close=useRef();useEffect(()=>{close.current?.focus()},[]);
 return <div className="product-view"><div className="viewer-bar"><a className="logo" href="#" onClick={e=>{e.preventDefault();onClose()}}>GORZ.</a><span>THE STUDIO / {product.short.toUpperCase()}</span><button ref={close} className="round" onClick={onClose} aria-label="Close product viewer"><X size={20}/></button></div>
  <div className="viewer-layout"><div className="viewer-stage">{choice.cutout?<GarmentScene items={itemList} mode="detail" side={side} spin={spin} onSideChange={setSide}/>:<img className="viewer-photo" src={choice.images[0].local||choice.images[0].src} alt={choice.title}/>}
   {choice.cutout&&<div className="viewer-tools"><div className="segmented"><button className={side==='front'?'selected':''} onClick={()=>{setSide('front');setSpin(false)}}>Front</button><button className={side==='back'?'selected':''} onClick={()=>{setSide('back');setSpin(false)}}>Back</button></div><button className="round" aria-label={spin?'Pause rotation':'Rotate garment'} onClick={()=>{setSpin(!spin);setSide('free')}}>{spin?<Pause size={15}/>:<RotateCcw size={15}/>}</button><span>DRAG TO SPIN</span></div>}
  </div><div className="viewer-info"><span className="eyebrow">GORZ. ORIGINALS</span><h2>{product.short}</h2><p className="viewer-price">{money(current?.price||variants[0].price)}</p><p className="viewer-description">A story worth wearing. Make it part of yours.</p>
   <fieldset><legend>Colour <span>{colour}</span></legend><div className="colour-options">{colours.map(c=><button key={c} aria-label={`Colour ${c}`} aria-pressed={colour===c} className={colour===c?'selected':''} onClick={()=>changeColour(c)}><i style={{background:c.includes('White')?'#e8dfcb':c==='Sand'?'#c4b091':c==='Black'?'#242523':c==='Gray'?'#888580':c==='Mocha'?'#776353':c==='Crimson'?'#77323d':'#55574e'}}/><span>{c}</span></button>)}</div></fieldset>
   <fieldset><legend>Size <span>{size}</span></legend><div className="size-options">{sizes.map(s=><button key={s} aria-pressed={size===s} className={size===s?'selected':''} onClick={()=>{setSize(s);setAdded(false)}}>{s}</button>)}</div></fieldset>
   <button className="dark-button wide" disabled={!current?.available} onClick={()=>{onAdd(product,current);setAdded(true)}}>{added?<><Check size={17}/> Added to bag</>:<> {current?.available?'Add to bag':'Unavailable'} — {money(current?.price||variants[0].price)} <Plus size={17}/></>}</button>
   {added&&<button className="text-link" onClick={onViewBag}>View your bag <ArrowRight size={16}/></button>}
   <p className="detail-note">Demo pricing in USD · No orders or payments.</p><a className="text-link" href={`https://gorz.store/products/${product.handle}`} target="_blank" rel="noreferrer">Details & fit on GORZ. <ArrowUpRight size={14}/></a>
   {choice.cutout&&<p className="render-note">Interactive visualization from product photography. Back and depth are approximations.</p>}
  </div></div></div>;
}

export default function App(){
 const [selected,setSelected]=useState(null),[bagOpen,setBagOpen]=useState(false),[menu,setMenu]=useState(false),[filter,setFilter]=useState('All pieces'),[spin,setSpin]=useState(true),[section,setSection]=useState('rack');
 const [bag,setBag]=useState(()=>{try{return JSON.parse(localStorage.getItem('gorz-bag')||'[]').filter(x=>x.variant&&x.product&&x.qty>0)}catch{return []}});
 const modalRef=useRef();
 useEffect(()=>{try{localStorage.setItem('gorz-bag',JSON.stringify(bag))}catch{}},[bag]);
 useEffect(()=>{
  const io=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting)setSection(e.target.id)})},{threshold:.35});document.querySelectorAll('.experience').forEach(e=>io.observe(e));
  const reveals=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');reveals.unobserve(e.target)}}),{threshold:.1});document.querySelectorAll('.reveal').forEach(e=>reveals.observe(e));return()=>{io.disconnect();reveals.disconnect()};
 },[]);
 useEffect(()=>{if(!selected&&!bagOpen)return;const previous=document.activeElement;const key=e=>{if(e.key==='Escape'){setSelected(null);setBagOpen(false)}if(e.key==='Tab'){const nodes=modalRef.current?.querySelectorAll('button:not(:disabled),a[href],select');if(!nodes?.length)return;const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};document.body.style.overflow='hidden';window.addEventListener('keydown',key);if(bagOpen)modalRef.current?.querySelector('button')?.focus();return()=>{document.body.style.overflow='';window.removeEventListener('keydown',key);previous?.focus()}},[selected,bagOpen]);
 const add=(product,variant)=>setBag(old=>{const exists=old.find(x=>x.variant.id===variant.id);return exists?old.map(x=>x.variant.id===variant.id?{...x,qty:x.qty+1}:x):[...old,{product,variant,qty:1}]});
 const quantity=(id,d)=>setBag(old=>old.map(x=>x.variant.id===id?{...x,qty:x.qty+d}:x).filter(x=>x.qty>0));
 const count=bag.reduce((n,x)=>n+x.qty,0);
 return <>
  <div className="announcement">DESIGN DEMO · NO ORDERS OR PAYMENTS <span>Explore the GORZ. showroom <ArrowUpRight size={11}/></span></div>
  <header><a className="logo" href="#">GORZ<span>.</span></a><nav className={menu?'expanded':''}><a href="#rack" onClick={()=>setMenu(false)}>The showroom</a><a href="#collection" onClick={()=>setMenu(false)}>Shop all</a><a href="#story" onClick={()=>setMenu(false)}>Our story</a></nav><div className="header-right"><span className="currency">US / USD $</span><button className="bag-button" onClick={()=>setBagOpen(true)}><ShoppingBag size={18}/> Bag <span className="count">{count}</span></button><button className="mobile-menu" aria-label="Toggle navigation" onClick={()=>setMenu(!menu)}><Menu size={20}/></button></div></header>
  <main>
   <div className="showroom-nav"><span><i/> THE INTERACTIVE SHOWROOM</span><div>{['rack','orbit','lineup'].map((m,i)=><a href={`#${m}`} key={m} aria-current={section===m?'location':undefined} className={section===m?'active':''}>0{i+1} {m}</a>)}</div><button aria-label={spin?'Pause ambient motion':'Resume ambient motion'} onClick={()=>setSpin(!spin)}>{spin?<Pause size={12}/>:<Play size={12}/>}<span>{spin?'MOTION ON':'MOTION OFF'}</span></button></div>
   <SceneSection mode="rack" title="NEW ARRIVALS" kicker="FRESH ON THE RAIL" number="01" onOpen={setSelected} spin={spin}/>
   <div className="chapter-divider"><span>WEAR YOUR STORY.</span><a href="#orbit">A new perspective <ChevronDown size={14}/></a><span>GORZ. / COLLECTION 001</span></div>
   <SceneSection mode="orbit" title="THE COLLECTION" kicker="SPIN TO EXPLORE" number="02" initial={1} onOpen={setSelected} spin={spin}/>
   <SceneSection mode="lineup" title="THE LINEUP" kicker="FIND YOUR EVERYDAY" number="03" initial={3} onOpen={setSelected} spin={spin}/>
   <div className="marquee"><span>MADE TO MEAN SOMETHING</span><b>✳</b><span>WORN YOUR WAY</span><b>✳</b><span>GORZ. ORIGINALS</span><b>✳</b><span>MADE TO MEAN SOMETHING</span><b>✳</b></div>
   <section className="collection section reveal" id="collection"><div className="section-heading"><div><span className="eyebrow">THE COMPLETE COLLECTION</span><h2>Find your everyday.</h2></div><p>Stories you connect with.<br/>Pieces you keep coming back to.</p></div><div className="filters">{['All pieces','Graphic tees','Essentials'].map(f=><button key={f} className={filter===f?'selected':''} onClick={()=>setFilter(f)}>{f} {f==='All pieces'&&<sup>{products.length}</sup>}</button>)}<span>DESIGNED TO BE YOU.</span></div><div className="product-grid">{products.filter(p=>filter==='All pieces'||(filter==='Essentials'?p===products[7]:p!==products[7])).map((p,i)=><button key={p.id} className="product-card" onClick={()=>setSelected(p)}><div className={`product-image ${p.cutout?'cutout-card':''}`}><img src={image(p)} alt={p.title} loading="lazy"/><span className="product-tag">{p.cutout?'EXPLORE IN 3D':p===products[7]?'3-PIECE SET':'GORZ. ORIGINAL'}</span><span className="quick-add"><Plus size={19}/></span></div><div className="product-info"><h3>{p.short}</h3><span>{money(p.variants[0].price)}</span></div><p>{p.variants[0].title.includes('/')?p.variants[0].title.split('/')[0]:'Signature collection'} <span>↗</span></p></button>)}</div></section>
   <section className="story reveal" id="story"><div className="story-photo"><img src={products[1].images[1].local} alt="GORZ Kabul tee styled in the city" loading="lazy"/><span>ROOTED IN SOMETHING REAL.</span></div><div className="story-copy"><span className="eyebrow">THE SPIRIT OF GORZ.</span><h2>Not just what<br/>you wear.<br/><em>Who you are.</em></h2><p>A place. A belief. A bond that never breaks. Every GORZ. graphic has something to say. Find the one that feels like you — and take it into your everyday.</p><a className="light-button" href="#collection">Find your story <ArrowUpRight size={17}/></a><span className="story-signature">GORZ.</span></div></section>
  </main>
  <footer><div className="footer-top"><a className="logo" href="#">GORZ.</a><p>Independent spirit.<br/>Everyday expression.</p><a href="https://gorz.store/pages/contact" target="_blank" rel="noreferrer">Get in touch <ArrowUpRight size={15}/></a><a href="https://gorz.store/policies/shipping-policy" target="_blank" rel="noreferrer">Shipping & returns <ArrowUpRight size={15}/></a></div><div className="footer-bottom"><span>© {new Date().getFullYear()} GORZ.</span><span>WEAR YOUR STORY.</span><a href="https://gorz.store/policies/privacy-policy">Privacy policy</a></div></footer>
  {selected&&<div className="product-overlay" ref={modalRef} role="dialog" aria-modal="true" aria-label={selected.short}><ProductView key={selected.key} product={selected} onClose={()=>setSelected(null)} onAdd={add} onViewBag={()=>{setSelected(null);setBagOpen(true)}}/></div>}
  {bagOpen&&<div className="overlay" onClick={()=>setBagOpen(false)}><section ref={modalRef} className="drawer" role="dialog" aria-modal="true" aria-label="Your bag" onClick={e=>e.stopPropagation()}><button className="close" aria-label="Close bag" onClick={()=>setBagOpen(false)}><X/></button><span className="eyebrow">THE GOOD STUFF</span><h2>Your bag <sup>({count})</sup></h2>{bag.length===0?<div className="empty"><ShoppingBag size={45} strokeWidth={1}/><h3>Your story starts here.</h3><p>Find a piece that feels like you.</p><button className="dark-button" onClick={()=>{setBagOpen(false);document.querySelector('#collection').scrollIntoView({behavior:'smooth'})}}>Explore the collection <ArrowRight size={16}/></button></div>:<><div className="bag-items">{bag.map(x=><div className="bag-item" key={x.variant.id}><img src={image(x.product)} alt={x.product.short}/><div><h3>{x.product.short}</h3><p>{x.variant.title}</p><div className="qty"><button aria-label={`Remove one ${x.product.short}`} onClick={()=>quantity(x.variant.id,-1)}><Minus size={13}/></button><span>{x.qty}</span><button aria-label={`Add one ${x.product.short}`} onClick={()=>quantity(x.variant.id,1)}><Plus size={13}/></button></div></div><span>{money(x.qty*Number(x.variant.price))}</span></div>)}</div><div className="subtotal"><span>Subtotal</span><strong>{money(bag.reduce((n,x)=>n+x.qty*Number(x.variant.price),0))}</strong></div><p className="detail-note">This is a design demonstration. Your bag is saved on this device; no order will be placed.</p><button className="dark-button wide" disabled>Demo only — checkout disabled</button></>}</section></div>}
 </>;
}


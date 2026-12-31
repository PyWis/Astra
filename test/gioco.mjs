// Carica il gioco in Node, con un finto browser: i test girano senza installare nulla.
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const qui=new URL('..',import.meta.url), leggi=f=>readFileSync(new URL(f,qui),'utf8');
function elemento(){
  const figli=[], classi=new Set(), base={style:{setProperty(){}},dataset:{},children:figli,childNodes:figli,textContent:'',innerHTML:'',width:1,height:1,clientWidth:800,clientHeight:600,
    classList:{add:(...c)=>c.forEach(x=>classi.add(x)),remove:(...c)=>c.forEach(x=>classi.delete(x)),contains:c=>classi.has(c),toggle(c,v){ (v??!classi.has(c))?classi.add(c):classi.delete(c); }},
    append:(...n)=>figli.push(...n), appendChild:n=>figli.push(n), replaceChildren(...n){ figli.length=0; figli.push(...n); }, getContext:()=>pennello, getBoundingClientRect:()=>({width:100,height:40,left:0,top:0}),
    querySelector:()=>elemento(), get firstElementChild(){ return figli[0]||(figli[0]=elemento()); }, get lastElementChild(){ if(figli.length<2) while(figli.length<2) figli.push(elemento()); return figli.at(-1); }};
  return new Proxy(base,{get:(o,k)=>k in o?o[k]:typeof k==='string'&&/^(add|remove|set|focus|blur|scroll|click)/.test(k)?()=>{}:undefined});
}
const pennello=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='measureText'?()=>({width:50}):()=>new Proxy({},{get:()=>()=>{}}),set:(o,k,v)=>(o[k]=v,true)});
export function nuovoGioco(){
  const ids={}, mem=new Map(), finestra={console,Math:Object.create(Math,Object.getOwnPropertyDescriptors(Math)),innerWidth:1280,innerHeight:720,devicePixelRatio:1,performance,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,requestAnimationFrame:()=>0,addEventListener(){},matchMedia:()=>({matches:false}),
    localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)},
    document:{getElementById:i=>ids[i]||(ids[i]=elemento(),i==='bub'&&ids[i].append(elemento(),elemento(),elemento()),ids[i]),createElement:()=>elemento(),createTextNode:t=>({textContent:t}),querySelectorAll:()=>[],addEventListener(){},body:elemento(),hidden:false}};
  finestra.window=finestra; const c=vm.createContext(finestra), gioco=codice=>vm.runInContext(codice,c);
  for(const [,f] of leggi('index.html').matchAll(/<script src="(js\/[^"]+)">/g)) vm.runInContext(leggi(f),c,{filename:f});
  gioco(`start(true); runScene(null); G.scelta='cerchio'; G.king=null; onThrone(); beginReign();
    const passi=(s,ogni)=>{ for(let i=0;i<s*60&&!R.done;i++){ G.dawn=0; updateReign(1/60); if(ogni) ogni(); update(1/60); updateCam(1/60); if(talk) nextBubble(); } };
    const inCampo=(dove,punti)=>{ R.loc=dove; R.mount='cavallo'; R.inf[dove]=punti; enterPlace(); P.inv=0; };
    const nemico=(tipo,x,l=2)=>{ const f={l,tipo,x,home:x,hide:false,awake:true,y:GY,f:-1,vx:0,vy:0,hp:900,max:900,sp:120,s:1.1,st:'run',t:0,cd:9,ph:0,hurt:0,seed:.5}; FIELD.foes=[f]; FIELD.done=false; return f; };`);
  return gioco;
}

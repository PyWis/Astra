/* =========================================================
   ASTRA 1351 — il motore: UTILITÀ · MONDO · STATO · INPUT · FISICA
   I file si caricano nell'ordine scritto in index.html e condividono le stesse variabili.
   ========================================================= */

/* ---------------- UTILITÀ ---------------- */
const $=id=>document.getElementById(id), cv=$('c'), mainCtx=cv.getContext('2d');
let ctx=mainCtx;
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,k)=>a+(b-a)*k, ease=k=>k<.5?2*k*k:1-2*(1-k)*(1-k);
const hash=(a,b)=>{ const s=Math.sin(a*12.9898+b*78.233)*43758.5453; return s-Math.floor(s); };
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const IS_TOUCH=matchMedia('(pointer:coarse)').matches;
const TAU=Math.PI*2;
function line(a,b,c,d){ ctx.beginPath(); ctx.moveTo(a,b); ctx.lineTo(c,d); ctx.stroke(); }
function ell(x,y,rx,ry){ ctx.beginPath(); ctx.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,TAU); ctx.fill(); }
function poly(p){ ctx.beginPath(); ctx.moveTo(p[0][0],p[0][1]); for(let i=1;i<p.length;i++) ctx.lineTo(p[i][0],p[i][1]); ctx.closePath(); }
function fillPoly(p,c){ if(c) ctx.fillStyle=c; poly(p); ctx.fill(); }
// curva morbida chiusa attraverso i punti medi
function blob(p,c){ if(c) ctx.fillStyle=c; const n=p.length, m=i=>[(p[i%n][0]+p[(i+1)%n][0])/2,(p[i%n][1]+p[(i+1)%n][1])/2]; ctx.beginPath(); ctx.moveTo(...m(0)); for(let i=1;i<=n;i++) ctx.quadraticCurveTo(p[i%n][0],p[i%n][1],...m(i)); ctx.fill(); }
// arto affusolato fra a e b
function limb(a,b,r0,r1,c){ if(c) ctx.fillStyle=c; const q=Math.atan2(b.y-a.y,b.x-a.x); ctx.beginPath(); ctx.arc(a.x,a.y,r0,q+Math.PI/2,q+Math.PI*1.5); ctx.arc(b.x,b.y,r1,q-Math.PI/2,q+Math.PI/2); ctx.closePath(); ctx.fill(); }
function star(x,y,r){ ctx.beginPath(); for(let i=0;i<8;i++){ const a=i*Math.PI/4-Math.PI/2, q=i%2?r*.24:r; ctx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q); } ctx.closePath(); ctx.fill(); }
function crescent(x,y,r,rot=0){ ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.beginPath(); ctx.arc(0,0,r,.6,TAU-.6); ctx.arc(r*.42,0,r*.72,TAU-.86,.86,true); ctx.closePath(); ctx.fill(); ctx.restore(); }
function lin(x0,y0,x1,y1,...st){ const g=ctx.createLinearGradient(x0,y0,x1,y1); st.forEach((s,i)=>Array.isArray(s)?g.addColorStop(s[0],s[1]):g.addColorStop(i/(st.length-1),s)); return g; }
function lancet(x,y,w,h){ const s=w*.95; ctx.beginPath(); ctx.moveTo(x,y+h); ctx.lineTo(x,y+s); ctx.quadraticCurveTo(x+w*.04,y+s*.38,x+w/2,y); ctx.quadraticCurveTo(x+w*.96,y+s*.38,x+w,y+s); ctx.lineTo(x+w,y+h); ctx.closePath(); }

// sprite: ciò che è fermo si dipinge una volta su canvas fuori schermo e poi si ricopia
const SPR=new Map(), GLOWS={};
const newCanvas=(w,h)=>{ const c=document.createElement('canvas'); c.width=Math.max(1,Math.ceil(w)); c.height=Math.max(1,Math.ceil(h)); return c; };
function paintOn(c,k,ox,oy,fn){ const o=ctx; ctx=c.getContext('2d'); ctx.setTransform(k,0,0,k,ox*k,oy*k); try{ fn(); } finally{ ctx=o; } }
function sprite(key,x,y,w,h,ox,oy,fn){ let c=SPR.get(key); if(!c){ const k=clamp(DPR*SC*ZMAX,.6,2); c=newCanvas(w*k,h*k); c.k=k; paintOn(c,k,ox,oy,fn); SPR.set(key,c); } ctx.drawImage(c,x-ox,y-oy,c.width/c.k,c.height/c.k); }
function glow(x,y,rx,rgb,a,ry=rx,mode='lighter'){
  if(a<=.004||rx<=0) return;
  let c=GLOWS[rgb]; if(!c){ c=GLOWS[rgb]=newCanvas(128,128); const p=c.getContext('2d'), g=p.createRadialGradient(64,64,0,64,64,64);
    for(const [s,v] of [[0,1],[.15,.72],[.35,.36],[.6,.12],[.8,.03],[1,0]]) g.addColorStop(s,`rgba(${rgb},${v})`); p.fillStyle=g; p.fillRect(0,0,128,128); }
  const oa=ctx.globalAlpha, om=ctx.globalCompositeOperation; ctx.globalAlpha=oa*Math.min(1,a); ctx.globalCompositeOperation=mode;
  ctx.drawImage(c,x-rx,y-ry,rx*2,ry*2); ctx.globalAlpha=oa; ctx.globalCompositeOperation=om;
}
// controluce: un filo di luce lungo il bordo della figura
let RIM=null;
function rimmed(x,y,l,t,r,b,col,scale,fn){
  const k=clamp(scale,.5,3.4), w=Math.ceil((l+r)*k), h=Math.ceil((t+b)*k);
  if(!RIM) RIM=[newCanvas(1,1),newCanvas(1,1)];
  for(const c of RIM){ if(c.width<w||c.height<h){ c.width=Math.max(w,c.width); c.height=Math.max(h,c.height); } else { const p=c.getContext('2d'); p.setTransform(1,0,0,1,0,0); p.globalCompositeOperation='source-over'; p.clearRect(0,0,c.width,c.height); } }
  paintOn(RIM[0],k,l-x,t-y,fn);
  const p=RIM[1].getContext('2d'); p.setTransform(1,0,0,1,0,0); p.drawImage(RIM[0],0,0); p.globalCompositeOperation='source-in'; p.fillStyle=col; p.fillRect(0,0,w,h); p.globalCompositeOperation='source-over';
  const put=(c,dx,dy)=>ctx.drawImage(c,0,0,w,h,x-l+dx,y-t+dy,w/k,h/k);
  put(RIM[1],1.1,-1); put(RIM[1],-1,-.7); put(RIM[0],0,0);
}

/* ---------------- MONDO ---------------- */
const GY=600, WORLD=3200, CS=1.75;             // quota del pavimento, larghezza della sala, scala delle figure
const THRONE_X=2600, MARK_X=1985, WIN_X=2200, DOOR_X=3060;
const TABLES=[{x:760,w:290,h:74},{x:1440,w:290,h:74}];
const STEPS=[[2310,2875,26],[2345,2840,52],[2380,2805,78]];   // pedana del trono
const WINDOWS=[600,1000,1400,1800,2200];
// il luogo in cui si trova Astra: la sala, un villaggio o un bosco
const HALL={kind:'hall',w:WORLD,min:150,max:3010,steps:STEPS,get tables(){ return G?.oscuro?[]:TABLES; }};   // nel castello oscuro i tavoli non ci sono
let LOC=HALL;
const floorH=x=>LOC.steps.reduce((h,s)=>x>s[0]&&x<s[1]?s[2]:h,0);
let W,H,DPR,SC,ZMAX,VIG;
function resize(){
  DPR=Math.min(2,devicePixelRatio||1); W=innerWidth; H=innerHeight; cv.width=W*DPR; cv.height=H*DPR; cv.style.width=W+'px'; cv.style.height=H+'px';
  SC=Math.min(H/720,W/860); ZMAX=clamp(W/(SC*980),1,1.32); SPR.clear(); RIM=null;
  VIG=newCanvas(W/4,H/4); const p=VIG.getContext('2d'), a=VIG.width, b=VIG.height, g=p.createRadialGradient(a/2,b*.55,Math.min(a,b)*.45,a/2,b*.55,Math.max(a,b)*.74); g.addColorStop(0,'rgba(3,5,12,0)'); g.addColorStop(.6,'rgba(3,5,12,.2)'); g.addColorStop(1,'rgba(3,5,12,.7)'); p.fillStyle=g; p.fillRect(0,0,a,b);
}

/* ---------------- STATO ----------------
   G.vita, G.karma e G.scelta sono i dati da portare nelle prossime scene. */
let G=null, P=null, keys={};
const VITA_MAX=1000, KARMA_MAX=1000;
function newGame(atChoice){
  G={mode:'play',vita:VITA_MAX,karma:0,scelta:null,t:0,slow:1,shake:0,flash:0,blue:0,broken:false,eyes:0,
     cam:{x:0,z:1,g:.83},view:null,king:null,wolf:null,crown:null,orb:null,beam:null,circle:null,door:0,parts:[],rings:[],talked:false,free:false,seated:false};
  P={x:230,y:GY,vx:0,vy:0,f:1,ground:true,coyote:0,buf:0,phase:0,land:0,over:null,auto:null,pose:null,off:0};
  newReign(); G.dawn=0; LOC=HALL; document.body.classList.remove('field'); $('skills').classList.add('hidden');
  G.king=mkFig(THRONE_X,GY-78,-1,KING.sit); G.king.crown=true; G.king.sit=true;
  G.guards=[mkFig(2412,GY-78,-1,KING.stand),mkFig(2770,GY-78,-1,KING.stand)];
  if(atChoice){ P.x=MARK_X; G.talked=true; }
  P.pose=clone(astraTarget()); initChains(); G.cam.x=clamp(P.x,halfW(),WORLD-halfW()); updateHUD();
  runScene(atChoice?sceneChoice():null);
}
const clone=o=>JSON.parse(JSON.stringify(o));
function mkFig(x,y,f,pose){ return {x,y,f,pose:clone(pose),tgt:pose,phase:rnd(0,6),vx:0,run:false,hurt:0,fear:0}; }
const signed=n=>(n>0?'+':n<0?'−':'')+Math.abs(n);
function updateHUD(){
  $('vVal').textContent=`${G.vita} / ${VITA_MAX}`; $('vBar').style.width=Math.min(1,G.vita/VITA_MAX)*100+'%'; $('vExtra').style.width=clamp((G.vita-VITA_MAX)/1500,0,1)*100+'%'; $('vVal').style.color=G.vita>VITA_MAX?'#ffd98a':'';
  $('kVal').textContent=signed(G.karma); $('kVal').className=G.karma>0?'pos':G.karma<0?'neg':'';
  const k=clamp(Math.abs(G.karma)/KARMA_MAX,0,1)*50, b=$('kBar').style; b.width=k+'%'; b.left=(G.karma<0?50-k:50)+'%'; b.background=G.karma<0?'linear-gradient(90deg,#6a4bb0,#b09be0)':'linear-gradient(90deg,#b8955a,#e8c97a)';
}
function addKarma(n,why){ G.karma+=n; updateHUD(); if(R&&R.on) seatUI(); const t=$('toast'); if(n) suono(n>0?'karmaSu':'karmaGiu'); t.className=''; t.style.color=n>0?'#f0d48a':n<0?'#b9a3ec':'#cfe4fb'; t.textContent=n?`Karma ${signed(n)}`:'Karma 0'; const s=document.createElement('small'); s.textContent=why; t.appendChild(s); void t.offsetWidth; t.className='go'; }

/* ---------------- INPUT ---------------- */
const MAP={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'U',KeyW:'U',Space:'U'};
function press(code){
  if(!G) return;
  if(mapOpen){ mapKey(code); return; }
  if(G.mode==='crew'){ if(code==='Escape'||code==='KeyG') closeCrew(); return; }
  if(G.mode==='look'){ if(code==='Escape'||code==='KeyC') closeLook(); return; }
  if(code==='KeyN'){ Musica.alterna(); return; }
  if(code==='KeyB'){ Suoni.alterna(); return; }
  if(code==='KeyM'||code==='KeyX'||code==='KeyE'){ if(!talk){ useAct(code); return; } }
  if(LOC!==HALL&&!talk&&!choosing){ const q=/^(?:Digit|Numpad)([1-4])$/.exec(code); if(q){ premi(+q[1]-1); return; } const z=/^(?:Digit|Numpad)([56])$/.exec(code); if(z){ drink(z[1]-5); return; } }
  if(code==='KeyP'||code==='Escape'){ setPause(G.mode!=='pause'); return; }
  if(G.mode==='pause'||G.mode==='end'||(G.presa&&!talk)) return;
  if(LOC!==HALL&&!talk&&!choosing){ if(/^Shift/.test(code)){ schiva(); return; } if(code==='KeyS'||code==='ArrowDown'){ para(); return; } }
  if(G.fata&&(code==='KeyC'||code==='KeyG')) return;
  if(code==='KeyC'){ openLook(); return; }
  if(code==='KeyR'){ curaFenrir(); return; }
  if(code==='KeyF'){ if(LOC!==HALL) elimina(); else if(!talk) usaAnello(); return; }
  if(code==='KeyG'){ openCrew(); return; }
  if(choosing){ const n=/^(?:Digit|Numpad)(\d)$/.exec(code), i=n&&(+n[1]||10); if(i&&i<=nChoice) choosing(i-1); return; }
  if(talk){ if(['Enter','Space','ArrowRight','KeyX'].includes(code)) nextBubble(); return; }
  const m=MAP[code]; if(!m) return; if(m==='U'&&!keys.U) P.buf=.13; keys[m]=true;
}
const release=code=>{ const q=/^(?:Digit|Numpad)([1-4])$/.exec(code); if(q) lascia(+q[1]-1); const m=MAP[code]; if(m) keys[m]=false; };
addEventListener('keydown',e=>{ if(mapOpen&&/^Arrow/.test(e.code)&&e.target.closest?.('#side')) return; if(e.target.closest?.('button')&&(e.code==='Enter'||e.code==='Space')) return; if(MAP[e.code]) e.preventDefault(); if(!e.repeat) press(e.code); });
addEventListener('keyup',e=>release(e.code));
function setPause(on){ if(!G||G.mode==='end') return; if(on&&G.mode==='play'){ G.mode='pause'; keys={}; $('pause').classList.remove('hidden'); $('resumeBtn').focus(); } else if(!on&&G.mode==='pause'){ G.mode='play'; $('pause').classList.add('hidden'); } }
addEventListener('blur',()=>{ keys={}; annullaCarica(); }); document.addEventListener('visibilitychange',()=>{ if(document.hidden&&!mapOpen) setPause(true); });
document.querySelectorAll('#touch button').forEach(b=>{ const c=b.dataset.k, up=()=>{ b.classList.remove('on'); release(c); };
  b.addEventListener('pointerdown',e=>{ e.preventDefault(); try{ b.setPointerCapture(e.pointerId); }catch(_){} b.classList.add('on'); press(c); }); for(const n of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(n,up); b.addEventListener('contextmenu',e=>e.preventDefault()); });

/* ---------------- FISICA DI ASTRA: sinistra, destra, salto ---------------- */
function updateAstra(dt){
  let dir=G.free||!G.talked?(keys.R?1:0)-(keys.L?1:0):0, maxV=330;
  if(P.auto!==null){ const d=P.auto-P.x; if(Math.abs(d)<7){ P.x=P.auto; P.auto=null; P.vx=0; dir=0; P.f=1; } else { dir=Math.sign(d); maxV=170; } }
  if(LOC===HALL) seatLogic(); if(G.seated||P.down) dir=0; if(G.cling){ maxV*=.12; P.buf=0; }
  P.land=Math.max(0,P.land-dt); P.buf-=dt; P.coyote=P.ground?.1:P.coyote-dt;
  if(P.dash>0) dir=0;
  if(dir){ P.vx=clamp(P.vx+dir*(P.ground?1700:1100)*dt*(Math.sign(P.vx)===-dir?1.8:1),-maxV,maxV); P.f=dir; } else { const fr=(P.ground?2200:500)*dt; P.vx=Math.abs(P.vx)<=fr?0:P.vx-Math.sign(P.vx)*fr; }
  if(P.buf>0&&P.coyote>0&&!G.seated&&(G.free||!G.talked)){ P.vy=-860; P.coyote=P.buf=0; P.ground=false; suono('salto'); dust(P.x,P.y,4); }
  if(!keys.U&&P.vy<-360) P.vy=-360;
  P.vy=Math.min(1400,P.vy+2250*dt);
  passoSchivata(dt);
  // orizzontale, contro i tavoli
  P.x=clamp(P.x+P.vx*dt,LOC.min,LOC.max);
  for(const t of LOC.tables) if(!t.soft&&P.x+13>t.x&&P.x-13<t.x+t.w&&P.y>GY-t.h+1){ P.x=P.vx>0?t.x-13.01:t.x+t.w+13.01; P.vx=0; }
  // verticale
  const was=P.ground, vy=P.vy, py=P.y; P.y+=P.vy*dt; let fl=GY-floorH(P.x);
  for(const t of LOC.tables) if(P.x+13>t.x&&P.x-13<t.x+t.w&&py<=GY-t.h+1) fl=Math.min(fl,GY-t.h);
  P.ground=false;
  if(P.y>=fl||(was&&vy>=0&&fl-P.y<30)){ if(was) P.off+=P.y-P.vy*dt-fl; P.y=fl; P.vy=0; P.ground=true; if(!was&&vy>320){ P.land=.13; suono('atterra'); dust(P.x,P.y,6); } }
  P.off*=Math.exp(-dt*16);                      // i gradini si salgono senza scatti
  if(P.ground&&Math.abs(P.vx)>15) P.phase+=Math.abs(P.vx)*dt/36;
  const T=astraTarget(), k=1-Math.exp(-dt*(P.ground&&Math.abs(P.vx)>15?28:11)); mixPose(P.pose,T,k);
  updateChains(dt);
}
function dust(x,y,n){ for(let i=0;i<n;i++) G.parts.push({x:x+rnd(-10,10),y:y-2,vx:rnd(-60,60),vy:rnd(-25,-5),g:0,t:0,d:rnd(.3,.6),r:rnd(5,10),c:'150,160,185',a:.35,m:'source-over'}); }
function mixPose(p,T,k){ p.lean=lerp(p.lean,T.lean,k); p.hip=lerp(p.hip,T.hip,k); p.nod=lerp(p.nod||0,T.nod||0,k); for(let i=0;i<2;i++) for(let j=0;j<p.L[i].length;j++) p.L[i][j]=lerp(p.L[i][j],T.L[i][j],k); for(let i=0;i<2;i++) for(let j=0;j<2;j++) p.A[i][j]=lerp(p.A[i][j],T.A[i][j],k); }


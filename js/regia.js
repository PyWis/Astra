/* ---------------- REGIA ----------------
   Ogni scena è un generatore: `yield` aspetta una condizione, così i tempi si leggono in ordine.
   Per aggiungere una scena basta scrivere un altro generatore. */
let scene=null, waiting=null, talk=null, choosing=null;
function runScene(g){ scene=g; waiting=null; talk=null; choosing=null; $('bub').classList.add('hidden'); $('choice').classList.add('hidden'); }
function stepScene(dt){ if(!scene) return; if(waiting&&!waiting(dt)) return; const r=scene.next(); if(r.done){ scene=null; waiting=null; } else waiting=r.value; }
const wait=s=>dt=>(s-=dt)<=0;
const tween=(s,fn)=>{ let t=0; return dt=>{ t=Math.min(s,t+dt); fn(t/s); return t>=s; }; };
const NAMES={astra:'Astra',re:'Il re',guardia:'Una guardia',lupo:''};
function say(who,text){ talk={who,text,n:CALM?text.length:0,done:false}; const b=$('bub'); b.className=who; b.children[0].textContent=NAMES[who]; b.children[1].textContent=text; b.style.width=''; b.style.height=''; const r=b.getBoundingClientRect(); b.style.width=Math.ceil(r.width)+1+'px'; b.style.height=Math.ceil(r.height)+1+'px'; talk.w=r.width; talk.h=r.height; const me=talk; return ()=>me.done; }
function nextBubble(){ if(!talk) return; if(talk.n<talk.text.length){ talk.n=talk.text.length; return; } talk.done=true; talk=null; $('bub').classList.add('hidden'); }
$('bub').addEventListener('click',nextBubble);
const mouse={x:0,y:0,down:false,seen:false};
const aim=e=>{ mouse.x=e.clientX; mouse.y=e.clientY; mouse.seen=true; };
cv.addEventListener('pointermove',aim); addEventListener('pointerup',()=>{ mouse.down=false; }); addEventListener('pointercancel',()=>{ mouse.down=false; });
cv.addEventListener('pointerdown',e=>{ aim(e); if(!G||G.mode!=='play') return; if(talk) nextBubble(); else if(LOC!==HALL){ mouse.down=true; cast(0,true); } });
const growl=(who,text,s)=>{ const f=say(who,text); return dt=>{ if(f()) return true; if((s-=dt)<=0){ if(talk){ talk.n=1e4; nextBubble(); } return true; } }; };

const CHOICES=[
  {id:'attesa',t:'Aspetta',d:'Un lupo sta arrivando. Il re lo vedrà con i suoi occhi.',run:pathWait},
  {id:'cerchio',t:'Mostra il tuo potere',d:'Attiva un cerchio magico sul pavimento.',run:pathCircle},
  {id:'fascio',t:'Attacca il re',d:'Lancia un fascio di energia fino al trono.',run:pathBeam}];
let nChoice=3;
function fillChoice(title,opts){ nChoice=opts.length; $('choice').firstElementChild.textContent=title; const box=$('choice').lastElementChild; box.style.gridTemplateColumns=opts.length===2&&W>760?'1fr 1fr':''; box.replaceChildren(...opts.map((c,i)=>{ const b=document.createElement('button'), t=document.createElement('b'), d=document.createElement('span'); t.textContent=`${i+1} · ${c.t}`; d.textContent=c.d; b.append(t,d); b.onclick=()=>choosing&&choosing(i); return b; })); }

const SCENE_VIEW={x:2292,z:1,g:.8}, CHOICE_VIEW={x:2292,z:1,g:.6};
function* sceneThrone(){
  G.talked=true; keys={}; $('help').classList.add('hidden'); $('touch').classList.add('hidden');
  P.auto=MARK_X; G.view=SCENE_VIEW;
  yield ()=>P.auto===null&&P.ground;
  yield wait(.4);
  yield say('re','Chi ha lasciato entrare questa donna?');
  yield say('astra','Mi chiamo Astra, maestà. Stanotte la luna è piena, ed è l\'equinozio. Stanno arrivando i lupi mannari.');
  G.king.tgt=KING.sitTalk;
  yield say('re','I lupi mannari.');
  yield say('astra','Le vostre mura non li fermeranno. Io sì. Datemi il trono per un anno e salverò il castello e i villaggi della valle.');
  G.king.tgt=KING.sitAngry;
  yield say('re','Il mio trono! Tre anni fa mi vendevano rimedi per la peste, ora mi vendono i lupi.');
  yield say('re','Non credo a una sola parola.');
  yield* sceneChoice();
}
function* sceneChoice(){
  G.view=CHOICE_VIEW; G.king.tgt=KING.sitAngry; $('help').classList.add('hidden'); $('touch').classList.add('hidden');
  let n=null; fillChoice('Il re non ti crede. Che cosa fai?',CHOICES); $('choice').classList.remove('hidden'); choosing=i=>{ n=i; };
  yield ()=>n!==null;
  choosing=null; $('choice').classList.add('hidden'); G.view=SCENE_VIEW; G.scelta=CHOICES[n].id;
  yield wait(.45);
  yield* CHOICES[n].run();
}

// 1 · Un lupo attacca il re e Astra lo abbatte con una palla magica
function* pathWait(){
  yield say('astra','Allora aspettiamo. Non ci vorrà molto.');
  yield wait(.5);
  suono('ululato'); yield growl('lupo','Auuuuuuuh…',1.8);
  G.king.tgt=KING.sitTalk; G.king.fear=.4;
  yield say('re','Sarà… un cane. Un cane grosso.');
  // la vetrata esplode
  G.broken=true; suono('vetro'); shake(14); G.flash=.5; for(let i=0;i<70;i++) G.parts.push({x:WIN_X+rnd(-65,65),y:rnd(130,400),vx:rnd(-190,210),vy:rnd(-220,120),g:1100,t:0,d:rnd(.9,1.7),r:rnd(2,6),glass:rnd(0,6),c:pick(['150,200,245','190,220,255','90,130,200'])});
  const w=G.wolf=mkWolf(WIN_X-10,330);
  yield tween(.6,k=>{ w.s=lerp(.55,1,k); w.x=lerp(WIN_X-10,2215,k); w.y=lerp(330,GY,k*k)-Math.sin(k*Math.PI)*50; w.tgt=WOLF.air; });
  w.y=GY; w.tgt=WOLF.land; shake(10); dust(w.x,GY,14); G.king.fear=1; G.guards.forEach(g=>g.fear=1);
  yield wait(.55); w.tgt=WOLF.roar; shake(5);
  G.king.tgt=KING.scared;
  suono('ringhio'); yield growl('lupo','GRRROOAAR!',1.5);
  P.over=ASTRA.charge; G.orb={x:0,y:0,r:0,held:true};
  yield tween(.55,k=>{ G.orb.r=16*k; if(k>.4) w.tgt=WOLF.land; });
  w.tgt=WOLF.leap;
  // il salto verso il trono, al rallentatore
  const x0=w.x; let thrown=false;
  yield tween(.62,k=>{ w.x=lerp(x0,2470,k); w.y=lerp(GY,GY-110,k)-Math.sin(k*Math.PI)*85; if(k>.3&&!CALM) G.slow=.38; if(k>.34&&!thrown){ thrown=true; suono('sfera'); P.over=ASTRA.throw; const h=handPos(); Object.assign(G.orb,{held:false,sx:h.x,sy:h.y,k0:k}); }
    if(thrown){ const q=clamp((k-G.orb.k0)/(1-G.orb.k0),0,1); G.orb.x=lerp(G.orb.sx,w.x-20,q); G.orb.y=lerp(G.orb.sy,w.y-70,q)-Math.sin(q*Math.PI)*18; trail(G.orb.x,G.orb.y,2); } });
  suono('schianto'); burst(w.x-10,w.y-70,60); G.orb=null; G.flash=.9; shake(18); w.tgt=WOLF.hit; w.die=.001;
  const hx=w.x, hy=w.y; G.slow=.6;
  yield tween(.95,k=>{ G.slow=lerp(.6,1,k); w.die=k; w.x=hx+k*55; w.y=hy-Math.sin(k*2.4)*70; w.rot=k*1.1; if(Math.random()<.8) burst(w.x+rnd(-30,30),w.y-60+rnd(-40,40),2,.5); });
  G.wolf=null; G.slow=1; P.over=null;
  yield wait(.5);
  yield say('astra','Questo era solo il primo.');
  yield say('re','Vi credo! Un anno! Anche due! Il trono è vostro!');
  yield* kingFlees(500,'Hai salvato il re');
}
// 2 · Una dimostrazione: il cerchio magico
function* pathCircle(){
  yield say('astra','Non serve che mi crediate. Guardate il pavimento.');
  P.over=ASTRA.kneel;
  yield wait(.6);
  const c=G.circle={x:P.x+20,k:0,a:1}; shake(6);
  yield tween(1.5,k=>{ c.k=ease(k); G.blue=k; });
  P.over=ASTRA.raise; G.king.tgt=KING.scared; G.king.fear=.7; G.guards.forEach(g=>g.fear=.7); G.flash=.35; suono('cerchio'); shake(9); G.rings.push({x:c.x,y:GY,r:40,v:620,t:0,d:.9,flat:.2});
  yield wait(1.3);
  yield say('guardia','Le torce! Bruciano azzurre!');
  yield say('astra','I lupi temono questa luce. Voi non ne avete altra.');
  yield say('re','Strega o santa, tenetevelo! Un anno, e che sia l\'ultimo che vi vedo!');
  P.over=null; const fade=tween(1.4,k=>{ c.a=1-k; G.blue=1-k*.75; }); G.bg=fade;
  yield* kingFlees(0,'Nessuno si è fatto male');
  G.circle=null;
}
// 3 · Il fascio di energia colpisce il re
function* pathBeam(){
  yield say('astra','Non ho tempo per convincervi.');
  P.over=ASTRA.charge; G.orb={x:0,y:0,r:0,held:true};
  yield tween(.8,k=>{ G.orb.r=20*k; });
  G.king.tgt=KING.scared; P.over=ASTRA.beam; yield wait(.14); G.orb=null;
  const b=G.beam={k:0,w:1}, K=G.king; suono('raggioOscuro'); shake(12); G.flash=.7;
  yield tween(.16,k=>{ b.k=k; });
  K.tgt=KING.hurt; K.hurt=1; K.fear=1; G.guards.forEach(g=>g.fear=1); if(K.crown) dropCrown(-60);
  yield tween(1.35,k=>{ if(!CALM) G.shake=Math.max(G.shake,6); G.blue=.6*Math.sin(k*Math.PI); burst(K.x-14+rnd(-8,8),K.y-70+rnd(-18,18),2,.6); });
  yield tween(.25,k=>{ b.w=1-k; }); G.beam=null; P.over=null; K.hurt=.5;
  yield wait(.5);
  yield say('re','Basta! Basta! Prendetelo, il trono! Ma lasciatemi vivo!');
  yield* kingFlees(-500,'Hai colpito il re');
}
// Finale comune: il re scappa e il trono resta vuoto
function* kingFlees(karma,why){
  const K=G.king; K.sit=false; K.tgt=KING.stand; G.view={x:2560,z:1,g:.8};
  yield tween(.3,k=>{ K.x=lerp(THRONE_X,THRONE_X+38,k); });
  K.f=1; K.run=true; K.vx=310; K.hurt=0; if(K.crown) dropCrown(-90);
  yield tween(.3,k=>{ G.door=k; });
  yield ()=>K.x>DOOR_X-10;
  yield tween(.3,k=>{ K.gone=k; }); K.vx=0; K.run=false; G.king=null;
  yield tween(.35,k=>{ G.door=1-k; }); suono('porta'); shake(4);
  addKarma(karma,why); G.guards.forEach(g=>{ g.tgt=KING.kneel; g.fear=karma<0?.8:0; });
  yield wait(1.4);
  G.free=true; G.view=null; const h=$('help'); h.textContent='Il trono è vuoto. Vai a sederti →'; h.classList.remove('hidden'); h.classList.add('goal'); if(IS_TOUCH) $('touch').classList.remove('hidden');
  yield ()=>P.ground&&Math.abs(P.x-THRONE_X)<18;
  h.classList.add('hidden'); $('touch').classList.add('hidden'); keys={}; P.x=THRONE_X; P.vx=0; P.f=-1; G.seated=true; G.view={x:THRONE_X-(W>760?190/Math.max(1,SC*860/W):0),z:1,g:W>760||H<521?.8:.52}; G.eyes=.01;
  yield tween(1.1,k=>{ G.eyes=k; });
  yield say('astra','Un anno. E la notte è appena cominciata.');
  $('endTxt').textContent={attesa:'Hai abbattuto il lupo che stava per sbranare il re. Le guardie lo racconteranno in tutta la valle.',cerchio:'Il re ha visto il cerchio e ha creduto. Le guardie si inginocchiano, ma non ti guardano negli occhi.',fascio:'Hai preso il trono con la forza. Le guardie si inginocchiano perché hanno paura di te.'}[G.scelta];
  $('eV').textContent=G.vita; $('eK').textContent=signed(G.karma); $('end').classList.remove('hidden'); $('pauseBtn').classList.add('hidden'); $('hud').classList.add('hidden'); $('toast').className=''; G.mode='end';
}
function dropCrown(vx){ const K=G.king; K.crown=false; G.crown={x:K.x,y:K.y-(K.sit?100:122),vx,vy:-230,r:0,vr:-7}; }
function shake(n){ if(!CALM) G.shake=Math.max(G.shake,n); }
function burst(x,y,n,p=1){ for(let i=0;i<n;i++){ const a=rnd(0,TAU), v=rnd(40,420)*p; G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:-40,t:0,d:rnd(.3,.95),r:rnd(3,9),c:pick(['120,200,255','200,235,255','80,150,255']),a:.9}); } if(n>20) G.rings.push({x,y,r:20,v:520,t:0,d:.5,flat:1}); }
function trail(x,y,n){ for(let i=0;i<n;i++) G.parts.push({x:x+rnd(-6,6),y:y+rnd(-6,6),vx:rnd(-50,20),vy:rnd(-30,30),g:0,t:0,d:rnd(.25,.6),r:rnd(5,12),c:'120,195,255',a:.7}); }

/* ---------------- AGGIORNAMENTO ---------------- */
const viewZ=()=>G.view?ZMAX:1, halfW=()=>W/(SC*(G?.cam.z||1))/2;
function update(rdt){
  let dt=rdt*G.slow; if(G.stop>0){ G.stop-=rdt; dt*=.06; } G.t+=dt;   // G.stop: i colpi forti fermano il tempo per un istante
  if(LOC===HALL&&!G.talked&&P.x>1830&&P.ground) runScene(sceneThrone());
  if(G.mode==='play') stepScene(dt);
  if(G.bg&&G.bg(dt)) G.bg=null;
  updateAstra(dt); if(LOC!==HALL) updateField(dt); else { updateRibelli(dt); updateOscuro(dt); } updateSposo(dt);
  for(const f of [G.king,...G.guards]) if(f) updateFig(f,dt);
  if(G.wolf) mixPose(G.wolf.pose,G.wolf.tgt,1-Math.exp(-dt*13)),G.wolf.pose.jaw=lerp(G.wolf.pose.jaw,G.wolf.tgt.jaw,1-Math.exp(-dt*14)),G.wolf.pose.neck=lerp(G.wolf.pose.neck,G.wolf.tgt.neck,1-Math.exp(-dt*10));
  if(G.orb&&G.orb.held){ const h=handPos(); G.orb.x=h.x+6; G.orb.y=h.y; if(Math.random()<.6){ const a=rnd(0,TAU); G.parts.push({x:h.x+Math.cos(a)*50,y:h.y+Math.sin(a)*50,vx:-Math.cos(a)*130,vy:-Math.sin(a)*130,g:0,t:0,d:.35,r:4,c:'150,215,255',a:.8}); } }
  if(G.crown){ const c=G.crown, fl=GY-floorH(c.x)-7; if(!c.rest){ c.vy+=1300*dt; c.x+=c.vx*dt; c.y+=c.vy*dt; c.r+=c.vr*dt; if(c.y>fl){ c.y=fl; c.vy*=-.42; c.vx*=.72; c.vr*=.6; if(Math.abs(c.vy)<45&&Math.abs(c.vx)<25){ c.rest=true; c.r=Math.round((c.r-.25)/Math.PI)*Math.PI+.25; } } } }
  for(const p of G.parts){ p.t+=dt; p.vy+=p.g*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; if(p.glass!==undefined){ p.glass+=dt*7; const fl=GY-floorH(p.x)+4; if(p.y>fl){ p.y=fl; p.vy*=-.25; p.vx*=.5; } } }
  G.parts=G.parts.filter(p=>p.t<p.d); for(const r of G.rings){ r.t+=dt; r.r+=r.v*dt; } G.rings=G.rings.filter(r=>r.t<r.d);
  G.shake=Math.max(0,G.shake-rdt*26); G.flash=Math.max(0,G.flash-rdt*2.2);
  if(talk&&talk.n<talk.text.length) talk.n+=rdt*52;
}
function updateCam(dt){
  const c=G.cam, tall=H/(720*SC)>1.2, v=G.view, k=1-Math.exp(-dt*3.2), g0=tall?.62:IS_TOUCH?.69:.83;
  c.z=lerp(c.z,viewZ(),k); c.g=lerp(c.g,v?(tall?(v.g<.7?(H<700?.44:.5):.6):v.g):g0,k);
  const h=halfW(), tx=v?v.x:P.x+P.f*40*(Math.abs(P.vx)>20?1:0); c.x=clamp(lerp(c.x,clamp(tx,h,LOC.w-h),v?k:1-Math.exp(-dt*6)),Math.min(h,LOC.w/2),Math.max(LOC.w-h,LOC.w/2));
}
const S2=()=>SC*G.cam.z, toScreen=(x,y)=>[(x-G.cam.x)*S2()+W/2,(y-GY)*S2()+G.cam.g*H];


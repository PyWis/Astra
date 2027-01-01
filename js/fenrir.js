/* =========================================================
   FASE 3 — LA PRIMA MISSIONE DI FENRIR
   R.fenrir = {fase, bosco, villaggio, cacciata, bicchieri, nozze, missione, diana, passo, anelli}   (la missione 2 è in diana.js e catena.js)
   0 · con almeno un carro speciale, la signora del bosco più invaso appare al castello e ordina ad Astra di liberarlo
   1 · Astra libera il bosco arrivando con un carro speciale vuoto: riceve 500 kg di respiro di pesce e rumore di zampe di gatto
   2 · porta il carico in un villaggio lontano con pochi ribelli e lo libera: il capovillaggio ne ha fatto un anello
   3 · con l'anello, al ritorno, Astra entra nel castello oscuro: Fenrir al guinzaglio, e sul trono sua sorella Ecate
   4 · di nuovo a casa: la signora del bosco le dice di rivelare il suo lato luminoso
   5 · dal trono l'anello porta nel castello oscuro quando Astra vuole
   G.oscuro = il castello oscuro è in scena. Resta LOC===HALL; G.fata ferma il tempo e i comandi del regno
   ========================================================= */
Object.assign(REGOLE,{fenrir:{kg:500,ribelliMax:25,vino:-1000,ricacciata:500,sacrificio:25,bicchiere:.2}});
const nuovoFenrir=()=>({fase:0,bosco:null,villaggio:null,cacciata:false,bicchieri:0,nozze:false,missione:1,diana:0,passo:0,anelli:[]});
// ogni bicchiere del vino di Ecate, per sempre: +20% ai punti mannari che arrivano ogni giorno nei villaggi (i boschi no)
const aumentoVino=()=>R.fenrir.bicchieri*REGOLE.fenrir.bicchiere, arrivi=i=>10*Math.round(growth()*(PLACES[i].forest?1:1+aumentoVino())/10);
const statoVino=()=>{ const n=R.fenrir.bicchieri; return n?` Vino di Ecate: ${n} ${n===1?'bicchiere':'bicchieri'}, +${Math.round(aumentoVino()*100)}% di punti mannari in arrivo ogni giorno nei villaggi.`:''; };
const faseFenrir=()=>R?.fenrir?.fase||0, inMissioneFenrir=()=>faseFenrir()>0&&faseFenrir()<4;
const eCarro=k=>!!k&&!!REGOLE.cavalcature[k].speciale&&portaKg(k)>0, senzaNemici=()=>!!FIELD&&!leftCount();
// il carico viaggia solo sui carri speciali, finché il villaggio non è libero
const materiale=k=>faseFenrir()===2&&eCarro(k)&&!(R.loc===R.fenrir.villaggio&&senzaNemici())?REGOLE.fenrir.kg:0, stiva=k=>portaKg(k)-materiale(k)-kgOpere(k);
const metaFenrir=()=>faseFenrir()===1?R.fenrir.bosco:faseFenrir()===2?R.fenrir.villaggio:null;
const carroGiusto=()=>eCarro(R.mount)&&(faseFenrir()===2||(!aboard().length&&!kgOpere(R.mount))), nelLuogo=p=>(/^Bosco/.test(p.n)?'al ':p.forest?'alla ':'a ')+p.n;
const boscoPeggiore=()=>FORESTS.map((_,i)=>28+i).filter(i=>R.inf[i]>0).sort((a,b)=>R.inf[b]-R.inf[a]||a-b)[0];
// lontano dal bosco, con pochi ribelli; se non ce n'è nessuno, fra i meno ribelli
function villaggioLontano(da){ const L=VILLAGES.filter(v=>!inLuna(v.i)), T=L.length?L:VILLAGES, min=Math.min(...T.map(v=>R.v[v.i].reb)), max=Math.max(REGOLE.fenrir.ribelliMax,min); return T.filter(v=>R.v[v.i].reb<=max).sort((a,b)=>dKm(b,PLACES[da])-dKm(a,PLACES[da]))[0]; }

/* ---------- quando parte ogni passo ---------- */
function controllaAnello(){ if(!sulTrono()||G.dawn>0||(faseFenrir()!==3&&faseFenrir()!==4)) return false; runScene(faseFenrir()===3?castelloOscuro():latoLuminoso()); return true; }
function controllaFenrir(){
  const f=faseFenrir(), F=FIELD;
  if(f===0){ if(!sulTrono()||G.dawn>0||R.carri.attiva||collariMancanti().length||!R.carri.avuti.some(eCarro)) return false; const b=boscoPeggiore(); if(b===undefined) return false; runScene(ordineDellaSignora(b)); return true; }
  if(LOC===HALL||!F||R.loc!==metaFenrir()||!carroGiusto()||leftCount()||F.after>0||F.meet||R.due||R.trip||P.down||scene||talk||choosing||mapOpen||G.mode!=='play') return false;
  runScene(f===1?donoDelBosco():anelloMagico()); return true;
}
function avvisoFenrir(){ if(R.loc!==metaFenrir()||!leftCount()) return; const ok=carroGiusto(), b=faseFenrir()===1; news(ok?(b?'Il carro è vuoto: libera il bosco':'Il carico è qui: libera il villaggio'):b?'Così la missione non vale: serve un carro speciale, senza nessuno a bordo':'Il carico è rimasto al castello: serve un carro speciale',!ok); }
function statoFenrir(){ const f=faseFenrir(), p=PLACES[metaFenrir()??0]; return f===1?` Fenrir: libera ${p.n} con un carro speciale vuoto.`:f===2?` Fenrir: porta il carico ${nelLuogo(p)} con un carro speciale e libera il villaggio.`:f===3?' Fenrir: torna al castello con l\'anello.':statoCatena(); }

/* ---------- lampi e tuoni ---------- */
function lampo(x,forza=1){ const P0=[[x+rnd(-90,90),-420]], y1=GY-floorH(x), rami=[]; for(let i=1;i<=14;i++) P0.push([lerp(P0[0][0],x,i/14)+(i<14?rnd(-34,34):0),lerp(-420,y1,i/14)]); for(const i of [4,7,10]){ const s=Math.random()<.5?-1:1, r=[P0[i]]; for(let k=1;k<5;k++) r.push([P0[i][0]+s*k*rnd(18,34),P0[i][1]+k*rnd(16,34)]); rami.push(r); } (G.fulmini=G.fulmini||[]).push({p:P0,rami,t:.55,x,y:y1}); G.flash=Math.max(G.flash,.85*forza); shake(11*forza); suono('tuono'); }
function* temporale(x,n=3){ for(let i=0;i<n;i++){ lampo(x+(i?rnd(-330,330):0),i?.7:1); yield wait(CALM?.9:rnd(.35,.7)); } }
function drawFulmini(dt){
  if(!G.fulmini?.length) return; const c=G.oscuro?'150,255,190':'190,215,255'; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap=ctx.lineJoin='round';
  for(const f of G.fulmini){ f.t-=dt; const a=clamp(f.t/.55,0,1)*(CALM||Math.sin(f.t*70)>-.5?1:.35); for(const [w,q] of [[22,.16],[9,.4],[3,1]]){ ctx.strokeStyle=`rgba(${w>3?c:'245,250,255'},${q*a})`; for(const [i,r] of [f.p,...f.rami].entries()){ ctx.lineWidth=w*(i?.5:1); ctx.beginPath(); for(const e of r) ctx.lineTo(...e); ctx.stroke(); } } glow(f.x,f.y,170,c,.8*a,60); }
  ctx.restore(); G.fulmini=G.fulmini.filter(f=>f.t>0);
}

/* ---------- 0 · l'ordine ---------- */
function* ordineDellaSignora(b){
  const p=PLACES[b]; yield* temporale(2488,2);
  yield* fataAlCastello(b-28,function*(){
    yield say('spirito',`${p.n} è pien${/^Bosco/.test(p.n)?'o':'a'} di mannari, Astra. Ed è casa mia. Libera${/^Bosco/.test(p.n)?'lo':'la'}.`);
    yield say('astra','È una richiesta?');
    lampo(2700,.7); yield say('spirito','No.');
    yield say('spirito','Vieni con un carro speciale, e vieni con il carro vuoto. Al ritorno non lo sarà.');
    Object.assign(R.fenrir,{fase:1,bosco:b}); sel=b;
  });
  news(`Missione: libera ${p.n} con un carro speciale vuoto`); seatUI();
}
/* ---------- 1 · il dono, fra lampi e tuoni ---------- */
function* inCampo1(){ const F=FIELD; F.meet=true; G.free=false; G.talked=true; keys={}; mouse.down=false; P.inv=99; $('skills').classList.add('hidden'); seatUI(); yield ()=>P.ground; P.vx=0; }
function inCampo2(){ FIELD.meet=false; P.inv=1; G.free=true; G.view=null; $('skills').classList.remove('hidden'); callMount(); seatUI(); }
function* donoDelBosco(){
  yield* inCampo1(); const F=FIELD, b=R.loc, Z=SIGNORE[b-28], dir=P.x<LOC.w-700?1:-1, v=villaggioLontano(b), km=Math.round(dKm(v,PLACES[b])); P.f=dir; NAMES.spirito=`${Z.n}, dalle ${Z.da}`; G.view={x:P.x+dir*85,z:1,g:.8}; yield wait(.4);
  yield* temporale(P.x+dir*178,3); const s=F.spirit={Z,x:P.x+dir*178,f:-dir,a:0,t:0}; scintille(s); suono('fata'); yield tween(.8,k=>{ s.a=k; });
  yield say('spirito','Il bosco respira di nuovo. Ecco il tuo premio.');
  lampo(s.x+dir*130); yield say('spirito','Cinquecento chili di respiro di pesce e rumore di zampe di gatto.');
  yield say('astra','Il carro sembra vuoto.');
  yield say('spirito','Anche al gatto sembrava di non fare rumore.');
  lampo(s.x-dir*300,.7); yield say('spirito',`Porta tutto a ${v.n}. È lontano, ${km} chilometri, ma lì i ribelli sono pochi e i fabbri sono bravi.`);
  yield say('astra','A fare che cosa?');
  yield say('spirito','Qualcosa che ti manca, e che non ricordi di avere perso.');
  Object.assign(R.fenrir,{fase:2,villaggio:v.i}); R.visti=R.visti||[]; if(!R.visti.includes(b-28)) R.visti.push(b-28); save();
  yield* temporale(s.x,2); yield tween(.9,k=>{ s.a=1-k; }); F.spirit=null; inCampo2(); news(`Missione: porta il carico a ${v.n} e libera il villaggio`);
}
/* ---------- 2 · l'anello ---------- */
function* anelloMagico(){
  yield* inCampo1(); const F=FIELD; let s=7; yield dt=>!F.party?.length||(s-=dt)<=0;   // prima se ne va chi era venuto a ringraziare
  const dir=P.x<LOC.w-900?1:-1, C=CAPI[R.loc]; P.f=dir; NAMES.capo=`${C[0]}, capovillaggio`; F.party=[{kind:'capo',st:{f:!!C[1],c:R.loc},x:P.x+dir*(halfW()+90),tx:P.x+dir*138,f:-dir,ph:0,go:true,umore:'',seed:hash(0,R.loc)}]; G.view={x:P.x+dir*70,z:1,g:.8}; const q=F.party[0]; yield ()=>!q.go; yield wait(.3);
  yield say('capo','Astra, il vostro carico non c\'è più. L\'abbiamo usato tutto, fino all\'ultima zampa.');
  yield say('capo','Ne è venuto un anello. È magico: il fabbro non l\'ha mai toccato, e si è fatto da solo.');
  const a=F.anello={x:q.x-dir*16,y:GY-86,k:0}, x0=a.x; suono('luce'); G.flash=.4; yield tween(1.3,k=>{ a.k=Math.min(1,k*3); a.x=lerp(x0,P.x+dir*40,ease(k)); a.y=GY-86-Math.sin(k*Math.PI)*46; });
  yield wait(.5); yield say('astra','C\'è inciso il volto di un lupo.');
  yield say('astra','Questo lupo io lo ricordo.');
  lampo(P.x+dir*320,.8); yield say('capo','È il momento di andare.');
  yield tween(.5,k=>{ a.k=1-k; }); F.anello=null; R.fenrir.fase=3; save(); q.tx=farDoor(P.x); q.go=q.leave=true; inCampo2(); news('Torna al castello con l\'anello');
}

/* ---------- 3 · il castello oscuro ---------- */
const FENRIR_X=1380, ECATE_X=THRONE_X;
NAMES.ecate='Ecate';
function entraOscuro(){ Object.assign(G,{oscuro:{fen:mkFenrir(FENRIR_X),seduta:true,posa:clone(ASTRA.sit),tgt:ASTRA.sit,vicino:false},fata:true,free:true,talked:true,seated:false,away:true,view:null,t:0,blue:1,king:null,crown:null,circle:null}); SPR.clear(); Object.assign(P,{x:230,y:GY,vx:0,vy:0,f:1,auto:null,ground:true,over:null}); G.cam.x=halfW(); keys={}; initChains(); closeMap(); $('news').classList.add('hidden'); seatUI(); const h=$('help'); h.textContent='Un trono, in fondo alla sala →'; h.classList.add('goal'); h.classList.remove('hidden'); $('touch').classList.toggle('hidden',!IS_TOUCH); }
function esceOscuro(){ G.oscuro=null; G.fata=false; G.calice=null; SPR.clear(); onThrone(); G.free=true; G.t=0; $('help').classList.add('hidden'); $('touch').classList.toggle('hidden',!IS_TOUCH); seatUI(); updateHUD(); }
function* versoIlTrono(){ entraOscuro(); lampo(900,.8); yield ()=>P.x>1830&&P.ground; keys={}; G.free=false; $('help').classList.add('hidden'); $('touch').classList.add('hidden'); P.auto=MARK_X; G.view=SCENE_VIEW; yield ()=>P.auto===null&&P.ground; yield wait(.4); }
function* vino(){ // il calice attraversa la sala da solo
  const c=G.calice={x:ECATE_X-40,y:GY-150,k:0,pieno:1}, x0=c.x, y0=c.y; suono('fata'); yield tween(1.7,k=>{ const h=handPos(); c.k=Math.min(1,k*4); c.x=lerp(x0,P.x+34,ease(k)); c.y=lerp(y0,GY-78,ease(k))-Math.sin(k*Math.PI)*60; });
  const y1=c.y; P.over=ASTRA.charge; suono('vino'); yield tween(1.1,k=>{ c.x=lerp(P.x+34,P.x+16,Math.min(1,k*2)); c.y=lerp(y1,P.y-104,Math.min(1,k*2)); c.r=-k*.9; c.pieno=1-k; }); yield tween(.35,k=>{ c.k=1-k; }); G.calice=null; P.over=null; R.fenrir.bicchieri++; news(`Il vino chiama i mannari: ogni giorno +${Math.round(aumentoVino()*100)}% nei villaggi`,true);
}
function* conAnello(){ suono('luce'); G.anello=1; yield tween(1,k=>{ G.anello=.3+k*.7; G.flash=Math.max(G.flash,k); }); G.anello=0; esceOscuro(); }
function* cacciaAstra(){ // un fulmine, e la sala finisce
  const O=G.oscuro; O.seduta=false; O.tgt=ASTRA.raise; yield wait(.5); yield* temporale(P.x-140,2); O.tgt=ASTRA.beam; lampo(P.x); P.over=ASTRA.kneel; const x0=P.x; yield tween(.7,k=>{ P.x=x0-430*k; }); P.over=null; yield tween(.4,k=>{ G.flash=Math.max(G.flash,k); }); esceOscuro();
}
function* castelloOscuro(){
  yield* versoIlTrono(); const X=REGOLE.fenrir;
  yield say('ecate','Benvenuta, sorella. Ti trovo bene, per una che si è persa.');
  yield say('astra','Ecate. Dov\'è il mio castello?');
  yield say('ecate','Ci sei dentro. Questo è il lato oscuro della valle.');
  yield say('ecate','L\'anello che porti serve a passare dall\'altro lato. Il resto della strada lo conosci già.');
  yield say('ecate','Avrai sete. È vino: qui quello che morde sta al guinzaglio.'); yield* vino();
  if(G.karma<0){ addKarma(X.vino,'Il vino di Ecate'); R.fenrir.fase=4; save();
    yield say('astra','È buono. È questo che mi preoccupa.'); yield say('ecate','Resta. Il secondo calice è sempre migliore.'); yield say('astra','No. Torno nel mio castello.'); yield* conAnello(); }
  else { yield say('ecate','Un calice intero, e brilli ancora.'); G.oscuro.tgt=ASTRA.guard; yield say('ecate','Un giorno quella luce la useresti contro di me. Lo so: io, al tuo posto, lo farei.'); yield say('ecate','Fuori dal mio castello!');
    Object.assign(R.fenrir,{fase:4,cacciata:true}); save(); yield* cacciaAstra(); }
}
/* ---------- 4 · il consiglio della signora del bosco ---------- */
function* latoLuminoso(){
  yield wait(.6); yield* fataAlCastello(R.fenrir.bosco-28,function*(){
    yield say('spirito','Hai visto tua sorella. E hai visto chi tiene al guinzaglio.');
    yield say('astra','Si chiama Fenrir. Mi ha riconosciuta.');
    yield say('spirito','Allora rivela il tuo lato luminoso, Astra. È l\'unica cosa che Ecate non sa legare.');
    yield say('spirito','Tieni l\'anello. Dal trono ti porterà di là ogni volta che vorrai.');
    R.fenrir.fase=5;
  });
  news('Dal trono puoi usare l\'anello per andare nel castello oscuro');
}
/* ---------- 5 · i ritorni ---------- */
function usaAnello(){ if(faseFenrir()===5&&passoFenrir()<4&&sulTrono()) runScene(passoFenrir()===1?visitaFerito():passoFenrir()===3?ultimaVisita():ritornoOscuro()); }
// essere ricacciata vale karma solo a chi sacrifica l'acciaio invisibile del castello
function* sacrificio(){
  const X=REGOLE.fenrir, kg=R.acciaio.kg, q=askOpts(`Ecate alza la mano. Nel tesoro hai ${kg} kg di acciaio invisibile.`,[{t:`Sacrifica ${X.sacrificio} kg di acciaio`,d:kg<X.sacrificio?`Ne servono ${X.sacrificio} kg: ne hai ${kg}.`:`Karma +${X.ricacciata}. Ecate ti caccia e perdi un giorno.`,no:kg<X.sacrificio},{t:'Non sacrificare nulla',d:'Nessun karma. Ecate ti caccia e perdi un giorno.'}]); yield q.done; return q.get()===0;
}
function* ritornoOscuro(){
  const X=REGOLE.fenrir; G.fata=true; seatUI(); suono('luce'); yield tween(.8,k=>{ G.anello=k; G.flash=Math.max(G.flash,k); }); G.anello=0; yield* versoIlTrono();
  if(R.fenrir.cacciata){
    yield say('ecate','Ancora tu. Ti avevo già buttata fuori.'); yield say('astra','Conosco la strada.'); yield say('ecate','Anche il mio fulmine.'); const offre=yield* sacrificio();
    yield* cacciaAstra(); if(offre){ R.acciaio.kg-=X.sacrificio; addKarma(X.ricacciata,`Il sacrificio di ${X.sacrificio} kg di acciaio invisibile`); } newNight(); if(!R.done) news('Astra si è svegliata il giorno dopo, sul suo trono');
  } else if(G.karma<0){
    yield say('ecate','Sei tornata. Il vino fa sempre questo effetto.'); yield* vino(); addKarma(X.vino,'Il vino di Ecate'); save();
    yield say('astra','Basta così. Torno a casa.'); yield say('ecate','Ci sei già, sorella.'); yield* conAnello();
  } else {
    yield say('ecate','Che cosa hai fatto? Brilli.'); yield say('astra','Ho smesso di bere.'); yield say('ecate','Allora sei venuta a tradirmi. Fuori!');
    R.fenrir.cacciata=true; save(); yield* cacciaAstra();
  }
  save();
}
function anelloBtn(){ const b=$('ringBtn'); b.classList.toggle('hidden',!(R&&R.on&&!R.done&&LOC===HALL&&faseFenrir()===5&&passoFenrir()<4&&!G.wed&&!G.presa&&!G.fata)); b.disabled=!G.seated; const p=passoFenrir(), s=p===1?'Porta l\'elisir a Fenrir':p===3?'Vai a liberare Fenrir':'Usa l\'anello'; if(b.textContent!==s) b.textContent=s; }
$('ringBtn').onclick=()=>{ $('ringBtn').blur(); usaAnello(); };
const ecateTesta=()=>G.oscuro?[ECATE_X-12,GY-78-CS*(G.oscuro.seduta?58:72)]:null;

/* ---------- a ogni fotogramma: Fenrir, i cuoricini, Ecate ---------- */
function updateOscuro(dt){
  const O=G.oscuro; if(!O) return; G.blue=1; mixPose(O.posa,O.tgt,1-Math.exp(-dt*9)); const v=Math.abs(P.x-O.fen.x)<170;
  if(v&&!O.vicino&&G.free) cuoreFenrir(O.fen); O.vicino=v; updateFenrir(O.fen,dt);
}
// gli stessi pezzi della sala, con altri colori: pietra viola, stoffe verdi, oro che diventa argento
function tingi(fn,c,a,buio){ fn(); const k=ctx.canvas, o=newCanvas(k.width,k.height); o.getContext('2d').drawImage(k,0,0); ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=a; ctx.globalCompositeOperation='color'; ctx.fillStyle=c; ctx.fillRect(0,0,k.width,k.height); ctx.globalAlpha=1; ctx.globalCompositeOperation='multiply'; ctx.fillStyle=buio; ctx.fillRect(0,0,k.width,k.height); ctx.globalCompositeOperation='destination-in'; ctx.drawImage(o,0,0); ctx.restore(); }
const TINTE_BUIE=[[/^(ban|throne|arm)$/,'#2f9a6a',.95,'#b8d8c8'],[/^(sky|valley)$/,'#7a2450',.9,'#c890b0'],[/^(glass|door)/,'#4a9a6a',.8,'#a0c0b0'],[/./,'#6a3a94',.85,'#b49ad0']];
function salaSprite(key,x,y,w,h,ox,oy,fn){ if(!G?.oscuro) return sprite(key,x,y,w,h,ox,oy,fn); const T=TINTE_BUIE.find(q=>q[0].test(key)); sprite('buio'+key,x,y,w,h,ox,oy,()=>tingi(fn,T[1],T[2],T[3])); }
function drawEclissi(x,y){ glow(x,y,190,'190,60,130',.5); glow(x,y,70,'255,150,200',.8); ctx.fillStyle='#08040c'; ell(x,y,37,37); ctx.strokeStyle='rgba(255,190,225,.85)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(x,y,38,0,TAU); ctx.stroke(); }

const POSA_FENRIR={lean:.34,hip:-19,neck:1.12,jaw:.08,L:[[1.2,-1.05,.5],[1.5,-.85,.7]],A:[[.2,.15],[.5,.1]]};
function paintFenrir(F){ // metà lupo e metà uomo: il muso e il pelo di un lupo d'argento, la cintura e il mantello di un guerriero
  const p=F.posa, w={pose:p}, c=ossaFenrir(p).c, dx=c.x-7.7, dy=c.y+40.7, b=p.hip+19; ctx.fillStyle='#5a1f2c'; blob([[18+dx,-44+dy],[4+dx,-46+dy],[-9+dx*.5,-30+dy*.6],[-20,-12+b*.5],[-24,0],[-8,-1],[2,-16+b]]);
  paintWolf(w,0); ctx.save(); ctx.globalCompositeOperation='source-atop'; ctx.fillStyle='rgba(176,190,216,.5)'; ctx.fillRect(-90,-120,200,140); ctx.restore();
  ctx.save(); ctx.translate(0,b); blob([[-8,-24],[2,-22],[9,-17],[11,-9],[5,-6],[-1,-9],[-6,-7],[-10,-13]],'#5b2630'); ctx.strokeStyle='#3a2417'; ctx.lineWidth=2.8; line(-8,-24,10,-16.5); ctx.fillStyle='#e0bd72'; ell(3,-19.6,2,2); ctx.restore();
  ctx.save(); ctx.translate(w.eye[0],w.eye[1]); ctx.fillStyle='#ffc44a'; ell(0,0,2.2,1.6); ctx.fillStyle='#1a1208'; ell(.5,0,.8,1.2); ctx.restore();
  if(F.ferito) for(const [a,e] of p.A){ const s={x:c.x-Math.sin(p.lean)*2+1,y:c.y+Math.cos(p.lean)*2+2}, q=(l,m)=>({x:s.x+Math.sin(a)*l+Math.sin(a+e)*m,y:s.y+Math.cos(a)*l+Math.cos(a+e)*m}); ctx.strokeStyle='#b3262f'; ctx.lineWidth=1.3; for(const [l,m] of [[9,0],[12,0],[16,4],[16,7]]){ const o=q(l,m); line(o.x-4,o.y-2,o.x+4,o.y+1.5); } }
  if(F.catena){ const n={x:c.x+5.3,y:c.y-3.3}, E=F.catena==='ecate'; ctx.strokeStyle=E?'#15171f':'rgba(120,175,240,.35)'; ctx.lineWidth=5.4; ctx.beginPath(); ctx.ellipse(n.x,n.y,10,2.6,.62,-.3,Math.PI+.3); ctx.stroke(); ctx.strokeStyle=E?'#b9c6dc':'rgba(225,242,255,.75)'; ctx.lineWidth=E?2.8:1.4; ctx.stroke(); if(E){ ctx.fillStyle='#e0bd72'; ell(n.x-7,n.y-3,1.8,1.8); } }
}
function drawFenrir(t,F){
  const {x,y}=F, S=SF, casa=!G.oscuro, b=Math.sin(t*1.5)*1.5, c=ossaFenrir(F.posa).c; ctx.fillStyle='rgba(0,0,0,.5)'; F.uomo?ell(x,y+4,34,7):ell(x+6*F.f,y+4,96,11); glow(x+10,y-70,170,'150,170,230',.26);
  const col=casa?'rgba(190,220,255,.8)':'rgba(190,255,215,.75)', fig=()=>{ ctx.scale(S,S); paintFenrir(F); };
  if(F.uomo){ ctx.save(); ctx.translate(x,y); ctx.scale(F.f,1); sprite('fenrirUomo'+F.catena+casa,0,0,240,230,110,205,()=>rimmed(0,0,105,200,110,18,col,2,()=>{ ctx.scale(ALTO,ALTO); paintFenrirUomo(F.catena); })); ctx.restore(); }
  else {
  ctx.save(); ctx.translate(x,y+b); ctx.scale(F.f,1); if(F.vivo>0) rimmed(0,0,140,260,210,22,col,DPR*S2(),fig); else sprite(['fenrir',F.nome,F.ferito,F.catena,casa].join('-'),0,0,360,290,140,262,()=>rimmed(0,0,130,250,210,20,col,2,fig)); ctx.restore(); }
  if(F.catena==='ecate'){ const ax=x-180, ay=440, n=puntoFenrir(F,c.x-1.7,c.y-.3); ctx.fillStyle='#15171f'; ell(ax,ay,15,15); ctx.strokeStyle='#9aa4b6'; ctx.lineWidth=5; ctx.beginPath(); ctx.arc(ax,ay+10,12,0,TAU); ctx.stroke(); maglie({x:ax,y:ay+20},{x:n.x,y:n.y+b},false,1); }
  for(const c of F.cuori){ const k=c.t/2.4, s=(8+Math.min(1,c.t*5)*12)*(1+.08*Math.sin(c.t*9)), cx=c.x+Math.sin(c.t*3)*8, cy=c.y-k*70; ctx.save(); ctx.globalAlpha=clamp((1-k)*2.5,0,1); glow(cx,cy,s*2.6,'255,110,150',.7); ctx.translate(cx,cy); ctx.scale(s/16,s/16); ctx.fillStyle='#ff5d83'; ctx.beginPath(); ctx.moveTo(0,13); ctx.bezierCurveTo(-24,-4,-12,-19,0,-7); ctx.bezierCurveTo(12,-19,24,-4,0,13); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.6)'; ell(-6,-6,3,2.2); ctx.restore(); }
}
// la gemella: lo stesso volto di Astra, capelli neri e veste scura
function drawEcate(t,k){
  const O=G.oscuro; if(O.assente) return; const x=ECATE_X, y=GY-78-(O.seduta?2:0), s=skel(O.posa), f=(a,n,sx,sy)=>Array.from({length:n},(_,i)=>({x:x-CS*a[0]+i*sx+Math.sin(t*1.8-i*.6)*i*.4,y:y+CS*a[1]+i*sy})), old=trial; trial={stile:'sciolti',tinta:'neri'};
  try{ const H=hairAt(s.hd), loc=q=>({x:-(q.x-x)/CS,y:(q.y-y)/CS}), ch={hair:f(H,8,1.7,7).map(loc),cape:f(s.at(17,-3),6,3.4,12).map(loc),skirt:f(s.at(1,-4.6),5,1.4,10).map(loc)}; glow(x,y-70,130,'120,255,170',.3);
    rimmed(x,y,150,150,150,30,'rgba(150,255,195,.85)',k,()=>{ ctx.translate(x,y); ctx.scale(-CS,CS); paintAstra(O.posa,ch,t,false); const c=s.hd; ctx.save(); ctx.globalCompositeOperation='source-atop'; ctx.beginPath(); ctx.rect(-90,-100,180,140); ctx.arc(c.x+1,c.y,7.4,0,TAU,true); ctx.clip(); ctx.fillStyle='rgba(44,12,58,.72)'; ctx.fillRect(-90,-100,180,140); ctx.restore(); ctx.translate(c.x,c.y); ctx.strokeStyle='#b9ffd6'; ctx.lineWidth=1.1; ctx.beginPath(); ctx.arc(0,-8.4,3.1,.25,Math.PI-.25); ctx.stroke(); }); } finally{ trial=old; }
  if(O.seduta) salaSprite('arm',x,GY-78,60,90,75,82,paintArm);
}
function drawCalice(){ const c=G.calice; if(!c) return; ctx.save(); ctx.globalAlpha=c.k; glow(c.x,c.y-10,36,c.elisir?'120,255,205':'190,70,130',.6); ctx.translate(c.x,c.y); ctx.rotate(c.r||0); ctx.scale(1.25,1.25); ctx.fillStyle='#c3cde0'; fillPoly([[-7,-20],[7,-20],[3.4,-9],[-3.4,-9]]); ctx.fillRect(-1.3,-10,2.6,9); ell(0,-1,5.4,1.8); ctx.fillStyle=c.elisir?'#7fe0c0':'#7c1434'; if(c.pieno>.05) ell(0,-20,6.4*c.pieno,2.1); ctx.restore(); }
function drawAnello(t){ // il volto del lupo sull'anello, e la sua luce quando Astra lo usa
  if(G.anello>0){ const h=handPos(); glow(h.x,h.y,150*G.anello,'190,225,255',.9*G.anello); }
  const a=FIELD?.anello; if(!a||LOC===HALL) return; ctx.save(); ctx.globalAlpha=a.k; glow(a.x,a.y,70,'255,220,140',.7+.15*Math.sin(t*5)); ctx.translate(a.x,a.y); ctx.scale(1.25,1.25); ctx.lineWidth=5; ctx.strokeStyle='#6d4d1a'; ctx.beginPath(); ctx.ellipse(0,6,13,12,0,0,TAU); ctx.stroke(); ctx.lineWidth=3; ctx.strokeStyle='#f0cd7c'; ctx.stroke();
  ctx.fillStyle='#6d4d1a'; ell(0,-10,12,12); ctx.fillStyle='#f6dd9a'; ell(0,-10,10.4,10.4); ctx.fillStyle='#3a2a18'; fillPoly([[-7,-19],[-3,-14.5],[3,-14.5],[7,-19],[7.4,-11],[3,-5.4],[0,-2],[-3,-5.4],[-7.4,-11]]); ctx.fillStyle='#ffc44a'; ell(-3,-11.4,1.3,.9); ell(3,-11.4,1.3,.9); ctx.fillStyle='#f6dd9a'; ell(0,-4.6,1.1,.8); ctx.restore(); }
function drawCarico(t){ if(!materiale(R.mount)||LOC===HALL) return; const x=FIELD.mx-FIELD.mf*62; for(let i=0;i<9;i++){ const q=(t*.25+i/9)%1; glow(x+Math.sin(i*2.1+t)*34,GY-62-q*70,9+q*8,i%2?'150,225,255':'255,205,150',.6*Math.sin(q*Math.PI)); } }
function segnaFenrir(t){ const i=metaFenrir(); if(i===null||i===undefined) return; const v=PLACES[i], f=faseFenrir()===1; glow(v.x,v.y-4,60,'150,215,255',.7+.2*Math.sin(t*3),44); ctx.strokeStyle='#1f4f86'; ctx.lineWidth=2.6; ctx.beginPath(); ctx.ellipse(v.x,v.y+1,36+Math.sin(t*3)*2,26+Math.sin(t*3)*1.5,0,0,TAU); ctx.stroke(); ctx.font='700 17px "Cormorant Garamond",Georgia,serif'; halo(f?'Da liberare':'Porta qui il carico',v.x,v.y+(f?68:39),'#123f73',5); }

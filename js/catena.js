/* =========================================================
   LA CATENA DELLA FIDUCIA — la seconda missione di Fenrir, dopo la visita di Diana (diana.js)
   R.fenrir.passo:
   0 · dopo due notti una signora dei boschi porta al castello un elisir per Fenrir, che sta male
   1 · con l'anello Astra lo porta a Fenrir, ferito alle braccia da un samurai; arriva Diana e spiega come liberarlo
   2 · una moneta del karma a ognuna delle sei signore, nel suo bosco, in cambio di un anello della catena
       (R.fenrir.anelli = boschi già fatti); poi tre fabbri li uniscono con l'acciaio invisibile, come un'opera dell'officina
   3 · con la catena Astra torna da Fenrir e gli mette la mano in bocca. Karma negativo: game over. Da 0 in su: è libero
   4 · al castello Diana celebra le nozze · 5 · sposati: il regno continua verso la fase 4
   ========================================================= */
Object.assign(REGOLE,{catena:{notti:2,anelli:6,acciaio:30}});
NAMES.fenrir='Fenrir';
const passoFenrir=()=>missione2()?R.fenrir.passo:-1, anelliCatena=()=>R.fenrir.anelli.length;
const manca=()=>REGOLE.catena.anelli-anelliCatena(), catenaInLavoro=()=>OP().lavori.find(l=>l.k==='catena');
const catenaDaUnire=()=>passoFenrir()===2&&!manca()&&!catenaInLavoro();
function controllaCatena(){
  const p=passoFenrir(); if(!sulTrono()||G.dawn>0) return false;
  if(p===0&&R.day>=R.fenrir.diana+REGOLE.catena.notti){ runScene(donoElisir()); return true; }
  if(p===4){ runScene(nozzeDiAstra()); return true; } return false;
}
function statoCatena(){
  const p=passoFenrir(), l=catenaInLavoro(); return p<0?'':p===0?' Fenrir, missione 2: libera il tuo amore dal dominio di Ecate.':p===1?' Fenrir, missione 2: portagli l\'elisir con l\'anello.'
    :p===2?` Fenrir, missione 2: ${l?`tre fabbri uniscono la catena invisibile, pronta il ${fmtDate(l.fine,false)}.`:manca()?`anelli della catena ${anelliCatena()} su ${REGOLE.catena.anelli}. Porta una moneta del karma alle signore dei boschi segnati.`:'hai tutti gli anelli. In un villaggio liberato, falli unire da tre fabbri con '+REGOLE.catena.acciaio+' kg di acciaio invisibile.'}`
    :p===3?' Fenrir, missione 2: la catena è pronta. Usa l\'anello e vai a liberarlo.':' Astra e Fenrir sono sposati: la storia continua verso la fase 4.';
}

/* ---------- 0 · l'elisir ---------- */
function* donoElisir(){
  yield* fataAlCastello(rint(0,5),function*(){
    yield say('spirito','Fenrir sta male, Astra. Il suo respiro arriva fino ai nostri boschi, e non è un bel respiro.');
    yield say('astra','Che cosa gli è successo?');
    yield say('spirito','Non lo so. Ma questo è un elisir, e so a chi serve.');
    suono('pozione'); yield say('astra','Glielo porto subito.');
    R.fenrir.passo=1;
  });
  news('Hai un elisir per Fenrir: usa l\'anello per portarglielo');
}

/* ---------- Fenrir in scena ---------- */
// F = {x, y, f, nome: la posa, posa: quella di adesso, ferito, uomo: dopo le nozze con Astra è un guerriero, catena: 'ecate' | 'astra' | null, k: quanto si vede la catena di Astra, cuori}
const POSE_FENRIR={seduto:POSA_FENRIR,
  china:{lean:.95,hip:-19,neck:1.5,jaw:.06,L:[[1.2,-1.05,.5],[1.5,-.85,.7]],A:[[.1,.15],[.35,.1]]},
  bocca:{lean:.95,hip:-19,neck:1.62,jaw:.85,L:[[1.2,-1.05,.5],[1.5,-.85,.7]],A:[[.1,.15],[.35,.1]]},
  stretta:{lean:.95,hip:-19,neck:1.62,jaw:.42,L:[[1.2,-1.05,.5],[1.5,-.85,.7]],A:[[.1,.15],[.35,.1]]},
  ringhio:{lean:.5,hip:-21,neck:1.25,jaw:.5,L:[[1.1,-1.05,.45],[1.45,-.85,.6]],A:[[-.3,.5],[.7,.6]]},
  piedi:{lean:.14,hip:-38,neck:1.05,jaw:.06,L:[[.16,-.42,.1],[.5,-.3,.2]],A:[[-.08,.3],[.35,.5]]}};
const mkFenrir=(x,nome='seduto',o={})=>({x,y:GY-16,f:1,nome,posa:clone(POSE_FENRIR[nome]),vivo:0,ferito:false,catena:'ecate',k:0,cuori:[],...o});
function posaFenrir(F,nome){ F.nome=nome; F.vivo=1.2; }
const cuoreFenrir=F=>F.cuori.push({x:F.x+F.f*(F.uomo?20:50),y:F.y-(F.uomo?205:174),t:0});
function updateFenrir(F,dt){
  for(const c of F.cuori) c.t+=dt; F.cuori=F.cuori.filter(c=>c.t<2.4); if(!(F.vivo>0)) return; F.vivo-=dt; const T=POSE_FENRIR[F.nome], p=F.posa, k=F.vivo<=0?1:1-Math.exp(-dt*7);
  for(const q of ['lean','hip','neck','jaw']) p[q]=lerp(p[q],T[q],k); for(let i=0;i<2;i++){ for(let j=0;j<3;j++) p.L[i][j]=lerp(p.L[i][j],T.L[i][j],k); for(let j=0;j<2;j++) p.A[i][j]=lerp(p.A[i][j],T.A[i][j],k); }
}
// petto e testa, nelle misure del disegno; gli stessi conti di paintWolf
const ossaFenrir=p=>{ const c={x:Math.sin(p.lean)*23,y:p.hip-Math.cos(p.lean)*23}; return {c,h:{x:c.x+Math.sin(p.neck)*13,y:c.y-Math.cos(p.neck)*13-2}}; };
const SF=CS*1.75, puntoFenrir=(F,x,y)=>({x:F.x+F.f*x*SF,y:F.y+y*SF});
const boccaFenrir=F=>{ const h=ossaFenrir(F.posa).h; return puntoFenrir(F,h.x+10,h.y+4); };
const fenrirInScena=()=>G.oscuro?.fen||G.sposo, fenrirTesta=()=>{ const F=fenrirInScena(); if(!F) return null; if(F.uomo) return [F.x+F.f*6,F.y-ALTO*74]; const h=ossaFenrir(F.posa).h, q=puntoFenrir(F,h.x+2,h.y-17); return [q.x,q.y]; };

// dalle nozze con Astra in poi (con Ecate resta lupo): un guerriero dai capelli grigio ferro, 1,3 volte Astra e più alto di tutti gli altri
const ALTO=CS*1.3, FENRIR_UOMO={f:false,o:1,h:1,c:5,s:0,p:false,b:.5}, POSA_UOMO={lean:.01,hip:-30.7,L:[[-.16,.08],[.2,.12]],A:[[-.1,.3],[.34,.55]]};
function paintFenrirUomo(catena,p=POSA_UOMO,sw=false){
  const s=skel(p), at=s.at; blob([at(19,3),at(19,-5),at(6,-8),[-13,-8],[-15,-1],[-4,-2],at(2,-2)],'#5a1f2c'); paintWarrior(FENRIR_UOMO,p);
  blob([at(21.5,-7),at(22,3),at(17.5,8),at(14.5,1),at(15.5,-8)],'#8d97aa'); fur({x:at(19,-6)[0],y:at(19,-6)[1]},{x:at(18,7)[0],y:at(18,7)[1]},3.4,3.4,4.2,'#b4bdcc',17,9); ctx.fillStyle='#ffc44a'; ell(s.hd.x+3.3,s.hd.y-.7,.75,.65); ctx.fillStyle='#1a1208'; ell(s.hd.x+3.45,s.hd.y-.7,.28,.45);
  if(catena==='astra'){ ctx.strokeStyle='rgba(225,242,255,.95)'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.ellipse(...at(20.5,.6),4.6,1.6,.1,-.2,Math.PI+.2); ctx.stroke(); } paintWeapon('spada',s,sw);
}
function diventaUomo(F){ F.uomo=true; F.vivo=0; suono('luce'); G.flash=.5; G.rings.push({x:F.x,y:F.y-90,r:20,v:300,t:0,d:.9,flat:1}); for(let i=0;i<50;i++) G.parts.push({x:F.x+rnd(-70,70),y:F.y-rnd(0,220),vx:rnd(-50,50),vy:rnd(-90,-10),g:0,t:0,d:rnd(.7,1.6),r:rnd(3,7),c:'200,215,240',a:.9}); }

/* ---------- 1 · il samurai ---------- */
function* daFenrir(){ // Astra entra nel castello oscuro, Ecate non c'è, e si ferma davanti a Fenrir
  const F=G.oscuro.fen; yield ()=>P.x>F.x-90&&P.ground; keys={}; G.free=false; $('help').classList.add('hidden'); $('touch').classList.add('hidden'); P.auto=F.x+205; G.view={x:F.x+95,z:1,g:.8}; yield ()=>P.auto===null&&P.ground; P.f=-1; yield wait(.4);
}
function* entraConAnello(){ G.fata=true; seatUI(); suono('luce'); yield tween(.8,k=>{ G.anello=k; G.flash=Math.max(G.flash,k); }); G.anello=0; entraOscuro(); G.oscuro.assente=true; lampo(900,.6); }
function* visitaFerito(){
  yield* entraConAnello(); const F=G.oscuro.fen; F.ferito=true; yield* daFenrir();
  yield say('fenrir','Sei tu. Scusa se non mi alzo.');
  yield say('astra','Le tue braccia. Chi è stato?');
  yield say('fenrir','Tua sorella mi fa combattere nei villaggi del mondo. Ogni notte uno diverso.');
  yield say('fenrir','Ieri c\'era un samurai. Mi ha ferito alle braccia, e sono stato fortunato a scappare.');
  yield say('astra','Che cos\'è un samurai?');
  yield say('fenrir','Un guerriero di molto, molto lontano dalla valle. Prima di colpire si è inchinato.');
  yield say('astra','Bevi. Viene dai boschi.');
  const c=G.calice={x:P.x-30,y:GY-90,k:0,pieno:1,elisir:true}, x0=c.x, y0=c.y, b=boccaFenrir(F); suono('fata'); yield tween(1.2,k=>{ c.k=Math.min(1,k*4); c.x=lerp(x0,b.x+12,ease(k)); c.y=lerp(y0,b.y+14,ease(k)); }); suono('vino'); yield tween(1,k=>{ c.r=-k*.9; c.pieno=1-k; }); G.calice=null;
  F.ferito=false; suono('luce'); G.flash=.3; G.rings.push({x:F.x+20,y:F.y-90,r:14,v:200,t:0,d:.8,flat:1}); cuoreFenrir(F); yield wait(.8);
  yield say('fenrir','Sa di resina. E le braccia non bruciano più.');
  const d=G.diana={x:P.x+165,y:GY,f:-1,a:0}; suono('luce'); G.flash=.35; G.view={x:F.x+170,z:1,g:.8}; yield tween(1.2,k=>{ d.a=k; }); P.f=1; yield wait(.3);
  yield say('diana','Allora è lui. Adesso capisco chi ama mia figlia.');
  yield say('astra','Madre. Dimmi come si libera.');
  yield say('diana','La catena di Ecate si toglie solo se ne hai un\'altra da mettere. Ti serve la catena invisibile.');
  yield say('diana','Ha sei anelli, uno per ogni signora dei boschi. Dai a ciascuna una moneta del karma, e ti darà il suo.');
  yield say('diana','Poi cerca tre fabbri: gli anelli, da soli, non si uniscono.');
  P.f=-1; yield say('fenrir','Ecate sta tornando. Andate via, tutte e due.');
  yield say('astra','Tornerò. E la prossima volta usciamo insieme.');
  R.fenrir.passo=2; save(); suono('fata'); yield tween(.8,k=>{ d.a=1-k; }); G.diana=null; yield* conAnello(); news('Porta una moneta del karma a ogni signora dei boschi: avrai sei anelli');
}

/* ---------- 2 · sei monete, sei anelli ---------- */
const COSA_DICONO=['Questo anello l\'ho tenuto legato a un ramo. Il ramo non se n\'è mai andato.','Non lo vedi, ma pesa quanto una promessa.','Attenta a non perderlo: non sapresti dove cercarlo.','Ecate me lo chiese due volte. Due volte le ho detto che non lo trovavo.','L\'ho portato al dito per cent\'anni. Nessuno mi ha mai fatto i complimenti.','Una catena così non tiene chi vuole andare. Ricordatelo.'];
function* anelloDellaSignora(i,Z){
  if(passoFenrir()!==2||R.fenrir.anelli.includes(i)) return;
  if(!OP().carico.moneta){ yield say('spirito','Ho un anello della catena invisibile. Portami una moneta del karma, e sarà tuo.'); return; }
  const q=askOpts(`${Z.n} ha un anello della catena invisibile. Ne hai ${anelliCatena()} su ${REGOLE.catena.anelli}.`,[{t:'Dai una moneta del karma',d:`In cambio hai il suo anello. Monete a bordo: ${OP().carico.moneta}.`},{t:'Non ora',d:'L\'anello resta nel bosco.'}]); yield q.done; if(q.get()!==0) return;
  OP().carico.moneta--; R.fenrir.anelli.push(i); suono('monete'); save(); yield say('spirito',COSA_DICONO[i]); news(manca()?`Anelli della catena invisibile: ${anelliCatena()} su ${REGOLE.catena.anelli}`:'Hai i sei anelli: falli unire da tre fabbri, in un villaggio liberato');
}
function catenaPronta(){ R.fenrir.passo=3; return 'I tre fabbri hanno unito la catena invisibile: usa l\'anello e vai da Fenrir'; }
function segnaCatena(t){ if(passoFenrir()!==2||!manca()) return; for(let i=0;i<6;i++) if(!R.fenrir.anelli.includes(i)){ const v=PLACES[28+i]; glow(v.x,v.y-4,58,'190,215,255',.55+.15*Math.sin(t*3+i),42); ctx.font='700 16px "Cormorant Garamond",Georgia,serif'; halo('Anello',v.x,v.y+68,'#123f73',5); } }

/* ---------- 3 · la mano ---------- */
const POSA_MANO={lean:.14,hip:-30,L:[[-.3,.15],[.35,.3]],A:[[-.1,.35],[1.72,.12]]};
function* ultimaVisita(){
  yield* entraConAnello(); const O=G.oscuro, F=O.fen; yield* daFenrir();
  yield say('fenrir','Sei tornata. Ecate è fuori a scegliere il prossimo villaggio.');
  yield say('astra','Allora facciamo in fretta.');
  P.over=POSA_MANO; suono('parata'); yield wait(.4); F.catena=null; shake(4); G.flash=.25; for(let i=0;i<30;i++) G.parts.push({x:F.x+rnd(-120,30),y:F.y-rnd(40,130),vx:rnd(-60,60),vy:rnd(-40,60),g:500,t:0,d:rnd(.5,1.1),r:rnd(2,5),c:'195,205,224',a:.9}); yield wait(.6);
  P.over=ASTRA.guard; suono('luce'); yield tween(1,k=>{ O.inMano=k; });
  yield say('fenrir','Ne hai tolta una e ne hai portata un\'altra. No, Astra. Non vengo.');
  yield say('astra','La mia catena è la fiducia. Te lo dimostro.');
  const buio=G.karma<0; posaFenrir(F,buio?'ringhio':'china'); if(buio){ suono('ringhio'); shake(5); } yield wait(.9);
  yield say('fenrir',buio?'Grrr. Quella mano non ha un buon odore. Che cosa le hai fatto fare?':'Che cosa fai? Così ti fai male.');
  const q=askOpts(buio?'Fenrir ringhia. Il karma di Astra è negativo.':'Fenrir abbassa la testa e aspetta.',[{t:'Mettigli la mano in bocca',d:buio?'Ti fidi di lui. Lui si fida di te?':'La fiducia, o tutto o niente.'},{t:'Non ancora',d:'Torna al castello. Potrai riprovare.'}]); yield q.done;
  if(q.get()!==0){ P.over=null; O.inMano=0; posaFenrir(F,'seduto'); yield say('fenrir','Rimettimi la sua, prima che torni. E non metterci troppo.'); F.catena='ecate'; suono('parata'); yield wait(.5); yield* conAnello(); news('La catena invisibile è ancora tua: usa l\'anello quando sei pronta'); return; }
  posaFenrir(F,'bocca'); yield wait(1.25); P.over=POSA_MANO; yield wait(.5); O.sopra=true; const b=boccaFenrir(F), x0=P.x, x1=b.x+CS*(skel(POSA_MANO).arms[1].h.x+2)-4; yield tween(1.1,k=>{ P.x=lerp(x0,x1,ease(k)); }); posaFenrir(F,'stretta'); yield wait(1.4);
  if(buio) yield* manoPersa(F); else yield* manoSalva(F);
}
function* manoSalva(F){
  const O=G.oscuro; yield say('astra','Vedi? È ancora qui.');
  F.catena='astra'; suono('luce'); G.flash=.4; yield tween(1.2,k=>{ F.k=k; O.inMano=1-k; }); cuoreFenrir(F);
  posaFenrir(F,'bocca'); yield wait(.5); const x0=P.x; yield tween(.6,k=>{ P.x=lerp(x0,F.x+205,ease(k)); }); O.sopra=false; P.over=null; posaFenrir(F,'seduto'); yield wait(.8);
  yield say('fenrir','Potevo stringere. Non ne ho avuto voglia.');
  yield say('fenrir','Questa catena non pesa.'); yield say('astra','Perché la puoi togliere quando vuoi.');
  yield say('fenrir','Allora la tengo. Portami a casa, Astra.');
  R.fenrir.passo=4; save(); yield* conAnello();
}
function* manoPersa(F){
  const O=G.oscuro; suono('ringhio'); yield wait(.35); suono('schianto'); shake(16); O.sopra=false; O.inMano=0; O.monca=true; lampo(P.x+40); P.over=ASTRA.kneel; posaFenrir(F,'ringhio'); const x0=P.x; yield tween(.5,k=>{ P.x=x0+110*ease(k); }); yield wait(.6);
  yield say('astra','La mia mano…'); yield say('fenrir','Era buia come la sua. E una padrona ce l\'ho già.');
  // la scena si sposta davanti al trono di Ecate
  lampo(P.x,1); yield tween(.5,k=>{ G.flash=Math.max(G.flash,k); }); Object.assign(O,{assente:false,seduta:false,tgt:ASTRA.guard,posa:clone(ASTRA.guard)}); Object.assign(F,mkFenrir(2455,'piedi',{y:GY-80,catena:null})); Object.assign(P,{x:2235,y:GY,f:1,vx:0}); P.over=ASTRA.kneel; G.view={x:2420,z:1,g:.8}; G.cam.x=2420; yield wait(1);
  yield say('ecate','Sorella. Cercavo giusto una testimone.');
  yield say('ecate','Fenrir, prometti di restare dove ti metto?'); yield say('fenrir','Prometto. Almeno tu non fingi di essere la luce.');
  O.tgt=ASTRA.raise; suono('tuono'); lampo(2700,.7); yield say('ecate','Allora, davanti alla Luna nera, siamo marito e moglie.');
  festa(2540,['120,255,170','200,120,255','120,255,170']); yield wait(1); O.tgt=ASTRA.guard; yield say('ecate','Non applaudi? Ah, già. La mano.'); yield wait(.6); endReign('fenrir');
}
function festa(x,colori){ G.flash=.35; G.rings.push({x,y:GY-150,r:14,v:260,t:0,d:.9,flat:1}); for(let i=0;i<90;i++) G.parts.push({x:x+rnd(-130,130),y:GY-90-rnd(0,190),vx:rnd(-30,30),vy:rnd(-50,10),g:30,t:0,d:rnd(1.2,3),r:rnd(3,7),c:pick(colori),a:.9}); }

/* ---------- 4 · le nozze di Astra ---------- */
function* nozzeDiAstra(){
  G.fata=true; G.free=false; keys={}; seatUI(); G.seated=false; G.view={x:2590,z:1,g:.8}; P.x=2585; P.f=1; const F=G.sposo=mkFenrir(FENRIR_CASA,'piedi',{y:GY-80,f:-1,catena:'astra',k:0}); yield wait(.8);
  const d=G.diana={x:DIANA_X,a:0}; suono('luce'); G.flash=.35; yield tween(1.2,k=>{ d.a=k; }); yield wait(.3);
  yield say('diana','Ti avevo chiesto quando si sarebbe sposata mia figlia.'); P.f=-1; yield say('astra','Stanotte, madre. Se ci sposi tu.'); P.f=1;
  yield say('diana','Fenrir, vuoi camminare accanto ad Astra?'); yield say('fenrir','Accanto. Nessuno me l\'aveva mai chiesto con questa parola.');
  yield say('diana','Astra, e tu?'); yield say('astra','La mano gliel\'ho già data.');
  P.over=ASTRA.guard; suono('luce'); yield say('diana','Allora, davanti alla Luna, io vi unisco.'); diventaUomo(F);
  R.fenrir.passo=5; R.log.unshift({d:R.day,n:'Castello',msg:'Astra e Fenrir si sposano',bad:false}); R.log.length=Math.min(R.log.length,40); save(); suono('vittoria'); festa(2640,['255,225,160','255,170,190','200,225,255']); cuoreFenrir(F); yield wait(1.6); cuoreFenrir(F);
  yield say('fenrir','Guarda. Mani. Me le ero dimenticate.'); yield say('astra','Sei rimasto troppo alto.');
  yield say('fenrir','Ecate verrà a cercarmi.'); yield say('astra','Troverà occupato.');
  yield tween(1.1,k=>{ d.a=1-k; }); G.diana=null; P.over=null; G.fata=false; G.free=true; sitDown(); news('Astra e Fenrir sono sposati: da stanotte Fenrir combatte con lei');
}
// dopo le nozze Fenrir, guerriero, sta accanto al trono
const FENRIR_CASA=2712;
function updateSposo(dt){ const casa=!!R?.on&&LOC===HALL&&!G.oscuro&&passoFenrir()===5; if(casa&&!G.sposo) G.sposo=mkFenrir(FENRIR_CASA,'piedi',{y:GY-80,f:-1,catena:'astra',uomo:true}); else if(G.sposo&&(LOC!==HALL||G.oscuro)) G.sposo=null; if(G.sposo) updateFenrir(G.sposo,dt); fenrirBtns(); }

/* ---------- disegno ---------- */
function maglie(a,n,chiara,alfa){ // dodici maglie fra due punti; quella di Astra è quasi invisibile
  ctx.save(); ctx.globalAlpha=alfa; if(chiara) ctx.globalCompositeOperation='lighter'; const N=Math.max(6,Math.round(Math.hypot(n.x-a.x,n.y-a.y)/14)); for(let i=0;i<=N;i++){ const k=i/N; ctx.strokeStyle=chiara?(i%2?'rgba(150,205,255,.8)':'rgba(235,247,255,.95)'):i%2?'#7f8aa0':'#c3cde0'; ctx.lineWidth=chiara?2:3.4; ctx.beginPath(); ctx.ellipse(lerp(a.x,n.x,k),lerp(a.y,n.y,k)+Math.sin(k*Math.PI)*(chiara?24:46),i%2?3.4:7.6,5,k*1.1,0,TAU); ctx.stroke(); } ctx.restore();
}
function drawCatena(t){ // la catena invisibile nella mano di Astra, poi dalla sua mano al collo di Fenrir
  const O=G.oscuro, F=O?.fen; if(!O) return; const h=handPos(), m=O.sopra?(q=>({x:P.x+P.f*CS*q.x,y:P.y+CS*q.y}))(skel(P.pose).arms[0].h):h;   // con la mano in bocca, la catena passa nell'altra
  if(O.inMano>0){ glow(m.x,m.y+14,60,'170,215,255',.55*O.inMano); ctx.save(); ctx.globalCompositeOperation='lighter'; for(let i=0;i<6;i++){ ctx.strokeStyle=`rgba(225,242,255,${O.inMano*(.6+.3*Math.sin(t*4+i))})`; ctx.lineWidth=2.2; ctx.beginPath(); ctx.ellipse(m.x+Math.sin(t*2+i*.7)*i*.8,m.y+5+i*(O.sopra?5:10),i%2?3:5.4,6.4,0,0,TAU); ctx.stroke(); } ctx.restore(); }
  if(F.catena==='astra'&&F.k>0){ const c=ossaFenrir(F.posa).c; maglie(m,puntoFenrir(F,c.x+5,c.y-3),true,F.k*(.6+.15*Math.sin(t*3))); }
  if(O.monca){ glow(h.x,h.y,34,'255,90,90',.4); ctx.fillStyle='#7a1f2a'; ell(h.x,h.y,8,8); ctx.fillStyle='#e9e2d6'; ell(h.x+1,h.y-3,7.5,5); }
}

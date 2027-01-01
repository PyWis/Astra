/* =========================================================
   LE SIGNORE DEI BOSCHI — una fata o strega per ogni bosco liberato
   Ordine dei boschi: Lupi, Corvi, Cinereo, Muta, Ambra, Cava.
   d: tre dialoghi comuni, poi uno per karma alto (da 500) e uno per karma basso (da −500)
   ========================================================= */
const SIGNORE=[
  {id:'huldra',n:'La Huldra',un:'una Huldra',da:'leggende norrene',glow:'150,220,120',d:[
    ['Non guardarmi la schiena, Astra. È cava come un tronco vecchio, e a molti fa paura.','I lupi mi rubavano le mucche. Adesso il bosco torna a muggire.','Non guardo la schiena di chi mi parla in faccia.'],
    ['Hai visto la coda e non hai riso. Bene: chi ride si perde fra gli alberi.','Tre taglialegna hanno riso, l\'inverno scorso.','Ditemi dove sono. Li riporto a casa.'],
    ['Io canto, e gli uomini lasciano il sentiero. Stanotte ho cantato per i lupi.','Mi hanno ascoltata poco. Tu, con quella luce, ti sei fatta capire meglio.','La prossima volta cantate più forte. Arriverò prima.'],
    ['Gli alberi si piegano quando passi. Non lo fanno per nessuna regina.','Se un giorno ti stanchi del trono, qui c\'è un tronco cavo anche per te.','Un anno di trono. Poi verrò a vedere il tronco.'],
    ['Ti trascini dietro un\'ombra lunga, sorella. La corteccia la sente.','Anch\'io ho un vuoto nella schiena. Il tuo dove lo nascondi?','Dietro un trono. Lì non guarda nessuno.']]},
  {id:'sidhe',n:'La Sidhe',un:'una Sidhe',da:'leggende d\'Irlanda',glow:'120,235,200',d:[
    ['Siamo il popolo delle colline. Eravamo qui prima dei vostri re, e prima dei loro nomi.','Non ti ringrazio: fra noi un grazie è un debito. Ma il bosco ha visto.','Allora nessun debito. Mi basta che abbia visto.'],
    ['Tieni lontano il ferro delle tue guardie. Ci brucia più dei lupi.','Tu porti solo luce. Per questo ti parlo.','Le guardie restano al castello. Qui vengo io.'],
    ['Una notte sotto la nostra collina dura cento dei vostri anni.','Vieni a danzare. Al ritorno, i tuoi nemici saranno polvere.','Anche i miei villaggi. No, grazie.'],
    ['Le colline sussurrano il tuo nome, e le colline non sussurrano mai.','Se fossi nata fra noi, ti avremmo dato una corona che non pesa.','Quella che ho pesa il giusto. Mi ricorda che è in prestito.'],
    ['Hai mancato alla parola data, Astra. Lo sentiamo come voi sentite il fumo.','Noi non perdoniamo in fretta. Abbiamo molto tempo.','Io ne ho poco. Lascia che rimedi.']]},
  {id:'perchta',n:'Perchta',un:'Perchta',da:'leggende delle Alpi',glow:'200,215,255',d:[
    ['Sì, il piede è d\'oca. L\'altro è normale. Adesso guardami in viso, è più educato.','Nelle dodici notti d\'inverno entro in ogni casa e controllo il filo.','Stanotte il filo era aggrovigliato. L\'ho solo sciolto.'],
    ['Premio chi lavora e punisco chi lascia il fuso a metà.','Tu il bosco non l\'hai lasciato a metà. Brava, ragazza.','Restano altri cinque boschi. Il fuso è ancora pieno.'],
    ['Posso essere vecchia o bellissima. Dipende da chi apre la porta.','Ai mannari ho mostrato il naso. Non è bastato.','A me andate bene così. Il naso ha carattere.'],
    ['Ho visto il tuo filo, Astra. È dritto e brilla. Capita di rado.','Nelle case dove passi lascerò una moneta nella scarpa dei bambini.','Lasciatela nelle case più povere. Vi dico io quali.'],
    ['Il tuo filo è pieno di nodi, ragazza. Li ho contati tutti.','A chi fila male apro la pancia e la riempio di paglia. Per te aspetterò la primavera.','La primavera è già cominciata. Fatemi disfare i nodi.']]},
  {id:'dama',n:'La Dama Bianca',un:'una Dama Bianca',da:'leggende di Francia',glow:'225,235,255',d:[
    ['Aspetto al ponte chi viaggia di notte, e gli chiedo una danza.','Chi accetta passa. Chi rifiuta finisce fra le ortiche. I lupi non sapevano danzare.','Neanch\'io, Dama. Ma so stare in piedi.'],
    ['In questo bosco non parla nessuno. Per questo ci sto bene.','I mannari facevano un gran chiasso. Hai restituito il silenzio.','Allora parlo piano. Buona notte, Dama.'],
    ['Un tempo indicavo la strada ai cavalieri. Poi hanno smesso di chiederla.','Tu non l\'hai chiesta, e l\'hai trovata lo stesso.','Seguivo gli ululati. La vostra luce è meglio.'],
    ['Danza con me, Astra. Solo tre passi. La luna tiene il tempo.','Uno per i vivi, uno per i liberati, uno per te. Il terzo lo dimentichi sempre.','Il terzo lo faccio quando torna la pace.'],
    ['Hai le scarpe sporche di lacrime altrui. Sul mio ponte lasciano il segno.','Stanotte non ti chiedo di danzare. Ti chiedo di ricordare i nomi.','Li ricordo tutti. È questo che pesa.']]},
  {id:'laume',n:'La Laumė',un:'una Laumė',da:'leggende del Baltico',glow:'255,195,95',d:[
    ['L\'ambra è luce che si è fermata a pensare. I lupi la calpestavano.','Ora posso rimettermi al telaio. La notte mi riesce meglio.','Tessete anche per chi stanotte ha freddo.'],
    ['Io tesso in una notte quello che una donna tesse in un mese.','Ma se qualcuno conta la stoffa, finisce. Non contare mai i doni, Astra.','Al castello contano tutto. Glielo dirò.'],
    ['Una volta ho cullato un bambino dimenticato in un campo, e la madre ha trovato oro.','La vicina ha dimenticato il suo apposta. Non ha trovato oro.','Spero che abbia ritrovato almeno il bambino.'],
    ['Ho messo da parte un filo del tuo colore. Non mi capitava da secoli.','Finirà in una fascia per un neonato. Così ti porterà qualcuno che non ti conosce.','È il modo migliore di essere ricordati.'],
    ['Hai preso più di quanto avevi bisogno. Il telaio se ne accorge: il filo si strappa.','Agli avidi trasformo l\'oro in foglie secche. Controlla il tuo tesoro, ogni tanto.','Lo controllo ogni notte. Ha già il colore delle foglie.']]},
  {id:'janara',n:'La Janara',un:'una Janara',da:'leggende di Benevento',glow:'215,140,255',d:[
    ['Entro dalle porte come il vento, sotto la soglia. Con i lupi non funzionava: loro le porte le sfondano.','Io almeno faccio piano.','Fate ancora più piano. In paese hanno i nervi scossi.'],
    ['Se mettono una scopa dietro la porta, devo contarne i fili fino all\'alba. Tutti.','I mannari non contano. Bestie ignoranti.','Dirò ai villaggi di usare scope con pochi fili.'],
    ['Sotto il noce si ballava, una volta. Poi sono arrivati loro e hanno ululato fuori tempo.','Sabato si ricomincia. Se vuoi, porta la luna.','La luna viene da sola. Io cercherò di fare altrettanto.'],
    ['Dicono che sei una strega. Io le streghe le conosco: tu sei peggio, tu sei buona.','Se mi prendi per i capelli, proteggo la tua casa per sette generazioni.','Tenetevi i capelli. Proteggete la casa lo stesso.'],
    ['Ti hanno chiamata strega e tu hai deciso di dar loro ragione?','A me il male viene naturale. A te no, si vede: ti trema la mano.','Trema perché è stanca. Domani tremerà di meno.']]}];
NAMES.spirito='';
const lastSig=[-1,-1,-1,-1,-1,-1];

const spirito=()=>G.strega||(LOC===HALL?G.spirito:FIELD&&FIELD.spirit);
function scintille(s){ const y=GY-floorH(s.x); for(let k=0;k<46;k++) G.parts.push({x:s.x+rnd(-60,60),y:y-rnd(0,190),vx:rnd(-25,25),vy:rnd(-60,-10),g:0,t:0,d:rnd(.7,1.7),r:rnd(3,8),c:s.Z.glow,a:.9}); G.rings.push({x:s.x,y,r:10,v:150,t:0,d:.8,flat:.22}); }
function* spiritMeeting(){
  const F=FIELD, i=R.loc-28, Z=SIGNORE[i]; F.meet=true; G.free=false; G.talked=true; keys={}; mouse.down=false; P.inv=99; seatUI(); $('skills').classList.add('hidden');
  yield ()=>P.ground; P.vx=0; const dir=P.x<LOC.w-700?1:-1; P.f=dir; NAMES.spirito=`${Z.n}, dalle ${Z.da}`; G.view={x:P.x+dir*85,z:1,g:.8}; yield wait(.5);
  const s=F.spirit={Z,x:P.x+dir*178,f:-dir,a:0,t:0}; scintille(s); suono('fata');
  yield tween(1,k=>{ s.a=k; }); yield wait(.25);
  let k; if(G.karma>=500&&Math.random()<.6) k=3; else if(G.karma<=-500&&Math.random()<.75) k=4; else do k=rint(0,2); while(k===lastSig[i]); lastSig[i]=k; const D=Z.d[k];
  yield say('spirito',D[0]); yield say('spirito',D[1]); yield say('astra',D[2]);
  if(ricordoDovuto()||(R.day>=REGOLE.capobranco.dalGiorno-1&&collariMancanti().length&&Math.random()<.35)) yield* parlaCollari();
  yield* anelloDellaSignora(i,Z);
  yield* scambiaMonete(Z);
  yield* shop(Z);
  R.visti=R.visti||[]; if(!R.visti.includes(i)) R.visti.push(i); save();
  yield tween(1.1,q=>{ s.a=1-q; if(Math.random()<.7) G.parts.push({x:s.x+rnd(-40,40),y:GY-rnd(10,190),vx:rnd(-20,20),vy:rnd(-110,-40),g:0,t:0,d:rnd(.8,1.6),r:rnd(3,8),c:Z.glow,a:.9}); });
  F.spirit=null; F.meet=false; P.inv=1; G.free=true; G.view=null; $('skills').classList.remove('hidden'); callMount(); seatUI();
}
const spiritHead=()=>{ const s=spirito(); return s?[s.x,GY-floorH(s.x)-158]:null; };

/* ---------- aspetto: ognuna ha veste, capelli e un segno della sua leggenda ---------- */
const VESTI={huldra:{g:['#4d7a44','#27431f'],h:'#dcb75e',s:'#ecccb2',orlo:'#c9a25a'},sidhe:{g:['#8fd0c0','#3a7a78'],h:'#c2452a',s:'#eef0ea',orlo:'#e8f8f0'},perchta:{g:['#d5dcea','#7f8ba6'],h:'#f2f3f6',s:'#cdb8a6',orlo:'#f8fbff'},dama:{g:['#f2f5fc','#a9b7d2'],h:'#dfe5f0',s:'#e6e9f0',orlo:'#ffffff'},laume:{g:['#b98a3c','#6f4a1c'],h:'#ecd79a',s:'#edcfae',orlo:'#ffd98a'},janara:{g:['#4a2f52','#221428'],h:'#17131a',s:'#bd8f6c',orlo:'#8a5a96'}};
function paintSpirit(Z,t){
  const id=Z.id, V=VESTI[id], old=id==='perchta', p={lean:old?.2:.02,hip:-33,L:[[-.12,.06],[.14,.08]],A:[[-.15,.4],[.75+.06*Math.sin(t*1.6),.85]],nod:old?.1:-.05}, s=skel(p), at=s.at, [A0,A1]=s.arms, sw=Math.sin(t*1.5)*1.6, h=s.hd; ctx.lineCap=ctx.lineJoin='round';
  const wave=(x0,y0,L,w,c,ph,am)=>{ const q=Array.from({length:7},(_,i)=>[x0-i*1.1+Math.sin(t*1.7-i*.7+ph)*i*am,y0+i*L/6]); ribbon(q,k=>w*(1-k*.55),c); };
  // dietro: coda, velo, capelli
  if(id==='huldra'){ ctx.strokeStyle='#8a5c34'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(-3,-26); ctx.bezierCurveTo(-15,-24,-13,-8+sw,-20,-9+sw); ctx.stroke(); ctx.fillStyle='#4a2d18'; blob([[-20,-13+sw],[-27,-10+sw],[-25,-1+sw],[-19,-5+sw]]); }
  if(id==='dama') wave(h.x-3,h.y-6,60,7,'rgba(235,241,252,.55)',0,.9);
  if(id==='sidhe'){ wave(s.sh.x-3,s.sh.y,50,7.5,'rgba(120,215,195,.4)',1,1.1); }
  const L={huldra:44,sidhe:46,perchta:24,dama:30,laume:36,janara:38}[id], W={huldra:4.2,sidhe:5.2,perchta:3.6,dama:3.4,laume:4.2,janara:5.6}[id]; wave(h.x-3.4,h.y-2,L,W,V.h,.5,id==='janara'?1.3:.7); if(id==='janara') for(const o of [1.4,2.7,4]) wave(h.x-4,h.y-1,L-o*4,2.2,'#2b2230',o,1.7); if(id==='sidhe') wave(h.x-3,h.y-1,L-6,1.8,'#ea7a4c',.9,.8);
  const arm=(A,b)=>{ limb(s.sh,A.el,2.7,2.7,b?V.g[1]:V.g[0]); blob([[A.el.x-2.8,A.el.y-2.4],[A.el.x+2.4,A.el.y-2.4],[A.h.x+1.8,A.h.y-1.8],[A.h.x-3,A.h.y+12+sw*.4],[A.el.x-4,A.el.y+9]],b?V.g[1]:V.g[0]); ctx.fillStyle=V.s; ell(A.h.x+Math.sin(A.fa)*1.4,A.h.y+Math.cos(A.fa)*1.4,1.8,1.8); }; arm(A0,true);
  // piedi: scalzi, o uno d'oca
  if(old){ ctx.fillStyle='#e8a24a'; fillPoly([[3,-3],[12,-.4],[8.5,-.2],[9,1.4],[5.5,.2],[4,1.6]]); ctx.fillStyle=V.s; ell(-3,-.6,3,1.4); } else if(id!=='dama'&&id!=='sidhe'){ ctx.fillStyle=V.s; ell(-2,-.8,3,1.3); ell(4.6,-.8,3,1.3); }
  // veste
  const fl=id==='dama'||id==='sidhe', hem=fl?-1+Math.sin(t*2):-3; blob([at(18,4.4),at(11,4.3),at(6,4),[7,-14],[9.6+sw*.4,hem],[2,hem+(fl?5:2)],[-7,hem+(fl?6:1)],[-11+sw*.6,hem],[-7,-16],at(6,-4),at(11,-4.4),at(18,-4.6)],lin(-9,0,10,0,V.g[1],V.g[0],V.g[0])); ctx.strokeStyle='rgba(0,0,0,.2)'; ctx.lineWidth=.6; for(const x of [-6,-2,2,6]) line(x*.4,-30,x+sw*.4,hem); ctx.strokeStyle=V.orlo; ctx.lineWidth=1.1; ctx.beginPath(); ctx.moveTo(9+sw*.4,hem-1); ctx.quadraticCurveTo(0,hem+(fl?5:2.4),-10.4+sw*.6,hem-1); ctx.stroke(); line(...at(5,4),...at(5,-4));
  if(id==='janara'){ ctx.fillStyle=V.g[1]; for(let i=0;i<8;i++) fillPoly([[-10+i*2.5,hem-3],[-8+i*2.5,hem-3],[-9.4+i*2.5+sw*.3,hem+3+hash(i,2)*4]]); }
  if(id==='laume'){ ctx.strokeStyle='#f3e2b4'; ctx.lineWidth=.9; for(const y of [-20,-9]){ ctx.beginPath(); for(let i=0;i<=8;i++) ctx.lineTo(-7+i*1.8,y+(i%2?-2:1)); ctx.stroke(); } for(let i=0;i<7;i++){ const a=at(16-Math.sin(i/6*Math.PI)*4,-3+i); ctx.fillStyle=i%2?'#ff9e2c':'#ffc25a'; ell(...a,1.35,1.45); } }
  if(id==='huldra'){ ctx.fillStyle='#6b4f33'; blob([at(17,-4.8),at(13,-6.6),at(6,-5.4),at(8,-3.4),at(15,-3)]); ctx.strokeStyle='#3a2817'; ctx.lineWidth=.6; line(...at(15,-5),...at(7,-4.6)); }
  if(old) blob([at(21,-6),at(21.5,3),at(17,6.4),at(14.5,0),at(16,-7)],'#f4f6fa');
  // testa
  limb({x:at(18,0)[0],y:at(18,0)[1]},{x:h.x-.3,y:h.y+2},1.6,1.6,V.s); ctx.save(); ctx.translate(h.x,h.y); ctx.rotate((p.nod||0)*.5+p.lean*.2);
  ctx.fillStyle=lin(-3,0,6,0,V.s,V.s); ctx.beginPath(); ctx.moveTo(-1,-5.4); ctx.quadraticCurveTo(3.6,-5.5,4.2,-2.4); ctx.lineTo(4.4,-.8); if(old){ ctx.quadraticCurveTo(8.6,.6,7.6,2.8); ctx.lineTo(4.8,2); ctx.lineTo(4.2,4.4); ctx.lineTo(5.4,5.8); } else { ctx.lineTo(5.6,1.1); ctx.lineTo(4.8,1.6); } ctx.quadraticCurveTo(4.8,5.4,2.4,5.2); ctx.lineTo(-2,2.4); ctx.closePath(); ctx.fill();
  const eye={huldra:'#4f9a4a',sidhe:'#39c9a8',perchta:'#8fb4e8',dama:'#a9c4ee',laume:'#d8902c',janara:'#e0a02c'}[id]; ctx.fillStyle='#fbfbf8'; ell(3,-.7,1.05,.7); ctx.fillStyle=eye; ell(3.35,-.7,.62,.66); ctx.fillStyle='#120e14'; ell(3.45,-.7,.26,.34); ctx.strokeStyle='#2a1d20'; ctx.lineWidth=.45; line(1.8,-1.2,4.2,-1.3); ctx.strokeStyle=old||id==='dama'?'#aab2c4':V.h; ctx.lineWidth=.6; line(1.8,-2.6,4.2,id==='janara'?-2:-2.5); ctx.strokeStyle={janara:'#7c2436',dama:'#a8aec4',perchta:'#8a6258'}[id]||'#b0555c'; ctx.lineWidth=.8; line(3.3,2.9,4.8,2.6); if(old){ ctx.strokeStyle='rgba(100,75,65,.55)'; ctx.lineWidth=.45; line(1,1.4,2.8,2.8); line(.8,-3.9,3.6,-3.8); }
  ctx.fillStyle=V.h; ctx.beginPath(); ctx.arc(-.5,-1.1,5.5,Math.PI*.74,Math.PI*1.94); ctx.quadraticCurveTo(1.6,-3.4,.9,-.4); ctx.lineTo(-1.8,2.6); ctx.closePath(); ctx.fill(); if(id!=='dama') blob([[1.6,-3],[.4,0],[.9,7],[-1.6,11],[-3.4,4],[-2,-2]],V.h);
  if(id==='sidhe'){ fillPoly([[-1.4,.8],[-.2,-1],[-5.6,-4.8]],V.s); ctx.strokeStyle='#d8e9d0'; ctx.lineWidth=1; for(const q of [[-1,-6.2,-5,-13],[1.4,-6.4,3.6,-13.4],[-3,-8.8,-7.4,-10.4],[2.4,-9.6,6,-10.8]]) line(...q); ctx.fillStyle='#7fd8b4'; for(const [x,y] of [[-4,-5.6],[-1,-6.6],[2,-6.2],[4,-4.4]]) blob([[x-1.8,y],[x,y-1.6],[x+1.8,y],[x,y+1]]); }
  if(id==='huldra'||id==='laume') for(let i=0;i<6;i++){ const a=Math.PI*(1.05+i*.16), x=-.4+Math.cos(a)*5.6, y=-1+Math.sin(a)*5.4; ctx.fillStyle=id==='laume'?(i%2?'#ffb347':'#fff0c4'):(i%2?'#e8e6f4':'#d46a7e'); ell(x,y,1.5,1.5); ctx.fillStyle='#5f8a48'; ell(x+1.4,y+.6,.8,.6); }
  if(old){ ctx.fillStyle='#e9edf5'; for(const q of [-1,1]){ ctx.beginPath(); ctx.moveTo(q*2-1,-6); ctx.quadraticCurveTo(q*6-1,-10,q*5-1,-15); ctx.quadraticCurveTo(q*2.6-1,-10.6,q*.4-1,-7); ctx.fill(); } ctx.fillStyle='#8fa3c8'; ctx.beginPath(); ctx.roundRect(-6,-6.2,10.6,2.4,1.2); ctx.fill(); }
  if(id==='dama'){ ctx.fillStyle='#f6f8fd'; fillPoly([[-5.6,-4],[3.6,-5.4],[-8.4,-21]]); ctx.fillStyle='rgba(240,245,255,.4)'; blob([[-8.4,-21],[-14,-8],[-13+sw,10],[-7,4],[-5,-4]]); }
  if(id==='janara'){ ctx.strokeStyle=V.h; ctx.lineWidth=.9; for(let i=0;i<8;i++){ const a=Math.PI*(1+i*.12); line(Math.cos(a)*5,-1+Math.sin(a)*5,Math.cos(a+.2*Math.sin(t*2+i))*8.6,-1+Math.sin(a)*8.2); } } ctx.restore();
  arm(A1,false); const H=A1.h;
  // in mano
  if(id==='janara'){ ctx.strokeStyle='#4a3420'; ctx.lineWidth=1.6; line(H.x-2,H.y+5,H.x+7,H.y-17); ctx.lineWidth=1; line(H.x+3,H.y-7,H.x+9,H.y-9); for(const [x,y] of [[7,-18],[9.6,-10],[4,-13]]){ ctx.fillStyle='#5f7d3c'; ell(H.x+x,H.y+y,3.2,1.9); } ctx.fillStyle='#93a04e'; ell(H.x+7,H.y-7,1.9,1.9); }
  if(old){ ctx.strokeStyle='#8a6a48'; ctx.lineWidth=1.8; line(H.x+1,H.y+22,H.x+1,H.y-20); ctx.fillStyle='#f2efe4'; blob([[H.x-3,H.y-16],[H.x+1,H.y-28],[H.x+5,H.y-16],[H.x+1,H.y-11]]); }
  if(id==='dama'||id==='sidhe'||id==='laume'||id==='huldra'){ const c=Z.glow; ctx.fillStyle=`rgba(${c},.95)`; id==='laume'?blob([[H.x,H.y-8],[H.x+5,H.y-6],[H.x+5,H.y-1],[H.x+1,H.y+1],[H.x-2,H.y-3]]):star(H.x+3,H.y-5,4.4+Math.sin(t*3)); }
}
function drawSpirit(t){ for(const s of G.streghe||[spirito()]) if(s) drawSignora(s,t); }
function drawSignora(s,t){ const g0=GY-floorH(s.x), y=g0+(s.Z.id==='dama'||s.Z.id==='sidhe'?-9+Math.sin(t*1.7)*4:0), k=DPR*S2(); glow(s.x,g0-70,150,s.Z.glow,.42*s.a,130); glow(s.x,g0+4,90,s.Z.glow,.35*s.a,18); ctx.save(); ctx.globalAlpha=s.a*(s.Z.id==='dama'?.86:1); rimmed(s.x,y,110,190,90,30,`rgba(${s.Z.glow},.9)`,k,()=>{ ctx.translate(s.x,y); ctx.scale(s.f*1.95,1.95); paintSpirit(s.Z,t); }); ctx.restore();
  for(let i=0;i<9;i++){ const q=(t*.22+i/9)%1; glow(s.x+Math.sin(i*2.3+t)*55,GY-10-q*190,4.5,s.Z.glow,.9*s.a*Math.sin(q*Math.PI)); } }


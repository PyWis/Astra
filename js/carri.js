/* =========================================================
   FASE 3, PRIMA PARTE — i tre carri speciali e Babieca
   Con i sei collari, l'ultima maga di livello 1 arrivata al castello propone un carro. Astra sceglie o la fa aspettare:
   la maga lo ripropone a ogni ritorno al castello. Dopo il primo carro, gli altri tornano in gioco a ogni luna piena.
   freya  · libera i 6 boschi: nell'ultimo le 6 signore dei boschi regalano Bygul e Trjegul
   apollo · con pugnale e arco nel villaggio meno ribelle, portato a 7000 punti: liberato, i due guerrieri rubano il carro
   dagda  · la maga segue Astra nei villaggi e incatena 6 mannari di livello 2; poi diventa la cocchiera
   babieca · dopo almeno un carro: Astra libera da sola, sul cavallo da guerra, un villaggio con almeno 5000 punti scelto dalla maga;
             il capovillaggio scambia i cavalli. Babieca prende il posto del cavallo da guerra
   R.carri = {avuti:[], attiva:{k, maga, boschi | loc | presi}, attende, chiedi, luna, cocchiera, galoppo: notte del primo viaggio veloce}
   ========================================================= */
Object.assign(REGOLE,{carri:{
  freya:{boschi:6}, apollo:{ribelliMax:25,punti:7000,karma:-1000}, dagda:{lupi:6,karma:-5000}, babieca:{punti:5000}}});
Object.assign(REGOLE.cavalcature,{   // nessun costo al giorno: non si noleggiano
  freya:{n:'Freya',v:20,vCarico:10,c:0,d:'carro di Freya',kg:1000,speciale:true},
  apollo:{n:'Apollo',v:15,c:0,d:'carro di Apollo',kg:1000,speciale:true},
  dagda:{n:'Dagda',v:25,c:0,d:'carro del Dagda',kg:500,speciale:true},
  babieca:{n:'Babieca',v:45,vPoi:15,c:0,d:'Babieca',speciale:true}});   // 45 km/h al primo viaggio di ogni notte, poi 15
const MISSIONI_SPECIALI=4;
const nuoviCarri=()=>({avuti:[],attiva:null,attende:false,chiedi:true,luna:-99,cocchiera:null,galoppo:-1});
const portaKg=k=>REGOLE.cavalcature[k]?.kg||0, haCavalcatura=k=>k==='guerra'?!R.carri.avuti.includes('babieca'):!REGOLE.cavalcature[k].speciale||R.carri.avuti.includes(k);
// il carro di Freya è più lento se porta qualcuno
const carico=()=>R.loc===HOME?R.team.some(m=>m.prep&&ready(m))||materiale(R.pick)>0||kgOpere(R.pick)>0:aboard().length>0||materiale(R.mount)>0||kgOpere(R.mount)>0;
const velocita=k=>{ const m=REGOLE.cavalcature[k]; return m.vCarico&&carico()?m.vCarico:m.vPoi&&R.carri.galoppo===R.day?m.vPoi:m.v; };
// chi non ci sta più, cambiando cavalcatura, resta al castello
function alleggerisci(){ limitaOpere(R.pick); const L=R.team.filter(m=>m.prep&&ready(m)); while(L.length&&L.reduce((s,m)=>s+kgPair(m),0)>stiva(R.pick)) L.pop().prep=false; }

/* ---------- quando si propone, quando è compiuta ---------- */
const missioneDi=k=>R.carri.attiva?.k===k?R.carri.attiva:null, lunaPiena=()=>moonName()==='luna piena';
const proponente=()=>R.team.filter(m=>isMaga(m)&&m.liv<2&&m.stato==='castello').sort((a,b)=>(b.arrivo??-1)-(a.arrivo??-1)||b.id-a.id)[0];
const compiuta=()=>{ const a=R.carri.attiva; return !!a&&(a.k==='freya'?a.boschi.length>=REGOLE.carri.freya.boschi:a.k==='dagda'&&a.presi>=REGOLE.carri.dagda.lupi); };
function notteCarri(){ const C=R.carri; cambiaVillaggio(); if(C.avuti.length&&C.avuti.length<MISSIONI_SPECIALI&&!C.attiva&&lunaPiena()&&R.day-C.luna>5){ C.luna=R.day; C.attende=C.chiedi=true; } }
function controllaCarri(){
  const C=R.carri;
  if(LOC!==HALL){ const F=FIELD; if(!compiuta()||!F||R.trip||scene||talk||choosing||mapOpen||F.meet||F.after>0||R.due||P.down||leftCount()||G.mode!=='play'||(C.attiva.k==='freya'&&!PLACES[R.loc].forest)) return false; }
  else if(!sulTrono()||G.dawn>0) return false;
  if(compiuta()){ runScene(C.attiva.k==='freya'?donoDelleSignore():nuovaCocchiera()); return true; }
  if(LOC!==HALL||C.attiva||inMissioneFenrir()||C.avuti.length>=MISSIONI_SPECIALI||!C.chiedi||(C.avuti.length&&!C.attende)||collariMancanti().length) return false;
  const m=proponente(); if(!m) return false; runScene(proposta(m)); return true;
}
// il villaggio con meno ribelli; il regno della Luna non conta, perché lì sono sempre a zero
const villaggioDelSole=()=>VILLAGES.filter(v=>!inLuna(v.i)&&R.v[v.i].reb<=REGOLE.carri.apollo.ribelliMax).sort((a,b)=>R.v[a.i].reb-R.v[b.i].reb||dKm(a,CASTLE)-dKm(b,CASTLE))[0];
const conArma=a=>R.team.find(m=>m.arma===a&&ready(m));
function opzioniCarri(){
  const C=REGOLE.carri, v=villaggioDelSole(), b=villaggioBabieca(), B=C.babieca.punti.toLocaleString('it-IT'), nb=b?'':`Nessun villaggio ha almeno ${B} punti mannari.`, p=conArma('pugnale'), a=conArma('arco'), no=!v?`Nessun villaggio ha al massimo il ${C.apollo.ribelliMax}% di ribelli.`:!p||!a?`Al castello serve pronto un guerriero con ${!p&&!a?'il pugnale e uno con l\'arco':!p?'il pugnale':'l\'arco'}.`:'';
  return [{k:'freya',t:'Il carro di Freya',d:'Libera i 6 boschi della valle. 20 km/h da sola, 10 km/h con qualcuno a bordo, fino a 1000 kg.'},
    {k:'apollo',t:'Il carro di Apollo',d:no||`Subito a ${v.n}, con ${p.nome} e ${a.nome}: ${C.apollo.punti} punti mannari, e non si riparte finché non è libero. 15 km/h, 1000 kg. Karma −${-C.apollo.karma}.`,no},
    {k:'dagda',t:'Il carro del Dagda',d:`La maga ti segue nei villaggi e incatena ${C.dagda.lupi} mannari di livello 2, poi lascia le maghe e ti fa da cocchiera. 25 km/h, 500 kg. Karma −${-C.dagda.karma}.`},
    ...(R.carri.avuti.length?[{k:'babieca',t:'Babieca',d:nb||`Libera ${b.n} da sola, sul cavallo da guerra, con almeno ${B} punti mannari. Lo sostituisce: 45 km/h al primo viaggio di ogni notte, poi 15.`,no:nb}]:[])].filter(o=>!R.carri.avuti.includes(o.k));
}
const NUMERI=['','una','due','tre'];
function* proposta(m){
  const C=R.carri, primo=!C.avuti.length, ancora=C.attende&&C.proposto===m.id, o=opzioniCarri(), n=o.length; C.chiedi=false; C.attende=true; C.proposto=m.id;
  G.free=false; keys={}; G.wed=[{m,x:2468}]; NAMES.maga=`${m.nome}, maga`; seatUI(); yield wait(.6);
  if(ancora) yield say('maga','Sono ancora qui, Astra. E la carrozza è ancora lenta.');
  else if(primo) yield say('maga','La carrozza è troppo lenta, Astra. Quando arrivate, i mannari hanno già cenato.');
  else yield say('maga','La luna è piena, e nelle storie c\'è ancora qualcosa che corre più di voi.');
  yield say('astra',ancora?'Ripetimi che cosa proponi.':'Hai un\'alternativa?');
  yield say('maga',n===1?'Me ne resta una. Non è gratis.':`Ne ho ${NUMERI[n]}. Nessuna è gratis.`);
  const q=askOpts(primo?'Quale carro vuoi?':'Quale missione speciale scegli?',[...o,{t:'Aspetta, non ora',d:'La maga te lo chiederà di nuovo quando torni al castello.'}]); yield q.done; const k=o[q.get()]?.k;
  if(!k) yield say('maga','Allora aspetto. Le ruote non scappano.');
  if(k==='freya') yield say('maga','Cominciate dai boschi. Chi ci vive ha una memoria lunga, e buona.');
  if(k==='dagda') yield say('maga','Prendo il mio cavallo e sei catene. Voi non liberateli: a quelli penso io.');
  if(k==='babieca'){ yield say('maga',`A ${villaggioBabieca().n} c'è Babieca. Andateci da sola, sul cavallo da guerra.`); yield say('maga','Al capovillaggio piacciono gli scambi.'); }
  if(k==='apollo'){ yield say('maga','Tenetevi per mano, voi tre. E non guardate giù.'); suono('luce'); yield tween(.9,t=>{ G.flash=t; G.blue=t; }); }
  G.wed=null; G.free=true; if(k) accetta(k,m); save(); seatUI();
}
function accetta(k,m){
  const C=R.carri; C.attende=false; C.attiva={k,maga:m.id}; if(k==='freya') C.attiva.boschi=[]; if(k==='dagda') C.attiva.presi=0; if(k==='babieca') C.attiva.loc=sel=villaggioBabieca().i;
  if(k!=='apollo'){ news(k==='freya'?'Missione: libera i sei boschi':k==='babieca'?`Missione: libera ${PLACES[C.attiva.loc].n} da sola, sul cavallo da guerra`:'Missione: nei villaggi la maga incatena sei mannari di livello 2'); return; }
  const v=villaggioDelSole(), g=[conArma('pugnale'),conArma('arco')]; for(const q of g){ q.stato='carrozza'; q.prep=false; const s=q.sposo&&byId(q.sposo); if(s) s.stato='carrozza'; }
  C.attiva.loc=v.i; C.attiva.g=g.map(q=>q.id); R.inf[v.i]=Math.max(R.inf[v.i],REGOLE.carri.apollo.punti); R.due=null; R.battaglia=null; R.mount=null; R.loc=v.i; G.dawn=0; enterPlace(); G.flash=1; updateHUD(); news(`${v.n}: libera il villaggio, e il carro di Apollo sarà vostro`);
}
// il carro è di Astra: premio alla maga, karma, e nuova cavalcatura scelta
function ottieni(k){
  const C=R.carri, m=byId(C.attiva.maga), X=REGOLE.carri[k]; C.avuti.push(k); C.attiva=null; C.attende=C.chiedi=false; if(lunaPiena()) C.luna=R.day; R.pick=k; suono('vittoria'); let s=k==='babieca'?'Babieca è tua':`Il ${REGOLE.cavalcature[k].d} è tuo`;
  if(m&&k==='dagda'){ C.cocchiera={nome:m.nome,f:m.f,r:m.r,v:m.v,st:m.st}; R.team=R.team.filter(q=>q!==m); if(FIELD?.mates) FIELD.mates=FIELD.mates.filter(q=>q.m!==m); s+=`, e ${m.nome} lo guida`; }
  else if(m&&k!=='babieca'){ if(m.liv<2){ m.raggi=REGOLE.raggi.maga; levelUp(m); } s+=`. ${m.nome} è una maga di livello 2, segno: ${SEGNI[m.segno]}`; }
  R.log.unshift({d:R.day,n:'Castello',msg:s,bad:false}); R.log.length=Math.min(R.log.length,40); if(X.karma) addKarma(X.karma,s); news(s); updateHUD(); save();
}
// fuori dal castello il carro prende subito il posto della vecchia cavalcatura, se porta chi è a bordo
function arrivaCarro(k,dir){ const F=FIELD; if(LOC===HALL||!F) return; if(sumKg(aboard())+pesoDi(OP().carico)>portaKg(k)){ news(`Il ${REGOLE.cavalcature[k].d} ti aspetta al castello: qui siete troppi`); return; } R.mount=k; F.mf=dir; F.mx=P.x-dir*(halfW()+300); F.call=F.mgo=true; save(); }

/* ---------- Freya ---------- */
function boscoLiberato(){ const a=missioneDi('freya'); if(!a||!PLACES[R.loc].forest) return ''; if(!a.boschi.includes(R.loc)) a.boschi.push(R.loc); return ` · Carro di Freya: ${a.boschi.length} boschi su ${REGOLE.carri.freya.boschi}`.replace('1 boschi','1 bosco'); }
function* donoDelleSignore(){
  const sala=LOC===HALL, F=FIELD; G.free=false; G.talked=true; keys={}; mouse.down=false; if(sala) G.fata=true; else { F.meet=true; P.inv=99; $('skills').classList.add('hidden'); } seatUI(); yield ()=>P.ground; if(!sala) P.vx=0;
  const dir=sala||P.x>LOC.w-900?-1:1; P.f=dir; G.view={x:P.x+dir*250,z:1,g:.8}; yield wait(.5);
  const L=G.streghe=SIGNORE.map((Z,i)=>({Z,x:P.x+dir*(125+i*68),f:-dir,a:0,t:0})); suono('fata'); for(const s of L){ scintille(s); yield tween(.3,k=>{ s.a=k; }); }
  const dice=(i,t)=>{ G.strega=L[i]; NAMES.spirito=`${L[i].Z.n}, dalle ${L[i].Z.da}`; return say('spirito',t); };
  yield dice(0,'Sei boschi, Astra, e in tutti e sei si dorme di nuovo.');
  yield dice(5,'Ci siamo messe d\'accordo su un regalo. Capita ogni trecento anni.');
  yield dice(3,'Bygul e Trjegul tiravano il carro di Freya. Da stanotte tirano il tuo.');
  yield dice(2,'Non chiamarli micio. L\'ultimo che l\'ha fatto cerca ancora il cappello. E la testa.');
  yield say('astra','Darò loro del voi.');
  ottieni('freya'); arrivaCarro('freya',dir); yield wait(.8); yield tween(1.1,k=>{ for(const s of L) s.a=1-k; });
  G.streghe=G.strega=null; if(sala){ G.fata=false; G.view={x:THRONE_X,z:1,g:.8}; } else { F.meet=false; P.inv=1; G.view=null; $('skills').classList.remove('hidden'); } G.free=true; seatUI(); save();
}

/* ---------- Dagda ---------- */
const magaInCampo=()=>FIELD?.mates?.find(q=>q.st==='maga');
function compagnaDagda(){ const a=missioneDi('dagda'), m=a&&byId(a.maga); return m&&m.stato==='seguito'&&!PLACES[R.loc].forest?[{m,x:MOUNT_X+30,y:GY,f:1,ph:0,go:false,cd:1,t:0,st:'maga'}]:[]; }
const catturabile=f=>{ const a=missioneDi('dagda'); return !!a&&a.presi<REGOLE.carri.dagda.lupi&&f.l===2&&f.tipo!=='capo'&&!!magaInCampo(); };
function cattura(f){ // il mannaro non torna umano: finisce in catene
  const a=missioneDi('dagda'), q=magaInCampo(), c=chest(f); a.presi++; q.swing=.4; q.f=Math.sign(f.x-q.x)||1; float(f.x,GY-170,`In catene: ${a.presi} su ${REGOLE.carri.dagda.lupi}`,'#d0a8ff'); suono('parata',f.x);
  for(let i=0;i<26;i++) G.parts.push({x:lerp(q.x,c.x,i/25),y:lerp(GY-85,c.y,i/25)-Math.sin(i/25*Math.PI)*40,vx:0,vy:rnd(-20,20),g:0,t:0,d:rnd(.5,1),r:rnd(4,7),c:'185,120,255',a:.95}); save();
}
function* nuovaCocchiera(){
  const sala=LOC===HALL, F=FIELD, m=byId(R.carri.attiva.maga); G.free=false; keys={}; mouse.down=false; NAMES.maga=m?`${m.nome}, maga`:''; if(sala) G.wed=m?[{m,x:2468}]:[]; else { F.meet=true; P.inv=99; $('skills').classList.add('hidden'); } seatUI(); yield ()=>P.ground; if(!sala) P.vx=0; yield wait(.8);
  yield say('maga','Sei catene, sei mannari. Li ho già messi al carro.');
  yield say('astra','Ieri erano uomini.');
  yield say('maga','E oggi corrono per voi. Salite: le redini le tengo io.');
  const dir=P.x<LOC.w/2?1:-1; ottieni('dagda'); arrivaCarro('dagda',dir); yield wait(1);
  if(sala) G.wed=null; else { F.meet=false; P.inv=1; $('skills').classList.remove('hidden'); } G.free=true; seatUI(); save();
}

/* ---------- Apollo ---------- */
const furtoQui=()=>missioneDi('apollo')?.loc===R.loc;
function* furto(){ // al posto dell'incontro e del compenso
  const F=FIELD, a=R.carri.attiva; F.meet=true; for(const b of F.beasts) if(b.k==='man'||b.k==='woman') b.gone=b.gone||.01; G.free=false; G.talked=true; keys={}; mouse.down=false; P.inv=99; $('skills').classList.add('hidden'); seatUI(); yield ()=>P.ground; P.vx=0;
  const dir=P.x<LOC.w-900?1:-1; P.f=dir; NAMES.capo=`${CAPI[R.loc][0]}, capovillaggio`; F.party=[{kind:'capo',st:{f:!!CAPI[R.loc][1],c:R.loc},x:P.x+dir*(halfW()+90),tx:P.x+dir*150,f:-dir,ph:0,go:true,umore:'',seed:hash(0,R.loc)}]; G.view={x:P.x+dir*20,z:1,g:.8}; yield ()=>!F.party[0].go; yield wait(.3);
  yield say('capo','Siamo salvi. Ed è salvo il carro del Sole: lo nascondiamo nel granaio da prima dei re.');
  yield say('astra','Nel granaio. Dovevate scegliere un posto migliore.');
  F.ladri=a.g.map(byId).filter(Boolean); F.mates=[]; arrivaCarro('apollo',dir); G.view.x=P.x-dir*150; suono('schianto'); shake(9); let s=6; yield dt=>!F.mgo||(s-=dt)<=0;
  F.party[0].umore='odia'; yield say('capo','Il carro! Al ladro! Astra, quelli sono i vostri!'); yield say('astra','Sì. Correte pure, intanto.');
  F.mf=-dir; yield tween(.7,k=>{ G.flash=k; }); fuga();
}
function fuga(){
  const h0=R.h; R.h=Math.min(REGOLE.alba-.05,R.h+dKm(PLACES[R.loc],CASTLE)/REGOLE.cavalcature.apollo.v); if(h0<REGOLE.arrivoEsattore&&R.h>=REGOLE.arrivoEsattore) collect();
  R.due=null; R.saved=[]; FIELD=null; R.loc=HOME; R.mount=null; teamHome(); onThrone(); G.free=true; ottieni('apollo'); seatUI(); save();
}

/* ---------- Babieca ---------- */
// la maga sceglie, fra i villaggi con abbastanza mannari, quello che ne ha meno
const villaggioBabieca=()=>VILLAGES.filter(v=>!inLuna(v.i)&&v.i!==R.loc&&R.inf[v.i]>=REGOLE.carri.babieca.punti).sort((a,b)=>R.inf[a.i]-R.inf[b.i]||a.i-b.i)[0];
// all'alba, se il villaggio scelto non ha più abbastanza mannari, la maga ne indica un altro appena c'è
function cambiaVillaggio(){ const a=missioneDi('babieca'); if(!a||R.battaglia?.loc===a.loc||(R.inf[a.loc]>=REGOLE.carri.babieca.punti&&!inLuna(a.loc))) return; const v=villaggioBabieca(); if(v) a.loc=v.i; }
const daSola=()=>R.mount==='guerra'&&!aboard().length;
const babiecaQui=()=>{ const a=missioneDi('babieca'); return !!a&&a.loc===R.loc&&daSola()&&R.due>=REGOLE.carri.babieca.punti; };
function avvisoBabieca(){ if(missioneDi('babieca')?.loc!==R.loc||!leftCount()) return; const ok=daSola()&&FIELD.start>=REGOLE.carri.babieca.punti; news(ok?`Babieca è a ${PLACES[R.loc].n}: libera il villaggio da sola`:!daSola()?'Così la missione di Babieca non vale: serve Astra da sola, sul cavallo da guerra':'Qui non ci sono più abbastanza mannari per la missione di Babieca',!ok); }
function* scambio(){ // dentro l'incontro con il capovillaggio, prima del compenso
  const q=FIELD.party[0], dir=P.f; q.umore=''; yield say('capo','Il vostro cavallo da guerra zoppica, Astra. Facciamo uno scambio.');
  yield say('capo','Dicono che Babieca portasse il Cid. Avrebbe due secoli e mezzo: non fatele domande sull\'età.');
  ottieni('babieca'); arrivaCarro('babieca',dir); let s=5; yield dt=>!FIELD.mgo||(s-=dt)<=0;
  yield say('astra','Nemmeno lei ne ha fatte a me. Andremo d\'accordo.');
}

function statoCarri(){
  const C=R.carri, a=C.attiva; if(inMissioneFenrir()) return statoFenrir(); if(!a) return C.attende&&C.proposto?' Una maga aspetta al castello una risposta.':'';
  return a.k==='freya'?` Carro di Freya: boschi liberati ${a.boschi.length} su ${REGOLE.carri.freya.boschi}.`:a.k==='dagda'?` Carro del Dagda: mannari in catene ${a.presi} su ${REGOLE.carri.dagda.lupi}.`:a.k==='babieca'?` Babieca: libera ${PLACES[a.loc].n} da sola, sul cavallo da guerra, con almeno ${REGOLE.carri.babieca.punti.toLocaleString('it-IT')} punti mannari.`:` Carro di Apollo: libera ${PLACES[a.loc].n}.`;
}

/* ---------- disegno: il carro (come la carrozza) e chi lo tira ---------- */
function ruota(x,r,rot,c,raggi=8){ ctx.strokeStyle=c; ctx.lineWidth=5; ctx.beginPath(); ctx.arc(x,-r,r-2,0,7); ctx.stroke(); ctx.lineWidth=2.2; for(let i=0;i<raggi/2;i++){ const a=i*TAU/raggi+rot; line(x-Math.cos(a)*r*.9,-r-Math.sin(a)*r*.9,x+Math.cos(a)*r*.9,-r+Math.sin(a)*r*.9); } ctx.fillStyle=c; ell(x,-r,5,5); }
function paintCarro(k,rot=0){
  const C={freya:['#8fb7a5','#3c6a62','#e6eef2'],apollo:['#ffe08a','#b57a1e','#fff3c8'],dagda:['#5c4430','#2a1c13','#8d97a8']}[k]; ctx.lineCap=ctx.lineJoin='round'; ctx.fillStyle='rgba(0,0,0,.4)'; ell(0,1,84,8); ctx.strokeStyle=C[1]; ctx.lineWidth=7; line(-40,-32,104,-42);
  ctx.fillStyle=lin(0,-104,0,-30,C[0],C[1]); ctx.beginPath(); ctx.moveTo(-62,-34); ctx.lineTo(-58,-62); ctx.quadraticCurveTo(-10,-58,18,-76); ctx.quadraticCurveTo(44,-100,62,-104); ctx.quadraticCurveTo(70,-64,48,-34); ctx.closePath(); ctx.fill(); ctx.strokeStyle=C[2]; ctx.lineWidth=2.6; ctx.stroke();
  if(k==='freya'){ for(const [x,y] of [[-38,-48],[-14,-47],[10,-52],[34,-66]]){ for(let i=0;i<5;i++){ const a=i*TAU/5; ctx.fillStyle='#f4d6e2'; ell(x+Math.cos(a)*4.2,y+Math.sin(a)*4.2,2.7,2.7); } ctx.fillStyle='#ffd98a'; ell(x,y,2.3,2.3); } for(let i=0;i<5;i++) blob([[56-i*5,-98+i*3],[62-i*8,-124+i*6],[50-i*7,-104+i*4]],i%2?'#e6eef2':'#b9cdd6'); }
  if(k==='apollo'){ glow(26,-62,60,'255,210,110',.7); ctx.strokeStyle='#fff3c8'; ctx.lineWidth=2.4; for(let i=0;i<12;i++){ const a=i*TAU/12; line(22+Math.cos(a)*14,-60+Math.sin(a)*14,22+Math.cos(a)*22,-60+Math.sin(a)*22); } ctx.fillStyle='#ffb93e'; ell(22,-60,12,12); ctx.fillStyle='#fff3c8'; ell(22,-60,7,7); }
  if(k==='dagda'){ ctx.strokeStyle='rgba(0,0,0,.45)'; ctx.lineWidth=2; for(const x of [-40,-18,4,26,46]) line(x,-34,x+3,-60-Math.max(0,x)*.7); ctx.fillStyle='#8d97a8'; for(const x of [-50,-28,-6,16,38]) ell(x,-38,2.4,2.4); ctx.fillStyle=lin(0,-92,0,-56,'#4b5364','#171b24'); ctx.beginPath(); ctx.moveTo(-54,-84); ctx.quadraticCurveTo(-56,-52,-34,-52); ctx.quadraticCurveTo(-12,-52,-14,-84); ctx.fill(); ctx.fillStyle='#8d97a8'; ell(-34,-84,21,4); glow(-34,-88,26,'150,255,170',.5); }
  ruota(-22,30,rot,C[2],k==='dagda'?6:10);
}
function paintGatto(q,c){ // gatto delle foreste, grande come un cavallo piccolo
  const s=q===undefined?0:Math.sin(q), b=q===undefined?0:Math.sin(q*2)*1.6; ctx.lineCap='round'; ctx.fillStyle='rgba(0,0,0,.4)'; ell(0,1,34,5);
  for(const [x,o,k] of [[-17,0,1],[15,2,1],[-13,3,0],[19,5,0]]){ const a=q===undefined?.05:Math.sin(q+o)*.75, kx=x+Math.sin(a)*12, fx=kx+Math.sin(a-.35)*9+(q===undefined?3:0); limb({x,y:-25+b},{x:kx,y:-13+b*.5},6.4,4,k?c[1]:c[0]); limb({x:kx,y:-13+b*.5},{x:fx,y:-2.4-(q===undefined?0:Math.max(0,Math.cos(q+o))*5)},3.8,3.4,k?c[1]:c[0]); }
  blob([[-20,-30+b],[-34,-34],[-45,-48+s*3],[-43,-64+s*4],[-34,-66+s*4],[-34,-52+s*3],[-27,-42],[-16,-36+b]],c[0]); fur({x:-38,y:-62+s*4},{x:-30,y:-40},5,5,6,c[1],9,9);
  blob([[-24,-25+b],[-20,-37+b],[2,-37+b],[20,-40+b],[26,-28+b],[13,-17+b],[-12,-18+b]],lin(0,-40,0,-16,c[0],c[1])); ctx.strokeStyle=c[1]; ctx.lineWidth=2; for(const x of [-14,-6,2,10]) line(x,-37+b,x-3,-27+b); fur({x:20,y:-40+b},{x:17,y:-22+b},8,7,7,c[2],12,12);
  const x=29,y=-46+b; blob([[x-10,y-4],[x-4,y-10],[x+5,y-10],[x+11,y-3],[x+11,y+4],[x+3,y+9],[x-8,y+7]],c[0]); for(const o of [-7,3]){ fillPoly([[x+o-3,y-7],[x+o-1,y-20],[x+o+5,y-8]],c[1]); fillPoly([[x+o-1,y-8],[x+o,y-15],[x+o+3,y-8]],'#d9a7a0'); } ctx.fillStyle=c[2]; ell(x+8,y+3,5,3.8); ctx.fillStyle='#bff06a'; ell(x+4,y-2,2.5,2.1); ctx.fillStyle='#10140c'; ell(x+4.6,y-2,.8,2); ctx.fillStyle='#c9727a'; ell(x+12,y+1,1.6,1.2); ctx.strokeStyle='rgba(245,248,255,.8)'; ctx.lineWidth=.7; for(const o of [-2,1,4]) line(x+9,y+3,x+20,y+o+2);
  ctx.strokeStyle='#d9b469'; ctx.lineWidth=2.6; line(14,-41+b,21,-20+b); line(-26,-30+b,16,-31+b);
}
const GATTI=[['#8d97a8','#4f596c','#e8edf5'],['#c08a52','#74492a','#f3dfc2']], BIANCO=['#efe6d2','#b7a684','#fffaf0','#f0c25e'], BABIECA=['#dfe4ee','#8f9ab0','#ffffff','#f4f6fb'];
function paintTraino(k,q){ // origine come il cavallo della carrozza
  const p=n=>q===undefined?undefined:q+n, con=(x,y,s,fn)=>{ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); fn(); ctx.restore(); };
  if(k==='freya'){ con(26,-5,1.72,()=>paintGatto(p(1.4),GATTI[1])); con(-4,0,1.8,()=>paintGatto(p(0),GATTI[0])); }
  if(k==='apollo'){ glow(10,-70,120,'255,205,110',.35); con(30,-5,.96,()=>paintHorse(false,p(1.4),BIANCO)); con(0,0,1,()=>paintHorse(false,p(0),BIANCO)); }
  if(k==='dagda') for(const [x,y,o] of [[16,-7,1],[106,-7,2.4],[196,-7,3.6],[-10,0,0],[80,0,1.8],[170,0,3]]) con(x,y,CS*.84,()=>{ paintWolf({pose:q===undefined?clone(WOLF.land):runWolf(q+o)},0); ctx.strokeStyle='#9aa4b6'; ctx.lineWidth=2.4; ctx.setLineDash([3,2.4]); line(-30,-28,12,-36); ctx.setLineDash([]); });
}
function drawCarro(k,i,q,rot,bob){ // dentro drawMount, già spostato e girato
  const passeggero=(m,x)=>{ ctx.save(); drawMember(m,x,-34,1,-1,false); ctx.restore(); };
  ctx.save(); ctx.translate(-62,0); if(k==='dagda'&&R.carri.cocchiera) passeggero(comeMaga(R.carri.cocchiera.st),22); if(k==='apollo') (FIELD?.ladri||[]).forEach((m,j)=>passeggero(m,-24+j*44)); sprite('carro'+k+i,0,0,220,180,100,164,()=>paintCarro(k,rot)); ctx.restore();
  ctx.translate(k==='freya'?92:98,bob); ctx.scale(.95,.95); sprite('traino'+k+i,0,0,k==='dagda'?380:240,170,100,154,()=>paintTraino(k,q)); if(k==='apollo') glow(-120,-60,120,'255,205,110',.35);
}
function drawCavalloMaga(t){ const q=magaInCampo(); if(!q||!R.mount) return; const F=FIELD; ctx.save(); ctx.translate(F.mx-F.mf*(mountGap()+70),GY+2); ctx.scale(F.mf*1.08,1.08); const i=F.mgo?Math.floor(((F.mph/TAU)%1)*8):-1; sprite('horseguerra'+i,0,0,190,160,80,146,()=>paintHorse(true,i<0?undefined:i/8*TAU)); ctx.restore(); }

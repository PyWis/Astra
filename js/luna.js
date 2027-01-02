/* =========================================================
   IL DESTINO DEL CAPOBRANCO E IL REGNO DELLA LUNA
   Il capobranco sconfitto non muore subito: Astra sceglie fra tre destini.
   uccidi  · muore il corpo, non l'anima: la prossima luna piena la fa crescere e il capobranco torna.
             Fino ad allora la sua regione è senza capobranco e con i mannari deboli
   collare · una volta sola per cultura; da allora il capobranco torna con vita e morso normali
   spirito · passa in un guerriero del villaggio; la prossima maga reclutata ne diventa la viceregina.
             Anche qui il capobranco torna dopo la luna piena, ma i mannari non si indeboliscono
   R.capi[regione] = giorno in cui può tornare · R.deboli[regione] = fino a quando i mannari sono deboli
   R.collari[regione] = collare già tolto · R.lune[villaggio] = {g: guerriero lupo, m: viceregina o null}
   Anche una coppia sposata può governare un villaggio (js/famiglie.js): R.lune[villaggio].coppia = id della maga
   ========================================================= */
Object.assign(REGOLE,{
  destino:{luna:28,debole:.5,collare:1000,spirito:-2500},
  viceregno:{tributo:25,calo:-2}});   // calo: ribelli ogni notte dove governa una coppia sposata
const inLuna=i=>!!(R.lune&&R.lune[i]&&R.lune[i].m), inAttesa=()=>Object.keys(R.lune||{}).filter(i=>!R.lune[i].m).sort((a,b)=>R.lune[a].dal-R.lune[b].dal).map(Number)[0]??-1;
// con il guerriero lupo i ribelli sono fissi a zero; con una coppia sposata salgono e scendono come altrove
const lunaFissa=i=>inLuna(i)&&!R.lune[i].coppia;
const debole=r=>!!r&&R.day<((R.deboli||{})[r]||0);
// la prima notte dopo la prossima luna piena; se la luna è piena adesso, conta quella seguente
function dopoLunaPiena(g){ const piena=d=>moonName(d)==='luna piena'; while(piena(g)) g++; while(!piena(g)) g++; while(piena(g)) g++; return g; }
// tutti i cambiamenti dei ribelli passano da qui: con il guerriero lupo restano a zero
function addReb(i,n){ const v=R.v[i]; v.reb=lunaFissa(i)?0:clamp(v.reb+n,0,100); }

/* ---------- metà vita: si nasconde e torna per ultimo ---------- */
function ritirata(f){ setSt(f,'ritirata',4); f.rifugio=true; f.y=GY; f.vy=0; f.f=Math.sign(f.x-P.x)||1; shake(6); news(`${f.nome} si nasconde: tornerà quando sarà rimasto solo`,true); }
function mossaCapo(f,dt){ // true se il capobranco sta fuggendo, è nascosto o è già vinto
  if(f.st==='ritirata'){ f.x+=f.f*640*dt; f.ph+=dt*20; if(Math.abs(f.x-P.x)>halfW()+120||f.x<30||f.x>LOC.w-30||f.t<=0){ f.hide=true; f.st='nascosto'; dust(f.x,GY,10); } return true; }
  if(f.st==='nascosto'){ if(FIELD.foes.length===1&&!P.down){ const s=P.x<LOC.w/2?1:-1; f.x=clamp(P.x+s*Math.min(470,halfW()*.8),40,LOC.w-40); f.hide=f.rifugio=false; f.ulu=4; setSt(f,'crouch',.7); shake(10); dust(f.x,GY,18); news(`${f.nome} è rimasto solo e attacca!`,true); } return true; }
  if(f.st==='vinto'){ f.vy=(f.vy||0)+1750*dt; f.y=Math.min(GY,f.y+f.vy*dt); return true; }
  return false;
}
function vinto(f){ f.hp=1; if(P.down) return; f.st='vinto'; f.vx=0; f.furia=0; G.stop=.12; G.flash=.4; shake(12); FIELD.sassi=[]; FIELD.onde=[]; FIELD.meet=true; runScene(sceltaCapo(f)); }

/* ---------- la scelta ---------- */
function opzioniCapo(f){
  const D=REGOLE.destino, n=PLACES[R.loc].n, preso=!!R.collari[f.reg];
  return [{id:'uccidi',t:'Uccidilo',d:`Torna il ${fmtDate(dopoLunaPiena(R.day),false)}, dopo la luna piena. Intanto i mannari delle ${REGIONS[f.reg].n} hanno vita e morso dimezzati.${preso?'':' Non ottieni il collare.'}`},
    {id:'collare',t:'Togli il collare',d:R.collari[f.reg]?'Il suo collare è già tuo.':`Karma +${D.collare}. Torna fra ${D.luna} giorni, con vita e morso normali.`,no:!!R.collari[f.reg]},
    {id:'spirito',t:'Sposta il suo spirito',d:R.lune[R.loc]?`${n} ha già ${R.lune[R.loc].coppia?'una viceregina':'un guerriero lupo'}.`:`Karma −${-D.spirito}. Va in un guerriero di ${n}: con la prossima maga il villaggio entra nel regno della Luna. Il capobranco torna il ${fmtDate(dopoLunaPiena(R.day),false)}, dopo la luna piena.${preso?'':' Non ottieni il collare.'}`,no:!!R.lune[R.loc]}];
}
function* sceltaCapo(f){
  const F=FIELD; F.meet=true; G.free=false; G.talked=true; keys={}; mouse.down=false; P.inv=99; $('skills').classList.add('hidden'); seatUI();
  yield ()=>P.ground&&f.y>=GY; P.vx=0; P.f=Math.sign(f.x-P.x)||1; f.f=-P.f; G.view={x:(P.x+f.x)/2,z:1,g:.62};
  yield wait(.6); yield say('astra',R.collari[f.reg]?`Ancora tu, ${f.nome}.`:`È finita, ${f.nome}.`);
  const o=opzioniCapo(f), q=askOpts(`${f.nome} è a terra. Che cosa ne fai?`,o); yield q.done; const id=o[q.get()].id; $('skills').classList.remove('hidden');
  destinoCapo(f,id); F.meet=false; P.inv=1.2; G.free=true; G.view=null; freeFoe(f,id); seatUI();
}
function destinoCapo(f,id){
  const D=REGOLE.destino, r=f.reg, n=PLACES[R.loc].n, fra=R.day+D.luna;
  if(id==='uccidi'){ R.capi[r]=R.deboli[r]=dopoLunaPiena(R.day); FIELD.ucciso=r; R.noti=(R.noti||[]).filter(x=>x!==f.nome); addKarma(0,`${f.nome} è morto: fino alla luna piena i suoi mannari sono deboli`); }
  if(id==='collare'){ R.collari[r]=1; R.capi[r]=fra; addKarma(D.collare,`Il collare di ${f.nome} è tuo: ${6-collariMancanti().length} su 6${!collariMancanti().length?'. Torna sul trono':''}`); }
  if(id==='spirito'){ R.capi[r]=dopoLunaPiena(R.day); R.deboli[r]=R.day; R.noti=(R.noti||[]).filter(x=>x!==f.nome);   // deboli scaduto subito: serve solo ad annunciare il ritorno
    const g=(R.saved||[]).length?R.saved.shift():nameWarrior(newWarrior(Math.random()<.5?'woman':'man')); R.lune[R.loc]={g,m:null,dal:R.day}; addKarma(D.spirito,`Lo spirito di ${f.nome} ora vive in ${g.nome}, a ${n}`); }
}
// la prima maga reclutata dopo il rito non va al castello: diventa viceregina
function incorona(i,s){ R.lune[i].m=s; R.v[i].reb=0; }

/* ---------- l'anima del lupo: lo raccontano i capivillaggio ---------- */
// {b} = capobranco. Sempre nel villaggio in cui è stato ucciso, e a volte negli altri della regione finché non torna
const DIALOGHI_ANIMA=[
  ['Avete ucciso {b}, ma solo il corpo. {b} è l\'anima di un lupo, e la luna la fa crescere.','Alla prossima luna piena sarà di nuovo abbastanza grande per tornare.','Allora ho tempo fino alla luna piena.'],
  ['Mio nonno vide morire {b} tre volte. È l\'anima di un lupo, accresciuta dalla luna.','Quando la luna è piena, l\'anima ritrova le zanne.','Tuo nonno ha mai visto qualcuno fermarlo?'],
  ['Non festeggiate troppo presto. Un\'anima di lupo non si seppellisce.','La luna la nutre, notte dopo notte. Dopo la luna piena {b} camminerà ancora.','Mi troverà sveglia.']];
function* animaDelLupo(){ const r=PLACES[R.loc].r; if(!debole(r)||(FIELD.ucciso!==r&&Math.random()>.34)) return; const D=pick(DIALOGHI_ANIMA).map(s=>s.replaceAll('{b}',CAPIBRANCO[r])); yield say('capo',D[0]); yield say('capo',D[1]); yield say('astra',D[2]); }

/* ---------- viceregina e guerriero lupo ---------- */
const DIALOGHI_LUNA=[
  ['La Luna veglia su {v}, Astra. Nessuno alza più la voce.','Il lupo dorme davanti alla mia porta. Per ora.','Date loro un motivo per restare, non solo per tacere.'],
  ['I tributi sono contati, venticinque ori. Nessuno ha protestato.','Nessuno protesta mai, da quando lui cammina di notte.','Il silenzio non è pace. Ricordatevelo.'],
  ['A {v} chiudono le finestre quando passiamo.','Ma i bambini lasciano il pane al lupo. Loro non hanno paura.','Allora cominciate dai bambini.']];
const DIALOGHI_COPPIA=[
  ['Benvenuta a casa nostra, Astra. {v} impara in fretta.','Ogni sera qualcuno in più ci saluta. Ogni sera un ribelle in meno.','Anche quando sbaglio io?'],
  ['Il tributo è pronto, e nessuno ha dovuto gridare.','Governare in due è più facile: quando uno perde la pazienza, l\'altro la trova.','Tenetene un po\' anche per me.'],
  ['Ci avete sposati davanti alla Luna. Ora la Luna guarda anche {v}.','Noi li calmiamo un passo alla volta. Ma basta poco per agitarli di nuovo.','Camminerò piano.']];
const capoDi=i=>{ const L=R.lune&&R.lune[i]; return !L?`Capovillaggio: ${CAPI[i][0]}`:L.coppia?`Viceregina: ${L.m.nome} ${L.cognome}, con ${L.g.nome}`:L.m?`Viceregina: ${L.m.nome}, con ${L.g.nome}, ${L.g.f?'guerriera':'guerriero'} lupo`:`Capovillaggio: ${CAPI[i][0]}. ${L.g.nome} custodisce lo spirito del lupo e aspetta una maga.`; };
function testoBranco(v){ if(!v.r) return ''; const n=CAPIBRANCO[v.r], primo=REGOLE.capobranco.dalGiorno-1, g=Math.max(primo,(R.capi||{})[v.r]||0); if(debole(v.r)) return `Mannari deboli. ${n}, il capobranco, torna dopo la luna piena, il ${fmtDate(R.deboli[v.r],false)}.`; return R.day<g?`${n}, il capobranco, ${g===primo?'si mostrerà dal':'torna il'} ${fmtDate(g,false)}.`:`${n}, il capobranco, si mostra dove ci sono almeno ${REGOLE.capobranco.puntiMin.toLocaleString('it-IT')} punti mannari.`; }
const comeMaga=s=>({tipo:'maga',st:s,arma:null}), comeRegina=s=>({...comeMaga(s),regina:true}), comeLupo=s=>({tipo:'guerriero',st:s,arma:'spada'});
function drawLupo(s,x,f,n,u=''){ if(s.sposo){ drawMember({tipo:'guerriero',st:s,arma:s.arma},x,GY,f,n,false,u); return; } drawMember(comeLupo(s),x,GY,f,n,false,u); glow(x+f*9,GY-102,15,'255,70,40',.85); glow(x,GY-60,70,'150,100,255',.22); }
function drawViceregno(t){ // vivono nel villaggio, accanto alla locanda
  const L=R.lune&&R.lune[R.loc], F=FIELD; if(!L||F.party) return; const x=(LOC.inn?LOC.inn.x:900)+150; if(Math.abs(x-G.cam.x)>halfW()+200) return;
  drawLupo(L.g,x+62,-1,-1); if(L.m) drawMember(comeRegina(L.m),x,GY,-1,-1,false); ctx.textAlign='center'; ctx.font='700 15px "Cormorant Garamond",Georgia,serif'; ctx.lineWidth=3.4; ctx.strokeStyle='rgba(6,8,16,.85)'; ctx.fillStyle='#e6dcff';
  for(const [s,q,y] of [[L.g.nome,x+62,GY-140],...(L.m?[[`${L.m.nome}, viceregina`,x,GY-160]]:[])]){ ctx.strokeText(s,q,y); ctx.fillText(s,q,y); }
}

// la viceregina: le vesti di Astra, colorate, e una coroncina d'argento
const VESTI_REGINA=[[226,92,112],[86,176,140],[168,112,226],[74,148,226],[236,160,72],[222,104,178]], PELLE_OMBRA=['#b59680','#9c7658','#7f553a','#c4a996'], CAPELLI_REGINA=['neri','castani','rossi','biondi','grigi'];
function paintCoroncina(){ ctx.fillStyle=lin(-6,0,6,0,'#8793a8','#f4f8ff','#aab6ca','#dfe7f3'); fillPoly([[-6,1],[-6.2,-2.6],[-3.4,-1.2],[-2.4,-4.2],[0,-1.4],[0,-6.4],[1.2,-1.4],[3.2,-4.2],[3.8,-1.2],[6.2,-2.6],[6,1]]); ctx.fillStyle='#ffffff'; for(const [x,y] of [[-6.2,-2.9],[-2.4,-4.6],[0,-6.9],[3.2,-4.6],[6.2,-2.9]]) ell(x,y,.75,.75); ctx.fillStyle='#8fd0ff'; ell(.3,-.6,.95,.95); }
function paintViceregina(w,p){
  const s=skel(p), old=trial, da=(a,n,sx,sy)=>Array.from({length:n},(_,i)=>[a[0]-i*sx,a[1]+i*sy]); abito={veste:VESTI_REGINA[w.o%6],pelle:[SKIN[w.s],PELLE_OMBRA[w.s]]}; trial={stile:'sciolti',tinta:CAPELLI_REGINA[w.c]||'castani'};
  try{ paintAstra(p,{hair:da(hairAt(s.hd),8,1,4.2),cape:da(s.at(17,-3),6,2,7.4),skirt:da(s.at(1,-4.6),5,.8,5.9)},0,false); ctx.save(); ctx.translate(s.hd.x-.7,s.hd.y-5.9); ctx.rotate(-.14+p.lean*.35); ctx.scale(.82,.9); paintCoroncina(); ctx.restore(); } finally{ abito=null; trial=old; }
}
// sulla mappa, a sinistra del testo del villaggio
function ritrattoViceregina(i){
  const c=$('vRitratto'), L=i<28&&R.lune[i], m=L&&L.m; c.classList.toggle('hidden',!m); if(!m) return; const k=DPR*2, o=ctx; c.width=92*k; c.height=168*k; ctx=c.getContext('2d');
  try{ ctx.setTransform(k*.98,0,0,k*.98,c.width/2+9*k,c.height-9*k); glow(0,-70,80,'190,160,255',.45); ctx.fillStyle='rgba(0,0,0,.4)'; ell(0,1,24,4); rimmed(0,0,60,160,60,8,'rgba(225,210,255,.85)',k,()=>{ ctx.scale(2,2); paintViceregina(m,UMORE['']); }); } finally{ ctx=o; }
}

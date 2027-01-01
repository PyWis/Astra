/* =========================================================
   IL DESTINO DEL CAPOBRANCO E IL REGNO DELLA LUNA
   Il capobranco sconfitto non muore subito: Astra sceglie fra tre destini.
   uccidi  · la sua regione resta senza capobranco e con i mannari deboli per una luna
   collare · una volta sola per cultura; da allora il capobranco torna con vita e morso normali
   spirito · passa in un guerriero del villaggio; la prossima maga reclutata ne diventa la viceregina
   R.capi[regione] = giorno in cui può tornare · R.deboli[regione] = fino a quando i mannari sono deboli
   R.collari[regione] = collare già tolto · R.lune[villaggio] = {g: guerriero lupo, m: viceregina o null}
   ========================================================= */
Object.assign(REGOLE,{
  destino:{luna:28,debole:.5,collare:1000,spirito:-2500},
  viceregno:{tributo:25}});
const inLuna=i=>!!(R.lune&&R.lune[i]&&R.lune[i].m), inAttesa=()=>Object.keys(R.lune||{}).filter(i=>!R.lune[i].m).sort((a,b)=>R.lune[a].dal-R.lune[b].dal).map(Number)[0]??-1;
const debole=r=>!!r&&R.day<((R.deboli||{})[r]||0);
// tutti i cambiamenti dei ribelli passano da qui: nel regno della Luna restano a zero
function addReb(i,n){ const v=R.v[i]; v.reb=inLuna(i)?0:clamp(v.reb+n,0,100); }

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
  const D=REGOLE.destino, n=PLACES[R.loc].n;
  return [{id:'uccidi',t:'Uccidilo',d:`Non torna per ${D.luna} giorni. Intanto i mannari delle ${REGIONS[f.reg].n} hanno vita e morso dimezzati.`},
    {id:'collare',t:'Togli il collare',d:R.collari[f.reg]?'Il suo collare è già tuo.':`Karma +${D.collare}. Torna fra ${D.luna} giorni, con vita e morso normali.`,no:!!R.collari[f.reg]},
    {id:'spirito',t:'Sposta il suo spirito',d:R.lune[R.loc]?`${n} ha già un guerriero lupo.`:`Karma −${-D.spirito}. Va in un guerriero di ${n}: con la prossima maga il villaggio entra nel regno della Luna. Il capobranco può tornare subito.`,no:!!R.lune[R.loc]}];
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
  if(id==='uccidi'){ R.capi[r]=R.deboli[r]=fra; addKarma(0,`${f.nome} è morto: per una luna i suoi mannari sono deboli`); }
  if(id==='collare'){ R.collari[r]=1; R.capi[r]=fra; addKarma(D.collare,`Il collare di ${f.nome} è tuo: ${6-collariMancanti().length} su 6${!collariMancanti().length?'. Torna sul trono':''}`); }
  if(id==='spirito'){ R.capi[r]=0; const g=(R.saved||[]).length?R.saved.shift():nameWarrior(newWarrior(Math.random()<.5?'woman':'man')); R.lune[R.loc]={g,m:null,dal:R.day}; addKarma(D.spirito,`Lo spirito di ${f.nome} ora vive in ${g.nome}, a ${n}`); }
}
// la prima maga reclutata dopo il rito non va al castello: diventa viceregina
function incorona(i,s){ R.lune[i].m=s; R.v[i].reb=0; }

/* ---------- viceregina e guerriero lupo ---------- */
const DIALOGHI_LUNA=[
  ['La Luna veglia su {v}, Astra. Nessuno alza più la voce.','Il lupo dorme davanti alla mia porta. Per ora.','Date loro un motivo per restare, non solo per tacere.'],
  ['I tributi sono contati, venticinque ori. Nessuno ha protestato.','Nessuno protesta mai, da quando lui cammina di notte.','Il silenzio non è pace. Ricordatevelo.'],
  ['A {v} chiudono le finestre quando passiamo.','Ma i bambini lasciano il pane al lupo. Loro non hanno paura.','Allora cominciate dai bambini.']];
const capoDi=i=>{ const L=R.lune&&R.lune[i]; return !L?`Capovillaggio: ${CAPI[i][0]}`:L.m?`Viceregina: ${L.m.nome}, con ${L.g.nome}, ${L.g.f?'guerriera':'guerriero'} lupo`:`Capovillaggio: ${CAPI[i][0]}. ${L.g.nome} custodisce lo spirito del lupo e aspetta una maga.`; };
function testoBranco(v){ if(!v.r) return ''; const n=CAPIBRANCO[v.r], primo=REGOLE.capobranco.dalGiorno-1, g=Math.max(primo,(R.capi||{})[v.r]||0); if(debole(v.r)) return `Mannari deboli e nessun capobranco fino al ${fmtDate(R.deboli[v.r],false)}.`; return R.day<g?`${n}, il capobranco, ${g===primo?'si mostrerà dal':'torna il'} ${fmtDate(g,false)}.`:`${n}, il capobranco, si mostra dove ci sono almeno ${REGOLE.capobranco.puntiMin.toLocaleString('it-IT')} punti mannari.`; }
const comeMaga=s=>({tipo:'maga',st:s,arma:null}), comeLupo=s=>({tipo:'guerriero',st:s,arma:'spada'});
function drawLupo(s,x,f,n,u=''){ drawMember(comeLupo(s),x,GY,f,n,false,u); glow(x+f*9,GY-102,15,'255,70,40',.85); glow(x,GY-60,70,'150,100,255',.22); }
function drawViceregno(t){ // vivono nel villaggio, accanto alla locanda
  const L=R.lune&&R.lune[R.loc], F=FIELD; if(!L||F.party) return; const x=(LOC.inn?LOC.inn.x:900)+150; if(Math.abs(x-G.cam.x)>halfW()+200) return;
  drawLupo(L.g,x+62,-1,-1); if(L.m) drawMember(comeMaga(L.m),x,GY,-1,-1,false); ctx.textAlign='center'; ctx.font='700 15px "Cormorant Garamond",Georgia,serif'; ctx.lineWidth=3.4; ctx.strokeStyle='rgba(6,8,16,.85)'; ctx.fillStyle='#e6dcff';
  for(const [s,q,y] of [[L.g.nome,x+62,GY-140],...(L.m?[[`${L.m.nome}, viceregina`,x,GY-160]]:[])]){ ctx.strokeText(s,q,y); ctx.fillText(s,q,y); }
}

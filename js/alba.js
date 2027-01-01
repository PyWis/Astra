/* =========================================================
   L'ALBA — la battaglia in un villaggio si sospende alle 6 e riprende alle 18
   I mannari rimasti tornano gli stessi, con la vita piena, insieme a quelli dei nuovi punti.
   Il premio e i guerrieri liberati contano tutta la battaglia, anche se dura più notti.
   R.battaglia = {loc, premio: punti mannari affrontati finora, foes: i mannari rimasti}
   ========================================================= */
function istantanea(){
  const F=FIELD; if(!F||!F.foes.length||PLACES[R.loc].forest) return null;
  return {loc:R.loc,premio:F.start,foes:F.foes.map(f=>({l:f.l,tipo:f.tipo,str:f.str,max:f.max,s:f.s,sp:f.furia>0?f.sp/1.35:f.sp,seed:f.seed,...(f.tipo==='capo'?{nome:f.nome,reg:f.reg,costo:f.costo}:{})}))};
}
const puntiDi=L=>L.reduce((a,f)=>a+(f.costo||costOf(f.l)),0);
// rimette in campo gli stessi mannari, in punti nuovi del villaggio
function riprendi(B,pl){
  const L=B.foes.filter(f=>f.tipo!=='capo').sort((a,b)=>(b.l>0)-(a.l>0)), out=placePack(L.map(f=>f.l)); out.forEach((f,i)=>Object.assign(f,L[i],{hp:L[i].max}));
  for(const c of B.foes) if(c.tipo==='capo'){ addCapo(out,pl); Object.assign(out[out.length-1],c,{hp:c.max}); } return out;
}
const battagliaAperta=()=>LOC!==HALL&&leftCount()>0&&!PLACES[R.loc].forest;

const OSPITALITA=[ // per fascia di ribelli, come i dialoghi del capovillaggio
  ['L\'alba li ha ricacciati nei boschi. Torneranno al tramonto, e non da soli.','Siete nostra ospite, Astra. Il letto è pronto e non si paga.'],
  ['È giorno. Scappano, ma conoscono la strada.','Dormite da noi. A chi combatte per {v} non si chiede l\'oro.'],
  ['Se ne vanno con la luce. Stanotte saranno di nuovo qui.','Non tutti vi vogliono, a {v}. Ma un letto lo avete, e non si paga.'],
  ['Il sole ha fatto quello che voi non avete finito.','C\'è un letto nel mio fienile. Non ve lo offro per affetto.']];
function* tregua(){
  const F=FIELD, n=PLACES[R.loc].n, luna=inLuna(R.loc)?R.lune[R.loc]:null, D=OSPITALITA[luna?0:fascia(R.v[R.loc].reb)]; F.meet=F.tregua=true; F.orbs=[]; F.sassi=[]; F.onde=[]; F.arrows=[]; F.carica=F.oscuro=null; for(const q of F.mates||[]) if(q.st==='colpo') q.st='segue';
  G.free=false; G.talked=true; keys={}; mouse.down=false; P.inv=99; $('skills').classList.add('hidden'); seatUI(); suono('alba'); news('Le 6 del mattino: i mannari scappano, la battaglia si sospende');
  for(const b of F.beasts) if(b.k==='man'||b.k==='woman') b.gone=b.gone||.01; yield ()=>P.ground; P.vx=0; yield wait(1.5);
  NAMES.capo=luna?`${luna.m.nome}, viceregina`:`${CAPI[R.loc][0]}, capovillaggio`; const dir=P.x<LOC.w-900?1:-1; P.f=dir;
  F.party=[{kind:'capo',st:luna?luna.m:{f:!!CAPI[R.loc][1],c:R.loc},maga:!!luna,x:P.x+dir*(halfW()+90),tx:P.x+dir*138,f:-dir,ph:0,go:true,umore:'',seed:hash(0,R.loc)}]; G.view={x:P.x+dir*85,z:1,g:.8};
  yield ()=>!F.party[0].go; yield wait(.3); for(const s of D) yield say('capo',s.replaceAll('{v}',n)); yield say('astra','Al tramonto finisco quello che ho iniziato.'); newNight();
}

/* ---------- dai boschi, quando è troppo tardi per ogni villaggio ---------- */
const villaggioVicino=i=>VILLAGES.slice().sort((a,b)=>dKm(a,PLACES[i])-dKm(b,PLACES[i]))[0].i;
// il villaggio più vicino, se da questo bosco non se ne raggiunge più nessuno prima dell'alba; altrimenti −1
function rifugio(){ if(!R||R.trip||!PLACES[R.loc].forest) return -1; const i=villaggioVicino(R.loc); return R.h+dKm(PLACES[R.loc],PLACES[i])/REGOLE.cavalcature[R.mount||'cavallo'].v>=REGOLE.alba?i:-1; }

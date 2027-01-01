/* =========================================================
   FAMIGLIE — guerriero fisso delle maghe, posti, cognomi, livello 3
   maga.fisso / guerriero.fissa = la coppia che lavora insieme, prima delle nozze: si può cambiare
   m.sposo, m.cognome, m.casa   = dopo le nozze, uguali per i due sposi; casa è il villaggio che li ospita
   Posti: 8 guerrieri per Astra, 4 maghe, un guerriero fisso per maga. Chi è sposato non ne occupa.
   ========================================================= */
Object.assign(REGOLE,{famiglie:{max:28,cognomi:10}});   // una famiglia per villaggio; cognomi proposti a ogni matrimonio
const COGNOMI={
  N:['Sturluson','Haraldsson','Eriksson','Ulfsson','Gyldenstierne','Galtung','Losna','Hvide','Brahe','Rosenkrantz'],
  NE:['Ashdown','Blackwood','Fairfax','Hawthorne','Mortimer','Percy','Thornbury','Wakefield','Whitlock','Neville'],
  E:['Falkenstein','Hohenfels','Wolkenstein','Eschenbach','Rabenau','Steinberg','Greifenklau','Lichtenau','Sternberg','Waldeck'],
  S:['Alighieri','Colonna','Malaspina','Visconti','Tolomei','Frescobaldi','Montefeltro','Guinigi','Scaligeri','Doria'],
  SO:['Mendoza','Guzmán','Lara','Haro','Castro','Manrique','Ayala','Quintana','Velasco','Zúñiga'],
  O:['Montfort','Beaumont','Coucy','Lusignan','Rohan','Clairmont','Valcourt','Roquefeuil','Châtillon','Harcourt']};
const famiglie=()=>R.team.filter(m=>isMaga(m)&&m.sposo&&byId(m.sposo)).map(a=>({a,g:byId(a.sposo)}));
const nomeIntero=m=>m.nome+(m.cognome?' '+m.cognome:'');
// chi occupa un posto al castello: gli sposi no, e il guerriero fisso usa quello della sua maga
const occupaPosto=m=>!m.sposo&&!m.fissa, postiPresi=t=>R.team.filter(m=>m.tipo===t&&occupaPosto(m)).length;

/* ---------- guerriero fisso ---------- */
const puoAvereFisso=a=>isMaga(a)&&a.liv>1&&!a.sposo&&missioneDi('dagda')?.maga!==a.id;
const candidatiFissi=a=>R.team.filter(g=>!isMaga(g)&&!g.sposo&&(!g.fissa||g.fissa===a.id));
function sciogliFisso(m){ const o=byId(m.fisso||m.fissa); for(const q of [m,o]) if(q){ delete q.fisso; delete q.fissa; } }
// g=null lo toglie: torna fra gli 8 di Astra, quindi serve un posto. Chi prende il posto di un altro lo libera
function scegliFisso(a,g){
  if(!puoAvereFisso(a)||a.stato==='missione') return false;
  if(!g){ if(!a.fisso||!roomFor('guerriero')) return false; sciogliFisso(a); save(); return true; }
  if(isMaga(g)||g.sposo||(g.fissa&&g.fissa!==a.id)) return false; sciogliFisso(a); a.fisso=g.id; g.fissa=a.id; save(); return true;
}
const possonoSposarsi=(a,g)=>a.fisso===g.id&&pairPts(a,g)>=REGOLE.missione.nozze&&!a.sposo&&!g.sposo&&famiglie().length<REGOLE.famiglie.max;

/* ---------- cognome e casa ---------- */
const mescola=L=>L.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const cognomiLiberi=r=>{ const presi=new Set(R.team.map(m=>m.cognome)); return COGNOMI[r].filter(c=>!presi.has(c)); };
// 10 cognomi, metà per cultura; se una cultura ne ha meno, completa l'altra. Se sono finiti entrambi, si guarda alle altre
function cognomiPer(a,g){
  const n=REGOLE.famiglie.cognomi, lista=r=>mescola(cognomiLiberi(r)).map(c=>({c,r})), A=lista(a.r), B=a.r===g.r?[]:lista(g.r), L=[...A.slice(0,B.length?n/2:n),...B.slice(0,n/2)];
  for(const x of [...A,...B]) if(L.length<n&&!L.includes(x)) L.push(x);
  return L.length?L:mescola(Object.keys(COGNOMI).flatMap(lista)).slice(0,n);
}
// il villaggio della maga, poi quello del guerriero, poi uno delle loro terre, poi il più vicino al castello
function casaPer(a,g){
  const prese=new Set(famiglie().map(f=>f.a.casa)), voto=v=>v.n===a.v?0:v.n===g.v?1:v.r===a.r||v.r===g.r?2:3;
  return VILLAGES.filter(v=>!prese.has(v.i)).sort((x,y)=>voto(x)-voto(y)||dKm(x,CASTLE)-dKm(y,CASTLE))[0]?.i;
}
const famigliaA=i=>famiglie().find(f=>f.a.casa===i);
function* chiediCognome(a,g){
  const L=cognomiPer(a,g), q=askOpts(`Quale cognome dai alla famiglia di ${a.nome} e ${g.nome}?`,L.map(x=>({t:x.c,d:`Cognome ${POPOLO[x.r][0]}`}))); yield q.done; a.cognome=g.cognome=L[q.get()].c;
}
// una coppia sposata in un vecchio salvataggio, ancora senza cognome
function* soloCognome(a,g){ G.fata=true; G.free=false; seatUI(); yield* chiediCognome(a,g); G.fata=false; G.free=true; news(`Nasce la famiglia ${a.cognome}`); save(); seatUI(); }
function sistemaFamiglie(){ for(const {a,g} of famiglie()){ if(a.casa===undefined) a.casa=g.casa=casaPer(a,g); livelloCoppia(a); R.fenrir.nozze=true; } }

/* ---------- livello 3: sposati, ed entrambi almeno di livello 2 ---------- */
function livelloCoppia(m){ const s=byId(m.sposo); if(!s||m.liv!==2||s.liv!==2) return false; m.liv=s.liv=3; return true; }

/* ---------- una coppia sposata governa un villaggio ---------- */
// stesso effetto della viceregina con il guerriero lupo, ma i ribelli non si azzerano: calano ogni notte e risalgono per tutto ciò che li fa salire altrove
const coppieLibere=()=>famiglie().filter(f=>f.a.stato==='castello'&&f.g.stato==='castello');
// il villaggio diventa la loro casa; se ci vive un'altra famiglia, le due si scambiano la casa
const puoGovernare=i=>i<28&&R.loc===HOME&&!R.trip&&!R.lune[i];
function mandaCoppia(a,i){
  const g=byId(a?.sposo); if(!g||!puoGovernare(i)||a.stato!=='castello'||g.stato!=='castello') return false;
  const altra=famigliaA(i); if(altra&&altra.a!==a) altra.a.casa=altra.g.casa=a.casa; a.casa=g.casa=i; for(const m of [a,g]){ m.stato='viceregno'; m.prep=false; }
  R.lune[i]={m:{...a.st,nome:a.nome},g:{...g.st,nome:g.nome,f:g.f,arma:g.arma,sposo:true},dal:R.day,coppia:a.id,cognome:a.cognome||''};
  const n=PLACES[i].n; R.log.unshift({d:R.day,n,msg:`${a.nome} e ${g.nome} governano il villaggio`,bad:false}); R.log.length=Math.min(R.log.length,40); news(`${a.nome} è viceregina di ${n}, con ${g.nome}: ${REGOLE.viceregno.tributo} ori fissi e ribelli ${signed(REGOLE.viceregno.calo)}% ogni notte`); suono('luce'); save(); return true;
}
function caloCoppie(){ for(const i in R.lune) if(R.lune[i].coppia) addReb(+i,REGOLE.viceregno.calo); }
let viceA=null, viceSicura=null;   // coppia scelta; villaggio in attesa di conferma
function renderViceregno(){
  const box=$('viceBox'), L=coppieLibere(), ok=puoGovernare(sel)&&L.length>0; box.classList.toggle('hidden',!ok); box.replaceChildren(); if(!ok) return; if(!L.some(f=>f.a.id===viceA)) viceA=L[0].a.id; const f=L.find(f=>f.a.id===viceA), chiave=viceA+'-'+sel, n=PLACES[sel].n;
  const d=el('div','chips'); d.append(...L.map(x=>{ const b=el('button','',x.a.cognome||`${x.a.nome} e ${x.g.nome}`); b.setAttribute('aria-pressed',x===f); b.onclick=()=>{ viceA=x.a.id; viceSicura=null; renderPanel(); }; return b; }));
  const b=el('button','act'); b.append(el('b','',viceSicura===chiave?'Confermi? Non torneranno al castello':`Manda ${f.a.nome} e ${f.g.nome}`),el('span','',`Regno della Luna: ${REGOLE.viceregno.tributo} ori fissi al mese, ribelli ${signed(REGOLE.viceregno.calo)}% ogni notte. Non partiranno più in missione o in battaglia`));
  b.onclick=()=>{ if(viceSicura!==chiave) viceSicura=chiave; else { viceSicura=null; mandaCoppia(f.a,sel); updateHUD(); } renderPanel(); }; box.append(el('h3','',`Una coppia per governare ${n}`),d,b);
}

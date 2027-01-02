/* =========================================================
   IL REGNO — notte, mappa della valle, esattore, imposte, ribelli
   Le regole stanno tutte in REGOLE: si cambiano da qui.
   ========================================================= */
const REGOLE={
  tesoroIniziale:50, tramonto:18, alba:30,          // 30 = le 6 del mattino dopo
  arrivoEsattore:24,                                // a mezzanotte l'esattore bussa
  imposte:[0,5,10,15,20], ribelli:{0:-10,5:0,10:10,15:20,20:40},
  karma:{20:-20},                                   // a ogni riscossione
  rischio:75, probRifiuto:.5, rivolta:90,
  // un minuto di gioco dura un secondo reale; sulla mappa il tempo è fermo
  minutiAlSecondo:1,
  // punti mannari che si aggiungono ogni notte in ogni villaggio e in ogni bosco
  infestazione:[80,750],
  mannari:{0:{costo:10,vita:[1,1],morso:[0,0]},1:{costo:200,vita:[50,150],morso:[40,80]},2:{costo:1000,vita:[500,1000],morso:[60,180]}},
  lupo:{probabilita:.5,vita:40,morso:[10,25],karma:-10,resa:20},   // un mannaro di livello 1 diventa lupo o cane; dopo 20 s il lupo si arrende
  donne:.2, morsoOgni:1,                            // ogni mannaro morde una volta al secondo
  compenso:{karma:.02,oriPerMille:10,ribelli:-5}, locanda:1,
  armi:[{n:'Sfera',ric:1,danno:[30,50]},{n:'Cerchio',ric:5,danno:[70,140],raggio:270},{n:'Tiro',ric:10,danno:[100,100],gittata:800},{n:'Cura',ric:6,danno:[40,100]}],
  cavalcature:{cavallo:{n:'Cavallo',v:5,c:1,d:'cavallo'},guerra:{n:'Da guerra',v:8,c:2,d:'cavallo da guerra'},carrozza:{n:'Carrozza',v:4,c:3,d:'carrozza reale',kg:500}},
  tinta:{ori:10,karma:-100},
  giorniRegno:366};                                 // 13 marzo 1351 → 13 marzo 1352 (bisestile)
const KM=20;                                       // unità di mappa per km
const REGIONS={N:{n:'Terre norrene',a:'nord',c:'#4d6f8f',x:180,y:40},NE:{n:'Terre inglesi',a:'nord-est',c:'#8a4a3c',x:800,y:128},E:{n:'Terre tedesche',a:'est',c:'#6b5a86',x:905,y:352},S:{n:'Terre italiane',a:'sud',c:'#b0673a',x:560,y:706},SO:{n:'Terre spagnole',a:'sud-ovest',c:'#a98a35',x:170,y:612},O:{n:'Terre francesi',a:'ovest',c:'#48775f',x:90,y:306}};
// in ordine di visita: il villaggio 1 riceve l'esattore il giorno 1 del mese, il 28 il giorno 28. L'ultimo numero è la % iniziale di ribelli
const VILLAGES=[
  ['Hrafnvik','N',373,86,20],['Ulfheim','N',416,182,35],['Skogby','N',505,70,10],['Frostnes','N',545,181,25],['Eirdal','N',674,140,40],
  ['Thornwick','NE',649,248,15],['Ravenmoor','NE',825,190,55],['Oakhollow','NE',770,296,20],['Blackmere','NE',886,273,30],
  ['Falkenried','E',827,394,10],['Eisenbruck','E',921,453,45],['Lindenfurt','E',738,461,15],['Schwarzau','E',842,545,65],['Wolfsbach','E',689,550,30],
  ['Roccalupa','S',665,656,50],['Valfredda','S',561,613,20],['Acquanera','S',474,665,35],['Pietrascura','S',390,600,60],['Castelbruno','S',259,669,25],
  ['Valdeluna','SO',275,544,15],['Torrenegra','SO',133,552,70],['Fuentefría','SO',266,435,30],['Peñalba','SO',137,435,40],
  ['Montcorbeau','O',199,346,45],['Roncelune','O',98,261,25],['Clairval','O',278,275,10],['Valdargent','O',180,193,35],['Beaubois','O',316,178,20]
].map(([n,r,x,y,reb],i)=>({i,n,r,x,y,reb}));
const FORESTS=[['Selva dei Lupi',106,98],['Bosco dei Corvi',898,98],['Bosco Cinereo',906,626],['Selva Muta',338,362],['Bosco d\'Ambra',626,346],['Selva Cava',82,634]];
const RIVERS=[ // ispirati a Reno, Danubio e Po
  {n:'Rinhar',lab:[366,232,1.0],p:[[545,500],[470,470],[410,425],[405,350],[425,275],[360,205],[335,120],[265,60],[235,-14]]},
  {n:'Danvia',lab:[752,381,.1],p:[[440,440],[520,452],[610,425],[690,380],[770,400],[830,470],[910,480],[1014,520]]},
  {n:'Eridio',lab:[628,578,.1],p:[[300,560],[400,572],[490,600],[590,585],[690,612],[780,640],[850,700],[880,754]]}];
const CASTLE={x:500,y:370,n:'Castello',castle:true}, dKm=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)/KM;
const ROADS=[]; VILLAGES.forEach((a,i)=>VILLAGES.forEach((b,j)=>{ if(j<i&&[...VILLAGES,CASTLE].every(k=>k===a||k===b||dKm(a,k)**2+dKm(b,k)**2>=dKm(a,b)**2)) ROADS.push([a,b]); }));
const GATES=[3,11,21,25].map(i=>[CASTLE,VILLAGES[i]]);

// tutti i luoghi: 0-27 villaggi, 28-33 boschi, 34 castello
const PLACES=[...VILLAGES,...FORESTS.map(([n,x,y],i)=>({i:28+i,n,x,y,forest:true})),Object.assign(CASTLE,{i:34})], HOME=34;
const rint=(a,b)=>Math.floor(rnd(a,b+1)), growth=()=>10*rint(REGOLE.infestazione[0]/10,REGOLE.infestazione[1]/10);
let R=null, mapOpen=false, sel=0;
function newReign(){ R={on:false,day:0,h:REGOLE.tramonto,look:{...LOOK0},team:[],idN:0,raggi:0,mis:[],coppie:{},luna:-1,poz:[0,0],capi:{},deboli:{},collari:{},appesi:{},lune:{},carri:nuoviCarri(),fenrir:nuovoFenrir(),acciaio:nuovoAcciaio(),officina:nuovaOfficina(),noti:[],trip:null,loc:HOME,mount:null,pick:'cavallo',due:null,inf:Array.from({length:34},growth),gold:REGOLE.tesoroIniziale,v:VILLAGES.map(v=>({reb:v.reb,tax:5,last:null})),log:[],flash:0,done:false}; }
const MESI=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const dateOf=n=>new Date(Date.UTC(1351,2,13+n));
const fmtDate=(n,y=true)=>{ const d=dateOf(n); return `${d.getUTCDate()} ${MESI[d.getUTCMonth()]}${y?' '+d.getUTCFullYear():''}`; };
const fmtHour=h=>{ const m=Math.floor(h*60+1e-6)%1440; return `${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`; };
const today=()=>dateOf(R.day).getUTCDate();
// la luna segue il suo vero ciclo, a partire dalla luna piena del 13 marzo 1351
const moonAge=(g=R?R.day:0)=>(g%29.53)/29.53;        // 0 = piena, .5 = nuova; g = giorno di regno, di solito oggi
const moonName=g=>{ const a=moonAge(g); return a<.035||a>.965?'luna piena':a<.215?'gibbosa calante':a<.285?'ultimo quarto':a<.465?'falce calante':a<.535?'luna nuova':a<.715?'falce crescente':a<.785?'primo quarto':'gibbosa crescente'; };
const pRefuse=reb=>reb>=REGOLE.rivolta?1:reb>=REGOLE.rischio?REGOLE.probRifiuto:0;
const nights=i=>{ for(let k=0;k<62;k++) if(dateOf(R.day+k).getUTCDate()===i+1&&(k>0||R.h<REGOLE.arrivoEsattore)) return k; return 0; };

function updateReign(dt){
  if(!R||R.done) return;
  if(!R.on){ if(G.mode==='play') R.h=Math.min(20.5,R.h+dt/60); return; }
  if(G.mode!=='play') return; missionTick(); R.flash=Math.max(0,R.flash-dt);
  if(R.trip){ const T=R.trip, h0=R.h; R.h=Math.min(T.h1,R.h+dt*(T.h1-T.h0)/T.dur); if(h0<REGOLE.arrivoEsattore&&R.h>=REGOLE.arrivoEsattore) collect(); if(R.h>=T.h1) arrive(); return; }
  if(controllaRivolta()||controllaAnello()||controllaBacheca()||controllaFinale()||controllaRicordo()||controllaCarri()||controllaFenrir()||controllaDiana()||controllaCatena()) return;
  if(mapOpen||choosing||(R.due&&LOC!==HALL)||(LOC!==HALL&&FIELD&&FIELD.meet)||G.wed||G.fata) return;            // consultare la mappa non costa tempo
  const h0=R.h; R.h+=dt*REGOLE.minutiAlSecondo/60;
  if(h0<REGOLE.arrivoEsattore&&R.h>=REGOLE.arrivoEsattore) collect();
  if(R.h>=REGOLE.alba){ if(LOC!==HALL&&P.down) return; if(battagliaAperta()) runScene(tregua()); else newNight(); }
}
// il giorno passa in un attimo: al castello è gratis, fuori si paga la locanda e la cavalcatura
function newNight(){
  if(R.h<REGOLE.arrivoEsattore) collect();
  const away=R.loc!==HOME, notes=[], ospite=away&&!!(R.battaglia=istantanea()); if(away){ R.inf[R.loc]+=leftPoints(); FIELD=null; }
  notes.push(...dawnTeam()); R.day++; R.h=REGOLE.tramonto; G.dawn=1.25; suono('alba'); { const s=teamNight(); if(s) notes.push(s); } R.inf=R.inf.map((p,i)=>p+arrivi(i)); notes.push(...albaOfficina()); caloCoppie(); { const s=fearNight(); if(s) notes.push(s); } { const s=avvisoRivolta(); if(s) notes.push(s); } notteCarri();
  if(away){
    if(PLACES[R.loc].forest){ const f=PLACES[R.loc]; R.loc=villaggioVicino(f.i); notes.push(`Alba: Astra si rifugia a ${PLACES[R.loc].n}`); } else notes.push(ospite?`Ospite di ${PLACES[R.loc].n}${R.battaglia?': la battaglia riprende':''}`:`Astra ha dormito a ${PLACES[R.loc].n}`);
    const m=REGOLE.cavalcature[R.mount], c=(ospite?0:REGOLE.locanda)+(m?m.c:0), p=pay(c), voci=[!ospite&&'locanda',m?.c&&m.d].filter(Boolean); if(voci.length) notes.push(`${voci.join(' e ')} ${p?'−'+p:'0'} ${p===1?'oro':'ori'}`); }
  { const s=debito(); if(s) notes.push(s); }
  if(R.day>=REGOLE.giorniRegno){ endReign(); return; }
  if(R.loc===HOME){ if(LOC!==HALL) onThrone(); } else enterPlace();
  if(notes.length) news(notes.join(' · ')); sel=R.loc===HOME?(today()<=28?today()-1:0):R.loc; seatUI(); updateHUD(); save(); renderPanel();
}
/* ---------- viaggi ---------- */
const astraPos=()=>{ const a=PLACES[R.loc]; if(!R.trip) return a; const b=PLACES[R.trip.to], k=(R.h-R.trip.h0)/(R.trip.h1-R.trip.h0); return {x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k),f:b.x>=a.x?1:-1}; };
const fmtDur=h=>{ const m=Math.round(h*60); return m<60?`${m} min`:`${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')} min`; };
function tripInfo(to){ const k=(R.loc===HOME?R.pick:R.mount)||'cavallo', m=REGOLE.cavalcature[k], km=dKm(PLACES[R.loc],PLACES[to]), hours=km/velocita(k); let no='', dorme=to===rifugio(); if(!dorme&&R.h+hours>=REGOLE.alba) no='Arriveresti dopo l\'alba: aspetta la prossima notte.'; return {m,km,hours,no,dorme}; }
function depart(){ if(R.trip||sel===R.loc||(R.loc!==HOME&&!R.mount)) return; if(R.loc===HOME&&portaKg(R.pick)) alleggerisci(); const q=tripInfo(sel); if(q.no) return; if(R.loc===HOME){ R.mount=R.pick; pay(q.m.c); { const a=missioneDi('dagda'), s=a&&byId(a.maga); if(s) s.stato='seguito'; } if(portaKg(R.mount)) caricaOpere(); if(portaKg(R.mount)) for(const m of R.team) if(m.prep&&ready(m)){ m.stato='carrozza'; const s=m.sposo&&byId(m.sposo); if(s) s.stato='carrozza'; } } else { R.inf[R.loc]+=leftPoints(); FIELD=null; } R.due=null; save(); R.trip={to:sel,h0:R.h,h1:q.dorme?REGOLE.alba:R.h+q.hours,dorme:q.dorme,dur:CALM?.2:clamp(.9+q.km*.09,1.2,3.4)}; if(R.mount==='babieca') R.carri.galoppo=R.day; renderPanel(); centerOn(PLACES[sel]); }
function arrive(){ if(R.trip.dorme){ R.trip=null; closeMap(); newNight(); return; } R.loc=R.trip.to; R.trip=null; closeMap(); G.dawn=0; G.t=0; if(R.loc===HOME){ R.mount=null; teamHome(); R.carri.chiedi=true; onThrone(); if(faseFenrir()!==3) news('Astra è di nuovo sul trono.'); } else enterPlace(); seatUI(); updateHUD(); save(); }
const nightOver=()=>R.loc===HOME||(!PLACES[R.loc].forest&&leftCount()===0);
function sleep(){ const i=rifugio(); if(i>=0){ sel=i; depart(); return; } if(!nightOver()||R.trip) return; closeMap(); newNight(); }
function collect(){
  const g=today(); if(g>28) return;
  const V=VILLAGES[g-1], v=R.v[g-1], t=v.tax, luna=inLuna(g-1), no=!luna&&t>0&&Math.random()<pRefuse(v.reb), was=v.reb; let msg;
  if(luna){ R.gold+=REGOLE.viceregno.tributo; msg=`tributo della Luna, ${REGOLE.viceregno.tributo} ori`; } else if(t===0) msg='nessuna imposta, l\'esattore riparte'; else if(no) msg=`rifiuta di pagare ${t} ori`; else { R.gold+=t; msg=`paga ${t} ori`; if(REGOLE.karma[t]){ G.karma+=REGOLE.karma[t]; msg+=`, karma ${signed(REGOLE.karma[t])}`; } }
  if(!luna) addReb(g-1,REGOLE.ribelli[t]); const dr=v.reb-was; if(dr) msg+=`, ribelli ${signed(dr)}%`; v.last=no?'no':luna?REGOLE.viceregno.tributo:t;
  R.log.unshift({d:R.day,n:V.n,msg,bad:no}); R.log.length=Math.min(R.log.length,40); R.flash=3.2; R.fv={i:g-1,t:no?'Rifiuta!':luna?`+${REGOLE.viceregno.tributo} ori`:t?`+${t} ori`:'0 ori',bad:no};
  news(`${V.n}: ${msg}`,no); updateHUD(); save(); renderPanel();
}
// le spese di ogni giorno si pagano sempre, anche a debito; gli acquisti controllano prima di avere gli ori
function pay(n){ R.gold-=n; return n; }
// alle 6 del mattino il karma scende di quanti ori mancano, ogni giorno finché resta il debito
function debito(){ if(R.gold>=0) return ''; const d=-R.gold; G.karma-=d; return `Debito di ${d} ${d===1?'oro':'ori'}: karma −${d}`; }
let newsT=null; function news(m,bad){ const n=$('news'); n.textContent=m; n.classList.remove('hidden'); n.classList.toggle('bad',!!bad); clearTimeout(newsT); newsT=setTimeout(()=>n.classList.add('hidden'),4200); }
function gameOver(){ endReign('morte'); }
// come finisce il regno: 'morte', 'rivolta', 'fenrir' (la mano nella sua bocca) o, dopo 366 giorni, 'anno'. Per ora sono tutti game over
function endReign(come='anno'){ const dead=come==='morte'; $('devCont').classList.toggle('hidden',!(DEV&&(dead||come==='fenrir'))); const where=PLACES[R.loc].n; $('year').querySelector('h2').textContent='Game over'; R.done=true; R.come=come; suono('fine'); G.dawn=0; $('news').classList.add('hidden'); $('skills').classList.add('hidden'); clearTimeout(newsT); closeMap(); save(); G.mode='end'; const riv=R.v.filter(v=>v.reb>=REGOLE.rischio).length; $('yTxt').textContent=`È il 13 marzo 1352: l'anno promesso al re è finito e il trono non è più di Astra. ${riv?`Nella valle ${riv===1?'un villaggio è':riv+' villaggi sono'} sull'orlo della rivolta.`:'Nessun villaggio è sull\'orlo della rivolta.'}`; if(dead) $('yTxt').textContent=`Astra è morta la notte del ${fmtDate(R.day)}: i mannari si sono presi ${where} e la valle non ha più nessuno che la difenda.`; if(come==='fenrir') $('yTxt').textContent='Fenrir non si è fidato, e Astra ha perso la mano. Lui ha sposato Ecate nel castello oscuro. La valle, adesso, ha una sola padrona.'; if(come==='rivolta') $('yTxt').textContent=`La notte del ${fmtDate(R.day)}, ${villaggiPersi()} villaggi in rivolta hanno invaso il castello e portato via Astra. Il trono è di nuovo vuoto.`; if(come==='anno'&&!collariMancanti().length){ $('year').querySelector('h2').textContent='L\'anno è compiuto'; $('yTxt').textContent='È il 13 marzo 1352. Astra lascia il trono come aveva promesso, e i sei collari restano appesi nella sala: nella valle nessuno dimentica chi li ha presi.'; } $('yG').textContent=oriTxt(); $('yK').textContent=signed(G.karma); $('yR').textContent=avgReb()+'%'; $('choice').classList.add('hidden'); choosing=null; for(const i of ['pots','moonBtn','fataBtn','ringBtn','opereBtn','crewBtn','lookBtn','hud','pauseBtn','mapBtn','help','touch']) $(i).classList.add('hidden'); $('year').classList.remove('hidden'); }
const avgReb=()=>Math.round(R.v.reduce((a,v)=>a+v.reb,0)/28), forecast=()=>Math.round(R.v.reduce((a,v,i)=>a+(inLuna(i)?REGOLE.viceregno.tributo:v.tax*(1-pRefuse(v.reb))),0));

/* ---------- salvataggio nel browser (comodità: il gioco funziona anche senza) ---------- */
const SAVE='astra1351';
function save(){ if(!R.on) return; try{ if(R.done) localStorage.removeItem(SAVE); else localStorage.setItem(SAVE,JSON.stringify({ver:1,dev:DEV,vita:G.vita,karma:G.karma,scelta:G.scelta,day:R.day,h:R.trip?R.trip.h0:R.h,gold:R.gold,v:R.v,log:R.log,look:R.look,team:R.team,idN:R.idN,raggi:R.raggi,mis:R.mis,coppie:R.coppie,luna:R.luna,poz:R.poz,capi:R.capi,deboli:R.deboli,collari:R.collari,appesi:R.appesi,lune:R.lune,carri:R.carri,fenrir:R.fenrir,acciaio:R.acciaio,officina:R.officina,noti:R.noti,ricordo:R.ricordo,finale:R.finale,battaglia:istantanea(),loc:R.loc,mount:R.mount,due:R.due,saved:R.saved||[],visti:R.visti||[],inf:R.inf.map((p,i)=>i===R.loc?p+leftPoints():p)})); }catch(_){} }
function loadSave(){ try{ const s=JSON.parse(localStorage.getItem(SAVE)); return s&&s.ver===1&&s.v.length===28?s:null; }catch(_){ return null; } }

/* ---------- dal trono alla mappa ---------- */
function beginReign(s){
  if(s){ DEV=DEV||!!s.dev; start(true); runScene(null); G.free=true; G.king=null; G.crown=null; G.scelta=s.scelta; G.vita=s.vita; G.karma=s.karma; G.broken=s.scelta==='attesa'; R.look={...LOOK0,...s.look}; onThrone(); Object.assign(R,{day:s.day,h:s.h,gold:s.gold,v:s.v,log:s.log,mount:s.mount||null,due:s.due||null,saved:s.saved||[],visti:s.visti||[],team:s.team||[],idN:s.idN||0,raggi:s.raggi||0,mis:s.mis||[],coppie:s.coppie||{},luna:s.luna??-1,poz:s.poz||[0,0],capi:s.capi||{},deboli:s.deboli||{},collari:s.collari||{},appesi:s.appesi||{},lune:s.lune||{},carri:{...nuoviCarri(),...s.carri},acciaio:{...nuovoAcciaio(),...s.acciaio},officina:{...nuovaOfficina(),...s.officina},fenrir:{...nuovoFenrir(),...s.fenrir},noti:s.noti||[],ricordo:s.ricordo,finale:s.finale,battaglia:s.battaglia||null}); if(s.inf) R.inf=s.inf; R.loc=s.loc??HOME; if(R.loc===HOME) scaricaOpere(); sistemaFamiglie(); }
  R.on=true; G.mode='play'; G.free=true; G.eyes=1; G.view={x:THRONE_X,z:1,g:.8}; for(const g of G.guards) g.tgt=KING.stand,g.fear=0;
  $('end').classList.add('hidden'); for(const i of ['hud','pauseBtn']) $(i).classList.remove('hidden'); $('touch').classList.toggle('hidden',!IS_TOUCH); $('help').classList.add('hidden');
  sel=today()<=28?today()-1:0; if(R.loc!==HOME) enterPlace(); seatUI(); updateHUD(); save(); document.activeElement?.blur();
}
function onThrone(){ LOC=HALL; $('pots').classList.add('hidden'); potKey='-'; SPR.clear(); document.body.classList.remove('field'); $('skills').classList.add('hidden'); P.x=THRONE_X; P.y=GY-78; P.vx=P.vy=0; P.f=-1; P.down=false; P.over=null; P.ground=true; G.cling=0; G.circle=null; G.crown=null; G.seated=true; G.away=false; G.blue=0; G.view={x:THRONE_X,z:1,g:.8}; G.cam.x=THRONE_X; keys={}; initChains(); }
// il pulsante d'azione cambia con il luogo: mappa dal trono, cavalcatura o locanda fuori
function actNow(){ if(!R||!R.on||R.done||G.mode!=='play'||choosing||G.wed||G.fata||G.presa||(R.due&&LOC!==HALL)||(FIELD&&FIELD.meet)) return null; if(LOC===HALL) return G.seated?['Apri la mappa della valle',openMap]:null; if(nearInn()&&!leftCount()) return [`Dormi in locanda · ${REGOLE.locanda} oro`,sleep]; if(nearMount()) return ['Riparti: apri la mappa',openMap]; return null; }
function useAct(code){ const a=actNow(); if(a&&(code!=='KeyM'||a[1]===openMap)) a[1](); }
let actKey=null;
function seatUI(){ moonBtn(); fataBtn(); anelloBtn(); opereBtn(); { const no=!(R&&R.on&&!R.done&&LOC===HALL&&!G.presa&&!G.fata); $('crewBtn').classList.toggle('hidden',no); $('lookBtn').classList.toggle('hidden',no); } const a=actNow(), s=a?a[0]:''; if(s!==actKey){ actKey=s; $('mapBtn').textContent=s; } $('mapBtn').classList.toggle('hidden',!a); if(!R||!R.on) return; const h=$('help'), hall=LOC===HALL&&!G.seated&&!R.done&&!G.presa&&!G.oscuro&&!G.wed; if(hall){ h.textContent='Torna sul trono per vedere la mappa'; h.classList.add('goal'); } if(!G.oscuro) h.classList.toggle('hidden',!hall); }
function standUp(){ G.seated=false; G.away=true; G.view=null; seatUI(); }
function sitDown(){ G.seated=true; G.view={x:THRONE_X,z:1,g:.8}; P.x=THRONE_X; P.vx=0; P.f=-1; keys={}; seatUI(); }
function seatLogic(){ if(!R.on||G.presa||G.fata) return; if(G.seated){ if(keys.L||keys.R||P.buf>0) standUp(); } else { if(Math.abs(P.x-THRONE_X)>60) G.away=false; if(!G.away&&P.ground&&Math.abs(P.x-THRONE_X)<16) sitDown(); } }
function openMap(){ if(!R||!R.on||G.mode!=='play'||choosing||!(LOC===HALL?G.seated:nearMount())) return; sel=R.loc===HOME?sel:rifugio()>=0?rifugio():R.loc; mapOpen=true; mouse.down=false; document.body.classList.add('mapon'); keys={}; $('map').classList.remove('hidden'); layoutMap(); renderPanel(); centerOn(PLACES[sel]); $('mapX').focus({preventScroll:true}); }
function closeMap(){ if(R&&R.trip) return; mapOpen=false; document.body.classList.remove('mapon'); $('map').classList.add('hidden'); document.activeElement?.blur(); }


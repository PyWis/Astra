/* =========================================================
   L'OFFICINA — che cosa si costruisce con l'acciaio invisibile
   Dopo la liberazione di un villaggio, tre guerrieri liberati possono lavorare come fabbri:
   l'acciaio si consuma subito e tre giorni dopo l'opera è pronta al castello.
   Monete e obelischi pesano e viaggiano sulla carrozza o sui carri; l'armatura e la legge si usano dal trono.
   R.officina = {opere: pronte al castello, prep: da caricare, carico: a bordo, lavori:[{k, fine}],
                 obelischi:{villaggio:{fine, x}}, armatura: la notte in cui Astra è invulnerabile}
   ========================================================= */
Object.assign(REGOLE,{officina:{fabbri:3,ori:30,ribelli:-10,giorni:3},
  opere:{   // acciaio: kg che servono; kg: peso da finita
    moneta:{n:'Moneta del karma',pl:'monete del karma',acciaio:20,kg:100,karma:1000,punti:2000},
    obelisco:{n:'Obelisco della luna',pl:'obelischi della luna',acciaio:50,kg:500,giorni:7,punti:5000,karma:.01,ribelli:-1,pochi:1000},
    armatura:{n:'Armatura invisibile',pl:'armature invisibili',acciaio:100},
    zodiaco:{n:'Legge dello zodiaco',pl:'leggi dello zodiaco',acciaio:100}}});
const nuovaOfficina=()=>({opere:{moneta:0,obelisco:0,armatura:0,zodiaco:0},prep:{moneta:0,obelisco:0},carico:{moneta:0,obelisco:0},lavori:[],obelischi:{},armatura:-1});
const TRASPORTO=['moneta','obelisco'], OP=()=>R.officina, pesoDi=c=>TRASPORTO.reduce((s,k)=>s+c[k]*REGOLE.opere[k].kg,0);
const quante=(k,n)=>n===1?`1 ${REGOLE.opere[k].n.toLowerCase()}`:`${n} ${REGOLE.opere[k].pl}`;
// peso delle opere sulla cavalcatura k: quelle scelte per il viaggio, al castello, o quelle già a bordo
const kgOpere=k=>!portaKg(k)?0:pesoDi(R.loc===HOME?OP().prep:OP().carico);
function limitaOpere(k){ const O=OP(); for(const q of TRASPORTO) O.prep[q]=Math.min(O.prep[q],O.opere[q]); for(const q of ['obelisco','moneta']) while(O.prep[q]&&kgOpere(k)+materiale(k)>portaKg(k)) O.prep[q]--; }
function caricaOpere(){ const O=OP(); for(const k of TRASPORTO){ O.opere[k]-=O.prep[k]; O.carico[k]+=O.prep[k]; O.prep[k]=0; } }
function scaricaOpere(){ const O=OP(); for(const k of TRASPORTO){ O.opere[k]+=O.carico[k]; O.carico[k]=0; } }
// bottoni nel pannello della mappa: ogni tocco carica un'opera in più, poi si ricomincia da zero
function bottoniOpere(libero){
  const O=OP(), home=R.loc===HOME; return TRASPORTO.filter(k=>(home?O.opere:O.carico)[k]>0).map(k=>{ const X=REGOLE.opere[k], n=home?O.prep[k]:O.carico[k], b=el('button','',home?`${X.n} · ${n} di ${O.opere[k]} (${X.kg} kg)`:quante(k,n));
    b.setAttribute('aria-pressed',n>0); b.disabled=!home||!!R.trip||(!n&&X.kg>libero); b.onclick=()=>{ O.prep[k]=n<O.opere[k]&&X.kg<=libero?n+1:0; renderPanel(); }; return b; });
}

/* ---------- i fabbri: una scelta del reclutamento ---------- */
// la catena di Fenrir non è un'opera d'acciaio: bastano i sei anelli e i tre fabbri (catena.js)
const CATENA={n:'Catena invisibile',acciaio:0}, operaDi=k=>k==='catena'?CATENA:REGOLE.opere[k];
const opereUtili=()=>catenaDaUnire()||R.acciaio.kg>=REGOLE.opere.moneta.acciaio;
function opzioneFabbri(n){ const F=REGOLE.officina; return {t:`Offrite lavoro come fabbri: ${F.ori} ori`,fabbri:true,d:`Tre guerrieri lavorano l'acciaio invisibile per ${F.giorni} giorni.${lunaFissa(R.loc)?'':` Ribelli −${-F.ribelli}% qui`}`,no:n<F.fabbri?`Servono almeno ${F.fabbri} guerrieri liberati.`:R.gold<F.ori?`Servono ${F.ori} ori: ne hai ${R.gold}.`:!opereUtili()?`Servono almeno ${REGOLE.opere.moneta.acciaio} kg di acciaio invisibile: ne hai ${R.acciaio.kg}.`:''}; }
const CHE_FA={catena:'I fabbri uniscono i sei anelli delle signore dei boschi. Serve a liberare Fenrir.',moneta:'Una signora dei boschi la cambia con karma +1000.',obelisco:'In un villaggio, per 7 giorni: fino a 5000 punti mannari in meno al giorno.',armatura:'Astra è invulnerabile per una notte.',zodiaco:'Cambia il segno di una maga.'};
function* scegliOpera(){
  const L=[...(catenaDaUnire()?[['catena',CATENA]]:[]),...Object.entries(REGOLE.opere)], q=askOpts(`Che cosa devono costruire? Acciaio invisibile: ${R.acciaio.kg} kg`,[...L.map(([k,X])=>({t:X.acciaio?`${X.n}: ${X.acciaio} kg`:X.n,d:CHE_FA[k],no:R.acciaio.kg<X.acciaio})),{t:'Indietro',d:'Scegli qualcos\'altro.'}]); yield q.done; const k=L[q.get()]?.[0]; return k?avviaLavoro(k):false;
}
function avviaLavoro(k){
  const F=REGOLE.officina, X=operaDi(k), n=PLACES[R.loc].n, fine=R.day+F.giorni; if(R.gold<F.ori||R.acciaio.kg<X.acciaio) return false;
  R.gold-=F.ori; R.acciaio.kg-=X.acciaio; addReb(R.loc,F.ribelli); OP().lavori.push({k,fine}); suono('parata');
  R.log.unshift({d:R.day,n,msg:`tre fabbri al lavoro: ${X.n.toLowerCase()}`,bad:false}); R.log.length=Math.min(R.log.length,40); news(`Tre fabbri partono per il castello. ${X.n}: pronta il ${fmtDate(fine,false)}`.replace('o della luna: pronta','o della luna: pronto')); updateHUD(); save(); return true;
}

/* ---------- ogni alba: opere finite, obelischi, armatura ---------- */
function albaOfficina(){
  const O=OP(), X=REGOLE.opere.obelisco, note=[]; for(const l of O.lavori.filter(l=>R.day>=l.fine)){ if(l.k==='catena'){ note.push(catenaPronta()); continue; } O.opere[l.k]++; note.push(`Al castello: ${quante(l.k,1)}`); } O.lavori=O.lavori.filter(l=>R.day<l.fine);
  for(const id of Object.keys(O.obelischi)){ const i=+id, n=PLACES[i].n, was=R.v[i].reb, giu=Math.min(X.punti,R.inf[i]), k=Math.round(giu*X.karma); R.inf[i]-=giu; G.karma+=k; addReb(i,X.ribelli); if(R.inf[i]<X.pochi) addReb(i,X.ribelli); sfoltisci(i);
    const r=R.v[i].reb-was; note.push(`Obelisco di ${n}: −${giu.toLocaleString('it-IT')} punti mannari, karma ${signed(k)}${r?`, ribelli −${-r}%`:''}`); if(R.day>=O.obelischi[id].fine){ delete O.obelischi[id]; note.push(`L'obelisco di ${n} si spegne`); } }
  if(O.armatura===R.day) note.push('Questa notte Astra è invulnerabile'); return note;
}
// se la battaglia è sospesa qui, i mannari tolti dall'obelisco non tornano al tramonto
function sfoltisci(i){ const B=R.battaglia; if(!B||B.loc!==i) return; let p=R.inf[i]; B.foes=[...B.foes].sort((a,b)=>(b.tipo==='capo')-(a.tipo==='capo')).filter(f=>{ const c=puntiDi([f]); if(c>p) return false; p-=c; return true; }); if(!B.foes.length) R.battaglia=null; }

/* ---------- monete: le signore dei boschi ---------- */
const massimoMonete=()=>Math.min(OP().carico.moneta,Math.floor(FIELD.start/REGOLE.opere.moneta.punti));
function* scambiaMonete(Z){
  const X=REGOLE.opere.moneta, ho=OP().carico.moneta, max=massimoMonete(); if(!ho) return;
  if(!max){ yield say('spirito',`Quelle monete pesano, ma qui hai abbattuto pochi lupi. Me ne servono ${X.punti} punti per ognuna.`); return; }
  const q=askOpts(`${Z.n} cambia una moneta ogni ${X.punti.toLocaleString('it-IT')} punti mannari abbattuti qui. Ne hai ${ho}, puoi cambiarne ${max}.`,[...Array.from({length:max},(_,i)=>({t:max-i===1?'Cambia 1 moneta':`Cambia ${max-i} monete`,d:`Karma +${(max-i)*X.karma}${!i&&max>1?'. È il massimo':''}`})),{t:'Tieni le monete',d:'Le cambierai un\'altra volta.'}]); yield q.done; const n=max-q.get(); if(n<1) return;
  OP().carico.moneta-=n; suono('monete'); addKarma(n*X.karma,n===1?'Una moneta del karma':`${n} monete del karma`); save(); yield wait(.8);
}

/* ---------- obelisco: si installa nel villaggio in cui si trova Astra ---------- */
const puoInstallare=()=>LOC!==HALL&&!!FIELD&&!PLACES[R.loc].forest&&OP().carico.obelisco>0&&!OP().obelischi[R.loc]&&!FIELD.meet&&!R.due&&!P.down&&!scene&&!choosing;
function installa(){
  if(!puoInstallare()||G.mode!=='play'||mapOpen) return; const X=REGOLE.opere.obelisco, O=OP(); O.carico.obelisco--; O.obelischi[R.loc]={fine:R.day+X.giorni,x:Math.round(clamp(P.x+P.f*90,150,LOC.w-150))};
  G.flash=.5; shake(6); suono('luce'); G.rings.push({x:O.obelischi[R.loc].x,y:GY-20,r:20,v:420,t:0,d:1,flat:.35}); news(`L'obelisco della luna protegge ${PLACES[R.loc].n} per ${X.giorni} giorni, dalla prossima alba`); save(); opereBtn();
}

/* ---------- dal trono: armatura e zodiaco ---------- */
const invulnerabile=()=>!!R&&R.on&&OP().armatura===R.day;
function indossa(){ const O=OP(); if(!O.opere.armatura||O.armatura>R.day) return false; O.opere.armatura--; O.armatura=R.day+1; suono('parata'); news(`Astra indossa l'armatura: sarà invulnerabile la notte del ${fmtDate(R.day+1,false)}`); save(); return true; }
const maghePerZodiaco=()=>R.team.filter(m=>isMaga(m)&&m.liv>1&&m.stato==='castello');
function cambiaSegno(m,s){ if(!OP().opere.zodiaco||m.segno===s) return false; OP().opere.zodiaco--; m.segno=s; suono('luce'); G.flash=.3; news(`Le stelle si spostano: ${m.nome} è ora del segno ${SEGNI[s]}`); save(); return true; }
function statoOfficina(){ const O=OP(), pronte=Object.keys(O.opere).filter(k=>O.opere[k]).map(k=>quante(k,O.opere[k])), L=O.lavori.map(l=>`${operaDi(l.k).n.toLowerCase()} (${fmtDate(l.fine,false)})`); return `Officina. Acciaio invisibile: ${R.acciaio.kg} kg. Pronte: ${pronte.join(', ')||'nessuna opera'}.${L.length?` In lavorazione: ${L.join(', ')}.`:''}`; }
function* officina(){
  G.free=false; seatUI();
  for(;;){
    const O=OP(), M=maghePerZodiaco(), q=askOpts(statoOfficina(),[
      {t:'Indossa l\'armatura invisibile',d:O.armatura>R.day?'Astra la indossa già per la prossima notte.':O.opere.armatura?`Invulnerabile per tutta la notte del ${fmtDate(R.day+1,false)}.`:'Non ne hai.',no:!O.opere.armatura||O.armatura>R.day},
      {t:'Usa la legge dello zodiaco',d:!O.opere.zodiaco?'Non ne hai.':M.length?'Cambia il segno di una maga.':'Serve una maga di livello 2 al castello.',no:!O.opere.zodiaco||!M.length},
      {t:'Chiudi',d:'Monete e obelischi si caricano dalla mappa, sulla carrozza o su un carro.'}]); yield q.done; const k=q.get(); if(k===2) break; if(k===0){ indossa(); break; }
    const a=askOpts('Di quale maga vuoi cambiare il segno?',[...M.map(m=>({t:m.nome,d:SEGNI[m.segno]})),{t:'Indietro',d:''}]); yield a.done; const m=M[a.get()]; if(!m) continue;
    const S=SEGNI.map((n,i)=>i).filter(i=>i!==m.segno), z=askOpts(`${m.nome} è del segno ${SEGNI[m.segno]}. Quale segno le dai?`,[...S.map(i=>({t:SEGNI[i],d:''})),{t:'Indietro',d:''}]); yield z.done; if(S[z.get()]===undefined) continue; cambiaSegno(m,S[z.get()]); break;
  }
  G.free=true; seatUI();
}
function opereBtn(){
  const b=$('opereBtn'), O=R&&R.on&&!R.done?OP():null, sala=!!O&&LOC===HALL&&!G.wed&&!G.presa&&!G.fata&&!G.oscuro&&(R.acciaio.kg>0||O.lavori.length>0||O.armatura>R.day||Object.values(O.opere).some(n=>n>0)), campo=!!O&&puoInstallare();
  b.classList.toggle('hidden',!sala&&!campo); const s=campo?'Installa l\'obelisco':'Officina'; if(b.textContent!==s) b.textContent=s; b.disabled=sala&&!G.seated;
}
$('opereBtn').onclick=()=>{ $('opereBtn').blur(); if(LOC!==HALL){ installa(); return; } if(G.mode==='play'&&G.seated&&!scene&&!talk&&!choosing&&!mapOpen) runScene(officina()); };

/* ---------- disegno ---------- */
function paintObelisco(t){
  ctx.fillStyle='rgba(0,0,0,.4)'; ell(0,2,40,7); fillPoly([[-32,0],[-28,-16],[28,-16],[32,0]],lin(-32,0,32,0,'#5d6d8c','#a9bbd8','#4a5874')); fillPoly([[-19,-16],[-12,-206],[12,-206],[19,-16]],lin(-19,0,19,0,'rgba(120,150,200,.75)','rgba(225,240,255,.85)','rgba(95,120,170,.75)')); fillPoly([[-12,-206],[0,-232],[12,-206]],'#f2f8ff');
  ctx.strokeStyle='rgba(235,246,255,.8)'; ctx.lineWidth=1.4; line(-19,-16,-12,-206); line(19,-16,12,-206); ctx.fillStyle=`rgba(255,255,255,${.7+.3*Math.sin(t*2)})`; for(const [y,o] of [[-176,1],[-128,.5],[-80,0]]){ ctx.save(); ctx.translate(0,y); crescent(0,0,8,o); ctx.restore(); }
}
function drawObelisco(t){ const o=LOC===HALL?null:OP().obelischi[R.loc]; if(!o) return; const x=Math.min(o.x,LOC.w-150); if(Math.abs(x-G.cam.x)>halfW()+200) return; glow(x,GY-120,170,'170,210,255',.4+.1*Math.sin(t*2)); ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle=lin(0,GY-760,0,GY-220,'rgba(170,210,255,0)','rgba(190,225,255,.35)'); fillPoly([[x-34,GY-760],[x+34,GY-760],[x+4,GY-226],[x-4,GY-226]]); ctx.restore(); ctx.save(); ctx.translate(x,GY); paintObelisco(t); ctx.restore(); }
function segnaObelischi(t){ for(const i in OP().obelischi){ const v=PLACES[i], g=Math.max(0,OP().obelischi[i].fine-R.day); glow(v.x+27,v.y-2,26,'185,215,255',.7+.2*Math.sin(t*2)); ctx.save(); ctx.translate(v.x+27,v.y+9); ctx.scale(.13,.13); paintObelisco(t); ctx.restore(); ctx.font='700 14px "Cormorant Garamond",Georgia,serif'; halo(`${g} g`,v.x+44,v.y+5,'#1f4f86',4); } }
function drawArmatura(t){ if(LOC===HALL||!invulnerabile()) return; glow(P.x,P.y-60,110,'190,230,255',.35+.1*Math.sin(t*3)); ctx.save(); ctx.strokeStyle=`rgba(215,240,255,${.45+.2*Math.sin(t*3)})`; ctx.lineWidth=1.6; ctx.beginPath(); ctx.ellipse(P.x,P.y-62,40,76,0,0,TAU); ctx.stroke(); ctx.restore(); }

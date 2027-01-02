/* =========================================================
   MISSIONI DELLE MAGHE, NOZZE, RAGGI DI LUNA
   Una coppia (maga di livello 2 + guerriero) parte a piedi dal castello,
   agisce quando arriva e alle 6 del mattino è di nuovo al castello.
   «Gira per i boschi» dura invece una settimana (acciaio.js).
   ========================================================= */
Object.assign(REGOLE,{
  missione:{v:3,costo:5,puntiMin:5000,ribelliMin:75,nozze:100,punti:{segno:3,elemento:2,altro:1}},
  ascolta:{costo:2,ribelli:-5},                     // ascoltare i ribelli costa meno delle altre missioni
  cura:{gratis:{karma:50,ribelli:-10},ori:10},
  tirannia:{ribelli:{ribelli:-75,karma:-500},tassa:{ori:100,karma:-1000}},
  paura:{oltre:10000,ribelli:5},                     // villaggi troppo infestati: ribelli in più ogni giorno
  curaMin:-1000,                                    // sotto questo karma Astra non può curarsi
  raggiAstra:4});                                   // i raggi per il karma valgono 4 volte quelli delle maghe
const ELEMENTI=['fuoco','terra','aria','acqua'], byId=id=>R.team.find(m=>m.id===id), pairKey=(a,g)=>a.id+'-'+g.id, pairPts=(a,g)=>R.coppie[pairKey(a,g)]||0;
const affinity=(a,g)=>a.segno===g.segno?REGOLE.missione.punti.segno:a.segno%4===g.segno%4?REGOLE.missione.punti.elemento:REGOLE.missione.punti.altro;
const freeMages=()=>R.team.filter(m=>isMaga(m)&&m.liv>1&&m.stato==='castello'&&missioneDi('dagda')?.maga!==m.id), freeWar=a=>R.team.filter(m=>!isMaga(m)&&m.stato==='castello'&&(a&&a.sposo?m.id===a.sposo:a&&a.fisso?m.id===a.fisso:!m.sposo&&!m.fissa));
const costoMis=k=>k==='ascolta'?REGOLE.ascolta.costo:REGOLE.missione.costo;
let misA=null, misG=null;

/* ---------- partenza, arrivo, ritorno ---------- */
function sendPair(kind){
  const a=byId(misA), g=byId(misG), M=REGOLE.missione, to=sel, km=dKm(CASTLE,PLACES[to]); if(!a||!g||(kind!=='acciaio'&&R.gold<costoMis(kind))||R.h+km/M.v>=REGOLE.alba) return;
  pay(costoMis(kind)); for(const m of [a,g]){ m.stato='missione'; m.prep=false; } R.mis.push({a:a.id,g:g.id,to,kind,h0:R.h,h1:R.h+km/M.v,done:false,...(kind==='acciaio'?{dal:R.day}:{})}); news(`${a.nome} e ${g.nome} partono per ${PLACES[to].n}`); misA=misG=null; updateHUD(); save(); renderPanel();
}
function missionTick(all){ if(!R||!R.mis) return; for(const q of R.mis) if(q.done) continue; else if(q.kind==='acciaio') nottataNelBosco(q,all); else if(all||R.h>=q.h1) resolveMission(q); }
// i punti di un giorno insieme; restituisce l'avviso per le nozze, se è il momento
function puntiCoppia(a,g){
  const k=pairKey(a,g), was=R.coppie[k]||0; R.coppie[k]=was+affinity(a,g); if(a.sposo||was>=REGOLE.missione.nozze||R.coppie[k]<REGOLE.missione.nozze) return [];
  return [a.fisso===g.id?`${a.nome} e ${g.nome} chiedono ad Astra di sposarli`:`${a.nome} e ${g.nome} potranno sposarsi se ${g.nome} diventa il guerriero fisso di ${a.nome}`];
}
function resolveMission(q){
  q.done=true; const a=byId(q.a), g=byId(q.g), n=PLACES[q.to].n, v=R.v[q.to], C=REGOLE.cura, T=REGOLE.tirannia; if(!a||!g) return; let s;
  const chg=(k,r,o)=>{ G.karma+=k; if(v&&r) addReb(q.to,r); R.gold+=o; };
  if(q.kind.startsWith('cura')){ const p=R.inf[q.to]; R.inf[q.to]=Math.round(p/20)*10; s=`${n}: punti mannari da ${p.toLocaleString('it-IT')} a ${R.inf[q.to].toLocaleString('it-IT')}`; if(q.kind==='curaGratis'){ chg(C.gratis.karma,C.gratis.ribelli,0); s+=`, karma ${signed(C.gratis.karma)}, ribelli ${signed(C.gratis.ribelli)}%`; } if(q.kind==='curaOri'){ chg(0,0,C.ori); s+=`, +${C.ori} ori`; } }
  else if(q.kind==='ascolta'){ chg(0,REGOLE.ascolta.ribelli,0); s=`${n}: i ribelli si sentono ascoltati, ora sono al ${v.reb}%`; }
  else if(q.kind==='tirRibelli'){ chg(T.ribelli.karma,T.ribelli.ribelli,0); s=`${n} si piega: ribelli al ${v.reb}%, karma ${signed(T.ribelli.karma)}`; }
  else { chg(T.tassa.karma,0,T.tassa.ori); s=`${n} paga ${T.tassa.ori} ori, karma ${signed(T.tassa.karma)}`; }
  const nozze=puntiCoppia(a,g); s+=`. ${a.nome} e ${g.nome}: +${affinity(a,g)} punti missione`; if(g.liv<2) g.conMaghe=(g.conMaghe||0)+1;
  if(nozze.length) s+='. '+nozze[0];
  R.log.unshift({d:R.day,n,msg:s.replace(n+': ','').replace(n+' ',''),bad:q.kind.startsWith('tir')}); R.log.length=Math.min(R.log.length,40); news(s,q.kind.startsWith('tir')); updateHUD(); checkLevel(g); save(); renderPanel();
}
// chiamata all'alba: raggi divisi fra le maghe al castello, coppie di ritorno, paura nei villaggi
function dawnTeam(){
  missionTick(true); const notes=[], rays=raysTonight()+(R.raggi||0), L=R.team.filter(m=>isMaga(m)&&m.liv<2&&m.stato==='castello'); R.raggi=0;
  if(L.length) for(const m of L){ m.raggi=Math.min(REGOLE.raggi.maga,m.raggi+rays/L.length); if(m.raggi>=REGOLE.raggi.maga-.01){ m.raggi=REGOLE.raggi.maga; m.liv=2; notes.push(`${m.nome} è una maga di livello 2, segno: ${SEGNI[m.segno]}`); } }
  const restano=R.mis.filter(q=>q.kind==='acciaio'&&!q.done&&!albaNelBosco(q,notes)); for(const q of R.mis) if(!restano.includes(q)) for(const id of [q.a,q.g]){ const m=byId(id); if(m&&m.stato==='missione') m.stato='castello'; } R.mis=restano; return notes;
}
function fearNight(){ const L=VILLAGES.filter(v=>R.inf[v.i]>REGOLE.paura.oltre&&!lunaFissa(v.i)); for(const v of L) addReb(v.i,REGOLE.paura.ribelli); return L.length?`Troppi mannari: ribelli +${REGOLE.paura.ribelli}% ${L.length===1?'a '+L[0].n:`in ${L.length} villaggi`}`:''; }

/* ---------- scelta della missione, sulla mappa ---------- */
function renderMission(){
  const box=$('missBox'), M=REGOLE.missione, pl=PLACES[sel]; box.replaceChildren(); box.classList.toggle('hidden',sel===HOME||(!R.team.some(isMaga)&&!R.mis.length)); if(sel===HOME) return;
  box.append(el('h3','','Missione delle maghe')); const P1=t=>box.append(el('p','',t)), on=R.mis.find(q=>q.to===sel&&!q.done&&q.kind!=='acciaio'), giro=R.mis.find(q=>q.to===sel&&!q.done&&q.kind==='acciaio');
  if(giro) P1(`${byId(giro.a)?.nome} e ${byId(giro.g)?.nome} girano per i boschi: tornano il ${fmtDate(fineGiro(giro),false)} alle 6. Costo: ${costoMis('acciaio')} ori al giorno.`);
  if(on) P1(`${byId(on.a)?.nome} e ${byId(on.g)?.nome} sono in cammino: arrivo alle ${fmtHour(on.h1)}.`);
  if(R.loc!==HOME){ if(!on) P1('Le missioni si decidono dal trono.'); return; } if(on) return;
  if(acciaioA(sel)) P1(`Qui ci sono ${acciaioA(sel)} kg di acciaio invisibile: Astra deve andare a prenderli.`); if(pl.forest&&R.acciaio.kg) P1(`Acciaio invisibile recuperato: ${R.acciaio.kg} kg.`);
  const inf=R.inf[sel], reb=pl.forest?0:R.v[sel].reb, canC=inf>M.puntiMin, canT=!pl.forest&&reb>=M.ribelliMin; canA=!pl.forest&&reb>0&&!lunaFissa(sel); if(!canC&&!canT&&!canA&&!pl.forest){ P1('Nessun ribelle da ascoltare, e meno di 5.000 punti mannari.'); return; }
  const A=freeMages(); if(!A.length){ P1('Serve una maga di livello 2 al castello.'); return; } if(!A.some(m=>m.id===misA)) misA=A[0].id; const a=byId(misA), W=freeWar(a); if(!W.some(m=>m.id===misG)) misG=W[0]?.id??null; const g=byId(misG);
  const chips=(L,cur,set)=>{ const d=el('div','chips'); d.append(...L.map(m=>{ const b=el('button','',m.nome+(m.liv>1?' '+GLIFI[m.segno]+'\uFE0E':'')); b.setAttribute('aria-pressed',m.id===cur); b.onclick=()=>{ set(m.id); renderPanel(); }; return b; })); box.append(d); };
  P1('Maga'); chips(A,misA,i=>{ misA=i; }); P1('Guerriero'); if(!g){ P1(a.sposo||a.fisso?`${byId(a.sposo||a.fisso)?.nome} non è al castello.`:'Nessun guerriero libero al castello.'); return; } chips(W,misG,i=>{ misG=i; });
  const km=dKm(CASTLE,pl), h=R.h+km/M.v, late=h>=REGOLE.alba, known=g.liv>1; P1(`${a.sposo?'Sposati. ':''}Punti missione: ${pairPts(a,g)} / ${M.nozze}, ${known?'+'+affinity(a,g):'+?'} al giorno.`); P1(late?'Troppo lontano: non arriverebbero prima dell\'alba.':`A piedi: ${km.toFixed(1).replace('.',',')} km, arrivo alle ${fmtHour(h)}.`);
  const act=(k,t,d,bad)=>{ const giorni=k==='acciaio'; const b=el('button','act'+(bad?' bad':'')); b.append(el('b','',t),el('span','',`${d}. Costo: ${costoMis(k)} ori${giorni?' al giorno':''}`)); b.disabled=late||(!giorni&&R.gold<costoMis(k)); b.onclick=()=>sendPair(k); box.append(b); };
  if(canA) act('ascolta','Ascolta i ribelli',`Ribelli ${signed(REGOLE.ascolta.ribelli)}%`); if(pl.forest&&!giro) act('acciaio','Gira per i boschi',`Una settimana: tornano il ${fmtDate(R.day+REGOLE.acciaio.notti,false)} alle 6. Dalla seconda notte, alle 24, la maga trova da ${REGOLE.acciaio.min} a ${REGOLE.acciaio.max} kg di acciaio invisibile. Astra va a prenderlo: karma +${REGOLE.acciaio.karma}`);
  if(canC){ if(pl.forest) act('curaBosco','Cura il bosco','Punti mannari dimezzati, nessun premio'); else { act('curaGratis','Cura gratis','Punti mannari dimezzati, karma +50, ribelli −10%'); act('curaOri','Cura per 10 ori','Punti mannari dimezzati'); } }
  if(canT){ act('tirRibelli','Schiaccia i ribelli','Ribelli −75%, karma −500',true); act('tirTassa','Tassa estrema','+100 ori, karma −1000',true); }
}
function drawPairs(t){ for(const q of R.mis){ const b=PLACES[q.to], k=q.dal<R.day?1:clamp((R.h-q.h0)/(q.h1-q.h0),0,1), x=lerp(CASTLE.x,b.x,k)+(k>=1?-24:0), y=lerp(CASTLE.y,b.y,k)+(k>=1?8:0), f=b.x>=CASTLE.x?1:-1; if(k<1){ ctx.strokeStyle='rgba(90,40,150,.8)'; ctx.lineWidth=2.4; ctx.setLineDash([2,7]); line(x,y,b.x,b.y); ctx.setLineDash([]); } glow(x,y-9,30,'190,150,255',.75); ctx.strokeStyle='#1a1630'; ctx.lineWidth=1; for(const [o,c,r] of [[-5,'#4a3a9a','#e4ecfb'],[6,'#8a4a34','#3a2418']]){ const s=k<1?Math.abs(Math.sin(t*7+o))*1.6:0; ctx.save(); ctx.translate(x+o*f,y-s); fillPoly([[-4.6,2],[-2.4,-10],[2.4,-10],[4.6,2]],c); ctx.stroke(); ctx.fillStyle='#e8c9b4'; ell(0,-13,2.9,3.2); ctx.fillStyle=r; ctx.beginPath(); ctx.arc(0,-14,3.4,Math.PI,TAU); ctx.fill(); ctx.restore(); } } }

/* ---------- nozze ---------- */
NAMES.maga=''; NAMES.sposo='';
function pairInfo(m,d){ // nel pannello della compagnia
  const maga=isMaga(m), N=REGOLE.missione.nozze;
  if(m.sposo){ const s=byId(m.sposo); if(!s) return; d.append(el('p','segno',`Spos${m.f?'ata':'ato'} con ${s.nome}. Nessuno può separarli.`),el('p','',`${m.cognome?`Famiglia ${m.cognome}. `:''}Casa: ${PLACES[m.casa]?.n}.${m.liv<3?' Livello 3 quando entrambi saranno al livello 2.':''}${m.stato==='viceregno'?'':' Possono governare un villaggio: sceglilo sulla mappa.'}`));
    if(!m.cognome){ const b=el('button','main','Scegli il cognome della famiglia'); b.onclick=()=>{ closeCrew(); runScene(maga?soloCognome(m,s):soloCognome(s,m)); }; d.append(b); } return; }
  if(maga&&puoAvereFisso(m)){ // si può cambiare quando si vuole: i punti missione di ogni coppia restano
    const L=candidatiFissi(m), via=m.stato==='missione'; d.append(el('h3','','Guerriero fisso')); if(!L.length) d.append(el('p','','Nessun guerriero disponibile.'));
    const box=el('div','chips'); box.append(...L.map(g=>{ const suo=m.fisso===g.id, n=pairPts(m,g), b=el('button','',g.nome+(n?` · ${n}`:'')); b.setAttribute('aria-pressed',suo); b.disabled=via||(suo&&!roomFor('guerriero')); b.onclick=()=>{ scegliFisso(m,suo?null:g); renderCrew(); }; return b; })); d.append(box);
    d.append(el('p','',`Chi scegli va in missione con lei e libera un posto fra gli 8 di Astra. Con ${N} punti missione possono sposarsi.`)); }
  const o=byId(maga?m.fisso:m.fissa); if(!o) return; const a=maga?m:o, g=maga?o:m, n=pairPts(a,g); if(!maga) d.append(el('p','segno',`Guerrier${m.f?'a fissa':'o fisso'} di ${a.nome}`)); d.append(el('p','lab',`Con ${o.nome}: ${n} / ${N} punti missione`));
  if(n>=N){ const b=el('button','main',`Celebra le nozze con ${o.nome}`); b.disabled=!possonoSposarsi(a,g)||a.stato!=='castello'||g.stato!=='castello'; b.onclick=()=>{ closeCrew(); runScene(wedding(a,g)); }; d.append(b); if(famiglie().length>=REGOLE.famiglie.max) d.append(el('p','','Ogni villaggio ospita già una famiglia.')); }
}
// Astra celebra, sceglie il cognome e la coppia va a vivere in un villaggio tutto suo
function* wedding(a,g){
  if(!possonoSposarsi(a,g)) return; if(!G.seated) sitDown(); G.fata=true; G.free=false; G.wed=[{m:a,x:2462},{m:g,x:2508}]; NAMES.maga=a.nome; NAMES.sposo=g.nome; seatUI(); yield wait(.7);
  yield say('maga','Abbiamo camminato sulla stessa strada, notte dopo notte. Vuoi sposarci tu, Astra?');
  standUp(); G.view={x:THRONE_X,z:1,g:.8}; P.f=-1; P.over=ASTRA.guard; yield wait(.5);
  yield say('astra','Vi chiedo una cosa sola. Tornerete sempre a casa insieme?');
  yield say('sposo','Sempre.'); yield say('maga','Sempre.');
  yield* chiediCognome(a,g); const casa=casaPer(a,g);
  P.over=ASTRA.raise; suono('luce'); yield say('astra',`Allora, davanti alla Luna, io vi unisco. Da stanotte siete la famiglia ${a.cognome}.`);
  sciogliFisso(a); a.sposo=g.id; g.sposo=a.id; a.casa=g.casa=casa; R.fenrir.nozze=true; const tre=livelloCoppia(a); save();
  G.flash=.3; G.rings.push({x:2485,y:GY-140,r:14,v:260,t:0,d:.9,flat:1}); for(let i=0;i<70;i++) G.parts.push({x:2485+rnd(-70,70),y:GY-90-rnd(0,150),vx:rnd(-30,30),vy:rnd(-50,10),g:30,t:0,d:rnd(1.2,2.8),r:rnd(3,7),c:pick(['255,225,160','255,170,190','200,225,255']),a:.9});
  yield say('sposo',`Da oggi nessuno ci manderà più in viaggio da soli. Casa nostra è a ${PLACES[casa].n}.`);
  const n=`La famiglia ${a.cognome} va a vivere a ${PLACES[casa].n}${tre?' e passa al livello 3':''}`; R.log.unshift({d:R.day,n:PLACES[casa].n,msg:`${a.nome} e ${g.nome} si sposano: nasce la famiglia ${a.cognome}`,bad:false}); R.log.length=Math.min(R.log.length,40);
  P.over=null; G.wed=null; G.fata=false; G.free=true; sitDown(); news(n); save(); seatUI();
}
const wedHead=w=>{ const q=G.wed?.[w==='maga'?0:1]; if(q) return [q.x,GY-78-134]; const f=w==='maga'&&magaInCampo(); return f?[f.x,GY-150]:null; };

/* ---------- raggi di luna per il karma di Astra ---------- */
const karmaRays=()=>raysTonight()*REGOLE.raggiAstra;
function moonBtn(){ const show=!!(R&&R.on&&!R.done&&LOC===HALL&&G.karma<0&&!G.wed&&!G.presa&&!G.oscuro), n=show?karmaRays():0, done=show&&R.luna===R.day, b=$('moonBtn'); b.classList.toggle('hidden',!show); if(!show) return; const s=done?'Raggi già raccolti':n?`Raccogli i raggi: karma +${n}`:'Luna nuova: nessun raggio'; if(b.textContent!==s) b.textContent=s; b.disabled=done||!n; }
function gatherRays(){ const n=karmaRays(); if(!R||!R.on||LOC!==HALL||G.mode!=='play'||mapOpen||talk||G.presa||G.oscuro||G.karma>=0||R.luna===R.day||!n) return; R.luna=R.day; G.beamT=2.4; for(let i=0;i<60;i++) G.parts.push({x:P.x+rnd(-60,60),y:P.y-rnd(150,420),vx:rnd(-12,12),vy:rnd(70,170),g:0,t:0,d:rnd(1,2.2),r:rnd(3,7),c:'205,225,255',a:.9}); addKarma(n,'La luna alleggerisce il cuore di Astra'); save(); }
function drawMoonbeam(dt){ if(!(G.beamT>0)) return; G.beamT-=dt; const a=Math.sin(clamp(G.beamT/2.4,0,1)*Math.PI); ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle=lin(0,P.y-560,0,P.y,`rgba(170,205,255,${.42*a})`,`rgba(170,205,255,${.08*a})`); fillPoly([[P.x-120,P.y-600],[P.x-20,P.y-600],[P.x+85,P.y+4],[P.x-75,P.y+4]]); ctx.restore(); glow(P.x,P.y-60,130,'180,210,255',.6*a); }
$('moonBtn').onclick=()=>{ $('moonBtn').blur(); gatherRays(); };


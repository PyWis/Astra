/* =========================================================
   LUCE E OMBRA — le magie cambiano con il karma di Astra
   ombra  · karma sotto −1000: sfera oscura, cerchio oscuro e raggio oscuro (tasto tenuto premuto)
   luce   · karma sopra +1000: tiro più forte, cerchio che libera cuccioli e mannari di livello 1
   aure   · sotto −2000 i morsi tornano indietro; sopra +2000 si può chiamare una fata al castello
   FIELD.carica = {i: magia, t: secondi, C: soglie} · FIELD.oscuro = {t: secondi rimasti, batti}
   ========================================================= */
Object.assign(REGOLE,{
  oscura:{soglia:-1000,sfera:{bersagli:2,danno:.6},cerchio:{carica:1,durata:30,ogni:1,danno:[18,35],karma:-1},tiro:{carica:1,danno:3}},
  luce:{soglia:1000,tiro:1.25,cerchio:{cariche:[2,5],vita:{0:10,1:50}}},   // vita: costo per ogni cucciolo e per ogni mannaro di livello 1
  aura:{soglia:2000,riflesso:.25,fata:-500}});
const inOmbra=()=>G.karma<REGOLE.oscura.soglia, inLuce=()=>G.karma>REGOLE.luce.soglia;
const auraOscura=()=>G.karma<-REGOLE.aura.soglia, auraChiara=()=>G.karma>REGOLE.aura.soglia;
const caricheDi=i=>inOmbra()?(i===1?[REGOLE.oscura.cerchio.carica]:i===2?[REGOLE.oscura.tiro.carica]:null):inLuce()&&i===1?REGOLE.luce.cerchio.cariche:null;

/* ---------- tasto premuto, tenuto, lasciato ---------- */
// se la magia non ha una versione caricata parte subito; altrimenti parte quando si lascia il tasto o a carica piena
function premi(i){ const C=caricheDi(i), F=FIELD; if(!C){ cast(i); return; } if(!puoMuoversi()||F.cd[i]>0||F.carica) return; F.carica={i,t:0,C}; suono('carica'); }
function lascia(i){ const q=FIELD&&FIELD.carica; if(!q||q.i!==i) return; FIELD.carica=null; if(!puoMuoversi()) return; const liv=q.C.filter(s=>q.t>=s).length; if(liv) scatena(i,liv); else cast(i); }
function annullaCarica(){ if(FIELD) FIELD.carica=null; }
function scatena(i,liv){
  if(i===2){ cast(2,false,REGOLE.oscura.tiro.danno); return; }
  if(inOmbra()){ const C=REGOLE.oscura.cerchio; FIELD.oscuro={t:C.durata,batti:0}; FIELD.cd[1]=C.durata+REGOLE.armi[1].ric; pose(ASTRA.raise,.5); shake(9); G.rings.push({x:P.x,y:GY-20,r:30,v:700,t:0,d:.45,flat:.35}); suono('cerchioOscuro'); return; }
  purifica(liv);
}
function updateMagie(dt){
  const F=FIELD, q=F.carica; if(q){ if(!puoMuoversi()) F.carica=null; else { const n=q.C.filter(s=>q.t>=s).length; q.t+=dt; const m=q.C.filter(s=>q.t>=s).length; if(m>=q.C.length){ F.carica=null; scatena(q.i,m); } else if(m>n) suono('pronto'); } }
  const o=F.oscuro; if(!o||F.meet||P.down) return; const C=REGOLE.oscura.cerchio; o.t-=dt; o.batti-=dt;
  if(o.batti<=0){ o.batti+=C.ogni; let n=0; for(const f of F.foes.slice()) if(Math.abs(f.x-P.x)<REGOLE.armi[1].raggio+20&&!f.rifugio&&f.st!=='vinto'){ hit(f,rint(...C.danno),0,true); n++; } if(n) suono('battito'); }
  if(o.t<=0) F.oscuro=null;
}
// il prezzo del cerchio oscuro: ogni uccisione mentre è attivo
function prezzoOscuro(f){ if(!FIELD.oscuro) return; const k=REGOLE.oscura.cerchio.karma; G.karma+=k; updateHUD(); float(f.x,GY-190,`karma −${-k}`,'#c3a6ff'); }

/* ---------- il cerchio di luce ---------- */
// chi si può liberare: prima i cuccioli e poi, con la carica lunga, i mannari di livello 1; i più vicini per primi.
// il prezzo si paga in vita, ma ad Astra ne resta sempre almeno 1
function daPurificare(liv){ return FIELD.foes.filter(f=>f.l<liv&&f.tipo!=='capo').sort((a,b)=>a.l-b.l||Math.abs(a.x-P.x)-Math.abs(b.x-P.x)); }
const prezzoLuce=L=>L.reduce((s,f)=>s+REGOLE.luce.cerchio.vita[f.l],0);
function purifica(liv){
  const F=FIELD, L=daPurificare(liv); if(!L.length){ cast(1); return; }
  const via=[]; let c=0; for(const f of L){ const k=REGOLE.luce.cerchio.vita[f.l]; if(G.vita-c-k<1) break; c+=k; via.push(f); }
  if(!via.length){ news('Astra non ha abbastanza vita per il cerchio di luce',true); return; }
  G.vita-=c; F.cd[1]=REGOLE.armi[1].ric; float(P.x,P.y-135,`−${c} vita`,'#ffe9a8'); pose(ASTRA.raise,.7); G.flash=.6; shake(9); G.circle={x:P.x,k:0,a:1,R:REGOLE.armi[1].raggio,t:0}; for(const v of [700,1300]) G.rings.push({x:P.x,y:GY-20,r:30,v,t:0,d:.9,flat:.35}); suono('luce'); updateHUD();
  for(const f of via){ const n=F.beasts.length; freeFoe(f); const b=F.beasts[n]; if(b&&b.k==='wolf') b.t=b.calm=.01; } // la luce calma anche i lupi
  if(via.length<L.length) news(`La vita di Astra non basta per tutti: ne restano ${L.length-via.length}`,true); save();
}

/* ---------- aura oscura: chi morde si ferisce ---------- */
function rifletti(by,d){ if(!auraOscura()||P.down||!FIELD.foes.includes(by)) return; const n=Math.max(1,Math.round(d*REGOLE.aura.riflesso)); suono('riflesso',by.x); hit(by,n,0,true); }

/* ---------- le fate al castello ---------- */
const sulTrono=()=>!!(R&&R.on&&!R.done&&R.loc===HOME&&LOC===HALL&&G.seated&&!R.trip&&!mapOpen&&!talk&&!choosing&&!scene&&!G.wed&&!G.presa&&!G.fata&&G.mode==='play');
const pozionePossibile=()=>REGOLE.pozioni.some((p,i)=>R.gold>=p.ori&&R.poz[i]<p.max);
function fataBtn(){ const show=!!(R&&R.on&&!R.done&&LOC===HALL&&auraChiara()&&!G.wed&&!G.presa&&!G.fata), b=$('fataBtn'); b.classList.toggle('hidden',!show); if(!show) return; const ok=pozionePossibile(), s=ok?'Richiama una fata':'Nessuna pozione da comprare: servono ori o posto nella borsa'; if(b.textContent!==s) b.textContent=s; b.disabled=!ok||!G.seated; }
function chiamaFata(){ if(sulTrono()&&auraChiara()&&pozionePossibile()) runScene(fataAlCastello(rint(0,5),fataVende)); }
function* fataVende(Z){
  yield say('spirito','Ho sentito la tua luce fin dal bosco, Astra. Eccomi.');
  const n=yield* shop(Z,REGOLE.aura.fata); if(!n){ addKarma(REGOLE.aura.fata,`${Z.n} è venuta per nulla`); yield say('spirito','Tanta strada per niente. Il bosco se ne ricorderà.'); }
}
// una fata appare accanto al trono, fa la sua parte (scena) e se ne va
function* fataAlCastello(i,scena){
  const Z=SIGNORE[i]; G.fata=true; G.free=false; keys={}; NAMES.spirito=`${Z.n}, dalle ${Z.da}`; seatUI(); yield wait(.3);
  const s=G.spirito={Z,x:2488,f:1,a:0,t:0}; scintille(s); suono('fata'); yield tween(1,k=>{ s.a=k; }); yield wait(.2);
  yield* scena(Z);
  save(); yield tween(1.1,q=>{ s.a=1-q; }); G.spirito=null; G.fata=false; G.free=true; G.view={x:THRONE_X,z:1,g:.8}; seatUI();
}

/* ---------- le fate ricordano i collari ---------- */
const collariMancanti=()=>Object.keys(CAPIBRANCO).filter(r=>!R.collari[r]);
const ricordoDovuto=()=>R.day>=REGOLE.capobranco.dalGiorno-1&&collariMancanti().length>0&&R.day-(R.ricordo??-99)>=REGOLE.capobranco.ricordo;
const RICORDI=[
  ['Sei capibranco, sei collari, Astra. Ti servono tutti.','Li porterò via uno per uno.'],
  ['Non uccidere i capibranco: la morte li trattiene solo fino alla luna piena. Il collare, invece, resta tuo.','Allora prenderò i collari.'],
  ['Stanotte il vento portava un tintinnio di ferro. Finché portano quei collari, la valle non avrà pace.','Lo sento anch\'io.'],
  ['Il capobranco esce solo dove i mannari sono tanti. Cercalo lì, e togligli il collare.','So dove cercare.']];
function* parlaCollari(){ const L=collariMancanti(), D=pick(RICORDI); R.ricordo=R.day; if(!L.length) return; yield say('spirito',D[0]); yield say('spirito',L.length===1?`Te ne manca uno solo: quello di ${CAPIBRANCO[L[0]]}.`:`Te ne mancano ${L.length}: ${L.map(r=>CAPIBRANCO[r]).join(', ')}.`); yield say('astra',D[1]); }
function controllaRicordo(){ if(!sulTrono()||G.dawn>0||!ricordoDovuto()) return false; runScene(fataAlCastello(rint(0,5),parlaCollari)); return true; }

/* ---------- disegno ---------- */
function drawAura(t){ // attorno ad Astra, dietro di lei
  if(!R||!R.on||P.down) return; const d=auraOscura(), l=auraChiara(); if(!d&&!l) return; const c=d?'120,50,210':'255,215,130', y=P.y-60;
  glow(P.x,y,120+8*Math.sin(t*2.4),c,l?.8:.5,130); glow(P.x,P.y,85,c,l?.7:.45,16);
  for(let i=0;i<9;i++){ const q=(t*(d?.55:.35)+i/9)%1, a=i*2.4+t*.8; glow(P.x+Math.cos(a)*(46-q*16),P.y-q*150,(d?11:9)*(1-q*.5),d?'150,70,235':'255,235,175',.85*Math.sin(q*Math.PI)); }
}
function drawMagie(t){
  const F=FIELD, o=F.oscuro, q=F.carica, Rg=REGOLE.armi[1].raggio;
  if(o){ const a=o.t<4?.45+.55*Math.abs(Math.sin(o.t*5)):1, b=clamp(o.batti/REGOLE.oscura.cerchio.ogni,0,1); glow(P.x,GY,Rg*1.15,'110,40,200',.6*a,60); ctx.save(); ctx.translate(P.x,GY); ctx.scale(1,.2); ctx.strokeStyle=`rgba(190,130,255,${.85*a})`; ctx.lineWidth=5; for(const r of [Rg,Rg*.86,Rg*(1-b)]){ ctx.beginPath(); ctx.arc(0,0,Math.max(1,r),0,TAU); ctx.stroke(); } ctx.rotate(t*.7); poly(Array.from({length:5},(_,i)=>{ const z=i*2*TAU/5; return [Math.cos(z)*Rg*.86,Math.sin(z)*Rg*.86]; })); ctx.stroke(); ctx.restore(); }
  if(!q) return; const max=q.C[q.C.length-1], buio=inOmbra(), c=buio?'165,95,255':'255,220,140', y=P.y-62; glow(P.x,y,50+50*q.t/max,c,.7);
  ctx.lineWidth=6; ctx.strokeStyle='rgba(8,8,18,.6)'; ctx.beginPath(); ctx.arc(P.x,y,72,0,TAU); ctx.stroke(); ctx.strokeStyle=`rgb(${c})`; ctx.beginPath(); ctx.arc(P.x,y,72,-Math.PI/2,-Math.PI/2+TAU*clamp(q.t/max,0,1)); ctx.stroke();
  for(const s of q.C){ if(s===max) continue; const a=-Math.PI/2+TAU*s/max; ctx.fillStyle='#fff6dc'; ell(P.x+Math.cos(a)*72,y+Math.sin(a)*72,5,5); }
  if(!buio){ const liv=q.t>=q.C[0]?2:1, L=daPurificare(liv), s=`${liv===1?'Cuccioli':'Cuccioli e livello 1'}: ${L.length} · −${prezzoLuce(L)} vita`; ctx.font='700 19px "Cormorant Garamond",Georgia,serif'; ctx.textAlign='center'; ctx.lineWidth=4; ctx.strokeStyle='rgba(6,8,16,.85)'; ctx.strokeText(s,P.x,y-88); ctx.fillStyle='#ffe9a8'; ctx.fillText(s,P.x,y-88); }
}
// una riga sotto il nome della magia dice che cosa cambia
function notaMagia(i){ const O=REGOLE.oscura, L=REGOLE.luce; if(inOmbra()) return i===0?'oscura, ×2':i===1?(FIELD.oscuro?`oscuro ${Math.ceil(FIELD.oscuro.t)} s`:`tieni ${O.cerchio.carica} s`):i===2?`tieni ${O.tiro.carica} s`:''; if(inLuce()) return i===1?`tieni ${L.cerchio.cariche.join(' o ')} s`:i===2?'+25%':''; return ''; }
$('fataBtn').onclick=()=>{ $('fataBtn').blur(); chiamaFata(); };

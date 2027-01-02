/* =========================================================
   ACCIAIO INVISIBILE — la missione «Gira per i boschi»
   Dura 7 notti: la prima serve per arrivare, nelle altre sei a mezzanotte la maga trova acciaio. Si paga ogni giorno e si torna alle 6.
   La maga lascia l'acciaio nel bosco: resta lì finché Astra non va a prenderlo di persona.
   R.acciaio = {kg: acciaio già recuperato, boschi: {luogo: kg che aspettano}}
   ========================================================= */
Object.assign(REGOLE,{acciaio:{min:2,max:10,karma:10,notti:7,ora:24}});   // kg trovati ogni notte alle 24; karma a ogni recupero, qualunque sia il peso
const nuovoAcciaio=()=>({kg:0,boschi:{}}), acciaioA=i=>R.acciaio.boschi[i]||0, acciaioX=()=>Math.round(LOC.w*.6);
function trovaAcciaio(i){ const A=REGOLE.acciaio, kg=A.min+Math.floor(Math.random()*(A.max-A.min+1)); R.acciaio.boschi[i]=acciaioA(i)+kg; return kg; }
// q = missione 'acciaio': q.dal è la notte della partenza, q.prod l'ultima notte in cui la maga ha trovato qualcosa
const fineGiro=q=>q.dal+REGOLE.acciaio.notti, giroFinito=q=>R.day+1>=fineGiro(q);   // da chiamare all'alba, prima che il giorno cambi
function nottataNelBosco(q,all){
  q.dal??=R.day; if(R.day<=q.dal||q.prod===R.day||(!all&&R.h<REGOLE.acciaio.ora)) return; q.prod=R.day; const a=byId(q.a), n=PLACES[q.to].n; if(!a||!byId(q.g)) return; const kg=trovaAcciaio(q.to), s=`${a.nome} ha trovato ${kg} kg di acciaio invisibile, in tutto ${acciaioA(q.to)}`;
  R.log.unshift({d:R.day,n,msg:s,bad:false}); R.log.length=Math.min(R.log.length,40); news(`${n}: ${s}`); save(); renderPanel();
}
// all'alba: i punti della coppia, poi un altro giorno da pagare oppure il ritorno. true = la coppia è tornata
function albaNelBosco(q,notes){
  const a=byId(q.a), g=byId(q.g); if(a&&g) notes.push(...puntiCoppia(a,g)); if(!a||!g||giroFinito(q)){ if(g&&g.liv<2) g.conMaghe=(g.conMaghe||0)+1; if(a&&g){ notes.push(`${a.nome} e ${g.nome} tornano da ${PLACES[q.to].n}`); checkLevel(g); } return true; }
  pay(costoMis('acciaio')); notes.push(`Gira per i boschi: −${costoMis('acciaio')} ori`); return false;
}
const avvisoAcciaio=()=>acciaioA(R.loc)?` · ${acciaioA(R.loc)} kg di acciaio invisibile da recuperare`:'';
function updateAcciaio(){
  const kg=LOC===HALL||!FIELD?0:acciaioA(R.loc), x=kg&&acciaioX(); if(!kg||P.down||!G.free||scene||Math.abs(P.x-x)>55) return;
  delete R.acciaio.boschi[R.loc]; R.acciaio.kg+=kg; suono('parata',x); G.rings.push({x,y:GY-20,r:10,v:200,t:0,d:.7,flat:1});
  for(let i=0;i<26;i++) G.parts.push({x:x+rnd(-45,45),y:GY-rnd(5,60),vx:rnd(-20,20),vy:rnd(-90,-25),g:20,t:0,d:rnd(.7,1.5),r:rnd(2,5),c:'205,235,255',a:.9});
  addKarma(REGOLE.acciaio.karma,`${kg} kg di acciaio invisibile`); save();
}

/* ---------- disegno: quasi trasparente, lo tradiscono i riflessi ---------- */
function drawAcciaio(t){
  const kg=LOC===HALL?0:acciaioA(R.loc); if(!kg) return; const x=acciaioX(); if(Math.abs(x-G.cam.x)>halfW()+120) return;
  const L=[[-34,0],[2,0],[-16,-15]]; glow(x,GY-18,80,'170,220,255',.28+.1*Math.sin(t*2));
  L.forEach(([dx,dy],i)=>{ const a=x+dx, y=GY+dy+4, s=(t*.5+i*.33)%1; ctx.save(); ctx.beginPath(); ctx.moveTo(a,y); ctx.lineTo(a+6,y-13); ctx.lineTo(a+30,y-13); ctx.lineTo(a+36,y); ctx.closePath(); ctx.fillStyle='rgba(190,225,255,.13)'; ctx.fill(); ctx.strokeStyle='rgba(215,238,255,.6)'; ctx.lineWidth=1.4; ctx.stroke(); ctx.clip(); ctx.strokeStyle='rgba(255,255,255,.75)'; ctx.lineWidth=4; line(a-12+s*60,y+2,a-4+s*60,y-15); ctx.restore(); });
  ctx.font='700 17px "Cormorant Garamond",Georgia,serif'; ctx.textAlign='center'; ctx.fillStyle='rgba(215,238,255,.9)'; ctx.fillText(`Acciaio invisibile · ${kg} kg`,x,GY-52+Math.sin(t*2)*2);
}
function segnaAcciaio(t){ ctx.font='700 16px "Cormorant Garamond",Georgia,serif'; for(const i in R.acciaio.boschi){ const v=PLACES[i]; glow(v.x,v.y+22,30,'190,230,255',.45+.15*Math.sin(t*3),22); halo(`${acciaioA(i)} kg di acciaio`,v.x,v.y+26,'#1d4560',5); } }

/* ---------- il tesoro: un forziere nel corridoio, accanto al trono, con i kg disponibili al castello ---------- */
const FORZIERE={x:2232,per:20,max:9};   // un lingotto ogni 20 kg, fino a 9
const lingottiNelTesoro=()=>R.acciaio.kg>0?clamp(Math.ceil(R.acciaio.kg/FORZIERE.per),1,FORZIERE.max):0;
function paintForziere(n){ // origine: centro in basso
  const legno=(a,b)=>lin(0,a,0,b,'#7a4d2a','#3d2414'), oro='#d9b469', bande=(y,h)=>{ ctx.fillStyle=oro; for(const x of [-42,-4,34]) ctx.fillRect(x,y,8,h); };
  ctx.fillStyle='rgba(0,0,0,.45)'; ell(0,2,58,7); ctx.fillStyle=legno(-84,-46); ctx.beginPath(); ctx.moveTo(-48,-44); ctx.lineTo(-44,-76); ctx.quadraticCurveTo(0,-92,44,-76); ctx.lineTo(48,-44); ctx.fill(); ctx.fillStyle='#1c1019'; ctx.beginPath(); ctx.moveTo(-42,-44); ctx.lineTo(-38,-71); ctx.quadraticCurveTo(0,-84,38,-71); ctx.lineTo(42,-44); ctx.fill(); ctx.strokeStyle=oro; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(-48,-44); ctx.lineTo(-44,-76); ctx.quadraticCurveTo(0,-92,44,-76); ctx.lineTo(48,-44); ctx.stroke();
  for(let i=0;i<n;i++){ const fila=i<4?0:i<7?1:2, q=[4,3,2][fila], k=i-[0,4,7][fila], x=(k-(q-1)/2)*20, y=-36-fila*11; ctx.beginPath(); ctx.moveTo(x-12,y); ctx.lineTo(x-8,y-11); ctx.lineTo(x+8,y-11); ctx.lineTo(x+12,y); ctx.closePath(); ctx.fillStyle=lin(0,y-11,0,y,'rgba(232,246,255,.75)','rgba(130,180,225,.45)'); ctx.fill(); ctx.strokeStyle='rgba(235,247,255,.95)'; ctx.lineWidth=1.2; ctx.stroke(); }
  ctx.fillStyle=legno(-44,0); ctx.beginPath(); ctx.roundRect(-50,-42,100,42,3); ctx.fill(); ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=1.2; line(-49,-28,49,-28); line(-49,-14,49,-14); bande(-42,42); ctx.fillStyle=oro; ctx.fillRect(-50,-44,100,5); ctx.fillStyle='#f0d490'; ctx.beginPath(); ctx.roundRect(-9,-36,18,18,3); ctx.fill(); ctx.fillStyle='#2a1a10'; ell(0,-29,2.6,2.6); ctx.fillRect(-1.2,-29,2.4,7);
}
function drawForziere(t){
  if(!R||!R.on) return; const n=lingottiNelTesoro(), x=FORZIERE.x; if(Math.abs(x-G.cam.x)>halfW()+120) return; if(n) glow(x,GY-62,80,'170,220,255',.3+.1*Math.sin(t*1.8)); sprite('forziere'+n,x,GY-3,124,104,62,96,()=>paintForziere(n));
  const s=`${R.acciaio.kg.toLocaleString('it-IT')} kg`; ctx.textAlign='center'; ctx.fillStyle='rgba(8,12,24,.82)'; ctx.beginPath(); ctx.roundRect(x-58,GY-140,116,40,5); ctx.fill(); ctx.strokeStyle='rgba(232,201,122,.55)'; ctx.lineWidth=1.2; ctx.stroke(); ctx.font='700 13px "Cormorant Garamond",Georgia,serif'; ctx.fillStyle='#cfe6fb'; ctx.fillText('Acciaio invisibile',x,GY-125); ctx.font='700 18px "Cormorant Garamond",Georgia,serif'; ctx.fillStyle='#f0d48a'; ctx.fillText(s,x,GY-106);
}

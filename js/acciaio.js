/* =========================================================
   ACCIAIO INVISIBILE — la missione «Gira per i boschi»
   La maga lo trova e lo lascia nel bosco: resta lì finché Astra non va a prenderlo di persona.
   R.acciaio = {kg: acciaio già recuperato, boschi: {luogo: kg che aspettano}}
   ========================================================= */
Object.assign(REGOLE,{acciaio:{min:2,max:10,karma:10}});   // kg trovati a ogni missione; karma a ogni recupero, qualunque sia il peso
const nuovoAcciaio=()=>({kg:0,boschi:{}}), acciaioA=i=>R.acciaio.boschi[i]||0, acciaioX=()=>Math.round(LOC.w*.6);
function trovaAcciaio(i){ const A=REGOLE.acciaio, kg=A.min+Math.floor(Math.random()*(A.max-A.min+1)); R.acciaio.boschi[i]=acciaioA(i)+kg; return kg; }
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

/* =========================================================
   LA BACHECA DEI COLLARI — nella sala del trono, tra la colonna e la porta
   Sei posti, uno per capobranco. Quando Astra torna sul trono, ogni collare nuovo vola al suo posto.
   R.appesi[regione] = collare già nella bacheca · G.volo = {r, k} il collare in volo
   ========================================================= */
const BACHECA={x:2911,y:262,w:120,h:204}, ORDINE=Object.keys(CAPIBRANCO);
const postoCollare=r=>{ const i=ORDINE.indexOf(r); return [BACHECA.x+(i%2?27:-27),BACHECA.y+55+(i>>1)*53]; };
const daAppendere=()=>ORDINE.filter(r=>R.collari[r]&&!R.appesi[r]);
function controllaBacheca(){ if(!sulTrono()||G.dawn>0||!daAppendere().length) return false; runScene(appendi()); return true; }
function* appendi(){
  G.fata=true; G.free=false; keys={}; seatUI(); G.view={x:2790,z:1,g:.8}; yield wait(.7);   // G.fata ferma il tempo e i comandi, come con le fate
  for(const r of daAppendere()){
    G.volo={r,k:0}; suono('luce'); yield tween(1.1,k=>{ G.volo.k=k; }); G.volo=null; R.appesi[r]=1; save();
    const [x,y]=postoCollare(r); suono('parata'); for(let i=0;i<16;i++) G.parts.push({x,y,vx:rnd(-90,90),vy:rnd(-110,40),g:160,t:0,d:rnd(.4,.9),r:rnd(1.5,3.5),c:'255,215,130',a:.9});
    news(`Il collare di ${CAPIBRANCO[r]} è nella bacheca: ${Object.keys(R.appesi).length} su 6`); yield wait(.55);
  }
  yield wait(.5); G.fata=false; G.free=true; G.view={x:THRONE_X,z:1,g:.8}; seatUI();
}

function paintCollare(r){ // centro in 0, largo circa 38: cuoio, borchie e una pietra del colore della terra
  const giro=(w,c)=>{ ctx.lineWidth=w; ctx.strokeStyle=c; ctx.beginPath(); ctx.ellipse(0,-3,16,10,0,0,TAU); ctx.stroke(); };
  giro(8,'#140c08'); giro(6,'#6d4d1a'); giro(3.4,'#e0bd72'); giro(1,'#fff1c4');
  for(let i=0;i<7;i++){ const a=Math.PI*(i+.5)/7, c=Math.cos(a), s=Math.sin(a), x=c*18, y=-3+s*12; fillPoly([[x-s*2.4,y+c*2.4],[x+c*5,y+s*5],[x+s*2.4,y-c*2.4]],'#dfe7f2'); }
  ctx.fillStyle='#6d4d1a'; ell(0,10,6.4,6.4); ctx.fillStyle='#f0cd7c'; ell(0,10,5.2,5.2); ctx.fillStyle=REGIONS[r].c; ell(0,10,3.8,3.8); ctx.fillStyle='rgba(255,255,255,.75)'; ell(-1.2,8.7,1.1,1.1);
}
function paintBacheca(){ // origine: centro in alto
  const {w,h}=BACHECA, oro=lin(-w/2,0,w/2,0,'#6b4d22','#e0bd72','#a57c3a','#f0d490','#5f431d');
  ctx.fillStyle='rgba(0,0,0,.45)'; ctx.fillRect(-w/2+4,6,w,h); ctx.fillStyle=oro; ctx.fillRect(-w/2,0,w,h); ctx.fillStyle='#2a1a10'; ctx.fillRect(-w/2+4,4,w-8,h-8);
  ctx.fillStyle=lin(0,8,0,h,'#5c121a','#3a0c13'); ctx.fillRect(-w/2+7,7,w-14,h-14); ctx.fillStyle=oro; fillPoly([[-24,0],[0,-15],[24,0]]); ctx.fillStyle='#12203a'; ell(0,-4,5.4,5.4); ctx.fillStyle='#eaf2ff'; crescent(-.5,-4,3.8);
  ctx.textAlign='center'; ctx.font='700 11px "Cormorant Garamond",Georgia,serif'; ctx.fillStyle='#f0d490'; ctx.fillText('I sei collari',0,22);
  for(const r of ORDINE){ const [X,Y]=postoCollare(r), x=X-BACHECA.x, y=Y-BACHECA.y, c=!!R?.appesi[r];
    ctx.fillStyle='rgba(12,2,5,.5)'; ctx.beginPath(); ctx.roundRect(x-25,y-22,50,48,4); ctx.fill(); ctx.fillStyle='#b9c3d6'; ell(x,y-17,1.8,1.8);
    if(c){ ctx.save(); ctx.translate(x,y-2); paintCollare(r); ctx.restore(); } else { ctx.strokeStyle='rgba(240,212,144,.28)'; ctx.lineWidth=1.3; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.ellipse(x,y-5,16,10,0,0,TAU); ctx.stroke(); ctx.setLineDash([]); }
    ctx.font='700 9px "Cormorant Garamond",Georgia,serif'; ctx.fillStyle=c?'#ffe9a8':'rgba(240,212,144,.5)'; ctx.fillText(CAPIBRANCO[r],x,y+23); }
}
function drawBacheca(t){
  const B=BACHECA, L=R?ORDINE.filter(r=>R.appesi[r]):[]; sprite('bacheca'+L.join(),B.x,B.y,B.w+12,B.h+28,B.w/2+4,18,paintBacheca);
  for(const r of L){ const [x,y]=postoCollare(r); glow(x,y+6,18,'255,215,130',.16+.08*Math.sin(t*1.6+x+y)); }
}
function drawVolo(){ // il collare in volo dalle mani di Astra
  const v=G.volo; if(!v) return; const k=ease(v.k), [x1,y1]=postoCollare(v.r), x0=P.x-20, y0=P.y-70, x=lerp(x0,x1,k), y=lerp(y0,y1-2,k)-Math.sin(k*Math.PI)*90, s=1+Math.sin(k*Math.PI)*.7;
  glow(x,y,46*s,'255,215,130',.7); ctx.save(); ctx.translate(x,y); ctx.scale(s,s); paintCollare(v.r); ctx.restore();
}

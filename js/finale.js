/* =========================================================
   IL FINALE DEI COLLARI — provvisorio, in attesa della fase 3
   Con tutti e sei i collari, appena Astra è sul trono, parte la scena: una volta sola per regno.
   Dopo si può continuare a regnare. R.finale = già visto
   ========================================================= */
const DIETRO=['news','mapBtn','moonBtn','fataBtn','ringBtn','opereBtn','crewBtn','lookBtn','pauseBtn','touch'];
function controllaFinale(){ if(!sulTrono()||G.dawn>0||R.finale||collariMancanti().length) return false; runScene(finaleCollari()); return true; }
function* finaleCollari(){
  yield* fataAlCastello(rint(0,5),function*(){
    yield say('spirito','Sei collari. Prima di te nessuno li aveva riuniti.');
    G.collari=0; suono('luce'); G.flash=.4; yield tween(1.8,k=>{ G.collari=k; });
    yield say('astra','Pesano meno di quanto credessi.');
    yield say('spirito',G.karma<0?'Li hai presi con mani scure, ma li hai presi. Stanotte la valle dorme.':'Stanotte la valle dorme, e per una volta nessuno chiude le finestre.');
    yield say('spirito','Ma qualcuno quei collari li aveva stretti, Astra. E adesso conosce il tuo nome.');
  });
  R.finale=true; save(); G.mode='end'; keys={}; suono('vittoria'); $('toast').className=''; for(const i of DIETRO) $(i).classList.add('hidden');
  $('fTxt').textContent=G.karma<0?'Astra ha tolto i collari a tutti e sei i capibranco. Nei villaggi la ringraziano a bassa voce, e abbassano gli occhi quando passa.':'Astra ha tolto i collari a tutti e sei i capibranco. Nei villaggi raccontano la sua storia ai bambini, e nessuno la chiama più padrona dei lupi.';
  $('fG').textContent=R.day+1; $('fK').textContent=signed(G.karma); $('fR').textContent=avgReb()+'%'; $('finale').classList.remove('hidden'); $('fCont').focus();
}
function drawCollari(t){ // i sei collari girano attorno ad Astra
  if(!(G.collari>0)) return; const k=ease(G.collari);
  for(let i=0;i<6;i++){ const a=i*TAU/6+t*.6, x=P.x+Math.cos(a)*105*k, y=P.y-75-Math.sin(a)*70*k; glow(x,y,34,'255,215,130',.7*k); ctx.globalAlpha=k; ctx.lineWidth=5; ctx.strokeStyle='#6d4d1a'; ctx.beginPath(); ctx.ellipse(x,y,14,8,0,0,TAU); ctx.stroke(); ctx.lineWidth=2.6; ctx.strokeStyle='#f0cd7c'; ctx.stroke(); ctx.fillStyle='#fff1c4'; ell(x,y+9,3,3.4); ctx.globalAlpha=1; }
}
$('fCont').onclick=()=>{ $('finale').classList.add('hidden'); G.collari=0; G.mode='play'; $('fCont').blur(); $('pauseBtn').classList.remove('hidden'); $('touch').classList.toggle('hidden',!IS_TOUCH); actKey=null; seatUI(); };
$('fNuova').onclick=()=>start(false);

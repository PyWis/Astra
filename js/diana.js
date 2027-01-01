/* =========================================================
   DIANA — la seconda missione di Fenrir
   Dopo il primo matrimonio, quando la prima missione è finita, Diana appare accanto al trono.
   È la madre di Astra: lo stesso volto, capelli bianchi, una falce di luna sulla fronte e un arco.
   R.fenrir.nozze = Astra ha celebrato un matrimonio · R.fenrir.missione = 2 dopo la visita di Diana
   ========================================================= */
NAMES.diana='Diana';
const DIANA_X=2486, POSA_DIANA={lean:.02,hip:-30.8,L:[[-.14,.1],[.16,.14]],A:[[.02,.25],[.5,.55]]};
const missione2=()=>R?.fenrir?.missione===2;
function controllaDiana(){ if(!sulTrono()||G.dawn>0||faseFenrir()!==5||!R.fenrir.nozze||missione2()) return false; runScene(visitaDiana()); return true; }
function* visitaDiana(){
  G.fata=true; G.free=false; keys={}; seatUI(); yield wait(1);
  const d=G.diana={x:DIANA_X,a:0}; suono('luce'); G.flash=.35; G.rings.push({x:d.x,y:GY-140,r:14,v:240,t:0,d:.9,flat:1}); yield tween(1.2,k=>{ d.a=k; }); yield wait(.4);
  yield say('diana','Le nozze degli altri ti riescono bene, Astra.');
  yield say('astra','Madre. Sei scesa dalla Luna per dirmi questo?');
  yield say('diana','Sono scesa per una domanda. Quando si sposerà mia figlia?');
  yield say('astra','Prima devo liberare il mio amore dal dominio di mia sorella.');
  yield say('diana','Fenrir. Hai sempre scelto la strada più lunga.');
  yield say('astra','È quella che porta da lui.');
  R.fenrir.missione=2; save(); suono('fata'); yield tween(1.1,k=>{ d.a=1-k; }); G.diana=null; G.fata=false; G.free=true; G.view={x:THRONE_X,z:1,g:.8}; seatUI();
  news('Fenrir, missione 2: libera il tuo amore dal dominio di Ecate');
}
const dianaTesta=()=>G.diana?[G.diana.x+10,GY-78-CS*72]:null;
function drawDiana(t,k){
  const d=G.diana; if(!d) return; const x=d.x, y=GY-80, s=skel(POSA_DIANA), old=trial; trial={stile:'sciolti',tinta:'bianchi'};
  const ch=(a,n,sx,sy)=>Array.from({length:n},(_,i)=>local({x:x+CS*a[0]-i*sx+Math.sin(t*1.5-i*.6)*i*.5,y:y+CS*a[1]+i*sy},x,y,1));
  try{ const C={hair:ch(hairAt(s.hd),8,1.7,7.4),cape:ch(s.at(17,-3),6,3.6,13),skirt:ch(s.at(1,-4.6),5,1.4,10.4)};
    ctx.save(); ctx.globalAlpha=d.a; glow(x,y-70,150,'205,222,255',.55*d.a); ctx.fillStyle='rgba(0,0,0,.4)'; ell(x,GY-76,28,5);
    rimmed(x,y,150,150,150,30,'rgba(235,242,255,.95)',k,()=>{ ctx.translate(x,y); ctx.scale(CS,CS); paintAstra(POSA_DIANA,C,t,false);
      const c=s.hd; ctx.save(); ctx.globalCompositeOperation='source-atop'; ctx.beginPath(); ctx.rect(-90,c.y+7.5,180,140); ctx.clip(); ctx.fillStyle='rgba(58,92,168,.45)'; ctx.fillRect(-90,-100,180,140); ctx.restore();
      paintWeapon('arco',s); ctx.save(); ctx.translate(c.x+.6,c.y-8.6); ctx.rotate(-Math.PI/2); ctx.fillStyle='#ffe9a8'; crescent(0,0,4.2); ctx.restore(); });
    ctx.restore(); } finally{ trial=old; }
}

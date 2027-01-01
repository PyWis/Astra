/* =========================================================
   AVVIO — ciclo dei fotogrammi, pulsanti del menu, salvataggio da confermare
   ========================================================= */
let last=performance.now();
function frame(now){ const dt=clamp((now-last)/1000,0,.033), t=now/1000; last=now; Musica.segui(); if(G&&G.mode==='play') Suoni.segui(dt); if(!G) renderIntro(t); else { G.dawn=Math.max(0,G.dawn-dt*.7); updateReign(dt); updateBar(); if(mapOpen){ drawMap(t); requestAnimationFrame(frame); return; } if(G.mode!=='pause') update(dt); updateCam(G.mode==='pause'?0:dt); render(t); placeBubble(); if(G.mode==='look') drawLook(t); if(G.mode==='crew') drawCrew(); } requestAnimationFrame(frame); }
function start(atChoice){ for(const i of ['sure','intro','end','pause','year','map','mapBtn','news','look','lookBtn','crew','crewBtn','moonBtn','fataBtn','ringBtn','opereBtn','finale','pots']) $(i).classList.add('hidden'); for(const i of ['hud','pauseBtn']) $(i).classList.remove('hidden'); $('help').textContent='← → muoviti · ↑ salta · P pausa'; $('help').classList.remove('goal'); $('help').classList.toggle('hidden',atChoice); $('touch').classList.toggle('hidden',!IS_TOUCH||atChoice); $('toast').className=''; potKey='-'; keys={}; mapOpen=false; document.body.classList.remove('mapon'); document.activeElement?.blur(); newGame(atChoice); }
// una nuova partita non cancella il regno salvato senza chiederlo
$('startBtn').onclick=()=>entra(false);
function entra(dev){ DEV=dev; if(loadSave()){ const s=loadSave(); $('sureTxt').textContent=`Hai un regno salvato: notte del ${fmtDate(s.day)}, ${s.gold} ori, karma ${signed(s.karma)}. Se inizi una nuova partita lo perderai appena Astra sale sul trono.`; $('sure').classList.remove('hidden'); $('sureNo').focus(); } else start(false); }
$('sureNo').onclick=()=>{ DEV=false; $('sure').classList.add('hidden'); $('startBtn').focus(); }; $('sureSi').onclick=()=>start(false);
addEventListener('keydown',e=>{ if(e.code==='Escape'&&!$('sure').classList.contains('hidden')) $('sureNo').click(); });
$('sureCont').onclick=()=>{ $('sure').classList.add('hidden'); $('contBtn').click(); };
 $('restartBtn').onclick=()=>start(false); $('againBtn').onclick=()=>start(true);
$('pauseBtn').onclick=()=>{ $('pauseBtn').blur(); setPause(true); }; $('resumeBtn').onclick=()=>{ $('resumeBtn').blur(); setPause(false); };
if(IS_TOUCH){ document.body.classList.add('touch'); $('keysTxt').textContent='Usa i tasti sullo schermo per muoverti e saltare. Nei villaggi tocca un mannaro per colpirlo, » schiva e lo scudo para.'; }
buildPanel(); buildSkills(); buildLook(); if(loadSave()) $('contBtn').classList.remove('hidden'); $('contBtn').onclick=()=>{ const s=loadSave(); if(s) beginReign(s); }; $('yBtn').onclick=()=>start(false);
addEventListener('resize',()=>{ resize(); if(mapOpen) layoutMap(); }); document.fonts?.ready.then(()=>{ if(mapOpen) layoutMap(); }); resize(); requestAnimationFrame(frame);
for(const n of ['pointerdown','pointerup','keydown']) addEventListener(n,()=>Musica.sblocca(),true);
document.addEventListener('visibilitychange',()=>Musica.dorme(document.hidden));
document.querySelectorAll('.musicaBtn').forEach(b=>b.onclick=()=>{ b.blur(); Musica.alterna(); }); Musica.etichette(); Musica.sblocca();

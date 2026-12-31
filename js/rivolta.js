/* =========================================================
   LA RIVOLTA — con troppi villaggi al 100% di ribelli il castello cade
   e Astra viene portata via appena si trova al castello.
   ========================================================= */
Object.assign(REGOLE,{invasione:{villaggi:14,ribelli:100,avviso:10}});
const villaggiPersi=()=>R.v.filter(v=>v.reb>=REGOLE.invasione.ribelli).length;
const castelloPerso=()=>!!R&&R.on&&!R.done&&villaggiPersi()>=REGOLE.invasione.villaggi;
function avvisoRivolta(){ const n=villaggiPersi(), I=REGOLE.invasione; return n>=I.villaggi?(R.loc===HOME?'':'I ribelli hanno preso il castello e aspettano Astra'):n>=I.avviso?`${n} villaggi in piena rivolta: a ${I.villaggi} il castello cadrà`:''; }
function controllaRivolta(){ if(G.presa) return true; if(R.loc!==HOME||LOC!==HALL||R.trip||mapOpen||talk||choosing||scene||G.wed||G.mode!=='play'||!castelloPerso()) return false; runScene(invasione()); return true; }

NAMES.ribelle='Un ribelle';
function* invasione(){
  const n=villaggiPersi(); G.presa=true; G.free=false; G.talked=true; keys={}; if(!G.seated) P.auto=THRONE_X; G.view={x:THRONE_X-120,z:1,g:.8}; $('help').classList.add('hidden'); $('touch').classList.add('hidden'); seatUI();
  yield ()=>P.auto===null&&P.ground; shake(9); suono('porta');
  yield say('guardia','Le porte hanno ceduto! Sono ovunque!');
  G.guards.forEach(g=>{ g.tgt=KING.kneel; g.fear=1; });
  const da=G.cam.x-halfW()-60, posti=[-150,-215,-95,130,-275,190,-335,250];
  G.ribelli=posti.map((q,i)=>({k:i%3===1?'woman':'man',x:da-i*52,tx:THRONE_X+q,f:1,ph:i*1.3,sp:270+i*7,v:i%2,torcia:i%3!==2,go:true}));
  yield ()=>G.ribelli.every(q=>!q.go); yield wait(.3);
  yield say('ribelle',`${n} villaggi, Astra. Nessuno di noi ha più niente da perdere.`);
  yield say('astra','Ero venuta a salvarvi.');
  yield say('ribelle','Lo diceva anche il re. Scendete da quel trono.');
  G.seated=false; P.f=-1; yield wait(.5);
  const via=THRONE_X-1500; P.auto=via; for(const q of G.ribelli){ q.tx=via+(q.tx-THRONE_X); q.sp=170; q.go=true; }
  let s=0; yield dt=>(s+=dt)>4.4;
  endReign('rivolta');
}
function updateRibelli(dt){ for(const q of G.ribelli||[]){ if(!q.go) continue; const d=q.tx-q.x, st=q.sp*dt; q.ph+=dt*(q.sp>200?13:9); if(Math.abs(d)<=st){ q.x=q.tx; q.go=false; q.f=Math.sign(P.x-q.x)||1; } else { q.f=Math.sign(d); q.x+=q.f*st; } } }
function drawRibelli(t){ for(const q of G.ribelli||[]){ if(Math.abs(q.x-G.cam.x)>halfW()+120) continue; const y=GY-floorH(q.x), i=q.go?Math.floor(((q.ph/TAU)%1)*8):-1, a=i/8*TAU; ctx.fillStyle='rgba(0,0,0,.4)'; ell(q.x,y+2,24,5); ctx.save(); ctx.translate(q.x,y+1); ctx.scale(q.f,1);
  sprite('b'+q.k+i+q.v,0,0,150,150,75,138,()=>rimmed(0,0,74,136,74,12,'rgba(180,215,255,.75)',clamp(DPR*SC*ZMAX,.6,2),()=>{ ctx.scale(1.72,1.72); paintFolk(q.k==='woman',a,q.v,i<0?UMORE['']:null); }));
  ctx.strokeStyle='#4a3322'; ctx.lineWidth=4; ctx.lineCap='round'; if(q.torcia) line(18,-52,27,-104); else { line(14,-20,27,-128); ctx.lineWidth=2.4; ctx.strokeStyle='#9aa3b2'; for(const z of [-7,0,7]) line(27+z*.4,-126,29+z,-148); } ctx.restore(); if(q.torcia){ flame(q.x+q.f*27,y-104,1,t,q.ph%1); glow(q.x+q.f*27,y-110,90,'255,150,75',.35); } } }
const ribelleTesta=()=>{ const q=G.ribelli&&G.ribelli[0]; return q?[q.x,GY-floorH(q.x)-134]:null; };

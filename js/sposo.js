/* =========================================================
   FENRIR IN BATTAGLIA — dopo le nozze combatte accanto ad Astra
   Segue le regole dei guerrieri con la spada (takeBite, updateMates), con più vita e il doppio del danno.
   Non occupa posti e non pesa: corre accanto alla cavalcatura.
   R.fenrir.guerriero = {hp, max, danno, mosse: eliminazioni rimaste in questa battaglia, giorno: quando torna se è caduto}
   La vita non si ricarica da sola: la ridà Astra con il karma, in battaglia o dal trono.
   ========================================================= */
Object.assign(REGOLE,{sposo:{vita:2000,forza:2,eliminazioni:2,vista:620,riposo:3,cura:{vita:500,karma:250}}});
function fenrirGuerriero(){
  if(!R?.on||passoFenrir()!==5) return null; const S=REGOLE.sposo;
  const m=R.fenrir.guerriero||(R.fenrir.guerriero={fenrir:true,nome:'Fenrir',tipo:'guerriero',arma:'spada',liv:1,ric:0,hp:S.vita,max:S.vita,danno:REGOLE.arma.spada.danno*S.forza,mosse:S.eliminazioni,giorno:0});
  if(m.hp<=0&&R.day>=m.giorno) m.hp=m.max; return m;
}
// la missione di Babieca chiede ad Astra di andare da sola
function fenrirInCampo(riprende){
  const m=fenrirGuerriero(); if(!m||m.hp<=0||missioneDi('babieca')?.loc===R.loc) return [];
  if(!riprende) m.mosse=REGOLE.sposo.eliminazioni; return [{m,x:MOUNT_X+150,y:GY,f:1,ph:0,go:false,cd:1,t:0,st:'segue'}];
}
const fenrirQui=()=>LOC!==HALL&&FIELD?.mates?.find(q=>q.m.fenrir&&q.st!=='fugge');
function fenrirCade(m){ m.giorno=R.day+REGOLE.sposo.riposo; news(`Fenrir non regge più e torna al castello: dormirà fino al ${fmtDate(m.giorno,false)}, o finché Astra non lo cura dal trono`,true); }

/* ---------- l'eliminazione: un mannaro alla volta, il più grosso e poi il più vicino. I capibranco no ---------- */
const predaFenrir=()=>FIELD.foes.filter(f=>f.l>0&&f.tipo!=='capo'&&seenFoe(f,P.x,REGOLE.sposo.vista)).sort((a,b)=>b.l-a.l||Math.abs(a.x-P.x)-Math.abs(b.x-P.x))[0];
function elimina(){
  const q=fenrirQui(); if(!q||!puoMuoversi()||q.st!=='segue'||q.m.mosse<=0) return; const g=predaFenrir();
  if(!g){ news('Nessun mannaro che Fenrir possa eliminare qui vicino'); return; } q.g=g; q.st='colpo'; suono('ringhio',q.x);
}
function fenrirColpisce(q,g){ q.swing=.35; q.st='segue'; q.m.mosse--; float(g.x,GY-190,'Fenrir!','#ffd98a'); shake(8); G.stop=.09; suono('schianto',g.x); freeFoe(g); save(); }

/* ---------- la cura: karma in cambio di vita. Il karma non può scendere sotto zero ---------- */
const curaFenrirNo=m=>m.hp>=m.max?'Fenrir ha già tutta la vita':G.karma<REGOLE.sposo.cura.karma?`Per curare Fenrir servono ${REGOLE.sposo.cura.karma} punti karma`:'';
function curaFenrir(){
  const m=fenrirGuerriero(), C=REGOLE.sposo.cura, q=fenrirQui(); if(!m||!(q?puoMuoversi():sulTrono())) return false;
  const no=curaFenrirNo(m); if(no){ news(no); return false; }
  const n=Math.min(C.vita,m.max-m.hp), x=q?q.x:FENRIR_CASA, y=q?GY:GY-80; m.hp+=n; addKarma(-C.karma,'Astra cura Fenrir'); suono('cura',x); if(q){ float(x,y-215,'+'+n,'#9ff0b4'); pose(ASTRA.charge,.4); }
  for(let i=0;i<30;i++) G.parts.push({x:x+rnd(-40,40),y:y-rnd(0,120),vx:rnd(-10,10),vy:rnd(-150,-50),g:0,t:0,d:rnd(.6,1.3),r:rnd(4,8),c:'130,255,170',a:.85}); save(); fenrirBtns(); return true;
}

/* ---------- pulsanti ---------- */
let fenKey='';
function fenrirBtns(){
  const q=fenrirQui(), m=(q||LOC===HALL)&&fenrirGuerriero(), on=!!m&&G.mode==='play'&&!talk&&!choosing&&!scene&&!mapOpen&&!P.down&&(q?!FIELD.meet:G.seated&&m.hp<m.max), C=REGOLE.sposo.cura;
  const k=on?[!!q,m.mosse,m.hp,G.karma>=C.karma].join():''; if(k===fenKey) return; fenKey=k; $('fenBtns').classList.toggle('hidden',!on); if(!on) return;
  const e=$('fenElim'), c=$('fenCura'); e.classList.toggle('hidden',!q); e.disabled=m.mosse<=0; e.textContent=`Fenrir elimina: ${m.mosse}`; c.disabled=!!curaFenrirNo(m); c.textContent=q?`Cura Fenrir: −${C.karma}`:`Cura Fenrir (${m.hp} / ${m.max}): −${C.karma} karma`;
}
for(const [id,fn] of [['fenElim',elimina],['fenCura',curaFenrir]]) $(id).onclick=()=>{ $(id).blur(); fn(); };

/* ---------- disegno ---------- */
function posaFenrir(n,sw){ const p=clone(n>=0?runPose(n/8*TAU):POSA_UOMO); p.A=clone(HOLD.spada); if(sw) p.A[1]=[1.5,.1]; return p; }
function drawFenrirMate(q){
  const n=q.go?Math.floor(((q.ph/TAU)%1)*8):-1, sw=q.swing>0; ctx.fillStyle='rgba(0,0,0,.45)'; ell(q.x,GY+3,34,7); ctx.save(); ctx.translate(q.x,GY+1); ctx.scale(q.f,1);
  sprite(`fenrirMate${n}${+sw}`,0,0,340,290,160,245,()=>rimmed(0,0,150,240,160,20,'rgba(190,220,255,.8)',2,()=>{ ctx.scale(ALTO,ALTO); paintFenrirUomo('astra',posaFenrir(n,sw),sw); })); ctx.restore();
}

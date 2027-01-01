/* =========================================================
   I QUATTRO MANNARI, LA SCHIVATA E LA PARATA
   mannaro    · quello di sempre: avanza, morde e salta
   ombra      · veloce, ti supera di corsa e attacca alle spalle
   lanciatore · resta lontano e tira sassi, che una parata rimanda indietro
   capo       · un capobranco per regione: ulula, schiaccia il terreno, non si stordisce con i colpi
   ========================================================= */
Object.assign(REGOLE,{
  tipi:{ombra:.28,lanciatore:.27},                   // probabilità; il resto sono mannari comuni
  schivata:{durata:.22,velocita:900,ric:.9},
  parata:{finestra:.24,ric:.8,stordito:1.3,danno:60,ricarica:1.5},   // ricarica: secondi tolti alle magie
  sasso:{morso:[60,110],danno:140},
  capobranco:{dalGiorno:7,ricordo:7,puntiMin:3000,costo:2000,vita:3,morso:1.5,onda:[70,130],ululato:10}});
const TIPI={
  ombra:{n:'Un\'ombra',vita:.65,avviso:'Un\'ombra: corre alle tue spalle. Schiva o voltati e para',tinta:'rgba(70,45,150,.42)',filo:'rgba(185,150,255,.9)'},
  lanciatore:{n:'Un lanciatore',vita:.8,avviso:'Un lanciatore: resta lontano e tira sassi. Una parata li rimanda indietro',tinta:'rgba(165,120,50,.42)',filo:'rgba(255,205,120,.9)'},
  capo:{vita:1,tinta:'rgba(205,215,235,.3)',filo:'rgba(255,235,205,1)'}};
const CAPIBRANCO={N:'Fenrulf',NE:'Grimfang',E:'Eisenmaul',S:'Mangialuna',SO:'Sangrelobo',O:'Malebête'};
const TIPO0=()=>{ const k=Math.random(), t=REGOLE.tipi; return k<t.ombra?'ombra':k<t.ombra+t.lanciatore?'lanciatore':''; };
// il capobranco si mostra nei villaggi molto infestati della sua regione, se non è via per una luna.
// vita e morso si moltiplicano rispetto a un mannaro di livello 2; senza collare sono normali
const capoQui=(pl,pts)=>!!pl.r&&R.day>=REGOLE.capobranco.dalGiorno-1&&R.day>=((R.capi||{})[pl.r]||0)&&pts>=REGOLE.capobranco.puntiMin;
function addCapo(foes,pl){
  const C=REGOLE.capobranco, x=LOC.w-520, libero=!!R.collari[pl.r], vita=Math.round(rint(...REGOLE.mannari[2].vita)*(libero?1:C.vita)); foes.push({l:2,tipo:'capo',nome:CAPIBRANCO[pl.r],reg:pl.r,costo:C.costo,x,home:x,hide:false,awake:false,y:GY,f:-1,vx:0,vy:0,hp:vita,max:vita,str:libero?1:C.morso,sp:150,s:1.5,st:'run',t:0,cd:.8,ulu:3,ph:0,hurt:0,seed:Math.random()});
}
const forza=(q,f)=>q.map(n=>Math.round(n*((f&&f.str)||1))), morsoDi=f=>forza(REGOLE.mannari[f.l].morso,f);
function setSt(f,st,t){ f.st=st; f.t=f.t0=t; }
function avvisa(f){ if(!f.tipo||(R.noti||(R.noti=[])).includes(f.tipo==='capo'?f.nome:f.tipo)) return; R.noti.push(f.tipo==='capo'?f.nome:f.tipo); news(f.tipo==='capo'&&R.deboli?.[f.reg]?`${f.nome} è tornato: la luna piena ha fatto crescere la sua anima`:f.tipo==='capo'?`${f.nome}, il capobranco delle ${REGIONS[f.reg].n}! Salta le onde che manda sul terreno`:TIPI[f.tipo].avviso,true); }

// i comportamenti speciali. Restituisce true se ha già mosso il mannaro in questo istante
function mossaSpeciale(f,dt,dx,ad,dir){
  const F=FIELD; if(f.tipo==='capo'&&mossaCapo(f,dt)) return true; if(f.furia>0){ f.furia-=dt; if(f.furia<=0) f.sp/=1.35; }
  if(f.st==='crouch'){ f.f=dir; if(f.t<=0){ if(f.tipo==='capo'){ f.st='slam'; f.vy=-800; f.vx=clamp(dx/.914,-560,560); } else { f.st='leap'; f.vy=-650; f.vx=clamp(f.oltre?(dx+dir*170)/.743:dx*1.35,-760,760); f.bit=false; } } return true; }
  if(f.tipo==='ombra'){
    if(f.st==='run'){
      f.f=dir; let v=0; if(f.cd>0||P.down) v=ad<210?-dir*f.sp:ad>330?dir*f.sp*1.4:0; else if(ad<460){ f.st='aggira'; f.t=1.4; f.lato=P.x+dir*95; f.giro=dir; return true; } else v=dir*f.sp*1.6;
      f.vx=lerp(f.vx,v,1-Math.exp(-dt*8)); f.x+=f.vx*dt; f.ph+=Math.abs(f.vx)*dt/26; return true; }
    if(f.st==='aggira'){ f.lato=P.x+f.giro*95; const d=f.lato-f.x; f.f=f.giro; f.x+=f.giro*540*dt; f.ph+=dt*20; if(d*f.giro<=0||f.t<=0||f.x<30||f.x>LOC.w-30){ setSt(f,'wind',.42); f.f=-f.giro; f.cd=1.2; } return true; }
  }
  if(f.tipo==='lanciatore'){
    if(f.st==='run'){ f.f=dir; const v=ad<290?-dir*f.sp*1.15:ad>540?dir*f.sp:0; f.vx=lerp(f.vx,v,1-Math.exp(-dt*6)); f.x+=f.vx*dt; f.ph+=Math.abs(f.vx)*dt/26; if(f.vx*dir<-20) f.f=-dir;
      if(f.cd<=0&&!P.down){ if(ad<95) setSt(f,'wind',.4); else if(ad<680) setSt(f,'mira',.65); } return true; }
    if(f.st==='mira'){ f.f=dir; if(f.t<=0){ const T=clamp(ad/520,.5,1.15), g=1300, x=f.x+dir*24*f.s, y=f.y-135*f.s; suono('lancio',f.x); F.sassi.push({k:'sasso',x,y,vx:(P.x+P.vx*T*.9-x)/T,vy:(P.y-55-y-.5*g*T*T)/T,g,t:0,r:rnd(0,6),chi:f}); setSt(f,'run',0); f.cd=rnd(1.7,2.5); } return true; }
  }
  if(f.tipo==='capo'){
    f.ulu-=dt;
    if(f.st==='run'&&f.cd<=0&&!P.down){ if(f.ulu<=0){ setSt(f,'ulula',1); suono('ululato',f.x); f.ulu=REGOLE.capobranco.ululato; news(`${f.nome} chiama il branco`,true); return true; } if(ad>140&&ad<560&&Math.random()<dt*1.6){ setSt(f,'crouch',.5); return true; } }
    if(f.st==='ulula'){ f.f=dir; shake(3); if(f.t<=0){ G.rings.push({x:f.x,y:f.y-150,r:20,v:900,t:0,d:.8,flat:.6}); for(const o of F.foes) if(o!==f&&Math.abs(o.x-f.x)<1100){ if(o.hide){ o.hide=false; dust(o.x,GY,8); } o.awake=true; if(!(o.furia>0)) o.sp*=1.35; o.furia=5; } f.st='run'; f.cd=.5; } return true; }
    if(f.st==='slam'){ f.vy+=1750*dt; f.x+=f.vx*dt; f.y+=f.vy*dt; if(f.y>=GY){ f.y=GY; f.st='run'; f.cd=1.1; f.vx=0; shake(13); suono('schianto',f.x); dust(f.x,GY,16); for(const q of [-1,1]) F.onde.push({k:'onda',x:f.x+q*50,dir:q,t:0}); } return true; }
  }
  return false;
}
// mannaro comune: se il branco è tutto da un lato, uno salta oltre Astra per accerchiarla
function vuoleAccerchiare(f,dir){ let qui=0, la=0; for(const o of FIELD.foes) if(o.l&&o.awake&&!o.hide&&o.tipo!=='lanciatore'&&Math.abs(o.x-P.x)<620) (Math.sign(o.x-P.x)||1)===-dir?qui++:la++; return qui>=2&&!la; }

function updateTiri(dt){ // sassi e onde
  const F=FIELD;
  for(const o of F.sassi){ o.t+=dt; o.r+=dt*9;
    if(o.back){ const c=F.foes.includes(o.chi)?chest(o.chi):null; if(!c){ o.end=true; burst(o.x,o.y,6,.4); continue; } const dx=c.x-o.x, dy=c.y-o.y, d=Math.hypot(dx,dy)||1, st=1050*dt; trail(o.x,o.y,1); if(d<=st+18){ o.end=true; hit(o.chi,REGOLE.sasso.danno,Math.sign(dx)*220); } else { o.x+=dx/d*st; o.y+=dy/d*st; } continue; }
    o.vy+=o.g*dt; o.x+=o.vx*dt; o.y+=o.vy*dt; if(Math.abs(o.x-P.x)<24&&o.y>P.y-118&&o.y<P.y){ const v=G.vita; bite(forza(REGOLE.sasso.morso,o.chi),o); if(o.back) continue; if(P.dash>0) o.bt=0; else if(G.vita<v||o.bt>0){ o.end=true; dust(o.x,o.y,6); } }
    if(o.y>=GY){ o.end=true; dust(o.x,GY,7); } }
  for(const o of F.onde){ o.t+=dt; o.x+=o.dir*470*dt; if(Math.random()<dt*40) dust(o.x,GY,2); if(!o.bt&&Math.abs(o.x-P.x)<26&&P.y>GY-34) bite(REGOLE.capobranco.onda,o); }
  F.sassi=F.sassi.filter(o=>!o.end&&o.t<4); F.onde=F.onde.filter(o=>o.t<1.25);
}

/* ---------- schivata e parata ---------- */
const puoMuoversi=()=>FIELD&&LOC!==HALL&&G.mode==='play'&&!FIELD.meet&&!P.down&&!talk&&!choosing&&!mapOpen;
function schiva(){
  if(!puoMuoversi()||P.dashCd>0) return; const S=REGOLE.schivata; suono('schivata'); P.dash=S.durata; P.dashCd=S.ric; P.dashDir=(keys.R?1:0)-(keys.L?1:0)||P.f; P.guard=0; pose(ASTRA.dash,S.durata); dust(P.x,P.y,6);
  for(const f of FIELD.foes) if(f.st==='cling'){ setSt(f,'stun',.6); f.vx=-P.dashDir*260; }
  G.cling=0;
}
function para(){ if(!puoMuoversi()||P.guardCd>0||P.dash>0) return; const A=REGOLE.parata; suono('para'); P.guard=A.finestra; P.guardCd=A.ric; pose(ASTRA.guard,A.finestra+.1); }
function passoSchivata(dt){ P.guard=Math.max(0,(P.guard||0)-dt); P.guardCd=Math.max(0,(P.guardCd||0)-dt); P.dashCd=Math.max(0,(P.dashCd||0)-dt); if(!(P.dash>0)) return; P.dash-=dt; P.vx=P.dashDir*(P.dash>0?REGOLE.schivata.velocita:300); P.f=P.dashDir; if(!CALM) trail(P.x,P.y-50,1); }
// chiamata da bite(): true se il colpo non arriva
function evitato(by){
  if(P.dash>0){ if(!P.scansa||G.t-P.scansa>.5){ P.scansa=G.t; float(P.x,P.y-135,'Schivata','#cfe4fb'); } by.bt=.3; return true; }
  if(!(P.guard>0)||by.k==='onda'||(Math.sign(by.x-P.x)||P.f)!==P.f) return false;
  const A=REGOLE.parata, F=FIELD; suono('parata'); by.bt=.5; P.guardCd=.12; P.inv=Math.max(P.inv,.12); G.stop=.09; G.flash=Math.max(G.flash,.25); shake(7); float(P.x,P.y-140,'Parata!','#ffe9a8'); G.rings.push({x:P.x+P.f*30,y:P.y-62,r:8,v:420,t:0,d:.3,flat:1}); for(let i=0;i<4;i++) F.cd[i]=Math.max(0,F.cd[i]-A.ricarica);
  if(by.k==='sasso') by.back=true; else if(F.foes.includes(by)){ hit(by,A.danno,P.f*240,true); if(F.foes.includes(by)){ setSt(by,'stun',by.tipo==='capo'?.8:A.stordito); by.vx=P.f*240; } }
  return true;
}

/* ---------- disegno ---------- */
const PREPARA={wind:1,crouch:1,mira:1};
function drawTiri(t){
  const F=FIELD; for(const o of F.sassi){ ctx.save(); ctx.translate(o.x,o.y); ctx.rotate(o.r); fillPoly([[-9,-4],[-3,-9],[7,-7],[10,2],[3,9],[-7,6]],o.back?'#bfe6ff':'#8c8578'); fillPoly([[-9,-4],[-3,-9],[3,-2],[-4,4]],o.back?'#f0fbff':'#aaa294'); ctx.restore(); if(o.back) glow(o.x,o.y,46,'130,205,255',.8); }
  for(const o of F.onde){ const a=1-o.t/1.25; glow(o.x,GY-12,46,'255,150,90',.8*a,40); ctx.fillStyle=`rgba(190,170,150,${.8*a})`; fillPoly([[o.x-o.dir*26,GY+4],[o.x+o.dir*2,GY-34*a-8],[o.x+o.dir*16,GY+4]]); }
  // l'attacco si annuncia: il cerchio si chiude nell'istante in cui colpisce
  for(const f of F.foes) if(f.l&&PREPARA[f.st]&&Math.abs(f.x-G.cam.x)<halfW()+80){ const c=chest(f), k=clamp(f.t/(f.t0||.4),0,1), v=k<.4; ctx.strokeStyle=v?'rgba(255,240,190,.95)':'rgba(255,95,60,.8)'; ctx.lineWidth=v?4:2.6; ctx.beginPath(); ctx.arc(c.x,c.y,(22+k*52)*Math.max(.8,f.s),0,TAU); ctx.stroke(); }
  if(P.guard>0){ glow(P.x+P.f*26,P.y-62,60,'160,215,255',.7); ctx.strokeStyle='rgba(225,244,255,.95)'; ctx.lineWidth=3.5; ctx.beginPath(); ctx.arc(P.x+P.f*4,P.y-62,46,P.f>0?-1:Math.PI-1,P.f>0?1:Math.PI+1); ctx.stroke(); }
}
// mantello del capobranco, nei colori della sua regione
function paintManto(o,c){ const p=o.pose, u={x:Math.sin(p.lean),y:-Math.cos(p.lean)}, h=p.hip, a=(d,w)=>[u.x*d-u.y*w,h+u.y*d+u.x*w]; blob([a(27,3),a(24,-13),a(8,-20),a(-10,-22),a(-20,-13),a(-13,-10),a(-15,-4),a(-2,-6),a(12,-3)],c); ctx.strokeStyle='#e0bd72'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(...a(27,3)); ctx.quadraticCurveTo(...a(28,-9),...a(20,-14)); ctx.stroke(); }

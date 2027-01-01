/* =========================================================
   FUORI DAL CASTELLO — villaggi, boschi, mannari, magie
   FIELD contiene tutto ciò che vive nel luogo visitato.
   ========================================================= */
let FIELD=null;
const MOUNT_X=190, SIZE={0:.4,1:.74,2:1.14}, SPEEDS={0:[170,230],1:[135,175],2:[95,125]}, REACH={1:74,2:104};
const costOf=l=>REGOLE.mannari[l].costo;
const leftCount=()=>FIELD?FIELD.foes.length:0;
const leftPoints=()=>FIELD?FIELD.foes.reduce((a,f)=>a+(f.costo||costOf(f.l)),0):0;
const nearMount=()=>LOC!==HALL&&!!R.mount&&!P.down&&Math.abs(P.x-mountX())<mountGap()+45;
// la cavalcatura: dove si trova e a che distanza si ferma da Astra
const mountX=()=>FIELD?FIELD.mx:MOUNT_X, mountGap=()=>R.mount==='dagda'?400:portaKg(R.mount)?235:105;
function callMount(){ const F=FIELD, d=Math.sign(P.x-F.mx)||1, far=halfW()+260; if(Math.abs(P.x-F.mx)>far) F.mx=clamp(P.x-d*far,-300,LOC.w+300); F.call=true; F.mgo=true; }
function updateMount(dt){ const F=FIELD; if(!F.call) return; const d=P.x-F.mx, a=Math.abs(d), gap=mountGap(); if(!F.mgo&&a>gap+150) F.mgo=true; if(F.mgo){ if(a<=gap){ F.mgo=false; return; } F.mf=Math.sign(d); const st=Math.min(a-gap+1,(R.mount==='babieca'?520:R.mount==='guerra'?380:320)*dt); F.mx+=F.mf*st; F.mph+=dt*10.5; if(Math.random()<dt*7) dust(F.mx-F.mf*30,GY,1); } }
const nearInn=()=>LOC!==HALL&&LOC.inn&&!P.down&&Math.abs(P.x-LOC.inn.x)<70;

// i punti mannari diventano mannari: quanti di livello 2 e di livello 1 è casuale, i cuccioli sono
// solo il resto che non basta per un altro mannaro: sempre il minimo possibile, mai più di 19
function rollPack(p){ const a=[], c2=costOf(2), c1=costOf(1); const n2=rint(0,Math.floor(p/c2)); p-=n2*c2; const n1=Math.floor(p/c1); p-=n1*c1; for(let i=0;i<n2;i++) a.push(2); for(let i=0;i<n1;i++) a.push(1); for(let i=0;i<Math.floor(p/costOf(0));i++) a.push(0); for(let i=a.length-1;i>0;i--){ const j=rint(0,i); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function enterPlace(){
  const pl=PLACES[R.loc], pts=Math.floor(R.inf[R.loc]/10)*10; B=R.battaglia&&R.battaglia.loc===R.loc?R.battaglia:null, nuovi=Math.max(0,pts-(B?puntiDi(B.foes):0)), capo=!B&&capoQui(pl,pts), pack=rollPack(nuovi-(capo?REGOLE.capobranco.costo:0)); R.battaglia=null; LOC=buildPlace(pl,pack.length+(B?B.foes.length:capo?1:0)); SPR.clear(); R.inf[R.loc]=0;
  if(!R.due&&!B) R.saved=[];
  FIELD={start:nuovi+(B?B.premio:0),foes:[...(B?riprendi(B,pl):[]),...placePack(pack)],beasts:[],mx:MOUNT_X,mf:1,mph:0,mgo:false,call:false,mates:makeMates(!!B),crew:aboard().filter(m=>m.arma&&!spent(m)),arrows:[],sassi:[],onde:[],quiet:0,say:2,orbs:[],floats:[],ray:null,cd:[0,0,0,0],done:!pack.length&&!capo&&!B,after:0,hint:false};
  if(capo) addCapo(FIELD.foes,pl);
  Object.assign(P,{x:300,y:GY,vx:0,vy:0,f:1,ground:true,over:null,down:false,dash:0,dashCd:0,guard:0,guardCd:0,scansa:0,inv:1.5,off:0,auto:null}); Object.assign(G,{seated:false,view:null,free:true,circle:null,beam:null,orb:null,wolf:null,king:null,crown:null,cling:0,blue:0,parts:[],rings:[],eyes:0}); G.cam.x=halfW(); keys={}; initChains();
  document.body.classList.add('field'); $('skills').classList.remove('hidden'); $('help').classList.add('hidden');
  const n=leftCount(); if(n&&!pl.forest) for(let i=0;i<6;i++) FIELD.beasts.push(folk(pick(LOC.houses).x+rnd(-150,150),true));
  if(!R.due) news(n?`${pl.n}: ${n===1?'un mannaro si nasconde':n+' mannari si nascondono'} qui. Esplora e trova${n===1?'lo':'li tutti'}${avvisoAcciaio()}`:`${pl.n}: nessun mannaro, per ora${avvisoAcciaio()}`); if(R.due) FIELD.after=1; avvisoBabieca(); avvisoFenrir();
}
// i mannari sono già tutti nel luogo, sparsi o nascosti: Astra deve trovarli
function placePack(pack){
  const out=[], spots=LOC.kind==='forest'?LOC.trees.map(q=>q.x):LOC.houses.map(h=>h.door), ok=spots.filter(x=>x>820&&x<LOC.w-120), used=new Set();
  const pups=pack.filter(l=>!l).length, big=pack.filter(l=>l), a=780, b=LOC.w-160;
  const add=(l,x,hide)=>{ const tipo=l?TIPO0():'', hp=Math.max(1,Math.round(rint(...REGOLE.mannari[l].vita)*(tipo?TIPI[tipo].vita:1)*(debole(LOC.p.r)?REGOLE.destino.debole:1))); out.push({l,tipo,str:debole(LOC.p.r)?REGOLE.destino.debole:1,x,home:x,hide,awake:false,y:GY,f:Math.random()<.5?1:-1,vx:0,vy:0,hp,max:hp,sp:rnd(...SPEEDS[l]),s:SIZE[l]*rnd(.93,1.07),st:'run',t:0,cd:rnd(.2,.6),ph:rnd(0,6),hurt:0,seed:Math.random()}); };
  big.forEach((l,i)=>{ const free=ok.filter(x=>!used.has(x)); if(free.length&&Math.random()<.42){ const x=pick(free); used.add(x); add(l,x,true); } else add(l,clamp(a+(b-a)*(i+Math.random())/big.length,a,b),false); });
  for(let n=pups;n>0;){ const k=Math.min(n,rint(3,6)), x=rnd(a,b); for(let q=0;q<k;q++) add(0,clamp(x+rnd(-55,55),a,b),false); n-=k; }
  return out;
}
const SIGHT={0:330,1:430,2:480};

/* ---------- magie ---------- */
const toWorld=(x,y)=>[(x-W/2)/S2()+G.cam.x,(y-G.cam.g*H)/S2()+GY];
const chest=f=>({x:f.x,y:f.y-(f.k?26:78*f.s)});
function pickTarget(pointer){ const F=FIELD, seen=F.foes.filter(f=>!f.hide&&!f.rifugio), all=[...seen,...F.beasts.filter(b=>b.k==='wolf'&&!b.calm)]; if(!all.length) return null;
  if(pointer&&mouse.seen){ const [mx,my]=toWorld(mouse.x,mouse.y), d=f=>{ const c=chest(f); return Math.hypot(c.x-mx,c.y-my)+(f.k?45:0); }, b=all.reduce((a,f)=>d(f)<d(a)?f:a); if(d(b)<190||!seen.length) return b; }
  const near=seen.length?seen:all; const score=f=>Math.abs(f.x-P.x)+(Math.sign(f.x-P.x)===P.f?0:140)+(f.l===0?60:0); const b=near.reduce((a,f)=>score(f)<score(a)?f:a); return Math.abs(b.x-P.x)<halfW()*1.6?b:null; }
function cast(i,pointer,potenza=1){
  const F=FIELD; if(!F||F.meet||P.down||talk||choosing||G.mode!=='play'||mapOpen||F.cd[i]>0) return; const A=REGOLE.armi[i];
  if(i===0){ const g=pickTarget(pointer||(!IS_TOUCH&&mouse.seen)); if(!g) return; if(g.x!==P.x&&!P.vx) P.f=Math.sign(g.x-P.x); const h=handPos(), S=REGOLE.oscura.sfera, buia=inOmbra(), T=[g]; if(buia) T.push(...F.foes.filter(f=>f!==g&&!f.hide&&!f.rifugio&&f.st!=='vinto'&&Math.abs(f.x-P.x)<halfW()*1.6).sort((a,b)=>Math.abs(a.x-g.x)-Math.abs(b.x-g.x)).slice(0,S.bersagli-1)); T.forEach((q,j)=>F.orbs.push({x:h.x,y:h.y-j*22,g:q,t:0,m:buia?S.danno:1,buia})); suono(buia?'sferaOscura':'sfera'); pose(ASTRA.throw,.28); }
  if(i===1){ suono('cerchio'); G.circle={x:P.x,k:0,a:1,R:A.raggio,t:0}; pose(ASTRA.raise,.5); shake(9); G.rings.push({x:P.x,y:GY-20,r:30,v:A.raggio*2.6,t:0,d:.45,flat:.35}); for(const f of F.foes.slice()) if(Math.abs(f.x-P.x)<A.raggio+20) hit(f,rint(...A.danno),Math.sign(f.x-P.x||1)*190); }
  if(i===2){ if(inLuce()) potenza*=REGOLE.luce.tiro; suono(potenza>2?'raggioOscuro':'tiro'); /* dritto dove guarda Astra: il mouse non conta */ const dx=P.f, dy=0, x0=P.x+P.f*26, y0=P.y-62; F.ray={x0,y0,dx,dy,t:0,buio:potenza>2}; pose(ASTRA.beam,.45); shake(11); G.flash=.35;
    for(const f of F.foes.slice()){ const q=chest(f), k=(q.x-x0)*dx+(q.y-y0)*dy, off=Math.abs((q.x-x0)*dy-(q.y-y0)*dx); if(k>-20&&k<A.gittata+25&&off<40+62*f.s) hit(f,Math.round(rint(...A.danno)*potenza),P.f*230); } }
  if(i===3){ if(G.karma<REGOLE.curaMin){ news('Con il karma sotto −1000 Astra non può curarsi',true); F.cd[3]=1; return; } // la Cura calma anche i lupi che attaccano: un cuoricino e se ne vanno
    const L=F.beasts.filter(b=>b.k==='wolf'&&!b.calm&&b.t<REGOLE.lupo.resa&&Math.abs(b.x-P.x)<halfW()+60); if(G.vita>=VITA_MAX&&!L.length) return; for(const b of L){ b.calm=b.t; b.wait=b.t+1.1; b.f=Math.sign(P.x-b.x)||1; } const c=Math.min(VITA_MAX-G.vita,rint(...A.danno)); suono('cura'); if(c>0){ G.vita+=c; float(P.x,P.y-135,'+'+c,'#9ff0b4'); } pose(ASTRA.charge,.4); for(let k=0;k<22;k++) G.parts.push({x:P.x+rnd(-34,34),y:P.y-rnd(0,40),vx:rnd(-8,8),vy:rnd(-150,-60),g:0,t:0,d:rnd(.5,1.1),r:rnd(4,8),c:'130,255,170',a:.8}); updateHUD(); }
  F.cd[i]=A.ric;
}
function pose(p,t){ P.over=p; P.castT=t; }
function float(x,y,s,c){ FIELD.floats.push({x:x+rnd(-12,12),y,s,c,t:0}); }
function hit(f,d,kick,soft){
  if(f.rifugio||f.st==='vinto') return;
  const c=chest(f); suono('colpo',f.x); f.hp-=d; f.hide=false; f.awake=true; f.hurt=.22; if(!soft&&f.y>=GY&&f.tipo!=='capo') f.vx=kick; if(d>=100) G.stop=Math.max(G.stop||0,.045); if(!soft&&f.y>=GY&&f.tipo!=='capo'&&(f.l<2||d>=100)) { f.t=Math.max(f.st==='stun'?f.t:0,.24); f.st='stun'; } if(f.l) float(c.x,c.y-50*f.s,String(d),'#d6efff'); burst(c.x,c.y,f.l?9:5,.55); if(f.tipo==='capo'&&!f.meta&&f.hp<=f.max/2){ f.meta=true; if(FIELD.foes.length>1){ f.hp=Math.max(f.hp,Math.ceil(f.max/2)-REGOLE.armi[2].danno[1]); ritirata(f); return; } }
  if(f.hp<=0) f.tipo==='capo'?vinto(f):freeFoe(f);
}
// il mannaro sconfitto torna quello che era
function freeFoe(f,destino){
  const F=FIELD, i=F.foes.indexOf(f); if(i<0) return; F.foes.splice(i,1); suono('libera',f.x); const preso=catturabile(f); if(!preso&&(f.tipo!=='capo'||destino==='uccidi')) prezzoOscuro(f); const c=chest(f); burst(c.x,c.y,f.l===2?46:f.l?26:8,f.l===2?.9:.6); G.rings.push({x:f.x,y:f.y-30,r:12,v:f.l===2?330:190,t:0,d:.45,flat:1});
  const capo=f.tipo==='capo', k=capo?'wolf':f.l===0?'puppy':f.l===1?(Math.random()<REGOLE.lupo.probabilita?'wolf':'dog'):Math.random()<REGOLE.donne?'woman':'man';
  let goal=f.x<LOC.w/2?-120:LOC.w+120; const human=!preso&&(k==='man'||k==='woman'); if(preso) cattura(f); if(human&&LOC.houses.length) goal=farDoor(f.x); else if(LOC.houses.length) goal=LOC.houses.reduce((a,h)=>Math.abs(h.door-f.x)<Math.abs(a-f.x)?h.door:a,LOC.houses[0].door);
  if(destino!=='uccidi'&&!preso) F.beasts.push({k,x:f.x,y:f.y,vy:-140,f:f.f,goal,t:0,cd:1,hp:REGOLE.lupo.vita,w:human?nameWarrior(newWarrior(k)):null,ph:rnd(0,6),seed:Math.random(),wait:human?.9:k==='wolf'?.5:.35,cry:human?pick(['Grazie!','Sono libero!','Il cielo ti protegga!'].map(s=>k==='woman'?s.replace('libero','libera'):s)):null});
  if(capo&&destino!=='uccidi'){ const b=F.beasts[F.beasts.length-1]; b.t=b.calm=.01; }
  if(human){ R.saved=R.saved||[]; R.saved.push(F.beasts[F.beasts.length-1].w); }
  if(k==='wolf'&&!capo&&!F.hint){ F.hint=true; news('Era un lupo: ucciderlo costa 10 punti karma, ma con la Cura si calma e se ne va'); }
  if(!leftCount()&&!F.done){ F.done=true; F.after=1.6; R.due=PLACES[R.loc].forest?null:F.start; G.flash=.5; shake(8); G.rings.push({x:P.x,y:GY-20,r:40,v:1100,t:0,d:.9,flat:.4}); missionDone(); suono('vittoria'); news(`${PLACES[R.loc].n} è liber${PLACES[R.loc].forest&&/^Bosco/.test(PLACES[R.loc].n)?'o':PLACES[R.loc].forest?'a':'o'} dai mannari${boscoLiberato()}`); save(); }
}
function bite(range,by,scale=0){ // ogni mannaro ha il suo conto: un morso al secondo ciascuno
  if(P.inv>0||by.bt>0||P.down||G.mode!=='play'||evitato(by)) return; by.bt=REGOLE.morsoOgni-.02; const d=rint(...range), shieldman=blocker(); if(shieldman){ takeBite(shieldman,d,by); return; } if(invulnerabile()){ float(P.x,P.y-130,'Invulnerabile','#d6ecff'); return; } P.hitT=.35; suono('ferita'); G.vita=Math.max(0,G.vita-d); P.vx=clamp(P.vx+(P.x<by.x?-1:1)*(60+scale*30),-260,260); float(P.x,P.y-130,'−'+d,'#ff8a76'); shake(5+scale*4); for(let i=0;i<9;i++) G.parts.push({x:P.x,y:P.y-60,vx:rnd(-160,160),vy:rnd(-160,40),g:500,t:0,d:.5,r:rnd(3,6),c:'255,90,70',a:.8}); updateHUD(); if(G.vita<=0&&!salvavita()) die(); else rifletti(by,d); }
function die(){ suono('caduta'); FIELD.carica=null; P.down=true; P.over=ASTRA.kneel; P.castT=9; FIELD.after=0; FIELD.faint=1.8; keys={}; mouse.down=false; }
// abitanti in fuga: corrono di casa in casa finché resta un mannaro
function farDoor(x){ const far=LOC.houses.filter(h=>Math.abs(h.door-x)>480); return pick(far.length?far:LOC.houses).door; }
const folk=(x,panic)=>({k:Math.random()<.5?'man':'woman',x,y:GY,vy:0,f:1,goal:farDoor(x),t:0,cd:1,ph:rnd(0,6),seed:Math.random(),wait:rnd(0,1.5),panic,sp:rnd(150,195)});

/* ---------- compenso ---------- */
function askReward(){
  const p=R.due, k=Math.max(1,Math.round(p*REGOLE.compenso.karma)), g=Math.floor(p*REGOLE.compenso.oriPerMille/1000), v=R.v[R.loc], n=PLACES[R.loc].n; keys={}; mouse.down=false;
  fillChoice(`${n} è libero: c'erano ${p.toLocaleString('it-IT')} punti mannari. Che cosa chiedi in cambio?`,[{t:'Nessun compenso',d:`Karma +${k}${lunaFissa(R.loc)?'':`, ribelli ${REGOLE.compenso.ribelli}%`}`.replace('-','−')},{t:`${g} ${g===1?'oro':'ori'}`,d:`Karma −${k}. Il villaggio paga 10 ori ogni 1000 punti mannari.`}]);
  $('choice').classList.remove('hidden'); $('skills').classList.add('hidden'); seatUI();
  choosing=i=>{ choosing=null; $('choice').classList.add('hidden'); $('skills').classList.remove('hidden'); R.due=null; if(i===0){ addReb(R.loc,REGOLE.compenso.ribelli); addKarma(k,`${n} non dimenticherà`); } else { R.gold+=g; addKarma(-k,`${n} paga ${g} ${g===1?'oro':'ori'}`); } save(); };
}

/* ---------- aggiornamento ---------- */
function updateField(dt){
  const F=FIELD; if(!F) return; P.inv=Math.max(0,(P.inv||0)-dt); P.hitT=Math.max(0,(P.hitT||0)-dt); for(let i=0;i<4;i++) F.cd[i]=Math.max(0,F.cd[i]-dt);
  if(P.over){ P.castT-=dt; if(P.castT<=0&&!P.down) P.over=null; } if(mouse.down) cast(0,true);
  if(F.faint){ F.faint-=dt; if(F.faint<=0){ F.faint=0; gameOver(); return; } }
  if(F.after>0&&!P.down){ F.after-=dt; if(F.after<=0){ if(R.due) runScene(furtoQui()?furto():meeting()); else if(LOC.kind==='forest'){ if(!(missioneDi('freya')&&compiuta())&&!(R.loc===metaFenrir()&&carroGiusto())) runScene(spiritMeeting()); } else callMount(); } }
  updateParty(dt); updateMates(dt); updateMount(dt); updateAcciaio(); opereBtn();
  if(G.circle){ const c=G.circle; c.t+=dt; c.k=clamp(c.t/.16,0,1); c.a=clamp(1-(c.t-.35)/.5,0,1); if(c.a<=0) G.circle=null; }
  if(F.ray&&(F.ray.t+=dt)>.42) F.ray=null;
  updateTiri(dt); updateMagie(dt);
  G.cling=0; F.quiet+=dt; if(F.quiet>16&&!F.meet&&leftCount()&&!P.down){ F.quiet=0; const f=F.foes.filter((q,_,a)=>!q.rifugio||a.length===1).reduce((a,b)=>Math.abs(b.x-P.x)<Math.abs(a.x-P.x)?b:a); suono('lontano',f.x); news(f.x>P.x?'Un ululato, verso destra →':'← Un ululato, verso sinistra'); }
  let busy=F.foes.filter(f=>f.st==='leap'||f.st==='crouch').length;
  for(const f of F.foes.slice()){
    if(F.tregua){ f.hide=false; f.st='run'; f.f=Math.sign(f.x-P.x)||1; f.x+=f.f*(f.l?430:330)*dt; f.ph+=dt*(f.l?14:17); f.vy=(f.vy||0)+1750*dt; f.y=Math.min(GY,f.y+f.vy*dt); if(f.y>=GY) f.vy=0; continue; }   // all'alba scappano tutti
    const m=REGOLE.mannari[f.l], dx=P.x-f.x, ad=Math.abs(dx), dir=Math.sign(dx)||1; f.t-=dt; f.cd-=dt; f.bt=(f.bt||0)-dt; f.hurt=Math.max(0,f.hurt-dt);
    if(!f.awake){ if(f.hide?ad<165:ad<SIGHT[f.l]){ f.awake=true; F.quiet=0; suono(f.l?'ringhio':'cucciolo',f.x); avvisa(f); if(f.hide){ f.hide=false; f.st='leap'; f.vy=-420; f.vx=dir*230; f.bit=false; shake(4); dust(f.x,GY,10); } } else if(!f.hide){ if(Math.random()<dt*.35) f.f*=-1; if(Math.abs(f.x-f.home)>130) f.f=Math.sign(f.home-f.x); f.x+=f.f*f.sp*.28*dt; f.ph+=dt*(f.l?3:7); } continue; }
    if(ad<700&&!f.rifugio) F.quiet=0;
    if(f.st!=='stun'&&mossaSpeciale(f,dt,dx,ad,dir)){ f.x=clamp(f.x,10,LOC.w-10); continue; }
    if(f.st==='stun'){ if(f.y<GY||f.vy<0){ f.vy+=1750*dt; f.y=Math.min(GY,f.y+f.vy*dt); if(f.y>=GY) f.vy=0; } f.x+=f.vx*dt; f.vx*=Math.exp(-dt*7); if(f.t<=0) f.st='run'; }
    else if(f.l===0){ // i cuccioli si aggrappano e bloccano Astra
      if(f.st==='cling'){ if(ad>46||P.y<GY-60){ f.st='run'; } else { f.x=lerp(f.x,P.x+f.off,1-Math.exp(-dt*14)); f.f=-Math.sign(f.off)||1; f.ph+=dt*9; G.cling++; } }
      else { f.f=dir; f.x+=dir*f.sp*dt; f.ph+=dt*15; if(ad<24&&P.y>GY-40&&!P.down){ f.st='cling'; f.off=rnd(-30,30); } } }
    else {
      const R0=REACH[f.l]*f.s/SIZE[f.l];
      if(f.st==='run'){ f.f=dir; let v=0; if(ad>R0*.8) v=dir*f.sp; else if(f.cd>0&&ad<R0*.55) v=-dir*f.sp*.5; for(const o of F.foes) if(o!==f&&o.l&&o.awake&&Math.abs(o.x-f.x)<62*f.s) v+=Math.sign(f.x-o.x||f.seed-.5)*46; f.vx=lerp(f.vx,v,1-Math.exp(-dt*6)); f.x+=f.vx*dt; f.ph+=Math.abs(f.vx)*dt/(24*f.s+8);
        if(!P.down&&f.cd<=0){ if(ad<R0&&P.y>GY-130){ setSt(f,'wind',f.l===2?.52:.4); } else if(busy<3&&!f.tipo&&ad>110&&ad<390){ const giro=vuoleAccerchiare(f,dir); if((giro||ad>190)&&Math.random()<dt*(giro?1.6:.9)){ setSt(f,'crouch',.34); f.oltre=giro; busy++; } } } }
      else if(f.st==='wind'){ f.f=dir; if(f.t<=0){ f.st='bite'; f.t=.24; f.bit=false; } }
      else if(f.st==='bite'){ f.x+=f.f*300*dt; if(!f.bit&&Math.sign(dx||1)===f.f&&ad<R0+16&&P.y>GY-100-30*f.s){ f.bit=true; bite(morsoDi(f),f,f.l); } if(f.t<=0&&f.st==='bite'){ f.st='run'; f.cd=f.tipo==='ombra'?1.1:f.tipo==='capo'?.7:f.l===2?.24:.36; } }
      else if(f.st==='leap'){ f.vy+=1750*dt; f.x+=f.vx*dt; f.y+=f.vy*dt; if(!f.bit&&ad<52*f.s+14&&Math.abs(P.y-f.y)<95){ f.bit=true; bite(morsoDi(f),f,f.l); } if(f.st==='leap'&&f.y>=GY){ f.y=GY; f.st='run'; f.cd=.5; dust(f.x,GY,6); if(f.l===2) shake(5); } }
    }
    f.x=clamp(f.x,10,LOC.w-10);
  }
  for(const b of F.beasts.slice()){
    b.t+=dt; b.cd-=dt; b.bt=(b.bt||0)-dt; if(b.y<GY||b.vy<0){ b.vy+=900*dt; b.y=Math.min(GY,b.y+b.vy*dt); if(b.y>=GY) b.vy=0; } if(b.t<b.wait) continue;
    const attack=b.k==='wolf'&&!b.calm&&b.t<REGOLE.lupo.resa&&!F.done&&!P.down; let sp=b.sp||{wolf:235,dog:250,puppy:190,man:165,woman:165}[b.k], tx=b.goal;
    if(attack){ tx=P.x+Math.sin(b.seed*9+b.t*.9)*150; if(b.cd<=0) tx=P.x; if(b.cd<=0&&Math.abs(P.x-b.x)<40&&P.y>GY-60){ bite(REGOLE.lupo.morso,b); b.cd=rnd(2.2,3.4); } } else if(b.k==='wolf') tx=b.x<LOC.w/2?-150:LOC.w+150;
    const d=tx-b.x; if(Math.abs(d)>8){ b.f=Math.sign(d); b.x+=b.f*Math.min(Math.abs(d),sp*dt); b.ph+=dt*13; } if(b.panic&&Math.abs(d)<14&&leftCount()){ b.goal=farDoor(b.x); b.wait=b.t+rnd(.2,1); continue; }
    if(!attack&&(Math.abs(d)<14||b.x<-60||b.x>LOC.w+60)){ b.gone=(b.gone||0)+dt*4; if(b.gone>=1) F.beasts.splice(F.beasts.indexOf(b),1); }
  }
  for(const o of F.orbs){ o.t+=dt; const c=chest(o.g), dx=c.x-o.x, dy=c.y-o.y, d=Math.hypot(dx,dy)||1, st=980*dt; trail(o.x,o.y,1); const alive=F.foes.includes(o.g)||(F.beasts.includes(o.g)&&!o.g.calm);
    if(d<=st+16){ o.end=true; if(!alive) burst(o.x,o.y,8,.5); else if(o.g.k){ o.g.hp-=Math.round(rint(...REGOLE.armi[0].danno)*o.m); burst(c.x,c.y,8,.5); if(o.g.hp<=0){ F.beasts.splice(F.beasts.indexOf(o.g),1); addKarma(REGOLE.lupo.karma,'Hai ucciso un lupo'); } } else hit(o.g,Math.round(rint(...REGOLE.armi[0].danno)*o.m),Math.sign(dx)*120); } else { o.x+=dx/d*st; o.y+=dy/d*st; } if(o.t>2.5) o.end=true; }
  F.orbs=F.orbs.filter(o=>!o.end); for(const f of F.floats){ f.t+=dt; f.y-=48*dt; } F.floats=F.floats.filter(f=>f.t<1);
  seatUI(); updateSkills(); updatePots();
}
const ICON=['<circle cx="12" cy="12" r="5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>','<ellipse cx="12" cy="14" rx="10" ry="5"/><ellipse cx="12" cy="14" rx="5" ry="2.2"/><path d="M12 9V2M5 9V5M19 9V5"/>','<path d="M2 12h16M13 6l7 6-7 6M2 8h6M2 16h6"/>','<path d="M12 20C4 14 3 10 5 7c2-3 6-2 7 1 1-3 5-4 7-1 2 3 1 7-7 13z"/>'];
function buildSkills(){ $('skills').append(...REGOLE.armi.map((a,i)=>{ const b=el('button'); b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[i]}</svg>`; b.append(el('i'),el('kbd','',i+1),document.createTextNode(a.n),el('em')); b.setAttribute('aria-label',`${a.n}, tasto ${i+1}`); b.addEventListener('pointerdown',e=>{ e.preventDefault(); try{ b.setPointerCapture(e.pointerId); }catch(_){} premi(i); }); for(const n of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(n,()=>lascia(i)); b.addEventListener('contextmenu',e=>e.preventDefault()); b.addEventListener('click',e=>{ if(e.detail===0) cast(i); }); return b; })); }
let skKey=''; function updateSkills(){ const F=FIELD, no=G.karma<REGOLE.curaMin, note=[0,1,2,3].map(notaMagia), s=F.cd.map(c=>c.toFixed(1)).join()+no+note; if(s===skKey) return; skKey=s; $('skills').classList.toggle('ombra',inOmbra()); $('skills').classList.toggle('luce',inLuce()); [...$('skills').children].forEach((b,i)=>{ b.children[1].style.height=(i===3&&no?1:Math.min(1,F.cd[i]/REGOLE.armi[i].ric))*100+'%'; b.children[3].textContent=note[i]; }); }


/* =========================================================
   IL CAPOVILLAGGIO — incontro dopo la liberazione
   5 dialoghi per ogni fascia di ribelli. {v} = villaggio, {o} = o/a
   ========================================================= */
const FASCE=[
  {fino:25,umore:'venera',capo:[
    ['In ginocchio, tutti! È Astra, la luce di {v}!','Stanotte i nostri figli dormiranno. Accenderemo una candela per voi a ogni luna.','Alzatevi. La candela tenetela per voi: le notti sono lunghe.'],
    ['Maestà, mia nonna raccontava di una donna che cammina con la luna. Ora so che diceva il vero.','Chiedete, e {v} vi darà tutto quello che ha.','Tenete chiuse le porte fino all\'alba. Mi basta questo.'],
    ['Ho vissuto sotto tre re, e nessuno è mai venuto di notte in mezzo alle belve.','Voi siete venuta. I nostri bambini porteranno il vostro nome.','Speriamo che lo portino a lungo.'],
    ['Benedette siano le vostre mani, signora della valle!','Abbiamo già scelto dove mettere la vostra statua.','Al posto della statua scavate un pozzo. Serve di più.'],
    ['Suonate le campane! {v} è libero!','Finché avrò voce, nessuno parlerà male di voi in questa piazza.','Suonatele piano. I mannari hanno orecchie buone.']],
   giovani:['Ero un mostro e mi avete ridato le mani. Sono vostre.','Comandate, e combatterò al vostro fianco.','Ricordo la luna, e poi la vostra luce.']},
  {fino:50,umore:'ringrazia',capo:[
    ['Grazie, Astra. Credevamo che non sarebbe venuto nessuno.','Le tasse pesano, ma stanotte avete fatto la vostra parte.','Farò la mia parte anche domani.'],
    ['{v} è salvo, e lo dobbiamo a voi.','C\'è chi mugugna contro il castello. Gli racconterò questa notte.','Raccontala com\'è andata. Basterà.'],
    ['Vi ringrazio a nome di tutti. Anche di chi è rimasto dietro le finestre.','Qualcuno ha ancora paura di voi. Dategli tempo.','Ne ho un anno.'],
    ['Abbiamo riaperto le porte, una per una. Grazie.','Non capita spesso che il castello mantenga una promessa.','Allora ci rivedremo: ne ho fatte altre.'],
    ['Siete arrivata in tempo. Grazie, davvero.','Abbiamo pane e una zuppa calda, se vi fermate.','Un\'altra volta. Là fuori è ancora buio.']],
   giovani:['Grazie. Ricordo solo il freddo.','Non dimenticherò chi mi ha fermat{o}.','Quando servirà, saprò da che parte stare.']},
  {fino:75,umore:'ostile',capo:[
    ['I mannari se ne sono andati. Adesso potete andarvene anche voi.','Non aspettatevi applausi: qui abbiamo fame.','Non sono venuta per gli applausi.'],
    ['Prima l\'esattore, poi i lupi, poi voi. Non so chi ci costi di più.','Prendete quello che dovete e lasciateci in pace.','Dei tre, sono l\'unica che stanotte vi ha difeso.'],
    ['Dov\'eravate quando hanno sfondato la prima porta?','Un trono preso a un altro non fa una regina.','No. Ma stanotte ha fatto la differenza.'],
    ['Vi diremo grazie quando ci ridarete il grano.','Mezza piazza sta con i ribelli, e io non li fermerò.','Di\' loro che combatto gli stessi mostri.'],
    ['Avete finito? Bene. La strada per il castello è quella.','Qui le streghe non le bruciamo. Non ancora.','Chiudete bene le porte, stanotte.']],
   giovani:['Mi avete colpit{o} forte. Grazie, credo.','Vi devo la pelle, non la fedeltà.','Non chiedetemi di inchinarmi.']},
  {fino:101,umore:'odia',capo:[
    ['Bugiarda! I mannari li avete mandati voi!','Ci fate mordere di notte e poi ci salvate, così paghiamo due volte!','Se fossero miei, non sarei qui a sanguinare.'],
    ['Eccola, la padrona dei lupi! Guardatele gli occhi!','Avete mandato i mannari a {v} perché ci siamo ribellati!','Vi siete ribellati, e io sono venuta lo stesso.'],
    ['Fuori da {v}, strega! Questo sangue è colpa vostra!','Prima di voi non c\'era nessun mannaro. Li avete portati voi, tutti!','C\'erano già. Solo che nessuno vi aveva avvertiti.'],
    ['Avete venduto i nostri figli alla luna, e adesso ce li riportate?','Tutta la valle saprà che i mannari li manda il vostro trono!','Se mi obbedissero, stanotte avreste dormito.'],
    ['Non avvicinatevi! Sappiamo chi ha aperto le gabbie!','Voi mandate i mannari, voi li fate sparire. Un bel trucco per tenersi un trono.','Vorrei che fosse un trucco.']],
   giovani:['Siete stata voi a farmi questo!','Ho sentito la vostra voce, quando ero una bestia!','Non mi avete salvat{o}. Avete solo smesso.']}];
const fascia=reb=>FASCE.findIndex(f=>reb<f.fino);
NAMES.capo='Il capovillaggio'; NAMES.giovane='';
const lastDlg=[-1,-1,-1,-1];

// un giovane guerriero: sesso, corazza, capelli, colori
const newWarrior=k=>({f:k==='woman',o:rint(0,5),h:rint(0,4),c:rint(0,4),s:rint(0,3),p:Math.random()<.4,b:Math.random()});
function* meeting(){
  const F=FIELD, v=R.v[R.loc], n=PLACES[R.loc].n, i=fascia(v.reb), B=FASCE[i], w=(R.saved||[]).slice(0,5);
  F.meet=true; for(const b of F.beasts) if(b.k==='man'||b.k==='woman') b.gone=b.gone||.01; const luna=inLuna(R.loc)?R.lune[R.loc]:null; NAMES.capo=luna?`${luna.m.nome}, viceregina`:`${CAPI[R.loc][0]}, capovillaggio`; G.free=false; G.talked=true; keys={}; mouse.down=false; P.inv=99; seatUI(); $('skills').classList.add('hidden');
  yield ()=>P.ground;
  const dir=P.x<LOC.w-900?1:-1, x0=P.x+dir*(halfW()+90); P.f=dir; P.vx=0;
  const mk=(kind,q,st)=>({kind,st,x:x0+dir*q*58,tx:P.x+dir*(kind==='capo'?138:205+(q-1)*50),f:-dir,ph:q*1.3,go:true,umore:'',seed:hash(q,R.loc)});
  F.party=[mk('capo',0,{f:!!CAPI[R.loc][1],c:R.loc}),...w.map((s,q)=>mk('giovane',q+1,s))]; if(luna){ Object.assign(F.party[0],{maga:true,st:luna.m}); F.party.push(Object.assign(mk('giovane',w.length+1,luna.g),{lupo:true})); } G.view={x:P.x+dir*175,z:1,g:G.cam.g>.75?.8:.7};
  yield ()=>F.party.every(q=>!q.go);
  F.party.forEach(q=>q.umore=q.maga||q.lupo?'':B.umore); yield wait(.45);
  let k; do k=rint(0,4); while(k===lastDlg[i]); lastDlg[i]=k; const D=(luna?pick(luna.coppia?DIALOGHI_COPPIA:DIALOGHI_LUNA):B.capo[k]).map(s=>s.replaceAll('{v}',n));
  yield say('capo',D[0]); yield say('capo',D[1]);
  if(w.length){ F.speaker=1+rint(0,w.length-1); const g=F.party[F.speaker]; NAMES.giovane=`${g.st.nome}, ${g.st.f?'guerriera':'guerriero'}`; yield say('giovane',pick(B.giovani).replaceAll('{o}',g.st.f?'a':'o')); }
  yield say('astra',D[2]); yield* animaDelLupo(); if(babiecaQui()) yield* scambio();
  askReward(); yield ()=>!choosing;
  F.party.forEach(q=>{ if(q.kind!=='capo') q.umore=''; }); yield* recruit(w,(R.saved||[]).length);
  R.saved=[]; save(); F.meet=false; $('skills').classList.remove('hidden'); P.inv=1.2; G.free=true; G.view=null; callMount(); const door=farDoor(P.x); F.party.forEach((q,j)=>{ q.umore=''; q.tx=F.hired===j&&j&&F.toCart?P.x-Math.sign(P.x-F.mx||1)*297:door+j*12; q.go=true; q.leave=true; }); seatUI();
}
function updateParty(dt){ const F=FIELD; if(F.meet) F.beasts=F.beasts.filter(b=>!((b.k==='man'||b.k==='woman')&&(b.gone+=dt*2.5)>1)); if(!F.party) return; for(const q of F.party){ if(!q.go) continue; const d=q.tx-q.x, sp=(q.leave?175:q.kind==='capo'?165:180)*dt; if(Math.abs(d)<=sp){ q.x=q.tx; q.go=false; if(q.leave) q.gone=.01; else q.f=Math.sign(P.x-q.x)||1; } else { q.f=Math.sign(d); q.x+=q.f*sp; q.ph+=dt*(q.kind==='capo'?9:10.5); } }
  for(const q of F.party) if(q.gone) q.gone+=dt*3; F.party=F.party.filter(q=>!(q.gone>1)); }

/* ---------- aspetto ---------- */
const walkPose=(q,r=.62)=>({lean:.06,hip:-30.6+1.2*Math.abs(Math.sin(q)),L:[0,1].map(i=>[r*Math.sin(q+i*Math.PI),.12+1.05*r*Math.max(0,Math.cos(q+i*Math.PI))]),A:[[-.6*Math.sin(q),.35],[.6*Math.sin(q),.35]],nod:0});
const runPose=q=>({lean:.26,hip:-30+1.4*Math.abs(Math.sin(q)),L:[0,1].map(i=>[.8*Math.sin(q+i*Math.PI),.2+1.3*Math.max(0,Math.cos(q+i*Math.PI))]),A:[[-Math.sin(q),1.1],[Math.sin(q),1.1]],nod:0});
const STAND={hip:-30.6,L:[[-.16,.08],[.18,.1]],nod:0};
const UMORE={'':{...STAND,lean:.02,A:[[-.1,.25],[.15,.35]]},venera:{lean:.22,hip:-17.8,L:[[-.05,1.5],[1.4,1.4]],A:[[.3,.6],[.5,1.75]],nod:.75},ringrazia:{...STAND,lean:.12,A:[[-.05,.3],[.5,2.0]],nod:.45},ostile:{...STAND,lean:-.05,A:[[.5,1.75],[.62,1.6]],nod:-.1},odia:{...STAND,lean:.2,L:[[-.42,.12],[.45,.3]],A:[[-.3,1.9],[1.55,.12]],nod:.12},pugno:{...STAND,lean:.14,L:[[-.36,.1],[.4,.25]],A:[[-.15,.9],[2.35,.75]],nod:0}};
const SKIN=['#e2bfa6','#c99a78','#a87350','#efd2bf'], CAP=['#1d1a1c','#5a3520','#a65a2a','#c9a25c','#7d7a78','#56627a'];
// corazze: cuoio, maglia di ferro, tunica con cinghie, pelliccia, imbottita, scaglie
const ARMOR=[['#6b452c','#3c2617'],['#7c889c','#454f61'],['#8a3a34','#54201d'],['#5d5348','#342d26'],['#a08a5e','#665534'],['#4f7466','#2b443c']];
function paintWarrior(w,p){
  const s=skel(p), at=s.at, [A0,A1]=s.arms, sk=SKIN[w.s], dk=['#b59680','#9c7658','#7f553a','#c4a996'][w.s], [c,d]=ARMOR[w.o], hair=CAP[w.c], fat=w.f?.9:1.12; ctx.lineCap=ctx.lineJoin='round';
  if(w.o===3) blob([at(20,-4),at(17,3),at(6,-3),[s.hip.x-7,s.hip.y+13],[s.hip.x-15,s.hip.y+15],at(8,-10)],'#40372e');
  const arm=(A,b)=>{ const bare=w.o===2||w.o===3||(w.o===0&&!w.f); limb(s.sh,A.el,3.3*fat,2.6*fat,bare?(b?dk:sk):(b?d:c)); limb(A.el,A.h,2.5*fat,1.9,b?dk:sk); const v=k=>({x:lerp(A.el.x,A.h.x,k),y:lerp(A.el.y,A.h.y,k)}); limb(v(.32),v(.84),2.8*fat,2.3,b?'#2c1f16':'#4a3323'); ctx.fillStyle=b?dk:sk; ell(A.h.x+Math.sin(A.fa)*1.4,A.h.y+Math.cos(A.fa)*1.4,2.2,2.2); };
  arm(A0,true);
  for(const [i,L] of s.legs.entries()){ limb(s.hip,L.k,4*fat,2.9,i?'#4b4540':'#312d2a'); limb(L.k,L.f,2.9,2,i?'#5b3f2a':'#3a281b'); const e={x:Math.cos(L.sa),y:-Math.sin(L.sa)}; limb({x:L.f.x-e.x,y:L.f.y-1.4},{x:L.f.x+e.x*5.4,y:L.f.y+e.y*5.4-1},2.3,1.5,i?'#3a281b':'#23180f'); if(i){ ctx.strokeStyle='#caa777'; ctx.lineWidth=.7; for(const k of [.35,.6]) line(lerp(L.k.x,L.f.x,k)-2.5,lerp(L.k.y,L.f.y,k),lerp(L.k.x,L.f.x,k)+2.5,lerp(L.k.y,L.f.y,k)+.6); } }
  // falda e busto
  const bw=w.f?4.4:5.6; fillPoly([at(3,-bw),at(3,bw),[lerp(s.hip.x,s.legs[1].k.x,.62)+4.4,lerp(s.hip.y,s.legs[1].k.y,.62)],[lerp(s.hip.x,s.legs[0].k.x,.55)-4.6,lerp(s.hip.y,s.legs[0].k.y,.55)]],w.o===1?'#5b2630':d);
  blob([at(18.4,5.2*fat),at(13,w.f?5.8:6.4),at(7,w.f?4:5.6),at(0,bw+.5),at(0,-bw-.3),at(7,w.f?-3.8:-5.4),at(18.4,-5.2*fat)],lin(-6,0,7,0,d,c,c)); ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.fillStyle='rgba(235,242,255,.28)'; ctx.lineWidth=.7;
  if(w.o===1) for(let r=0;r<6;r++) for(let q=-2;q<=2;q++) ell(...at(3+r*2.5,q*2.1+(r%2)),.62,.5); if(w.o===5) for(let r=0;r<5;r++) for(let q=-2;q<=2;q++){ const e=at(4+r*3,q*2.2+(r%2)); ctx.beginPath(); ctx.arc(e[0],e[1],1.5,0,Math.PI); ctx.stroke(); } if(w.o===4) for(let q=-2;q<=2;q++) line(...at(2,q*2),...at(16,q*2.1)); if(w.o===0){ line(...at(16,1),...at(2,1)); for(const q of [5,9,13]) line(...at(q,-.6),...at(q,2.6)); }
  if(w.o===2){ ctx.strokeStyle='#33221a'; ctx.lineWidth=2; line(...at(17,-4),...at(4,4.6)); line(...at(17,4.6),...at(4,-4)); ctx.fillStyle='#d9b469'; ell(...at(10.5,.4),1.5,1.5); }
  ctx.strokeStyle='#2a1b12'; ctx.lineWidth=2.1; line(...at(2.4,bw+.4),...at(2.4,-bw-.2)); ctx.fillStyle='#d9b469'; ell(...at(2.4,2.6),1.4,1.4);
  if(w.o===3||w.o===0){ blob([at(21,-6),at(21.5,3),at(17,7),at(15,0),at(16.5,-7)],w.o===3?'#75695b':'#57493c'); fur({x:at(19,-5)[0],y:at(19,-5)[1]},{x:at(18,6)[0],y:at(18,6)[1]},3,3,3.6,w.o===3?'#857867':'#655546',w.c+3,6); } if(w.o===4) blob([at(22,-6),at(21,3),at(16.5,5),at(16,-6)],d);
  // testa
  const h=s.hd; limb({x:at(18,0)[0],y:at(18,0)[1]},{x:h.x-.3,y:h.y+2},w.f?1.8:2.5,w.f?1.8:2.4,dk); ctx.save(); ctx.translate(h.x,h.y); ctx.rotate((p.nod||0)*.5+p.lean*.25);
  if(w.h===1) blob([[-4,-5],[-7,0],[-7.5,9],[-4,13],[-1,8],[-1,-2]],hair); if(w.h===3){ ctx.strokeStyle=hair; ctx.lineWidth=2.6; ctx.beginPath(); ctx.moveTo(-4,-1); ctx.quadraticCurveTo(-8,5,-5.5,13); ctx.stroke(); ctx.fillStyle='#d9b469'; ell(-5.5,12,1.6,1); }
  ctx.fillStyle=lin(-3,0,6,0,dk,sk); ctx.beginPath(); ctx.moveTo(-1,-5.4); ctx.quadraticCurveTo(3.6,-5.5,4.2,-2.4); ctx.lineTo(4.4,-.8); ctx.lineTo(w.f?5.6:6,1.1); ctx.lineTo(4.8,1.6); ctx.lineTo(4.9,3.2); ctx.quadraticCurveTo(w.f?4.2:5.2,5.4,2.6,5.4); ctx.quadraticCurveTo(-.6,4.8,-2,2.4); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#f8f6f0'; ell(3,-.7,.95,.62); ctx.fillStyle='#1b1512'; ell(3.35,-.7,.5,.56); ctx.strokeStyle=hair; ctx.lineWidth=w.f?.55:.95; line(1.8,-2.1,4.3,w.f?-2:-1.8); ctx.strokeStyle=w.f?'#a14a4c':'#7d4a40'; ctx.lineWidth=.6; line(3.4,2.8,4.9,2.7);
  if(w.p){ ctx.strokeStyle=['#2f6fa8','#a8282f'][w.o%2]; ctx.lineWidth=.8; line(1.4,.6,4.2,.4); line(1.5,1.8,4.1,1.5); }
  ctx.fillStyle=hair; if(w.h===2){ ctx.globalAlpha=.4; ctx.beginPath(); ctx.arc(-.6,-1,5.1,Math.PI*.8,Math.PI*1.9); ctx.fill(); ctx.globalAlpha=1; blob([[3.4,-5],[1.4,-9.4],[-3,-9.6],[-6.6,-6],[-6.6,0],[-4,-3.4],[0,-5.6]]); } else { ctx.beginPath(); ctx.arc(-.5,-1.1,5.4,Math.PI*.74,Math.PI*1.94); ctx.quadraticCurveTo(1.6,-3.4,.9,-.6); ctx.quadraticCurveTo(-.8,-.4,-1.8,2.4); ctx.closePath(); ctx.fill(); if(w.h===4) ell(-5,-5.4,2.9,2.7); if(w.h===0){ ctx.strokeStyle=hair; ctx.lineWidth=1.3; for(const q of [-4,-2,0,2]) line(q,-5.6,q+1.4,-7.6); } }
  if(!w.f&&w.b>.45){ ctx.fillStyle=hair; ctx.beginPath(); ctx.moveTo(-1,1.2); ctx.quadraticCurveTo(1.4,3,3.6,2); ctx.lineTo(5,3.4); ctx.quadraticCurveTo(5.2,w.b>.75?9:6.6,2.6,w.b>.75?8.6:6.4); ctx.quadraticCurveTo(-.6,5.4,-1,1.2); ctx.fill(); } ctx.restore();
  if(w.o===5||w.o===1){ ctx.fillStyle=w.o===1?'#97a4b8':'#6d9484'; ell(s.sh.x-.4,s.sh.y+.4,4.1,3.5); ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=.7; ctx.stroke(); }
  arm(A1,false);
}
function paintChief(st,p,staff){
  const s=skel(p), at=s.at, [A0,A1]=s.arms, S=[['#2f4d63','#1b2e3d'],['#5e2f3b','#371a23'],['#47543a','#293220'],['#5a4a75','#342a47']][st.c%4], grey=['#d9d5cd','#b5afa6','#efece6'][st.c%3]; ctx.lineCap=ctx.lineJoin='round';
  const arm=(A,b)=>{ limb(s.sh,A.el,3.8,3.8,b?S[1]:S[0]); blob([[A.el.x-3,A.el.y-3],[A.el.x+3,A.el.y-3],[A.h.x+2.4,A.h.y-2],[A.h.x-1,A.h.y+4.4],[A.el.x-3,A.el.y+4.6]],b?S[1]:S[0]); ctx.fillStyle=b?'#b69780':'#dcbba3'; ell(A.h.x+Math.sin(A.fa)*1.5,A.h.y+Math.cos(A.fa)*1.5,2.1,2.1); };
  arm(A0,true); if(staff){ ctx.strokeStyle='#5a3f28'; ctx.lineWidth=2; line(A0.h.x+1,A0.h.y-24,A0.h.x+1,-.5); ctx.fillStyle='#d9b469'; ell(A0.h.x+1,A0.h.y-26,2.7,2.7); }
  for(const L of s.legs){ limb(L.k,L.f,2.7,2,'#2a2320'); limb({x:L.f.x-1,y:L.f.y-1.4},{x:L.f.x+5.4,y:L.f.y-1},2.3,1.5,'#1a1411'); }
  const q=(L,k)=>[lerp(L.k.x,L.f.x,k),lerp(L.k.y,L.f.y,k)], f1=q(s.legs[1],.68), f0=q(s.legs[0],.68); blob([at(18,4.6),at(9,7),at(2,7),[s.legs[1].k.x+3.6,s.legs[1].k.y-2],[f1[0]+4,f1[1]],[(f1[0]+f0[0])/2,Math.max(f1[1],f0[1])+2.4],[f0[0]-4.4,f0[1]],at(0,-7),at(10,-6.4),at(18,-5.4)],lin(-8,0,9,0,S[1],S[0],S[0])); ctx.strokeStyle='#caa45c'; ctx.lineWidth=1.1; ctx.beginPath(); ctx.moveTo(...at(16,3.4)); ctx.quadraticCurveTo(...at(4,3),f1[0]+1,f1[1]+1); ctx.stroke(); ctx.strokeStyle='#2a1b12'; ctx.lineWidth=2; line(...at(3,7),...at(3,-6.6)); blob([at(21,-6),at(21.5,3),at(17,7),at(14.6,1),at(16,-7)],'#6d6052'); ctx.strokeStyle='#e0bd72'; ctx.lineWidth=1.1; ctx.beginPath(); ctx.moveTo(...at(17,5.6)); ctx.quadraticCurveTo(...at(7,6.4),...at(16,-1)); ctx.stroke(); ctx.fillStyle='#e0bd72'; ell(...at(9.6,4.8),1.9,1.9);
  const h=s.hd; ctx.save(); ctx.translate(h.x,h.y); ctx.rotate((p.nod||0)*.5+p.lean*.25); if(st.f){ blob([[-3,-5],[-7.6,-3],[-8,3],[-5,6],[-1,3]],grey); } else blob([[-2,-5],[-6.6,-2],[-6.4,5],[-3,6],[0,2]],grey);
  ctx.fillStyle=lin(-3,0,6,0,'#b69780','#dcbba3'); ctx.beginPath(); ctx.moveTo(-1,-5.4); ctx.quadraticCurveTo(3.6,-5.5,4.2,-2.4); ctx.lineTo(4.5,-.8); ctx.lineTo(6.4,1.4); ctx.lineTo(4.8,1.9); ctx.lineTo(4.6,4.6); ctx.lineTo(-1.6,4); ctx.closePath(); ctx.fill(); ctx.fillStyle='#1b1512'; ell(3.3,-.8,.55,.6); ctx.strokeStyle=grey; ctx.lineWidth=1.1; line(1.8,-2.4,4.5,-1.9); ctx.strokeStyle='rgba(110,70,50,.6)'; ctx.lineWidth=.5; line(1,1,2.6,2.4); line(1.4,-4,3.8,-3.8);
  if(!st.f){ ctx.fillStyle=lin(0,1,3,12,'#a8a29a',grey); ctx.beginPath(); ctx.moveTo(-1.6,.4); ctx.quadraticCurveTo(1,2.8,4.8,2.2); ctx.quadraticCurveTo(6.4,5,4.4,10.4); ctx.quadraticCurveTo(1.6,12.4,-.4,7.4); ctx.closePath(); ctx.fill(); } else { ctx.strokeStyle='#8a4a48'; ctx.lineWidth=.6; line(3.2,3,4.8,2.9); }
  ctx.fillStyle=S[1]; ctx.beginPath(); ctx.moveTo(-6.4,-2.6); ctx.quadraticCurveTo(-7,-9.4,-.5,-9.4); ctx.quadraticCurveTo(5,-9,5,-3.6); ctx.closePath(); ctx.fill(); ctx.fillStyle='#6d6052'; ctx.beginPath(); ctx.roundRect(-7.2,-4.6,13,2.9,1.4); ctx.fill(); ctx.restore(); arm(A1,false);
}
function drawParty(t){ const F=FIELD; if(!F.party) return; const rim=(S,fn)=>rimmed(0,0,74,150,74,12,'rgba(180,215,255,.75)',clamp(DPR*SC*ZMAX,.6,2),()=>{ ctx.scale(S,S); fn(); });
  for(const q of F.party.slice().reverse()){ if(Math.abs(q.x-G.cam.x)>halfW()+120) continue; ctx.fillStyle='rgba(0,0,0,.42)'; ell(q.x,GY+3,24,5); if(q.maga||q.lupo){ const m=q.go?Math.floor(((q.ph/TAU)%1)*8):-1; ctx.save(); ctx.globalAlpha=clamp(1-(q.gone||0),0,1); q.maga?drawMember(comeRegina(q.st),q.x,GY,q.f,m,false):drawLupo(q.st,q.x,q.f,m); ctx.restore(); continue; } ctx.save(); ctx.globalAlpha=clamp(1-(q.gone||0),0,1); const n=q.go?Math.floor(((q.ph/TAU)%1)*8):-1, capo=q.kind==='capo'; let u=q.umore; if(u==='odia'&&!capo) u=q.seed>.4?'pugno':'ostile'; const shakeY=q.umore==='odia'?-Math.abs(Math.sin(t*7+q.seed*9))*2.5:0; ctx.translate(q.x,GY+1+shakeY); ctx.scale(q.f,1); const pose=n>=0?walkPose(n/8*TAU):UMORE[u];
    if(capo) sprite(`capo${n}${u}`,0,0,152,166,76,152,()=>rim(1.7,()=>paintChief(q.st,pose,u!=='ringrazia'))); else sprite(`g${styleKey(q.st)}${n}${u}`,0,0,152,166,76,152,()=>rim(1.72,()=>paintWarrior(q.st,pose))); ctx.restore();
    if(F.names&&!capo){ ctx.textAlign='center'; ctx.font='700 15px "Cormorant Garamond",Georgia,serif'; ctx.lineWidth=3.4; ctx.strokeStyle='rgba(6,8,16,.85)'; const y=GY-138-(F.party.indexOf(q)%2)*18; ctx.strokeText(q.st.nome,q.x,y); ctx.fillStyle='#f3e3b4'; ctx.fillText(q.st.nome,q.x,y); } } }
const styleKey=w=>`${+w.f}${w.o}${w.h}${w.c}${w.s}${+w.p}${Math.floor(w.b*9)}`;
const partyHead=who=>{ const p=FIELD&&FIELD.party, q=p&&(who==='capo'?p[0]:p[F_sp()]); return q?[q.x,GY-(q.umore==='venera'?104:134)]:null; }, F_sp=()=>FIELD.speaker||1;


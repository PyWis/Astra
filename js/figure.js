/* ---------------- FIGURE: scheletro ----------------
   Angoli: 0 = verso il basso, positivo = in avanti. Le figure sono alte circa 66 unità e poi scalate. */
function skel(p){ const hip={x:0,y:p.hip}, u={x:Math.sin(p.lean),y:-Math.cos(p.lean)}, up=d=>({x:hip.x+u.x*d,y:hip.y+u.y*d}), sh=up(17), hd=up(26); hd.x+=Math.sin(p.nod||0)*3;
  const legs=p.L.map(([th,kn])=>{ const k={x:Math.sin(th)*15,y:hip.y+Math.cos(th)*15}, sa=th-kn; return {k,sa,f:{x:k.x+Math.sin(sa)*15,y:k.y+Math.cos(sa)*15}}; });
  const arms=p.A.map(([a,e])=>{ const el={x:sh.x+Math.sin(a)*11,y:sh.y+Math.cos(a)*11}, fa=a+e; return {el,fa,h:{x:el.x+Math.sin(fa)*10.5,y:el.y+Math.cos(fa)*10.5}}; });
  return {hip,u,sh,hd,legs,arms,at:(d,w)=>[hip.x+u.x*d-u.y*w,hip.y+u.y*d+u.x*w]}; }

/* ---------------- ASTRA ---------------- */
const ASTRA={
  charge:{lean:-.1,hip:-29.5,L:[[-.35,.25],[.45,.45]],A:[[.75,1.05],[.55,1.35]]},
  throw:{lean:.34,hip:-27.5,L:[[-.75,.15],[.85,.75]],A:[[-1.0,.5],[1.5,.08]]},
  kneel:{lean:.62,hip:-18,L:[[-.05,1.5],[1.4,1.4]],A:[[-.9,.4],[.12,.1]],nod:.4},
  raise:{lean:-.06,hip:-30.6,L:[[-.2,.1],[.2,.12]],A:[[-2.0,-.35],[2.05,.35]],nod:-.2},
  beam:{lean:.24,hip:-28,L:[[-.7,.1],[.7,.65]],A:[[1.38,.12],[1.55,.02]]},
  dash:{lean:.72,hip:-24,L:[[-1.05,.25],[1.1,.9]],A:[[-1.5,.2],[-1.1,.3]]},
  guard:{lean:-.04,hip:-28.6,L:[[-.4,.2],[.45,.5]],A:[[.7,1.2],[1.25,.75]]},
  sit:{lean:-.1,hip:-18.5,L:[[1.36,1.2],[1.5,1.62]],A:[[.35,1.15],[.55,.95]]}};
function astraTarget(){
  const t=G?G.t:0; if(G&&G.seated) return ASTRA.sit; if(P.over) return P.over;
  const sp=Math.abs(P.vx), r=clamp(sp/300,0,1.15);
  if(!P.ground) return P.vy<0?{lean:.1,hip:-31,L:[[-.55,.7],[1.0,1.5]],A:[[-1.2,.5],[1.1,.7]]}:{lean:.05,hip:-31,L:[[-.3,.5],[.45,.8]],A:[[-1.9,.3],[1.7,.35]]};
  if(P.land>0) return {lean:.24,hip:-26,L:[[.35,.9],[.9,1.3]],A:[[-.7,.6],[.7,.8]]};
  if(sp>15){ const q=P.phase, L=[0,1].map(i=>{ const s=q+i*Math.PI; return [.78*r*Math.sin(s),.12+1.3*r*Math.max(0,Math.cos(s))]; }); return {lean:.08+.16*r,hip:-31+1.8*r*Math.abs(Math.sin(q)),L,A:[[-.85*r*Math.sin(q),.5+.6*r],[.85*r*Math.sin(q),.5+.6*r]]}; }
  const b=Math.sin(t*2.1); return {lean:.02+b*.012,hip:-30.7+b*.3,L:[[-.14,.08],[.16,.12]],A:[[-.12+b*.03,.3],[.2-b*.02,.45]]};
}
// aspetto: acconciatura e colore dei capelli. [ombra, medio, luce, ciocche, sopracciglia]
const HAIR={biondi:['#8f6a30','#d2a552','#f3d58c','110,75,30','#8a6231'],neri:['#07080d','#1e212c','#525b72','120,135,170','#14151b'],castani:['#2e1a10','#5a3520','#96633c','60,34,18','#3a2214'],grigi:['#4c4a4b','#7d7a78','#b9b6b2','60,58,58','#55524f'],rossi:['#5a1510','#a5341f','#e8794a','70,14,8','#6e2415'],bianchi:['#8d98ab','#d9e0ea','#ffffff','95,108,135','#8b93a3']};
const LOOK0={stile:'coda',tinta:'biondi'}; let trial=null;
const look=()=>trial||(R&&R.look)||LOOK0, hairAt=h=>look().stile==='coda'?[h.x-5.4,h.y-4.6]:[h.x-3.6,h.y-.6];
const local=(q,x,y,f)=>[(q.x-x)/(CS*f),(q.y-y)/CS];
const handPos=()=>{ const h=skel(P.pose).arms[1].h; return {x:P.x+P.f*CS*(h.x+2),y:P.y+P.off+CS*h.y}; };
// coda di capelli, mantello e gonna sono catene fisiche
const CH={hair:{n:8,s:7.2,g:900,w:.5},cape:{n:6,s:13.5,g:700,w:.42},skirt:{n:5,s:10.5,g:1300,w:.22}};
function anchors(){ const s=skel(P.pose), W=(a)=>({x:P.x+P.f*CS*a[0],y:P.y+P.off+CS*a[1]}); return {hair:W(hairAt(s.hd)),cape:W(s.at(17,-3)),skirt:W(s.at(1,-4.6))}; }
function initChains(){ const A=anchors(); P.ch={}; for(const k in CH) P.ch[k]=Array.from({length:CH[k].n},(_,i)=>{ const x=A[k].x-P.f*i*4, y=A[k].y+i*CH[k].s; return {x,y,px:x,py:y}; }); }
function updateChains(dt){
  if(dt<=0) return; const A=anchors(), sp=Math.min(1.3,Math.abs(P.vx)/300), mg=G.beam||G.circle&&G.circle.a>.3?1:0, wind=Math.sin(G.t*1.7)*.16+Math.sin(G.t*4.1)*.07;
  for(const key in CH){ const C=CH[key], c=P.ch[key], b=C.w*(.34+sp*1.9+wind+mg*2.2); c[0].x=c[0].px=A[key].x; c[0].y=c[0].py=A[key].y;
    for(let i=1;i<c.length;i++){ const q=c[i], vx=(q.x-q.px)*.9, vy=(q.y-q.py)*.9; q.px=q.x; q.py=q.y; q.x+=vx+(-P.f*b*900+Math.sin(G.t*6+i*1.1)*(40+sp*170))*dt*dt; q.y+=vy+(C.g-mg*600)*dt*dt; }
    for(let it=0;it<6;it++) for(let i=1;i<c.length;i++){ const a=c[i-1], d=c[i], dx=d.x-a.x, dy=d.y-a.y, l=Math.hypot(dx,dy)||1, e=(l-C.s)/l; if(i===1){ d.x-=dx*e; d.y-=dy*e; } else { a.x+=dx*e*.5; a.y+=dy*e*.5; d.x-=dx*e*.5; d.y-=dy*e*.5; } }
    const fl=GY-floorH(P.x)-1; if(key!=='hair') for(const q of c) if(q.y>fl&&P.y<=fl+3) q.y=fl; }
}
// nastro lungo una catena di punti, con larghezza variabile
function ribbon(p,wf,c,ox=0){ const L=[],R=[]; for(let i=0;i<p.length;i++){ const a=p[Math.max(0,i-1)], b=p[Math.min(p.length-1,i+1)], dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy)||1, w=wf(i/(p.length-1)), nx=-dy/l, ny=dx/l; L.push([p[i][0]+nx*(w+ox),p[i][1]+ny*(w+ox)]); R.push([p[i][0]-nx*(w-ox),p[i][1]-ny*(w-ox)]); }
  const s=q=>{ for(let i=1;i<q.length-1;i++) ctx.quadraticCurveTo(q[i][0],q[i][1],(q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2); ctx.lineTo(...q[q.length-1]); };
  ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(...L[0]); s(L); R.reverse(); ctx.lineTo(...R[0]); s(R); ctx.closePath(); ctx.fill(); }
// disegna Astra in coordinate locali (guarda verso +x)
// abito = {veste:[r,g,b], pelle:[chiara,ombra]} cambia i colori di Astra: serve alle viceregine, vestite come lei ma colorate
let abito=null; const pelle=(c,ombra)=>abito?abito.pelle[ombra]:c, stoffa=c=>!abito?c:'#'+[1,3,5].map((i,k)=>Math.round(parseInt(c.slice(i,i+2),16)*abito.veste[k]/255).toString(16).padStart(2,'0')).join('');
function paintAstra(p,ch,t,mag){
  const s=skel(p), [A0,A1]=s.arms, [L0,L1]=s.legs, at=s.at; ctx.lineCap=ctx.lineJoin='round';
  // mantello velato, due strati
  ribbon(ch.cape,k=>3+k*9,abito?stoffa('#b0c0dc')+'b0':'rgba(176,192,220,.62)',1.5); ribbon(ch.cape,k=>2.4+k*6,abito?stoffa('#ecf1fa')+'c0':'rgba(236,241,250,.72)',-1); ctx.strokeStyle='rgba(120,140,180,.45)'; ctx.lineWidth=.5; for(const o of [-1,1]){ ctx.beginPath(); ch.cape.forEach((q,i)=>ctx.lineTo(q[0]+o*i*.7,q[1]+o*i*.6)); ctx.stroke(); }
  // coda di cavallo bionda
  const hc=HAIR[look().tinta], tail=look().stile==='coda', hw=k=>tail?.9+3.5*Math.sin(Math.min(1,k*1.25+.12)*Math.PI*.82)*(1-k*.45):(3.4+1.9*Math.sin(Math.min(1,k*1.5)*Math.PI*.5))*(1-Math.pow(k,3)*.72); ribbon(ch.hair,hw,hc[0]); ribbon(ch.hair,k=>hw(k)*.72,hc[1],-.5); ribbon(ch.hair,k=>hw(k)*.34,hc[2],-1); ctx.strokeStyle=`rgba(${hc[3]},.6)`; ctx.lineWidth=.4; for(const o of [-1.3,.3,1.6]){ ctx.beginPath(); ch.hair.forEach((q,i)=>ctx.lineTo(q[0]+o*Math.sin(i*.6),q[1]+o)); ctx.stroke(); }
  const sleeve=(A,back)=>{ const c=(back?['#8995ae','#a5b0c6']:['#c9d2e2','#f4f6fb']).map(stoffa), m={x:lerp(s.sh.x,A.el.x,.35),y:lerp(s.sh.y,A.el.y,.35)};
    limb(s.sh,A.el,2.5,2.1,back?pelle('#b8a08f',1):pelle('#edd6c5',0)); // la manica cade dal braccio e lascia scoperta la spalla
    const dx=clamp(P?-P.vx*P.f*.012:-3,-4,4)-2; blob([[m.x-2.6,m.y-1],[m.x+2.6,m.y-1],[A.el.x+2.6,A.el.y+.6],[A.el.x+dx*.5,A.el.y+7],[A.el.x+dx-3,A.el.y+16],[A.el.x+dx-6,A.el.y+13],[m.x-3.2,m.y+5]],c[0]); blob([[m.x-2.4,m.y-1.4],[m.x+2.6,m.y-1.2],[A.el.x+2.5,A.el.y],[A.el.x+dx*.6-1,A.el.y+7],[m.x-2.6,m.y+3.4]],c[1]);
    limb(A.el,A.h,2,1.6,back?pelle('#b8a08f',1):pelle('#edd6c5',0)); const v=k=>({x:lerp(A.el.x,A.h.x,k),y:lerp(A.el.y,A.h.y,k)}); limb(v(.3),v(.86),2.35,2,back?'#6f7d99':'#b9c6dc'); ctx.fillStyle=back?'#6ba9dd':'#8fd6ff'; const g=v(.58); ell(g.x,g.y,.9,.9);
    ctx.fillStyle=back?pelle('#c4ab99',1):pelle('#f3dfd0',0); const d={x:Math.sin(A.fa),y:Math.cos(A.fa)}; ell(A.h.x+d.x,A.h.y+d.y,1.8,1.8); if(mag){ ctx.strokeStyle=ctx.fillStyle; ctx.lineWidth=.9; for(const q of [-.55,-.15,.25,.65]) line(A.h.x+d.x,A.h.y+d.y,A.h.x+Math.sin(A.fa+q)*5,A.h.y+Math.cos(A.fa+q)*5); } };
  const leg=(L,back)=>{ limb(s.hip,L.k,3.7,2.7,back?'#333e50':lin(-5,0,6,0,'#475468','#7d8ba1')); const d={x:Math.sin(L.sa),y:Math.cos(L.sa)}, fw={x:d.y,y:-d.x}, v=k=>({x:L.k.x+d.x*k,y:L.k.y+d.y*k}); limb(L.k,L.f,2.6,1.9,back?'#333e50':'#66748a');
    const c=back?'#0c0d14':'#1b1d28'; limb(v(3.2),v(13.4),2.95,2,c); blob([[v(13).x-fw.x*2.2,v(13).y-fw.y*2.2],[v(12).x+fw.x*2,v(12).y+fw.y*2],[v(13.8).x+fw.x*7,v(13.8).y+fw.y*7],[v(15.4).x+fw.x*7,v(15.4).y+fw.y*7],[v(15.6).x-fw.x*2.4,v(15.6).y-fw.y*2.4]],c);
    if(!back){ ctx.strokeStyle='#5a6072'; ctx.lineWidth=.8; for(const q of [4.2,7.4,10.6]) line(v(q).x-fw.x*2.4,v(q).y-fw.y*2.4,v(q).x+fw.x*2.5,v(q).y+fw.y*2.5); ctx.fillStyle='#c3cddd'; for(const q of [4.2,7.4,10.6]) ctx.fillRect(v(q).x+fw.x*.8-.6,v(q).y-.6,1.3,1.3); ctx.strokeStyle='rgba(190,205,235,.4)'; ctx.lineWidth=.5; line(v(4).x+fw.x*2.6,v(4).y+fw.y*2.6,v(12).x+fw.x*1.9,v(12).y+fw.y*1.9); } };
  sleeve(A0,true);
  // gonna: pannello interno crema, poi quello esterno bianco, aperti davanti
  const sk=ch.skirt, e=sk[sk.length-1], m2=sk[2], kn=L1.k, k0=L0.k; blob([at(2,3.6),[k0.x+3,k0.y+3],[k0.x+1,k0.y+13],[e[0]+5,e[1]+1],[e[0]-1,e[1]+2],m2,at(2,-4)],'#a8977f');
  leg(L0,true); leg(L1,false);
  const fr=[lerp(s.hip.x,kn.x,.82)+1.2,lerp(s.hip.y,kn.y,.82)+2]; const pan=[at(3.5,4.9),[lerp(at(1,5)[0],fr[0],.55)+1.4,lerp(at(1,5)[1],fr[1],.55)],fr,[lerp(fr[0],e[0],.42),Math.max(fr[1],e[1])+4],[e[0]+1,e[1]+2.6],[e[0]-3,e[1]],[m2[0]-2.2,m2[1]],at(3.5,-5)];
  blob(pan,lin(-10,0,9,0,...['#aeb9cd','#eef1f7','#ffffff','#ccd5e4'].map(stoffa))); ctx.strokeStyle='rgba(110,128,165,.5)'; ctx.lineWidth=.55; for(const k of [.2,.42,.64,.84]){ const q=[lerp(e[0],fr[0],k),lerp(e[1],fr[1],k)+2], o=at(2,lerp(-4,4,k)); ctx.beginPath(); ctx.moveTo(...o); ctx.quadraticCurveTo(lerp(o[0],q[0],.4)-1,lerp(o[1],q[1],.55),...q); ctx.stroke(); }
  // corpetto d'argento
  blob([at(-1,4.8),at(4,4.4),at(8,3.7),at(13,5.6),at(17,4.4),at(18.6,1),at(18.4,-3.6),at(14,-5),at(8,-3.6),at(3,-4.8),at(-1,-5)],lin(-5,0,6,0,'#76839c','#cbd4e3','#f3f6fb','#aeb9cd')); fillPoly([at(18.4,-2.4),at(19.4,1),at(17.6,4.2),at(14.6,4.6),at(16,.6)],pelle('#edd6c5',0));
  ctx.strokeStyle='rgba(70,85,120,.65)'; ctx.lineWidth=.5; for(const w of [-1.8,1.2]){ ctx.beginPath(); ctx.moveTo(...at(4,w*1.2)); ctx.lineTo(...at(9,w)); ctx.lineTo(...at(14.5,w*1.35)); ctx.stroke(); } ctx.strokeStyle='#f8fbff'; ctx.lineWidth=.8; ctx.beginPath(); ctx.moveTo(...at(18.2,-2.6)); ctx.lineTo(...at(15.6,.6)); ctx.lineTo(...at(14.2,5)); ctx.stroke();
  fillPoly([at(4.6,-4.9),at(4.6,4.9),at(1.4,5.2),at(-1.6,2),at(1.4,-5)],'#5d6b85'); ctx.fillStyle='#eaf6ff'; const mo=at(1.9,1.8); crescent(mo[0],mo[1],1.9);
  // collo e testa
  const h=s.hd; limb({x:at(18,.4)[0],y:at(18,.4)[1]},{x:h.x-.4,y:h.y+2},1.7,1.7,pelle('#dcc0ae',1)); ctx.save(); ctx.translate(h.x,h.y); ctx.rotate(p.lean*.35+(p.nod||0)*.5);
  ctx.fillStyle=lin(-3,0,6,0,pelle('#d9bca9',1),pelle('#f6e2d5',0)); ctx.beginPath(); ctx.moveTo(-1,-5.4); ctx.quadraticCurveTo(3.4,-5.4,4,-2.6); ctx.quadraticCurveTo(4.1,-1.5,4.3,-.9); ctx.lineTo(5.6,1); ctx.quadraticCurveTo(5.6,1.5,4.7,1.5); ctx.quadraticCurveTo(5.2,2.1,4.7,2.6); ctx.quadraticCurveTo(5,3.2,4.4,3.5); ctx.quadraticCurveTo(4.2,5.2,2.6,5.2); ctx.quadraticCurveTo(-.2,4.6,-1.6,2.6); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(205,110,100,.2)'; ell(2.4,1.8,1.5,1); ctx.fillStyle='#fbfdff'; ell(3,-.5,1,.68); ctx.fillStyle='#2f7fc4'; ell(3.35,-.5,.58,.64); ctx.fillStyle='#0d1524'; ell(3.5,-.5,.28,.34); ctx.strokeStyle='#2a1c18'; ctx.lineWidth=.42; ctx.beginPath(); ctx.moveTo(1.9,-.6); ctx.quadraticCurveTo(3,-1.5,4.1,-.9); ctx.stroke(); ctx.strokeStyle=hc[4]; ctx.lineWidth=.5; line(2,-2.2,4.1,-1.8); ctx.fillStyle='#b4545a'; ctx.beginPath(); ctx.moveTo(3.4,2.5); ctx.lineTo(5,2); ctx.lineTo(5,2.7); ctx.quadraticCurveTo(4.3,3.3,3.4,2.5); ctx.fill();
  ctx.fillStyle=lin(-5,-6,3,3,hc[0],hc[1],hc[2],hc[1]); ctx.beginPath(); ctx.moveTo(4.2,-3); ctx.quadraticCurveTo(3.6,-7.2,-.6,-7.2); ctx.quadraticCurveTo(-5.8,-7,-6,-2.6); ctx.quadraticCurveTo(-5.8,1.4,-2.6,3); ctx.quadraticCurveTo(-1.2,2,-.7,.2); ctx.quadraticCurveTo(.4,.4,.9,2.2); ctx.quadraticCurveTo(1.7,0,1.4,-2.2); ctx.quadraticCurveTo(2.8,-2.5,4.2,-3); ctx.fill();
  ctx.fillStyle=pelle('#e8cbb8',0); ell(-.6,.6,.9,1.3); ctx.strokeStyle=`rgba(${hc[3]},.7)`; ctx.lineWidth=.4; for(const y of [-6,-4.6,-3,-1.2]){ ctx.beginPath(); ctx.moveTo(2.6,-4.6+y*.12); ctx.quadraticCurveTo(-1,y-.6,-5.4,-4); ctx.stroke(); } ctx.strokeStyle=hc[2]; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(3.4,-4.6); ctx.quadraticCurveTo(.6,-2.4,1.5,2.8); ctx.stroke();
  if(tail){ ctx.strokeStyle='#5d6b85'; ctx.lineWidth=1.5; line(-5.6,-5.8,-4.6,-3.4); }
  else { // sciolti: la chioma copre la nuca e scende davanti alla spalla
    ctx.fillStyle=lin(-6,-3,0,12,hc[1],hc[0]); ctx.beginPath(); ctx.moveTo(-5.9,-3); ctx.quadraticCurveTo(-7.4,4,-6.4,11); ctx.quadraticCurveTo(-3.4,13,-1.7,10); ctx.quadraticCurveTo(-.2,5,.7,-.6); ctx.quadraticCurveTo(-1.8,-3,-5.9,-3); ctx.fill(); ctx.strokeStyle=hc[2]; ctx.lineWidth=.6; for(const q of [0,1.7,3.3]){ ctx.beginPath(); ctx.moveTo(-4.6+q*1.2,-1.6); ctx.quadraticCurveTo(-5.4+q,4,-5+q,10.4); ctx.stroke(); } }
  if(look().stile==='corona'){ ctx.save(); ctx.translate(-.9,-5.1); ctx.rotate(-.13); ctx.scale(.86,.86); paintCrown(); ctx.restore(); } ctx.restore();
  sleeve(A1,false);
}
function drawAstra(x,y,f,p,chains,t,mag,zoom){
  const ch={}; for(const k in chains) ch[k]=chains[k].map(q=>local(q,x,y,f));
  rimmed(x,y,150,150,150,30,mag?'rgba(150,215,255,.95)':'rgba(170,205,250,.8)',zoom,()=>{ ctx.translate(x,y); ctx.scale(f*CS,CS); paintAstra(p,ch,t,mag); });
}

/* ---------------- IL RE E LE GUARDIE ---------------- */
const KING={
  sit:{lean:-.08,hip:-18.5,L:[[1.3,1.25],[1.48,1.5]],A:[[.4,1.05],[.5,1.0]]},
  sitTalk:{lean:.06,hip:-18.5,L:[[1.3,1.25],[1.48,1.5]],A:[[.4,1.05],[.95,1.1]],nod:.1},
  sitAngry:{lean:.2,hip:-18.5,L:[[1.25,1.35],[1.42,1.6]],A:[[.45,1.0],[1.35,.35]],nod:.2},
  scared:{lean:-.3,hip:-18.5,L:[[1.5,1.0],[1.65,1.1]],A:[[1.5,1.2],[1.8,1.0]],nod:-.3},
  hurt:{lean:-.42,hip:-18.5,L:[[1.7,.6],[1.5,.4]],A:[[-1.2,-.3],[2.4,.3]],nod:-.6},
  stand:{lean:0,hip:-30.6,L:[[-.14,.08],[.16,.1]],A:[[-.05,.3],[.35,.7]]},
  kneel:{lean:.3,hip:-18,L:[[-.05,1.5],[1.4,1.4]],A:[[.2,.5],[.35,.8]],nod:.7}};
function updateFig(f,dt){ let T=f.tgt; if(f.run){ f.x+=f.vx*f.f*dt; f.phase+=dt*13; const g=GY-floorH(f.x); f.y=lerp(f.y,g,1-Math.exp(-dt*14)); const q=f.phase; T={lean:.32,hip:-29.5+1.6*Math.abs(Math.sin(q)),L:[0,1].map(i=>[.8*Math.sin(q+i*Math.PI),.2+1.3*Math.max(0,Math.cos(q+i*Math.PI))]),A:[[2.4+.3*Math.sin(q*2),.4],[2.2-.3*Math.sin(q*2),.5]],nod:.1}; } mixPose(f.pose,T,1-Math.exp(-dt*(f.run?24:9))); }
function paintKing(K,t){
  const s=skel(K.pose), at=s.at, [A0,A1]=s.arms, [L0,L1]=s.legs, sway=Math.sin(t*(K.run?13:1.4))*(K.run?3:.6), run=K.run; ctx.lineCap=ctx.lineJoin='round';
  // manto con bordo d'ermellino
  const cx=run?-26:-9, cy=run?-14:-1, cape=[at(18,-3),at(16,3),at(4,2),[cx+13,Math.min(-1,cy+9)],[cx+sway,cy],[cx-4+sway,cy-6],at(8,-9)]; blob(cape,lin(-16,0,4,0,'#4a0d16','#8a1d29')); ctx.strokeStyle='#ece6da'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cx+11,Math.min(-1.5,cy+7)); ctx.quadraticCurveTo(cx+5+sway,cy+2,cx-2+sway,cy-3); ctx.stroke();
  const arm=(A,bk)=>{ limb(s.sh,A.el,3.8,4,bk?'#33203f':'#4d2f5e'); const h=A.h; blob([[A.el.x-3,A.el.y-3],[A.el.x+3,A.el.y-3],[h.x+2.4,h.y-2],[h.x-1,h.y+6],[A.el.x-3,A.el.y+6]],bk?'#33203f':'#5d3a70'); ctx.strokeStyle=bk?'#9b8450':'#d9b469'; ctx.lineWidth=1; line(h.x+2,h.y-2.2,h.x-1,h.y+4.8); ctx.fillStyle=bk?'#b99a86':'#e6c4ae'; ell(h.x+Math.sin(A.fa)*1.6,h.y+Math.cos(A.fa)*1.6,2.3,2.2); ctx.fillStyle='#7fd0ff'; ell(h.x+Math.sin(A.fa)*2.6,h.y+Math.cos(A.fa)*2.6-1,.8,.8); };
  arm(A0,true);
  for(const [L,b] of [[L0,1],[L1,0]]){ limb(L.k,L.f,2.8,2.2,b?'#1d1826':'#2c2538'); const d={x:Math.cos(L.sa),y:-Math.sin(L.sa)}; limb({x:L.f.x-d.x,y:L.f.y-1.5},{x:L.f.x+d.x*6,y:L.f.y+d.y*6-1},2.4,1.6,b?'#120d10':'#2b1a14'); }
  // veste lunga
  const q=(L,k)=>[lerp(L.k.x,L.f.x,k),lerp(L.k.y,L.f.y,k)], f1=q(L1,.72), f0=q(L0,.72), robe=[at(18,4.5),at(12,7.2),at(5,9.6),at(-1,8.5),[L1.k.x+3.4,L1.k.y-3],[f1[0]+4.2,f1[1]],[f1[0]-1,f1[1]+2.4],[f0[0]-3.6,f0[1]+2.4],[f0[0]-5,f0[1]-3],at(-2,-8),at(10,-6.6),at(18,-5.5)];
  blob(robe,lin(-8,0,12,0,'#291834','#5d3a70','#7a5190','#3c2549')); ctx.strokeStyle='#d9b469'; ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(f1[0]+3,f1[1]+.6); ctx.quadraticCurveTo((f1[0]+f0[0])/2,Math.max(f1[1],f0[1])+3,f0[0]-3.6,f0[1]+1); ctx.stroke(); ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(...at(3.4,9.4)); ctx.quadraticCurveTo(...at(1,1),...at(3,-7.4)); ctx.stroke(); ctx.fillStyle='#fff0c0'; ell(...at(2.8,6),1.6,1.6);
  // collo d'ermellino e catena
  blob([at(20,-5.6),at(21,0),at(19.5,5),at(14,7),at(12.8,1),at(14,-7)],'#efe9dc'); ctx.fillStyle='#2a2222'; for(const [a,b] of [[17,-4],[15,-2],[18,1],[15,3],[17,4.6]]) ell(...at(a,b),.6,1); ctx.strokeStyle='#e0bd72'; ctx.lineWidth=1.1; ctx.beginPath(); ctx.moveTo(...at(16,6)); ctx.quadraticCurveTo(...at(8,7),...at(14,-1)); ctx.stroke();
  // testa
  const h=s.hd, open=K.talkMouth?1.4*Math.abs(Math.sin(t*13)):K.fear>.5?1.7:0; ctx.save(); ctx.translate(h.x,h.y-.6+(K.fear?Math.sin(t*46)*.25*K.fear:0)); ctx.rotate((K.pose.nod||0)*.45+K.pose.lean*.3);
  ctx.fillStyle='#b9b4ae'; ctx.beginPath(); ctx.moveTo(1,-6); ctx.quadraticCurveTo(-6.6,-6.4,-6.4,0); ctx.quadraticCurveTo(-7,5,-4.6,7); ctx.lineTo(0,3); ctx.fill();
  ctx.fillStyle=lin(-3,0,6,0,'#c79a83','#ecc6ae'); ctx.beginPath(); ctx.moveTo(-1.4,-5.6); ctx.quadraticCurveTo(4,-6,4.6,-2.4); ctx.lineTo(4.7,-1); ctx.quadraticCurveTo(7.2,.4,6.5,1.7); ctx.quadraticCurveTo(5.8,2.3,4.8,1.9); ctx.lineTo(4,5); ctx.lineTo(-2,4); ctx.fill(); ctx.fillStyle='rgba(190,70,60,.32)'; ell(5.7,1,1,1); ell(2.6,1.3,1.7,1.1);
  const wide=K.fear>.5; ctx.fillStyle='#fbf7f0'; ell(3.3,-1,wide?1.35:1,wide?1.25:.6); ctx.fillStyle='#241a16'; ell(3.75,-1,.5,.55); ctx.strokeStyle='#dcd8d2'; ctx.lineWidth=1.2; wide?line(1.8,-3.6,4.8,-3.3):line(1.7,-2.7,4.9,-1.9);
  ctx.fillStyle=lin(-4,0,6,8,'#a9a49e','#ece9e4'); ctx.beginPath(); ctx.moveTo(-2.4,-.6); ctx.quadraticCurveTo(-1.6,2,1.6,2.4); ctx.quadraticCurveTo(4,1.6,6.4,2.8); ctx.quadraticCurveTo(7.2,6.5,4.6,11); ctx.quadraticCurveTo(3,13,1.6,11.4); ctx.quadraticCurveTo(-2.6,8,-2.4,-.6); ctx.fill(); ctx.strokeStyle='rgba(100,95,92,.6)'; ctx.lineWidth=.45; for(let i=0;i<5;i++){ ctx.beginPath(); ctx.moveTo(-1+i*1.5,3.6); ctx.quadraticCurveTo(i*1.4,7,2+i*.6,10.6); ctx.stroke(); } ctx.fillStyle='#43161a'; ell(4.4,3.7,1.4,.35+open);
  if(K.crown) { ctx.translate(-.6,-5.4); ctx.rotate(-.06); paintCrown(); } ctx.restore();
  arm(A1,false);
}
function paintCrown(){ ctx.fillStyle=lin(-6,0,6,0,'#8a6428','#f5dc98','#c4964a','#e6c274'); fillPoly([[-6,1],[-6.8,-6],[-3.6,-2.6],[-2.6,-7.6],[0,-3],[2.6,-7.6],[3.6,-2.6],[6.8,-6],[6,1]]); ctx.fillStyle='#fff3c8'; for(const [x,y] of [[-6.8,-6.4],[-2.6,-8],[2.6,-8],[6.8,-6.4]]) ell(x,y,.9,.9); ctx.fillStyle='#c02e3c'; ell(0,-.9,1.1,1.1); ctx.fillStyle='#3f8fd0'; ell(-3.7,-.7,.8,.8); ell(3.7,-.7,.8,.8); }
function paintGuard(g,t){
  const s=skel(g.pose), at=s.at, [A0,A1]=s.arms, kneel=g.pose.hip>-24; ctx.lineCap=ctx.lineJoin='round';
  limb(s.sh,A0.el,3.2,2.8,'#2a3140'); limb(A0.el,A0.h,2.8,2.2,'#2a3140');
  for(const [L,b] of [[s.legs[0],1],[s.legs[1],0]]){ limb(s.hip,L.k,4.2,3.2,b?'#1f2531':'#3a4353'); limb(L.k,L.f,3.1,2.4,b?'#1f2531':'#485365'); if(!b){ ctx.fillStyle='#8793a8'; ell(L.k.x+.6,L.k.y,2.7,2.7); } limb({x:L.f.x-1,y:L.f.y-1.6},{x:L.f.x+5.6,y:L.f.y-1},2.4,1.6,b?'#12161f':'#2a313f'); }
  blob([at(18,5.6),at(10,6.4),at(0,6.6),[s.hip.x+7,s.hip.y+(kneel?7:11)],[s.hip.x-6.5,s.hip.y+(kneel?8:11)],at(0,-6.4),at(10,-6),at(18,-5.6)],lin(-7,0,8,0,'#3a0c13','#7e1c25','#5a131b')); ctx.strokeStyle='#c9a25a'; ctx.lineWidth=.9; line(...at(2,6.4),...at(2,-6.2)); ctx.fillStyle='#d9b469'; const e=at(11,1.5); ctx.fillRect(e[0]-2,e[1]-1,4,5); for(const q of [-2.4,-.6,1.2]) ctx.fillRect(e[0]+q,e[1]-2.6,1.2,1.7);
  blob([at(21,-5),at(21.5,3),at(17,6.6),at(15,0),at(17,-6.6)],'#5a6679');
  const h=s.hd; ctx.save(); ctx.translate(h.x,h.y-.4); ctx.rotate((g.pose.nod||0)*.6); ctx.fillStyle='#5a6679'; ell(-.6,.6,5.4,6); ctx.fillStyle='#d9b5a0'; ell(2.4,.6,2.9,3.7); ctx.fillStyle='#1c1512'; ell(3.6,-.4,.6,g.fear>.5?.9:.5); ctx.strokeStyle='#5b4030'; ctx.lineWidth=1; line(3.2,2.4,5,2.5); ctx.fillStyle=lin(-6,-6,6,-2,'#4d596c','#c3cddd','#77849a'); ctx.beginPath(); ctx.moveTo(-6,-2.4); ctx.quadraticCurveTo(-5,-9,0,-9.6); ctx.quadraticCurveTo(5,-9,6,-2.4); ctx.fill(); ctx.beginPath(); ctx.ellipse(0,-2.4,8.6,1.7,.04,0,7); ctx.fill(); ctx.restore();
  // alabarda
  const hx=A1.h.x+1, hy=A1.h.y, ti=(g.fear?Math.sin(t*38)*.012*g.fear:0)+(kneel?.05:.02); ctx.save(); ctx.translate(hx,hy); ctx.rotate(ti); const bot=-hy, top=-62+(kneel?6:0); ctx.strokeStyle='#4a3020'; ctx.lineWidth=1.7; line(0,bot,0,top); ctx.fillStyle=lin(-6,0,8,0,'#77849a','#e3ebf6'); fillPoly([[-1,top+3],[0,top-13],[1,top+3]]); blob([[0,top+3],[7,top-1],[8.4,top+6],[7,top+12],[0,top+9]]); fillPoly([[0,top+4],[-6,top+6],[0,top+8]]); ctx.restore();
  limb(s.sh,A1.el,3.4,2.9,'#5a6679'); limb(A1.el,A1.h,2.9,2.2,'#485365'); ctx.fillStyle='#8793a8'; ell(A1.h.x+.6,A1.h.y,2.3,2.3);
}
function drawFig(f,t,paint,zoom,rim){ const sc=CS*1.05; ctx.fillStyle='rgba(0,0,0,.45)'; ell(f.x,f.y+2,34,6); if(f.gone) ctx.globalAlpha=1-f.gone; rimmed(f.x,f.y,110,215,110,20,rim,zoom,()=>{ ctx.translate(f.x,f.y); ctx.scale(f.f*sc,sc); paint(f,t); }); ctx.globalAlpha=1; }

/* ---------------- IL LUPO MANNARO ----------------
   gambe da lupo a tre segmenti, angoli assoluti: coscia, stinco, metatarso */
const WOLF={
  air:{lean:.9,hip:-34,neck:1.3,jaw:.5,L:[[-.3,-1.2,-.4],[.2,-.9,.1]],A:[[1.5,.5],[1.9,.4]]},
  land:{lean:1.12,hip:-23,neck:1.42,jaw:.25,L:[[.9,-1.15,.35],[1.45,-.85,.5]],A:[[.05,.35],[.45,.25]]},
  roar:{lean:.42,hip:-35,neck:1.15,jaw:1,L:[[.35,-.75,.2],[.95,-.5,.35]],A:[[-.9,.9],[1.25,.85]]},
  leap:{lean:1.05,hip:-34,neck:1.5,jaw:1,L:[[-.8,-1.4,-1.0],[-.4,-1.1,-.7]],A:[[1.75,.15],[2.15,-.1]]},
  hit:{lean:-.5,hip:-34,neck:.2,jaw:.9,L:[[1.2,.4,1],[.7,.2,.6]],A:[[1.4,.6],[-1.6,-.4]]}};
const mkWolf=(x,y)=>({x,y,s:1,rot:0,die:0,pose:clone(WOLF.air),tgt:WOLF.air});
// pelo: ciuffi lungo un segmento, rivolti verso la punta
function fur(a,b,r0,r1,len,c,sd,n=9){ ctx.fillStyle=c; const dx=b.x-a.x, dy=b.y-a.y, l=Math.hypot(dx,dy)||1, ux=dx/l, uy=dy/l; for(const q of [-1,1]) for(let i=0;i<n;i++){ const k=(i+hash(sd,i)*.8)/n, r=lerp(r0,r1,k)*.82, x=a.x+dx*k-uy*q*r, y=a.y+dy*k+ux*q*r, L=len*(.6+hash(sd+q,i+9)*.8); ctx.beginPath(); ctx.moveTo(x-ux*2.2,y-uy*2.2); ctx.lineTo(x+ux*L-uy*q*L*.55,y+uy*L+ux*q*L*.55); ctx.lineTo(x+ux*2.6,y+uy*2.6); ctx.fill(); } }
function paintWolf(w,t){
  const p=w.pose, hip={x:0,y:p.hip}, br=Math.sin(t*5)*.4, u={x:Math.sin(p.lean),y:-Math.cos(p.lean)}, ch={x:u.x*23,y:hip.y+u.y*23+br}, D=(o,a,l)=>({x:o.x+Math.sin(a)*l,y:o.y+Math.cos(a)*l}); ctx.lineCap=ctx.lineJoin='round';
  const col=b=>b?'#12131c':'#262937', hi=b=>b?'#171924':'#2f3445';
  const claws=(o,a,n,l,b)=>{ for(let i=0;i<n;i++){ const g=a+(i-(n-1)/2)*.36, m=D(o,g,l*.55), e=D(m,g-.35,l*.5); limb(o,m,1.5,1.1,col(b)); ctx.strokeStyle=b?'#8d8a86':'#e4dfd2'; ctx.lineWidth=1.1; ctx.beginPath(); ctx.moveTo(m.x,m.y); ctx.quadraticCurveTo(D(m,g+.1,l*.35).x,D(m,g+.1,l*.35).y,e.x,e.y); ctx.stroke(); } };
  const leg=([a,b,c],bk)=>{ const k=D(hip,a,17), h=D(k,b,15), f=D(h,c,10); fur(hip,k,7.4,4.6,4.6,col(bk),bk?3:7); limb(hip,k,7.2,4.4,hi(bk)); fur(k,h,4.4,2.6,3.4,col(bk),bk?5:9,7); limb(k,h,4.2,2.5,col(bk)); limb(h,f,2.6,2.3,col(bk)); limb(f,{x:f.x+5.4,y:f.y+.4},2.4,1.7,col(bk)); claws({x:f.x+5,y:f.y},1.45,3,4.4,bk); };
  const arm=([a,e],bk)=>{ const s={x:ch.x-u.x*2+1,y:ch.y-u.y*2+2}, el=D(s,a,16), h=D(el,a+e,16); fur(s,el,5.6,3.8,5,col(bk),bk?13:17); limb(s,el,5.8,3.6,hi(bk)); fur(el,h,4,2.8,5.4,col(bk),bk?19:23); limb(el,h,3.7,2.5,col(bk)); claws(h,a+e,4,9.5,bk); };
  // coda
  ctx.fillStyle=col(1); const ty=hip.y+Math.sin(t*6)*2; blob([[-2,hip.y-3],[-14,ty-3],[-28,ty+5],[-34,ty+13],[-22,ty+10],[-9,ty+7],[0,hip.y+4]]); fur({x:-3,y:hip.y},{x:-29,y:ty+7},4,4.5,6,col(0),31,10);
  arm(p.A[0],true); leg(p.L[0],true);
  // busto e criniera
  fur(hip,ch,8,13,8,'#0e0f17',41,12); limb(hip,ch,7.4,12,lin(-10,-60,20,-20,'#2a2e3e','#3d4356','#1a1c28')); ctx.strokeStyle='rgba(135,155,195,.22)'; ctx.lineWidth=.7; for(let i=0;i<22;i++){ const k=hash(i,71), o=(hash(i,72)-.4)*14, x=lerp(hip.x,ch.x,k)-u.y*o, y=lerp(hip.y,ch.y,k)+u.x*o; line(x,y,x-u.x*4+1,y-u.y*4+2); }
  const hd={x:ch.x+Math.sin(p.neck)*13,y:ch.y-Math.cos(p.neck)*13-2}; fur(hd,{x:ch.x-u.x*8,y:ch.y-u.y*8-3},8,12,12,'#0e0f17',47,14); limb(ch,hd,10,6.6,'#262937'); fur(hd,ch,6,11,8,'#2f3446',53,10);
  leg(p.L[1],false);
  // testa
  ctx.save(); ctx.translate(hd.x,hd.y); ctx.rotate(p.neck-1.35-p.jaw*.16); const j=p.jaw*.62;
  fillPoly([[-5,-4],[-9.5,-14.5],[-1,-7]],'#12131c'); 
  ctx.save(); ctx.translate(-1,3); ctx.rotate(j); ctx.fillStyle='#20222f'; ctx.beginPath(); ctx.moveTo(-3,-2); ctx.lineTo(13,-1.4); ctx.quadraticCurveTo(15,.6,12,2); ctx.quadraticCurveTo(4,5,-3,3.4); ctx.fill(); ctx.fillStyle='#8c1f28'; fillPoly([[-1,-1.8],[12,-1.4],[9,.2],[0,.6]]); ctx.fillStyle='#f2ead8'; for(const [x,h] of [[12.2,4.6],[9.8,2.4],[7.6,2],[5.4,1.8],[3.4,1.6]]) fillPoly([[x-1,-1],[x+.9,-1],[x+.2,-1-h]]); ctx.restore();
  if(p.jaw>.2){ ctx.fillStyle='#43080f'; fillPoly([[-2,1],[12,1.4],[12*Math.cos(j),3+12*Math.sin(j)],[-1,5]]); ctx.fillStyle='#a8323b'; ctx.save(); ctx.translate(0,3); ctx.rotate(j*.72); ell(6,-.6,5.4,1.3); ctx.restore(); }
  ctx.fillStyle=lin(-6,-7,8,4,'#2a2e3e','#454c62','#262937'); ctx.beginPath(); ctx.moveTo(-7,3.6); ctx.quadraticCurveTo(-8.6,-6.6,-1,-7.6); ctx.quadraticCurveTo(3.4,-7.4,5,-4.4); ctx.lineTo(13.6,-2.8); ctx.quadraticCurveTo(16.4,-2,15.6,.4); ctx.quadraticCurveTo(14,2.4,8,2); ctx.lineTo(1,3); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#07080c'; ell(15,-1.7,1.6,1.4); ctx.fillStyle='#f2ead8'; for(const [x,h] of [[13.4,4.8],[11,2.4],[8.8,2.2],[6.4,2],[4.2,1.7]]) fillPoly([[x-1,1.4],[x+1,1.4],[x+.1,1.4+h]]); ctx.strokeStyle='rgba(8,9,14,.75)'; ctx.lineWidth=.7; for(const x of [6.4,8.8,11]) line(x,-3.4,x+1.6,-.8);
  fillPoly([[-3.4,-6],[-4.4,-17],[2,-7.4]],'#2f3446'); fillPoly([[-2.8,-7.6],[-3.6,-14],[.4,-7.8]],'#6b2a30'); ctx.fillStyle='#ff3d22'; ctx.beginPath(); ctx.moveTo(2,-5); ctx.lineTo(6,-3.2); ctx.quadraticCurveTo(3.6,-1.8,2,-5); ctx.fill(); ctx.fillStyle='#ffe08a'; ell(4,-3.7,.6,.6); ctx.strokeStyle='#0c0d14'; ctx.lineWidth=1.2; line(1,-6,6.6,-3.8); ctx.restore(); w.eye=[hd.x+4,hd.y-3.6];
  arm(p.A[1],false);
}
function drawWolf(w,t,zoom){ const sc=CS*1.32*w.s, a=1-w.die; if(w.y>GY-140&&!w.die){ ctx.fillStyle='rgba(0,0,0,.45)'; ell(w.x,GY+3,58*w.s,9); } ctx.globalAlpha=a; rimmed(w.x,w.y,190,230,190,60,w.die?'rgba(140,215,255,1)':'rgba(150,190,250,.85)',zoom,()=>{ ctx.translate(w.x,w.y-60*w.s); ctx.rotate(w.rot); ctx.translate(0,60*w.s); ctx.scale(sc,sc); paintWolf(w,t); }); ctx.globalAlpha=1; if(w.eye&&!w.die) glow(w.x+w.eye[0]*sc,w.y+w.eye[1]*sc,20,'255,60,30',.9); if(w.die) glow(w.x,w.y-60,150*(1-w.die*.4),'110,195,255',.8*a); }

/* ---------------- MAGIA E PARTICELLE ---------------- */
function drawOrb(x,y,r,t,buia){ glow(x,y,r*8,buia?'110,40,200':'80,160,255',.4); glow(x,y,r*3.2,buia?'165,85,255':'130,205,255',.95); ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round'; for(let i=0;i<3;i++){ ctx.strokeStyle='rgba(215,242,255,.85)'; ctx.lineWidth=1.8; ctx.beginPath(); ctx.ellipse(x,y,r*1.5,r*.55,t*5+i*1.05,0,TAU*.7); ctx.stroke(); } ctx.fillStyle='#f4fcff'; if(buia){ ctx.globalCompositeOperation='source-over'; ctx.fillStyle='#1a0830'; } ell(x,y,r*.62,r*.62); ctx.restore(); }
function drawBeam(t){ const b=G.beam; if(!b) return; const h=handPos(), x0=h.x+8,y0=h.y, x1=lerp(x0,G.king.x-22,b.k), y1=lerp(y0,G.king.y-66,b.k), n=26, w=b.w; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap=ctx.lineJoin='round';
  const wave=(am,fr,ph,lw,c)=>{ ctx.strokeStyle=c; ctx.lineWidth=lw*w; ctx.beginPath(); for(let i=0;i<=n;i++){ const k=i/n, e=Math.sin(k*Math.PI); ctx.lineTo(lerp(x0,x1,k),lerp(y0,y1,k)+Math.sin(k*fr-t*26+ph)*am*e); } ctx.stroke(); };
  wave(2,6,0,44,'rgba(50,120,255,.22)'); wave(3,8,1,24,'rgba(90,180,255,.45)'); wave(2,9,2,10,'rgba(225,246,255,.95)'); for(let i=0;i<3;i++) wave(20,13+i*3,i*2.1,2.6,'rgba(170,225,255,.9)'); ctx.restore(); glow(x0,y0,80,'140,210,255',.9*w); glow(x1,y1,130,'140,210,255',.95*w*b.k); glow((x0+x1)/2,(y0+y1)/2,Math.abs(x1-x0)*.7,'70,150,255',.3*w,170);
  if(Math.random()<.8){ const k=Math.random()*b.k; trail(lerp(x0,x1,k),lerp(y0,y1,k),1); } }
function drawParts(){ for(const p of G.parts){ const k=p.t/p.d; if(p.glass!==undefined){ ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.glass); ctx.fillStyle=`rgba(${p.c},${.9*(1-k*k)})`; fillPoly([[-p.r,-p.r*.6],[p.r*1.2,0],[-p.r*.3,p.r]]); ctx.restore(); } else glow(p.x,p.y,p.r*(p.m?1+k*2:1.6-k),p.c,p.a*(1-k),undefined,p.m||'lighter'); }
  ctx.save(); ctx.globalCompositeOperation='lighter'; for(const r of G.rings){ const k=r.t/r.d; for(const [w,a] of [[14,.3],[4,.9]]){ ctx.strokeStyle=`rgba(150,215,255,${a*(1-k)})`; ctx.lineWidth=w*(1-k*.6); ctx.beginPath(); ctx.ellipse(r.x,r.y,r.r,r.r*r.flat,0,0,7); ctx.stroke(); } } ctx.restore(); }

/* ---------------- CICLO ---------------- */
function render(t){
  const s=S2(), k=DPR*s, sx=(Math.random()-.5)*G.shake, sy=(Math.random()-.5)*G.shake; ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#04060b'; ctx.fillRect(0,0,cv.width,cv.height);
  ctx.setTransform(k,0,0,k,(W/2-(G.cam.x+sx)*s)*DPR,(G.cam.g*H-(GY+sy)*s)*DPR);
  if(LOC===HALL) drawHall(t); else drawField(t); drawCircle(t); if(LOC!==HALL) drawCreatures(t);
  if(LOC===HALL&&G.oscuro){ if(!G.oscuro.sopra) drawFenrir(t,G.oscuro.fen); drawEcate(t,k); }
  if(LOC===HALL&&G.diana) drawDiana(t,k);
  if(LOC===HALL&&!G.oscuro) for(const g of G.guards) drawFig(g,t,paintGuard,k,'rgba(165,195,240,.6)');
  if(LOC===HALL){ if(!G.oscuro) drawForziere(t); if(!G.presa&&!G.oscuro) drawGuests(); drawMoonbeam(1/60); }
  if(LOC===HALL&&G.sposo) drawFenrir(t,G.sposo);
  if(G.crown&&LOC===HALL){ const c=G.crown; ctx.save(); ctx.translate(c.x,c.y); ctx.rotate(c.r); ctx.scale(2.1,2.1); ctx.translate(0,2.6); paintCrown(); ctx.restore(); glow(c.x,c.y,26,'255,215,130',.35); }
  if(G.king){ G.king.talkMouth=talk&&talk.who==='re'&&talk.n<talk.text.length; drawFig(G.king,t,paintKing,k,G.king.hurt?'rgba(150,215,255,1)':'rgba(255,205,140,.6)'); if(G.king.sit) sprite('arm',G.king.x,G.king.y,60,90,75,82,paintArm); }
  if(LOC===HALL) drawSpirit(t); drawAura(t); drawCollari(t); if(LOC===HALL) drawVolo(); if(LOC!==HALL&&FIELD) drawMagie(t);
  const mag=!!P.over&&!G.oscuro?.sopra&&!G.oscuro?.monca; ctx.fillStyle='rgba(0,0,0,.45)'; let sh=GY-floorH(P.x); for(const T of LOC.tables) if(P.x>T.x&&P.x<T.x+T.w&&P.y<=GY-T.h+2) sh=GY-T.h; const sq=clamp(1-(sh-P.y)/260,.3,1); if(!G.seated) ell(P.x,sh+2,28*sq,5*sq);
  glow(P.x,P.y-58,100,'120,175,240',mag?.4:.16); drawArmatura(t); ctx.globalAlpha=P.hitT>0&&Math.floor(t*14)%2?.4:1; drawAstra(P.x,P.y+P.off-(G.seated?2:0),P.f,P.pose,P.ch,t,mag,k); ctx.globalAlpha=1; if(G.seated) sprite('arm',THRONE_X,GY-78,60,90,75,82,paintArm);
  if(LOC===HALL&&G.oscuro){ if(G.oscuro.sopra) drawFenrir(t,G.oscuro.fen); drawCatena(t); }
  if(mag){ for(const a of skel(P.pose).arms) glow(P.x+P.f*CS*a.h.x,P.y+CS*a.h.y,34,'110,200,255',.75); }
  if(LOC===HALL) drawRibelli(t); if(G.wolf) drawWolf(G.wolf,t,k); if(G.orb) drawOrb(G.orb.x,G.orb.y,G.orb.r,t); drawBeam(t); if(LOC!==HALL) drawSpells(t); drawParts(); drawCalice(); drawAnello(t); drawFulmini(1/60); if(LOC!==HALL) drawFront(t);
  // pulviscolo e nebbia bassa
  const hw=halfW(); for(let i=0;i<8;i++){ const sp=hw*2+600, x=G.cam.x-hw-300+(((hash(i,81)*sp+t*(8+hash(i,82)*12)-G.cam.x)%sp)+sp)%sp; glow(x,GY+30-hash(i,84)*14,200,'120,150,205',.09,30,'source-over'); }
  for(let i=0;i<46;i++){ const sp=hw*2+80, x=G.cam.x-hw-40+(((hash(i,1)*sp+Math.sin(t*.3+i)*30-G.cam.x*.98)%sp)+sp)%sp, y=GY-30-((hash(i,2)*430+t*(5+hash(i,3)*8))%430); glow(x,y,3.4,'190,215,255',.3+.25*Math.sin(t*1.2+i*2)); }
  ctx.setTransform(DPR,0,0,DPR,0,0); if(G.flash>0){ ctx.fillStyle=`rgba(190,228,255,${G.flash*(CALM?.2:.55)})`; ctx.fillRect(0,0,W,H); } ctx.drawImage(VIG,0,0,W,H); if(G.dawn>0){ ctx.globalAlpha=Math.min(1,G.dawn*1.6); ctx.fillStyle='#04060b'; ctx.fillRect(0,0,W,H); ctx.fillStyle='#e8dcc0'; ctx.textAlign='center'; ctx.font='600 34px "Cormorant Garamond",Georgia,serif'; ctx.fillText('Notte del '+fmtDate(R.day,false),W/2,H*.45); ctx.globalAlpha=1; } if(G.t<1){ ctx.fillStyle=`rgba(4,6,11,${1-G.t})`; ctx.fillRect(0,0,W,H); }
}
// il fumetto segue la testa di chi parla
function placeBubble(){ if(!talk) return; let x,y; const w=talk.who; if(w==='astra') [x,y]=toScreen(P.x+P.f*8,P.y-CS*(-skel(P.pose).hd.y+13)); else if(w==='ecate'&&ecateTesta()) [x,y]=toScreen(...ecateTesta()); else if(w==='fenrir'&&fenrirTesta()) [x,y]=toScreen(...fenrirTesta()); else if(w==='diana'&&dianaTesta()) [x,y]=toScreen(...dianaTesta()); else if(w==='re'&&G.king) [x,y]=toScreen(G.king.x,G.king.y-(G.king.sit?112:140)); else if(w==='spirito'&&spiritHead()) [x,y]=toScreen(...spiritHead()); else if((w==='maga'||w==='sposo')&&wedHead(w)) [x,y]=toScreen(...wedHead(w)); else if((w==='capo'||w==='giovane')&&partyHead(w)) [x,y]=toScreen(...partyHead(w)); else if(w==='ribelle'&&ribelleTesta()) [x,y]=toScreen(...ribelleTesta()); else if(w==='guardia') [x,y]=toScreen(2412,GY-78-128); else if(G.wolf) [x,y]=toScreen(G.wolf.x+60,G.wolf.y-165); else [x,y]=toScreen(WIN_X,240);
  const bw=talk.w, bh=talk.h, l=clamp(x-bw/2,10,W-bw-10), tp=Math.max(8,y-bh-24), b=$('bub'); b.style.transform=`translate(${Math.round(l)}px,${Math.round(tp)}px)`; b.style.setProperty('--tx',clamp(x-l,30,bw-30)+'px'); const n=Math.floor(talk.n), sp=b.children[1]; if(sp.dataset.n!=n){ sp.dataset.n=n; sp.textContent=talk.text.slice(0,n); } b.children[2].style.visibility=n>=talk.text.length&&w!=='lupo'?'visible':'hidden'; }

/* ---------------- COPERTINA: il bosco, come nella tavola di riferimento ---------------- */
let IP=null;
function renderIntro(t){
  const s=H/720, vw=W/s, k=DPR*s, tall=W<760&&H>520, cx=tall?vw*.5:Math.max(vw*.7,vw-430), gy=tall?330:585, fs=tall?Math.min(.8,vw/640):Math.min(1.35,(vw-(W*.42+W*.05)/s)/560);
  ctx.setTransform(k,0,0,k,0,0); sprite('isky',0,0,vw+2,722,0,0,()=>paintSky(vw+2,720)); drawMoon(cx+20*fs,gy-370*fs,1.7*fs+.2);
  const tree=(x,b,h,w,sd,c)=>{ ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(x-w*1.5,b); ctx.quadraticCurveTo(x-w*.5,b-h*.15,x-w*.45,b-h*.6); ctx.lineTo(x-w*.35,-10); ctx.lineTo(x+w*.35,-10); ctx.quadraticCurveTo(x+w*.4,b-h*.3,x+w*1.7,b); ctx.fill(); ctx.strokeStyle=c; ctx.lineCap='round'; const br=(x,y,a,l,q)=>{ const e=[x+Math.cos(a)*l,y+Math.sin(a)*l], n=hash(sd,l+q); ctx.lineWidth=q; ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+Math.cos(a-.4)*l*.5,y+Math.sin(a-.4)*l*.5,...e); ctx.stroke(); if(q>1.6) for(const d of [-.5+n*.3,.25+n*.3]) br(...e,a+d,l*(.62+n*.15),q*.58); }; for(let i=0;i<5;i++) br(x,b-h*(.5+i*.15),i%2?-.5-hash(sd,i)*.45:Math.PI+.5+hash(sd,i)*.45,h*.26,w*.3); };
  sprite('itrees',0,0,vw+2,722,0,0,()=>{ for(let i=0;i<11;i++) tree(hash(i,5)*vw,gy+10,330+hash(i,6)*160,15+hash(i,7)*12,i,'#132540'); glow(cx,gy-60,520,'95,140,200',.34,190); for(let i=0;i<7;i++) tree((i+.3+hash(i,8)*.5)*vw/7,gy+30,420,24,i+20,i===4||i===5?'rgba(0,0,0,0)':'#0a1526'); glow(cx,gy-20,600,'100,150,210',.3,90);
    ctx.fillStyle=lin(0,gy-30,0,gy+140,'#1b2a40','#0b1220','#04070d'); ctx.beginPath(); ctx.moveTo(0,722); for(let x=0;x<=vw+20;x+=16) ctx.lineTo(x,gy+14+Math.sin(x*.013)*9-(Math.abs(x-cx)<330*fs?10:0)+hash(x,2)*5); ctx.lineTo(vw+20,722); ctx.fill(); for(let i=0;i<150;i++){ const x=hash(i,11)*vw, y=gy+16+hash(i,12)*90; ctx.strokeStyle=`rgba(${70+hash(i,13)*40},${110+hash(i,14)*40},110,.4)`; ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+2,y-9,x+hash(i,15)*14-5,y-16); ctx.stroke(); } });
  for(let i=0;i<10;i++){ const ex=(hash(i,91)*vw), ey=gy-28-hash(i,92)*34, a=Math.sin(t*.9+i*2)>-.7?.9:0; ctx.fillStyle=`rgba(255,80,50,${a})`; ell(ex-4,ey,2,1.4); ell(ex+4,ey,2,1.4); glow(ex,ey,16,'255,60,30',.5*a); }
  if(!IP||IP.w!==W||IP.h!==H){ const pose=clone(ASTRA.throw); IP={w:W,h:H,pose,wolf:mkWolf(0,0)}; IP.wolf.pose=clone(WOLF.roar); }
  const ax=cx-175*fs, wx=cx+165*fs, gl=.5+.5*Math.sin(t*2);
  const fake=(ox,oy,n,sx,sy,am)=>Array.from({length:n},(_,i)=>({x:ox-i*sx,y:oy+i*sy+Math.sin(t*2.2-i*.75)*am*i*.35})), sk=skel(IP.pose), C=q=>[q[0]*CS,q[1]*CS], a=C([sk.hd.x-5.4,sk.hd.y-4.6]), b=C(sk.at(17,-3)), c=C(sk.at(1,-4.6));
  const ch={hair:fake(...a,8,6.4,2.2,2.6),cape:fake(...b,6,11.5,6.6,3),skirt:fake(...c,5,6.6,8.4,2)};
  ctx.fillStyle='rgba(0,0,0,.5)'; ell(ax,gy+4,55*fs*1.6,9); ell(wx,gy+4,80*fs*1.4,10);
  ctx.save(); ctx.translate(ax,gy); ctx.scale(fs*2.05,fs*2.05); drawAstra(0,0,1,IP.pose,ch,t,true,k*fs*2.05); ctx.restore();
  ctx.save(); ctx.translate(wx,gy); ctx.scale(-fs*1.75,fs*1.75); IP.wolf.pose.jaw=.8+.2*gl; drawWolf(Object.assign(IP.wolf,{y:0}),t,k*fs*1.75); ctx.restore();
  const h=sk.arms[1].h, ox=ax+(h.x+5)*CS*2.05*fs, oy=gy+h.y*CS*2.05*fs; drawOrb(ox+8*fs,oy,(17+gl*3)*fs,t); ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round'; for(let i=0;i<9;i++){ ctx.strokeStyle=`rgba(140,210,255,${.16+.35*hash(i,3)})`; ctx.lineWidth=(1+hash(i,4)*4)*fs; ctx.beginPath(); ctx.arc(ox-46*fs,oy,(66+i*6)*fs,-1.25+Math.sin(t*1.6+i)*.25,.95+Math.sin(t*1.2+i*2)*.3); ctx.stroke(); } ctx.restore();
  for(let i=0;i<34;i++){ const q=(t*(.12+hash(i,1)*.2)+hash(i,2))%1; glow(ox+(hash(i,3)-.5)*330*fs,oy+(130-q*330)*fs,4,'150,215,255',Math.sin(q*Math.PI)*.8); }
  for(let i=0;i<7;i++) glow((hash(i,8)*vw+t*14)%(vw+400)-200,gy+20+hash(i,9)*50,260,'130,160,210',.13,50,'source-over');
  ctx.setTransform(DPR,0,0,DPR,0,0); ctx.drawImage(VIG,0,0,W,H);
}


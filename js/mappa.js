/* ---------- disegno della mappa: 1000 × 740 unità, 20 unità = 1 km ---------- */
const mc=$('mapC'), MW=1000, MH=740; let MS=1, MAPBG=null, mapDirty=true;
function layoutMap(){ const b=$('mapScroll'), w=b.clientWidth, h=b.clientHeight; if(!w) return; MS=Math.max(Math.min(w/MW,h/MH),.8); const cw=Math.round(MW*MS), ch=Math.round(MH*MS); mc.style.width=cw+'px'; mc.style.height=ch+'px'; mc.width=cw*DPR; mc.height=ch*DPR; MAPBG=newCanvas(mc.width,mc.height); paintOn(MAPBG,MS*DPR,0,0,paintMap); }
function centerOn(v){ const b=$('mapScroll'); b.scrollTo({left:v.x*MS-b.clientWidth/2,top:v.y*MS-b.clientHeight/2,behavior:CALM?'auto':'smooth'}); }
function curve(p){ ctx.beginPath(); ctx.moveTo(...p[0]); for(let i=0;i<p.length-1;i++){ const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)]; ctx.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,...c); } }
const INK='#2c2118';
function mount(x,y,s,sd){ ctx.fillStyle='#b9a67f'; fillPoly([[x-s,y],[x-s*.3,y-s*.8],[x,y-s*1.25],[x+s*.4,y-s*.7],[x+s,y]]); ctx.fillStyle='rgba(44,33,24,.42)'; fillPoly([[x,y-s*1.25],[x+s*.4,y-s*.7],[x+s,y],[x+s*.25,y],[x+s*.08,y-s*.55]]); ctx.fillStyle='rgba(245,240,225,.75)'; fillPoly([[x-s*.2,y-s*.92],[x,y-s*1.25],[x+s*.14,y-s],[x+s*.02,y-s*.86],[x-s*.07,y-s*.98]]); ctx.strokeStyle=INK; ctx.lineWidth=1.3; ctx.lineJoin='round'; ctx.beginPath(); ctx.moveTo(x-s,y); ctx.lineTo(x-s*.3,y-s*.8); ctx.lineTo(x,y-s*1.25); ctx.lineTo(x+s*.4,y-s*.7); ctx.lineTo(x+s,y); ctx.stroke(); ctx.lineWidth=.7; for(let i=0;i<4;i++){ const q=.25+i*.18; line(x+s*q*.9,y-s*(1.05-q),x+s*(q*.9-.12),y-s*(.75-q)); } }
function tree(x,y,s,sd){ ctx.fillStyle='#2c2118'; ctx.fillRect(x-.8,y-3,1.6,4); ctx.fillStyle=['#3d5238','#475f3e','#34482f'][Math.floor(hash(sd,1)*3)]; if(hash(sd,2)>.45) fillPoly([[x-s*.55,y-2],[x,y-s*1.6],[x+s*.55,y-2]]); else ell(x,y-s*.85,s*.6,s*.72); ctx.fillStyle='rgba(20,24,16,.35)'; if(hash(sd,2)>.45) fillPoly([[x,y-2],[x,y-s*1.6],[x+s*.55,y-2]]); else ell(x+s*.2,y-s*.7,s*.36,s*.5); }
function house(x,y,w,h,c){ ctx.fillStyle='#e6d8b4'; ctx.fillRect(x-w/2,y-h,w,h); ctx.fillStyle='rgba(44,33,24,.28)'; ctx.fillRect(x,y-h,w/2,h); fillPoly([[x-w*.65,y-h],[x,y-h-w*.72],[x+w*.65,y-h]],c); ctx.strokeStyle=INK; ctx.lineWidth=.9; ctx.strokeRect(x-w/2,y-h,w,h); poly([[x-w*.65,y-h],[x,y-h-w*.72],[x+w*.65,y-h]]); ctx.stroke(); ctx.fillStyle=INK; ctx.fillRect(x-1.2,y-3.6,2.4,3.6); }
function halo(s,x,y,c=INK,lw=3.4){ ctx.lineJoin='round'; ctx.strokeStyle='rgba(222,205,165,.88)'; ctx.lineWidth=lw; ctx.strokeText(s,x,y); ctx.fillStyle=c; ctx.fillText(s,x,y); }
function paintMap(){
  const g=ctx.createRadialGradient(500,360,120,500,370,640); g.addColorStop(0,'#dac99d'); g.addColorStop(.6,'#c9b585'); g.addColorStop(1,'#8f7748'); ctx.fillStyle=g; ctx.fillRect(0,0,MW,MH);
  for(let i=0;i<90;i++) glow(hash(i,1)*MW,hash(i,2)*MH,40+hash(i,3)*90,hash(i,4)>.5?'112,82,40':'245,232,196',.07+hash(i,5)*.08,30+hash(i,6)*60,'source-over'); for(let i=0;i<900;i++){ ctx.fillStyle=`rgba(70,48,22,${hash(i,7)*.16})`; ctx.fillRect(hash(i,8)*MW,hash(i,9)*MH,1+hash(i,10)*3,.8); }
  ctx.textAlign='center'; const F=(w,s,i)=>`${i?'italic ':''}${w} ${s}px "Cormorant Garamond",Georgia,serif`;
  // fiumi
  ctx.lineCap='round'; for(const r of RIVERS){ curve(r.p); ctx.strokeStyle='rgba(38,62,84,.75)'; ctx.lineWidth=9.5; ctx.stroke(); ctx.strokeStyle='#6d93a8'; ctx.lineWidth=7; ctx.stroke(); ctx.strokeStyle='rgba(215,232,238,.5)'; ctx.lineWidth=1.4; ctx.setLineDash([12,16]); ctx.stroke(); ctx.setLineDash([]); }
  // strade
  for(const [a,b] of [...ROADS,...GATES]){ const mx=(a.x+b.x)/2+(hash(a.x,b.y)-.5)*16, my=(a.y+b.y)/2+(hash(b.x,a.y)-.5)*16; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.quadraticCurveTo(mx,my,b.x,b.y); ctx.strokeStyle='rgba(236,222,184,.8)'; ctx.lineWidth=4; ctx.stroke(); ctx.strokeStyle='rgba(84,58,30,.75)'; ctx.lineWidth=1.5; ctx.setLineDash([6,5]); ctx.stroke(); ctx.setLineDash([]); }
  // monti attorno alla valle, con le gole dei fiumi, e la catena da cui nascono
  const M=[]; for(let i=0;i<64;i++){ const e=i%4, k=hash(i,20), x=e===0?k*1000:e===1?k*1000:e===2?8+hash(i,21)*26:966+hash(i,21)*26, y=e===0?18+hash(i,22)*16:e===1?736-hash(i,22)*14:30+k*690; M.push([x,y,13+hash(i,23)*13]); } for(const [x,y,s] of [[338,508,19],[372,522,23],[408,516,27],[446,532,24],[484,526,32],[526,540,26],[560,522,30],[596,530,24],[626,512,20],[508,506,22]]) M.push([x,y,s]);
  M.filter(m=>!RIVERS.some(r=>{ const q=r.p[r.p.length-1]; return Math.hypot(m[0]-q[0],m[1]-q[1])<44; })).sort((a,b)=>a[1]-b[1]).forEach((m,i)=>mount(...m,i));
  // boschi
  FORESTS.forEach(([n,x,y],f)=>{ const T=Array.from({length:34},(_,i)=>{ const a=hash(i,f+30)*TAU, r=Math.sqrt(hash(i,f+40))*46; return [x+Math.cos(a)*r*1.1,y+Math.sin(a)*r*.72]; }).sort((a,b)=>a[1]-b[1]); glow(x,y,66,'46,62,38',.4,46,'source-over'); T.forEach((q,i)=>tree(...q,11,i+f*50)); ctx.font=F(700,15,1); halo(n,x,y+50,'#26371f'); });
  // nomi
  for(const k in REGIONS){ const r=REGIONS[k]; }
  for(const r of RIVERS){ ctx.save(); ctx.translate(r.lab[0],r.lab[1]); ctx.rotate(r.lab[2]); ctx.font=F(700,15,1); halo(r.n,0,-9,'#23435c',3); ctx.restore(); }
  // castello
  const c=CASTLE; glow(c.x,c.y-6,70,'255,240,200',.5,50,'source-over'); ctx.strokeStyle=INK; ctx.lineWidth=1.3; const B=(x,w,h,f)=>{ ctx.fillStyle=f; ctx.fillRect(x-w/2,c.y+14-h,w,h); ctx.strokeRect(x-w/2,c.y+14-h,w,h); for(let q=0;q<3;q++){ ctx.fillRect(x-w/2+q*w/2.5,c.y+10-h,w/5,4); ctx.strokeRect(x-w/2+q*w/2.5,c.y+10-h,w/5,4); } }; B(c.x,40,20,'#a79f92'); B(c.x-23,13,33,'#bab2a4'); B(c.x+23,13,33,'#8f887d'); B(c.x,17,44,'#c6beaf'); fillPoly([[c.x-1,c.y-34],[c.x-1,c.y-52],[c.x+17,c.y-46],[c.x,c.y-40]],'#8a212c'); ctx.fillStyle=INK; lancet(c.x-4.5,c.y,9,14); ctx.fill(); ctx.font=F(700,19); halo('Castello',c.x,c.y+33,'#6e1822',4);
  // villaggi
  for(const v of VILLAGES){ const rc=REGIONS[v.r].c, k=v.i; ctx.fillStyle='rgba(44,33,24,.22)'; ell(v.x,v.y+3,19,6); house(v.x-9,v.y+1,9,6,rc); house(v.x+9,v.y+1,9.5,6.5,rc); if(k%3===0){ ctx.fillStyle='#e6d8b4'; ctx.strokeStyle=INK; ctx.lineWidth=.9; ctx.fillRect(v.x-3,v.y-14,6,15); ctx.strokeRect(v.x-3,v.y-14,6,15); fillPoly([[v.x-4,v.y-14],[v.x,v.y-23],[v.x+4,v.y-14]],rc); ctx.stroke(); } else house(v.x,v.y-2,10,8,rc); house(v.x+1,v.y+5,9,5.5,rc); ctx.font=F(700,15); halo(v.n,v.x,v.y+20); }
  // rosa dei venti e scala
  ctx.save(); ctx.translate(948,712-70); ctx.restore();
  const v=ctx.createRadialGradient(500,370,330,500,370,650); v.addColorStop(0,'rgba(16,14,30,0)'); v.addColorStop(1,'rgba(14,12,30,.62)'); ctx.fillStyle=v; ctx.fillRect(0,0,MW,MH);
  ctx.strokeStyle='rgba(44,33,24,.8)'; ctx.lineWidth=2; ctx.strokeRect(6,6,MW-12,MH-12); ctx.lineWidth=.8; ctx.strokeRect(11,11,MW-22,MH-22);
  ctx.fillStyle='rgba(222,205,165,.85)'; ctx.fillRect(20,694,138,28); ctx.strokeStyle=ctx.fillStyle=INK; ctx.lineWidth=1.6; line(32,714,132,714); line(32,709,32,719); line(132,709,132,719); ctx.font=F(700,13); ctx.fillText('5 km',82,709);
}
// i tre villaggi con più punti mannari
const infOf=i=>R.inf[i]+(i===R.loc?leftPoints():0), topInf=()=>VILLAGES.map(v=>v.i).filter(i=>infOf(i)>0).sort((a,b)=>infOf(b)-infOf(a)||a-b).slice(0,3);
const rebCol=r=>r>=90?'#8c1420':r>=75?'#b5382a':r>=40?'#96620f':'#33602f';
function collectorPos(){ // parte alle 18, arriva a mezzanotte; dal 29 a fine mese è al castello
  const d=today(), at=n=>n>=1&&n<=28?VILLAGES[n-1]:CASTLE, prev=R.day===0?CASTLE:at(d===1?0:d-1), to=at(d), k=clamp((R.h-REGOLE.tramonto)/(REGOLE.arrivoEsattore-REGOLE.tramonto),0,1); return {x:lerp(prev.x,to.x,k),y:lerp(prev.y,to.y,k)-(k<1?0:0),k,to,from:prev}; }
function drawMap(t){
  const k=MS*DPR, o=ctx; ctx=mc.getContext('2d'); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(MAPBG,0,0); ctx.setTransform(k,0,0,k,0,0); ctx.textAlign='center'; ctx.lineCap='round';
  const s=PLACES[sel], me=astraPos();
  const top3=topInf(); top3.forEach((i,k)=>{ const v=VILLAGES[i], q=(t*.7+k*.3)%1; glow(v.x,v.y-4,58,'140,60,230',.55+.15*Math.sin(t*4+k),42,'source-over'); for(const z of [q,(q+.5)%1]){ ctx.strokeStyle=`rgba(96,34,190,${.9*(1-z)})`; ctx.lineWidth=2.6; ctx.beginPath(); ctx.ellipse(v.x,v.y+2,22+z*26,15+z*18,0,0,7); ctx.stroke(); } });
  // villaggio scelto: strade e distanze
  for(const [a,b] of ROADS) if(a===s||b===s){ ctx.strokeStyle='rgba(138,33,44,.85)'; ctx.lineWidth=2.6; line(a.x,a.y,b.x,b.y); } 
  ctx.strokeStyle='#8a212c'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.ellipse(s.x,s.y+2,29+Math.sin(t*3),21+Math.sin(t*3)*.7,0,0,7); ctx.stroke();
  if(sel!==R.loc&&!R.trip){ ctx.strokeStyle='#1f4f86'; ctx.lineWidth=3; ctx.setLineDash([9,8]); ctx.lineDashOffset=-t*22; line(me.x,me.y,s.x,s.y); ctx.setLineDash([]); ctx.lineDashOffset=0; }
  // a sinistra i ribelli, a destra i punti mannari
  for(const v of VILLAGES){ const r=R.v[v.i].reb, w=33, y=v.y-31; ctx.save(); ctx.translate(-19,0); if(r>=75){ const f=.6+.4*Math.sin(t*6+v.i); glow(v.x,v.y-8,34,'255,90,30',(r>=90?.75:.4)*f); if(r>=90) for(let q=0;q<4;q++){ const z=(t*.5+q/4+v.i*.3)%1; glow(v.x+Math.sin(q*2+t)*7,v.y-14-z*30,5+z*9,'40,30,28',.5*(1-z),undefined,'source-over'); } }
    ctx.fillStyle=rebCol(r); ctx.beginPath(); ctx.roundRect(v.x-w/2,y-8,w,16,3); ctx.fill(); ctx.strokeStyle='rgba(240,226,190,.8)'; ctx.lineWidth=.9; ctx.stroke(); ctx.fillStyle='#fff6e0'; ctx.font='700 13px "Cormorant Garamond",Georgia,serif'; ctx.fillText(r+'%',v.x,y+4.4); ctx.restore(); infBadge(v.x+18,y,R.inf[v.i]+(v.i===R.loc?leftPoints():0)); if(R.lune[v.i]){ glow(v.x,y-19,20,'190,160,255',inLuna(v.i)?.9:.4); ctx.fillStyle='rgba(30,20,56,.9)'; ell(v.x,y-19,9,9); ctx.fillStyle=inLuna(v.i)?'#f3eaff':'#8f82ad'; crescent(v.x,y-19,5.6); } }
  FORESTS.forEach(([,x,y],i)=>infBadge(x,y-46,R.inf[28+i]+(28+i===R.loc?leftPoints():0)));
  { const a=missioneDi('babieca'), v=a&&PLACES[a.loc]; if(v){ glow(v.x,v.y-4,52,'255,235,170',.6+.15*Math.sin(t*3),38); ctx.font='700 17px "Cormorant Garamond",Georgia,serif'; halo('Babieca',v.x,v.y+37,'#7a4a08',5); } }
  for(const i of missioneDi('freya')?.boschi||[]){ const v=PLACES[i]; ctx.font='700 22px "Cormorant Garamond",Georgia,serif'; glow(v.x,v.y,40,'150,230,170',.5,30); halo('libero',v.x,v.y+6,'#1f5a34',5); }
  for(const [a,b] of ROADS) if(a===s||b===s){ const x=(a.x+b.x)/2, y=(a.y+b.y)/2; ctx.fillStyle='#8a212c'; ctx.beginPath(); ctx.roundRect(x-23,y-8,46,16,8); ctx.fill(); ctx.fillStyle='#fff1d8'; ctx.font='700 12.5px "Cormorant Garamond",Georgia,serif'; ctx.fillText(dKm(a,b).toFixed(1).replace('.',',')+' km',x,y+4); }
  segnaObelischi(t); segnaAcciaio(t); segnaFenrir(t); segnaCatena(t);
  top3.forEach((i,k)=>{ const v=VILLAGES[i], y=v.y-53+Math.sin(t*3+k)*1.5; ctx.fillStyle='#5a22b8'; ctx.strokeStyle='#f0e4ff'; ctx.lineWidth=1.8; ctx.beginPath(); ctx.arc(v.x,y,11,0,7); ctx.fill(); ctx.stroke(); fillPoly([[v.x-5,y+10],[v.x+5,y+10],[v.x,y+16]],'#5a22b8'); ctx.fillStyle='#fff'; ctx.font='700 16px "Cormorant Garamond",Georgia,serif'; ctx.fillText(k+1,v.x,y+5.2); });
  // esattore: il cavallo con la lanterna e la sua strada
  const c=collectorPos(); if(c.k<1){ ctx.strokeStyle='rgba(30,40,90,.75)'; ctx.lineWidth=2.4; ctx.setLineDash([2,7]); line(c.x,c.y,c.to.x,c.to.y); ctx.setLineDash([]); }
  const cx=c.x+(c.k<1?0:26), cy=c.y+4, f=c.to.x>=c.from.x?1:-1, b=c.k<1?Math.abs(Math.sin(t*7))*1.8:0; glow(cx,cy-8,40,'255,190,90',.75+.12*Math.sin(t*8)); ctx.save(); ctx.translate(cx,cy-b); ctx.scale(f,1); ctx.strokeStyle=ctx.fillStyle='#1a1620'; ctx.lineWidth=1.9; for(const [q,z] of [[-6,1],[-4,-1],[4,1],[6,-1]]) line(q,-6,q+z*(c.k<1?Math.sin(t*7+q)*2.5:0),1+b); ell(0,-8,8.5,3.8); fillPoly([[5,-9],[10,-17],[15,-14],[14,-12],[10.6,-12.6],[8,-5]]); fillPoly([[-8,-10],[-13,-5],[-11.5,-4],[-7,-7]]); fillPoly([[-4,-9],[-3,-19],[3,-19],[3,-9]],'#7a1c27'); ctx.fillStyle='#e0b48f'; ell(0,-21.5,2.7,2.9); fillPoly([[-4.6,-22.6],[0,-28],[4.6,-22.6]],'#7a1c27'); ctx.fillStyle='#ffd98a'; ell(11,-6,2.2,2.6); ctx.restore();
  drawPairs(t); drawAstraPin(me,t);
  if(R.flash>0&&R.fv){ const v=VILLAGES[R.fv.i], z=1-R.flash/3.2; ctx.globalAlpha=Math.min(1,R.flash); ctx.font='700 25px "Cormorant Garamond",Georgia,serif'; halo(R.fv.t,v.x,v.y-46-z*22,R.fv.bad?'#8c1420':'#6b4a08',6); ctx.globalAlpha=1; }
  ctx=o;
}
mc.addEventListener('click',e=>{ const r=mc.getBoundingClientRect(), x=(e.clientX-r.left)/MS, y=(e.clientY-r.top)/MS; let b=null,m=46; if(R.trip) return; for(const v of PLACES){ const d=Math.hypot(v.x-x,v.y-4-y); if(d<m){ m=d; b=v; } } if(b) select(b.i); });

/* ---------- pannello ---------- */
const el=(t,c,x)=>{ const e=document.createElement(t); if(c) e.className=c; if(x!==undefined) e.textContent=x; return e; };
function select(i,center){ sel=i; renderPanel(); if(center) centerOn(PLACES[i]); }
function setTax(i,t){ if(i>27||inLuna(i)||R.loc!==HOME) return; R.v[i].tax=t; save(); renderPanel(); }
function buildPanel(){
  $('taxes').append(...REGOLE.imposte.map((t,i)=>{ const b=el('button'), k=REGOLE.ribelli[t]; b.append(el('b','',t),el('span','',k?signed(k)+'%':'±0%')); b.setAttribute('aria-label',`${t} ori, ribelli ${k?signed(k)+' per cento':'stabili'}${REGOLE.karma[t]?', karma '+signed(REGOLE.karma[t]):''}`); b.onclick=()=>setTax(sel,t); return b; }));
  $('mounts').append(...Object.entries(REGOLE.cavalcature).map(([k,m])=>{ const b=el('button'); b.append(el('b','',m.n),el('span','',`${m.v} km/h`+(m.vCarico?`, ${m.vCarico} con altri`:m.vPoi?`, poi ${m.vPoi}`:'')),el('span','',!m.c?'nessun costo':m.c===1?'1 oro al giorno':m.c+' ori al giorno'),el('span','',m.kg?`porta ${m.kg} kg`:'')); b.onclick=()=>{ R.pick=k; if(m.kg) alleggerisci(); renderPanel(); }; return b; }));
  $('list').append(...PLACES.map(v=>{ const b=el('button','li'); b.append(el('i','',v.i<28?v.i+1:'·'),el('span','',v.n),el('em'),el('b')); b.onclick=()=>select(v.i,true); return b; }));
}
function renderPanel(){
  if(!mapOpen) return; const v=PLACES[sel], here=sel===R.loc, inf=sel===HOME?0:R.inf[sel]+(here?leftPoints():0);
  $('vName').textContent=v.n; const kmC=dKm(v,CASTLE).toFixed(1).replace('.',',');
  $('vReg').textContent=v.castle?'Il trono di Astra, al centro della valle':v.forest?`Bosco · ${kmC} km dal castello`:`${REGIONS[v.r].n}, a ${REGIONS[v.r].a} · ${kmC} km dal castello`;
  $('vCapo').textContent=sel<28?capoDi(sel)+(famigliaA(sel)&&!R.lune[sel]?.coppia?` Qui vive la famiglia ${famigliaA(sel).a.cognome||'di '+famigliaA(sel).a.nome}.`:''):sel<HOME&&(R.visti||[]).includes(sel-28)?`Qui vive ${SIGNORE[sel-28].un}.`:''; $('vBranco').textContent=testoBranco(v); ritrattoViceregina(sel); renderParty(); renderMission(); renderViceregno();
  $('infRow').classList.toggle('hidden',!!v.castle); $('vInf').textContent=inf.toLocaleString('it-IT');
  $('mounts').classList.toggle('hidden',R.loc!==HOME||here); Object.keys(REGOLE.cavalcature).forEach((k,i)=>{ const b=$('mounts').children[i]; b.setAttribute('aria-pressed',R.pick===k); b.classList.toggle('hidden',!haCavalcatura(k)); }); for(const b of $('mounts').children) b.disabled=!!R.trip;
  if(here){ $('goBtn').classList.add('hidden'); $('goTxt').textContent=v.castle?'Astra è qui. Scegli un villaggio o un bosco da raggiungere.':'Astra è qui.'; }
  else { const q=tripInfo(sel); $('goBtn').classList.remove('hidden'); $('goBtn').disabled=!!q.no||!!R.trip; $('goBtn').textContent=v.castle?'Torna al castello':q.dorme?`Vai a dormire a ${v.n}`:`Parti per ${v.n}`; $('goTxt').textContent=`${R.loc===HOME?'':'Con '+(R.mount==='carrozza'?'la ':R.mount==='babieca'?'':'il ')+q.m.d+': '}${q.km.toFixed(1).replace('.',',')} km, ${fmtDur(q.hours)}. `+(q.no||q.dorme&&'È tardi per ogni villaggio: Astra arriva dopo l\'alba, dorme lì e si sveglia alle 18.'||`Arrivo alle ${fmtHour(R.h+q.hours)}.`); }
  const luna=sel<28&&inLuna(sel); $('taxBox').classList.toggle('hidden',sel>27||luna); $('lunaTxt').classList.toggle('hidden',!luna); if(luna) $('lunaTxt').textContent=R.lune[sel].coppia?`Regno della Luna: ribelli al ${R.v[sel].reb}%, ${-REGOLE.viceregno.calo}% in meno ogni notte, ma possono salire come negli altri villaggi${R.inf[sel]>REGOLE.paura.oltre?`: ora +${REGOLE.paura.ribelli}% al giorno, ci sono oltre 10.000 punti mannari`:''}. Tributo fisso di ${REGOLE.viceregno.tributo} ori il giorno ${sel+1} di ogni mese.`:`Regno della Luna: ribelli fissi allo 0%, tributo fisso di ${REGOLE.viceregno.tributo} ori il giorno ${sel+1} di ogni mese.`; renderList(); if(sel>27||luna) return;
  const q=R.v[sel], n=nights(sel), t=q.tax, p=pRefuse(q.reb), after=clamp(q.reb+REGOLE.ribelli[t],0,100);
  $('vReb').textContent=q.reb+'%'; $('vReb').style.color=q.reb>=75?'#ff8d78':q.reb>=40?'#f0c46c':'#9fd49a'; $('vRebBar').style.width=q.reb+'%'; $('vRebBar').style.background=rebCol(q.reb);
  $('vWhen').textContent=n===0?'L\'esattore arriva questa notte, a mezzanotte.':n===1?`L'esattore arriva domani notte, il ${fmtDate(R.day+1,false)}.`:`L'esattore arriva fra ${n} notti, il ${fmtDate(R.day+n,false)}.`;
  $('taxes').childNodes.forEach((b,i)=>b.setAttribute('aria-pressed',REGOLE.imposte[i]===t));
  $('vPaura').classList.toggle('hidden',R.inf[sel]<=REGOLE.paura.oltre); $('vFor').textContent=(t===0?'Nessuna entrata.':p===1?'Rifiuterà di pagare: i ribelli sono almeno il 90%.':p?`Pagherà ${t} ori con una probabilità del 50%.`:`Pagherà ${t} ori.`)+(after===q.reb?` Ribelli stabili al ${q.reb}%.`:` Ribelli dal ${q.reb}% al ${after}%.`)+(REGOLE.karma[t]&&p<1?` Se paga, karma ${signed(REGOLE.karma[t])}.`:'');
  $('taxNote').classList.toggle('hidden',R.loc===HOME); for(const b of [...$('taxes').children,$('allBtn')]) b.disabled=R.loc!==HOME;
  $('allBtn').textContent=t===0?'Togli l\'imposta a tutti i villaggi':`Imponi ${t} ori a tutti i villaggi`;
}
function renderList(){
  $('top3').replaceChildren(...topInf().map((i,k)=>{ const b=el('button','li top'); b.append(el('i','',k+1),el('span','',VILLAGES[i].n),el('em','',dKm(VILLAGES[i],PLACES[R.loc]).toFixed(1).replace('.',',')+' km'),el('b','',infOf(i).toLocaleString('it-IT'))); b.onclick=()=>select(i,true); b.classList.toggle('on',i===sel); return b; }));
  $('sumTxt').textContent=`Entrate previste: circa ${forecast()} ori al mese. Ribelli in media: ${avgReb()}%. Villaggi al 100%: ${villaggiPersi()} (a ${REGOLE.invasione.villaggi} il castello cade). Collari dei capibranco: ${6-collariMancanti().length} su 6.${statoCarri()}${missione2()?statoFenrir():""}${statoVino()}`;
  $('list').childNodes.forEach((b,i)=>{ b.classList.toggle('on',i===sel); b.classList.toggle('now',today()===i+1); b.children[2].textContent=i===HOME?'':(R.inf[i]+(i===R.loc?leftPoints():0)).toLocaleString('it-IT'); if(i>27) return; const r=R.v[i]; b.children[3].textContent=r.reb+'%'; b.children[3].style.color=r.reb>=75?'#ff8d78':r.reb>=40?'#f0c46c':'#9fd49a'; });
  const L=$('log'); L.replaceChildren(...(R.log.length?R.log.slice(0,12).map(l=>{ const p=el('p',l.bad?'bad':''); p.append(el('b','',fmtDate(l.d,false)+' '),`${l.n}: ${l.msg}.`); return p; }):[el('p','','L\'esattore non ha ancora riscosso nulla.')]));
}
$('allBtn').onclick=()=>{ const t=R.v[sel].tax; R.v.forEach(v=>v.tax=t); save(); renderPanel(); };
let barKey='';
const oriTxt=()=>`${R.gold<0?'−':''}${Math.abs(R.gold)} ori`;
function updateBar(){ if(!R) return; const left=LOC===HALL?-1:leftCount(), s=`${R.day}|${fmtHour(R.h)}|${R.gold}|${G.karma}|${G.vita}|${left}|${R.loc}|${mapOpen}`; if(s===barKey) return; barKey=s;
  $('hDate').textContent=fmtDate(R.day); $('hMoon').textContent=`${fmtHour(R.h)} · ${moonName()}`; $('gVal').textContent=oriTxt(); $('gVal').style.color=R.gold<0?'#ff9d8a':'var(--gold)';
  $('foeRow').classList.toggle('hidden',left<0); if(left>=0){ $('foeN').textContent=PLACES[R.loc].n; $('fVal').textContent=left?`${left} mannar${left===1?'o':'i'}`:/^Selva/.test(PLACES[R.loc].n)?'libera':'libero'; }
  $('mDate').textContent=`Notte del ${fmtDate(R.day)}`; $('mHour').textContent=fmtHour(R.h); $('mMoon').textContent=moonName(); $('mGold').textContent=oriTxt(); $('mGold').style.color=R.gold<0?'#ff9d8a':''; $('mKar').textContent=signed(G.karma); $('nBar').style.width=(R.h-18)/12*100+'%';
  const rif=rifugio(); $('spD').disabled=!nightOver()&&rif<0; $('spD').textContent=rif>=0?`Vai a dormire a ${PLACES[rif].n}`:R.loc===HOME?'Dormi fino a domani':'Dormi in locanda · 1 oro'; }
$('spD').onclick=sleep; $('goBtn').onclick=depart;
$('mapBtn').onclick=()=>{ $('mapBtn').blur(); useAct('click'); }; $('mapX').onclick=closeMap; $('reignBtn').onclick=()=>beginReign(null);
function mapKey(code){ if(R.trip) return; const n=/^(Digit|Numpad)([1-5])$/.exec(code), N=PLACES.length; if(code==='Escape'||code==='KeyM') closeMap(); else if(n) setTax(sel,REGOLE.imposte[n[2]-1]); else if(code==='ArrowRight'||code==='ArrowDown') select((sel+1)%N,true); else if(code==='ArrowLeft'||code==='ArrowUp') select((sel+N-1)%N,true); }

/* ---------- aspetto di Astra (solo al castello) ---------- */
const STILI={coda:'Con la coda',sciolti:'Senza coda',corona:'Con la corona'}, TINTE={biondi:'Biondi',neri:'Neri',rossi:'Rossi',bianchi:'Bianchi'};
let lookNow=null;
function openLook(){ if(!R||!R.on||LOC!==HALL||G.mode!=='play'||mapOpen||talk) return; G.mode='look'; keys={}; lookNow={...R.look}; renderLook(); $('look').classList.remove('hidden'); $('lookX').focus({preventScroll:true}); }
function closeLook(){ if(G&&G.mode==='look') G.mode='play'; lookNow=null; $('look').classList.add('hidden'); document.activeElement?.blur(); }
function renderLook(){
  const c=lookNow.tinta, paid=c!==R.look.tinta&&c!=='biondi', T=REGOLE.tinta, same=c===R.look.tinta&&lookNow.stile===R.look.stile, poor=paid&&R.gold<T.ori;
  Object.keys(STILI).forEach((k,i)=>$('stili').children[i].setAttribute('aria-pressed',lookNow.stile===k)); Object.keys(TINTE).forEach((k,i)=>$('tinte').children[i].setAttribute('aria-pressed',c===k));
  $('lookTxt').textContent=poor?`Servono ${T.ori} ori per la tinta: nel tesoro ce ne sono ${R.gold}.`:paid?`La tinta costa ${T.ori} ori e ${-T.karma} punti karma.`:c!==R.look.tinta?'Tornare al biondo naturale non costa nulla.':'Cambiare acconciatura non costa nulla.';
  $('lookOk').disabled=same||poor; $('lookOk').textContent=paid?`Tingi: ${T.ori} ori, karma ${signed(T.karma)}`:'Conferma';
}
function applyLook(){
  if(!lookNow||$('lookOk').disabled) return; const paid=lookNow.tinta!==R.look.tinta&&lookNow.tinta!=='biondi', T=REGOLE.tinta; if(paid&&R.gold<T.ori) return;
  if(paid) R.gold-=T.ori; R.look={...lookNow}; if(R.look.stile==='corona') G.crown=null; initChains(); closeLook(); if(paid) addKarma(T.karma,`Capelli ${TINTE[R.look.tinta].toLowerCase()}`); updateHUD(); save();
}
function drawLook(t){ // anteprima dal vivo
  const c=$('lookC'), w=c.clientWidth, h=c.clientHeight; if(!w) return; if(c.width!==Math.round(w*DPR)){ c.width=Math.round(w*DPR); c.height=Math.round(h*DPR); }
  const o=ctx, k=DPR*h/142; ctx=c.getContext('2d'); ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,c.width,c.height); ctx.setTransform(k,0,0,k,c.width/2-4*DPR,c.height*.935); trial=lookNow;
  try{ glow(0,-70,88,'110,165,240',.4); ctx.fillStyle='rgba(0,0,0,.45)'; ell(0,1,28,5); const b=Math.sin(t*2.1), p={lean:.02+b*.012,hip:-30.7+b*.3,L:[[-.14,.08],[.16,.12]],A:[[-.12,.3],[.2,.45]],nod:0}, s=skel(p), C=q=>[q[0]*CS,q[1]*CS], f=(a,n,sx,sy,am)=>Array.from({length:n},(_,i)=>({x:a[0]-i*sx,y:a[1]+i*sy+Math.sin(t*1.8-i*.7)*am*i*.1,})).map((q,i)=>({x:q.x+Math.sin(t*1.8-i*.6)*i*.35,y:q.y}));
    drawAstra(0,0,1,p,{hair:f(C(hairAt(s.hd)),8,1.7,7,1),cape:f(C(s.at(17,-3)),6,3.6,13,1),skirt:f(C(s.at(1,-4.6)),5,1.4,10.4,1)},t,false,k); } finally{ trial=null; ctx=o; }
}
function buildLook(){ const mk=(box,O,key)=>$(box).append(...Object.entries(O).map(([k,n])=>{ const b=el('button','',key==='stile'?n:undefined); if(key==='tinta'){ const i=el('i'); i.style.background=`linear-gradient(135deg,${HAIR[k][2]},${HAIR[k][1]} 45%,${HAIR[k][0]})`; b.append(i,el('span','',n)); } b.onclick=()=>{ lookNow[key]=k; renderLook(); }; return b; })); mk('stili',STILI,'stile'); mk('tinte',TINTE,'tinta'); $('lookBtn').onclick=()=>{ $('lookBtn').blur(); openLook(); }; $('lookX').onclick=closeLook; $('lookOk').onclick=applyLook; }


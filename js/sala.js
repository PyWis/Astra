/* ---------------- FONDALI ---------------- */
function paintMoon(){ // raggio 40
  const g=ctx.createRadialGradient(12,-12,4,0,0,42); g.addColorStop(0,'#fdfcf4'); g.addColorStop(.6,'#e3e9ee'); g.addColorStop(1,'#a9b9ce'); ctx.fillStyle=g; ell(0,0,40,40);
  ctx.save(); ctx.beginPath(); ctx.arc(0,0,40,0,7); ctx.clip();
  for(const [x,y,r,a] of [[-14,-10,13,.17],[-2,-20,8,.12],[8,4,11,.13],[-18,12,10,.16],[14,-17,6,.1],[2,22,9,.12],[24,8,5,.1]]){ ctx.fillStyle=`rgba(94,112,142,${a})`; ell(x,y,r,r*.86); ell(x-1,y-1,r*.7,r*.6); }
  for(let i=0;i<26;i++){ const x=(hash(i,21)-.5)*72,y=(hash(i,22)-.5)*72,r=1+hash(i,23)*2.4; ctx.fillStyle='rgba(84,102,132,.2)'; ell(x,y,r,r); ctx.fillStyle='rgba(255,255,255,.3)'; ell(x-r*.4,y+r*.4,r*.5,r*.5); }
  ctx.restore();
}
function drawMoon(x,y,s){ const q=R&&R.on?.5+.5*Math.cos(moonAge()*TAU):1; glow(x,y,260*s,'140,180,235',.34*q); glow(x,y,95*s,'205,225,250',.6*q); ctx.save(); ctx.translate(x,y); ctx.scale(s,s); sprite('moon',0,0,86,86,43,43,paintMoon); moonShade(); ctx.restore(); }
function moonShade(){ const a=R&&R.on?moonAge():0; if(a<.02||a>.98) return; const lit=Math.cos(a*TAU), wan=a<.5; ctx.save(); if(!wan) ctx.scale(-1,1); ctx.beginPath(); ctx.arc(0,0,41,-Math.PI/2,Math.PI/2); ctx.ellipse(0,0,41*Math.abs(lit),41,0,Math.PI/2,-Math.PI/2,lit<0?false:true); ctx.closePath(); ctx.fillStyle='rgba(13,24,46,.94)'; ctx.fill(); ctx.restore(); }
function paintSky(w,h){
  ctx.fillStyle=lin(0,0,0,h,'#050a18','#0c1a34','#234062','#3a5a7c'); ctx.fillRect(0,0,w,h);
  for(let i=0;i<14;i++) glow(w*i/13,h*(.2+hash(i,3)*.3),180,'110,150,205',.05+hash(i,9)*.05,80);
  for(let i=0;i<260;i++){ const x=hash(i,1)*w, y=Math.pow(hash(i,2),1.4)*h*.7, b=hash(i,3), r=b>.95?1.4:b>.7?.9:.55; ctx.fillStyle=`rgba(225,236,255,${(.25+b*.65)*(1-y/h)})`; ell(x,y,r,r); if(b>.965) glow(x,y,9,'190,215,255',.5); }
}
// la valle oltre le finestre: monti, boschi e villaggi
function paintValley(w){
  const ridge=(y,amp,c,sd)=>{ ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(0,500); for(let x=0;x<=w;x+=14) ctx.lineTo(x,y-Math.abs(Math.sin(x*.006+sd))*amp-Math.sin(x*.021+sd*3)*amp*.24-hash(x,sd)*4); ctx.lineTo(w,500); ctx.fill(); };
  ridge(330,95,'#1d3350',1); ridge(365,55,'#14263e',2.2);
  for(let i=0;i<26;i++){ const x=hash(i,41)*w, y=368+hash(i,42)*18; ctx.fillStyle='#0c1728'; ctx.fillRect(x,y-8,12,10); fillPoly([[x-2,y-8],[x+6,y-15],[x+14,y-8]]); ctx.fillStyle='rgba(255,196,110,.9)'; ctx.fillRect(x+4,y-5,2.4,3); glow(x+5,y-4,8,'255,180,90',.5); }
  for(let x=0;x<w;x+=9){ const h=26+hash(x,51)*30, y=440; ctx.fillStyle='#081120'; for(let q=0;q<3;q++) fillPoly([[x-9+q*2,y-h*q*.28],[x,y-h*(.5+q*.25)],[x+9-q*2,y-h*q*.28]]); } ctx.fillRect(0,438,w,70);
}
const extX=()=>G.cam.x-(G.cam.x-WORLD/2)*.12;
function drawOutside(t,vw){
  const x=extX(), w=1900;
  salaSprite('sky',x-w/2,-40,w,480,0,0,()=>paintSky(w,480)); { const h=R?R.h:19; G?.oscuro?drawEclissi(x-24,200):drawMoon(x-24+(h-19)*44,188+((h-24)/6)**2*62,.92); } 
  for(let i=0;i<4;i++){ const cx=x-w/2+((hash(i,30)*w+t*6)%w); glow(cx,170+hash(i,32)*120,190,'120,145,190',.22,22,'source-over'); }
  salaSprite('valley',x-w/2,0,w,500,0,0,()=>paintValley(w));
  if(G.eyes) for(let i=0;i<22;i++){ const a=clamp(G.eyes*2-hash(i,61),0,1)*(Math.sin(t*1.3+i*2.1)>-.86?1:0), ex=x-700+hash(i,62)*1400, ey=398+hash(i,63)*26; ctx.fillStyle=`rgba(255,80,50,${a})`; for(const q of [-3.4,3.4]) ell(ex+q,ey,1.7,1.2); glow(ex,ey,13,'255,60,30',.6*a); }
}
function masonry(x,y,w,h,seed,bw,bh,a){
  let k=0; for(let r=0;r*bh<h;r++) for(let c=-1;c*bw<w;c++){ const v=hash(seed,k++), x0=Math.max(x,x+c*bw+(r%2)*bw/2), x1=Math.min(x+w,x+c*bw+(r%2)*bw/2+bw-1.4); if(x1<=x0) continue; const y0=y+r*bh, hh=Math.min(bh-1.4,y+h-y0);
    ctx.fillStyle=v<.5?`rgba(0,0,0,${a*(1-v*2)*1.6})`:`rgba(190,215,250,${a*(v-.5)*1.3})`; ctx.fillRect(x0,y0,x1-x0,hh); ctx.fillStyle='rgba(215,230,255,.05)'; ctx.fillRect(x0,y0,x1-x0,1); ctx.fillStyle='rgba(0,0,0,.22)'; ctx.fillRect(x0,y0+hh,x1-x0,1.4); }
}
const TOP=-800, WW=168, WY=70, WH=330, FL=GY-26;    // sommità della parete, finestra, attacco del pavimento
function paintBay(kind){ // campata larga 400, centro in x=200
  ctx.fillStyle=lin(0,-300,0,FL,'#05070d','#111727','#1f2839','#242c3c'); ctx.fillRect(0,TOP,402,FL-TOP);
  masonry(0,-330,402,FL+330,kind.length*3,44,22,.13);
  // arcata ogivale della volta
  ctx.strokeStyle='#070a12'; ctx.lineWidth=30; const ar=()=>{ ctx.beginPath(); ctx.moveTo(0,70); ctx.quadraticCurveTo(30,-110,200,-210); ctx.quadraticCurveTo(370,-110,400,70); }; ar(); ctx.stroke(); ctx.strokeStyle='#38445a'; ctx.lineWidth=18; ar(); ctx.stroke(); ctx.strokeStyle='#5a6880'; ctx.lineWidth=4; ar(); ctx.stroke(); ctx.strokeStyle='#161d2c'; ctx.lineWidth=3; ctx.save(); ctx.translate(0,7); ar(); ctx.stroke(); ctx.restore();
  ctx.fillStyle='#46536a'; ell(200,-205,20,20); ctx.fillStyle='#1b2333'; ell(200,-205,14,14); ctx.fillStyle='#8c9ab2'; crescent(199,-205,9);
  ctx.fillStyle=lin(0,TOP,0,-60,'#04060b',[.55,'#04060b'],[1,'rgba(4,6,11,0)']); ctx.fillRect(0,TOP,402,-60-TOP);
  // zoccolo
  ctx.fillStyle='#2f3a4e'; ctx.fillRect(0,FL-120,402,9); ctx.fillStyle='rgba(200,220,250,.25)'; ctx.fillRect(0,FL-120,402,1.5); ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(0,FL-111,402,5);
  for(let i=0;i<5;i++){ const x=10+i*80; ctx.strokeStyle='rgba(0,0,0,.4)'; ctx.lineWidth=3; lancet(x,FL-98,60,92); ctx.stroke(); ctx.strokeStyle='rgba(175,198,235,.12)'; ctx.lineWidth=1.2; lancet(x+2,FL-96,60,92); ctx.stroke(); }
  if(kind==='win'){ const x=200-WW/2;
    ctx.fillStyle='#090d16'; lancet(x-24,WY-30,WW+48,WH+42); ctx.fill(); ctx.fillStyle='#46536a'; lancet(x-19,WY-24,WW+38,WH+32); ctx.fill(); ctx.fillStyle='#2a3448'; lancet(x-10,WY-13,WW+20,WH+18); ctx.fill(); ctx.strokeStyle='rgba(200,222,255,.35)'; ctx.lineWidth=1.4; lancet(x-19,WY-24,WW+38,WH+32); ctx.stroke();
    ctx.fillStyle='#4e5c75'; ctx.fillRect(x-28,WY+WH,WW+56,13); ctx.fillStyle='rgba(215,232,255,.5)'; ctx.fillRect(x-28,WY+WH,WW+56,2); ctx.fillStyle='rgba(0,0,0,.4)'; ctx.fillRect(x-24,WY+WH+13,WW+48,6);
    ctx.globalCompositeOperation='destination-out'; ctx.fillStyle='#000'; lancet(x,WY,WW,WH); ctx.fill(); ctx.globalCompositeOperation='source-over'; }
  if(kind==='throne'){ // grande arazzo con la torre del regno
    ctx.fillStyle='#070a12'; lancet(46,-60,308,FL+60); ctx.fill(); ctx.fillStyle=lin(0,-60,0,FL,'#0d1220','#1b2335'); lancet(56,-48,288,FL+48); ctx.fill(); masonry(100,60,200,FL-60,9,40,20,.08);
    ctx.fillStyle='#8a6a34'; ctx.fillRect(74,44,252,7); ell(74,47.5,7,7); ell(326,47.5,7,7);
    const v=[[84,50],[316,50],[316,470],[200,520],[84,470]]; fillPoly(v,lin(84,0,316,0,'#3d0d15','#7a1a22','#5c121a','#8a2029','#3a0c13')); ctx.strokeStyle='#c9a25a'; ctx.lineWidth=3; poly([[94,58],[306,58],[306,463],[200,508],[94,463]]); ctx.stroke(); ctx.lineWidth=1; poly([[100,64],[300,64],[300,458],[200,501],[100,458]]); ctx.stroke();
    ctx.fillStyle='#d9b469'; ctx.fillRect(166,150,68,90); for(const q of [160,180.5,201,221.5]) ctx.fillRect(q,132,18,20); fillPoly([[158,240],[242,240],[250,258],[150,258]]); ctx.fillStyle='#5c121a'; lancet(188,196,24,44); ctx.fill(); ctx.fillRect(176,166,7,16); ctx.fillRect(217,166,7,16); ctx.fillStyle='#d9b469'; for(const q of [130,200,270]) star(q,104,9); }
  if(kind==='doorL'||kind==='doorR'){ const big=kind==='doorL', w=big?210:130, h=big?330:210, c=big?200:260;
    ctx.fillStyle='#090d16'; lancet(c-w/2-26,FL-h-28,w+52,h+28); ctx.fill(); ctx.fillStyle='#46536a'; lancet(c-w/2-20,FL-h-22,w+40,h+22); ctx.fill(); ctx.fillStyle='#232d40'; lancet(c-w/2-9,FL-h-10,w+18,h+10); ctx.fill();
    if(big) paintDoor(c,w,h); else { ctx.fillStyle='#040509'; lancet(c-w/2,FL-h,w,h); ctx.fill(); } }
  ctx.fillStyle=lin(0,FL-70,0,FL,'rgba(0,0,0,0)','rgba(0,0,0,.5)'); if(kind!=='win'||1) ctx.fillRect(0,FL-70,402,70);
}
function paintDoor(c,w,h){ ctx.save(); lancet(c-w/2,FL-h,w,h); ctx.clip(); ctx.fillStyle=lin(c-w/2,0,c+w/2,0,'#24170f','#4a3020','#38241a','#4e3422','#20140d'); ctx.fillRect(c-w/2,FL-h,w,h); ctx.fillStyle='rgba(0,0,0,.45)'; for(let x=c-w/2;x<c+w/2;x+=w/8) ctx.fillRect(x,FL-h,1.8,h); ctx.fillStyle='#0b0c12'; for(const q of [.3,.66]) { ctx.fillRect(c-w/2,FL-h*q,w,9); for(let x=c-w/2+10;x<c+w/2;x+=20){ ctx.fillStyle='#8b97ab'; ell(x,FL-h*q+4.5,2,2); ctx.fillStyle='#0b0c12'; } } ctx.fillRect(c-1.5,FL-h,3,h); ctx.strokeStyle='#b8955a'; ctx.lineWidth=3; for(const q of [-13,13]){ ctx.beginPath(); ctx.arc(c+q,FL-h*.42,8,0,7); ctx.stroke(); } ctx.restore(); }
function paintGlass(broken){ // vetrata: rombi di piombo, luna e stelle nella parte alta
  const x=-WW/2; ctx.save(); lancet(x,0,WW,WH); ctx.clip();
  if(!broken){ ctx.fillStyle='rgba(120,170,225,.10)'; ctx.fillRect(x,0,WW,WH); for(let r=0;r<16;r++) for(let c=0;c<8;c++) if(hash(r,c)>.72){ ctx.fillStyle=pick(['rgba(110,150,230,.2)','rgba(170,60,70,.24)','rgba(220,180,90,.18)']); const cx=x+c*28+(r%2)*14, cy=r*21; fillPoly([[cx,cy-21],[cx+14,cy],[cx,cy+21],[cx-14,cy]]); }
    ctx.strokeStyle='rgba(8,11,20,.8)'; ctx.lineWidth=1.5; for(let i=-14;i<22;i++){ line(x+i*28,0,x+i*28+WH*.667,WH); line(x+i*28,0,x+i*28-WH*.667,WH); }
    ctx.fillStyle='rgba(60,95,165,.5)'; ell(0,74,37,37); ctx.strokeStyle='#0a0e18'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(0,74,37,0,7); ctx.stroke(); ctx.fillStyle='rgba(235,240,220,.85)'; crescent(-2,74,23); star(13,74,8);
    ctx.fillStyle='#0a0e18'; ctx.fillRect(-3,111,6,WH); for(const y of [150,250]) ctx.fillRect(x,y,WW,4); }
  else { ctx.fillStyle='rgba(150,195,240,.24)'; ctx.strokeStyle='#0a0e18'; ctx.lineWidth=2; for(let i=0;i<30;i++){ const a=i/30*TAU, R=[Math.cos(a)*WW*.8,WH*.5+Math.sin(a)*WH*.62], b=a+.22, q=.45+hash(i,8)*.24, m=a+.1; poly([R,[Math.cos(b)*WW*.8,WH*.5+Math.sin(b)*WH*.62],[Math.cos(m)*WW*q,WH*.5+Math.sin(m)*WH*q]]); ctx.fill(); ctx.stroke(); } ctx.fillStyle='#0a0e18'; fillPoly([[-3,WH],[3,WH],[1,WH-60],[-5,WH-48]]); fillPoly([[x,250],[x+34,251],[x+28,254],[x,254]]); }
  ctx.restore();
}
function paintColumn(){ // centro in 0
  ctx.fillStyle='rgba(0,0,0,.45)'; ctx.fillRect(-46,-200,100,FL+200);
  for(const [q,w] of [[-26,18],[26,18],[-13,22],[13,22],[0,28]]) { ctx.fillStyle=lin(q-w/2,0,q+w/2,0,'#1a2231','#5b6980','#46536a','#151c2a'); ctx.fillRect(q-w/2,56,w,FL-56); }
  ctx.fillStyle='rgba(0,0,0,.18)'; for(let y=100;y<FL;y+=58) ctx.fillRect(-35,y,70,1.6);
  ctx.fillStyle=lin(-46,0,46,0,'#232c3e','#67768f','#2a3448'); fillPoly([[-46,26],[46,26],[36,64],[-36,64]]); ctx.fillRect(-52,14,104,13); ctx.fillStyle='rgba(215,232,255,.5)'; ctx.fillRect(-52,14,104,1.8); for(let i=-3;i<4;i++){ ctx.fillStyle='rgba(10,14,24,.5)'; ell(i*11,47,3.6,9); ctx.fillStyle='rgba(150,170,205,.4)'; ell(i*11-1,44,2,6); }
  ctx.fillStyle=lin(-46,0,46,0,'#232c3e','#5f6e87','#232c3e'); ctx.fillRect(-42,FL-34,84,14); ctx.fillRect(-48,FL-20,96,30); ctx.fillStyle='rgba(215,232,255,.4)'; ctx.fillRect(-42,FL-34,84,1.6); ctx.fillRect(-48,FL-20,96,1.6);
}
function paintBanner(){ const v=[[-24,0],[24,0],[24,168],[0,196],[-24,168]]; ctx.fillStyle='#8a6a34'; ctx.fillRect(-32,-6,64,6); fillPoly(v,lin(-24,0,24,0,'#430f17','#7e1c25','#5a131b','#380b12')); ctx.strokeStyle='#c9a25a'; ctx.lineWidth=1.4; poly([[-20,5],[20,5],[20,165],[0,189],[-20,165]]); ctx.stroke(); ctx.fillStyle='#d9b469'; ctx.fillRect(-9,66,18,30); for(const q of [-11,-3,5]) ctx.fillRect(q,59,6,8); fillPoly([[-13,96],[13,96],[15,102],[-15,102]]); star(0,34,7); ctx.fillStyle=lin(0,0,0,40,'rgba(0,0,0,.45)','rgba(0,0,0,0)'); ctx.fillRect(-24,0,48,40); }
function paintFloor(){ // 400 × 620, prospettiva appena accennata
  ctx.fillStyle=lin(0,0,0,620,'#1c2434',[.12,'#2b364a'],[.4,'#161d2b'],[1,'#05070c']); ctx.fillRect(0,0,402,620);
  let y=0, h=9; for(let r=0;r<11;r++){ for(let c=-1;c<6;c++){ const x=c*100+(r%2)*50, v=hash(r,(c+4)%4); ctx.fillStyle=(r+c)%2?`rgba(0,0,0,${.16+v*.1})`:`rgba(170,200,245,${.03+v*.05})`; ctx.fillRect(x+1,y+1,98,h-1.5); ctx.fillStyle='rgba(200,222,255,.09)'; ctx.fillRect(x+1,y+1,98,1); } y+=h; h*=1.32; }
  // passatoia rossa
  const c0=14, ch=50; ctx.fillStyle='rgba(0,0,0,.4)'; ctx.fillRect(0,c0-2,402,ch+7); ctx.fillStyle=lin(0,c0,0,c0+ch,'#5a121b','#8a212c','#6e1822'); ctx.fillRect(0,c0,402,ch); ctx.fillStyle='#c9a25a'; ctx.fillRect(0,c0+3,402,1.6); ctx.fillRect(0,c0+ch-6,402,2.6);
  for(let x=20;x<400;x+=40){ ctx.fillStyle='rgba(217,180,105,.55)'; fillPoly([[x-9,c0+25],[x,c0+17],[x+9,c0+25],[x,c0+33]]); ctx.fillStyle='rgba(30,4,8,.35)'; ell(x+20,c0+25,4,2.4); } for(let i=0;i<120;i++){ ctx.fillStyle='rgba(0,0,0,.12)'; ctx.fillRect(hash(i,1)*400,c0+hash(i,2)*ch,3,1); }
}
function paintDais(){ // origine: x=2310, y=GY
  for(const [i,s] of STEPS.entries()){ const x=s[0]-2310, w=s[1]-s[0], y=-s[2]; ctx.fillStyle=lin(0,y,0,46,'#57657d',[.3,'#38445a'],[1,'#151b28']); ctx.fillRect(x-4,y,w+8,s[2]+44-i*9); masonry(x,y+8,w,s[2]+30-i*9,i+4,58,26,.12);
    ctx.fillStyle='#7484a0'; ctx.fillRect(x-7,y-4,w+14,9); ctx.fillStyle='rgba(222,236,255,.7)'; ctx.fillRect(x-7,y-4,w+14,1.8); ctx.fillStyle='rgba(0,0,0,.4)'; ctx.fillRect(x-4,y+5,w+8,3); }
  // la passatoia sale i gradini
  ctx.fillStyle='#7a1c27'; for(const [i,s] of STEPS.entries()){ const x=s[0]-2310; ctx.fillStyle='#8a212c'; ctx.fillRect(x-8,-s[2]-5,i<2?44:s[1]-s[0]+16,5); ctx.fillStyle='#d9b469'; ctx.fillRect(x-8,-s[2]-.8,i<2?44:s[1]-s[0]+16,1.3); }
  // luna e fasi scolpite sul fronte
  for(let i=0;i<7;i++){ const x=162+i*40; ctx.fillStyle='rgba(8,12,20,.5)'; ell(x,-34,11,11); ctx.fillStyle='rgba(185,205,238,.42)'; i===3?ell(x,-34,9,9):crescent(x,-34,9,i<3?Math.PI:0); }
}
function paintThrone(){ // origine: base del trono
  const gold=lin(-60,0,60,0,'#6b4d22','#e0bd72','#a57c3a','#f0d490','#5f431d'); ctx.fillStyle='rgba(0,0,0,.4)'; ell(0,2,72,8);
  ctx.fillStyle=gold; ctx.beginPath(); ctx.moveTo(-50,0); ctx.lineTo(-50,-150); ctx.quadraticCurveTo(-46,-196,0,-224); ctx.quadraticCurveTo(46,-196,50,-150); ctx.lineTo(50,0); ctx.fill();
  ctx.fillStyle=lin(-38,0,38,0,'#3e0c14','#8a1f2a','#6a1620','#2f080e'); ctx.beginPath(); ctx.moveTo(-38,-40); ctx.lineTo(-38,-146); ctx.quadraticCurveTo(-34,-180,0,-202); ctx.quadraticCurveTo(34,-180,38,-146); ctx.lineTo(38,-40); ctx.fill();
  ctx.fillStyle='rgba(20,2,6,.6)'; for(let r=0;r<5;r++) for(let c=-2;c<3;c++){ const x=c*16+(r%2)*8, y=-160+r*21; if(Math.abs(x)<32){ ell(x,y,1.8,1.8); } } ctx.strokeStyle='rgba(20,2,6,.28)'; ctx.lineWidth=1; for(let i=-3;i<4;i++){ line(i*16-34,-60,i*16+34,-150); line(i*16+34,-60,i*16-34,-150); }
  ctx.fillStyle=gold; for(const q of [-1,1]){ ctx.fillRect(q*50-7,-172,14,172); fillPoly([[q*50-9,-172],[q*50,-206],[q*50+9,-172]]); ell(q*50,-208,4,4); ctx.fillRect(q*50-9,-74,18,8); }
  ctx.fillStyle=gold; ell(0,-228,17,17); ctx.fillStyle='#12203a'; ell(0,-228,12.5,12.5); ctx.fillStyle='#eaf2ff'; crescent(-1,-228,9); 
  ctx.fillStyle='#8a1f2a'; ctx.beginPath(); ctx.roundRect(-42,-37,84,14,6); ctx.fill(); ctx.fillStyle='rgba(255,170,160,.25)'; ctx.fillRect(-38,-36,76,2); ctx.fillStyle=gold; ctx.fillRect(-46,-24,92,24); ctx.fillStyle='rgba(50,30,8,.5)'; for(let i=-3;i<4;i++){ lancet(i*13-4,-20,8,18); ctx.fill(); }
}
function paintArm(){ const gold=lin(0,-80,0,0,'#f0d490','#a57c3a','#5f431d'); ctx.fillStyle=gold; ctx.beginPath(); ctx.roundRect(-64,-58,40,8,4); ctx.fill(); ell(-61,-54,7,7); ctx.fillRect(-60,-52,7,52); ctx.fillStyle='rgba(255,246,214,.75)'; ell(-63,-57,2.4,1.8); ctx.fillStyle='rgba(60,38,10,.4)'; ell(-60,-50,3.6,2.2); }
function paintTable(T){ const w=T.w,h=T.h; // origine: angolo in alto a sinistra
  ctx.fillStyle='rgba(0,0,0,.45)'; ell(w/2,h+3,w/2+14,9); ctx.fillStyle='#24160f'; for(const x of [14,w-32]) ctx.fillRect(x,8,18,h-6); ctx.fillRect(20,h-24,w-40,9);
  ctx.fillStyle=lin(0,8,0,54,'#cbd3e2','#7c879e'); ctx.beginPath(); ctx.moveTo(8,6); ctx.lineTo(w-8,6); ctx.lineTo(w-8,40); for(let i=6;i>=0;i--) ctx.quadraticCurveTo(8+(w-16)*(i+.5)/7+3,56-(i%2)*7,8+(w-16)*i/7,38+(i%2)*5); ctx.closePath(); ctx.fill(); ctx.fillStyle='rgba(30,40,65,.24)'; for(let i=0;i<15;i++) fillPoly([[18+i*18.5,10],[22+i*18.5,10],[25+i*18.5,46],[17+i*18.5,44]]);
  ctx.fillStyle=lin(0,-2,0,10,'#7a5236','#38231a'); ctx.fillRect(-5,-1,w+10,10); ctx.fillStyle='rgba(235,242,255,.7)'; ctx.fillRect(-5,-1,w+10,1.8);
}
function paintDishes(T){ const w=T.w; // sullo sfondo del tavolo, dietro ad Astra
  const gob=x=>{ ctx.fillStyle='#caa45c'; fillPoly([[x-6,-20],[x+6,-20],[x+3,-10],[x-3,-10]]); ctx.fillRect(x-1.2,-11,2.4,9); ell(x,-2,5,1.8); }; gob(40); gob(w-60);
  ctx.fillStyle='#8d9ab0'; ell(95,-3,30,4); ctx.fillStyle='#7a4a28'; ell(95,-12,20,10); ctx.fillStyle='#b57a45'; ell(91,-15,13,5); ctx.fillStyle='#8d9ab0'; ell(w-105,-3,24,4); for(const [x,y,c] of [[-115,-9,'#7d2430'],[-104,-9,'#9a3440'],[-94,-9,'#5d6f38'],[-109,-17,'#a23c48'],[-99,-17,'#6f8242']]){ ctx.fillStyle=c; ell(w+x,y,6,6); }
  ctx.fillStyle='#b8955a'; ctx.fillRect(w/2-2,-46,4,46); ell(w/2,-2,13,3); ctx.strokeStyle='#b8955a'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(w/2,-52,20,.2,Math.PI-.2); ctx.stroke(); ctx.fillStyle='#e9e2cf'; for(const q of [-20,0,20]) ctx.fillRect(w/2+q-2.5,-64,5,17);
}
function flame(x,y,s,t,ph){ // fiamma: arancio, o azzurra quando agisce la magia
  const b=G?G.blue:0, f=1+.16*Math.sin(t*11+ph)*Math.sin(t*7.3+ph), sw=Math.sin(t*9+ph)*1.6*s, o=1-b;
  const shape=k=>{ ctx.beginPath(); ctx.moveTo(x-4*s*k,y); ctx.quadraticCurveTo(x-5.5*s*k,y-8*s*k,x+sw*k,y-18*s*f*k); ctx.quadraticCurveTo(x+5.5*s*k,y-7*s*k,x+4*s*k,y); ctx.quadraticCurveTo(x,y+4*s*k,x-4*s*k,y); ctx.fill(); };
  if(o>0){ glow(x,y-6*s,62*s,'255,150,70',.42*f*o); ctx.globalAlpha=o; ctx.fillStyle='#ff9a3e'; shape(1); ctx.fillStyle='#ffe7a8'; shape(.55); ctx.globalAlpha=1; }
  if(b>0){ glow(x,y-6*s,74*s,LUCE_MAGICA(),.6*f*b); ctx.globalAlpha=b; ctx.fillStyle=G.oscuro?'#4fe08a':'#57b4ff'; shape(1.15); ctx.fillStyle='#eaf7ff'; shape(.6); ctx.globalAlpha=1; }
}
const LUCE_MAGICA=()=>G?.oscuro?'100,255,150':'80,165,255';   // nel castello oscuro il fuoco è verde
function drawHall(t){
  const h=halfW()+60, x0=G.cam.x-h, x1=G.cam.x+h, vis=(x,w)=>x+w>x0&&x-w<x1;
  drawOutside(t);
  for(let i=0;i<8;i++){ const x=i*400; if(!vis(x+200,200)) continue; const k=i===0?'doorL':i===6?'throne':i===7?'doorR':'win'; salaSprite('bay'+k,x,0,402,FL-TOP+2,0,-TOP,()=>paintBay(k)); }
  // porta di servizio, a destra del trono
  if(vis(DOOR_X,80)){ const w=130*(1-G.door*.82); if(G.door<1) { ctx.save(); lancet(DOOR_X-65,FL-210,130,210); ctx.clip(); ctx.translate(DOOR_X+65,0); ctx.scale(w/130,1); ctx.translate(-DOOR_X-65,0); salaSprite('door',0,0,130,211,-(DOOR_X-65),-(FL-210),()=>paintDoor(DOOR_X,130,210)); ctx.restore(); } glow(DOOR_X,FL-60,80,'255,160,80',.35*G.door,110); }
  for(const x of WINDOWS) if(vis(x,90)){ const br=x===WIN_X&&G.broken; salaSprite('glass'+br,x,WY,WW+4,WH+2,WW/2+2,1,()=>paintGlass(br)); }
  for(let i=1;i<8;i++) if(vis(i*400,60)){ salaSprite('col',i*400,-200,108,FL+212,54,200,paintColumn); salaSprite('ban',i*400,96,68,206,34,8,paintBanner); }
  for(let x=Math.floor(x0/400)*400;x<x1;x+=400) salaSprite('floor',x,FL,402,620,0,0,paintFloor);
  if(!G.oscuro&&vis(BACHECA.x,80)) drawBacheca(t);
  // luce della luna dalle vetrate
  ctx.save(); ctx.globalCompositeOperation='lighter'; for(const x of WINDOWS) if(vis(x,260)){ const a=.17+.02*Math.sin(t*.7+x); ctx.fillStyle=lin(0,WY,0,GY+30,`rgba(${G.oscuro?'200,90,165':'135,180,245'},${a})`,`rgba(${G.oscuro?'190,80,160':'120,165,235'},${a*.18})`); fillPoly([[x-WW/2,WY+90],[x+WW/2,WY+90],[x+WW/2+100,GY+34],[x-WW/2+30,GY+34]]); glow(x+65,GY+10,150,G.oscuro?'200,90,165':'140,185,245',.3,24); } ctx.restore();
  // lampadari
  for(const x of [800,1600,2400]) if(vis(x,110)){ const sw=Math.sin(t*.8+x)*.012+(G.shake>1?Math.sin(t*14)*G.shake*.004:0); ctx.save(); ctx.translate(x,-260); ctx.rotate(sw); ctx.strokeStyle='#0a0d15'; ctx.lineWidth=4; line(0,-600,0,250); line(0,235,-78,300); line(0,235,78,300); ctx.lineWidth=9; ctx.beginPath(); ctx.ellipse(0,304,82,13,0,0,7); ctx.stroke(); ctx.strokeStyle='#4d5a72'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.ellipse(0,300,82,13,0,Math.PI,TAU); ctx.stroke(); for(const [q,y] of [[-78,300],[-42,312],[0,316],[42,312],[78,300]]){ ctx.fillStyle='#e6dfcc'; ctx.fillRect(q-3,y-18,6,15); flame(q,y-19,.5,t,q+x); } glow(0,300,190,G.blue>.5?LUCE_MAGICA():'255,160,80',.2,120); ctx.restore(); }
  // torce sulle colonne
  for(let i=1;i<8;i++) if(vis(i*400,170)){ const x=i*400,y=372; ctx.fillStyle='#0a0c12'; fillPoly([[x-9,y],[x+9,y],[x+3,y+34],[x-3,y+34]]); ctx.fillRect(x-12,y-3,24,5); flame(x,y-3,1.35,t,i*3); glow(x,y,190,'255,150,75',.17*(1-G.blue)); glow(x,y,200,LUCE_MAGICA(),.24*G.blue); glow(x,GY+6,120,G.blue>.5?LUCE_MAGICA():'255,160,85',.17,20); }
  if(vis(2592,330)) salaSprite('dais',2310,GY,585,140,10,86,paintDais);
  if(vis(THRONE_X,80)) salaSprite('throne',THRONE_X,GY-78,150,262,75,250,paintThrone);
  for(const T of LOC.tables) if(vis(T.x+T.w/2,T.w)){ salaSprite('tb',T.x,GY-T.h,T.w+40,T.h+110,20,92,()=>{ paintTable(T); paintDishes(T); }); for(const q of [-20,0,20]) flame(T.x+T.w/2+q,GY-T.h-64,.5,t,q+T.x); glow(T.x+T.w/2,GY-T.h-60,150,'255,165,85',.2*(1-G.blue)); }
}
function drawCircle(t){ // cerchio magico sul pavimento
  const c=G.circle; if(!c||c.k<=0) return; const R=(c.R||205)*c.k, a=c.a; ctx.save(); ctx.translate(c.x,GY+10); ctx.scale(1,.2); ctx.globalCompositeOperation='lighter';
  glow(0,0,R*1.35,'70,150,255',.65*a); ctx.lineCap='round';
  const ring=(r,w,al)=>{ ctx.strokeStyle=`rgba(${w>3?'110,185,255':'225,244,255'},${al*a})`; ctx.lineWidth=w; ctx.beginPath(); ctx.arc(0,0,r,-Math.PI/2,-Math.PI/2+TAU*c.k); ctx.stroke(); };
  for(const r of [R,R*.8,R*.42]){ ring(r,13,.4); ring(r,3,1); }
  ctx.save(); ctx.rotate(t*.35); ctx.strokeStyle=`rgba(190,228,255,${.9*a})`; ctx.lineWidth=3.4; for(const q of [0,Math.PI/4]){ ctx.beginPath(); for(let i=0;i<=4;i++){ const g=q+i*Math.PI/2; ctx.lineTo(Math.cos(g)*R*.8,Math.sin(g)*R*.8); } ctx.stroke(); } ctx.restore();
  ctx.save(); ctx.rotate(-t*.25); for(let i=0;i<16;i++){ ctx.save(); ctx.rotate(i*TAU/16); ctx.translate(0,-R*.9); ctx.fillStyle=ctx.strokeStyle=`rgba(230,246,255,${a})`; ctx.lineWidth=3; if(i%2) crescent(0,0,R*.055,i%4<2?0:Math.PI); else { const v=hash(i,5); line(0,-R*.06,0,R*.06); line(0,-R*.05,R*.05*(v>.5?1:-1),0); line(0,R*.02,-R*.05,R*.05); } ctx.restore(); } ctx.restore();
  ctx.restore();
  for(let i=0;i<26;i++){ const g=i/26*TAU+t*.3, x=c.x+Math.cos(g)*R, y=GY+10+Math.sin(g)*R*.2, hh=(70+60*Math.sin(t*2.4+i*1.9))*c.k; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle=lin(0,y,0,y-hh,`rgba(120,195,255,${.3*a})`,'rgba(120,195,255,0)'); ctx.fillRect(x-7,y-hh,14,hh); ctx.restore(); }
  if(c.k>.5&&a>.3&&Math.random()<.7) G.parts.push({x:c.x+rnd(-R,R),y:GY+rnd(-10,30),vx:0,vy:rnd(-130,-50),g:-20,t:0,d:rnd(.8,1.7),r:rnd(3,7),c:'160,215,255',a:.9});
}


/* =========================================================
   LA COMPAGNIA — nomi, reclutamento, guerrieri e maghe
   R.team contiene tutti i reclutati, con missioni, vita e segno.
   ========================================================= */
Object.assign(REGOLE,{
  castello:{guerrieri:8,maghe:4}, attesa:7, riposo:3,
  recluta:{guerriero:{ori:100,karma:500,ribelli:20,kg:250},maga:{ori:100,karma:500,ribelli:50,kg:100}},
  racconto:{ori:50,qui:-10,oltre:70,altrove:-50},     // per ogni guerriero inviato: ribelli in meno qui e in un villaggio oltre il 70%
  arma:{scudo:{n:'Scudo',vita:1000,missioni:25},spada:{n:'Spada',vita:250,danno:60,ricariche:4,missioni:50},arco:{n:'Arco',danno:10,ogni:2,gittata:950,missioni:100},pugnale:{n:'Pugnale',uccisioni:50}},
  raggi:{piena:40,vicina:20,maga:500}});
const NOMI={
  N:[['Bjorn','Leif','Ivar','Sigurd','Harald','Torstein','Egil','Ragnar','Haakon','Ulf'],['Freydis','Sigrid','Ingrid','Gudrun','Solveig','Ragnhild','Thora','Yrsa','Hilda','Svanhild']],
  NE:[['William','Geoffrey','Edmund','Thomas','Walter','Hugh','Alfred','Robin','Gilbert','Oswin'],['Matilda','Edith','Rowena','Alice','Margery','Cecily','Isolde','Agnes','Joan','Maud']],
  E:[['Konrad','Dietrich','Ulrich','Heinrich','Gunther','Albrecht','Lothar','Ruprecht','Siegfried','Wolfram'],['Kunigunde','Adelheid','Gertrud','Mechthild','Irmgard','Liutgard','Hedwig','Brunhild','Jutta','Walburga']],
  S:[['Guido','Corrado','Lapo','Ruggero','Manfredi','Ranieri','Bindo','Ugolino','Neri','Tancredi'],['Fiammetta','Ginevra','Costanza','Lapa','Gemma','Nella','Bice','Isotta','Violante','Selvaggia']],
  SO:[['Rodrigo','Álvaro','Gonzalo','Diego','Fernán','Íñigo','Sancho','García','Nuño','Lope'],['Jimena','Urraca','Elvira','Leonor','Sancha','Mencía','Teresa','Aldonza','Beatriz','Inés']],
  O:[['Guillaume','Enguerrand','Thibault','Raoul','Gauthier','Aymeric','Bertrand','Foulques','Renaud','Olivier'],['Aliénor','Blanche','Héloïse','Ysabeau','Mahaut','Perrine','Aude','Jehanne','Mélisande','Clémence']]};
// un capovillaggio per villaggio, sempre lo stesso: [nome, è donna]
const CAPI=[['Halvard'],['Torunn',1],['Sigvald'],['Asgeir'],['Bergljot',1], ['Godric'],['Eleanor',1],['Baldwin'],['Aldous'], ['Eberhard'],['Hildegard',1],['Otto'],['Gerlinde',1],['Markward'], ['Bonaventura'],['Filippa',1],['Gherardo'],['Tessa',1],['Baldovino'], ['Fadrique'],['Constanza',1],['Martín'],['Ramiro'], ['Anselme'],['Hersende',1],['Thierry'],['Béatrix',1],['Gaspard']];
const POPOLO={N:['norreno','norrena'],NE:['inglese','inglese'],E:['tedesco','tedesca'],S:['italiano','italiana'],SO:['spagnolo','spagnola'],O:['francese','francese']};
const SEGNI=['Ariete','Toro','Gemelli','Cancro','Leone','Vergine','Bilancia','Scorpione','Sagittario','Capricorno','Acquario','Pesci'], GLIFI='♈♉♊♋♌♍♎♏♐♑♒♓';
function nameWarrior(w){ const pl=PLACES[R.loc]; w.r=pl.r||pick(Object.keys(NOMI)); w.v=pl.n; const L=NOMI[w.r][w.f?1:0], used=new Set([...(R.saved||[]),...R.team].map(x=>x.nome)); const free=L.filter(n=>!used.has(n)); w.nome=free.length?pick(free):pick(L)+' di '+pl.n; return w; }

const isMaga=m=>m.tipo==='maga', kgOf=m=>REGOLE.recluta[m.tipo].kg, aboard=()=>R.team.filter(m=>m.stato==='carrozza'), sumKg=a=>a.reduce((s,m)=>s+kgOf(m),0);
const roomFor=t=>postiPresi(t)<REGOLE.castello[t==='maga'?'maghe':'guerrieri'];
const ready=m=>!isMaga(m)&&m.stato==='castello'&&m.arma&&!spent(m)&&(!m.sposo||byId(m.sposo)?.stato==='castello'), kgPair=m=>kgOf(m)+(m.sposo?REGOLE.recluta.maga.kg:0), ritorni=m=>REGOLE.arma[m.arma]?.ricariche?m.ric:0, spent=m=>!!m.max&&m.hp<=0&&!ritorni(m);   // solo la spada ha ritorni
// ogni missione con una maga vale un punto in più (m.conMaghe), qualunque sia l'arma
const goalOf=m=>{ const A=REGOLE.arma[m.arma], p=m.conMaghe||0; return !A?null:m.arma==='pugnale'?[m.uccisi+p,A.uccisioni,'mannari uccisi e missioni con le maghe']:[m.miss[m.arma]+p,A.missioni,'missioni']; };
// l'arma è definitiva: dopo la prima scelta non si cambia
function equip(m,a){ if(m.arma) return; m.vite=m.vite||{}; if(m.arma) m.vite[m.arma]=[m.hp,m.ric]; m.arma=a; const A=REGOLE.arma[a], o=m.vite[a]; m.max=A.vita||0; m.hp=o?o[0]:m.max; m.ric=o?o[1]:A.ricariche||0; }
function levelUp(m){ if(m.liv>1) return; m.liv=2; news(`${m.nome} passa al livello 2 e rivela il suo segno: ${SEGNI[m.segno]}${livelloCoppia(m)?`. La famiglia ${m.cognome||''} passa al livello 3`:''}`); }
function checkLevel(m){ const g=goalOf(m); if(g&&g[0]>=g[1]) levelUp(m); }

/* ---------- raccontare la storia di Astra: partono tutti i guerrieri liberati, il karma non cambia ---------- */
// ogni guerriero va in un villaggio diverso, dal più ribelle; a parità, dal più vicino
const meteRacconto=n=>VILLAGES.filter(v=>v.i!==R.loc&&!lunaFissa(v.i)&&R.v[v.i].reb>REGOLE.racconto.oltre).sort((a,b)=>R.v[b.i].reb-R.v[a.i].reb||dKm(a,PLACES[R.loc])-dKm(b,PLACES[R.loc])).slice(0,n);
const raccontoUtile=L=>L.length>0||R.v[R.loc].reb>0;
function opzioneRacconto(n){
  const C=REGOLE.racconto, L=meteRacconto(n), no=!raccontoUtile(L)?`Qui non ci sono ribelli e nessun altro villaggio è oltre il ${C.oltre}%.`:R.gold<C.ori?`Servono ${C.ori} ori: ne hai ${R.gold}.`:'';
  return {t:`Andate a raccontare la storia di Astra: ${C.ori} ori`,d:no||`${n===1?'Parte l\'unico guerriero':`Partono tutti e ${n}`}. ${lunaFissa(R.loc)?'':`Ribelli −${-C.qui*n}% qui`}${L.length?`${lunaFissa(R.loc)?'Ribelli':','} −${-C.altrove}% a ${L.map(v=>v.n).join(', ')}`:''}.`,no,racconto:true};
}
function racconta(n){
  const C=REGOLE.racconto, L=meteRacconto(n), qui=PLACES[R.loc].n; if(!raccontoUtile(L)||R.gold<C.ori) return false;
  R.gold-=C.ori; addReb(R.loc,C.qui*n); for(const v of L) addReb(v.i,C.altrove);
  const esito=[PLACES[R.loc],...L].map(v=>`${v.n} ${R.v[v.i].reb}%`).join(', '); R.log.unshift({d:R.day,n:qui,msg:`${n===1?'un guerriero racconta':n+' guerrieri raccontano'} la storia di Astra. Ribelli: ${esito}`,bad:false}); R.log.length=Math.min(R.log.length,40);
  news(`La storia di Astra corre per la valle: ribelli in calo a ${qui}${!L.length?'':L.length===1?` e ${L[0].n}`:` e in altri ${L.length} villaggi`}`); updateHUD(); save(); return true;
}

/* ---------- reclutamento: uno solo per visita, oppure tutti a raccontare ---------- */
const askOpts=(title,opts)=>{ let n=null; fillChoice(title,opts); [...$('choice').lastElementChild.children].forEach((b,i)=>b.disabled=!!opts[i].no); $('choice').classList.remove('hidden'); $('skills').classList.add('hidden'); choosing=i=>{ if(opts[i].no) return; n=i; choosing=null; $('choice').classList.add('hidden'); }; return {done:()=>n!==null,get:()=>n}; };
// w: i guerrieri che si presentano (al massimo 5); liberati: quanti sono in tutto
function* recruit(w,liberati=w.length){
  if(!w.length) return; const F=FIELD, C=REGOLE.recluta; if(G.view) G.view.g=.58;
  for(;;){
    F.names=true; const chi=[...w.map(s=>({t:s.nome,d:s.f?'Guerriera o maga':'Guerriero'})),opzioneRacconto(liberati),...(R.acciaio.kg?[opzioneFabbri(liberati)]:[]),{t:'Nessuno',d:'Tornano tutti a casa.'}], q=askOpts('Vuoi reclutare qualcuno? Puoi sceglierne uno solo, oppure mandarli tutti a raccontare'+(R.acciaio.kg?' o farne dei fabbri.':'.'),chi); yield q.done; const k=q.get(); if(chi[k].racconto){ racconta(liberati); break; } if(chi[k].fabbri){ if(yield* scegliOpera()) break; continue; } if(k>=w.length) break;
    const s=w[k], g=C.guerriero, m=C.maga, fg=!roomFor('guerriero')&&'Astra ha già 8 guerrieri, senza contare quelli fissi delle maghe e gli sposati.', coda=inAttesa(), fm=coda<0&&!roomFor('maga')&&'Il castello ospita già 4 maghe da sposare.', no=R.gold<100&&`Hai solo ${R.gold} ori.`, W=s.f?'Guerriera':'Guerriero';
    const o=[{t:`${W}: ${g.ori} ori`,d:fg||no||`Ribelli +${g.ribelli}%`,no:fg||no,tipo:'guerriero',ori:g.ori,karma:0},{t:`${W}: ${g.karma} karma`,d:fg||`Karma −${g.karma}, ribelli +${g.ribelli}%`,no:fg,tipo:'guerriero',ori:0,karma:g.karma}];
    if(s.f) o.push({t:`Maga: ${m.ori} ori e ${m.karma} karma`,d:fm||no||`Karma −${m.karma}, ribelli +${m.ribelli}%`+(coda<0?'':`. Diventa viceregina di ${PLACES[coda].n}`),no:fm||no,tipo:'maga',ori:m.ori,karma:m.karma}); o.push({t:'Indietro',d:'Scegli qualcun altro.',back:true});
    const z=askOpts(`${s.nome}, ${POPOLO[s.r][s.f?1:0]} di ${s.v}`,o); yield z.done; const c=o[z.get()]; if(c.back) continue;
    R.gold-=c.ori; addReb(R.loc,C[c.tipo].ribelli);
    if(c.tipo==='maga'&&coda>=0){ incorona(coda,s); F.hired=k+1; F.toCart=false; addKarma(-c.karma,`${s.nome} è viceregina di ${PLACES[coda].n}`); news(`${PLACES[coda].n} entra nel regno della Luna: ribelli a 0% e ${REGOLE.viceregno.tributo} ori fissi`); updateHUD(); save(); break; }
    const mm={id:++R.idN,nome:s.nome,f:s.f,r:s.r,v:s.v,st:s,tipo:c.tipo,arma:null,liv:1,hp:0,max:0,ric:0,miss:{scudo:0,spada:0,arco:0},uccisi:0,raggi:0,segno:rint(0,11),stato:'viaggio',day:R.day+REGOLE.attesa,prep:false};
    const cart=sumKg(aboard())+kgOf(mm)<=stiva(R.mount); if(cart) mm.stato='carrozza'; R.team.push(mm); F.hired=k+1; F.toCart=cart;
    if(c.karma) addKarma(-c.karma,`${s.nome} si unisce a te`); news(cart?`${s.nome} sale sulla carrozza`:`${s.nome} si presenterà al castello il ${fmtDate(mm.day,false)}`); updateHUD(); save(); break;
  }
  F.names=false; if(G.view) G.view.g=.8;
}

/* ---------- le notti al castello ---------- */
const moonDist=()=>{ const a=moonAge()*29.53; return Math.min(a,29.53-a); }, raysTonight=()=>{ const d=moonDist(); return d<=3.02?REGOLE.raggi.piena:d<=10.02?REGOLE.raggi.vicina:0; };
function teamNight(){ // chiamata dopo l'alba, con il nuovo giorno
  const inn=[]; for(const m of R.team){ if(m.stato==='viaggio'&&R.day>=m.day){ m.stato='castello'; m.arrivo=m.day; inn.push(m.nome); } if(m.stato==='riposo'&&R.day>=m.day){ m.stato='castello'; m.vite={}; if(m.arma){ const A=REGOLE.arma[m.arma]; m.hp=m.max=A.vita||0; m.ric=A.ricariche||0; delete m.fermo; } } }
  return inn.length?`${inn.join(', ')} ${inn.length>1?'sono arrivati':'è al'} ${inn.length>1?'al ':''}castello`:'';
}
function teamHome(){ scaricaOpere(); for(const m of R.team) if(m.stato==='seguito') m.stato='castello'; for(const m of aboard()){ m.stato='castello'; m.arrivo=m.arrivo??R.day; delete m.fermo; if(spent(m)) rest(m); } }
function rest(m){ m.stato='riposo'; m.day=R.day+REGOLE.riposo; m.prep=false; }

/* ---------- in missione ---------- */
const seenFoe=(f,x,r)=>!f.hide&&!f.rifugio&&Math.abs(f.x-x)<r;
// chi perde tutta la vita si ritira nella carrozza (m.fermo = il luogo) e non combatte più lì, nemmeno la notte dopo.
// quando Astra arriva in un altro luogo, chi ha la spada usa una ricarica e torna in campo con la vita piena; lo scudo deve dormire
function ripresa(){ for(const m of aboard()) if(m.max&&m.hp<=0&&ritorni(m)>0&&m.fermo!==R.loc){ m.ric--; m.hp=m.max; delete m.fermo; } }
const inCarrozza=m=>!!m.max&&m.hp<=0;
// chi ha il pugnale colpisce una volta e scappa: non torna in campo se la stessa battaglia riprende la notte dopo
function makeMates(riprende){ ripresa(); for(const m of aboard()) if(m.arma==='pugnale'&&!(riprende&&m.fermo===R.loc)) delete m.fermo; return aboard().filter(m=>m.arma&&!inCarrozza(m)&&!(m.arma==='pugnale'&&m.fermo===R.loc)).map((m,i)=>({m,x:MOUNT_X+70+i*34,y:GY,f:1,ph:i,go:false,cd:1,t:0,st:m.arma==='arco'?'torre':'segue'})).concat(compagnaDagda(),fenrirInCampo(riprende)); }
function blocker(){ const a=FIELD.mates?FIELD.mates.filter(q=>q.st==='segue'&&(q.m.arma==='scudo'||q.m.arma==='spada')&&Math.abs(q.x-P.x)<260):[]; return a.length?pick(a):null; }
// scudo e spada prendono i morsi al posto di Astra
function takeBite(q,d,by){ const m=q.m, F=FIELD; m.hp=Math.max(0,m.hp-d); q.hurt=.25; float(q.x,GY-150,'−'+d,'#ffc08a'); burst(q.x+Math.sign(by.x-q.x)*18,GY-62,4,.4); if(m.arma==='spada'&&!by.k&&F.foes.includes(by)){ q.swing=.25; hit(by,m.danno||REGOLE.arma.spada.danno,0,true); }
  if(m.hp<=0){ m.fermo=R.loc; q.st='fugge'; if(m.fenrir) fenrirCade(m); else news(`${m.nome} non regge più e si ritira nella carrozza${ritorni(m)>0?': combatterà nel prossimo luogo':', poi dovrà dormire tre giorni'}`); save(); } }
function towerNear(x){ return LOC.towers.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a,LOC.towers[0]); }
function updateMates(dt){
  const F=FIELD; if(!F.mates) return; const near=F.foes.filter(f=>f.awake&&!f.hide).reduce((a,f)=>!a||Math.abs(f.x-P.x)<Math.abs(a.x-P.x)?f:a,null), side=near&&Math.abs(near.x-P.x)<520?Math.sign(near.x-P.x)||1:P.f; let front=0;
  for(const q of F.mates){ q.t+=dt; q.cd-=dt; q.hurt=Math.max(0,(q.hurt||0)-dt); q.swing=Math.max(0,(q.swing||0)-dt); const a=q.m.arma; let tx=q.x, sp=350;
    if(q.st==='torre'){ const T=towerNear(P.x); if(q.tw!==T){ q.fade=(q.fade??1)-dt*3; if(q.tw===undefined||q.fade<=0){ q.tw=T; q.x=T; q.fade=0; } } else q.fade=Math.min(1,(q.fade??0)+dt*3); q.y=GY-TOWER_H;
      if(q.cd<=0&&!F.meet){ const g=F.foes.filter(f=>seenFoe(f,q.x,REGOLE.arma.arco.gittata)&&Math.abs(f.x-P.x)<900).reduce((b,f)=>!b||Math.abs(f.x-q.x)<Math.abs(b.x-q.x)?f:b,null); if(g){ q.f=Math.sign(g.x-q.x)||1; q.cd=REGOLE.arma.arco.ogni; q.swing=.4; F.arrows.push({x:q.x+q.f*20,y:q.y-52,g,t:0}); } } continue; }
    if(q.st==='colpo'){ const g=q.g; if(!F.foes.includes(g)){ q.st='segue'; continue; } tx=g.x-Math.sign(g.x-q.x)*30; sp=900; if(Math.abs(g.x-q.x)<46){ if(q.m.fenrir){ fenrirColpisce(q,g); continue; } q.swing=.35; q.used=true; q.st='fugge'; q.m.fermo=R.loc; q.m.uccisi++; news(`${q.m.nome} ha colpito e scappa`); float(g.x,GY-170,'Pugnale!','#ffd98a'); freeFoe(g); checkLevel(q.m); save(); continue; } }
    else if(q.st==='maga'){ tx=P.x-P.f*150; if(Math.abs(tx-q.x)<9) q.f=P.f; }
    else if(q.st==='fugge'){ tx=F.mx; sp=300; if(Math.abs(q.x-tx)<12){ q.gone=(q.gone||0)+dt*3; } }
    else { if(a==='pugnale'){ tx=P.x-P.f*92; if(!q.used&&!F.meet){ const g=F.foes.find(f=>f.l===2&&f.tipo!=='capo'&&seenFoe(f,P.x,Math.min(620,halfW()))); if(g){ q.g=g; q.st='colpo'; } } } else { tx=P.x+side*(q.m.fenrir?95:front===0?58:front===1?-58:100); front++; } if(F.meet) tx=P.x-P.f*(70+F.mates.indexOf(q)*46); }
    const d=tx-q.x; q.go=Math.abs(d)>9; if(q.go){ q.f=Math.sign(d); q.x+=q.f*Math.min(Math.abs(d),sp*dt); q.ph+=dt*13; } else if(q.st==='segue') q.f=a==='pugnale'||F.meet?P.f:side;
  }
  F.mates=F.mates.filter(q=>!(q.gone>1));
  for(const o of F.arrows){ o.t+=dt; const c=chest(o.g), dx=c.x-o.x, dy=c.y-o.y, d=Math.hypot(dx,dy)||1, st=1150*dt; o.a=Math.atan2(dy,dx); if(d<=st+12||o.t>2.5){ o.end=true; if(F.foes.includes(o.g)) hit(o.g,REGOLE.arma.arco.danno,0,true); } else { o.x+=dx/d*st; o.y+=dy/d*st; } } F.arrows=F.arrows.filter(o=>!o.end);
}
function missionDone(){ for(const m of FIELD.crew||[]) if(m.miss[m.arma]!==undefined){ m.miss[m.arma]++; checkLevel(m); } }

/* ---------- disegno ---------- */
const TOWER_H=250;
function paintTower(){ ctx.fillStyle='rgba(0,0,0,.4)'; ell(0,2,62,8); ctx.strokeStyle='#3b2a1d'; ctx.lineCap='round'; ctx.lineWidth=9; line(-46,0,-34,-TOWER_H); line(46,0,34,-TOWER_H); ctx.lineWidth=5; for(let i=0;i<4;i++){ const y=-14-i*58, w=45-i*2.8; line(-w,y,w-3,y-56); line(w,y,-w+3,y-56); line(-w,y,w,y); } ctx.strokeStyle='#241810'; ctx.lineWidth=2.4; for(let y=-8;y>-TOWER_H;y-=14) line(-9,y,9,y); line(-9,0,-9,-TOWER_H); line(9,0,9,-TOWER_H); ctx.fillStyle='#4c3726'; ctx.fillRect(-56,-TOWER_H,112,10); for(const x of [-52,52]){ ctx.fillRect(x-4,-TOWER_H-92,8,92); } night(.36); ctx.fillStyle='rgba(215,232,255,.45)'; ctx.fillRect(-56,-TOWER_H,112,1.8); }
function paintTowerTop(){ ctx.fillStyle='#4c3726'; for(const y of [-TOWER_H-30,-TOWER_H-14]) ctx.fillRect(-56,y,112,6); fillPoly([[-72,-TOWER_H-90],[0,-TOWER_H-138],[72,-TOWER_H-90]],'#5b4a34'); ctx.fillStyle='rgba(0,0,0,.25)'; for(let x=-60;x<66;x+=9) ctx.fillRect(x,-TOWER_H-100-Math.max(0,34-Math.abs(x)*.55),1.6,40); night(.36); ctx.strokeStyle='rgba(205,222,250,.4)'; ctx.lineWidth=1.8; line(0,-TOWER_H-138,72,-TOWER_H-90); }
function drawTowers(){ for(const x of LOC.towers) if(Math.abs(x-G.cam.x)<halfW()+120) sprite('tower',x,GY-10,160,392,80,360,paintTower); }
function drawTowerTops(){ for(const x of LOC.towers) if(Math.abs(x-G.cam.x)<halfW()+120) sprite('ttop',x,GY-10,160,150,80,400,paintTowerTop); }
// l'arma nelle mani del guerriero (coordinate dello scheletro)
function paintWeapon(a,s,sw){ const A=s.arms[1], h=A.h; ctx.save(); ctx.lineCap='round';
  if(a==='scudo'){ ctx.translate(h.x+3,h.y-1); blob([[-3,-20],[5,-18],[8,-6],[7,10],[1,21],[-5,10],[-6,-8]],lin(-6,0,8,0,'#27344f','#5277a8','#304a73')); ctx.strokeStyle='#cfdaea'; ctx.lineWidth=1.5; ctx.stroke(); ctx.fillStyle='#e8eef8'; crescent(1.4,-1,5); }
  if(a==='spada'){ ctx.translate(h.x,h.y); ctx.rotate(sw?1.75:.62); ctx.strokeStyle=lin(0,0,0,-34,'#eef4fc','#93a2b8'); ctx.lineWidth=2.6; line(0,-3,0,-35); ctx.strokeStyle='#d9b469'; ctx.lineWidth=2; line(-4.6,-3,4.6,-3); ctx.strokeStyle='#3a2618'; ctx.lineWidth=2.4; line(0,-2,0,4.6); }
  if(a==='arco'){ ctx.translate(h.x+2,h.y); ctx.strokeStyle='#8a5c34'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.arc(-9,0,20,-1.05,1.05); ctx.stroke(); ctx.strokeStyle='#e6e0d0'; ctx.lineWidth=.8; const e=[-9+Math.cos(1.05)*20,Math.sin(1.05)*20]; ctx.beginPath(); ctx.moveTo(e[0],-e[1]); ctx.lineTo(sw?-13:e[0],0); ctx.lineTo(e[0],e[1]); ctx.stroke(); if(sw){ ctx.strokeStyle='#d8cfb8'; ctx.lineWidth=1.2; line(-13,0,13,0); } }
  if(a==='pugnale'){ ctx.translate(h.x,h.y); ctx.rotate(1.9); fillPoly([[-1.7,-3],[0,-17],[1.7,-3]],'#dfe8f4'); ctx.strokeStyle='#d9b469'; ctx.lineWidth=1.8; line(-3.4,-3,3.4,-3); ctx.strokeStyle='#22160f'; ctx.lineWidth=2.4; line(0,-2,0,4); }
  ctx.restore(); }
const HOLD={scudo:[[.1,.3],[.75,1.0]],spada:[[-.2,.5],[.7,1.05]],arco:[[.95,.75],[1.5,.05]],pugnale:[[-.3,.6],[.55,1.2]]};
function paintMage(w,p){ const s=skel(p), at=s.at, [A0,A1]=s.arms, sk=SKIN[w.s], hair=CAP[w.c], C=[['#2a3f7a','#17234a'],['#5a3a86','#341f55'],['#2b6270','#163842'],['#7a3557','#471c33']][w.o%4]; ctx.lineCap='round';
  const arm=(A,b)=>{ limb(s.sh,A.el,2.8,3,b?C[1]:C[0]); blob([[A.el.x-3,A.el.y-2.6],[A.el.x+2.6,A.el.y-2.6],[A.h.x+2,A.h.y-2],[A.h.x-2,A.h.y+8],[A.el.x-3.6,A.el.y+7]],b?C[1]:C[0]); ctx.fillStyle=sk; ell(A.h.x+Math.sin(A.fa)*1.4,A.h.y+Math.cos(A.fa)*1.4,1.8,1.8); }; arm(A0,true);
  const f=s.legs[1].f, g=s.legs[0].f; blob([at(18,4.6),at(10,4.4),at(5,4.4),[f.x+5.5,f.y-6],[f.x+6.5,f.y+.4],[(f.x+g.x)/2,1],[g.x-7,g.y+.4],[g.x-5,g.y-10],at(5,-4.4),at(10,-4.6),at(18,-4.8)],lin(-8,0,9,0,C[1],C[0],C[0])); ctx.strokeStyle='#dfe8ff'; ctx.lineWidth=.9; line(...at(17,2.4),f.x+1,f.y-1); ctx.fillStyle='rgba(225,236,255,.85)'; for(let i=0;i<6;i++) star(lerp(-5,6,hash(i,w.c+2)),-4-hash(i,w.o+4)*20,1.1); ctx.strokeStyle='#d9e2f5'; ctx.lineWidth=1.7; line(...at(4.4,4.6),...at(4.4,-4.6)); ctx.fillStyle='#eaf2ff'; crescent(...at(4.4,2.6),2);
  const h=s.hd; limb({x:at(18,0)[0],y:at(18,0)[1]},{x:h.x-.3,y:h.y+2},1.7,1.7,sk); blob([[h.x-3,h.y-5],[h.x-7.4,h.y],[h.x-8.4,h.y+12],[h.x-5,h.y+21],[h.x-1.6,h.y+12],[h.x-.6,h.y-1]],hair); ctx.fillStyle=sk; ctx.beginPath(); ctx.moveTo(h.x-1,h.y-5.4); ctx.quadraticCurveTo(h.x+3.6,h.y-5.5,h.x+4.2,h.y-2.4); ctx.lineTo(h.x+4.4,h.y-.8); ctx.lineTo(h.x+5.6,h.y+1.1); ctx.lineTo(h.x+4.8,h.y+1.6); ctx.quadraticCurveTo(h.x+5,h.y+5.2,h.x+2.6,h.y+5.2); ctx.lineTo(h.x-2,h.y+2.4); ctx.fill(); ctx.fillStyle='#f8f6f0'; ell(h.x+3,h.y-.7,.95,.62); ctx.fillStyle='#3f6fb8'; ell(h.x+3.35,h.y-.7,.52,.56); ctx.strokeStyle='#a14a4c'; ctx.lineWidth=.7; line(h.x+3.4,h.y+2.8,h.x+4.9,h.y+2.6); ctx.fillStyle=hair; ctx.beginPath(); ctx.arc(h.x-.5,h.y-1.1,5.4,Math.PI*.74,Math.PI*1.94); ctx.quadraticCurveTo(h.x+1.6,h.y-3.4,h.x+.9,h.y-.4); ctx.lineTo(h.x-1.8,h.y+2.4); ctx.fill(); ctx.strokeStyle='#e4ecfb'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(h.x-.4,h.y-1,5.5,Math.PI*1.2,Math.PI*1.86); ctx.stroke(); ctx.fillStyle='#eaf2ff'; crescent(h.x+3.8,h.y-4.8,2,.4); arm(A1,false); }
function matePose(m,n,u,sw){ const p=clone(n>=0?runPose(n/8*TAU):UMORE[u||'']); if(m.arma&&HOLD[m.arma]&&!u){ p.A=clone(HOLD[m.arma]); if(sw&&m.arma==='spada') p.A[1]=[1.5,.1]; if(sw&&m.arma==='pugnale') p.A[1]=[1.6,.1]; } return p; }
function paintMember(m,n,u,sw){ const p=matePose(m,n,u,sw); if(isMaga(m)) paintMage(m.st,p); else { paintWarrior(m.st,p); if(m.arma) paintWeapon(m.arma,skel(p),sw); } }
function drawMember(m,x,y,f,n,sw,u=''){ ctx.fillStyle='rgba(0,0,0,.42)'; ell(x,y+3,24,5); ctx.save(); ctx.translate(x,y+1); ctx.scale(f,1); sprite(`m${m.tipo}${styleKey(m.st)}${m.arma}${n}${u}${+!!sw}`,0,0,190,170,92,152,()=>rimmed(0,0,90,150,96,14,isMaga(m)?'rgba(200,190,255,.85)':'rgba(180,215,255,.75)',clamp(DPR*SC*ZMAX,.6,2),()=>{ ctx.scale(1.72,1.72); paintMember(m,n,u,sw); })); ctx.restore(); }
function drawMates(t,tower){ const F=FIELD; if(!F.mates) return; for(const q of F.mates){ if((q.st==='torre')!==tower) continue; const m=q.m, su=m.fenrir?62:0; ctx.save(); ctx.globalAlpha=clamp(1-(q.gone||0),0,1)*(q.fade??1); if(m.fenrir) drawFenrirMate(q); else drawMember(m,q.x,q.st==='torre'?q.y-12:GY,q.f,q.go?Math.floor(((q.ph/TAU)%1)*8):-1,q.swing>0); ctx.restore(); if(tower) continue; if(q.hurt>0) glow(q.x,GY-60,60,'255,120,80',q.hurt*2.4);
    ctx.textAlign='center'; ctx.font='700 14px "Cormorant Garamond",Georgia,serif'; ctx.lineWidth=3; ctx.strokeStyle='rgba(6,8,16,.8)'; ctx.strokeText(m.nome,q.x,GY-136-su); ctx.fillStyle='#dcefff'; ctx.fillText(m.nome,q.x,GY-136-su); if(m.max){ ctx.fillStyle='rgba(6,8,14,.8)'; ctx.fillRect(q.x-26,GY-130-su,52,7); ctx.fillStyle='#6fb7e8'; ctx.fillRect(q.x-25,GY-129-su,50*m.hp/m.max,5); for(let i=0;i<ritorni(m);i++){ ctx.fillStyle='#9ff0b4'; ell(q.x-18+i*12,GY-118,2.6,2.6); } } }
  if(!tower) for(const o of F.arrows){ ctx.save(); ctx.translate(o.x,o.y); ctx.rotate(o.a||0); ctx.strokeStyle='#e9dfc6'; ctx.lineWidth=2.4; line(-20,0,8,0); fillPoly([[8,-3.4],[16,0],[8,3.4]],'#dfe8f4'); ctx.restore(); } }
// nella sala del trono: guerrieri davanti alla pedana, maghe a destra
function drawGuests(){ if(!R||!R.on) return; const wed=G.wed||[]; for(const q of wed) drawMember(q.m,q.x,GY-81,1,-1,false); const a=R.team.filter(m=>m.stato==='castello'&&!m.sposo&&!wed.some(q=>q.m===m)); a.filter(m=>!isMaga(m)).forEach((m,i)=>drawMember(m,2130-i*57,GY-3,1,-1,false)); a.filter(isMaga).forEach((m,i)=>drawMember(m,2905+(i%2)*46+(i>1?100:0),GY-3,-1,-1,false)); }

/* ---------- pannello della compagnia (al castello) ---------- */
let crewSel=null;
function openCrew(){ if(!R||!R.on||LOC!==HALL||G.mode!=='play'||mapOpen||talk) return; G.mode='crew'; keys={}; if(!R.team.some(m=>m.id===crewSel)) crewSel=R.team[0]?.id??null; renderCrew(); $('crew').classList.remove('hidden'); $('crewX').focus({preventScroll:true}); }
function closeCrew(){ if(G&&G.mode==='crew') G.mode='play'; $('crew').classList.add('hidden'); document.activeElement?.blur(); }
const statoTxt=m=>m.stato==='viceregno'?`Governa ${PLACES[m.casa].n}`:m.stato==='viaggio'?`Arriva il ${fmtDate(m.day,false)}`:m.stato==='riposo'?`Dorme fino al ${fmtDate(m.day,false)}`:m.stato==='carrozza'?(inCarrozza(m)?`Ferit${m.f?'a':'o'}, sulla carrozza`:'Sulla carrozza'):m.stato==='seguito'?'Segue Astra a cavallo':m.stato==='missione'?'In missione':isMaga(m)?'Al castello':!m.arma?'Senza arma':spent(m)?'Deve riposare':'Pronto'.replace(/o$/,m.f?'a':'o');
function renderCrew(){
  const slot=(m,t='Posto libero')=>{ const b=el('button','slot'); if(!m){ b.disabled=true; b.append(el('span','',t)); return b; } b.append(el('b','',nomeIntero(m)+(m.liv>1?` · liv. ${m.liv}`:'')),el('span','',(m.arma?REGOLE.arma[m.arma].n+' · ':'')+statoTxt(m))); b.classList.toggle('on',m.id===crewSel); b.onclick=()=>{ crewSel=m.id; renderCrew(); }; return b; };
  const G1=R.team.filter(m=>!isMaga(m)&&occupaPosto(m)), G2=R.team.filter(m=>isMaga(m)&&occupaPosto(m)), F=famiglie(); $('slotG').replaceChildren(...Array.from({length:Math.max(8,G1.length)},(_,i)=>slot(G1[i]))); $('slotM').replaceChildren(...Array.from({length:Math.max(4,G2.length)},(_,i)=>[slot(G2[i]),slot(byId(G2[i]?.fisso),G2[i]?.liv===1?'Guerriero fisso dal livello 2':'Guerriero fisso: nessuno')]).flat());
  $('slotF').replaceChildren(...F.flatMap(f=>[slot(f.a),slot(f.g)])); $('hF').textContent=F.length?`Famiglie ${F.length} di ${REGOLE.famiglie.max}`:'';
  $('hG').textContent=`Guerrieri ${G1.length} di 8`; $('hM').textContent=`Maghe ${G2.length} di 4, con i loro guerrieri fissi`; const ry=raysTonight(); $('rayTxt').textContent=`Raggi di luna per le maghe, questa notte: ${ry||'nessuno'}${ry?' da dividere':''} (${moonName()}).`;
  const m=R.team.find(m=>m.id===crewSel), d=$('crewD'); $('crewC').classList.toggle('hidden',!m); d.replaceChildren(); if(!m){ d.append(el('p','','La compagnia è vuota. Libera un villaggio: potrai reclutare uno dei guerrieri che tornano umani.')); return; }
  d.append(el('h2','',nomeIntero(m)),el('p','sub',`${isMaga(m)?'Maga':m.f?'Guerriera':'Guerriero'} ${POPOLO[m.r][m.f?1:0]} di ${m.v} · livello ${m.liv}`)); const home=m.stato==='castello';
  if(m.liv>1){ const p=el('p','segno'); p.append(el('b','',GLIFI[m.segno]+'\uFE0E '),`Nat${m.f?'a':'o'} sotto il segno: ${SEGNI[m.segno]}`); d.append(p); }
  d.append(el('p','',statoTxt(m)+'.')); const bar=(a,b,x,c)=>{ d.append(el('p','lab',`${x}: ${a} / ${b}`)); const o=el('div','bar'), i=el('i'); i.style.cssText=`left:0;width:${clamp(a/b,0,1)*100}%;background:${c}`; o.append(i); d.append(o); };
  if(isMaga(m)){ if(m.liv<2) bar(Math.floor(m.raggi),REGOLE.raggi.maga,'Raggi di luna','#b9c8f5'); d.append(el('p','',m.liv<2?'Ogni notte i raggi del castello si dividono fra le maghe presenti.':'Può partire in missione con un guerriero: scegli un luogo sulla mappa.')); pairInfo(m,d); }
  else { const box=el('div'); box.id='arms'; if(m.arma) box.append(el('p','segno',REGOLE.arma[m.arma].n)); else for(const [k,A] of Object.entries(REGOLE.arma)){ const b=el('button','',A.n); b.disabled=!home; let sure=false; b.onclick=()=>{ if(!sure){ for(const x of box.children) x.textContent=Object.values(REGOLE.arma)[[...box.children].indexOf(x)].n; sure=true; b.textContent=`Confermi ${A.n.toLowerCase()}?`; return; } equip(m,k); SPR.clear(); save(); renderCrew(); }; box.append(b); } d.append(el('h3','','Arma'),box);
    d.append(el('p','',{scudo:'Si mette davanti ad Astra e prende i morsi. A vita zero si ritira nella carrozza e deve dormire tre giorni al castello.',spada:'Prende i morsi e a ogni morso restituisce 60 danni. A vita zero si ritira nella carrozza e torna a combattere nel luogo successivo: può farlo 4 volte, poi deve dormire tre giorni.',arco:'Sale su una torre e colpisce un bersaglio con 10 danni ogni 2 secondi.',pugnale:'Uccide il primo mannaro di livello 2 che Astra vede, poi scappa. Torna a colpire nel luogo successivo.'}[m.arma]||'Scegli un\'arma. La scelta è definitiva.'));
    if(m.max) bar(m.hp,m.max,'Vita'+(m.arma==='spada'?` (ricariche ${m.ric})`:''),'#6fb7e8'); const g=goalOf(m); if(g&&m.liv<2) bar(g[0],g[1],'Livello 2, '+g[2],'#e8c97a'); const hurt=m.max&&(m.hp<m.max||m.ric<(REGOLE.arma[m.arma].ricariche||0)); if(hurt&&home){ const b=el('button','','Fai dormire tre giorni'); b.onclick=()=>{ rest(m); save(); renderCrew(); }; d.append(b); } }
  if(!isMaga(m)) pairInfo(m,d);
  if(home&&R.carri.attiva?.maga!==m.id&&!(m.sposo&&byId(m.sposo)?.stato!=='castello')){ const b=el('button','out',m.sposo?'Congeda la coppia':'Congeda'); let sure=false; if(m.fisso&&!roomFor('guerriero')){ b.disabled=true; b.textContent='Congeda: prima serve un posto per il suo guerriero'; } b.onclick=()=>{ if(!sure){ sure=true; b.textContent=m.sposo?'Confermi? La coppia non tornerà':`Confermi? ${m.nome} non tornerà`; return; } sciogliFisso(m); R.team=R.team.filter(x=>x!==m&&x.id!==m.sposo); crewSel=R.team[0]?.id??null; save(); renderCrew(); }; d.append(b); }
}
function drawCrew(){ const m=R.team.find(m=>m.id===crewSel), c=$('crewC'), w=c.clientWidth, h=c.clientHeight; if(!m||!w) return; if(c.width!==Math.round(w*DPR)||c.height!==Math.round(h*DPR)){ c.width=Math.round(w*DPR); c.height=Math.round(h*DPR); } const o=ctx, k=DPR*h/168; ctx=c.getContext('2d'); ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,c.width,c.height); ctx.setTransform(k,0,0,k,c.width/2-8*k,c.height*.93); try{ glow(0,-66,86,isMaga(m)?'170,140,255':'110,165,240',.4); ctx.fillStyle='rgba(0,0,0,.45)'; ell(0,1,28,5); rimmed(0,0,74,146,90,12,'rgba(180,215,255,.8)',k,()=>{ ctx.scale(1.95,1.95); paintMember(m,-1,'',false); }); } finally{ ctx=o; } }
// scelta di chi parte con la carrozza, nel pannello della mappa
function renderParty(){ const box=$('crewPick'), home=R.loc===HOME, max=stiva(home?R.pick:R.mount), coach=portaKg(home?R.pick:R.mount)>0; box.classList.toggle('hidden',!coach||(!home&&!aboard().length&&!kgOpere(R.mount))||(home&&!R.team.some(m=>!isMaga(m))&&!TRASPORTO.some(k=>OP().opere[k]))); if(!coach) return; if(home) limitaOpere(R.pick); const op=kgOpere(home?R.pick:R.mount), L=home?R.team.filter(ready):aboard(); for(const m of R.team) if(!ready(m)) m.prep=false; const kg=home?L.filter(m=>m.prep).reduce((s,m)=>s+kgPair(m),0):sumKg(L);
  box.replaceChildren(el('p','',home?`Chi parte con Astra? ${kg+op} / ${max+op} kg${materiale(R.pick)?`, oltre ai ${materiale(R.pick)} kg del carico`:''}`:`A bordo: ${kg+op} / ${max+op} kg`),...bottoniOpere(max-kg),...L.map(m=>{ const b=el('button','',`${m.nome}${home&&m.sposo?' e '+byId(m.sposo).nome:''} · ${m.arma?REGOLE.arma[m.arma].n:isMaga(m)?'Maga':'senza arma'}`); b.setAttribute('aria-pressed',home?m.prep:true); b.disabled=!home||!!R.trip||(!m.prep&&kg+kgPair(m)>max); b.onclick=()=>{ m.prep=!m.prep; renderPanel(); }; return b; })); if(home&&!L.length&&R.team.some(m=>!isMaga(m))) box.append(el('p','','Nessun guerriero pronto: scegli le armi dal pulsante «Compagnia».')); }
$('crewBtn').onclick=()=>{ $('crewBtn').blur(); openCrew(); }; $('crewX').onclick=closeCrew;


// Simula un anno di regno con un giocatore automatico: node tools/simula.mjs [stile] [regni] [primo seme]
// Usa le regole e i combattimenti veri del gioco. Senza stile li prova tutti. Stampa una riga JSON per regno.
import {nuovoGioco} from '../test/gioco.mjs';
// visite: luoghi al massimo per notte · cerca: secondi in più per trovare i mannari in ogni luogo · tetto: punti mannari oltre i quali non entra
// abile: quanti attacchi para o schiva · gratis: rinuncia al compenso · racconto: manda i guerrieri · squadra: recluta e manda missioni
const M={esce:true,tassa:5,gratis:true,racconto:true,abile:.5,visite:2,cerca:40,tetto:7000};
export const STILI={fermo:{...M,esce:false}, senzaRacconto:{...M,racconto:false}, normale:M, esperto:{...M,abile:.8,visite:4,cerca:20,tetto:12000}, ombra:{...M,gratis:false}, squadra:{...M,squadra:true}, tasseZero:{...M,tassa:0}};
const BOT=`
var esito={fine:null,collari:{},liberati:0,racconti:0,tappe:[]}, giornoVisto=-1, dt=1/30;
const passo=()=>{ G.dawn=0; updateReign(dt); if(R.done) return; update(dt); if(G.parts.length>40) G.parts.length=0; if(talk){ talk.n=1e4; nextBubble(); } if(choosing) decidi(); };
function decidi(){
  const box=$('choice'), T=box.firstElementChild.textContent, O=[...box.lastElementChild.children].map((b,i)=>({i,t:b.children[0].textContent,no:!!b.disabled})), va=re=>O.find(o=>re.test(o.t)&&!o.no); let o;
  if(/Quale (carro|missione)/.test(T)) o=va(/non ora/);
  else if(/ne fai/.test(T)) o=va(/collare/)||va(/Uccidi/);
  else if(/compenso|in cambio/.test(T)) o=O[S.gratis&&(G.karma<300||R.gold>=(S.squadra&&R.team.length<8?160:S.racconto?80:30))?0:1];
  else if(/reclutare/.test(T)){ const m=R.team.filter(isMaga).length, g=R.team.length-m; if(S.squadra&&R.gold>=100&&(m<4||g<4)) o=(m<=g&&m<4&&G.karma>-300&&R.saved.some(s=>s.f))?O[R.saved.slice(0,5).findIndex(s=>s.f)]:g<4?O[0]:null; if(o&&(o.i>=Math.min(5,R.saved.length)||o.i<0)) o=null; if(!o&&S.racconto){ const n=R.saved.length, L=meteRacconto(n), utile=L.length*50+Math.min(R.v[R.loc].reb,10*n); if(utile>=50) o=va(/storia/); if(o) esito.racconti++; } o=o||va(/Nessuno/); }
  else if(/vende pozioni/.test(T)) o=(R.gold>=10&&va(/Pozione/))||(R.gold>=100&&va(/Elisir/))||va(/Basta/);
  else { const m=R.team.filter(isMaga).length, g=R.team.length-m; o=(m<=g&&m<4&&va(/Maga/))||va(/ori/)||va(/Indietro/); if(/Indietro/.test(o.t)) S.squadra=false; }
  choosing(o.i);
}
function combatti(){
  const F=FIELD; keys={}; if(!F||F.meet||P.down||!F.foes.length){ if(F&&!F.meet&&!P.down&&G.vita<940&&F.cd[3]<=0) cast(3); return; }
  const L=F.foes.filter(f=>!f.rifugio||F.foes.length===1), f=L.reduce((a,b)=>Math.abs(b.x-P.x)<Math.abs(a.x-P.x)?b:a), d=f.x-P.x, ad=Math.abs(d), vicini=L.filter(q=>Math.abs(q.x-P.x)<270);
  if(ad>230) keys[d>0?'R':'L']=true; else if(ad<120&&f.l&&P.x>200&&P.x<LOC.w-200) keys[d>0?'L':'R']=true; else P.f=Math.sign(d)||1;
  for(const q of vicini) if(q.st==='wind'&&q.t<.2||q.st==='leap'&&Math.abs(q.x-P.x)<110){ if(q.visto!==q.st+Math.floor(G.t)){ q.visto=q.st+Math.floor(G.t); if(Math.random()<S.abile){ P.f=Math.sign(q.x-P.x)||1; if(P.guardCd<=0) para(); else schiva(); } } }
  for(const o of F.onde) if(Math.abs(o.x-P.x)<110&&P.ground&&Math.random()<S.abile) P.buf=.13; for(const o of F.sassi) if(!o.back&&Math.abs(o.x-P.x)<90&&!o.visto){ o.visto=1; if(Math.random()<S.abile){ P.f=Math.sign(o.x-P.x)||1; para(); } }
  if(F.carica) return; if(F.cd[3]<=0&&G.vita<930&&G.karma>=REGOLE.curaMin) cast(3); if(F.cd[0]<=0) cast(0);
  if(inLuce()&&F.cd[1]<=0){ const Q=daPurificare(2); if(Q.length>3&&G.vita-prezzoLuce(Q)>600){ premi(1); return; } }
  if(F.cd[1]<=0&&(vicini.length>1||vicini.some(q=>q.l))) (inOmbra()?premi:cast)(1); else if(F.cd[2]<=0&&vicini.some(q=>q.l&&Math.sign(q.x-P.x)===P.f)) (inOmbra()?premi:cast)(2);
}
const oreCura=()=>G.vita>=900||G.karma<REGOLE.curaMin?0:(900-G.vita)/70*6/60;
const tetto=()=>S.tetto*Math.min(1,G.vita/900); let visite=0, notte=-1;
// ritirata: con poca vita e senza pozioni torna alla cavalcatura e scappa nel luogo più tranquillo
function scappa(){ const F=FIELD; if(!F||F.meet||P.down||talk||choosing||scene||G.vita>300||R.poz[0]+R.poz[1]>0||!F.foes.length) return false; keys={}; if(nearMount()){ let b=null; for(const p of PLACES) if(!p.castle&&p.i!==R.loc&&R.h+dKm(PLACES[R.loc],p)/5<REGOLE.alba-.2&&(b===null||R.inf[p.i]+dKm(PLACES[R.loc],p)*150<R.inf[b]+dKm(PLACES[R.loc],PLACES[b])*150)) b=p.i; if(b!==null){ esito.fughe=(esito.fughe||0)+1; viaggia(b); return true; } } else { keys[F.mx>P.x?'R':'L']=true; if(P.dashCd<=0&&Math.random()<S.abile) schiva(); if(F.cd[3]<=0&&G.karma>=REGOLE.curaMin) cast(3); if(F.cd[1]<=0) cast(1); passo(); return true; } return false; }
function meta(){ // dove andare: collari, villaggi quasi in mano ai mannari o ai ribelli, vicini
  if(notte!==R.day){ notte=R.day; visite=0; } if(visite>=S.visite) return null;
  let b=null,m=-1e9; const bisogno=R.poz[0]<2&&R.gold>=20; for(const p of PLACES){ if(p.castle||p.i===R.loc) continue; const inf=R.inf[p.i], km=dKm(PLACES[R.loc],p), v=REGOLE.cavalcature[R.loc===HOME?R.pick:R.mount]?.v||5; if(R.h+km/v>REGOLE.alba-2||inf>tetto()||inf<600) continue;
    let s; if(p.forest){ if(!bisogno) continue; s=2500-inf*.4-km*170; } else s=Math.min(inf,11000)*.45+R.v[p.i].reb*45-km*170+(capoQui(p,inf)&&!R.collari[p.r]?5000:0)-(inLuna(p.i)?4000:0); if(s>m){ m=s; b=p.i; } } return b; }
function viaggia(i){ sel=i; const g=R.gold; R.pick=R.gold>=60?'guerra':'cavallo'; depart(); if(!R.trip) return false; while(R.trip&&!R.done) passo(); visite++; if(!R.done&&FIELD&&FIELD.foes.length) R.h=Math.min(REGOLE.alba-.1,R.h+S.cerca/60); return true; }
function missioni(){ if(!S.squadra) return; for(let k=0;k<4;k++){ const a=freeMages()[0], g=a&&freeWar(a)[0]; if(!g||R.gold<15) return; const L=VILLAGES.filter(v=>R.inf[v.i]>5000&&!R.mis.some(q=>q.to===v.i)&&R.h+dKm(CASTLE,v)/3<REGOLE.alba).sort((x,y)=>R.inf[y.i]*.01+R.v[y.i].reb-R.inf[x.i]*.01-R.v[x.i].reb); if(!L.length) return; misA=a.id; misG=g.id; sel=L[0].i; sendPair('curaGratis'); } }
const tappa=()=>{ if(R.day===giornoVisto) return; giornoVisto=R.day; for(const r in R.collari) esito.collari[r]=esito.collari[r]||R.day+1; if([7,14,30,60,90,120,180,240,300,364].includes(R.day)) esito.tappe.push({g:R.day,reb:avgReb(),persi:villaggiPersi(),inf:Math.round(R.inf.reduce((a,p)=>a+p,0)/34),oro:R.gold,karma:G.karma}); };
function gioca(){
  R.v.forEach(v=>v.tax=S.tassa); passo();
  for(let giri=0;giri<20000;giri++){
    tappa(); if(R.done) break; if(castelloPerso()){ esito.fine='rivolta'; break; }
    if(G.mode==='end'&&R.finale){ esito.finale=esito.finale||R.day+1; $('fCont').onclick(); continue; }
    if(scene||talk||choosing||G.fata){ passo(); continue; }
    if(R.loc===HOME){ for(let k=0;k<4;k++) passo(); if(scene||R.done||G.mode==='end') continue; missioni(); const m=S.esce?meta():null; if(m===null||!viaggia(m)) newNight(); continue; }
    if(FIELD&&(FIELD.foes.length||FIELD.after>0||FIELD.meet||P.down)){ const g0=R.day, n0=FIELD.foes.length; let k=0; while(!R.done&&R.day===g0&&FIELD&&(FIELD.foes.length||FIELD.after>0||FIELD.meet||P.down||scene)&&k++<40000){ if(scappa()) continue; combatti(); passo(); } if(FIELD&&!FIELD.foes.length&&n0) esito.liberati++; continue; }
    if(oreCura()>0&&R.h<REGOLE.alba-.5){ const g0=R.day; let k=0; while(G.vita<900&&R.day===g0&&!R.done&&k++<9000){ combatti(); passo(); } continue; }
    const casa=S.squadra||!collariMancanti().length&&!R.finale; if(casa){ const h=dKm(PLACES[R.loc],CASTLE)/(REGOLE.cavalcature[R.mount]?.v||5); const m=R.h<26?meta():null; if(m!==null&&R.h+dKm(PLACES[R.loc],PLACES[m])/5+2+dKm(PLACES[m],CASTLE)/5<30&&viaggia(m)) continue; if(R.h+h<30){ viaggia(HOME); if(!R.finale&&!collariMancanti().length) continue; const g0=R.day; if(!R.done&&!castelloPerso()&&R.h>23){ newNight(); } continue; } newNight(); continue; }
    const m=meta(); if(m===null||!viaggia(m)) newNight();
  }
  if(!esito.fine) esito.fine=G.vita<=0?'morte':R.day>=366?'anno':G.presa||castelloPerso()?'rivolta':R.done?'altro':'bloccato';
  esito.giorno=R.day+1; esito.karma=G.karma; esito.oro=R.gold; esito.reb=avgReb(); esito.nCollari=Object.keys(R.collari).length; esito.squadra=R.team.length; esito.maghe2=R.team.filter(m=>isMaga(m)&&m.liv>1).length; return JSON.stringify(esito);
}`;
export function simula(stile,seme,regole=''){
  const g=nuovoGioco(); g(`{ let a=${seme}*7919+1; Math.random=()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }`);
  g(`var S=${JSON.stringify(STILI[stile])}; ${regole}; newReign(); beginReign();`); g(BOT); return {stile,seme,...JSON.parse(g('gioca()'))};
}
if(process.argv[1]?.endsWith('simula.mjs')){ const [,,stile,n=5,da=1,regole='']=process.argv; for(const s of stile&&stile!=='tutti'?[stile]:Object.keys(STILI)) for(let i=0;i<+n;i++) console.log(JSON.stringify(simula(s,+da+i,regole))); }

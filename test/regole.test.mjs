// node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {nuovoGioco} from './gioco.mjs';
const ok=assert.equal;

test('13 villaggi al 100% non fanno cadere il castello, 14 sì',()=>{
  const g=nuovoGioco(); g('R.v.forEach((v,i)=>v.reb=i<13?100:20); passi(3)'); ok(g('!!G.presa'),false);
  g('R.v[13].reb=100; passi(40)'); ok(g('G.mode'),'end'); ok(g('R.done'),true); assert.match(g("$('yTxt').textContent"),/14 villaggi in rivolta hanno invaso il castello/); ok(g('loadSave()'),null);
});
test('lontana dal castello Astra viene presa solo al ritorno',()=>{
  const g=nuovoGioco(); g('inCampo(0,0); R.v.forEach((v,i)=>v.reb=i<14?100:20); passi(4)'); ok(g('!!G.presa'),false); ok(g('R.done'),false);
  g('sel=HOME; mapOpen=true; depart(); mapOpen=false; passi(45)'); ok(g('R.loc===HOME'),true); ok(g('R.done'),true);
});
test('chi carica un regno già perduto non sfugge all\'invasione',()=>{
  const g=nuovoGioco(); g('R.v.forEach(v=>v.reb=100); save(); beginReign(loadSave()); passi(40)'); ok(g('R.done'),true);
});
test('il giorno 366 è game over',()=>{
  const g=nuovoGioco(); g('R.day=364; R.v.forEach(v=>v.reb=0); newNight()'); ok(g('R.done'),false); g('newNight()'); ok(g('R.done'),true); assert.match(g("$('yTxt').textContent"),/13 marzo 1352/);
});
test('i punti mannari di un luogo non cambiano, con e senza capobranco',()=>{
  const g=nuovoGioco(); for(const p of [0,10,990,2990,3000,7770,20000]) for(let i=0;i<20;i++) ok(g(`R.capi={}; inCampo(${i},${p}); leftPoints()`),p);
});
const capo="FIELD.foes.find(f=>f.tipo==='capo')", scontro=`R.day=Math.max(R.day,6); inCampo(0,5000); FIELD.beasts=[]; var c=${capo}; c.awake=true; c.x=P.x+300;`;
const scegli=n=>`FIELD.foes=[c]; c.meta=true; hit(c,1e5); for(let i=0;i<400&&!choosing;i++){ update(1/60); if(talk) nextBubble(); } choosing(${n}); update(1/60);`;
test('capobranco: vita tripla e morso per 1,5; senza collare normali',()=>{
  const g=nuovoGioco(); for(let i=0;i<30;i++){ g(scontro); const v=g('c.max'); ok(v>=1500&&v<=3000&&v%3===0,true); } ok(g('morsoDi(c).join()'),'90,270');
  for(let i=0;i<30;i++){ g(`R.collari={N:1}; ${scontro}`); const v=g('c.max'); ok(v>=500&&v<=1000,true); } ok(g('morsoDi(c).join()'),'60,180');
});
test('a metà vita si nasconde, è intoccabile e torna quando resta l\'ultimo',()=>{
  const g=nuovoGioco(); g(`${scontro} for(const f of FIELD.foes) if(f!==c) f.x=f.home=LOC.w-100; G.vita=1e6; hit(c,c.max*.9)`); ok(g('c.st'),'ritirata'); ok(g('c.hp>c.max/4'),true);
  g('var h=c.hp; hit(c,500); for(let i=0;i<300;i++) update(1/60)'); ok(g('c.st'),'nascosto'); ok(g('c.hp===h&&c.hide'),true);
  g('FIELD.foes=[c]; update(1/60)'); ok(g('c.hide'),false); ok(g('Math.abs(c.x-P.x)<500'),true); g('hit(c,10)'); ok(g('c.hp===h-10'),true);
});
test('se è già solo a metà vita non si nasconde',()=>{ const g=nuovoGioco(); g(`${scontro} FIELD.foes=[c]; hit(c,Math.ceil(c.max*.6))`); ok(g('!!c.rifugio'),false); });
test('ucciderlo: niente capobranco e mannari dimezzati, solo nella sua regione, fino a dopo la luna piena',()=>{
  const g=nuovoGioco(); g(scontro+scegli(0)); ok(g('leftCount()'),0); ok(g('R.due'),5000); ok(g('G.karma'),0);
  g('inCampo(1,9000)'); ok(g(`!!${capo}`),false); ok(g('FIELD.foes.filter(f=>f.l===2).every(f=>f.max<=500&&morsoDi(f).join()==="30,90")'),true); g('inCampo(9,9000)'); ok(g(`!!${capo}&&FIELD.foes[0].str===1`),true);
  g('R.day=30; inCampo(1,9000)'); ok(g(`!!${capo}`),false); g('R.day=31; inCampo(1,9000)'); ok(g(`!!${capo}&&${capo}.str===1.5&&FIELD.foes[0].str===1`),true);
});
test('il collare: karma +1000 una volta sola, poi torna dopo una luna',()=>{
  const g=nuovoGioco(); g(scontro+scegli(1)); ok(g('G.karma'),1000); g('R.day=33; inCampo(0,5000)'); ok(g(`!!${capo}`),false); g('R.day=34; '+scontro); ok(g('opzioniCapo(c).map(o=>!!o.no).join()'),'false,true,false');
  g(scegli(1)); ok(g('G.karma'),1000); ok(g('!!choosing'),true);
});
test('lo spirito: con la prossima maga il villaggio entra nel regno della Luna',()=>{
  const g=nuovoGioco(); g('R.v[0].reb=60; '+scontro+scegli(2)); ok(g('G.karma'),-2500); ok(g('inAttesa()'),0); ok(g('inLuna(0)'),false);
  g('var d0=R.day; inCampo(1,5000)'); ok(g(`!!${capo}`),false); g('R.day=dopoLunaPiena(d0)-1; inCampo(1,5000)'); ok(g(`!!${capo}`),false); g('R.day++; inCampo(1,5000)'); ok(g(`!!${capo}&&${capo}.str===1.5&&FIELD.foes[0].str===1`),true); g('R.day=d0');
  g(`FIELD.foes=[]; FIELD.party=[]; R.gold=100; R.team=Array.from({length:4},(_,i)=>({id:i,nome:'x'+i,tipo:'maga',stato:'castello',liv:1,raggi:0})); var w=[nameWarrior(newWarrior('woman'))]; runScene(recruit(w)); for(const n of [0,2]){ for(let i=0;i<9&&!choosing;i++) stepScene(1); choosing(n); stepScene(1); }`);
  ok(g('inLuna(0)'),true); ok(g('R.team.length'),4); ok(g('R.v[0].reb'),0); ok(g('G.karma'),-3000); ok(g('R.gold'),0);
  g("R.day=19; R.h=20; R.v[0].tax=20; R.inf[0]=50000; addReb(0,50); fearNight(); collect()"); ok(g('dateOf(19).getUTCDate()'),1); ok(g('R.gold'),25); ok(g('R.v[0].reb'),0); ok(g('G.karma'),-3000);
  g('R.loc=HOME; onThrone(); save(); beginReign(loadSave())'); ok(g('inLuna(0)'),true); assert.match(g('capoDi(0)'),/Viceregina/);
  g(`R.due=null; inCampo(0,300); FIELD.foes=[]; R.saved=[]; R.due=300; runScene(meeting()); for(let i=0;i<2000&&!choosing;i++){ update(1/60); if(i%40===0) render(i/60); if(talk) nextBubble(); }`); ok(g('!!choosing&&FIELD.party.length===2'),true);
});
test('la schivata evita il morso',()=>{
  const g=nuovoGioco(); g("inCampo(0,3000); var f=nemico('',P.x+60); schiva(); bite([50,50],f)"); ok(g('G.vita'),1000); g('P.dash=0; f.bt=0; bite([50,50],f)'); ok(g('G.vita'),950);
});
test('la parata funziona solo di fronte e stordisce',()=>{
  const g=nuovoGioco(); g("inCampo(0,3000); P.f=1; var f=nemico('',P.x+60); para(); bite([50,50],f)"); ok(g('G.vita'),1000); ok(g('f.st'),'stun'); ok(g('f.hp'),840);
  g("P.inv=0; P.guardCd=0; f=nemico('',P.x-60); para(); bite([50,50],f)"); ok(g('G.vita'),950);
});
test('il lanciatore tira sassi e la parata li rimanda indietro',()=>{
  const g=nuovoGioco(); g("inCampo(0,3000); FIELD.beasts=[]; P.x=1500; P.f=1; var f=nemico('lanciatore',1900); f.cd=0; for(let i=0;i<60&&!FIELD.sassi.length;i++) update(1/60)"); ok(g('FIELD.sassi.length'),1);
  g('for(let i=0;i<150&&FIELD.sassi.length;i++){ P.guard=.2; P.f=1; update(1/60); }'); ok(g('G.vita'),1000); ok(g('f.hp'),760);
});
test('l\'onda del capobranco non si para, ma si salta',()=>{
  const g=nuovoGioco(); g("inCampo(0,3000); FIELD.foes=[]; FIELD.done=true; P.f=1; var onda=()=>FIELD.onde.push({k:'onda',x:P.x+20,dir:-1,t:0}); onda(); P.y=GY-120; updateTiri(1/60)"); ok(g('G.vita'),1000);
  g('FIELD.onde=[]; P.y=GY; P.guard=1; onda(); updateTiri(1/60)'); ok(g('G.vita<1000'),true);
});
test('l\'ombra passa alle spalle di Astra',()=>{
  const g=nuovoGioco(); g("inCampo(0,3000); FIELD.beasts=[]; P.x=1500; var f=nemico('ombra',1800); f.cd=0; for(let i=0;i<120&&f.st!=='wind';i++) update(1/60)"); ok(g('f.st'),'wind'); ok(g('f.x<P.x'),true);
});
test('nessun mannaro resta sospeso a mezz\'aria e nulla diventa NaN',()=>{
  const g=nuovoGioco(); for(const i of [0,5,14,30]) ok(g(`G.vita=1e6; R.due=null; runScene(null); inCampo(${i},9000); G.vita=1e6; for(let k=0;k<2400;k++){ P.x=clamp(P.x+3,0,LOC.w-900); if(k%50===0) para(); if(k%70===0) schiva(); if(k%30===0) cast(0); if(k%310===0) cast(1); update(1/60); if(k%60===0) render(k/60); } FIELD.foes.every(f=>Number.isFinite(f.x+f.y+f.hp)&&f.y<=GY&&f.y>GY-400)`),true);
});
test('ogni brano ha battute intere e note valide',()=>{
  const g=nuovoGioco(); for(const id of g('Object.keys(BRANI).join()').split(',')){
    for(const p of ['A','B']) for(const v of ['mel','contro']){ const s=g(`BRANI.${id}.${v}?BRANI.${id}.${v}.${p}:''`); if(!s) continue; const n=s.split(' ').reduce((a,k)=>a+ +(k.split(':')[1]||1),0); ok(n,g(`BRANI.${id}.batt`)*8,`${id}.${v}.${p}: ${n} ottavi`); }
    ok(g(`Musica.componi('${id}').E.every(e=>Number.isFinite(e.t+e.d+e.f+e.g))`),true,id); }
  for(const r of ['N','NE','E','S','SO','O','castello','bosco']) ok(g(`!!BRANI['${r}']`),true);
});
test('al colpo mortale Astra beve da sola, prima la pozione e poi l\'elisir, anche con karma sotto −1000',()=>{
  const g=nuovoGioco(); g("inCampo(0,3000); G.karma=-3000; R.poz=[1,1]; var f=nemico('',P.x+60), colpo=d=>{ P.inv=0; f.bt=0; bite([d,d],f); }; colpo(999)"); ok(g('G.vita+"|"+R.poz'),'1|1,1');
  g('colpo(50)'); ok(g('G.vita+"|"+R.poz'),'1000|0,1'); ok(g('P.inv>1'),true); ok(g('loadSave().poz.join()'),'0,1');
  g('colpo(1000)'); ok(g('G.vita+"|"+R.poz'),'2500|0,0'); ok(g('!!P.down'),false); g('colpo(2500)'); ok(g('G.vita'),0); ok(g('P.down'),true); ok(g('G.karma'),-3000);
});
test('si portano al massimo 3 pozioni e 1 elisir',()=>{
  const g=nuovoGioco(); g("inCampo(28,0); R.gold=500; R.poz=[0,0]; runScene(shop(SIGNORE[0])); for(const n of [0,0,0,0,0,1,1]){ for(let i=0;i<5&&!choosing;i++) stepScene(1); choosing(n); stepScene(1); }");
  ok(g('R.poz.join()'),'3,1'); ok(g('R.gold'),420);
});
const liberati=(n,altro='')=>`runScene(null); inCampo(0,0); FIELD.foes=[]; FIELD.party=[]; R.saved=[]; for(let i=0;i<${n};i++) R.saved.push(nameWarrior(newWarrior('man'))); R.v.forEach(v=>v.reb=10); R.v[0].reb=20; R.gold=60; ${altro} runScene(recruit(R.saved.slice(0,5),R.saved.length)); for(let i=0;i<9&&!choosing;i++) stepScene(1);`;
test('il racconto: 50 ori, −10% qui per guerriero, −50% ai villaggi più ribelli, karma fermo',()=>{
  const g=nuovoGioco(); g(liberati(3,'R.v[0].reb=45; R.v[5].reb=100; R.v[6].reb=71; R.v[7].reb=90; R.v[8].reb=80; R.v[9].reb=70;')+' choosing(3); stepScene(1)');
  ok(g('R.gold'),10); ok(g('G.karma'),0); ok(g('R.v[0].reb'),15); ok(g('[5,6,7,8,9].map(i=>R.v[i].reb).join()'),'50,71,40,30,70'); ok(g('R.team.length'),0); ok(g('loadSave().v[5].reb'),50);
});
test('il racconto manda tutti i liberati, anche oltre i cinque che si presentano, e non fa mai salire i ribelli',()=>{
  const g=nuovoGioco(); g(liberati(7,'R.v[0].reb=90; for(let i=5;i<13;i++) R.v[i].reb=100;')+' var prima=R.v.map(v=>v.reb); choosing(5); stepScene(1)'); ok(g('R.v[0].reb'),20); ok(g('R.v.filter(v=>v.reb===50).length'),7); ok(g('R.v.filter(v=>v.reb===100).length'),1); ok(g('R.v.every((v,i)=>v.reb<=prima[i])'),true);
});
test('il racconto vale anche solo per il villaggio liberato, ma non senza ori o senza ribelli da calmare',()=>{
  const g=nuovoGioco(); g(liberati(2)+' choosing(2); stepScene(1)'); ok(g('R.v[0].reb'),0); ok(g('R.gold'),10);
  for(const altro of ['R.v[5].reb=100; R.gold=49;','R.v[0].reb=0; R.v[5].reb=70;']){ g(liberati(2,altro)); const prima=g('R.gold+"|"+R.v.map(v=>v.reb)'); g('choosing(2); stepScene(1)'); ok(g('!!choosing'),true); ok(g('R.gold+"|"+R.v.map(v=>v.reb)'),prima); }
});
test('i capibranco compaiono solo dal settimo giorno',()=>{
  const g=nuovoGioco(); g('R.day=5; inCampo(0,9000)'); ok(g(`!!${capo}`),false); assert.match(g('testoBranco(PLACES[0])'),/si mostrerà dal 19 marzo/); g('R.day=6; inCampo(0,9000)'); ok(g(`!!${capo}`),true);
});
test('dal settimo giorno una fata ricorda i collari, ogni sette giorni, finché mancano',()=>{
  const g=nuovoGioco(); g('G.dawn=0; R.day=5; passi(2)'); ok(g('R.ricordo'),undefined); g('R.day=6; updateReign(1/60); update(1/60)'); ok(g('!!G.fata'),true); g('passi(20)'); ok(g('R.ricordo'),6); ok(g('!!G.fata'),false); ok(g('G.karma'),0); ok(g('loadSave().ricordo'),6);
  g('R.day=12; updateReign(1/60); update(1/60)'); ok(g('!!G.fata'),false); g('R.finale=true; R.collari={N:1,NE:1,E:1,S:1,SO:1,O:1}; R.appesi={...R.collari}; R.day=13; updateReign(1/60); update(1/60)'); ok(g('!!G.fata'),false);
});
const tieni=(i,s)=>`FIELD.cd=[0,0,0,0]; premi(${i}); for(let k=0;k<${Math.round(s*60)};k++) updateMagie(1/60); lascia(${i});`;
const campo='inCampo(0,0); FIELD.beasts=[]; P.x=1500; P.f=1; G.vita=1000;';
test('sfera oscura: due bersagli al 60%, solo sotto −1000',()=>{
  const g=nuovoGioco(); g(campo+"var a=nemico('',1700), b=nemico('',1800); FIELD.foes=[a,b]; G.karma=-1000; cast(0)"); ok(g('FIELD.orbs.length'),1);
  g("FIELD.orbs=[]; FIELD.cd=[0,0,0,0]; G.karma=-1001; cast(0)"); ok(g('FIELD.orbs.length'),2); ok(g('new Set(FIELD.orbs.map(o=>o.g)).size'),2);
  g('for(const f of FIELD.foes) f.st="stun",f.t=9; for(let i=0;i<60;i++) updateField(1/60)'); ok(g('[a,b].every(f=>900-f.hp>=18&&900-f.hp<=30)'),true);
});
test('raggio oscuro: un secondo di carica per il triplo dei danni; con la luce ×1,25 senza carica',()=>{
  const g=nuovoGioco(), danno=(k,s)=>g(campo+`mouse.seen=false; G.karma=${k}; var f=nemico('',1700); ${tieni(2,s)} 900-f.hp`);
  ok(danno(0,0),100); ok(danno(-1500,.5),100); ok(danno(-1500,1.1),300); ok(danno(1000,0),100); ok(danno(1001,0),125);
});
test('cerchio oscuro: segue Astra per 30 secondi e ogni uccisione costa 1 karma',()=>{
  const g=nuovoGioco(); g(campo+`G.karma=-1500; var f=nemico('',1600); ${tieni(1,.5)}`); ok(g('!!FIELD.oscuro'),false); g('FIELD.foes=[f=nemico("",1600)]; '+tieni(1,1.1)); ok(g('!!FIELD.oscuro'),true);
  g('var lontano=nemico("",2600); FIELD.foes=[f,lontano]; for(let k=0;k<120;k++) updateMagie(1/60)'); ok(g('f.hp<900'),true); ok(g('lontano.hp'),900); g('f.hp=1; for(let k=0;k<61;k++) updateMagie(1/60)'); ok(g('FIELD.foes.length'),1); ok(g('G.karma'),-1501);
  g('for(let k=0;k<26*60;k++) updateMagie(1/60)'); ok(g('!!FIELD.oscuro'),true); g('for(let k=0;k<120;k++) updateMagie(1/60)'); ok(g('!!FIELD.oscuro'),false); g('freeFoe(lontano)'); ok(g('G.karma'),-1501);
});
const branco="nemico('',1600); var mk=(l,x)=>({...FIELD.foes[0],l,x,hp:50}); FIELD.foes=[mk(0,1700),mk(0,1300),mk(0,2900),mk(1,1800),mk(1,2800),mk(2,2000)];";
test('cerchio di luce: 2 secondi per i cuccioli, 5 anche per il livello 1, pagando in vita',()=>{
  const g=nuovoGioco(); g(campo+branco+'G.karma=1001; '+tieni(1,2.1)); ok(g('G.vita'),970); ok(g('FIELD.foes.map(f=>f.l).join()'),'1,1,2');
  g(campo+branco+tieni(1,5.1)); ok(g('G.vita'),870); ok(g('FIELD.foes.map(f=>f.l).join()'),'2'); ok(g("FIELD.beasts.filter(b=>b.k==='wolf').every(b=>b.calm)"),true);
  g(campo+branco+'G.vita=95; '+tieni(1,5.1)); ok(g('G.vita'),15); ok(g('FIELD.foes.map(f=>f.l).join()'),'1,2');
  g(campo+branco+'G.karma=1000; premi(1)'); ok(g('!!FIELD.carica'),false); ok(g('FIELD.foes.some(f=>!f.l)'),true); ok(g('G.vita'),1000);
});
test('aura oscura: sotto −2000 chi morde riceve il 25% del danno',()=>{
  const g=nuovoGioco(); g(campo+"G.karma=-2000; var f=nemico('',1560); P.inv=0; bite([100,100],f)"); ok(g('f.hp'),900); g('G.karma=-2001; P.inv=0; f.bt=0; bite([100,100],f)'); ok(g('f.hp'),875); ok(g('G.vita'),800);
});
test('aura chiara: la fata viene al castello solo sopra 2000 e senza acquisti costa 500 karma',()=>{
  const g=nuovoGioco(), attendi='for(let i=0;i<900&&!choosing;i++){ update(1/60); if(talk) nextBubble(); }', fine='for(let i=0;i<900&&G.fata;i++){ update(1/60); if(talk) nextBubble(); }';
  g('R.gold=100; G.karma=2000; chiamaFata()'); ok(g('!!G.fata'),false); g(`G.karma=2600; chiamaFata(); ${attendi} choosing(2); ${fine}`); ok(g('G.karma'),2100); ok(g('!!G.fata'),false);
  g(`chiamaFata(); ${attendi} choosing(0); update(1/60); ${attendi} choosing(2); ${fine}`); ok(g('G.karma'),2100); ok(g('R.gold'),90); ok(g('R.poz[0]'),1);
  g('R.gold=0; chiamaFata()'); ok(g('!!G.fata'),false);
});
test('ogni suono chiamato nel gioco esiste e ha valori validi',()=>{
  const g=nuovoGioco(), nomi=new Set(); for(const f of readdirSync(new URL('../js/',import.meta.url))) for(const [,a] of readFileSync(new URL('../js/'+f,import.meta.url),'utf8').matchAll(/suon[oa]\(([^;]*?)\)/g)) for(const [,n] of a.matchAll(/(?<!===)'(\w+)'/g)) if(n!=='nome') nomi.add(n);
  ok(nomi.size>35,true); for(const n of nomi) ok(g(`!!SUONI['${n}']`),true,n); ok(g("Object.values(SUONI).flat().every(s=>s.slice(1).every(n=>Number.isFinite(n)&&n>=0)&&s[1]>0&&s[2]>0&&s[3]>0)"),true);
});
test('con tutti e sei i collari arriva il finale, una volta sola, e il regno può continuare',()=>{
  const g=nuovoGioco(), sei='R.collari={N:1,NE:1,E:1,S:1,SO:1,O:1};'; g('R.day=50; R.ricordo=50; R.collari={N:1,NE:1,E:1,S:1,SO:1}; passi(2)'); ok(g('!!R.finale'),false); ok(g('G.mode'),'play');
  g(sei+'inCampo(0,0); passi(3)'); ok(g('!!R.finale'),false); g('FIELD=null; R.loc=HOME; onThrone(); passi(30)'); ok(g('R.finale'),true); ok(g('G.mode'),'end'); ok(g('R.done'),false); ok(g('loadSave().finale'),true);
  g("$('fCont').onclick(); R.v.forEach(v=>v.reb=0); passi(10)"); ok(g('G.mode'),'play'); ok(g('G.fata'),false); g('beginReign(loadSave()); passi(10)'); ok(g('G.mode'),'play');
  g('R.day=365; R.h=20; newNight()'); ok(g('R.done'),true); assert.match(g("$('yTxt').textContent"),/sei collari/);
});
test('crescita dei mannari tra 80 e 750 a notte, e paura al 5% oltre 10.000 punti',()=>{
  const g=nuovoGioco(); ok(g('Array.from({length:3000},growth).every(n=>n>=80&&n<=750&&n%10===0)'),true);
  g('R.inf.fill(0); R.inf[0]=10000; R.inf[1]=10010; R.v[0].reb=R.v[1].reb=20; fearNight()'); ok(g('R.v[0].reb+"|"+R.v[1].reb'),'20|25'); ok(readFileSync(new URL('../index.html',import.meta.url),'utf8').includes(`aumentano del ${g('REGOLE.paura.ribelli')}% al giorno`),true);
});
const finoADomani='for(let i=0;i<1500&&R.day===d0;i++){ updateReign(1/60); update(1/60); if(talk){ talk.n=1e4; nextBubble(); } }';
test('all\'alba la battaglia si sospende e alle 18 tornano gli stessi mannari, a vita piena, più i nuovi punti',()=>{
  const g=nuovoGioco(); g("R.day=10; R.gold=50; inCampo(0,6000); FIELD.beasts=[]; G.vita=1e6; var pg=FIELD.foes.filter(f=>f.tipo!=='capo')[0]; freeFoe(pg); FIELD.foes.forEach(f=>{ if(f.l) f.hp=1; }); R.saved=[nameWarrior(newWarrior('man'))]; var chi=f=>[f.l,f.tipo,f.max,f.seed].join(), prima=FIELD.foes.map(chi), resto=leftPoints(), d0=R.day, oro=R.gold; R.h=29.999; updateReign(1); update(1/60)");
  ok(g('!!FIELD.tregua'),true); ok(g('R.day===d0'),true); g(finoADomani); ok(g('R.day===d0+1&&R.h<18.1&&R.loc===0'),true); ok(g('prima.every(k=>FIELD.foes.some(f=>chi(f)===k))'),true); ok(g('FIELD.foes.every(f=>f.hp===f.max)'),true);
  const nuovi=g('leftPoints()-resto'); ok(nuovi>=80&&nuovi<=750,true); ok(g('FIELD.start'),6000+nuovi); ok(g('R.saved.length'),1); ok(g('oro-R.gold'),1);
  g('save(); var k1=FIELD.foes.map(chi).sort().join(";"), s1=FIELD.start; beginReign(loadSave())'); ok(g('FIELD.foes.map(chi).sort().join(";")===k1&&FIELD.start===s1&&R.saved.length===1'),true);
  g("for(const f of FIELD.foes.slice()) freeFoe(f,'uccidi')"); ok(g('R.due===s1'),true);
});
test('chi lascia il villaggio non riprende la vecchia battaglia, e un villaggio già libero non si sospende',()=>{
  const g=nuovoGioco(); g('inCampo(0,3000); sel=1; R.h=19; depart(); while(R.trip) updateReign(1/30)'); ok(g('R.loc'),1); ok(g('FIELD.start===leftPoints()'),true);
  g('inCampo(0,0); var d0=R.day; R.h=29.999; updateReign(1)'); ok(g('R.day===d0+1'),true);
});
test('da un bosco, se è troppo tardi per ogni villaggio, si va sempre a dormire nel più vicino',()=>{
  const g=nuovoGioco(); for(let b=28;b<34;b++){ g(`R.due=null; inCampo(${b},3000); R.gold=20; R.h=20`); ok(g('rifugio()'),-1); g('R.h=29.8; var v=rifugio(), d0=R.day'); ok(g('v>=0&&v<28'),true); ok(g('tripInfo(v).no'),''); ok(g('!!tripInfo((v+9)%28).no'),true);
    g('sleep(); for(let i=0;i<600&&R.trip;i++) updateReign(1/30)'); ok(g('R.loc===v&&R.day===d0+1&&R.h===18&&!R.trip'),true); }
});
test('il guerriero con la spada, senza più vita, si ritira nella carrozza e combatte di nuovo solo in un altro luogo',()=>{
  for(const arma of ['spada']){
    const g=nuovoGioco(); g(`R.day=3; R.gold=50; R.team=[{id:1,nome:'Ivar',tipo:'guerriero',stato:'carrozza',liv:1,miss:{scudo:0,spada:0,arco:0},uccisi:0,raggi:0,segno:0}]; var m=R.team[0]; equip(m,'${arma}'); var arrivo=i=>{ R.loc=i; R.mount='carrozza'; R.inf[i]=3000; enterPlace(); return FIELD.mates.length; }; arrivo(0)`); ok(g('m.ric'),4);
    g("var q=FIELD.mates[0]; takeBite(q,5000,{x:0})"); ok(g('m.hp+"|"+m.ric+"|"+q.st'),'0|4|fugge'); g('G.vita=1e6; for(let i=0;i<300;i++) update(1/60)'); ok(g('m.hp+"|"+blocker()'),'0|null');
    g('newNight()'); ok(g('R.loc+"|"+FIELD.mates.length+"|"+m.hp'),'0|0|0'); g('save(); beginReign(loadSave()); m=R.team[0]'); ok(g('FIELD.mates.length'),0);
    for(let k=3;k>=0;k--){ ok(g(`arrivo(${4-k})`),1); ok(g('m.hp===m.max&&m.ric'),k); g('takeBite(FIELD.mates[0],5000,{x:0})'); }
    ok(g('arrivo(6)'),0); g('teamHome()'); ok(g('m.stato'),'riposo'); g('R.day+=3; teamNight()'); ok(g('m.stato+"|"+(m.hp===m.max)+"|"+m.ric'),'castello|true|4');
  }
});
test('la spada restituisce 60 danni a ogni morso',()=>{
  const g=nuovoGioco(); g("R.team=[{id:1,nome:'Ivar',tipo:'guerriero',stato:'carrozza',liv:1,miss:{scudo:0,spada:0,arco:0}}]; equip(R.team[0],'spada'); inCampo(0,3000); var f=nemico('',600); takeBite(FIELD.mates[0],10,f)"); ok(g('f.hp'),840); ok(g('R.team[0].hp'),240);
});
test('lo scudo non ha ritorni: a vita zero resta nella carrozza e poi dorme tre giorni, anche nei vecchi salvataggi',()=>{
  const g=nuovoGioco(); g("R.team=[{id:1,nome:'Ivar',tipo:'guerriero',stato:'carrozza',liv:1,miss:{scudo:0,spada:0,arco:0}}]; var m=R.team[0]; equip(m,'scudo')"); ok(g('m.ric'),0);
  for(const ric of [0,4]){ g(`m.ric=${ric}; m.hp=m.max; m.stato='carrozza'; inCampo(0,3000); takeBite(FIELD.mates[0],5000,{x:0})`); ok(g('FIELD.mates[0].st'),'fugge'); g('inCampo(1,3000)'); ok(g('FIELD.mates.length+"|"+m.hp'),'0|0'); g('teamHome()'); ok(g('m.stato+"|"+(m.day-R.day)'),'riposo|3'); }
});
test('i collari conquistati vanno nella bacheca quando Astra torna sul trono, e ci restano',()=>{
  const g=nuovoGioco(); g('R.day=10; R.ricordo=10; passi(1)'); ok(g('JSON.stringify(R.appesi)'),'{}');
  g('R.collari={N:1,S:1}; inCampo(0,0); passi(2)'); ok(g('daAppendere().join()'),'N,S'); g('FIELD=null; R.loc=HOME; onThrone(); passi(.5)'); ok(g('G.fata&&!G.free'),true);
  const h=g('R.h'); g('passi(1)'); ok(g('R.h'),h); g('passi(6)'); ok(g('Object.keys(R.appesi).join()'),'N,S'); ok(g('!G.fata&&G.free&&!G.volo'),true); ok(g('loadSave().appesi.S'),1);
  g('var v=loadSave(); beginReign(v)'); ok(g('daAppendere().length'),0); g('delete v.appesi; beginReign(v)'); ok(g('daAppendere().length'),2);
});
/* ---------- fase 3: i carri ---------- */
const conSquadra=()=>{ const g=nuovoGioco(); g(`R.day=20; R.ricordo=20; R.finale=true; R.collari={N:1,NE:1,E:1,S:1,SO:1,O:1}; R.appesi={...R.collari}; R.idN=9; G.vita=1e6;
  var membro=(id,tipo,arma,liv=1,arrivo=id)=>{ const m={id,nome:'M'+id,f:tipo==='maga',r:'N',v:'Ulfheim',st:newWarrior('woman'),tipo,arma:null,liv,hp:0,max:0,ric:0,miss:{scudo:0,spada:0,arco:0},uccisi:0,raggi:0,segno:1,stato:'castello',arrivo}; if(arma) equip(m,arma); R.team.push(m); return m; };
  var fino=(c,s=40)=>{ for(let i=0;i<s*60&&!c();i++){ G.dawn=0; updateReign(1/60); update(1/60); updateCam(1/60); if(talk){ talk.n=1e4; nextBubble(); } } return c(); };
  var scegli=re=>{ fino(()=>choosing); const B=[...$('choice').lastElementChild.children], i=B.findIndex(b=>re.test(b.children[0].textContent)); choosing(i); return i; };
  var libera=()=>{ for(const f of FIELD.foes.slice()) freeFoe(f); };`); return g; };
test('il pugnale colpisce una volta e scappa; torna solo in un altro luogo',()=>{
  const g=conSquadra(); g("var p=membro(1,'guerriero','pugnale'); p.stato='carrozza'; R.mount='carrozza'; R.loc=0; R.inf[0]=3000; enterPlace(); P.inv=99; var q=FIELD.mates[0], a=nemico('',500), b={...a,x:700}; FIELD.foes.push(b); FIELD.beasts=[]; fino(()=>q.st==='fugge',5)"); ok(g('FIELD.foes.length+"|"+p.uccisi+"|"+q.st'),'1|1|fugge');
  g('P.inv=99; fino(()=>!FIELD.mates.length,9)'); ok(g('FIELD.mates.length+"|"+FIELD.foes.length'),'0|1'); g('newNight()'); ok(g('R.loc+"|"+FIELD.mates.length'),'0|0'); g('R.loc=1; enterPlace()'); ok(g('FIELD.mates.length'),1);
});
test('la maga di livello 1 arrivata per ultima propone i carri, aspetta, e richiede a ogni ritorno',()=>{
  const g=conSquadra(); g("membro(1,'maga',null,1,5); membro(2,'maga',null,1,9); membro(3,'maga',null,2,12)"); ok(g('proponente().id'),2); g('delete R.collari.N; fino(()=>scene,2)'); ok(g('!!scene'),false); g('R.collari.N=1'); g('scegli(/non ora/); fino(()=>!scene)'); ok(g('R.carri.attende&&!R.carri.attiva'),true);
  g('fino(()=>scene,3)'); ok(g('!!scene'),false); g('R.loc=0; R.mount="cavallo"; FIELD=null; R.trip={to:HOME}; arrive()'); ok(g('fino(()=>choosing)&&!!choosing'),true); ok(g("$('choice').lastElementChild.children[1].disabled"),true);
});
test('Freya: sei boschi liberati, il dono delle sei signore, la maga sale di livello e il carro rallenta se è carico',()=>{
  const g=conSquadra(); g("var m=membro(1,'maga'); scegli(/Freya/); fino(()=>!scene)"); ok(g('R.carri.attiva.k'),'freya');
  for(let b=28;b<33;b++) g(`R.due=null; R.mount='cavallo'; R.loc=${b}; R.inf[${b}]=400; enterPlace(); libera()`); ok(g('R.carri.attiva.boschi.length+"|"+m.liv'),'5|1'); g('R.loc=32; R.inf[32]=400; enterPlace(); libera()'); ok(g('R.carri.attiva.boschi.length'),5); g('save(); beginReign(loadSave()); m=byId(1)'); ok(g('R.carri.attiva.boschi.length'),5);
  g('R.loc=33; R.inf[33]=400; enterPlace(); libera(); fino(()=>G.streghe?.length===6)'); ok(g('G.streghe.length'),6); g('fino(()=>!scene&&!FIELD.meet)'); ok(g('R.carri.avuti.join()+"|"+m.liv+"|"+R.mount+"|"+!!G.streghe'),'freya|2|freya|false');
  ok(g('velocita("freya")'),20); g("var w=membro(5,'guerriero','spada'); w.stato='carrozza'"); ok(g('velocita("freya")'),10); ok(g('portaKg("freya")'),1000);
});
test('Apollo: serve un villaggio fino al 25%, poi pugnale e arco rubano il carro e si torna al castello',()=>{
  const g=conSquadra(); g("var m=membro(1,'maga'), p=membro(2,'guerriero','pugnale'), a=membro(3,'guerriero','arco'); R.v.forEach(v=>v.reb=26)"); ok(g('!!opzioniCarri()[1].no'),true); g('R.v[2].reb=25; R.v[7].reb=5; R.lune[7]={m:{},g:{}}'); ok(g('villaggioDelSole().i+"|"+opzioniCarri()[1].no'),'2|');
  g('R.inf[2]=500; scegli(/Apollo/); fino(()=>LOC!==HALL)'); ok(g('R.loc+"|"+FIELD.start+"|"+R.mount+"|"+FIELD.mates.length'),'2|7000|null|2'); ok(g('nearMount()'),false); g('sel=5; depart()'); ok(g('!!R.trip'),false);
  g('save(); beginReign(loadSave()); G.vita=1e6'); ok(g('R.loc===2&&furtoQui()&&FIELD.start===7000'),true); g('R.h=20; G.karma=0; libera(); fino(()=>LOC===HALL)'); ok(g('R.carri.avuti.join()+"|"+G.karma+"|"+byId(1).liv+"|"+R.loc+"|"+byId(2).stato+byId(3).stato+"|"+R.due'),'apollo|-1000|2|34|castellocastello|null'); ok(g('R.h>20&&R.h<30'),true);
});
test('Dagda: la maga incatena sei mannari di livello 2, che non tornano umani, e diventa la cocchiera',()=>{
  const g=conSquadra(); g("var m=membro(1,'maga'); scegli(/Dagda/); fino(()=>!scene); sel=0; R.pick='cavallo'; R.h=18; depart(); while(R.trip) updateReign(1/30)"); ok(g('m.stato+"|"+!!magaInCampo()'),'seguito|true');
  g("var due=n=>{ FIELD.foes=[]; for(let i=0;i<n;i++){ const a=FIELD.foes, f=nemico('',900+i*60); FIELD.foes=[...a,f]; } R.saved=[]; FIELD.beasts=[]; }; due(4); G.karma=0; libera()"); ok(g('R.carri.attiva.presi+"|"+R.saved.length+"|"+FIELD.beasts.length+"|"+G.karma'),'4|0|0|0');
  g('R.due=null; R.loc=28; enterPlace()'); ok(g('!!magaInCampo()'),false); g('R.loc=1; R.inf[1]=3000; enterPlace(); due(3); G.karma=0; libera()'); ok(g('R.carri.attiva.presi'),6); ok(g("R.saved.length+FIELD.beasts.filter(b=>b.w).length>0"),true); g('R.saved=[]; fino(()=>choosing); choosing(1); fino(()=>!R.carri.attiva)'); g('fino(()=>!scene)');
  ok(g('R.carri.avuti.join()+"|"+R.team.length+"|"+R.carri.cocchiera.nome+"|"+R.mount+"|"+(G.karma<=-5000)'),'dagda|0|M1|dagda|true'); ok(g('velocita("dagda")+"|"+portaKg("dagda")'),'25|500');
});
test('dopo il primo carro, gli altri due e Babieca arrivano solo con la luna piena',()=>{
  const g=conSquadra(); g("membro(1,'maga'); R.carri.avuti=['freya']; R.fenrir.fase=5; R.carri.chiedi=false; fino(()=>scene,2)"); ok(g('!!scene'),false); g('while(!lunaPiena()) newNight(); fino(()=>choosing)'); ok(g("[...$('choice').lastElementChild.children].map(b=>b.children[0].textContent.replace(/^.*· /,'')).join()"),'Il carro di Apollo,Il carro del Dagda,Babieca,Aspetta, non ora'); g('scegli(/non ora/); fino(()=>!scene); newNight(); fino(()=>scene,2)'); ok(g('!!scene'),false);
});
test('Babieca: dopo un carro, da sola sul cavallo da guerra in un villaggio da 5000 punti; 45 km/h e poi 15',()=>{
  const g=conSquadra(); g("var m=membro(1,'maga'); R.inf.fill(100)"); ok(g("opzioniCarri().some(o=>o.k==='babieca')"),false); g("R.carri.avuti=['freya']; R.carri.attende=true"); ok(g("!!opzioniCarri().find(o=>o.k==='babieca').no"),true); g('R.inf[4]=9000; R.inf[6]=5200; scegli(/Babieca/); fino(()=>!scene)'); ok(g('R.carri.attiva.k+R.carri.attiva.loc'),'babieca6');
  g("R.mount='cavallo'; R.loc=6; enterPlace(); P.inv=99; libera()"); ok(g('R.due>=5000&&!babiecaQui()'),true); g("R.due=null; R.inf[6]=0; FIELD=null; R.loc=HOME; onThrone(); cambiaVillaggio()"); ok(g('R.carri.attiva.loc'),4);
  g("R.inf[4]=5500; R.mount='guerra'; R.loc=4; enterPlace(); P.inv=99; libera(); fino(()=>choosing)"); ok(g('R.carri.avuti.join()+"|"+R.mount+"|"+R.due+"|"+m.liv'),'freya,babieca|babieca|5500|1'); g('choosing(0); R.saved=[]; fino(()=>!scene)'); ok(g("haCavalcatura('guerra')+'|'+haCavalcatura('babieca')"),'false|true');
  const viaggio="sel=sel===5?2:5; R.due=null; var v0=velocita('babieca'), h0=R.h, km=dKm(PLACES[R.loc],PLACES[sel]), oro=R.gold; depart(); var ore=R.trip.h1-h0; while(R.trip) updateReign(1/30);"; g('R.h=18;'+viaggio); ok(g('v0+"|"+(Math.abs(ore-km/45)<1e-6)+"|"+(oro-R.gold)'),'45|true|0'); g(viaggio); ok(g('v0+"|"+(Math.abs(ore-km/15)<1e-6)'),'15|true'); g('save(); beginReign(loadSave())'); ok(g("velocita('babieca')"),15); g('newNight()'); ok(g("velocita('babieca')"),45);
});
test('il Tiro va dove guarda Astra, anche con il mouse dalla parte opposta',()=>{
  for(const f of [1,-1]) for(const tipo of ['','cucciolo']){
    const g=nuovoGioco(); g(`inCampo(0,3000); P.inv=99; P.x=1500; P.y=GY; P.f=${f}; var davanti=nemico('',1500+${f}*300), dietro={...davanti,x:1500-(${f})*300}; if('${tipo}'){ davanti.k=dietro.k=true; } FIELD.foes=[davanti,dietro]; var v0=davanti.hp, d0=dietro.hp; mouse.seen=true; mouse.x=${f>0?0:9999}; mouse.y=0; FIELD.cd&&FIELD.cd.fill?.(0); cast(2)`);
    ok(g('P.f+"|"+FIELD.ray.dx+"|"+FIELD.ray.dy'),`${f}|${f}|0`); ok(g('dietro.hp===d0&&(davanti.hp<v0||!FIELD.foes.includes(davanti))'),true);
  }
});
/* ---------- fase 3: Fenrir ---------- */
const conFenrir=(carro='apollo')=>{ const g=conSquadra(); g(`R.carri.avuti=['${carro}']; R.carri.chiedi=false; var detti=[]; { const s0=say; say=(w,t)=>{ detti.push(w+': '+t); return s0(w,t); }; }
  var cammina=()=>{ fino(()=>G.oscuro&&G.free); for(let i=0;i<3600&&G.oscuro&&G.free;i++){ keys.R=true; cuori=Math.max(cuori,G.oscuro.fen.cuori.length); updateReign(1/60); update(1/60); updateCam(1/60); } keys={}; fino(()=>!scene&&!G.oscuro); }, cuori=0;`); return g; };
test('Fenrir: dopo il primo carro la signora del bosco più invaso ordina di liberarlo; vale solo un carro speciale vuoto',()=>{
  const g=conFenrir(); g('R.carri.avuti=["babieca"]; fino(()=>scene,2)'); ok(g('!!scene'),false); g('R.carri.avuti=["apollo"]; for(let i=28;i<34;i++) R.inf[i]=300; R.inf[31]=900; fino(()=>scene,2); fino(()=>!scene)'); ok(g('R.fenrir.fase+"|"+R.fenrir.bosco'),'1|31');
  g("R.mount='cavallo'; R.loc=31; enterPlace(); libera(); fino(()=>choosing); choosing(nChoice-1); fino(()=>!scene)"); ok(g('R.fenrir.fase'),1);
  g("var w=membro(5,'guerriero','spada'); w.stato='carrozza'; R.mount='apollo'; R.inf[31]=300; enterPlace(); libera(); fino(()=>choosing); choosing(nChoice-1); fino(()=>!scene)"); ok(g('R.fenrir.fase'),1);
  g("w.stato='castello'; R.v.forEach(v=>v.reb=40); R.v[2].reb=20; R.v[18].reb=10; R.v[9].reb=25; R.inf[31]=300; enterPlace(); libera(); fino(()=>R.fenrir.fase===2)"); g('fino(()=>!scene)'); const lontano=g('[2,18,9].sort((a,b)=>dKm(PLACES[b],PLACES[31])-dKm(PLACES[a],PLACES[31]))[0]'); ok(g('R.fenrir.villaggio'),lontano); ok(g(`detti.some(d=>d.includes('Porta tutto a '+PLACES[${lontano}].n))`),true);
  ok(g('stiva("apollo")+"|"+stiva("carrozza")'),'500|500'); g('save(); beginReign(loadSave())'); ok(g('R.fenrir.fase+"|"+R.fenrir.villaggio'),`2|${lontano}`);
});
test('Fenrir: il carico pesa 500 kg e nel villaggio, liberato con il carro, diventa un anello',()=>{
  const g=conFenrir('freya'); g("R.fenrir={fase:2,bosco:28,villaggio:5,cacciata:false}; R.pick='freya'"); ok(g('velocita("freya")'),10); g("R.mount='cavallo'; R.loc=5; R.inf[5]=500; enterPlace(); libera(); R.due=null; fino(()=>scene,4)"); ok(g('R.fenrir.fase+"|"+!!scene'),'2|false');
  g("R.mount='freya'; R.inf[5]=500; enterPlace(); libera(); fino(()=>choosing); choosing(0); R.saved=[]; fino(()=>R.fenrir.fase===3)"); ok(g('R.fenrir.fase'),3); ok(g("detti.at(-1)"),'capo: È il momento di andare.'); g('fino(()=>!scene)'); ok(g('!FIELD.meet&&G.free&&!FIELD.anello'),true);
});
const daEcate=(karma,f)=>{ const g=conFenrir(); g(`R.fenrir={...nuovoFenrir(),fase:3,bosco:30,villaggio:5,cacciata:false,...${JSON.stringify(f||{})}}; G.karma=${karma}; R.day=30`); return g; };
test('castello oscuro: con il karma negativo il vino costa 1000 punti, poi Astra torna con l\'anello; Fenrir fa un cuoricino',()=>{
  const g=daEcate(-200); const h=g('R.h'); g('cammina()'); ok(g('G.karma+"|"+R.fenrir.cacciata+"|"+cuori'),'-1200|false|1'); g('fino(()=>R.fenrir.fase===5&&!scene)'); ok(g('R.fenrir.fase+"|"+R.day+"|"+G.seated+"|"+G.free+"|"+LOC.tables.length'),'5|30|true|true|2'); ok(g("detti.some(d=>/spirito: .*lato luminoso/.test(d))"),true); ok(g('R.h')-h<.1,true);
  g('usaAnello(); cammina()'); ok(g('G.karma+"|"+R.day'),'-2200|30'); g('G.karma=50; usaAnello(); cammina()'); ok(g('R.fenrir.cacciata+"|"+G.karma+"|"+R.day'),'true|50|30');
  g('G.karma=-3000; R.acciaio.kg=30; usaAnello(); cammina(); fino(()=>choosing); scegli(/Sacrifica/); fino(()=>!scene&&!G.oscuro)'); ok(g('R.acciaio.kg'),5); ok(g('G.karma+"|"+R.day+"|"+R.loc'),'-2500|31|34'); g('save(); beginReign(loadSave())'); ok(g('R.fenrir.fase+"|"+R.fenrir.cacciata'),'5|true');
});
test('castello oscuro: con il karma positivo Ecate caccia Astra, senza altri prezzi; da caricamento si ricomincia dalla porta',()=>{
  const g=daEcate(300); g('fino(()=>G.oscuro); save(); beginReign(loadSave())'); ok(g('!G.oscuro&&!G.fata'),true); g('cammina()'); ok(g('G.karma+"|"+R.fenrir.cacciata+"|"+R.day+"|"+R.fenrir.fase'),'300|true|30|4'); g('fino(()=>R.fenrir.fase===5&&!scene); R.acciaio.kg=25; usaAnello(); cammina(); fino(()=>choosing); scegli(/Sacrifica/); fino(()=>!scene&&!G.oscuro)'); ok(g('G.karma+"|"+R.day+"|"+R.acciaio.kg'),'800|31|0');
  g('R.acciaio.kg=24; usaAnello(); cammina(); fino(()=>choosing); choosing(0)'); ok(g('!!choosing'),true); g('scegli(/Non sacrificare/); fino(()=>!scene&&!G.oscuro)'); ok(g('G.karma+"|"+R.day+"|"+R.acciaio.kg'),'800|32|24');
  g('R.acciaio.kg=99; usaAnello(); cammina(); fino(()=>choosing); scegli(/Non sacrificare/); fino(()=>!scene&&!G.oscuro)'); ok(g('G.karma+"|"+R.day+"|"+R.acciaio.kg'),'800|33|99');
});
/* ---------- accesso dev ---------- */
const muore="inCampo(0,3000); var w=membro(5,'guerriero','spada'); w.stato='carrozza'; G.vita=0; die(); passi(4);";
test('accesso dev: dopo la morte la stessa partita continua dal castello con 1000 punti vita',()=>{
  const g=conSquadra(); g(`DEV=true; R.day=40; R.gold=77; G.karma=-300; G.scelta='cerchio'; ${muore}`); ok(g("G.mode+'|'+R.done+'|'+$('devCont').classList.contains('hidden')"),'end|true|false'); const inf=g('R.inf[0]+leftPoints()');
  g("devContinua(); passi(1)"); ok(g("[G.mode,R.done,G.vita,R.loc===HOME,LOC===HALL,G.seated,P.down,R.day,R.gold,G.karma,w.stato,$('year').classList.contains('hidden')].join('|')"),'play|false|1000|true|true|true|false|40|77|-300|castello|true'); ok(g('R.inf[0]'),inf);
  g('beginReign(loadSave())'); ok(g('DEV+"|"+G.vita+"|"+R.day'),'true|1000|40'); g(muore); ok(g('G.mode'),'end'); g('devContinua()'); ok(g('G.mode+"|"+G.vita'),'play|1000');
});
test('accesso dev: senza, o con la rivolta e la fine dell\'anno, il game over resta definitivo',()=>{
  let g=conSquadra(); g(muore); ok(g("$('devCont').classList.contains('hidden')"),true); g('devContinua()'); ok(g('G.mode'),'end'); ok(g('loadSave()'),null);
  for(const come of ['rivolta','anno']){ g=conSquadra(); g(`DEV=true; endReign('${come}'); devContinua()`); ok(g("G.mode+'|'+$('devCont').classList.contains('hidden')"),'end|true'); }
});
/* ---------- missioni delle maghe: ascolto e acciaio ---------- */
const coppia="var a=membro(5,'maga',null,2), w=membro(6,'guerriero','spada'); R.gold=20; const manda=(dove,k)=>{ a.stato=w.stato='castello'; R.h=18; sel=dove; misA=5; misG=6; sendPair(k); };";
test('ascolta i ribelli: 2 ori per il 5% in meno, il giorno dopo la coppia è di nuovo al castello',()=>{
  const g=conSquadra(); g(`${coppia} R.v[3].reb=40; manda(3,'ascolta')`); ok(g('R.gold+"|"+R.v[3].reb+"|"+a.stato'),'18|40|missione'); const k=g('G.karma'); g('R.h=R.mis[0].h1; missionTick()'); ok(g('R.v[3].reb+"|"+R.gold'),'35|18'); ok(g('G.karma'),k); ok(g('R.coppie["5-6"]>0'),true); g('dawnTeam()'); ok(g('a.stato+w.stato+R.mis.length'),'castellocastello0');
  g("R.v[3].reb=3; manda(3,'ascolta'); missionTick(true)"); ok(g('R.v[3].reb'),0); g("R.gold=1; R.mis=[]; manda(3,'ascolta')"); ok(g('R.mis.length+"|"+R.gold'),'0|1'); g("R.gold=4; manda(3,'curaGratis')"); ok(g('R.mis.length'),0);
});
test('gira per i boschi: da 3 a 12 kg che restano nel bosco finché Astra non li prende, karma +10',()=>{
  const g=conSquadra(); g(coppia); const visti=new Set(); for(let i=0;i<300;i++) visti.add(g('R.acciaio.boschi={}; trovaAcciaio(30)')); ok([...visti].sort((x,y)=>x-y).join(),'3,4,5,6,7,8,9,10,11,12');
  const kg=g('R.acciaio=nuovoAcciaio(); trovaAcciaio(30)'); g('trovaAcciaio(30)'); const tot=g('acciaioA(30)'); ok(tot>kg,true);
  g('save(); beginReign(loadSave())'); ok(g('acciaioA(30)'),tot); g("R.loc=31; R.mount='cavallo'; R.inf[31]=0; enterPlace(); P.x=acciaioX(); passi(.2)"); ok(g('R.acciaio.kg'),0);
  g("G.karma=0; R.loc=30; R.inf[30]=0; enterPlace(); passi(.2)"); ok(g('R.acciaio.kg'),0); g('P.x=acciaioX(); passi(.5)'); ok(g('[R.acciaio.kg,acciaioA(30),G.karma].join("|")'),`${tot}|0|10`); g('passi(1)'); ok(g('G.karma'),10);
  g('{ const s=JSON.parse(localStorage.getItem(SAVE)); ok1=s.acciaio.kg; delete s.acciaio; beginReign(s); }'); ok(g('ok1+"|"+R.acciaio.kg'),`${tot}|0`);
});
/* ---------- officina ---------- */
const conOfficina=(pre='')=>{ const g=conSquadra(); g(`R.gold=100; R.acciaio.kg=300; ${pre} var villa=(i,p)=>{ R.loc=i; R.mount=R.mount||'carrozza'; R.inf[i]=p; enterPlace(); P.inv=99; }, notte=()=>{ R.h=18; newNight(); };`); return g; };
test('officina: tre guerrieri liberati lavorano come fabbri, 30 ori, ribelli −10%, e dopo tre giorni l\'opera è al castello',()=>{
  const fai=(n,extra='')=>{ const g=conOfficina(extra); g(`R.v[3].reb=40; villa(3,0); var gente=Array.from({length:${n}},()=>nameWarrior(newWarrior('man'))); runScene(recruit(gente,${n})); passi(.1);`); return g; };
  let g=fai(3); g('scegli(/fabbri/); passi(.1); scegli(/Obelisco/); passi(.1)'); ok(g('[R.gold,R.acciaio.kg,R.v[3].reb,OP().lavori.length,R.team.length].join()'),'70,250,30,1,0');
  g('R.loc=HOME; onThrone(); notte(); notte()'); ok(g('OP().opere.obelisco'),0); g('save(); beginReign(loadSave()); notte()'); ok(g('OP().opere.obelisco+"|"+OP().lavori.length'),'1|0');
  for(const [n,e] of [[2,''],[3,'R.gold=20;'],[3,'R.acciaio.kg=19;']]){ g=fai(n,e); ok(g("!!opzioneFabbri(gente.length).no"),true); }
  g=fai(3,'R.acciaio.kg=20;'); g('scegli(/fabbri/); passi(.1)'); ok(g("[...$('choice').lastElementChild.children].map(b=>+!!b.disabled).join('')"),'01110');
});
test('monete del karma: 100 kg l\'una sulla carrozza, e una ogni 2000 punti abbattuti nel bosco',()=>{
  const g=conOfficina(); g("OP().opere.moneta=7; R.pick='carrozza'; OP().prep.moneta=7; limitaOpere('carrozza')"); ok(g('OP().prep.moneta+"|"+stiva("carrozza")'),'5|0'); g("OP().prep.moneta=3; sel=30; R.h=18; depart()"); ok(g('[OP().carico.moneta,OP().opere.moneta,stiva("carrozza"),kgOpere("cavallo")].join()').endsWith(',0'),true); ok(g('OP().carico.moneta+"|"+OP().opere.moneta'),'3|4');
  const bosco=(p)=>g(`R.trip=null; villa(30,${p}); G.karma=0; var n0=OP().carico.moneta; runScene(scambiaMonete(SIGNORE[2])); passi(.1)`); bosco(1990); ok(g('!!choosing+"|"+OP().carico.moneta'),'false|3'); g('passi(2)');
  bosco(4100); ok(g('nChoice'),3); g('scegli(/Cambia 2/); passi(1)'); ok(g('G.karma+"|"+OP().carico.moneta'),'2000|1'); bosco(9000); ok(g('nChoice'),2); g('scegli(/Tieni/); passi(1)'); ok(g('G.karma+"|"+OP().carico.moneta'),'0|1');
  g('R.loc=HOME; teamHome()'); ok(g('OP().opere.moneta+"|"+OP().carico.moneta'),'5|0');
});
test('obelisco: 500 kg, sette giorni, fino a 5000 punti al giorno con l\'1% in karma, ribelli −1% o −2%',()=>{
  const g=conOfficina("Math.random=()=>.5;"); g("OP().carico.obelisco=1; R.v[3].reb=50; villa(3,300); FIELD.meet=false; installa()"); ok(g('OP().carico.obelisco+"|"+OP().obelischi[3].fine'),`0|${g('R.day')+7}`); g('installa(); R.loc=HOME; R.mount=null; onThrone(); FIELD=null; G.karma=0; R.inf[3]=12000; R.battaglia=null'); const cresce=g('growth()'); g('notte()');
  ok(g('R.inf[3]'),12000+cresce-5000); ok(g('G.karma+"|"+R.v[3].reb'),'50|'+(50-1+5*(g('R.inf[3]')>10000))); g('R.v[3].reb=50; R.inf[3]=0; notte()'); ok(g('R.inf[3]+"|"+R.v[3].reb'),'0|48'); g('for(let i=0;i<4;i++) notte()'); ok(g('!!OP().obelischi[3]'),true); g('notte()'); ok(g('!!OP().obelischi[3]'),false); g('notte()'); ok(g('R.inf[3]>0'),true);
});
test('obelisco: se la battaglia è sospesa, i mannari che toglie non tornano',()=>{
  const g=conOfficina(); g("villa(3,3000); OP().obelischi[3]={fine:R.day+7,x:500}; notte()"); ok(g('leftCount()+"|"+R.loc'),'0|3'); g("villa(3,9000); notte()"); ok(g('leftPoints()<=4760&&leftPoints()>=3900'),true);
});
test('armatura: invulnerabile per tutta la notte successiva, e solo quella; zodiaco: cambia il segno di una maga',()=>{
  const g=conOfficina(); g("OP().opere.armatura=1; indossa()"); const morso="inCampo(0,3000); G.vita=900; var f=nemico('',P.x+60); P.inv=0; f.bt=0; bite([50,50],f);"; g(morso); ok(g('G.vita'),850); ok(g('indossa()'),false);
  g('R.loc=HOME; FIELD=null; R.mount=null; onThrone(); notte(); save(); beginReign(loadSave())'); g(morso); ok(g('G.vita'),900); g('R.loc=HOME; FIELD=null; R.mount=null; onThrone(); notte()'); g(morso); ok(g('G.vita'),850);
  g("R.loc=HOME; FIELD=null; onThrone(); OP().opere.zodiaco=1; var a=membro(5,'maga',null,2); G.seated=true; runScene(officina()); passi(.1); scegli(/zodiaco/); passi(.1); scegli(/M5/); passi(.1); scegli(/Leone/); passi(.1)"); ok(g('SEGNI[a.segno]+"|"+OP().opere.zodiaco+"|"+!!choosing+"|"+G.free'),'Leone|0|false|true');
});
test('i salvataggi senza officina si caricano, e il carro vuoto di Fenrir non porta opere',()=>{
  const g=conOfficina(); g("{ save(); const s=JSON.parse(localStorage.getItem(SAVE)); delete s.officina; beginReign(s); }"); ok(g('OP().lavori.length+"|"+OP().armatura'),'0|-1'); g("R.fenrir.fase=1; R.loc=31; R.mount='apollo'"); ok(g('carroGiusto()'),true); g('OP().carico.moneta=1'); ok(g('carroGiusto()'),false);
});
test('il tesoro: il forziere si riempie con l\'acciaio disponibile e si svuota quando lo si usa',()=>{
  const g=nuovoGioco(), n=kg=>g(`R.acciaio.kg=${kg}; lingottiNelTesoro()`); ok([0,1,20,21,100,180,5000].map(n).join(),'0,1,1,2,5,9,9'); g("var scritte=[]; ctx.fillText=s=>scritte.push(s); G.cam.x=THRONE_X; R.acciaio.kg=130; drawForziere(0); R.gold=30; R.loc=0; avviaLavoro('armatura'); drawForziere(0)"); ok(g("scritte.filter(s=>/kg/.test(s)).join()"),'130 kg,30 kg');
});
test('il vino di Ecate: ogni bicchiere aumenta del 20% i punti mannari in arrivo nei villaggi, non nei boschi',()=>{
  const g=nuovoGioco(); g('Math.random=()=>.5'); const b=g('growth()'), dopo=n=>g(`R.fenrir.bicchieri=${n}; R.inf=R.inf.map(()=>0); R.h=18; newNight(); R.inf[3]+'|'+R.inf[30]`), a=n=>10*Math.round(b*(1+.2*n)/10);
  for(const n of [0,1,3]) ok(dopo(n),`${a(n)}|${b}`); ok(g('statoVino()').includes('3 bicchieri, +60%'),true); g('save(); beginReign(loadSave())'); ok(g('R.fenrir.bicchieri'),3); g('{ save(); const s=JSON.parse(localStorage.getItem(SAVE)); delete s.fenrir.bicchieri; beginReign(s); }'); ok(g('R.fenrir.bicchieri+"|"+statoVino()'),'0|');
  const c=daEcate(-200); c('cammina()'); ok(c('R.fenrir.bicchieri'),1); c('fino(()=>R.fenrir.fase===5&&!scene); usaAnello(); cammina()'); ok(c('R.fenrir.bicchieri'),2); c('G.karma=50; usaAnello(); cammina()'); ok(c('R.fenrir.bicchieri'),2);
  const p=daEcate(300); p('cammina()'); ok(p('R.fenrir.bicchieri+"|"+R.fenrir.cacciata'),'1|true');
});
/* ---------- coppie, famiglie, Diana ---------- */
test('guerriero fisso: solo dal livello 2, si cambia, e libera un posto fra gli 8 di Astra',()=>{
  const g=conSquadra(); g("for(let i=1;i<9;i++) membro(i,'guerriero','arco'); var a=membro(20,'maga',null,1)"); ok(g("roomFor('guerriero')+'|'+scegliFisso(a,byId(1))"),'false|false');
  g('a.liv=2; scegliFisso(a,byId(1))'); ok(g("a.fisso+'|'+byId(1).fissa+'|'+roomFor('guerriero')+'|'+freeWar(a).map(m=>m.id)"),'1|20|true|1');
  g('scegliFisso(a,byId(2))'); ok(g("a.fisso+'|'+byId(1).fissa+'|'+postiPresi('guerriero')"),'2|undefined|7');
  g("var b=membro(21,'maga',null,2)"); ok(g("scegliFisso(b,byId(2))+'|'+freeWar(b).some(m=>m.id===2)"),'false|false');
  g("membro(9,'guerriero','arco')"); ok(g("roomFor('guerriero')+'|'+scegliFisso(a,null)+'|'+a.fisso"),'false|false|2'); g('scegliFisso(a,byId(3))'); ok(g("postiPresi('guerriero')"),8);
  g('R.team=R.team.filter(m=>m.id!==9); scegliFisso(a,null)'); ok(g("a.fisso+'|'+byId(3).fissa+'|'+postiPresi('guerriero')"),'undefined|undefined|8');
});
test('ogni missione con una maga vale un punto per il livello 2 del guerriero, con ogni arma',()=>{
  for(const [arma,n] of [['scudo',25],['arco',100],['pugnale',50]]){ const g=conSquadra(); g(`var a=membro(1,'maga',null,2), w=membro(2,'guerriero','${arma}'), va=()=>resolveMission({a:1,g:2,to:3,kind:'ascolta'}); w.conMaghe=${n-2}; va()`); ok(g('w.liv'),1); g('va()'); ok(g('w.liv'),2); }
});
const sposi=(l1=2,prima='')=>{ const g=conSquadra(); g(`var a=membro(1,'maga',null,2), w=membro(2,'guerriero','scudo',${l1}); a.segno=w.segno=3; w.r='S'; ${prima}; scegliFisso(a,w); R.coppie['1-2']=97;`); return g; };
const sposa="runScene(wedding(a,w)); fino(()=>choosing); var voci=[...$('choice').lastElementChild.children].map(b=>b.children[0].textContent.replace(/^\\d+ · /,'')); choosing(0); fino(()=>!scene);";
test('nozze: 100 punti con il guerriero fisso, Astra sceglie fra 10 cognomi delle due culture, e si liberano i posti',()=>{
  const g=sposi(); ok(g('possonoSposarsi(a,w)'),false); g("resolveMission({a:1,g:2,to:3,kind:'ascolta'})"); ok(g("possonoSposarsi(a,w)+'|'+/sposarli/.test(R.log[0].msg)"),'true|true'); g("var z=membro(3,'guerriero','arco'); R.coppie['1-3']=100"); ok(g('possonoSposarsi(a,z)'),false);
  g(sposa); ok(g("voci.length+'|'+voci.filter(c=>COGNOMI.N.includes(c)).length+'|'+voci.filter(c=>COGNOMI.S.includes(c)).length"),'10|5|5');
  ok(g("a.sposo+'|'+w.sposo+'|'+(a.cognome===voci[0]&&w.cognome===voci[0])+'|'+a.fisso+'|'+postiPresi('maga')+'|'+postiPresi('guerriero')+'|'+PLACES[a.casa].n+'|'+(w.casa===a.casa)+'|'+G.seated"),'2|1|true|undefined|0|1|Ulfheim|true|true');
  g('save(); beginReign(loadSave())'); ok(g("byId(1).cognome===voci[0]&&byId(2).liv===3&&famiglie().length===1"),true);
});
test('livello 3: subito se entrambi sono al livello 2, altrimenti quando il guerriero ci arriva',()=>{
  const g=sposi(1); g("R.coppie['1-2']=100;"+sposa); ok(g("a.liv+'|'+w.liv"),'2|1'); g('levelUp(w)'); ok(g("a.liv+'|'+w.liv"),'3|3');
});
test('cognomi e case non si ripetono: 28 famiglie, anche tutte della stessa cultura, e non una di più',()=>{
  const g=conSquadra(); ok(g('new Set(Object.values(COGNOMI).flat()).size'),60); g(`for(let i=0;i<29;i++){ const a=membro(100+i,'maga',null,2), w=membro(200+i,'guerriero','arco',2); scegliFisso(a,w); R.coppie[pairKey(a,w)]=100; if(!possonoSposarsi(a,w)) continue; a.cognome=w.cognome=cognomiPer(a,w)[0].c; a.casa=w.casa=casaPer(a,w); a.sposo=w.id; w.sposo=a.id; sciogliFisso(a); }`);
  ok(g("famiglie().length+'|'+new Set(famiglie().map(f=>f.a.cognome)).size+'|'+new Set(famiglie().map(f=>f.a.casa)).size"),'28|28|28');
});
test('Diana arriva dopo il primo matrimonio e solo a prima missione di Fenrir finita; una volta sola',()=>{
  const g=sposi(2,"var detti=[]; { const s0=say; say=(w,t)=>{ detti.push(w+': '+t); return s0(w,t); }; }; R.carri.chiedi=false"); g("R.coppie['1-2']=100;"+sposa+"fino(()=>scene,3)"); ok(g('!!scene||missione2()'),false);
  g('R.fenrir.fase=5; fino(()=>G.diana,5)'); ok(g('!!G.diana'),true); g('fino(()=>!scene)'); ok(g("missione2()+'|'+G.free+'|'+G.fata+'|'+detti.some(d=>/diana: .*sposerà mia figlia/.test(d))+'|'+detti.some(d=>/astra: .*liberare il mio amore/.test(d))+'|'+(renderList(),/missione 2/.test($('sumTxt').textContent))"),'true|true|false|true|true|true');
  g('save(); beginReign(loadSave()); fino(()=>scene,3)'); ok(g('!!scene'),false);
});
test('un vecchio salvataggio con una coppia già sposata riceve una casa e può scegliere il cognome',()=>{
  const g=sposi(); g('sciogliFisso(a); a.sposo=2; w.sposo=1; delete R.fenrir.nozze; save(); beginReign(loadSave())'); ok(g("PLACES[byId(1).casa].n+'|'+byId(2).liv+'|'+R.fenrir.nozze"),'Ulfheim|3|true'); g('runScene(soloCognome(byId(1),byId(2))); fino(()=>choosing); choosing(3); fino(()=>!scene)'); ok(g('!!byId(1).cognome&&byId(1).cognome===byId(2).cognome'),true);
});

/* ---------- l'anima del capobranco ---------- */
test('il capobranco ucciso torna la prima notte dopo la luna piena successiva, in ogni giorno dell\'anno',()=>{
  const g=nuovoGioco(); ok(g('dopoLunaPiena(10)'),31); ok(g('dopoLunaPiena(28)'),31); ok(g('dopoLunaPiena(29)>55'),true);
  ok(g("(()=>{ const P=d=>moonName(d)==='luna piena'; for(let d=0;d<366;d++){ const q=dopoLunaPiena(d); if(q<=d||q-d>32||P(q)||!P(q-1)) return d; } return 'bene'; })()"),'bene');
});
test('uccidere e spostare lo spirito avvisano che il collare non si ottiene, finché manca',()=>{
  const g=nuovoGioco(), avvisi="opzioniCapo({reg:'N',nome:'Fenrulf'}).map(o=>/Non ottieni il collare/.test(o.d)).join()"; g('R.loc=0; R.day=10'); ok(g(avvisi),'true,false,true'); g('R.collari={N:1}'); ok(g(avvisi),'false,false,false');
  ok(g("(()=>{ for(const c of [{},{N:1}]) for(const l of [{},{0:{g:{},m:null}}]){ R.collari=c; R.lune=l; if(!opzioniCapo({reg:'N'}).some(o=>!o.no)) return false; } return true; })()"),true);
});
test('il capovillaggio racconta l\'anima del lupo dopo l\'uccisione, e non dopo il collare; il ritorno è annunciato',()=>{
  for(const [n,atteso] of [[0,true],[1,false]]){
    const g=nuovoGioco(); g(`var detti=[], note=[]; { const s0=say, n0=news; say=(w,t)=>{ detti.push(w+t); return s0(w,t); }; news=(t,b)=>{ note.push(t); return n0(t,b); }; } R.v[0].reb=10; `+scontro+`avvisa(c);`+scegli(n)+`for(let i=0;i<3000&&!choosing;i++){ update(1/60); if(talk){ talk.n=1e4; nextBubble(); } }`);
    ok(g("!!choosing&&detti.some(d=>/^capo.*Fenrulf/.test(d))"),atteso); if(n) continue;
    g(`R.day=R.capi.N; R.due=null; choosing=null; scene=null; inCampo(1,9000); note.length=0; avvisa(${capo})`); ok(g("/è tornato: la luna piena/.test(note[0])"),true);
  }
});

/* ---------- una coppia sposata governa un villaggio ---------- */
test('coppia al governo: 25 ori fissi, ribelli −2% ogni notte che risalgono come altrove, anche per la paura, e non torna al castello',()=>{
  const g=sposi(); g("R.coppie['1-2']=100;"+sposa+"R.loc=HOME; R.inf.fill(100); R.v[4].reb=60; R.v[4].tax=20"); ok(g('mandaCoppia(a,4)'),true);
  ok(g("inLuna(4)+'|'+lunaFissa(4)+'|'+R.v[4].reb+'|'+a.stato+'|'+w.stato+'|'+a.casa"),'true|false|60|viceregno|viceregno|4'); ok(g('mandaCoppia(a,5)'),false);
  g('R.day=10; newNight()'); ok(g('R.v[4].reb'),58); g('addReb(4,20)'); ok(g('R.v[4].reb'),78); g('R.v[4].reb=1; newNight()'); ok(g('R.v[4].reb'),0);
  g('R.v[4].reb=50; R.day=22; var oro=R.gold; while(today()!==5) R.day++; collect()'); ok(g("(R.gold-oro)+'|'+R.v[4].reb"),'25|50'); g('R.inf[4]=50000; fearNight()'); ok(g('R.v[4].reb'),55); g('newNight()'); ok(g('R.v[4].reb'),58);
  g('save(); beginReign(loadSave())'); ok(g("inLuna(4)+'|'+lunaFissa(4)+'|'+freeMages().length+'|'+coppieLibere().length+'|'+famiglie().length"),'true|false|0|0|1'); assert.match(g('capoDi(4)'),/^Viceregina: M1 .+, con M2$/);
  g(`R.due=null; inCampo(4,300); FIELD.foes=[]; R.saved=[]; R.due=300; runScene(meeting()); for(let i=0;i<2000&&!choosing;i++){ update(1/60); if(i%40===0) render(i/60); if(talk) nextBubble(); }`); ok(g('!!choosing&&FIELD.party.length===2'),true);
});
test('coppia al governo: non dove c\'è già uno spirito, solo dal trono, e chi viveva lì scambia la casa',()=>{
  const g=sposi(); g("R.coppie['1-2']=100;"+sposa+"var c=membro(5,'maga',null,2), d=membro(6,'guerriero','arco',2); c.sposo=6; d.sposo=5; c.casa=d.casa=7; R.lune[3]={g:{nome:'x'},m:null,dal:1}; var prima=a.casa; R.loc=2"); ok(g('mandaCoppia(a,7)'),false); g('R.loc=HOME'); ok(g("mandaCoppia(a,3)+'|'+mandaCoppia(a,30)+'|'+mandaCoppia(a,7)"),'false|false|true'); ok(g("c.casa===prima&&d.casa===prima&&a.casa===7"),true);
});

/* ---------- missione 2 di Fenrir: l'elisir, la catena, la mano ---------- */
const conCatena=(passo,f={})=>{ const g=conFenrir(); g(`Object.assign(R.fenrir,{fase:5,bosco:30,nozze:true,missione:2,diana:30,passo:${passo},...${JSON.stringify(f)}}); R.day=30; R.ricordo=30; G.karma=100; onThrone()`); return g; };
test('due notti dopo Diana una fata porta l\'elisir; Fenrir racconta del samurai e Diana spiega la catena',()=>{
  const g=conCatena(0); g('R.day=31; fino(()=>scene,2)'); ok(g('!!scene'),false); ok(g('sel=28; renderList(); statoCatena()'),' Fenrir, missione 2: libera il tuo amore dal dominio di Ecate.'); g('R.day=32; fino(()=>R.fenrir.passo===1,20); fino(()=>!scene)'); ok(g("R.fenrir.passo+'|'+detti.some(d=>/spirito: .*elisir/.test(d))"),'1|true');
  const k=g('G.karma+"|"+R.day'); g('usaAnello(); cammina()'); ok(g("R.fenrir.passo+'|'+!!G.oscuro+'|'+!!G.diana+'|'+G.seated+'|'+G.free"),'2|false|false|true|true'); ok(g('G.karma+"|"+R.day'),k);
  ok(g("detti.some(d=>/fenrir: .*samurai/.test(d))&&detti.includes(\"astra: Che cos'è un samurai?\")&&detti.some(d=>/diana: .*chi ama mia figlia/.test(d))"),true);
});
test('catena: una moneta a ogni signora, una volta sola, poi tre fabbri e tre giorni',()=>{
  const g=conCatena(2); g("var bosco=(i,m)=>{ OP().carico.moneta=m; R.loc=28+i; R.inf[28+i]=300; enterPlace(); libera(); runScene(anelloDellaSignora(i,SIGNORE[i])); fino(()=>choosing||!scene); if(choosing){ choosing(0); fino(()=>!scene); } }");
  g('bosco(0,0)'); ok(g('R.fenrir.anelli.length'),0); g('bosco(0,2)'); ok(g('R.fenrir.anelli.length+"|"+OP().carico.moneta+"|"+G.karma'),'1|1|100'); g('bosco(0,1)'); ok(g('R.fenrir.anelli.length+"|"+OP().carico.moneta'),'1|1'); g('R.acciaio.kg=0'); ok(g('catenaDaUnire()||opereUtili()'),false);
  g('for(let i=1;i<6;i++) bosco(i,1)'); ok(g('R.fenrir.anelli.length+"|"+catenaDaUnire()'),'6|true'); g('R.gold=100; R.acciaio.kg=19'); assert.match(g('opzioneFabbri(3).no'),/20 kg di acciaio/); g('R.acciaio.kg=35'); ok(g("opzioneFabbri(3).no+'|'+/Servono almeno 3/.test(opzioneFabbri(2).no)"),'|true');
  g("R.loc=2; runScene((function*(){ var fatto=yield* scegliOpera(); })()); fino(()=>choosing); scegli(/Catena/); fino(()=>!scene)"); ok(g("catenaInLavoro().fine-R.day+'|'+R.gold+'|'+R.acciaio.kg+'|'+catenaDaUnire()"),'3|70|5|false'); g('save(); beginReign(loadSave())'); ok(g('R.fenrir.anelli.length+"|"+!!catenaInLavoro()'),'6|true');
  g('R.loc=HOME; onThrone(); R.inf.fill(100); R.v.forEach(v=>v.reb=10); newNight(); newNight()'); ok(g('R.fenrir.passo'),2); g('newNight()'); ok(g("R.fenrir.passo+'|'+OP().lavori.length+'|'+OP().opere.catena"),'3|0|undefined');
});
test('la mano con il karma da 0 in su: Fenrir è libero, Diana celebra le nozze e il regno continua',()=>{
  const g=conCatena(3); g('G.karma=0; usaAnello(); cammina(); fino(()=>choosing)'); ok(g("$('choice').firstElementChild.textContent"),'Fenrir abbassa la testa e aspetta.'); g('choosing(0); fino(()=>R.fenrir.passo===5&&!scene)');
  ok(g("R.fenrir.passo+'|'+G.mode+'|'+R.done+'|'+!!G.oscuro+'|'+!!G.diana+'|'+G.seated+'|'+G.free"),'5|play|false|false|false|true|true'); g('updateSposo(.1)'); ok(g('G.sposo.uomo&&ALTO>=CS*1.25&&ALTO>1.72*1.25'),true); g('render(1); usaAnello()'); ok(g("!!scene+'|'+$('ringBtn').classList.contains('hidden')"),'false|true'); g('save(); beginReign(loadSave()); updateSposo(.1)'); ok(g("R.fenrir.passo+'|'+!!G.sposo"),'5|true');
});
test('la mano con il karma negativo: Fenrir ringhia, si può rinunciare; altrimenti è game over, e l\'accesso dev riparte dal trono',()=>{
  const g=conCatena(3); g('DEV=true; G.karma=-1; usaAnello(); cammina(); fino(()=>choosing)'); assert.match(g("$('choice').firstElementChild.textContent"),/ringhia/); g('choosing(1); fino(()=>!scene&&!G.oscuro)'); ok(g("R.fenrir.passo+'|'+G.mode+'|'+G.seated"),'3|play|true');
  g("usaAnello(); cammina(); fino(()=>choosing); choosing(0); fino(()=>G.mode==='end')"); ok(g('!!G.oscuro.fen.uomo'),false); ok(g("R.done+'|'+$('devCont').classList.contains('hidden')+'|'+detti.some(d=>/ecate: .*marito e moglie/.test(d))"),'true|false|true'); assert.match(g("$('yTxt').textContent"),/ha sposato Ecate/); ok(g('loadSave()'),null);
  g('devContinua(); passi(1)'); ok(g("[G.mode,R.done,G.seated,G.free,!!G.oscuro,R.fenrir.passo,G.karma,R.day].join('|')"),'play|false|true|true|false|3|-1|30'); g('G.karma=5; usaAnello(); cammina(); fino(()=>choosing)'); ok(g('!!choosing'),true);
  const h=conCatena(3); h("G.karma=-1; usaAnello(); cammina(); fino(()=>choosing); choosing(0); fino(()=>G.mode==='end'); devContinua()"); ok(h("G.mode+'|'+$('devCont').classList.contains('hidden')"),'end|true');
});
test('un matrimonio celebrato prima della missione di Fenrir non va perso quando la missione comincia',()=>{
  const g=conFenrir(); g('R.fenrir.nozze=true; R.carri.avuti=["apollo"]; for(let i=28;i<34;i++) R.inf[i]=300; fino(()=>R.fenrir.fase===1,30)'); ok(g('R.fenrir.fase+"|"+R.fenrir.nozze'),'1|true');
});

/* ---------- «Gira per i boschi» dura una settimana; il tesoro va sotto zero ---------- */
test('gira per i boschi: 7 notti, acciaio alle 24 dalla seconda, 5 ori al giorno, ritorno alle 6',()=>{
  const g=conSquadra(); g(`${coppia} R.gold=100; R.day=10; G.talked=true; R.carri.chiedi=false; R.ricordo=10; R.inf.fill(0); R.v.forEach(v=>v.tax=0); const notte=()=>{ R.h=23.9; missionTick(); const p=acciaioA(30); R.h=24; missionTick(); missionTick(); const d=acciaioA(30)-p; R.ricordo=R.day+1; newNight(); return d; }; manda(30,'acciaio')`); ok(g('R.gold+"|"+R.mis.length+"|"+fineGiro(R.mis[0])'),'95|1|17');
  ok(g('notte()'),0); ok(g('R.day+"|"+R.gold+"|"+a.stato+"|"+statoTxt(a)'),`11|90|missione|Nei boschi fino al ${g('fmtDate(17,false)')}`); g('save(); beginReign(loadSave()); a=byId(5); w=byId(6)');
  for(let i=0;i<5;i++){ const kg=g('notte()'); ok(kg>=3&&kg<=12,true); ok(g('a.stato+w.stato'),'missionemissione'); } ok(g('R.day+"|"+R.gold'),'16|65'); ok(g('notte()')>=3,true);
  ok(g('[R.day,R.h,R.gold,a.stato,w.stato,R.mis.length,w.conMaghe].join("|")'),'17|18|65|castello|castello|0|1'); ok(g('pairPts(a,w)===7*affinity(a,w)'),true);
});
test('gira per i boschi: chi dorme fino all\'alba non perde l\'acciaio di mezzanotte; nel bosco si può ancora mandare un\'altra coppia a curare',()=>{
  const g=conSquadra(); g(`${coppia} R.day=10; manda(30,'acciaio'); R.day=11; R.h=18; missionTick()`); ok(g('acciaioA(30)'),0); g('dawnTeam()'); ok(g('acciaioA(30)>=3'),true);
  g("membro(7,'maga',null,2); membro(8,'guerriero','arco'); R.gold=50; R.inf[30]=9000; sel=30; mapOpen=true; renderPanel()"); const t=g("(function f(e){ return (e.textContent||'')+[...e.children].map(f).join(' '); })($('missBox'))"); ok(/girano per i boschi/.test(t)&&/Cura il bosco/.test(t)&&!/Una settimana/.test(t),true);
});
test('il tesoro va sotto zero con le spese di ogni giorno, e alle 6 il karma scende del debito; gli acquisti no',()=>{
  const g=conSquadra(); g(`${coppia} R.v.forEach(v=>v.tax=0); R.gold=3; G.karma=100; R.day=10; manda(30,'acciaio')`); ok(g('R.gold+"|"+R.mis.length'),'-2|1'); g('R.h=18.5; newNight()'); ok(g('R.gold+"|"+G.karma'),'-7|93'); g('newNight()'); ok(g('R.gold+"|"+G.karma'),'-12|81'); ok(g('oriTxt()'),'−12 ori');
  g("updateBar(); R.pick='cavallo'; sel=2; depart()"); ok(g('!!R.trip&&R.gold'),-13); const h=conSquadra(); h(`${coppia} R.gold=1; manda(3,'ascolta')`); ok(h('R.mis.length+"|"+R.gold'),'0|1'); h('R.v.forEach(v=>v.tax=0); G.karma=50; R.gold=0; newNight()'); ok(h('G.karma'),50);
});
test('viceregina: il ritratto compare solo dove governa, e i colori di Astra tornano i suoi',()=>{
  const g=nuovoGioco(); g("sel=3; mapOpen=true; renderPanel()"); ok(g("$('vRitratto').classList.contains('hidden')"),true); g("R.lune[3]={g:{nome:'T'},m:null,dal:1}; renderPanel()"); ok(g("$('vRitratto').classList.contains('hidden')"),true);
  g("R.lune[3].m={...newWarrior('woman'),nome:'E'}; renderPanel()"); ok(g("$('vRitratto').classList.contains('hidden')+'|'+abito+'|'+trial+'|'+stoffa('#ffffff')"),'false|null|null|#ffffff');
});

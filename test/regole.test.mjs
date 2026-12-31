// node --test
import test from 'node:test';
import assert from 'node:assert/strict';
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
test('un solo capobranco per regione, che dopo la sconfitta non torna',()=>{
  const g=nuovoGioco(), n="FIELD.foes.filter(f=>f.tipo==='capo').length"; ok(g(`inCampo(0,5000); ${n}`),1); ok(g(`inCampo(28,9000); ${n}`),0);
  g("inCampo(0,5000); freeFoe(FIELD.foes.find(f=>f.tipo==='capo')); save()"); ok(g('loadSave().capi.N'),1); ok(g(`inCampo(1,9000); ${n}`),0); ok(g(`inCampo(9,9000); ${n}`),1);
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

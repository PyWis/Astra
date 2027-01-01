/* ---------- pozioni: si comprano dalle signore dei boschi e si bevono quando serve ---------- */
REGOLE.pozioni=[
  {n:'Pozione',ori:10,vita:1000,max:3,d:'Ridà 1000 di salute, fino al massimo di 1000.'},
  {n:'Elisir',ori:50,vita:2500,max:1,extra:true,d:'Porta la salute a 2500. Quella oltre 1000 non si può ripristinare.'}];
// restituisce quante pozioni ha comprato Astra; perso: karma che si perde se non compra nulla
function* shop(Z,perso=0){
  let presi=0;
  if(G.view) G.view.g=.6;
  for(;;){ const L=REGOLE.pozioni, q=askOpts(`${Z.n} vende pozioni: Astra le beve da sola se sta per morire. Nel tesoro: ${R.gold} ori`,[...L.map((p,i)=>({t:`${p.n} · ${p.ori} ori`,d:p.d+(R.poz[i]>=p.max?` Ne hai già ${R.poz[i]}: di più non puoi portarne.`:` Ne hai ${R.poz[i]} su ${p.max}.`),no:R.gold<p.ori||R.poz[i]>=p.max})),{t:'Basta così',d:perso&&!presi?`Se non compri nulla, karma −${-perso}.`:perso?'Saluta la fata.':'Saluta e riprendi il viaggio.'}]); yield q.done; const i=q.get(); if(i>=L.length) break;
    R.gold-=L[i].ori; R.poz[i]++; presi++; news(`${L[i].n} comprat${i?'o':'a'}: ne hai ${R.poz[i]}`); updateHUD(); save(); }
  if(G.view) G.view.g=.8; yield wait(.2); return presi;
}
function drink(i){
  const F=FIELD, p=REGOLE.pozioni[i]; if(!F||F.meet||P.down||talk||choosing||G.mode!=='play'||mapOpen||!R.poz[i]) return;
  const to=p.extra?p.vita:Math.min(VITA_MAX,G.vita+p.vita); if(G.vita>=to){ news(p.extra?'La salute è già al massimo dell\'elisir':'La salute è già piena'); return; }
  suono('pozione'); float(P.x,P.y-135,'+'+(to-G.vita),p.extra?'#ffd98a':'#9ff0b4'); G.vita=to; R.poz[i]--; pose(ASTRA.charge,.4); for(let k=0;k<30;k++) G.parts.push({x:P.x+rnd(-34,34),y:P.y-rnd(0,50),vx:rnd(-10,10),vy:rnd(-170,-60),g:0,t:0,d:rnd(.6,1.3),r:rnd(4,8),c:p.extra?'255,205,110':'130,255,170',a:.85}); updateHUD(); save(); updatePots();
}
// abilità passiva: al colpo mortale Astra beve da sola, prima la pozione e poi l'elisir
function salvavita(){
  const i=R.poz.findIndex(n=>n>0); if(i<0) return false; drink(i); if(G.vita<=0) return false;
  P.inv=Math.max(P.inv,1.2); G.stop=.12; G.flash=Math.max(G.flash,.4); G.rings.push({x:P.x,y:P.y-60,r:12,v:420,t:0,d:.5,flat:1});
  const n=R.poz[i]; news(`${REGOLE.pozioni[i].n} bevut${i?'o':'a'} da sol${i?'o':'a'}: Astra è salva. ${n?`Ne rest${n===1?'a':'ano'} ${n}`:'Era l\'ultim'+(i?'o':'a')}`); return true;
}
let potKey='';
function updatePots(){ const box=$('pots'), on=LOC!==HALL&&R&&R.poz&&!FIELD?.meet&&!choosing&&!P.down&&G.mode==='play', k=on?R.poz.join():''; if(k===potKey) return; potKey=k; box.classList.toggle('hidden',!on||!(R.poz[0]+R.poz[1])); if(on) [...box.children].forEach((b,i)=>{ b.classList.toggle('hidden',!R.poz[i]); b.children[2].textContent=R.poz[i]; }); }
$('pots').append(...REGOLE.pozioni.map((p,i)=>{ const b=el('button'); b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2h6M10 2v6L5 17a3.4 3.4 0 0 0 3 5h8a3.4 3.4 0 0 0 3-5l-5-9V2"/><path class="liq" d="M7.4 14.5h9.2l1.5 2.8A2.4 2.4 0 0 1 16 21H8a2.4 2.4 0 0 1-2.1-3.7z"/></svg>'; b.append(el('kbd','',i+5),el('b'),document.createTextNode(p.n)); b.setAttribute('aria-label',`Bevi ${p.n.toLowerCase()}, tasto ${i+5}`); b.addEventListener('pointerdown',e=>{ e.preventDefault(); drink(i); }); b.addEventListener('click',e=>{ if(e.detail===0) drink(i); }); return b; }));

/* =========================================================
   MUSICA — brani originali suonati dal browser, senza file audio.
   Ogni brano è scritto in gradi della scala: "0:2 1 r:2" = grado 0 lungo due ottavi, grado 1 lungo uno, due ottavi di pausa.
   Per aggiungere un brano basta una nuova voce in BRANI; Musica.segui() sceglie quale suonare.
   ========================================================= */
const BRANI={
  // il castello e la copertina: solenne, re dorico
  castello:{n:'La sala del trono',ott:.44,batt:8,base:50,scala:[0,2,3,5,7,9,10],forma:'AB',vol:1,
    mel:{s:'viella',o:1,g:.5,A:'0:3 1 2:2 4:2 3:3 2 1:4 2:3 3 4:2 6:2 4:8 7:3 6 4:2 5:2 4:3 3 2:4 1:2 2:2 3:2 1:2 0:8',B:'4:4 7:4 8:3 7 6:4 5:2 6:2 7:2 5:2 4:8 3:2 4:2 5:2 3:2 2:4 4:4 1:3 2 1:2 -1:2 0:8'},
    acc:{A:[0,3,2,0,0,2,6,0],B:[0,4,3,0,3,2,6,0]},pad:'coro',arp:[0,2,4,7,4,2,4,2],campana:16,tam:'x.......'},
  // terre norrene: lira ad arco, bordone e tamburo lento
  N:{n:'Vento del nord',ott:.36,batt:8,base:45,scala:[0,2,3,5,7,8,10],forma:'AAB',vol:1,
    mel:{s:'viella',o:1,g:.55,A:'0:2 0 2 3:2 2:2 4:4 3:2 2:2 0:2 0 2 3:2 4:2 6:3 4 4:4 7:2 6 4 3:2 4:2 2:4 0:4 -1:2 0 2 3:2 1:2 0:8',B:'4:2 4 6 7:4 8:2 7 6 4:4 4:2 3 2 3:4 2:2 0 -1 0:4 7:2 6 4 3:2 2:2 3:2 2:2 0:4 -1:2 1:2 -1:2 1:2 0:8'},
    bordone:[0,4],arp:[0,null,4,null,0,null,4,2],arpVol:.6,tam:'X..x..x.',basso:-1},
  // terre inglesi: flauto e liuto, danza in sei
  NE:{n:'La danza dei biancospini',ott:.25,batt:6,base:55,scala:[0,2,3,5,7,9,10],forma:'AABA',vol:1,
    mel:{s:'flauto',o:1,g:.5,A:'4:2 5 4 3 2 1:2 2 3:3 4:2 5 7:2 6 4:6 7:2 6 5 4 3 4:2 2 1:3 0:2 1 2 1 -1 0:6',B:'7:2 8 9:2 7 8:2 7 5:3 7:2 5 4 2 4 5:6 4:2 5 4 3 2 1:2 2 3 2 1 0:2 1 -1 0 1 0:6'},
    acc:{A:[0,6,0,0,3,0,6,0],B:[0,6,2,3,0,6,6,0]},arp:[0,4,7,2,7,4],basso:-1,tam:'x..x..',tb:'..x..x'},
  // terre tedesche: ciaramella, passo di canto dei Minnesänger
  E:{n:'Il canto del falco',ott:.33,batt:8,base:52,scala:[0,1,3,5,7,8,10],forma:'AAB',vol:1,
    mel:{s:'ancia',o:1,g:.42,A:'0:4 3:2 4:2 5:2 4:2 3:4 4:3 5 6:2 4:2 3:8 2:4 3:2 4:2 3:2 2:2 1:4 2:2 3 2 1:2 2:2 0:8',B:'7:4 6:2 5:2 6:2 5:2 4:4 5:3 4 3:2 2:2 4:8 3:2 4:2 5:2 3:2 2:2 3:2 1:4 2:2 1:2 1:2 -1:2 0:8'},
    acc:{A:[0,3,2,3,0,6,1,0],B:[0,3,3,2,3,6,1,0]},pad:'organo',arp:[0,null,4,null,2,null,4,null],basso:-1,tam:'X...x.x.'},
  // terre italiane: saltarello per liuto e tamburello
  S:{n:'Saltarello della luna',ott:.19,batt:6,base:50,scala:[0,2,4,5,7,9,10],forma:'AABBA',vol:.75,
    mel:{s:'liuto',o:1,g:.8,A:'0 2 4 4:2 5 4 3 2 1:3 2 3 4 5 4 3 4:3 1:3 0 2 4 4:2 5 7 6 5 4:3 5 4 3 2 1 -1 0:6',B:'7:2 7 8 7 6 7:2 5 4:3 6:2 6 7 6 5 6:2 4 2:3 5 4 3 4:2 2 3 2 1 2:2 0 1 2 3 2 1 -1 0:6'},
    raddoppio:'flauto',acc:{A:[0,0,3,4,0,3,6,0],B:[0,0,6,2,3,0,6,0]},arp:[0,null,4,2,null,4],basso:-1,tam:'X..x..',tb:'x.xx.x'},
  // terre spagnole: frigio di dominante, corde pizzicate e palmi
  SO:{n:'La torre negra',ott:.27,batt:8,base:50,scala:[0,1,4,5,7,8,10],forma:'AAB',vol:.75,
    mel:{s:'liuto',o:1,g:.85,A:'0:2 1 2 1:2 0:2 2 3 4:2 3 2 1:2 2:3 3 4:2 5:2 4:8 5:2 4 3 4:2 2:2 3:2 2 1 2:4 1 2 3 2 1 0 1 -1 0:8',B:'4:2 5 4 3:2 4:2 6:2 5 4 5:4 7:3 6 5 4 5:2 4:8 4 5 4 3 2:4 3 4 3 2 1:4 2 1 0 1 2 1 -1 1 0:8'},
    raddoppio:'viella',bordone:[0,4],arp:[0,null,null,4,null,null,7,4],arpVol:.5,basso:-1,tam:'X..x..x.',tb:'..x..x.x'},
  // terre francesi: ghironda, estampie in tre
  O:{n:'Estampie di Clairval',ott:.25,batt:6,base:53,scala:[0,2,3,5,7,9,10],forma:'AABB',vol:.75,
    mel:{s:'ghironda',o:1,g:.42,A:'0:2 1 2 3:2 4:3 3 2:2 3:2 4 5 4:2 2:6 0:2 1 2 3:2 4:2 6:2 4:2 3 2 1 2 1 -1 0:6',B:'7:3 6 5:2 6:2 4:4 5:3 4 3:2 4:6 4:2 5 4 3:2 2:2 3 2 1:2 0 1 2 1 0 -1 0:6'},
    bordone:[0,4],arp:[0,null,4,null,7,null],basso:0,tam:'X.x.x.',tb:'...x.x'},
  // i boschi: rado, campane lontane, vento e un ululato
  bosco:{n:'Sotto gli alberi',ott:.5,batt:8,base:45,scala:[0,1,3,5,6,8,10],forma:'AB',vol:1,
    mel:{s:'campana',o:2,g:.4,A:'0:3 4:5 r:4 6:4 5:3 4:5 r:8 1:3 5:5 r:4 4:4 2:3 1:5 r:8',B:'r:4 0:4 r:8 4:3 5:5 r:8 6:3 4:5 r:8 2:4 1:4 r:8'},
    contro:{s:'flauto',o:1,g:.3,A:'r:16 7:4 6:2 4:2 5:8 r:16 4:4 3:2 1:2 0:8',B:'0:4 1:2 3:2 4:8 r:16 6:4 5:2 4:2 3:4 1:4 r:8 0:8'},
    bordone:[0],vento:true,ululati:[40,104],tam:'x...............'}};

const Musica=(()=>{
  const CH='astra1351-musica', midi=n=>440*2**((n-69)/12);
  let ac=null, master=null, bus=null, quale=null, eventi=null, inizio=0, pros=0, giro=0, abbassata=false, accesa=true;
  try{ accesa=localStorage.getItem(CH)!=='no'; }catch(_){}
  const nota=(B,g)=>{ const n=B.scala.length; return B.base+B.scala[((g%n)+n)%n]+12*Math.floor(g/n); };
  // dalla partitura alla lista di eventi {t, durata, strumento, frequenza, forza}
  function componi(id){
    const B=BRANI[id], E=[]; let t0=0; const voce=(V,parte,t)=>{ if(!V) return 0; let q=t; for(const s of V[parte].split(' ')){ const [g,d]=s.split(':'), l=+(d||1); if(g!=='r') E.push({t:q*B.ott,d:l*B.ott,s:V.s,f:midi(nota(B,+g)+12*V.o),g:V.g}); q+=l; } return q-t; };
    [...B.forma].forEach((p,ip)=>{
      const n0=E.length, len=voce(B.mel,p,t0); if(B.raddoppio&&ip) for(const e of E.slice(n0)) E.push({...e,s:B.raddoppio,g:e.g*.4}); voce(B.contro,p,t0);
      for(let b=0;b*B.batt<len;b++){ const t=t0+b*B.batt, r=B.acc?B.acc[p][b%B.acc[p].length]:0, basso=r>3?r-7:r;
        if(B.pad) for(const q of [0,2,4]) E.push({t:t*B.ott,d:B.batt*B.ott*1.02,s:B.pad,f:midi(nota(B,basso+q)),g:.17});
        if(B.arp) B.arp.forEach((q,i)=>{ if(q!==null) E.push({t:(t+i)*B.ott,d:B.ott*3,s:'liuto',f:midi(nota(B,basso+q)),g:(i?.26:.36)*(B.arpVol||1)}); });
        if(B.basso!==undefined) E.push({t:t*B.ott,d:B.batt*B.ott,s:'liuto',f:midi(nota(B,basso)+12*B.basso),g:.5});
        if(B.bordone) for(const q of B.bordone) E.push({t:t*B.ott,d:B.batt*B.ott*1.1,s:'bordone',f:midi(nota(B,q)),g:.16});
      }
      for(const [k,s] of [['tam','tamburo'],['tb','tamburello']]) if(B[k]) for(let i=0;i<len;i++){ const c=B[k][i%B[k].length]; if(c!=='.') E.push({t:(t0+i)*B.ott,d:.3,s,f:0,g:c==='X'?.75:.42}); }
      if(B.campana) for(let i=0;i<len;i+=B.campana) E.push({t:(t0+i)*B.ott,d:3,s:'campana',f:midi(B.base),g:.16});
      t0+=len; });
    if(B.vento) for(let i=0;i<t0;i+=16) E.push({t:i*B.ott,d:16*B.ott,s:'vento',f:360+hash(i,3)*260,g:.2});
    for(const u of B.ululati||[]) E.push({t:u*B.ott,d:3.4,s:'ululato',f:330,g:.09});
    E.sort((a,b)=>a.t-b.t); return {E,dur:t0*B.ott};
  }

  /* strumenti */
  const mem=new WeakMap(), memo=(c,k,fn)=>{ let m=mem.get(c); if(!m) mem.set(c,m={}); return m[k]||(m[k]=fn()); };
  const rumore=c=>memo(c,'rumore',()=>{ const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; return b; });
  // corda pizzicata: algoritmo di Karplus-Strong, calcolato una volta per nota
  const corda=(c,f)=>memo(c,'c'+f.toFixed(1),()=>{ const R0=c.sampleRate, n=Math.max(2,Math.round(R0/f-.5)), b=c.createBuffer(1,Math.floor(R0*2),R0), d=b.getChannelData(0), k=Math.pow(.001,1/(f*Math.min(2.6,520/f+.7))); let p=0; for(let i=0;i<n;i++){ const w=Math.random()*2-1; p=p*.45+w*.55; d[i]=p; } for(let i=n;i<d.length;i++) d[i]=k*.5*(d[i-n]+d[i-n+(i>n?-1:0)]); let m=0; for(const v of d) m=Math.max(m,Math.abs(v)); for(let i=0;i<d.length;i++) d[i]=d[i]/m*Math.min(1,(d.length-i)/2000); return b; });
  function inviluppo(c,out,t,d,g,att,ril){ const a=c.createGain(); a.gain.setValueAtTime(0,t); a.gain.linearRampToValueAtTime(g,t+Math.min(att,d*.5)); a.gain.setValueAtTime(g,Math.max(t+Math.min(att,d*.5),t+d-ril*.4)); a.gain.linearRampToValueAtTime(0,t+d+ril*.6); a.connect(out); return a; }
  function osc(c,tipo,f,t,fine,dest,det=0,vib=0){ const o=c.createOscillator(); o.type=tipo; o.frequency.value=f; o.detune.value=det; if(vib){ const l=c.createOscillator(), q=c.createGain(); l.frequency.value=5.1; q.gain.setValueAtTime(0,t); q.gain.linearRampToValueAtTime(vib,t+.45); l.connect(q); q.connect(o.detune); l.start(t); l.stop(fine); } o.connect(dest); o.start(t); o.stop(fine); return o; }
  function filtro(c,tipo,f,q,dest){ const b=c.createBiquadFilter(); b.type=tipo; b.frequency.value=f; b.Q.value=q; b.connect(dest); return b; }
  const STR={
    liuto(c,o,e,t){ const s=c.createBufferSource(), a=c.createGain(); s.buffer=corda(c,e.f); a.gain.value=e.g; s.connect(a); a.connect(o); s.start(t); },
    flauto(c,o,e,t){ const f=t+e.d+.15, a=inviluppo(c,o,t,e.d,e.g*.55,.07,.12); osc(c,'sine',e.f,t,f,a,0,14); const b=c.createGain(); b.gain.value=.22; b.connect(a); osc(c,'triangle',e.f*2,t,f,b,0,14); const n=c.createBufferSource(); n.buffer=rumore(c); n.loop=true; const q=c.createGain(); q.gain.value=.05; q.connect(a); n.connect(filtro(c,'bandpass',e.f*2,2,q)); n.start(t); n.stop(f); },
    viella(c,o,e,t){ const f=t+e.d+.2, a=inviluppo(c,o,t,e.d,e.g*.34,.09,.16), b=filtro(c,'lowpass',Math.min(3200,e.f*4.5),.8,a); osc(c,'sawtooth',e.f,t,f,b,-5,11); osc(c,'sawtooth',e.f,t,f,b,6,9); },
    ghironda(c,o,e,t){ const f=t+e.d+.1, a=inviluppo(c,o,t,e.d,e.g*.3,.03,.06), b=filtro(c,'peaking',1500,1.4,filtro(c,'lowpass',3600,.6,a)); b.gain.value=8; osc(c,'sawtooth',e.f,t,f,b,-7,7); osc(c,'square',e.f,t,f,b,5,7); },
    ancia(c,o,e,t){ const f=t+e.d+.12, a=inviluppo(c,o,t,e.d,e.g*.42,.05,.09), b=filtro(c,'peaking',1150,1.6,filtro(c,'lowpass',3000,.7,a)); b.gain.value=9; const q=c.createGain(); q.gain.value=.5; q.connect(b); osc(c,'square',e.f,t,f,q,0,12); osc(c,'sawtooth',e.f,t,f,q,4,12); },
    organo(c,o,e,t){ const f=t+e.d+.5, a=inviluppo(c,o,t,e.d,e.g*.5,.15,.4); for(const [k,g] of [[1,1],[2,.5],[3,.18],[4,.12]]){ const q=c.createGain(); q.gain.value=g; q.connect(a); osc(c,'sine',e.f*k,t,f,q,k); } },
    coro(c,o,e,t){ const f=t+e.d+1, a=inviluppo(c,o,t,e.d,e.g*1.5,.7,.9), q=c.createGain(); q.gain.value=.5; for(const [h,g] of [[480,1],[860,.6],[2500,.14]]){ const v=c.createGain(); v.gain.value=g; v.connect(a); q.connect(filtro(c,'bandpass',h,4,v)); } for(const d of [-9,0,8]) osc(c,'sawtooth',e.f,t,f,q,d,10); },
    bordone(c,o,e,t){ const f=t+e.d+.5, a=inviluppo(c,o,t,e.d,e.g*.8,.3,.5), b=filtro(c,'lowpass',620,.7,a); osc(c,'sawtooth',e.f,t,f,b,-4); osc(c,'sawtooth',e.f/2,t,f,b,3); },
    campana(c,o,e,t){ for(const [k,g,d] of [[1,1,3.4],[2.01,.55,2.4],[2.76,.36,1.7],[4.1,.2,1],[5.4,.12,.6]]){ const a=c.createGain(); a.gain.setValueAtTime(0,t); a.gain.linearRampToValueAtTime(e.g*g*.5,t+.006); a.gain.exponentialRampToValueAtTime(.0001,t+d); a.connect(o); osc(c,'sine',e.f*k,t,t+d,a); } },
    tamburo(c,o,e,t){ const a=c.createGain(); a.gain.setValueAtTime(e.g,t); a.gain.exponentialRampToValueAtTime(.001,t+.42); a.connect(o); const s=osc(c,'sine',120,t,t+.45,a); s.frequency.setValueAtTime(125,t); s.frequency.exponentialRampToValueAtTime(56,t+.13); },
    tamburello(c,o,e,t){ const s=c.createBufferSource(), a=c.createGain(); s.buffer=rumore(c); a.gain.setValueAtTime(e.g*.3,t); a.gain.exponentialRampToValueAtTime(.001,t+.11); a.connect(o); s.connect(filtro(c,'highpass',5200,.7,a)); s.start(t,hash(t,1)); s.stop(t+.13); },
    vento(c,o,e,t){ const f=t+e.d+2, a=inviluppo(c,o,t,e.d,e.g,2.6,3), b=filtro(c,'bandpass',e.f,1.6,a), s=c.createBufferSource(); s.buffer=rumore(c); s.loop=true; b.frequency.setValueAtTime(e.f,t); b.frequency.linearRampToValueAtTime(e.f*1.7,t+e.d*.5); b.frequency.linearRampToValueAtTime(e.f*.8,t+e.d); s.connect(b); s.start(t); s.stop(f); },
    ululato(c,o,e,t){ const a=inviluppo(c,o,t,e.d,e.g,.5,1.4), b=filtro(c,'lowpass',1100,.8,a), s=osc(c,'triangle',e.f,t,t+e.d+1,b,0,16); s.frequency.setValueAtTime(e.f*.72,t); s.frequency.exponentialRampToValueAtTime(e.f*1.35,t+.9); s.frequency.setValueAtTime(e.f*1.35,t+1.9); s.frequency.exponentialRampToValueAtTime(e.f*.85,t+e.d+.6); }};

  // uscita con un'eco da sala di pietra
  function uscita(c){ const m=c.createGain(), cp=c.createDynamicsCompressor(), rv=c.createConvolver(), w=c.createGain(), n=Math.floor(c.sampleRate*2.4), b=c.createBuffer(2,n,c.sampleRate); for(let q=0;q<2;q++){ const d=b.getChannelData(q); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.8); } rv.buffer=b; w.gain.value=.32; cp.threshold.value=-14; cp.ratio.value=5; m.connect(cp); m.connect(rv); rv.connect(w); w.connect(cp); cp.connect(c.destination); return m; }
  const suona=(c,o,e,t)=>STR[e.s](c,o,e,t);

  const volume=()=>!accesa?0:abbassata?.16:.5;
  function regola(){ if(master) master.gain.setTargetAtTime(volume(),ac.currentTime,.25); etichette(); }
  function etichette(){ for(const b of document.querySelectorAll('.musicaBtn')) b.textContent=accesa?'Musica: sì':'Musica: no'; }
  function avvia(id){
    if(bus){ const v=bus; v.gain.setTargetAtTime(0,ac.currentTime,.5); setTimeout(()=>v.disconnect(),4000); }
    quale=id; eventi=componi(id); bus=ac.createGain(); bus.gain.value=BRANI[id].vol; bus.connect(master); inizio=ac.currentTime+.25; pros=0; giro=0;
  }
  function programma(){ // prepara poco alla volta le note del prossimo secondo
    if(!ac||ac.state!=='running'||!eventi||!accesa) return; const fino=ac.currentTime+1;
    for(let k=0;k<400;k++){ const e=eventi.E[pros], t=inizio+giro*eventi.dur+e.t; if(t>fino) return; if(t>ac.currentTime-.05) suona(ac,bus,e,Math.max(t,ac.currentTime)); if(++pros>=eventi.E.length){ pros=0; giro++; } }
  }
  function sblocca(){ // i browser permettono l'audio solo dopo un gesto
    if(!ac){ const C=window.AudioContext||window.webkitAudioContext; if(!C) return; ac=new C(); master=uscita(ac); master.gain.value=volume(); setInterval(programma,200); }
    if(ac.state!=='running'&&!document.hidden) ac.resume().catch(()=>{});
  }
  const daSuonare=()=>!G||LOC===HALL?'castello':LOC.kind==='forest'?'bosco':LOC.p.r;
  return {
    componi, daSuonare, etichette, sblocca, get ac(){ return ac; }, get quale(){ return quale; }, get accesa(){ return accesa; },
    segui(){ if(!ac) return; const id=daSuonare(), b=!!G&&G.mode==='pause'; if(b!==abbassata){ abbassata=b; regola(); } if(id!==quale) avvia(id); },
    alterna(){ accesa=!accesa; try{ localStorage.setItem(CH,accesa?'si':'no'); }catch(_){} if(accesa&&eventi){ inizio=ac.currentTime+.2; pros=0; giro=0; } regola(); },
    dorme(si){ if(!ac) return; if(si) ac.suspend(); else ac.resume().catch(()=>{}); },
    async registra(id,sec,hz=44100){ const c=new OfflineAudioContext(2,sec*hz,hz), o=uscita(c), {E,dur}=componi(id); o.gain.value=.5*BRANI[id].vol; for(let g=0;g*dur<sec;g++) for(const e of E) if(g*dur+e.t<sec) suona(c,o,e,g*dur+e.t); return c.startRendering(); }
  };
})();

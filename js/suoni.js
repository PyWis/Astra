/* =========================================================
   EFFETTI SONORI — generati dal browser, senza file audio.
   Ogni suono è una lista di strati: [tipo, frequenza iniziale, finale, durata, forza, ritardo, risonanza]
   tipo: sine · triangle · sawtooth · square, oppure un rumore filtrato: lowpass · bandpass · highpass
   suono('nome',x): x è il punto del mondo da cui arriva, per sentirlo a destra o a sinistra
   ========================================================= */
const SUONI={
  // Astra
  passo:[['lowpass',420,180,.07,.96]], salto:[['bandpass',500,1100,.16,.64,0,1]], atterra:[['lowpass',300,90,.14,1.80]],
  schivata:[['bandpass',900,2600,.2,1.19,0,1.2]], para:[['bandpass',1500,900,.1,1.00,0,2]], parata:[['triangle',1900,1850,.5,.22],['triangle',2850,2800,.35,.13],['highpass',4000,3000,.06,.35]],
  ferita:[['sawtooth',190,85,.2,.40],['lowpass',900,200,.16,1.00]], caduta:[['sine',150,45,.9,.45],['lowpass',500,80,.8,.4]],
  // magie
  sfera:[['sine',620,1150,.2,.38],['bandpass',1400,3000,.18,.30,0,2]], cerchio:[['sine',110,60,.6,.5],['triangle',330,880,.5,.18],['bandpass',500,2200,.55,.3,0,1]], tiro:[['sawtooth',900,160,.4,.17],['bandpass',3200,500,.42,.45,0,.8],['sine',95,45,.4,.45]],
  cura:[['sine',523,523,.5,.15],['sine',659,659,.5,.15,.09],['sine',784,784,.7,.15,.18]],
  sferaOscura:[['sawtooth',240,95,.32,.15],['sine',420,190,.3,.22]], cerchioOscuro:[['sawtooth',58,40,1.4,.28],['sine',87,55,1.4,.5],['bandpass',250,1200,1.1,.3,0,3]], battito:[['sine',72,42,.3,.42]], raggioOscuro:[['sawtooth',420,48,.75,.3],['bandpass',1600,180,.75,.6,0,.8],['sine',68,32,.8,.6]],
  carica:[['sine',180,520,.9,.1],['triangle',90,260,.9,.09]], pronto:[['sine',1050,1050,.3,.18],['sine',1575,1575,.35,.1,.05]], luce:[['sine',392,392,1.2,.15],['sine',523,523,1.2,.15,.08],['sine',659,659,1.3,.15,.16],['sine',1046,1046,1.5,.12,.24],['highpass',5000,8000,.9,.07]], riflesso:[['square',300,130,.16,.30]],
  // mannari
  colpo:[['lowpass',1300,220,.12,.95],['sine',165,70,.13,.61]], ringhio:[['sawtooth',88,62,.55,.41],['lowpass',480,240,.55,.77,0,4]], cucciolo:[['triangle',720,1150,.09,.17],['triangle',900,620,.11,.15,.1]],
  libera:[['sine',440,900,.3,.26],['highpass',3000,6000,.25,.12]], ululato:[['triangle',250,470,.8,.22],['triangle',470,455,.9,.22,.75],['triangle',455,270,.8,.18,1.6]], lontano:[['sine',260,430,.8,.09],['sine',430,415,.9,.09,.75],['sine',415,260,.9,.07,1.6]],
  schianto:[['sine',100,32,.55,.7],['lowpass',700,90,.5,.75]], lancio:[['bandpass',700,1300,.18,.99,0,1.5]],
  // la missione di Fenrir
  tuono:[['highpass',3200,900,.16,.6],['lowpass',900,60,1.5,1.5,.04],['lowpass',260,40,2.6,1.6,.3],['sine',58,28,2.2,.6,.1]],vino:[['sine',300,640,.1,.2],['sine',340,720,.1,.2,.16],['sine',260,560,.14,.2,.34]],
  // regno
  vittoria:[['triangle',392,392,.28,.18],['triangle',523,523,.28,.18,.15],['triangle',659,659,.28,.18,.3],['triangle',784,784,.9,.2,.45],['sine',196,196,1.2,.2,.45]],
  monete:[['triangle',2300,2300,.13,.16],['triangle',3100,3100,.18,.16,.07],['triangle',2700,2700,.2,.13,.15]], karmaSu:[['sine',587,587,.5,.12],['sine',880,880,.8,.12,.12]], karmaGiu:[['sine',330,311,.5,.15],['sine',220,196,.9,.15,.14]],
  pozione:[['sine',300,640,.1,.2],['sine',340,720,.1,.2,.13],['sine',400,900,.14,.2,.26]], fata:[['sine',1318,1318,.7,.09],['sine',1568,1568,.7,.09,.1],['sine',2093,2093,1,.09,.2],['sine',2637,2637,1.2,.06,.32]],
  alba:[['sine',392,392,2.2,.15],['sine',784,784,1.4,.07],['sine',1082,1082,.9,.04]], clic:[['triangle',1100,800,.05,.22]], vetro:[['highpass',2600,6500,.6,.5],['triangle',3400,2100,.35,.12],['triangle',4300,2900,.4,.1,.07]], porta:[['sine',85,40,.5,.6],['lowpass',500,100,.35,.5]],
  fine:[['sine',220,220,1.2,.2],['sine',207,207,1.2,.2,.5],['sine',147,147,2.2,.25,1]]};
// quanti secondi devono passare prima di risentire lo stesso suono
const PAUSE={colpo:.05,libera:.07,ringhio:.35,cucciolo:.25,passo:.12,monete:.3,ferita:.08,riflesso:.1,clic:.04,ululato:2,lontano:3};
const Suoni=(()=>{
  const CH='astra1351-suoni', quando={}; let accesi=true, uscita=null, di=null, rumore=null, ori=null, regno=null, strada=0;
  try{ accesi=localStorage.getItem(CH)!=='no'; }catch(_){}
  function prepara(c){ const m=c.createGain(), k=c.createDynamicsCompressor(); m.gain.value=.75; k.threshold.value=-16; k.ratio.value=6; m.connect(k); k.connect(c.destination); const n=c.createBuffer(1,c.sampleRate*2,c.sampleRate), d=n.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; return {m,n}; }
  function strato(c,o,n,t,[tipo,f0,f1,d,g,dopo=0,q=.7],tono){
    const a=c.createGain(), s=t+dopo, pass=/pass$/.test(tipo); let v;
    if(pass){ v=c.createBufferSource(); v.buffer=n; v.loop=true; const b=c.createBiquadFilter(); b.type=tipo; b.Q.value=q; b.frequency.setValueAtTime(f0*tono,s); b.frequency.exponentialRampToValueAtTime(f1*tono,s+d); v.connect(b); b.connect(a); }
    else { v=c.createOscillator(); v.type=tipo; v.frequency.setValueAtTime(f0*tono,s); v.frequency.exponentialRampToValueAtTime(f1*tono,s+d); v.connect(a); }
    a.gain.setValueAtTime(0,s); a.gain.linearRampToValueAtTime(g,s+Math.min(.012+d*.06,d*.3)); a.gain.exponentialRampToValueAtTime(.0008,s+d); a.connect(o); v.start(s,pass?Math.random():undefined); v.stop(s+d+.02);
  }
  function suona(nome,x){
    const c=Musica.ac; if(!accesi||!c||c.state!=='running'||!SUONI[nome]) return; const t=c.currentTime; if(t-(quando[nome]??-9)<(PAUSE[nome]||.02)) return; quando[nome]=t;
    if(di!==c){ di=c; const p=prepara(c); uscita=p.m; rumore=p.n; }
    let o=uscita; if(x!==undefined&&G&&P){ const d=x-G.cam.x, a=c.createGain(); a.gain.value=1/(1+Math.max(0,Math.abs(d)-300)/500); if(c.createStereoPanner){ const p=c.createStereoPanner(); p.pan.value=clamp(d/900,-.85,.85); a.connect(p); p.connect(uscita); } else a.connect(uscita); o=a; }
    const tono=/^(passo|colpo|sfera|ringhio|cucciolo|libera|ferita)/.test(nome)?rnd(.92,1.08):1; for(const s of SUONI[nome]) strato(c,o,rumore,t,s,tono);
  }
  const etichette=()=>{ for(const b of document.querySelectorAll('.suoniBtn')) b.textContent=accesi?'Suoni: sì':'Suoni: no'; };
  return {
    suona, etichette, get accesi(){ return accesi; },
    alterna(){ accesi=!accesi; try{ localStorage.setItem(CH,accesi?'si':'no'); }catch(_){} etichette(); suona('clic'); },
    // a ogni fotogramma: i passi di Astra e le monete del tesoro
    segui(dt){ if(!G||!R) return; if(regno!==R||!R.on){ regno=R; ori=R.gold; } else if(R.gold!==ori){ ori=R.gold; suona('monete'); }
      if(P.ground&&!G.seated&&Math.abs(P.vx)>60&&!(P.dash>0)){ strada+=Math.abs(P.vx)*dt; if(strada>98){ strada=0; suona('passo'); } } },
    async registra(nome){ const c=new OfflineAudioContext(1,44100*3.5,44100), p=prepara(c); for(const s of SUONI[nome]) strato(c,p.m,p.n,0,s,1); return c.startRendering(); }
  };
})();
function suono(nome,x){ Suoni.suona(nome,x); }
document.addEventListener('click',e=>{ if(e.target.closest?.('button')) suono('clic'); });
document.querySelectorAll('.suoniBtn').forEach(b=>b.onclick=()=>{ b.blur(); Suoni.alterna(); }); Suoni.etichette();

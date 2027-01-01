/* =========================================================
   ACCESSO DEV — per provare il gioco senza ricominciare da capo
   Il pulsante, poco visibile, è nella copertina: la partita è normale, ma se Astra muore,
   o se Fenrir le morde la mano,
   la schermata di game over mostra di nuovo «Accesso dev» e lo stesso regno continua dal castello.
   Dopo il morso si torna sul trono, prima dell'ultimo viaggio nel castello oscuro.
   Vale solo per questi due casi: la rivolta e la fine dell'anno restano game over. DEV si salva con il regno.
   ========================================================= */
let DEV=false;
function devContinua(){
  if(!DEV||!R||!R.done||G.mode!=='end'||!['morte','fenrir'].includes(R.come)) return;
  runScene(null); if(R.loc!==HOME) R.inf[R.loc]+=leftPoints(); FIELD=null; G.oscuro=null; G.fata=false; G.diana=null; P.auto=null;   // i mannari rimasti restano dove sono
  Object.assign(R,{done:false,loc:HOME,mount:null,due:null,saved:[],battaglia:null,trip:null}); G.vita=VITA_MAX;
  teamHome(); R.carri.chiedi=true; onThrone(); Object.assign(G,{mode:'play',free:true,slow:1,stop:0,shake:0,t:0}); Object.assign(P,{inv:1,hitT:0});
  $('year').classList.add('hidden'); for(const i of ['hud','pauseBtn']) $(i).classList.remove('hidden'); $('touch').classList.toggle('hidden',!IS_TOUCH);
  sel=today()<=28?today()-1:0; actKey=null; seatUI(); updateHUD(); save(); document.activeElement?.blur(); news('Accesso dev: Astra è di nuovo sul trono');
}
$('devBtn').onclick=()=>{ $('devBtn').blur(); entra(true); };
$('devCont').onclick=devContinua;

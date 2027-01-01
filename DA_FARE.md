# Astra 1351: cose da fare

Modifiche decise e rimandate. Quando una è pronta, si toglie da qui.

## 1. Fase 3 del gioco

**Dobbiamo realizzare la fase 3 del gioco.** Le fasi attuali sono la sala del trono e il regno.

- Oggi i 366 giorni, dal 13 marzo 1351 al 13 marzo 1352, finiscono con un **game over**, o con una chiusura positiva se Astra ha tutti e sei i collari. La fase 3 dovrà decidere che cosa succede dopo, o come si evita quella fine.
- La fase 3 conterrà anche gli **eventi narrativi**: il ritorno del re, i processi, la peste, i tradimenti, le richieste dei villaggi, e più peso alla scelta iniziale nella sala del trono.
- Nel codice la fine del regno passa tutta da `endReign('anno' | 'morte' | 'rivolta')`, in `js/regno.js`.

### Già nel gioco: l'officina (`js/officina.js`)

Le regole sono nel README. Scelte fatte durante lo sviluppo, da cambiare se non convincono:

- Ogni gruppo di tre fabbri costruisce una sola opera. Più gruppi possono lavorare insieme. I fabbri non entrano nella compagnia e non occupano posti.
- Le monete si cambiano in rapporto ai punti abbattuti in quella visita: una ogni 2000. Lo scambio avviene quando appare la signora del bosco.
- L'obelisco si installa anche con i mannari in giro, uno per villaggio. Comincia dall'alba successiva e dopo 7 albe si spegne.
- L'armatura vale dalla notte dopo quella in cui Astra la indossa. I guerrieri della compagnia si feriscono lo stesso.

### Già nel gioco: i tre carri (`js/carri.js`)

Le regole sono nel README. Scelte fatte durante lo sviluppo, da cambiare se non convincono:

- La proposta arriva dopo il finale provvisorio dei collari. Una sola missione alla volta, e una missione accettata non si annulla.
- Freya: contano solo i boschi liberati dopo aver accettato, e sulla mappa sono segnati.
- Apollo: i villaggi del regno della Luna sono esclusi. Non si riparte finché il villaggio non è libero, e il furto prende il posto del compenso e del reclutamento.
- Babieca: arriva con le proposte della luna piena. La maga sceglie, fra i villaggi con almeno 5000 punti, quello che ne ha meno; se scende sotto i 5000, all'alba ne indica un altro. La maga non sale di livello. Dopo lo scambio restano il compenso e il reclutamento.
- Dagda: un mannaro di livello 2 sconfitto finisce in catene invece di tornare umano. I capibranco e i boschi non contano.

### Già nel gioco: la prima missione di Fenrir (`js/fenrir.js`)

Le regole sono nel README. Scelte fatte durante lo sviluppo, da cambiare se non convincono:

- La missione parte da sola appena Astra ha un carro speciale e non ha altre missioni speciali in corso. Finché dura, le maghe non propongono altri carri. L'ordine non si può rifiutare.
- Il villaggio dell'anello è il più lontano dal bosco fra quelli con al massimo il 25% di ribelli, esclusi quelli del regno della Luna.
- Il carico occupa 500 kg sul carro: Freya va a 10 km/h e sul carro del Dagda non resta posto.
- Quando Ecate ricaccia Astra, il sacrificio dell'acciaio si può rifiutare: il giorno si perde lo stesso, ma senza karma.
- I bicchieri di vino si sommano (+20% ciascuno sulla crescita di partenza), non scadono e non toccano i boschi.
- Il karma a 0 conta come positivo, come nella storia della mano. Nel castello oscuro il tempo è fermo.

### Già nel gioco: famiglie e Diana (`js/famiglie.js`, `js/diana.js`)

Le regole sono nel README. Scelte fatte durante lo sviluppo, da cambiare se non convincono:

- La casa la sceglie il gioco: il villaggio della maga, poi quello del guerriero, poi uno delle loro terre. Gli sposi restano disponibili per missioni e battaglie, e partono dal castello.
- Una coppia che governa un villaggio parte subito, non costa nulla e non torna. Il villaggio diventa la sua casa: se ci vive un'altra famiglia, si scambiano.
- Togliere un guerriero fisso senza sostituirlo richiede un posto libero fra gli 8 di Astra.
- Se una coppia viene congedata, il suo cognome e la sua casa tornano liberi.
- Se il primo matrimonio arriva prima della fine della prima missione di Fenrir, Diana aspetta.

### Già nel gioco: la catena della fiducia (`js/catena.js`)

Le regole sono nel README. Scelte fatte durante lo sviluppo, da cambiare se non convincono:

- La moneta data per un anello non vale karma e non richiede i 2000 punti mannari abbattuti.
- Per unire gli anelli i tre fabbri usano 30 kg di acciaio invisibile, più i soliti 30 ori e 3 giorni.
- Prima di mettere la mano si può rinunciare e riprovare un'altra notte. Il karma negativo si riconosce dal ringhio.
- Ecate non c'è durante le ultime due visite. Dopo le nozze l'anello non si usa più.
- Fenrir diventa un guerriero al momento delle nozze con Astra. Se sposa Ecate resta lupo.

### Già nel gioco: Fenrir in battaglia (`js/sposo.js`)

Le regole sono nel README, i numeri in `REGOLE.sposo`. Decisi: 2000 di vita, attacco doppio con la spada, 2 eliminazioni finché è in vita, cura con il karma. Scelte fatte durante lo sviluppo, da cambiare se non convincono:

- Le 2 eliminazioni valgono per ogni battaglia, le comanda Astra e non toccano i capibranco.
- La cura costa 250 punti karma per 500 di vita e non può portare il karma sotto zero.
- Se cade dorme tre giorni. Con il karma negativo combatte lo stesso, ma Astra non può curarlo.

### Storia decisa

- Diana è la madre di Astra e di Ecate.
- Astra è una maga che viene dalla Luna. È nata insieme a sua sorella mentre la Luna era nel segno dei Gemelli.
- Astra è quella buona, o quasi. La sorella è la cattiva: è lei che invia i lupi mannari.
- La sorella si chiama Ecate e regna nel castello oscuro, dall'altro lato della valle. Ci si arriva con l'anello.
- Entrambe amano Fenrir, un guerriero metà lupo e metà umano. Ora è al guinzaglio della sorella e Astra cerca di liberarlo.
- Il vero guinzaglio non è la catena ma la fiducia. Astra gli mette la mano nella bocca per dimostrarlo.
- **Karma da 0 in su:** Fenrir si fida, è libero e sposa Astra. Dopo le nozze combattono insieme.
- **Karma negativo:** mettere la mano è un **game over**, e Fenrir sposa Ecate.
- **L'avviso:** se il karma è negativo, Fenrir ringhia prima che Astra metta la mano.

### Proposte sulla storia, da confermare

- I sei collari dei capibranco sono i sei pezzi del guinzaglio di Fenrir: ognuno mostra un ricordo, e con il sesto si apre la fase 3.
- Le accuse dei ribelli ("li avete mandati voi!") nascono dal volto identico della gemella. Durante il regno arrivano indizi su una donna uguale ad Astra.
- Nella scena della mano il giocatore non deve premere nulla. Se ritrae la mano, la fiducia si rompe.
- La sorella lega chi ama perché teme di essere lasciata.

### Da decidere

- Che cosa succede nella fase 4, dopo le nozze di Astra e Fenrir. Per ora il regno continua come prima.
- Che cosa cambia al livello 3: per ora si vede soltanto nel pannello della compagnia.
- Il capobranco norreno si chiama Fenrulf, molto simile a Fenrir: cambiarlo o farne un indizio.

## 2. Musiche mancanti

Il piano è di 3 brani per il castello, 2 per ogni cultura e 2 per i boschi: 17 in tutto. Ora ce n'è uno per luogo.

| Luogo | Pronto | Da fare |
|---|---|---|
| Castello | La sala del trono (sempre usato nell'introduzione) | 2 |
| Terre norrene | Vento del nord | 1 |
| Terre inglesi | La danza dei biancospini | 1 |
| Terre tedesche | Il canto del falco | 1 |
| Terre italiane | Saltarello della luna | 1 |
| Terre spagnole | La torre negra | 1 |
| Terre francesi | Estampie di Clairval | 1 |
| Boschi | Sotto gli alberi | 1 |

I brani sono in `BRANI`, in `js/musica.js`. Con più brani per luogo, `daSuonare()` dovrà sceglierne uno; l'introduzione deve tenere sempre `castello`.

## 3. Progressione delle magie

Sfera, Cerchio e Tiro cambiano già con il karma (`js/magie.js`, spiegate nel README). Restano senza una versione propria la Cura e, con karma positivo, la Sfera.

## 4. Nota: telefono in verticale

Su telefono in verticale i personaggi sono minuscoli e i mannari finiscono dietro i pulsanti delle pozioni. Serve un'inquadratura più vicina e una nuova posizione per le pozioni.

## 5. Grafica WebGL, solo dopo le misure

Prima si misura la fluidità su telefoni veri. Si passa a WebGL per luci e particelle solo se il gioco scende sotto i 60 fotogrammi al secondo.

## Proposte non ancora decise

- Collari più distanziati: nelle simulazioni Astra li ottiene quasi sempre tutti tra il giorno 9 e il 17. Un'idea è un capobranco nuovo ogni due settimane.
- Karma basso: nelle simulazioni chi chiede sempre il compenso muore di solito verso il giorno 70, perché sotto −1000 non può curarsi. Una Cura d'ombra potrebbe aiutare.
- Musica che cresce con il pericolo.
- Accessibilità: controller, tasti configurabili, difficoltà, grandezza del testo.

---

## Regole del capobranco (già nel gioco)

- Uno per cultura, dal settimo giorno di regno. Si mostra nei villaggi della sua regione con almeno 3.000 punti mannari.
- Vita tripla e morso per 1,5 rispetto a un mannaro di livello 2.
- A metà vita si nasconde e non si può colpire. Quando resta l'ultimo torna e attacca Astra.
- Una volta sconfitto, Astra sceglie:
  1. **Ucciderlo**: muore il corpo, ma il capobranco è l'anima di un lupo che la luna fa crescere. Torna la prima notte dopo la luna piena successiva, quanti che siano i giorni; fino ad allora i mannari della regione hanno vita e morso dimezzati. Il collare non si ottiene. Lo raccontano i capivillaggio (`DIALOGHI_ANIMA`, `js/luna.js`).
  2. **Togliergli il collare**: karma +1000, una volta sola per cultura. Torna dopo 28 giorni e da allora ha vita e morso normali.
  3. **Spostare il suo spirito in un guerriero del villaggio**: karma −2500. La prossima maga reclutata diventa viceregina e il villaggio entra nel regno della Luna: ribelli fissi allo 0% e tributo fisso di 25 ori al mese. Il capobranco torna dopo la luna piena successiva, ma intanto i mannari non si indeboliscono.
- Dal settimo giorno, finché mancano collari, una fata lo ricorda: al castello ogni 7 giorni e a volte nei boschi. Con tutti e sei i collari c'è un finale provvisorio (`js/finale.js`), da sostituire con la fase 3.
- I numeri sono in `REGOLE.capobranco` (`js/nemici.js`), `REGOLE.destino` e `REGOLE.viceregno` (`js/luna.js`).

---

## Equilibrio dell'anno (già nel gioco)

- Ogni notte ogni villaggio e ogni bosco guadagna da 80 a 750 punti mannari (`REGOLE.infestazione`, `js/regno.js`). Oltre i 10.000 punti un villaggio prende +5% di ribelli al giorno (`REGOLE.paura`, `js/missioni.js`).
- Con `tools/simula.mjs`: chi resta al castello cade verso il giorno 37; un giocatore normale è arrivato a fine anno 3 volte su 4. Con i valori di prima (150–1500 e +10%) cadeva verso il giorno 37.

## Il racconto dei guerrieri (già nel gioco)

- Dopo la liberazione di un villaggio, invece di reclutare, Astra può mandare tutti i guerrieri liberati a raccontare la sua storia. Costa 50 ori in tutto e non tocca il karma.
- Per ogni guerriero: ribelli −10% nel villaggio appena liberato e −50% in un altro villaggio oltre il 70%.
- I villaggi li sceglie il gioco: uno diverso per guerriero, dal più ribelle; a parità, dal più vicino. Se i guerrieri sono più dei villaggi oltre il 70%, partono tutti lo stesso e il −10% vale anche per chi avanza.
- I numeri sono in `REGOLE.racconto` (`js/compagnia.js`).

Com'è fatto il progetto, come si prova e come si condivide: vedi il [README](README.md).

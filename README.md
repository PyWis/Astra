# Astra 1351

Gioco dark fantasy in italiano, da giocare nel browser: un platform 2D con una parte di strategia.

È il 13 marzo 1351, notte di luna piena ed equinozio. Dai boschi scendono i lupi mannari: Astra lo sa, il re no. Dopo averlo convinto, con le buone o con le cattive, Astra ha il trono per un anno. Deve difendere 28 villaggi e 6 boschi dai mannari, e tenere calma una valle che non si fida di lei.

## Come si gioca

Scarica il progetto e apri `index.html` con un doppio clic. Non c'è nulla da installare. Funziona con tastiera e mouse o con lo schermo tattile, e il regno si salva da solo nel browser.

| Azione | Tasto |
|---|---|
| Muoversi | ← → oppure A D |
| Saltare | ↑, W o Spazio |
| Sfera | clic, oppure 1 |
| Cerchio, Tiro, Cura | 2, 3, 4 |
| Pozione, Elisir | 5, 6 |
| Schivare | Maiusc |
| Parare | S o ↓ |
| Azione del luogo (mappa, locanda) | M, E o X |
| Compagnia, Aspetto (al castello) | G, C |
| Musica, Pausa | N, P o Esc |

Nelle scelte si può premere il numero dell'opzione. Sullo schermo tattile ci sono i pulsanti, e si tocca un mannaro per colpirlo.

## Il gioco

### 1. La sala del trono

Il re non crede ad Astra. Ci sono tre modi di convincerlo, e il karma di partenza dipende dalla scelta: +500, 0 o −500.

### 2. Il regno

Ogni notte dura dalle 18 alle 6; un minuto di gioco dura un secondo e sulla mappa il tempo è fermo.

1. **Dal trono** si apre la mappa, si decidono le imposte, si mandano in missione le coppie di maghe e guerrieri e si sceglie dove andare.
2. **Nei villaggi e nei boschi** si cercano e si sconfiggono i mannari. I sei capibranco, uno per cultura, hanno tre destini possibili.
3. **Dopo la liberazione** di un villaggio si sceglie il compenso, poi che cosa fare dei guerrieri liberati. Nei boschi vivono le signore che vendono le pozioni.

A mezzanotte l'esattore passa in un villaggio diverso, dal giorno 1 al 28 del mese.

### Karma, ori e ribelli

- **Karma:** sale aiutando senza compenso e scende con la forza. Sotto −1000 Astra non può usare la Cura.
- **Ori:** servono per cavalcature, locande, reclute, missioni e pozioni. Arrivano da imposte e compensi.
- **Ribelli:** ogni villaggio ha la sua percentuale. Dal 75% può rifiutare le imposte, dal 90% le rifiuta sempre.

| Come far scendere i ribelli | Ribelli | Prezzo |
|---|---|---|
| Imposta a 0 | −10% quando passa l'esattore | nessuna entrata |
| Nessun compenso dopo la liberazione | −5% | gli ori del compenso (il karma sale) |
| Cura gratuita delle maghe | −10% | 5 ori per la missione (karma +50) |
| **Raccontare la storia di Astra** | −50% in un villaggio oltre il 70%, per ogni guerriero | 50 ori in tutto, e +10% per guerriero nel villaggio appena liberato |
| Schiacciare i ribelli | −75% | 5 ori e karma −500 |
| Regno della Luna | fissi allo 0% | karma −2500, più il costo della maga |

**Raccontare la storia di Astra** è l'alternativa al reclutamento: partono sempre tutti i guerrieri liberati, ognuno verso un villaggio diverso, a cominciare dai più ribelli. Il karma non cambia.

### Come finisce

- Astra muore in battaglia.
- 14 villaggi arrivano al 100% di ribelli e il castello viene invaso.
- Passano 366 giorni. Per ora anche questo è un game over: la fase 3 è in progetto.

## Per chi sviluppa

JavaScript, CSS e canvas, senza librerie. Serve Node solo per i test e per creare il file unico.

Controllare le regole:

```bash
node --test
```

Creare `dist/astra-1351.html`, il gioco in un solo file da condividere:

```bash
node tools/componi.mjs
```

I file in `js/` sono script normali che condividono le stesse variabili: l'ordine in `index.html` conta.

| File | Contenuto |
|---|---|
| `motore.js`, `avvio.js` | stato, comandi, fisica, ciclo dei fotogrammi, menu |
| `regia.js`, `sala.js` | scene e dialoghi, sala del trono |
| `regno.js`, `mappa.js` | notti, viaggi, imposte, salvataggio, mappa |
| `combattimento.js`, `nemici.js`, `pozioni.js` | magie, mannari, capibranco, pozioni |
| `luoghi.js`, `villaggi.js`, `boschi.js` | luoghi, capivillaggio, signore dei boschi |
| `compagnia.js`, `missioni.js` | reclutamento, racconto, armi, missioni, nozze |
| `luna.js`, `rivolta.js` | destino dei capibranco, regno della Luna, invasione |
| `figure.js`, `musica.js` | disegno dei personaggi, musica generata dal codice |

I numeri del gioco stanno quasi tutti in `REGOLE`, che nasce in `js/regno.js` e viene ampliato dagli altri file. Le modifiche decise ma non ancora fatte sono in [DA_FARE.md](DA_FARE.md).

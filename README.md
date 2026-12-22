<div align="center">

<img src="public/favicon.svg" width="76" alt="">

# Meridiano

**Osservatorio di orientamento politico, disegnato come una carta antica.**
*An observatory of political orientation, drawn like an old chart.*

[![Licenza: GPL-3.0](https://img.shields.io/badge/licenza-GPL--3.0-a23b22)](LICENSE)
![Versione 3.1.1](https://img.shields.io/badge/versione-3.1.1-2c4a62)
[![Prove](https://github.com/Indr1d-C0ld/Meridiano/actions/workflows/prove.yml/badge.svg)](https://github.com/Indr1d-C0ld/Meridiano/actions/workflows/prove.yml)
![TanStack Start · React 19](https://img.shields.io/badge/TanStack_Start-React_19-2a1f14)
![Postgres o PGlite](https://img.shields.io/badge/DB-Postgres_%7C_PGlite-4c6a32)
![IT · EN](https://img.shields.io/badge/lingue-IT_%C2%B7_EN-6d3858)

**[Prova Meridiano → timrouter.dns.army/meridiano](https://timrouter.dns.army/meridiano/)** · [la presentazione nel diario di Balthasar](https://timrouter.dns.army/?post=42#diario)

<img src="docs/img/home.webp" alt="La pagina iniziale di Meridiano: titolo, i due percorsi e un globo antico su una rosa dei venti" width="100%">

</div>

Sessanta affermazioni (ventiquattro nel percorso rapido), quattro assi, ventiquattro famiglie politiche. Alla fine non arriva un'etichetta ma una **lettura**: una rosa dei venti con la tua direzione, le famiglie più vicine, le tensioni dentro le tue risposte, una carta dei temi e il confronto con chi ha già risposto. Anonimo, senza account, in italiano e in inglese. Pesi, coordinate e formule sono pubblici: è uno strumento da verificare, non un oracolo.

> **English, in short.** Meridiano is a self-hosted political orientation questionnaire: 60 statements (24 on the quick route) scored on four axes — Economy, Authority, Culture, Sovereignty — and compared with an atlas of 24 democratic political families. The verdict is a political wind rose, a narrative reading, inner tensions, a map of topics, a comparison with other participants and the answers where you are in the minority. Anonymous, bilingual (IT/EN), with public statistics, an admin panel and every weight on display. Free software under GPL-3.0. See [English summary](#english-summary) below.

---

## Indice

- [Che cosa fa](#che-cosa-fa)
- [Schermate](#schermate)
- [Il modello](#il-modello)
- [L'atlante delle famiglie](#latlante-delle-famiglie)
- [Avvio in locale](#avvio-in-locale)
- [Pubblicazione](#pubblicazione)
- [Copie di sicurezza](#copie-di-sicurezza)
- [Modificare affermazioni e famiglie](#modificare-affermazioni-e-famiglie)
- [Struttura del codice](#struttura-del-codice)
- [Riservatezza](#riservatezza)
- [Storia del progetto](#storia-del-progetto)
- [Licenza e crediti](#licenza-e-crediti)
- [English summary](#english-summary)

## Che cosa fa

**Il questionario**
- Due rotte sulla stessa carta: **rapida** (24 affermazioni, circa 5 minuti) e **completa** (60, circa 12). Le risposte passano da una rotta all'altra: si può cominciare in fretta e completare dopo.
- Ogni affermazione è una «tavola» con il suo tema (fisco, lavoro, welfare, diritti, Europa, difesa, digitale…). Scala a cinque punti, tasti `1`–`5` e `←` `→`, avanzamento automatico disattivabile, bozza conservata nella scheda.

**Il verdetto**
- **Rosa dei venti politica**: i quattro assi diventano otto venti; ogni asse allunga un petalo verso il polo a cui ti avvicini, con la media dell'osservatorio tratteggiata sopra.
- **Lettura** in prosa: il quadro su economia e autorità, su cultura e sovranità, il tratto più marcato e quello più sfumato, che cosa ti distingue da chi ha già risposto.
- **Strumenti**: confidenza del modello, intensità e coerenza interna delle risposte, con l'avviso di «lettura cauta» quando servono.
- **Assi come scale cartografiche** e **bussola su due piani** (Economia × Autorità, Cultura × Sovranità) con la folla, le famiglie e la media.
- **Rispetto agli altri**: per ogni asse, quanti partecipanti sono meno spostati di te nella tua direzione.
- **Tensioni interne**: coppie di risposte di peso simile che tirano lo stesso asse in versi opposti.
- **Carta dei temi**: la tua inclinazione area per area.
- **Cosa ti ha spostato di più**: le risposte che hanno pesato su ogni asse, con i punti.
- **Dove sei in minoranza**: le risposte che pochi altri hanno dato nella stessa direzione.
- **Famiglie vicine e ritratto**: classifica di tutte le 24 famiglie, la figura di riferimento con altre voci della stessa tradizione, le parole chiave e **l'obiezione più frequente** dei critici.
- **Ritorno al verdetto**: l'ultimo si riapre dalla pagina iniziale e dal piè di pagina.
- **I tuoi dati**: si cancella un verdetto, o tutti quelli del browser, direttamente dalla pagina.
- Storico dei verdetti dello stesso browser, **link di condivisione** pubblico (solo assi, famiglia e bussola, mai le risposte) e giudizio di realismo con commento facoltativo.

**Il resto del sito**
- **Atlante**: le 24 famiglie su una carta d'insieme e in 24 tavole, ciascuna con la sua rosa, figura, parole chiave, critica e vicine.
- **Metodo**: come si calcola tutto, i limiti dichiarati e la tavola completa dei pesi, filtrabile per tema.
- **Lingua** scelta dal server in base al browser, senza lampi dell'altra; si cambia con un tocco e la scelta resta.
- **Statistiche** pubbliche: folla sulla bussola, rosa media, le affermazioni che dividono di più e quelle condivise, famiglie, realismo, accessi, lingue, dispositivi, commenti approvati.
- **Amministrazione**: panoramica, imbuto anonimo (quanti iniziano, a che punto si fermano, quanti finiscono), moderazione dei commenti, registro degli accessi, regolazioni (questionario aperto/chiuso, commenti, statistiche pubbliche, ritratti, testi di benvenuto, affermazioni attive), esportazione CSV.

**Estetica**: pergamena con grana e macchie, reticolo di meridiani e paralleli, cornici a doppio filetto e cartigli, IM Fell English per titoli e didascalie, EB Garamond per la lettura, numeri romani per le tavole. Tema notturno da «carta di navigazione», rispetto di `prefers-reduced-motion`, pagine leggibili anche su telefono.

## Schermate

| | |
|---|---|
| <img src="docs/img/questionario.webp" alt="Una tavola del questionario con tema e scala a cinque punti"> | <img src="docs/img/verdetto.webp" alt="Il cartiglio del verdetto con la rosa dei venti politica"> |
| *Una tavola del questionario* | *Il verdetto: cartiglio, coordinate, strumenti e rosa dei venti* |
| <img src="docs/img/verdetto-lettura.webp" alt="Lettura in prosa, scale degli assi e bussola"> | <img src="docs/img/verdetto-tensioni.webp" alt="Confronto con gli altri partecipanti e tensioni interne"> |
| *Lettura, scale degli assi e bussola* | *Rispetto agli altri e tensioni interne* |
| <img src="docs/img/verdetto-temi.webp" alt="Carta dei temi"> | <img src="docs/img/verdetto-ritratto.webp" alt="Famiglie vicine e ritratto con la critica più frequente"> |
| *Carta dei temi* | *Famiglie vicine e ritratto* |
| <img src="docs/img/atlante.webp" alt="L'atlante: carta d'insieme delle 24 famiglie"> | <img src="docs/img/atlante-tavole.webp" alt="Le tavole dell'atlante"> |
| *Atlante: la carta d'insieme* | *Atlante: le tavole* |
| <img src="docs/img/statistiche.webp" alt="Statistiche: folla sulla bussola e rosa media"> | <img src="docs/img/statistiche-divisive.webp" alt="Le affermazioni che dividono e quelle condivise"> |
| *Statistiche* | *Le affermazioni che dividono* |
| <img src="docs/img/metodo.webp" alt="La pagina del metodo"> | <img src="docs/img/verdetto-notte.webp" alt="Il verdetto nel tema notturno"> |
| *Il metodo* | *Tema notturno* |
| <img src="docs/img/verdetto-dati.webp" alt="Il riquadro I tuoi dati, con il pulsante per cancellare il verdetto"> | <img src="docs/img/fuori-carta.webp" alt="La pagina 404: Qui la carta finisce"> |
| *I tuoi dati* | *Fuori dalla carta: la pagina 404* |

<p align="center">
  <img src="docs/img/mobile-questionario.webp" alt="Questionario su telefono" width="260">
  &nbsp;&nbsp;
  <img src="docs/img/mobile-verdetto.webp" alt="Verdetto su telefono" width="260">
</p>

## Il modello

### Quattro assi

| Asse | Polo negativo | Polo positivo |
|---|---|---|
| **Economia** (E) | redistribuzione e intervento pubblico | mercato e iniziativa privata |
| **Autorità** (A) | libertà civili e limiti al potere | ordine, sicurezza e decisione |
| **Cultura** (C) | cambiamento e apertura dei costumi | tradizione e continuità |
| **Sovranità** (S) | cooperazione tra Stati | priorità nazionale |

### Affermazioni e punteggio

- **60 affermazioni** su 16 temi; ognuna ha un peso da −2 a +2 su uno o più assi (`src/lib/compass/questions.ts`). Il percorso rapido ne usa **24**, scelte per coprire i quattro assi.
- Copertura per asse (affermazioni che lo toccano · somma dei pesi positivi / negativi): Economia 22 · +18/−19, Autorità 22 · +18/−16, Cultura 25 · +18/−19, Sovranità 19 · +16/−14. Molte affermazioni sono formulate al contrario, così che annuire sempre non sposti tutto dalla stessa parte.
- Una risposta vale da −2 a +2 e si moltiplica per i pesi; su ogni asse la somma è divisa per il massimo possibile e portata fra **−100 e +100**. «Incerto» vale zero.
- **Intensità**: quanto sono nette le risposte. **Coerenza**: quanto spesso, su ogni asse, due risposte tirano nella stessa direzione, tolto quello che succederebbe per caso (0 = come rispondere a caso o segnare sempre la stessa casella, 100 = sempre nello stesso verso). **Confidenza**: le combina con la quota di «incerto» e con la lunghezza del percorso.
- **Lettura cauta**: scatta con più del 40% di «incerto», intensità sotto 28 o coerenza sotto 12 (`CAUTION` in `bank.ts`). In simulazione segnala circa il 75% di chi risponde a caso nel percorso rapido e il 94% nel completo.
- **Famiglia**: la più vicina per distanza euclidea nei quattro assi; l'affinità è una trasformazione lineare della distanza.
- **Tensioni**, **carta dei temi**, **percentili** e **minoranze** sono funzioni pure in `src/lib/compass/reading.ts`; le minoranze confrontano la direzione della risposta con gli ultimi 3000 partecipanti, quando sono almeno venti.

## L'atlante delle famiglie

Coordinate editoriali, dichiarate e discutibili: servono a confrontare, non a giudicare. Le figure sono esempi di una tradizione, non specchi.

| # | Famiglia | Figura di riferimento | E | A | C | S |
|---|---|---|---:|---:|---:|---:|
| 1 | Socialismo libertario | Noam Chomsky (1928–) | -78 | -72 | -30 | -8 |
| 2 | Socialdemocrazia | Olof Palme (1927–1986) | -62 | +8 | -28 | -42 |
| 3 | Ecologismo progressista | Petra Kelly (1947–1992) | -42 | -28 | -82 | -48 |
| 4 | Liberalismo sociale | Barack Obama (1961–) | -22 | -18 | -48 | -38 |
| 5 | Centro riformista | Tony Blair (1953–) | +22 | +12 | -12 | -22 |
| 6 | Democrazia cristiana | Alcide De Gasperi (1881–1954) | +8 | +32 | +68 | +18 |
| 7 | Liberalismo di mercato | Milton Friedman (1912–2006) | +82 | -42 | -8 | +8 |
| 8 | Libertarismo | Friedrich Hayek (1899–1992) | +74 | -82 | +6 | +28 |
| 9 | Conservatorismo di mercato | Margaret Thatcher (1925–2013) | +72 | +48 | +52 | +48 |
| 10 | Sovranismo istituzionale | Charles de Gaulle (1890–1970) | +4 | +58 | +32 | +86 |
| 11 | Centrismo pragmatico | Angela Merkel (1954–) | +6 | +10 | +12 | -12 |
| 12 | Sinistra del lavoro | Luiz Inácio Lula da Silva (1945–) | -68 | +28 | -18 | +22 |
| 13 | Garantismo liberale | Václav Havel (1936–2011) | -8 | -78 | -22 | -18 |
| 14 | Interventismo democratico | Franklin D. Roosevelt (1882–1945) | -48 | +42 | -12 | +8 |
| 15 | Progressismo internazionale | Jacinda Ardern (1980–) | -36 | -8 | -58 | -74 |
| 16 | Conservatorismo nazionale | Winston Churchill (1874–1965) | +28 | +42 | +58 | +62 |
| 17 | Cattolicesimo sociale | Giorgio La Pira (1904–1977) | -48 | +12 | +58 | +4 |
| 18 | Sinistra sovranista | Tony Benn (1925–2014) | -74 | -8 | -18 | +62 |
| 19 | Federalismo europeo | Altiero Spinelli (1907–1986) | -18 | -22 | -36 | -92 |
| 20 | Economia sociale di mercato | Ludwig Erhard (1897–1977) | +46 | +18 | +22 | -28 |
| 21 | Conservatorismo libertario | Barry Goldwater (1909–1998) | +78 | -36 | +52 | +48 |
| 22 | Radicalismo liberale | Marco Pannella (1930–2016) | +38 | -70 | -72 | -48 |
| 23 | Europeismo funzionalista | Jean Monnet (1888–1979) | +18 | +34 | -6 | -72 |
| 24 | Ecologismo comunitario | E. F. Schumacher (1911–1977) | -22 | -34 | +34 | +36 |

## Avvio in locale

Serve Node 20.19 o più recente (l'istanza di riferimento gira su Node 20, l'immagine Docker usa Node 22).

```bash
npm install
npm run dev            # http://localhost:8080, database PGlite in memoria
```

Con dati persistenti anche in sviluppo: `PGLITE_DATA_DIR=./data npm run dev`. In sviluppo il codice admin predefinito è `MERIDIAN`; in produzione il pannello si apre solo con `ADMIN_CODE`.

```bash
npm run typecheck
npm test                                                                        # modello, limiti, lingua, database
npm run build && CHROME=/usr/bin/chromium npm run test:browser                  # percorsi completi e accessibilità
npm run build && PGLITE_DATA_DIR=./data ADMIN_CODE=un-codice-lungo npm start   # prova della build
CHROME=/usr/bin/chromium npm run screenshots                                    # rigenera le immagini
```

### Variabili d'ambiente

| Variabile | Quando | Uso |
|---|---|---|
| `ADMIN_CODE` | esecuzione | Codice del pannello admin (almeno 6 caratteri). **Necessario in produzione.** |
| `DATABASE_URL` | esecuzione | Postgres. Se presente ha la precedenza su PGlite. |
| `PGLITE_DATA_DIR` | esecuzione | Cartella del database incorporato, se non usi Postgres. |
| `PGLITE_BACKUP_DIR`, `PGLITE_BACKUP_KEEP` | esecuzione | Copie giornaliere del database incorporato (vedi sotto); default 7. |
| `PORT`, `HOST` | esecuzione | Ascolto del server Node (default `3000`). |
| `BASE_PATH` | **build** | Sottocartella in cui vive il sito, per esempio `/meridiano/`. Default `/`. |
| `SITE_URL` | **build** | Indirizzo pubblico, per esempio `https://esempio.org`: serve alle anteprime dei link sui social, che vogliono indirizzi completi. |

### Prove

- `npm test` (Vitest): punteggio e lettura cauta, limiti per indirizzo, scelta della lingua, cancellazione, imbuto e aggiornamento di un archivio 3.0.
- `npm run test:browser` (Playwright e axe-core): avvia la build su una porta libera con un database in memoria e percorre pagine, questionario, verdetto, cancellazione, lingua, 404 e amministrazione, su desktop e su telefono; poi ferma e riavvia un server con il database su disco. Per una sottocartella si passa lo stesso `BASE_PATH` della build.
- GitHub Actions ripete tutto a ogni push su `main` e a ogni pull request.

## Pubblicazione

La build (`npm run build`) produce un normale server Node in `.output/server/index.mjs`. Le migrazioni SQL si applicano da sole all'avvio, su Postgres come su PGlite.

**In una sottocartella** (`https://esempio.org/meridiano/`): costruisci con `BASE_PATH=/meridiano/ npm run build` e fai in modo che il proxy **conservi** il prefisso. Il limite agli abusi usa l'ultima voce di `X-Forwarded-For`, quella aggiunta dal proxy (Apache lo fa da solo, in nginx serve `proxy_add_x_forwarded_for`). Con Apache:

```apache
<Location /meridiano/>
    ProxyPass        http://127.0.0.1:8150/meridiano/
    ProxyPassReverse http://127.0.0.1:8150/meridiano/
</Location>
```

**Docker Compose (app + Postgres)**

```bash
echo "ADMIN_CODE=un-codice-lungo" > .env
echo "POSTGRES_PASSWORD=$(openssl rand -hex 16)" >> .env
docker compose up -d --build            # app su 127.0.0.1:3000
```

Per una sottocartella: `docker build --build-arg BASE_PATH=/meridiano/ -t meridiano .`

**systemd, senza Docker**: esempio in [`deploy/systemd-meridiano.service`](deploy/systemd-meridiano.service), con [`deploy/nginx-meridiano.conf`](deploy/nginx-meridiano.conf) per nginx.

**L'istanza di riferimento** gira su Balthasar, un server Debian di casa, come servizio systemd utente dietro Apache: [`deploy/pubblica.sh`](deploy/pubblica.sh) costruisce con `BASE_PATH=/meridiano/`, copia la build con rsync, riavvia il servizio e controlla `version.json`; [`deploy/balthasar/`](deploy/balthasar/) contiene unità, configurazione di Apache e lo script di installazione da root.

## Copie di sicurezza

- **Postgres**: `pg_dump -Fc meridiano > meridiano-$(date +%F).dump`
- **PGlite**: con `PGLITE_BACKUP_DIR` impostato il server stesso scrive ogni 24 ore `meridiano-AAAA-MM-GG.tar.gz`, un dump coerente della cartella dati preso dall'interno del processo (niente da fermare), e tiene gli ultimi `PGLITE_BACKUP_KEEP`. Allo stop (`SIGTERM`, `SIGINT`) il server finisce le richieste e la copia in corso, chiude il database ed esce da solo. Per ripristinare, a servizio fermo:

  ```js
  // node ripristina.mjs meridiano-2026-12-03.tar.gz ./data-nuova
  import { readFile } from "node:fs/promises";
  import { PGlite } from "@electric-sql/pglite";
  const [tar, dir] = process.argv.slice(2);
  const db = new PGlite({ dataDir: dir, loadDataDir: new Blob([await readFile(tar)]) });
  await db.waitReady; await db.close();
  ```
  poi punta `PGLITE_DATA_DIR` alla nuova cartella.
- In ogni caso: **esportazione CSV** completa dal pannello di amministrazione.

## Modificare affermazioni e famiglie

- **Affermazioni**: `QUESTIONS` in [`src/lib/compass/questions.ts`](src/lib/compass/questions.ts). Ogni voce ha id, tema, pesi e testo IT/EN; `core: true` la mette nel percorso rapido. Gli id già usati **non vanno riassegnati**: le risposte salvate vi fanno riferimento.
- **Famiglie**: `PROFILES` in [`src/lib/compass/families.ts`](src/lib/compass/families.ts): coordinate, nomi, descrizione, figura, altre voci, parole chiave e critica.
- **Testi dell'interfaccia**: [`src/lib/compass/i18n.ts`](src/lib/compass/i18n.ts) (italiano e inglese, con lo stesso tipo).
- Le affermazioni si possono anche disattivare dal pannello, senza toccare il codice (ne restano attive almeno otto nel percorso rapido).

## Struttura del codice

```
migrations/              schema SQL, applicato in ordine all'avvio (Postgres e PGlite)
src/lib/compass/
  questions.ts           60 affermazioni, temi, percorsi
  families.ts            l'atlante: 24 famiglie
  bank.ts                assi, punteggio, confidenza, classifica, contributi
  reading.ts             lettura, tensioni, carta dei temi, percentili, minoranze
  records.ts, funnel.ts  cancellazione, imbuto anonimo, celle CSV
  pick-lang.ts           scelta della lingua (cookie, browser, predefinita)
  fns.ts                 funzioni server (TanStack Start): invio, verdetto, statistiche, admin
  i18n.ts, lang.tsx      testi IT/EN e lingua scelta
src/lib/db.ts            Postgres (pg) oppure PGlite su disco, migrazioni, copie giornaliere
src/lib/limits.ts        limiti per indirizzo, in memoria
src/lib/shutdown.ts      chiusura ordinata del database allo stop
test/                    prove automatiche
src/components/          rosa dei venti, bussola-carta, globo, ornamenti, scale, grafici
src/routes/              /  /quiz  /result  /p/$token  /atlante  /metodo  /stats  /admin
src/fonts/               IM Fell English (+ SC) ed EB Garamond, serviti in locale
deploy/                  esempi systemd e nginx; balthasar/ e pubblica.sh per l'istanza di riferimento
scripts/                 asset di PGlite per la build, migrazioni, schermate, prova nel browser
```

Stack: [TanStack Start](https://tanstack.com/start) (React 19, SSR, funzioni server) · Tailwind CSS 4 · Nitro (server Node) · Postgres con `pg` oppure [PGlite](https://pglite.dev) · Recharts per i grafici delle statistiche · tutto il resto (rosa, carta, globo, ornamenti) è SVG scritto a mano.

## Riservatezza

- Nessun account, nessun nome, nessuna email. Nessuna richiesta a servizi esterni: font e immagini sono serviti dal sito stesso.
- Le risposte sono salvate sul server insieme a un identificativo casuale creato dal browser: serve a mostrarti i tuoi verdetti e a limitare gli invii ripetuti (otto al giorno).
- Dalla pagina del verdetto si cancella un verdetto o tutti quelli del browser, con giudizio, commento e link. Le copie di sicurezza già fatte spariscono con la loro scadenza.
- Le visite si contano con un codice diverso, che cambia ogni giorno e non si può collegare alle risposte. I crawler dichiarati non si contano.
- L'imbuto del questionario conserva solo totali del giorno, senza identificativi.
- L'indirizzo di rete serve a frenare gli abusi (invii, giudizi, codici admin sbagliati): resta in memoria, in forma di impronta con un sale che muore con il processo, e l'applicazione non lo salva. Il server web davanti può avere i propri registri.
- Il link di condivisione mostra solo assi, famiglia e bussola.
- I commenti rifiutano gli indirizzi email e, per impostazione predefinita, aspettano l'approvazione.

## Storia del progetto

1. **Prototipo** generato con Grok App Builder: venti domande, quattro assi, sedici famiglie, legato alla piattaforma (anteprima, PWA, Vercel).
2. **2.0**: ripulito e reso autonomo: server Node, Postgres o PGlite su disco, migrazioni all'avvio, codice admin da ambiente, trenta affermazioni, risposte salvate, condivisione, storico, CSV.
3. **3.0**: estetica da cartografia antica, sessanta affermazioni su sedici temi con percorso rapido, atlante di ventiquattro famiglie con critiche e altre figure, lettura del verdetto (racconto, tensioni, temi, percentili, minoranze), pagine Atlante e Metodo, statistiche sulle affermazioni che dividono, sottocartella configurabile e copie giornaliere del database.
4. **3.1** (questa versione), affidabilità: coerenza corretta per il caso e lettura cauta che riconosce le risposte a caso; cancellazione dei propri dati e visite scollegate dalle risposte; limiti per indirizzo e commenti approvati prima; imbuto anonimo; lingua decisa dal server, pagina 404, anteprime dei link; verdetto e questionario che stanno nello schermo del telefono; accessibilità; prove automatiche. La **3.1.1** chiude il database in modo ordinato quando il servizio si ferma: prima il processo restava appeso finché systemd non lo terminava.

### Aggiornare dalla 3.0

La migrazione `0005` si applica da sola all'avvio. Sostituisce in modo irreversibile gli identificativi delle visite già registrate (i conteggi restano) e **attiva l'approvazione dei commenti**, che si può togliere dalle Regolazioni. La coerenza e la confidenza dei verdetti già salvati restano quelle della vecchia formula.

## Licenza e crediti

**Meridiano** è software libero: puoi ridistribuirlo e modificarlo secondo i termini della [GNU General Public License, versione 3](LICENSE) o (a tua scelta) di qualsiasi versione successiva. È distribuito senza alcuna garanzia.

Font inclusi, tutti con licenza SIL Open Font License 1.1: **IM Fell English** e **IM Fell English SC** (Igino Marini, dai caratteri di John Fell) ed **EB Garamond** (Georg Duffner, Octavio Pardo e i contributori del progetto EB Garamond).

Meridiano è uno strumento di orientamento, non una diagnosi e non un giudizio morale. I nomi delle figure storiche e contemporanee servono come riferimento a una tradizione politica e non implicano alcuna loro adesione o approvazione.

---

## English summary

**Meridiano** is a free (GPL-3.0), self-hosted political orientation questionnaire with an old-cartography look.

- **60 statements** across 16 topics (24 on the quick route), each weighted −2…+2 on four axes: **Economy** (intervention ↔ markets), **Authority** (liberty ↔ order), **Culture** (change ↔ tradition), **Sovereignty** (cooperation ↔ nation). Scores run from −100 to +100.
- An **atlas of 24 democratic political families**, each with a reference figure, other names in the same tradition, key words and the objection its critics raise most often.
- The **verdict**: a political wind rose, a narrative reading, confidence/intensity/coherence dials, axis scales and a two-plane compass chart, a comparison with other participants, inner tensions, a map of topics, the answers that moved you most and those where you are in the minority, nearest families and a portrait. Shareable link (axes and family only, never answers).
- **Atlas**, **Method** (with the full table of weights) and public **Statistics** pages; an **admin** panel with moderation, access log, settings and CSV export.
- **Your data**: erase one verdict or all of them from the verdict page. Visits use a separate, daily-changing code that cannot be matched to the answers; the funnel in the admin panel keeps daily totals only.
- **Cautious reading**: coherence is corrected for chance, so random clicking or ticking one box throughout is flagged.
- Anonymous, no accounts, no third-party requests; Italian and English, chosen from the browser; light and night themes; works on phones.

**Run it**

```bash
npm install && npm run dev                               # http://localhost:8080
BASE_PATH=/ npm run build && ADMIN_CODE=change-me PGLITE_DATA_DIR=./data npm start
```

Use Postgres with `DATABASE_URL`, or the embedded PGlite with `PGLITE_DATA_DIR` (plus `PGLITE_BACKUP_DIR` for daily consistent dumps). Set `SITE_URL=https://example.org` at build time for link previews. Build with `BASE_PATH=/meridiano/` to serve it from a subfolder behind a reverse proxy that keeps the prefix. Docker: `docker compose up -d --build` (app + Postgres).

Tests: `npm test` (unit) and, after a build, `npm run test:browser` (Playwright and axe-core).

Statements live in `src/lib/compass/questions.ts`, families in `src/lib/compass/families.ts`, UI strings in `src/lib/compass/i18n.ts` (Italian and English).

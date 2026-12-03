# Meridiano

Osservatorio di orientamento politico: 30 affermazioni, quattro assi (Economia, Autorità, Cultura, Sovranità), un ritratto confrontabile con 16 famiglie politiche e figure di riferimento. Bilingue IT/EN, anonimo, con statistiche pubbliche e pannello di amministrazione.

Stack: TanStack Start (React 19, SSR) · Tailwind CSS 4 · Postgres (oppure PGlite incorporato) · Node 22.

## Novità rispetto al prototipo

**Pulizia e self-hosting**
- Rimosso tutto il contorno Grok/Vercel: `.grok/`, bridge di anteprima, PWA, plugin e script dell'ambiente, autenticazione inutilizzata, preset Vercel. Le dipendenze di runtime scendono da 56 a 14.
- La build produce un normale server Node (`.output/server/index.mjs`).
- Le migrazioni SQL si applicano da sole all'avvio, sia su Postgres sia su PGlite. Non serve un passaggio separato.
- PGlite può salvare su disco (`PGLITE_DATA_DIR`): un'installazione completa senza server di database.
- Font serviti in locale da `public/fonts`: nessuna richiesta a Google.
- **Sicurezza**: il codice admin si imposta con `ADMIN_CODE`. Il codice di default `MERIDIAN` non viene più mostrato e in produzione non apre più il pannello.

**Profondità**
- Le affermazioni passano da 20 a 30 (fiscalità, lavoro, giustizia, diritti civili, fine vita, autonomia strategica, corti internazionali, confini).
- Le risposte vengono salvate. Il verdetto mostra **cosa ti ha spostato di più** su ogni asse, con i punti di ciascuna risposta.
- Classifica di **tutte le 16 famiglie** per affinità, non solo la prima.
- **Bussola a due piani** (Economia×Autorità, Cultura×Sovranità), con famiglie, folla e media.
- **Link di condivisione** pubblico `/p/<token>`: mostra solo assi e famiglia, mai le risposte.
- **Storico personale**: i verdetti precedenti dello stesso browser, per vedere come ti sei spostato.
- **Export CSV** completo dal pannello admin.

**Estetica**
- Hero con globo di meridiani animato, colore dedicato per ogni asse, scala Likert visiva, misuratori ad anello.
- Tema scuro automatico, con interruttore manuale.
- Quiz con avanzamento automatico (disattivabile), barra a segmenti cliccabile e tasti 1–5 / ← →.
- Rispetta `prefers-reduced-motion`.

## Sviluppo su Melchior

```bash
npm install
npm run dev          # http://localhost:8080, database PGlite in memoria
```

Con dati persistenti anche in sviluppo: `PGLITE_DATA_DIR=./data npm run dev`.
In sviluppo il codice admin di default è `MERIDIAN`.

```bash
npm run typecheck
npm run build && PGLITE_DATA_DIR=./data ADMIN_CODE=prova123 npm start   # prova della build
```

## Deploy su Balthasar

### Opzione 1 — Docker Compose (app + Postgres)

```bash
echo "ADMIN_CODE=un-codice-lungo" > .env
echo "POSTGRES_PASSWORD=$(openssl rand -hex 16)" >> .env
docker compose up -d --build
```

L'app ascolta su `127.0.0.1:3000`. Mettila dietro nginx con `deploy/nginx-meridiano.conf`, poi aggiungi HTTPS con certbot.

### Opzione 2 — systemd, senza Docker

```bash
sudo useradd --system --home /opt/meridiano meridiano
sudo mkdir -p /opt/meridiano /var/lib/meridiano/data
sudo chown -R meridiano: /opt/meridiano /var/lib/meridiano
# copia il progetto in /opt/meridiano, poi:
cd /opt/meridiano && npm ci && npm run build
cp .env.example .env    # imposta ADMIN_CODE e DATABASE_URL oppure PGLITE_DATA_DIR
sudo cp deploy/meridiano.service /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now meridiano
```

Con Postgres locale:

```bash
sudo -u postgres createuser -P meridiano
sudo -u postgres createdb -O meridiano meridiano
```

### Variabili d'ambiente

| Variabile | Uso |
|---|---|
| `ADMIN_CODE` | Codice del pannello admin (min. 6 caratteri). **Necessario in produzione.** |
| `DATABASE_URL` | Postgres. Se c'è, ha la precedenza. |
| `PGLITE_DATA_DIR` | Cartella del database incorporato, se non usi Postgres. |
| `PORT`, `HOST` | Ascolto del server Node (default 3000). |

### Backup

- Postgres: `pg_dump -Fc meridiano > meridiano-$(date +%F).dump`
- PGlite: ferma il servizio e copia la cartella `PGLITE_DATA_DIR`.
- In alternativa: esporta il CSV dal pannello admin.

## Struttura

```
migrations/            schema SQL, applicato in ordine all'avvio
src/lib/compass/       banca domande, profili, punteggio (bank.ts), funzioni server (fns.ts), testi IT/EN
src/components/        bussola SVG, globo, barre degli assi, grafici
src/routes/            /, /quiz, /result, /p/$token, /stats, /admin
deploy/                unità systemd e configurazione nginx
```

Per aggiungere o modificare affermazioni: `QUESTIONS` in `src/lib/compass/bank.ts`. Ogni affermazione ha un peso da −2 a +2 su ciascun asse. Gli id già usati non vanno riassegnati: le risposte salvate vi fanno riferimento.

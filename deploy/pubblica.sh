#!/usr/bin/env bash
# =============================================================================
# MERIDIANO — build e pubblicazione su Balthasar, sotto /meridiano/.
#
#   bash deploy/pubblica.sh            # build + rsync + servizio + verifica
#   bash deploy/pubblica.sh --prova    # build e rsync a secco (--dry-run)
#
# Su Balthasar tutto sta in ~/Claude/balthasar-meridiano/ (niente root):
#   app/            la build (.output), sostituita a ogni pubblicazione
#   data/           il database PGlite (non si tocca mai da qui)
#   backup/         le copie giornaliere che il server scrive da solo
#   meridiano.env   porta, ADMIN_CODE, percorsi (creato la prima volta, 0600)
# Il servizio è un'unità systemd UTENTE (meridiano.service, Linger attivo).
# Apache, landing e backup notturno: una volta sola, da root,
#   ssh -t balthasar sudo bash ~/Claude/balthasar-meridiano/installa.sh
# =============================================================================
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")/.."

HOST=${MERIDIANO_HOST:-balthasar}
DIR=${MERIDIANO_DIR:-Claude/balthasar-meridiano}       # relativo alla home su Balthasar
URL=${MERIDIANO_URL:-https://timrouter.dns.army/meridiano/}
PORT=8150
DRY=""; [[ ${1:-} == --prova ]] && DRY="--dry-run"

VERSION=$(node -p "require('./package.json').version")
COMMIT=$(git rev-parse --short HEAD 2>/dev/null || echo "?")
SPORCO=$([[ -n $(git status --porcelain 2>/dev/null) ]] && echo true || echo false)
# prima della build: Nitro fissa in build l'elenco dei file pubblici che serve
cat > public/version.json <<JSON
{"name":"Meridiano","version":"$VERSION","commit":"$COMMIT","dirty":$SPORCO,"built":"$(date -Iseconds)"}
JSON
echo "== build (BASE_PATH=/meridiano/), versione $VERSION ($COMMIT$([[ $SPORCO == true ]] && echo ', modifiche non committate')) =="
BASE_PATH=/meridiano/ SITE_URL="$URL" npm run build --silent

echo "== rsync verso $HOST:~/$DIR =="
ssh "$HOST" "mkdir -p ~/$DIR/app ~/$DIR/data ~/$DIR/backup"
rsync -rltz --delete --delay-updates $DRY .output/ "$HOST:$DIR/app/"
rsync -rltz $DRY deploy/balthasar/meridiano.service deploy/balthasar/apache-meridiano.conf \
  deploy/balthasar/installa.sh deploy/balthasar/meridiano.env.example "$HOST:$DIR/"
[[ -n $DRY ]] && exit 0

echo "== servizio utente =="
ssh "$HOST" bash -s <<'REMOTO'
set -euo pipefail
D=~/Claude/balthasar-meridiano
if [[ ! -s $D/meridiano.env ]]; then
  ( umask 077
    sed "s|^ADMIN_CODE=.*|ADMIN_CODE=$(openssl rand -hex 12)|" "$D/meridiano.env.example" > "$D/meridiano.env" )
  echo "   creato meridiano.env con un ADMIN_CODE casuale (leggilo con: grep ADMIN_CODE $D/meridiano.env)"
fi
mkdir -p ~/.config/systemd/user
install -m 0644 "$D/meridiano.service" ~/.config/systemd/user/meridiano.service
systemctl --user daemon-reload
systemctl --user enable -q meridiano.service
systemctl --user restart meridiano.service
sleep 3
systemctl --user is-active meridiano.service
REMOTO

echo "== verifica =="
locale=$(ssh "$HOST" "curl -s http://127.0.0.1:$PORT/meridiano/version.json" | node -pe 'JSON.parse(require("fs").readFileSync(0)).commit' 2>/dev/null || echo "?")
echo "   su Balthasar (127.0.0.1:$PORT): commit $locale"
code=$(curl -s -o /dev/null -w '%{http_code}' "$URL" || echo "000")
pubblico=$(curl -s "${URL}version.json" | node -pe 'JSON.parse(require("fs").readFileSync(0)).commit' 2>/dev/null || echo "?")
echo "   $URL → HTTP $code, commit pubblicato $pubblico"
[[ $code == 200 && $pubblico == "$COMMIT" ]] || {
  echo "   (se Apache non è ancora configurato: ssh -t $HOST sudo bash ~/$DIR/installa.sh)"
  [[ $locale == "$COMMIT" ]]
}

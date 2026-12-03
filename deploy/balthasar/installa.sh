#!/usr/bin/env bash
# =============================================================================
# Balthasar — ospitalità di MERIDIANO (da root, una volta sola o dopo modifiche
# alla configurazione). Il codice dell'app lo pubblica deploy/pubblica.sh da
# Melchior, senza root.
#
#   sudo bash ~/Claude/balthasar-meridiano/installa.sh           # tutto
#   sudo bash ~/Claude/balthasar-meridiano/installa.sh --solo-sito
#
# 1. Configurazione di Apache (/meridiano/ → 127.0.0.1:8150) con autoprova:
#    se la prova fallisce torna indietro e non ricarica nulla.
# 2. Landing: card in «Da leggere e da esplorare», interruttore, mappa del sito.
# 3. Backup notturno: reinstalla backup-notturno.sh (con il servizio meridiano).
# =============================================================================
set -euo pipefail
[[ $EUID -eq 0 ]] || exec sudo bash "$0" "$@"
SRC="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)"
CONF=/etc/apache2/conf-available/meridiano.conf

echo "== configurazione di Apache =="
a2enmod -q proxy proxy_http headers >/dev/null
PRIMA=""
[[ -f $CONF ]] && { PRIMA=$(mktemp); cp "$CONF" "$PRIMA"; }
install -o root -g root -m 0644 "$SRC/apache-meridiano.conf" "$CONF"
a2enconf -q meridiano
if apache2ctl configtest 2>&1 | grep -q "Syntax OK"; then
  systemctl reload apache2
  echo "   meridiano.conf attiva, Apache ricaricato"
else
  apache2ctl configtest || true
  if [[ -n $PRIMA ]]; then cp "$PRIMA" "$CONF"; else a2disconf -q meridiano; rm -f "$CONF"; fi
  echo "!! prova di Apache fallita: configurazione ritirata, niente ricaricato" >&2
  exit 1
fi
code=$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1/meridiano/ -H 'Host: timrouter.dns.army' || true)
echo "   prova locale /meridiano/: HTTP $code (301 = rimando a https, va bene)"
[[ ${1:-} == --solo-sito ]] && exit 0

echo "== landing (card, interruttore, mappa del sito) =="
bash /home/randolph/Claude/balthasar-landingpage/repo/installa.sh

echo "== backup notturno (servizio meridiano) =="
install -m 0755 /home/randolph/Claude/balthasar-backup/backup-notturno.sh /usr/local/lib/balthasar/backup-notturno.sh
bash -n /usr/local/lib/balthasar/backup-notturno.sh && echo "   backup-notturno.sh installato (giro alle 03:00)"

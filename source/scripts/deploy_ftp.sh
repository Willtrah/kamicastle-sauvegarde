#!/usr/bin/env bash
# deploy_ftp.sh — publie dist/ sur jaune.lol via FTP
# Usage: bash scripts/deploy_ftp.sh "MOT_DE_PASSE"
#
# Serveur  : server702.web-hosting.com
# User     : jaunbxbm
# Racine   : /home/jaunbxbm/public_html

set -euo pipefail

HOST="server702.web-hosting.com"
USER="jaunbxbm"
PASS="${1:?Usage: $0 <mot_de_passe_cpanel>}"
REMOTE="public_html"  # relatif au dossier de connexion FTP (= /home/jaunbxbm)
LOCAL="$(cd "$(dirname "$0")/.." && pwd)/dist"

if [[ ! -d "$LOCAL" ]]; then
  echo "ERREUR : dossier dist/ introuvable. Lance d'abord : npm run build" >&2
  exit 1
fi

echo "▶  Connexion à $HOST..."

# (ancienne étape « supprimer .htaccess » retirée : elle effaçait la config du site)

# Étape 2 : uploader tout le contenu de dist/
upload_file() {
  local src="$1"
  local rel="${src#$LOCAL/}"
  local dst="/$REMOTE/$rel"
  echo "  → $rel"
  curl --silent --show-error --fail --ftp-ssl --ftp-create-dirs \
    -u "$USER:$PASS" \
    -T "$src" \
    "ftp://$HOST$dst"
}

export -f upload_file
export LOCAL REMOTE HOST USER PASS

find "$LOCAL" -type f | while read -r f; do
  upload_file "$f"
done

echo ""
echo "✅  Déploiement terminé. Vérifier : https://jaune.lol/"

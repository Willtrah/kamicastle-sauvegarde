cd cpanel/sortie
# Poser le décor « Prairie » sur le site en ligne (demande de Joanna à Kami), après une sauvegarde du contenu.
P="K$(openssl rand -hex 16)!a"
curl -sS -H "Authorization: cpanel $CP_USER:$CPANEL_TOKEN" --get "$CP_HOST/execute/Ftp/passwd" --data-urlencode "user=Claude" --data-urlencode "domain=kamicastle.art" --data-urlencode "pass=$P" >/dev/null
F="ftp://server702.web-hosting.com/kami_prive"
{
  echo "en ligne : $(curl -sS https://kamicastle.art/ | grep -o 'assets/index-[A-Za-z0-9_-]*\.js' | head -1)"
  echo "construit : $(grep -o 'assets/index-[A-Za-z0-9_-]*\.js' ../../verif/dist/index.html | head -1)"
  if curl -sS --ftp-pasv -u "Claude@kamicastle.art:$P" "$F/contenu.json" -o /tmp/contenu.json; then
    curl -sS --ftp-pasv --ftp-create-dirs -u "Claude@kamicastle.art:$P" -T /tmp/contenu.json "$F/sauvegardes/contenu-avant-prairie-$(date -u +%Y%m%d-%H%M%S).json" && echo "sauvegarde faite"
    python3 - <<'PY'
import json
c = json.load(open('/tmp/contenu.json'))
avant = (c.get('theme') or {}).get('fond', 'ciel')
c.setdefault('theme', {})['fond'] = 'prairie'
json.dump(c, open('/tmp/contenu.json', 'w'), ensure_ascii=False)
print('fond :', avant, '→ prairie')
PY
    curl -sS --ftp-pasv -u "Claude@kamicastle.art:$P" -T /tmp/contenu.json "$F/contenu.json" && echo "contenu envoyé"
  else
    echo "pas de contenu.json sur le serveur"
  fi
  echo "le site lit : $(curl -sS 'https://kamicastle.art/chambre/api.php?a=contenu' | python3 -c 'import json,sys; print(json.load(sys.stdin).get("contenu",{}).get("theme",{}).get("fond","?"))' 2>&1 | head -1)"
} > prairie.txt 2>&1

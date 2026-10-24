cd cpanel/sortie
# 0) Le site en ligne est-il bien la dernière construction ? (fichier JavaScript principal)
{
  echo "en ligne : $(curl -sS https://kamicastle.art/ | grep -o 'assets/index-[A-Za-z0-9_-]*\.js' | head -1)"
  echo "construit : $(grep -o 'assets/index-[A-Za-z0-9_-]*\.js' ../../verif/dist/index.html | head -1)"
} > deploiement.txt 2>&1
# 1) Relance la veille tout de suite (nouvelles sources) et note le résultat public (aucun secret).
curl -sS "https://kamicastle.art/veille/veille.php?a=rafraichir&force=1" > veille_relance.txt 2>&1
echo >> veille_relance.txt
for i in $(seq 1 18); do
  sleep 10
  curl -sS "https://kamicastle.art/veille/veille.php?a=etat" -o /tmp/e.json 2>/dev/null
  python3 -c "import json,sys; e=json.load(open('/tmp/e.json')); sys.exit(0 if (not e.get('enCours')) and e.get('ageSec',99999)<400 else 1)" 2>/dev/null && break
done
python3 - <<'PY' >> veille_relance.txt
import json
e = json.load(open('/tmp/e.json'))
print('maj', e.get('maj'), '| age', e.get('ageSec'), 's | en cours', e.get('enCours'))
o = e.get('offres', {}).get('offres', [])
print('annonces :', len(o))
from collections import Counter
print('par source :', dict(Counter(x['sources'][0]['sourceId'] for x in o)))
print('par pays :', dict(Counter((x.get('lieu') or {}).get('codePays') or 'distance' for x in o)))
for s in e.get('sources', {}).get('sources', []):
    print(f"{str(s.get('statut')):8} {s.get('nbOffres'):>3}  {s.get('id')}: {str(s.get('message',''))[:120]}")
PY
# 2) Confirmations reçues sur alertes@kamicastle.art (transfert Gmail), en privé.
P="K$(openssl rand -hex 16)!a"
curl -sS -H "Authorization: cpanel $CP_USER:$CPANEL_TOKEN" --get "$CP_HOST/execute/Ftp/passwd" --data-urlencode "user=Claude" --data-urlencode "domain=kamicastle.art" --data-urlencode "pass=$P" >/dev/null
curl -sS --ftp-pasv -u "Claude@kamicastle.art:$P" "ftp://server702.web-hosting.com/kami_prive/veille/alertes.json" -o /tmp/alertes.json 2>/dev/null
python3 -c "
import json
try: m=json.load(open('/tmp/alertes.json'))
except Exception as e: print('pas encore de fichier', e); raise SystemExit
print('confirmations:', json.dumps(m.get('confirmations',[]), ensure_ascii=False, indent=1))
print('plateformes:', json.dumps(m.get('plateformes',{}), ensure_ascii=False))
print('annonces en stock:', len(m.get('offres',{})))" > alertes_prive.txt

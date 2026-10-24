cd cpanel/sortie
# Relance la veille puis lit (en privé) les confirmations reçues sur alertes@kamicastle.art
# La sortie de ce script est recopiée dans le dépôt : n'y écrire aucun secret (pas même de ligne « add-mask »).
J=$(tr -d ' \n\r' < ../../serveur/kami_prive/veille/jeton.txt)
curl -sS --max-time 150 "https://kamicastle.art/veille/veille.php?a=forcer&jeton=$J" | python3 -c "
import json,sys
d=json.load(sys.stdin); print(json.dumps({k:v for k,v in d.items() if k!='offres'}, ensure_ascii=False)[:2500])" > veille_forcee.json 2>&1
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

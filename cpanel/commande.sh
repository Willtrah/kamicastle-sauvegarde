cd cpanel/sortie
# Lit (en privé) les confirmations reçues sur alertes@kamicastle.art et le dernier souci de la planète (jamais la clé).
P="K$(openssl rand -hex 16)!a"
curl -sS -H "Authorization: cpanel $CP_USER:$CPANEL_TOKEN" --get "$CP_HOST/execute/Ftp/passwd" --data-urlencode "user=Claude" --data-urlencode "domain=kamicastle.art" --data-urlencode "pass=$P" >/dev/null
curl -sS --ftp-pasv -u "Claude@kamicastle.art:$P" "ftp://server702.web-hosting.com/kami_prive/veille/alertes.json" -o /tmp/alertes.json 2>/dev/null
curl -sS --ftp-pasv -u "Claude@kamicastle.art:$P" "ftp://server702.web-hosting.com/kami_prive/planete_compteurs.json" -o /tmp/c.json 2>/dev/null
python3 -c "
import json
try: m=json.load(open('/tmp/alertes.json'))
except Exception as e: print('pas encore de fichier', e); raise SystemExit
print('confirmations:', json.dumps(m.get('confirmations',[]), ensure_ascii=False, indent=1))
print('plateformes:', json.dumps(m.get('plateformes',{}), ensure_ascii=False))
print('annonces en stock:', len(m.get('offres',{})))" > alertes_prive.txt
python3 -c "
import json; c=json.load(open('/tmp/c.json')); c.pop('ip',None); print('compteurs:', json.dumps(c, ensure_ascii=False))" > planete_diagnostic.txt 2>&1

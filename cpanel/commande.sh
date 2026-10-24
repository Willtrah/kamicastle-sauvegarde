cd cpanel/sortie
# Diagnostic de la planète : état public et dernier souci (jamais la clé elle-même).
curl -sS --max-time 20 "https://kamicastle.art/planete/api.php?a=etat" > planete_etat.json 2>&1
P="K$(openssl rand -hex 16)!a"
curl -sS -H "Authorization: cpanel $CP_USER:$CPANEL_TOKEN" --get "$CP_HOST/execute/Ftp/passwd" --data-urlencode "user=Claude" --data-urlencode "domain=kamicastle.art" --data-urlencode "pass=$P" >/dev/null
curl -sS --ftp-pasv -u "Claude@kamicastle.art:$P" "ftp://server702.web-hosting.com/kami_prive/planete_compteurs.json" -o /tmp/c.json 2>/dev/null
curl -sS --ftp-pasv -u "Claude@kamicastle.art:$P" "ftp://server702.web-hosting.com/kami_prive/planete.json" -o /tmp/p.json 2>/dev/null
python3 -c "
import json
c=json.load(open('/tmp/c.json')); c.pop('ip',None); print('compteurs:', json.dumps(c, ensure_ascii=False))
p=json.load(open('/tmp/p.json')); print('reglages:', {k:v for k,v in p.items() if k!='cle'}, 'cle presente:', bool(p.get('cle')))
" > planete_diagnostic.txt 2>&1

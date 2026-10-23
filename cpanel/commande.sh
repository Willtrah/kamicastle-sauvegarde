cd cpanel/sortie
curl -sS --max-time 30 "https://kamicastle.art/veille/veille.php?a=ping" > veille_ping.json
J=$(tr -d ' \n\r' < ../../serveur/kami_prive/veille/jeton.txt); echo "::add-mask::$J"
curl -sS --max-time 150 "https://kamicastle.art/veille/veille.php?a=forcer&jeton=$J" | python3 -c "
import json,sys
d=json.load(sys.stdin); print(json.dumps({k:v for k,v in d.items() if k!='offres'}, ensure_ascii=False)[:1500])" > veille_forcee.json 2>&1
curl -sS --max-time 30 "https://kamicastle.art/veille/veille.php?a=etat" | python3 -c "
import json,sys
d=json.load(sys.stdin); print(json.dumps(d, ensure_ascii=False)[:3000])" > veille_etat.json 2>&1
# Fri Oct 23 18:49:49 CEST 2026

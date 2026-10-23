cd cpanel/sortie
P="K$(openssl rand -hex 16)!a"; echo "::add-mask::$P"
curl -sS -H "Authorization: cpanel $CP_USER:$CPANEL_TOKEN" --get "$CP_HOST/execute/Ftp/passwd" --data-urlencode "user=Claude" --data-urlencode "domain=kamicastle.art" --data-urlencode "pass=$P" >/dev/null
for d in mail mail/kamicastle.art mail/kamicastle.art/alertes mail/kamicastle.art/alertes/new mail/kamicastle.art/alertes/cur; do
  echo "== $d"; curl -sS --ftp-pasv -u "Claude@kamicastle.art:$P" "ftp://server702.web-hosting.com/$d/" --list-only 2>&1 | head -30
done > boite_alertes.txt

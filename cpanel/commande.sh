cd cpanel/sortie
P="K$(openssl rand -hex 16)!a"; echo "::add-mask::$P"
curl -sS -H "Authorization: cpanel $CP_USER:$CPANEL_TOKEN" --get "$CP_HOST/execute/Ftp/passwd" --data-urlencode "user=Claude" --data-urlencode "domain=kamicastle.art" --data-urlencode "pass=$P" >/dev/null
for f in KAMICASTLE_SITE_A_PUBLIER.zip JAUNE_SITE_A_PUBLIER.zip JAUNE_AVANT_KAMICASTLE_20261018.zip; do
  curl -sS --ftp-pasv -u "Claude@kamicastle.art:$P" "ftp://server702.web-hosting.com/$f" -o "/tmp/$f" && unzip -l "/tmp/$f" > "liste_$f.txt"
done
# recherche de code source n'importe ou sur le compte
curl -sS -u "Claude@kamicastle.art:$P" "ftp://server702.web-hosting.com/tmp/" --list-only > liste_tmp.txt || true

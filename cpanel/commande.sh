cd cpanel/sortie
J="$CP_HOST/json-api/cpanel?cpanel_jsonapi_apiversion=2&cpanel_jsonapi_module=Cron"
H=(-sS -H "Authorization: cpanel $CP_USER:$CPANEL_TOKEN")
# ajoute la relecture quotidienne de la veille (6h17 heure serveur) si absente
if ! curl "${H[@]}" "$J&cpanel_jsonapi_func=listcron" | grep -q "veille.php"; then
  curl "${H[@]}" --get "$J&cpanel_jsonapi_func=add_line" --data-urlencode "command=/usr/local/bin/php /home/jaunbxbm/public_html/veille/veille.php >/dev/null 2>&1" -d minute=17 -d hour=6 -d day='*' -d month='*' -d weekday='*' > cron_ajout.json
fi
curl "${H[@]}" "$J&cpanel_jsonapi_func=listcron" > cron.json

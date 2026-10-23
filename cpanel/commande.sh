cd cpanel/sortie
curl -sS -H "Authorization: cpanel $CP_USER:$CPANEL_TOKEN" "$CP_HOST/json-api/cpanel?cpanel_jsonapi_module=Cron&cpanel_jsonapi_func=listcron&cpanel_jsonapi_apiversion=2" > cron.json

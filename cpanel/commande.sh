cd cpanel/sortie
# Boîte de réception dédiée aux alertes emploi (préparation de la passerelle)
if ! api Email/list_pops | grep -q '"alertes@kamicastle.art"'; then
  P="A$(openssl rand -hex 18)#k"; echo "::add-mask::$P"
  api Email/add_pop --get --data-urlencode "email=alertes" --data-urlencode "domain=kamicastle.art" --data-urlencode "password=$P" --data-urlencode "quota=2048" | sed "s/$P/***/g" > boite_creation.json
fi
api Email/list_pops > mail_comptes.json

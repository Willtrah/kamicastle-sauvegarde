cd cpanel/sortie
# Vérifie la Planète Kami en ligne (aucune clé utilisée) : état du raisonnement avancé et réponses attendues sans clé.
# L'ancienne commande (lecture des confirmations d'alertes) reviendra quand le transfert Gmail sera fait.
{
  echo "etat : $(curl -sS --max-time 20 'https://kamicastle.art/planete/api.php?a=etat')"
  echo "demander sans cle API : $(curl -sS --max-time 20 -X POST -H 'Content-Type: application/json' -H 'Origin: https://kamicastle.art' --data '{"question":"chevalier","offres":[{"id":"x","titre":"t"}]}' -w ' [HTTP %{http_code}]' 'https://kamicastle.art/planete/api.php?a=demander')"
  echo "demander depuis un autre site : $(curl -sS --max-time 20 -X POST -H 'Origin: https://ailleurs.example' --data '{}' -w ' [HTTP %{http_code}]' 'https://kamicastle.art/planete/api.php?a=demander')"
  echo "reglages sans cle de chambre : $(curl -sS --max-time 20 -X POST -w ' [HTTP %{http_code}]' 'https://kamicastle.art/planete/api.php?a=reglages')"
  echo "page d'accueil : HTTP $(curl -sS --max-time 20 -o /dev/null -w '%{http_code}' 'https://kamicastle.art/')"
  echo "morceau de la planete : HTTP $(curl -sS --max-time 20 -o /dev/null -w '%{http_code}' 'https://kamicastle.art/assets/PlaneteKami-D87-sULA.js')"
} > planete_en_ligne.txt 2>&1

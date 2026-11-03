# Installation du suivi serveur Super Kami

Préparé le 3 novembre 2026. Ce fichier et `cpanel/commande.sh` sont une procédure ; leur présence locale ne signifie pas que le cron est installé.

## Exécution

Après succès de la publication du PHP, le coordinateur peut publier **uniquement** `cpanel/commande.sh` sur une branche dédiée. Le workflow existant `.github/workflows/cpanel.yml` est déclenché par ce chemin ; il possède déjà le secret `CPANEL_TOKEN`. Ne pas modifier ce workflow, ne pas lire/copier le secret, ne pas lancer le script sur plusieurs branches simultanément.

Le script appelle l’API2 `Cron/listcron`, puis `Cron/add_line` seulement si aucune entrée Super Kami n’existe. Il relit les crons après l’ajout. Un second passage ne crée pas de doublon. Une entrée différente ou une réponse indéterminée provoque un arrêt, sans supprimer ni modifier les autres crons.

Entrée cible :

```text
*/5 * * * * /usr/local/bin/php /home/jaunbxbm/public_html/chambre/candidatures-cron.php >/dev/null 2>&1
```

L’API2 Cron est ancienne mais cPanel indique qu’il n’existe pas d’équivalent UAPI. Le script n’utilise que le compte déjà autorisé `jaunbxbm`, avec TLS vérifié et sans redirection. Les réponses brutes et autres commandes cron ne sont jamais consignées. Seuls les statuts synthétiques sont affichés dans `cpanel/sortie/journal.txt`.

**Attention : le workflow historique ignore le code d’erreur de commande.sh (`|| true`). Le badge vert du workflow ne suffit pas : lire le journal et exiger `CRON_SUPER_KAMI_OK`.** En cas de résultat indéterminé, relancer est sûr car la première opération est une relecture, jamais un nouvel ajout aveugle.

## Contrôle réel

- La commande PHP est celle documentée par Namecheap ; son interpréteur doit être compatible PHP 8.1+ (le code utilise `never`). L’installation API ne prouve pas le fonctionnement de l’interpréteur.
- Attendre le prochain passage, puis actualiser la file dans la chambre authentifiée. Le champ `cronActif` doit devenir vrai grâce au marqueur `kami_prive/candidatures-cron.json`, écrit après un passage réussi. Ne pas lire ni publier les données privées pour faire ce contrôle.
- Si le marqueur reste absent après plus de cinq minutes, vérifier dans cPanel le chemin de l’interpréteur PHP du compte et corriger uniquement cette entrée, après avoir constaté la configuration réelle. Ne pas deviner un chemin `ea-php` ou `alt-php`.
- Le cron traite au maximum un départ par passage ; avec l’onglet fermé, l’attente peut donc être de cinq minutes par candidature. Les 90 secondes du transport restent une borne minimale, pas le débit garanti du cron.
- Seul un lot explicitement relu et confirmé peut avancer. Installer le cron ne prépare, ne sélectionne et ne confirme aucune candidature. Si un lot était déjà actif, il pourra reprendre au prochain passage.

## Sources vérifiées

- [Namecheap : scripts via cron, intervalle minimum de cinq minutes et commande PHP](https://www.namecheap.com/support/knowledgebase/article.aspx/9453/29/how-to-run-scripts-via-cron-jobs/).
- [cPanel : Cron::listcron](https://api.docs.cpanel.net/cpanel-api-2/cpanel-api-2-modules-cron/cpanel-api-2-functions-cron-listcron).
- [cPanel : Cron::add_line](https://api.docs.cpanel.net/cpanel-api-2/cpanel-api-2-modules-cron/cpanel-api-2-functions-cron-add_line).
- [cPanel : authentification par token](https://docs.cpanel.net/knowledge-base/security/how-to-use-cpanel-api-tokens/).

Repli : mettre la file en pause dans la chambre, puis retirer seulement l’entrée correspondant exactement à ce script dans cPanel. Ne jamais supprimer les journaux privés de candidatures.

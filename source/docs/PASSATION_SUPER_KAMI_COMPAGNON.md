# Super Kami — lettres, compagnon et file durable

État au 2 novembre 2026, 23 h 35 Paris : code intégré et contrôlé localement, PAS ENCORE PUBLIÉ. Reprise des apports d’Antigravity, sans remplacer les ambiances ou la planète.

## Ce qui est prêt

- Chambre conversationnelle, accès directs courrier/candidatures et préparation depuis une demande naturelle. Le bilan utilise réellement `boite_bilan` en POST et `aujourdHui`, distinct du total. Une erreur n’est jamais annoncée comme « zéro email ». Aucune invitation à un entretien inventée. Les réponses sur le courrier ne rejoignent ni le stockage du fil ni l’historique envoyé à l’assistant qui modifie le code.
- Atelier des lettres : consigne libre écrite ou dictée, choix du ton, suggestions, brouillon par annonce, annuler/rétablir. Le bouton Composer appelle maintenant `lettre-proposer`, privé, avec annonce active et faits du profil validé. La proposition est présentée avant adoption. Aucun fait personnel n’est déduit de la seule demande libre. Les règles déterministes servent toujours de repli.
- File de candidatures sans plafond de sélection : toutes les offres actives ayant un email publié sont éligibles. Les formulaires externes restent des liens officiels. Les lettres restent relues puis confirmées ; le lot confirmé ne s’étend jamais automatiquement aux futures annonces.
- Enregistrement privé serveur des brouillons, destinataires, sélection, CV et avancement. Reprise après fermeture, pause/reprise/annulation, antidoublons, verrou de concurrence, contrôle de l’annonce au départ. Une tentative incertaine n’est pas relancée.
- Transport partagé avec l’envoi individuel : 90 secondes minimum, au plus 40 tentatives/heure depuis cette application. Suppression de l’ancien quota de 20/jour. Il n’est pas possible de promettre un volume instantané illimité avec cet hébergement.
- `profil-lettres-plugin.ts` émet `dist/data/profil-lettres.json` depuis le YAML validé, sans coordonnées ni préférences privées. Nouveau fichier requis en production.

## Contrôles achevés

- TypeScript : 0 erreur.
- Vitest : 195/195, 28 fichiers. Lancement avec `--maxWorkers=1` hors sandbox : l’erreur Windows EPERM sur les fichiers temporaires disparaît. Aucun test ne fait d’envoi réel.
- Build : réussi, 5,89 s. Bundle `index-CtHEXFqG.js`, CSS `index-CGNJChdA.css`.
- PHP : candidature 12/12, file 18/18, rédaction 12/12, courrier 12/12 ; syntaxe des cinq endpoints/fichiers modifiés correcte.
- La file a notamment été testée avec 28 offres, deux départs simulés espacés, rechargement, pause, annonce retirée, transport incertain, annulation, ancien journal et JSON corrompu.
- Rendu des nouveaux écrans et appel IA réel : à vérifier une fois l’accès navigateur réactivé. Ne pas présenter cette recette comme déjà réalisée.

## Publication

1. Dépôt local : `C:\Users\jawad\Documents\Playground\kami-candidatures-20261031\kamicastle-site-main`, branche `codex/super-kami-compagnon`. Ne pas écraser les copies `verif/` non suivies.
2. Dernière main distante constatée : `b84a19f3c7f04f3649d5232579f33bff9653cefd`. Au dernier contrôle, seuls les journaux `verif/` différaient de la base `d35eba9`. Relire la tête distante avant publication, elle peut évoluer.
3. Publier les seuls fichiers `source/` du commit via PR, CI verte puis fusion. Aucun workflow modifié. Ne pas pousser de secret, ni supprimer/réinitialiser le dépôt, ni forcer l’historique.
4. Attendre le succès du workflow **Publier le site**, puis vérifier le bundle servi, la chambre, la proposition IA et la file. Un commit local n’est pas un déploiement.
5. Installer séparément un cron cPanel après déploiement du PHP : `*/5 * * * *` avec la commande PHP CLI réelle de l’hébergement, appelant `/home/jaunbxbm/public_html/chambre/candidatures-cron.php`, sortie vers `/dev/null 2>&1`. Contrôler les crons existants avant ajout ; ne pas dupliquer cette entrée. Le script refuse tout accès HTTP.
6. Le marqueur privé `candidatures-cron.json` ne contient qu’une date. L’UI annonce le traitement hors onglet seulement si ce marqueur est récent (six minutes). Sinon elle demande de garder la page visible ; les données restent conservées.

Namecheap impose au moins cinq minutes entre crons sur hébergement partagé : [documentation](https://www.namecheap.com/support/knowledgebase/article.aspx/9453/29/how-to-run-scripts-via-cron-jobs/). La limite Stellar annoncée est de 50 emails par heure par domaine : [documentation](https://www.namecheap.com/support/knowledgebase/article.aspx/133/31/do-you-have-any-restrictions-on-sending-out-emails/). Le débit de l’application laisse une marge, sans connaître les autres envois éventuels du domaine. La cadence de 90 secondes est un minimum, pas une promesse de livraison ou de durée exacte. Hors onglet, le cron fait avancer une candidature par passage de cinq minutes.

## Film et démonstration restante

Le propriétaire autorise explicitement l’envoi réel de deux ou trois candidatures pertinentes pour la vidéo. Cette autorisation ne demande PAS d’envoyer à tout le catalogue pendant les contrôles. Les règles historiques « aucun envoi » sont remplacées dans ce périmètre par sa demande récente.

- Film stabilisé prêt : `D:\KAMI_FILM_SUPER_KAMI_20261102\projet\renders\stable\super-kami-presentation.mp4`. Son original conservé, 80 secondes, 1920×1080, 24 ips. Le tremblement venait des arrondis de recadrage ; interpolation continue corrigée.
- Extension de 24 secondes préparée, non rendue : `sources/extension_manifest.json`, `preparer_extension.py`, `mixer_audio_extended.py`, `assembler_vertical_extended.py`. Voix Eloise des nouveaux segments déjà générée. Nouvelle narration 07 sans quota de 20/jour.
- À faire : choisir deux ou trois annonces actives avec leurs vrais emails publiés, lire et corriger chaque lettre selon le CV, joindre le vrai CV s’il est disponible, confirmer uniquement cette sélection, observer les résultats. Jamais rejouer un envoi pour une prise vidéo. Ne pas envoyer un texte de test aux recruteurs.
- Filmer/capturer la chambre, les consignes de lettre, la sélection, la relecture et le suivi réel. Masquer les coordonnées et contenus privés dans les copies publiques. « Acceptée par le transport » n’est pas « reçue/lue par le recruteur ».
- Compléter le manifeste avec le commit publié, les chemins/cadrages et preuves réelles, puis produire et inspecter les exports cinéma et portrait. Aucun écran de succès ne doit être fabriqué.

## Repli

Avant fusion, noter le commit de production précédent. En cas de problème, suspendre d’abord la file et désactiver uniquement son cron, puis annuler le commit applicatif par un nouveau commit/PR. Conserver `kami_prive/candidatures.json` et `candidatures-file.json` pour ne perdre ni l’historique ni la protection contre les doublons. Aucune suppression de ces fichiers privés.

## Accès au moment de cette note

Le contrôle navigateur est désactivé dans Work. Le connecteur GitHub n’est pas disponible ; la CLI n’a pas d’identifiant. Le propriétaire a répondu qu’il reconnectait GitHub. Pas de contournement des réglages du navigateur, pas de lecture de profils/cookies. Le cron, les envois réels et la capture du site publié restent à effectuer.

# Reprise réelle du navigateur — 3 novembre 2026

## État exact à conserver

Le site publié contient bien le cockpit compagnon, les consignes libres et la file progressive. Aucun nouveau déploiement nécessaire pour reprendre ces fonctions. Dernière publication contrôlée : fusion PR58 `651b77b74fb52bb4660d9efca72e11ad79f8bafd`.

Le contrôle du navigateur a fonctionné, puis a été désactivé côté Work. Après la réponse du propriétaire « Je réactive le contrôle du navigateur », un nouvel essai renvoie encore `Local browser use is disabled in Work settings`. Cela arrive avant toute interaction avec le site, même pour lire la documentation de dépannage du navigateur. Aucun autre pilote n'a été utilisé pour contourner ce réglage.

### Ce qui a réellement été fait sur la production

- Chambre privée ouverte, session authentifiée (aucun secret dans ce document).
- Vue temporaire 1920 × 1080 pour les captures. Réinitialiser cette taille en fin de travail.
- Réponse de Kami à « Est-ce que tu peux envoyer un mail à chaque nouvelle offre ? » observée : 12 offres avec email publié, préparation possible de toutes, confirmation puis progression. Les formulaires restent séparés.
- Préparation des 12 brouillons, puis désélection de tous et sélection de **Caribara Animation** et **Waooh!** seulement.
- CV original téléversé par le sélecteur de fichier documenté : `C:/Users/jawad/Documents/joanna-albert-site/00_sources/CV_2026-10-06_Joanna_Albert.pdf`. L'interface confirme 543 Ko puis « Enregistré dans ta chambre privée ».
- Lettres Caribara et Waooh ouvertes, mais **ni validées comme relues, ni confirmées, ni envoyées**. Compteur observé : 0 acceptée par le transport.
- Consignes libres remplies : lettre courte/naturelle, Wakfu, acting, lip-sync, Harmony ; ne pas inventer Adobe Animate, séniorité, disponibilité ou mobilité. Le bouton « Adapter » n'a PAS encore été cliqué. Les brouillons restent donc les textes initiaux.
- Passage temporaire de Glace aux Étoiles filantes pour obtenir des captures lisibles. Remettre Glace à la fin (réglage initial).

## Vérifications utiles, ne pas recommencer

Portfolio réel résolu dans le navigateur : `https://lnkd.in/eYzaEcXG` → **https://joannaalber.myportfolio.com/**. Page titrée Joanna Albert, Layout Posing — Animatrice 2D, vidéo mapping. Bande démo : **https://joannaalber.myportfolio.com/showreel-joanna-albert**. Le domaine joanna-albert.com appartient à une autre personne et ne doit pas être utilisé.

Caribara : page d'offre lue, Harmony cut-out sur Les Mémés, référence **MEM-RENFORTANIM-SENIOR**, CV et portfolio demandés. Contact publié : acy_jobs@caribara.com. Ne pas promettre présence à Paris, séniorité ou dates non confirmées.

Waooh : l'ancienne offre LinkedIn 4342662098 est fermée ; **ce n'est pas l'annonce du catalogue**. Le lien du catalogue `urn:li:activity:7513151952952676352` correspond au recrutement actuel **Ducobu**, jusqu'à février2027, Adobe Animate, mid/senior, résidence possible en Belgique. Contact publié : gaetane.lorenzoni@waooh.be. L'annonce originale est indexée à https://fr.linkedin.com/posts/ga%C3%ABtane-lorenzoni-790061332_ducobu-recrute-la-production-de-ducobu-activity-7513151952952676352-7GZz . **Ne pas traiter cette candidature comme une correspondance parfaite** : Animate et mobilité belge non confirmés. Choisir un poste mieux adapté ou rédiger une prise de contact transparente, sans affirmer satisfaire ces exigences.

Autres candidats écartés : Surfing Giant Animator2D/Rigging = stage étudiants aux Canaries ; Technical2DAnimator demande au minimum5ans de pipeline riggé + passeportUE. Ne pas inventer ces conditions. Arch Channel storyboard demande12scènes/jour,6jours/semaine,650USD/vidéo et une compétence storyboard non attestée ; ce n'est pas un bon choix automatique juste pour obtenir deux envois.

LinkedIn a affiché une vérification de compte sur l'onglet de lecture ; aucune vérification, connexion ou saisie de code effectuée. Aucun besoin de ce compte pour poursuivre : l'annonce actuelle est lisible par recherche publique.

## Film

Capture réelle : `captures-live-20261103/01-cockpit.png`. Elle montre le nouveau cockpit mais le texte est flouté sous les effets Glace : **ne pas employer cette image comme plan final**. Inspection DOM des filtres des éléments ordinaires n'a pas identifié la cause ; pseudo-éléments non encore inspectés. Ne pas annoncer ce défaut corrigé.

Pipeline et voix de l'extension104secondes prêts, détaillés dans `REPRISE_COMPAGNON_ET_FILM.md`. Agent film a confirmé corrections de cadrage, sous-titres, mixage2passes, previews cinéma et portrait. Aucun rendu final104s lancé, manifeste toujours non validé. Le80s stable existe mais conserve les anciens écrans/mentions de quota : ne pas le présenter comme la nouvelle version complète.

## Prochaine action concrète

1. Retrouver le contrôle de l'onglet existant, sans refaire publication ou préparation globale.
2. Vérifier la pertinence du second destinataire avant toute confirmation ; relire les deux vrais textes et joindre le portfolio réel.
3. Tester une vraie réécriture IA via le bouton Lettre (non encore exécutée).
4. Capturer sélection, lettre, récapitulatif et résultat réel. N'envoyer que les deux ou trois candidatures autorisées, une seule fois, jamais tout le catalogue pendant la démonstration.
5. Renseigner le manifeste uniquement avec preuves réelles ; accepté par le transport n'est pas livré ou lu. Exporter et vérifier le film, remettre les réglages et la taille du navigateur.

Pas de nouvel email envoyé pendant cette reprise. Aucun secret, aucun message reçu privé copié dans le montage.

## Diagnostic après captures des réglages du propriétaire

Les trois captures du3novembre montrent Navigateur activé, navigation autorisée pour kamicastle.art et CDP activé. Le réglage utilisateur est donc bien présent. Un nouvel essai échoue encore. Réinitialisation de la session cua_repl effectuée (elle ne modifie pas les permissions ni ne ferme les onglets) : l'inventaire retourne les applications natives, mais zéro navigateur et « Local browser use is disabled in Work settings ». Les anciens handles reprise/br5/portfolioTab sont maintenant invalides puisqu'effacés par cette réinitialisation. Il faudra récupérer l'onglet existant via l'inventaire après restauration de la liaison. Aucun élargissement des droits, aucune suppression des données du navigateur et aucun envoi. Hypothèse : incohérence entre réglage affiché et autorisation transmise à la session ; cause non prouvée. Prochaine mesure utilisateur possible : fermer complètement puis rouvrir l'application, sans effacer sessions ni données.

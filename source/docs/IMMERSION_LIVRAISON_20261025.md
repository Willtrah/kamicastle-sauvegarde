# Kami — livraison immersion, 25 octobre 2026

## Reprendre au bon endroit

Application locale : `C:/Users/jawad/Documents/Playground/kami-immersion-20261025/source`. L'ancien `Documents/joanna-albert-site` reste intact. Le dépôt local est un snapshot, pas un clone complet : son commit initial `90d4fd1` correspond aux sources distantes `48f79fb`. Ne jamais pousser cet historique local à la place de main. Publication par nouveaux blobs/arbre Git sur la base distante, branche d'essai, puis PR.

Pendant la recette, main a avancé à `805fd8bad8875133a2bab56488972ca2660c457d`. Les 15 fichiers source des évolutions de Claude (sélecteur Nexus, contraste, notes) ont été intégrés ; conflit unique de l'en-tête App résolu en conservant le bouton de teinte et la signature. Le choix Nexus public est donc le travail de Claude, réutilisé sans seconde préférence concurrente. Les demandes d'images dans l'assistante, présentes dans des rapports distants d'échec, n'ont pas été développées dans cette passe graphique.

## Intention et choix

Fusion de l'observatoire interactif de Claude avec un atelier nocturne en papier et lumière. Le mouvement est périphérique ; les annonces gardent des surfaces lisibles. Les skills `kami-direction-artistique` et `frontend-design` ont servi à la hiérarchie, aux matières et au rythme. L'immersion et les vidéos répondent à la demande actuelle, qui dépasse l'ancienne direction papier uniquement.

- `FondCinema.tsx` / `fond-cinema.css` : vidéo locale différée de 1 400 ms, poster permanent, voile et grain. Pas de téléchargement MP4 en économie de données ou mouvement réduit ; préférences suivies à chaud. Pause explicite mémorisée, pause en arrière-plan, protection contre les événements de lecture tardifs et repli sur erreur.
- `SignatureKami.tsx` / `signature-kami.css` : signature SVG articulée, 2 secondes à 12 poses/s, au plus une fois par jour, interrompue par interaction/préférence/masquage. Version statique dans la navigation. Les noms personnalisés restent visibles.
- `GlypheAtelier.tsx` : six outils dessinés en SVG pour les univers ; aucune œuvre inventée attribuée à Joanna.
- `useMatiereCarte.ts` / `Offre.tsx` : léger reflet et inclinaison, géométrie en cache, RAF arrêté au repos, pas d'état React par image. Réinitialisation immédiate en mouvement réduit, onglet masqué, sortie du pointeur ; exclut le tactile.
- `Kami.tsx` : astrolabe existant conservé, nettoyage des minuteries, contrôle de relance accessible au clavier, neutralisation du mouvement réduit.
- `immersion.css` / `App.tsx` : respirations, indicateurs en deux colonnes, boutons contrastés, repères de cadrage, titres en casse de phrase, navigation/dock/panneau basés sur les mêmes hauteurs et safe areas. Les cadres givrés s'estompent après la transition pour libérer la navigation.
- `shared/decors.ts`, `decors.tsx`, assistante : `ciel` devient Jardin de papier, `cinema` est un alias visible, `cosmos` conserve le ciel Canvas historique ; prairie/photo restent disponibles. Le parseur donne priorité à « décor cosmos » et annonce le véritable nom du décor.
- `planete-kami.css` : le champ public « Je cherche… » utilise une encre opaque #241343 sur papier #fffaff. Un sélecteur local plus spécifique empêche la règle globale des champs sombres de l'écraser. Cette surface garde ses encres propres dans les deux thèmes.
- `vite.config.ts` : Three reste chargé à la demande pour l'igloo, dans un chunk séparé. Aucune dépendance ajoutée, aucun seuil d'avertissement relevé.

Alternatives conservées : ciel Canvas, prairie SVG, photo, globe, astrolabe, hologramme, Planète Kami, igloo Three. Pas de nouveau moteur WebGL plein écran ; une vidéo légère pour l'ambiance et du code pour les interactions. Les vidéos ont une teinte lilas/cyan fixe : les jetons d'interface restent personnalisables, les pixels du film ne changent pas de palette.

## Médias et provenance

Higgsfield Seedance 2.5, scènes originales sans personnage, audio ni marque. Jardin : job `8a314a84-754d-4e18-9f00-1f90861efe3f`, 8 s 720p, 56 crédits. Glace : `d7b203ba-b185-4111-9f34-8c6544c7fa2d`, 6 s 720p, 42 crédits. Premier jardin `4a6fa752-81b1-4ab7-adec-9d8b87db657f` échoué et recrédité. Total des deux résultats : 98 crédits.

Fichiers dans `client/public/media/` : jardin MP4 820 977 octets + WebP 38 832 ; glace MP4 491 611 + WebP 42 284. Total 1 393 704 octets. Encodage FFmpeg H.264 CRF27, yuv420p, faststart, sans audio, 24 ips, concaténation avant/arrière : boucles 16 s et 12 s. Le mouvement s'inverse à mi-parcours. Pas de faux agrandissement 1080p. Originals conservés dans `Playground/.work/kami-media-originals`.

Le son glacé existant et les lettres courtes de Claude sont conservés. La recette a ouvert une lettre de 69 mots ; aucun envoi de candidature ni de message réel n'a été effectué.

## Validation finale locale

Après intégration des évolutions distantes : `npm run check` sans erreur ; `npm test` **107/107** (10 fichiers) ; `npm run build` réussi en 8,97 s, aucun avertissement. Neuf nouveaux tests couvrent vidéo, préférences à chaud, événements tardifs, repli, démontage et arrêt des RAF ; un test distingue Cosmos du décor cinéma. Les quatre tests Nexus de Claude sont conservés.

JS de l'entrée principale : 78,39 Ko gzip, auquel s'ajoute le partagé 125,82 Ko gzip — ne pas présenter 78 Ko comme le coût total. Three différé : 124,77 Ko gzip. CSS principal : 40,24 Ko gzip. Deux posters/vidéos locaux ; aucun CDN ajouté.

Recette navigateur intégré : 390 × 844 et 1440 × 900 ; accueil, offres, lettre, atelier, glace, Nexus bleu/rouge, papier clair/salle noire. Lecture des deux MP4 réellement observée (readyState 4). Champ planète rempli sans envoyer : encre calculée rgb(36,19,67), papier rgb(255,250,255), 16 px dans les deux thèmes. Sélecteur de Claude bascule effectivement `data-nexus-teinte` en bleu. Pas de débordement horizontal mobile : 375 px de contenu pour 390 px de fenêtre, avec barre de défilement.

Panneau privé testé uniquement avec un serveur local isolé (`tmp/recette.config.ts`, port 5196, endpoints simulés, sans écriture distante) : navigation y768–844, dock y698–756, panneau y26–688 ; espaces respectifs de 12 et 10 px. Échap ferme le panneau depuis son champ et rend le focus. Configuration de recette ignorée par Git, jamais publiée.

Contrastes calculés sur les cartes en composant la transparence sur le fond extrême défavorable : texte principal clair 15,88:1 / sombre 14,63:1 ; secondaire 6,09:1 / 6,48:1 ; boutons 16,65:1 / 18,80:1. Vérification ciblée, pas certification WCAG globale.

Preuves : `C:/Users/jawad/Documents/Playground/SITE_JOANNA/06_CONTROLES/KAMI_IMMERSION_20261025/` (captures et JSON de couleurs). Le mouvement réduit et saveData sont testés en jsdom ; pas de recette Safari/iPhone matériel, de Lighthouse/Axe global, de mesure CLS ni de garantie 60 fps. Les anciens scripts QA ciblent un ancien port et n'ont pas été utilisés comme preuve actuelle.

## Agents et limites de reprise

Codex : intégration et recette. `audit_immersion_actuel` : audit préalable sans édition. `signature_papier` : proposition isolée, intégrée par Codex. `revue_immersion_finale` : audit statique, a relevé la priorité Cosmos, le nom personnalisé masqué et la cascade CSS du chat ; corrections appliquées. Sa tâche Nexus a été interrompue avant initialisation après découverte de l'évolution distante, sans modification. `passation_immersion` : cartographie et calculs de contrastes, brouillon dans `.work/passation-immersion.md`.

La publication doit préserver l'arbre distant complet, les données réelles et les évolutions concurrentes. Vérifier à nouveau main avant PR. Le workflow d'essai peut réussir même quand une commande échoue : lire `verif-essai/build.txt`, `tests.txt`, `types.txt` et rechercher `ECHEC`. Les hash de livraison/publication seront consignés dans le journal partagé après exécution.

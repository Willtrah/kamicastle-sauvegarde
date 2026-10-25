# Pause — Kami Constellation

Arrêt demandé par l’utilisateur le 16 octobre 2026 à 14 h 14 (heure française). Ne pas continuer automatiquement. Reprendre seulement sur demande.

## Mission actuelle

L’utilisateur a rejeté le niveau visuel de Kami V3 et demandé une **maquette interactive astrale**, avec profondeur, nébuleuse, carrés flottants, étoiles, animations et navigation ludique, tout en restant un outil professionnel de veille emploi. Le fonctionnement connecté attendra. Bouton **Postuler** autorisé pour la maquette, sans aucun envoi réel. Aucune dédicace, romantisme ou signature personnelle. Documenter intégralement le travail pour une autre IA.

## État réel au moment de la pause

- Copie de travail : `/home/ubuntu/joanna-work`.
- Maquette : seconde entrée Vite `/constellation.html`. L’application V3 reste sur `/index.html`, sans remplacement.
- **Maquette non transférée sur Windows, non commitée, non déployée.**
- Dernière V3 Windows connue : commit `14c8dd0 etape-04: interface Kami V3 immersion, recette et mesures`. Vérifier Git et modifications concurrentes avant tout transfert.
- Projet canonique Windows : `C:\Users\jawad\Documents\joanna-albert-site`.
- Montage Gemini vérifié le 16 octobre : `/mnt/2185dd8e-2acb-41f7-b19e-ee6c91974d59/gemini`.
- Aperçu local sandbox répondait HTTP 200 : `http://127.0.0.1:4190/constellation.html`. Ce n’est pas un déploiement. Les serveurs pourront être arrêtés pendant la pause : les redémarrer au besoin.

## Code créé / modifié

| Chemin relatif au projet | Rôle / état |
|---|---|
| `client/constellation.html` | Seconde entrée HTML, préchargements locaux, favicon SVG inline |
| `client/src/constellation/main.tsx` | Entrée React séparée |
| `client/src/constellation/Constellation.tsx` | Héros, carrés flottants, étoile du jour, carte interactive, filtres, offres, orbite de suivi, profil, dialogue de score, préparation, Postuler local, comète, étoiles filantes, navigation |
| `client/src/constellation/Ciel.ts` | WebGL natif : étoiles en profondeur, scintillement, traînées de vitesse lumière, repli et mouvement réduit |
| `client/src/constellation/donnees.ts` | 12 exemples fictifs analysés par le vrai moteur de score existant |
| `client/src/constellation/constellation.css` | Identité astrale, responsive, dialogues, animations, polices locales |
| `client/src/constellation/assets/*` | Nébuleuses paysage/portrait WebP et polices locales |
| `vite.config.ts` | Build à deux entrées : index et constellation |
| `package.json`, `package-lock.json` | Instrument Serif ajouté ; Three.js testé puis retiré, non utilisé |
| `MANIFEST.md` | Inventaire Constellation ajouté au point de pause |

## Ressources et inspiration

- Les six reels Instagram indiqués par l’utilisateur ont été récupérés et analysés comme références privées : `/home/ubuntu/joanna-qa/inspiration/`.
- Synthèse : `/home/ubuntu/joanna-qa/inspiration/SYNTHESE_INSPIRATION.md`.
- Liens : `DYSt7HORtMS`, `DeSIQtIRBcP`, `Da5njFZMGCK`, `DXuDugDiCzV`, `DZaZNYzCcsx`, `DXM0IeKjOp5` sous `https://www.instagram.com/reel/<id>/`.
- Kit premium JAUNE lu sur Windows : `C:\Users\jawad\Documents\Playground\KIT_SITES_PREMIUM`. Référence de méthode, ne pas copier l’identité.
- Nébuleuses originales générées : `/home/ubuntu/joanna-qa/astral/nebuleuse-paysage.png`, `nebuleuse-portrait.png`, converties en WebP locaux (environ 136 et 138 Ko).
- Pas de vidéo intégrée, pas de service externe nécessaire à l’exécution. Pas d’abonnement externe acheté.

## Interactions réellement présentes

- Cartes d’offres flottantes, profondeur et réaction au pointeur sur ordinateur.
- Maintenir pour décoller : souris, toucher ou barre d’espace ; passage en vitesse lumière puis carte.
- Clic/toucher dans le ciel : étoile filante décorative ; passages aléatoires espacés dans le héros.
- Trois constellations, filtres par spécialité et seuil de score ; étoile cliquable ouvrant la fiche.
- Score détaillé reprenant le moteur du projet, aucune compétence inventée.
- Postuler ouvre la préparation ; confirmation ne fait qu’enregistrer un statut local et déclencher une comète. Message explicite : aucun e-mail, formulaire ou message envoyé.
- Stockage séparé : `kami-constellation-maquette-v1` ; ne pas présenter ce statut comme candidature réellement envoyée.
- Dialogue : focus initial, piège de focus, Échap, retour au déclencheur.
- Mouvement réduit : zéro animation active mesurée ; canvas présent mais cela ne prouve pas une boucle animée.

## Validations du 16 octobre

- TypeScript : OK.
- Vitest : **37/37**.
- Playwright application V3 : **10/10** (Chromium sandbox, config dédiée).
- Build production à deux entrées : OK. Attention `NODE_ENV=development` dans le sandbox : toujours builder avec `NODE_ENV=production`.
- Maquette : JS spécifique **12,84 Ko gzip**, socle partagé **110,14 Ko gzip** ; CSS **8,06 Ko gzip** avant les dernières petites corrections de contraste (remesurer à la reprise).
- Axe page complète bureau/mobile/mouvement réduit : **0 violation détectée**, mais environ 270 nœuds de contraste incomplets (fonds complexes). Ne pas assimiler cela à une certification AA.
- Aucune cible visible de page sous 44 × 44 lors du contrôle ; cases de préparation associées à des labels étendus.
- Aucun débordement horizontal (1440 / 390), aucune erreur console, aucune requête externe lors des audits.
- Navigation corrigée : l’apparition translateY(40px) décalait les ancres. `allerA` calcule offsetTop hors transformation ; titres à 84 px mobile / 162 px bureau. Navigation testée Carte / Offres / Orbite / Profil.
- Contraste évalué au pixel, rendu statique réduit, 1173 textes visibles échantillonnés : **1 cas sous AA à corriger**, étiquette `Exemple` de plaque sur mobile, ratio approximatif 3,84 (seuil 4,5). Méthode : fond au percentile 95, textes non recouverts ; échantillonnage, pas certification exhaustive.
- Corrections déjà appliquées : barre navigation plus opaque, aide du héros éclaircie, étoiles mobile moins volumineuses, cases préparation stylisées, voile mobile plus dense, signes % et anneaux corrigés.

## Point exact restant

Dernière inspection : `Exemple` est rendu `<span className="etat discret">Exemple</span>` dans `Constellation.tsx` (vers ligne 517). **Ne pas modifier maintenant : pause demandée.** À la reprise, renforcer cette étiquette sans écraser les autres états, puis vérifier les contrastes restants.

Ensuite :
1. Relire les compétences pertinentes et les instructions locales avant toute modification.
2. Finir la recette maquette, sauvegarder scripts QA réutilisables plutôt que les tests temporaires supprimés ; ajouter des tests dédiés.
3. Mesurer Lighthouse / coût WebGL sans promettre un résultat non mesuré ; vérifier iPhone/Safari réel si disponible.
4. Rédiger le dossier de passation intégral, mettre à jour JOURNAL et MANIFEST.
5. Vérifier Git Windows, sauvegarder, transférer seulement les fichiers concernés, installer dépendances, revalider Chrome Windows, commit propre sans push ni publication automatique.
6. Livrer un aperçu réellement accessible et des captures, sans confondre maquette et collecte active.

## Captures et mesures

- Captures maquette : `/home/ubuntu/joanna-qa/constellation/` (bureau et mobile, héros, warp, carte, offres, fiche, préparation, orbite, profil, mouvement réduit).
- Dernière carte mobile corrigée : `mobile-carte.png`.
- Mesure contraste : `/home/ubuntu/joanna-qa/contraste/elements.json` et `*-fond.png`.
- Notes V3 : `/home/ubuntu/passerelle-joanna/NOTES_IMMERSION.md`.

## Confidentialité et limites

CV original, archives, références, maquettes historiques à conserver intacts. Ne pas publier le CV, les reels récupérés ou le dossier privé. Collecte réelle toujours non connectée ; annonces fictives marquées. L’utilisateur demande seulement la maquette pour cette étape.

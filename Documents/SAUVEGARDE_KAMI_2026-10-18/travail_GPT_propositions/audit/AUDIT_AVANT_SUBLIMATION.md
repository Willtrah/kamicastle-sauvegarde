# Audit de la version héritée — 18 octobre 2026

Lecture seule de l’application. Les seules écritures sont ces preuves et une proposition isolée `NexusCanvas.tsx` dans ce dossier. Aucun appel de mutation Chambre, aucune clé, aucun déploiement.

## Mesures

- Chrome Windows, 1440 × 900 et 390 × 844, clair/sombre, mouvement réduit pour captures reproductibles.
- Aucun débordement horizontal ni erreur JavaScript dans ces quatre parcours.
- Axe WCAG2A/AA : 0 violation détectée sur l’accueil mobile clair/sombre. Ce résultat automatique ne certifie pas les canvas, le clavier des satellites ou les autres écrans.
- Première carte à 1001 px desktop et **2526 px mobile** ; cartes mobiles **701–749 px**. Les cinq offres seules représentent près de quatre mètres CSS de défilement.
- Cibles trop petites : scènes 25 px de haut, Actualiser 27 px, Garder 40 px, Ma sélection 32,5 px, interrupteurs desktop 41,5 px ; détails dans `metrics.json`. Le relevé inclut aussi quelques liens textuels qui ne sont pas des boutons isolés.
- Aucune animation CSS persistante lors du mouvement réduit. Lecture code : Nexus ne gérait cependant pas le changement de préférence à chaud ni la visibilité.

## Priorités concrètes proposées à l’intégrateur

1. **Raccourcir le préambule mobile sans effacer la fantaisie.** `.modes-barre`, `.topbar-actions`, `.hero`, `.stories-grid`, `.filters` cumulent trois écrans avant une offre. Donner accès direct aux offres depuis le héros, passer les six univers en deux colonnes ou rail, regrouper les filtres avancés dans un volet repliable. Garder une scène spectaculaire visible, pas six blocs décoratifs empilés.
2. **Réduire la hauteur des cartes.** `.score-block`, `.fit` et `.offer-footer` répètent marges et cadres. Intégrer un score plus compact à l’en-tête, garder la dopesheet, afficher les deux résumés CV sans longs préambules et réserver l’explication détaillée à la fiche. Garder la typographie lisible plutôt que réduire le corps.
3. **Rendre les titres plus sensibles.** Le héros tout en Space Grotesk donne un aspect administratif ; Instrument Serif déjà présent dans l’Atelier peut porter une partie du titre avec retenue. Conserver le contraste violet/rose et les accents nacrés existants.
4. **Matière claire.** `--plane-*`, `.astral-deck-unified` et `.hero-search-hub` projettent des ombres noires massives en mode clair. Utiliser une ombre lavande à faible opacité et deux plans plus courts ; conserver les scènes foncées comme fenêtres, pas des panneaux tombant sur le papier.
5. **Cibles tactiles.** Donner min-height:44px aux commandes de scène, modes, sélection, sauvegarde et veille. Les contrôles de planète doivent également être recettés après ce changement pour éviter des collisions avec sa légende.
6. **Modes coexistants.** `App.tsx` permet Ice et Nexus simultanément. Ce n’est pas forcément une erreur si la fusion est voulue, mais il faut un arbitrage explicite : deux fonds opaques et deux moteurs concurrents sont coûteux, la préséance visuelle doit être claire. Ne pas supprimer arbitrairement une fusion demandée par un brief antérieur.
7. **Nexus : cycle de vie.** Proposition dans `NexusCanvas.tsx` : écoute reduced à chaud, pause sur document.hidden, reprise sans rattrapage, une pose statique en reduced, DPR 1 sur tactile / 1,5 desktop, cadence 30/60 Hz et vitesses normalisées au temps. Le shader artistique n’a pas été remplacé.
8. **Planète et clavier.** `.planete-calque` est aria-hidden mais porte des cercles cliquables ; les liens de la liste sont masqués tant que Détails est OFF. Fournir une liste/alternative immédiatement découvrable au clavier, garder les satellites décoratifs ou leur donner de vrais contrôles cohérents. Le bouton Mouvement annonce ON même quand la préférence système fige la scène : informer de cette priorité.
9. **Visionneuse Atelier.** `Decors.tsx` gère Échap et le focus d’entrée, mais ne piège pas le focus dans la boîte modale ; le reste peut être atteint au clavier. Un `<dialog>` natif ou un trap propre réglera ce point. La vidéo autoPlay loop doit aussi respecter mouvement réduit.
10. **Ton et précision.** « analysées sur 24 images/seconde » décrit le langage visuel, pas la collecte ; « Cadence & Cible » contient une date. Préférer des libellés de donnée exacts. Raccourcir les lettres dans leur générateur, avec une seule expérience attestée pertinente, formulation à la première personne singulier et une invitation simple à échanger.

## Données d’essai

Le texte « mve026vv » est visible dans le nom et l’accroche publics de la prévisualisation. Sa provenance est explicitement documentée dans `docs/PROMPT_GPT_ASTRAMAX.md:50` et `docs/A_FAIRE_PLUS_TARD.md:17` : bac d’essai de développement. `client/src/studio/api.ts` joint `X-Kami-Bac: test` à ses appels en DEV. Ce n’est pas une chaîne à corriger dans les sources ni à nettoyer en production. Aucun contenu de serveur n’a été modifié pour l’audit.

## Preuves et limites

- `audit.mjs`, `metrics.json`, 8 captures principaux états et variantes planète/atelier.
- `axe.mjs`, `axe.json`, 2 captures viewport mobile.
- Pas de Safari physique, pas de garantie 60 fps tout matériel, pas d’audit complet de la chambre privée.
- Les captures précèdent la passe racine ; ne pas les présenter comme état final.

# Kami Castle · L’Observatoire de poche

14 décembre 2026 · [Ouvrir Kami Castle](https://kamicastle.art/) · [PR 141](https://github.com/Willtrah/kamicastle-site/pull/141) · [Sources exactes](https://github.com/Willtrah/kamicastle-site/tree/868b1d764a2907935b57ce95519c348cb4de7a77/source)

Sur le téléphone, le château occupait la même place que les noms des portes et les informations de veille. Désormais, le regard descend du château vers les cinq portes, les compteurs et la recherche. Sur ordinateur, les offres se lisent à gauche et le château reste à droite.

| 360 × 623 · nuit | 390 × 844 · jour |
| --- | --- |
| ![Le château au premier écran](preuves/telephone.jpg) | ![Jour et première offre](preuves/mobile-jour.jpg) |

[Vue mobile de nuit](preuves/mobile.jpg) · [Les scènes](preuves/scenes.jpg) · [Bureau de nuit](preuves/bureau.jpg) · [Bureau de jour](preuves/bureau-jour.jpg)

Les captures proviennent du site construit en local avec le catalogue du dépôt. Le nombre d’offres et la date de collecte ne décrivent pas la veille privée en ligne.

## Ce que chaque héritage a changé

- La [mission de Fable](../11_heritage_argon/01_ANALYSES_VIDEO/archives_623_reels/kami-beta-mission.md) et la [direction du Château de papier](../11_heritage_argon/01_ANALYSES_VIDEO/archives_623_reels/BETA_DIRECTION.md) ont guidé le choix du papier découpé, de la lumière et des arches. Le [carnet de bêta](../11_heritage_argon/01_ANALYSES_VIDEO/archives_623_reels/BETA_INSPIRATION.md) place les actions du jour dès l’entrée.
- La [bibliothèque issue de 623 réels](../08_heritage_claude_fable/08_tresors_623_reels_et_skills/BIBLIOTHEQUE_SKILLS.md) a servi à choisir les effets qui restent lisibles avec peu de couches. Le nouveau décor nocturne décline la vue du château de la bêta en deux WebP. Pas de vidéo à décoder pour ouvrir la page.
- Les [passages de Carbon](../operation_incarnation_carbon/POINT_DE_REPRISE.md) conservent leurs destinations. Touchez Kami ou Dark Kami pour ouvrir le dialogue, « Joute » pour les entendre ensemble et « 360° » pour faire tourner la maquette. La voix de Dark Kami vient de la [PR 140](https://github.com/Willtrah/kamicastle-site/pull/140).
- Le [mandat de Neon](../11_heritage_argon/PROMPT_NEON_REFONTE_CARTE_BLANCHE_EGO.md) et le [chapitre VI du Livre magique](../LE_LIVRE_MAGIQUE.md) ont guidé les contrôles de fluidité et de reprise. Le calcul des scores passe hors du fil principal et le moteur reste utilisable quand le navigateur refuse ce mode.
- La proposition de la [PR 139](https://github.com/Willtrah/kamicastle-site/pull/139) fournit le dessin de l’Igloo léger. Sur téléphone, la 3D démarre à la demande.

## Retrouver les essais

La [fiche de passation](source/docs/JOURNAL.md) contient les mesures et les limites. Les [huit parcours Playwright](source/tests/chateau-mobile.spec.ts) couvrent les portes, la largeur, le clavier, les sélections et les retours. À 360 px, une porte mesure au moins 65 × 72 px. Le balayage de la sélection a aussi été vérifié en émulant un doigt dans Chromium.

Le [manifeste](source/MANIFEST.md) inventorie les fichiers. Le sous-dossier `source` reproduit exactement les 15 fichiers de la modification du dépôt principal. Pour reconstruire le site complet, partir du commit [`868b1d76`](https://github.com/Willtrah/kamicastle-site/commit/868b1d764a2907935b57ce95519c348cb4de7a77) dans ce dépôt. Pour contrôler les 15 fichiers et les six captures depuis le dossier de cette archive, exécuter `sha256sum -c SHA256SUMS`.

Les deux budgets encore ouverts sont la performance Lighthouse sur mobile et la taille du JavaScript préchargé. La vérification locale ne couvre ni un téléphone physique ni une session privée de production.

Fusion sur la branche principale du site · [commit 62bbe725](https://github.com/Willtrah/kamicastle-site/commit/62bbe725499546900a526139a749a51c568be63b) · [contrôles validés](https://github.com/Willtrah/kamicastle-site/actions/runs/49181039956) · [journal de la mise en ligne](https://github.com/Willtrah/kamicastle-site/actions/runs/49181163161).

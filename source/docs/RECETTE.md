# Recette V3 « Immersion » — 14 octobre 2026
Recette finale sur le PC Windows, avec Chrome installé, piloté par Playwright dans des profils jetables (pas le profil de l’utilisateur). Mêmes scripts qu’en V2 (`qa:visual`, `qa:lighthouse`), sans modification. Une recette préalable a été faite dans le sandbox Manus avec Chromium système, via des copies de configuration propres au sandbox qui ne sont pas versionnées. Aucun test de candidature, aucun contact réel en fixture, aucun envoi.

## Mesures V3 (build final, Chrome Windows)
| Contrôle | Résultat mesuré |
|---|---|
| TypeScript, tests unitaires, build | `npm run check` réussi ; `npm run test` 37/37 ; `npm run build` réussi |
| Parcours navigateur | 10/10 (5 scénarios × ordinateur et mobile tactile émulé) |
| Lighthouse mobile, passage 1 | Accueil 95 clair / 98 sombre ; offres 94 clair / 99 sombre |
| Lighthouse mobile, passage 2 (rapports conservés) | Accueil 99 / 98 ; offres 98 / 96 |
| Accessibilité / bonnes pratiques Lighthouse | 100 / 100 sur les 8 audits |
| TBT, passage 2 | 140, 160, 160 et 210 ms |
| CLS accueil / offres | 0,0118 à 0,0125 / 0,0009 à 0,0010 (deux thèmes) |
| JS initial gzip | 120,60 Ko (V2 : 119,46 Ko) |
| CSS gzip | 7,66 Ko (V2 : 5,63 Ko), grain papier SVG inclus, sans requête |
| Polices | 2 WOFF2 locales, inchangées |
| Axe WCAG 2 A/AA et 2.1 AA | 0 violation sur les 28 combinaisons |
| Débordement horizontal | 0, à 390 et 1440 px |
| Cibles interactives | Aucune cible mesurée sous 44 × 44 px |
| JavaScript dans le navigateur | 0 erreur |
| Confidentialité à l’exécution | 0 ressource externe sur les parcours mesurés |
| Reduced-motion | Signature directement en pose finale ; cercle rouge sans tracé animé |
| Clavier | Lien d’évitement, navigation et focus contrôlés en E2E |
| `npm audit --omit=dev` (sandbox) | 0 vulnérabilité |

Lecture honnête : le score de performance varie d’un passage à l’autre parce que la machine fait varier le TBT. Sur 8 mesures, 7 atteignent au moins 95 et une est à 94 (offres en thème clair, passage 1). Les autres critères de la barre de qualité sont stables. Ce sont des mesures locales : rien n’a été mesuré sur un site hébergé. Les audits automatisés ne remplacent ni la lecture des annonces ni une recette sur un iPhone physique. Rapports JSON/HTML sous `design/captures/application/lighthouse/`, données Axe et dimensions dans `design/captures/application/mesures.json`.

## Coût de rendu V2 → V3 (banc sandbox)
Page Offres en 390 × 844, processeur ralenti ×4, médiane de 5 chargements (temps total des tâches du fil principal) :

| Version | Thème clair | Salle noire |
|---|---|---|
| V2 | 1 440 ms | 1 418 ms |
| V3 avant optimisation | 2 044 ms | 2 157 ms |
| V3 livrée | 1 658 ms | 1 678 ms |

Contributions mesurées en retirant chaque traitement un par un : `text-wrap:pretty` sur tous les paragraphes environ −20 %, grain papier environ −12 %, faisceau de projection environ −10 %, animation du cercle rouge sur chaque carte environ −40 % du style/layout. Retenu : césure soignée limitée aux textes d’accroche, cercle animé seulement sur l’offre vedette et la feuille de détail, thème posé avant le premier rendu (un recalcul complet du style et un flash clair évités en Salle noire). Le grain et le faisceau sont conservés : ils portent l’identité papier et la salle de projection. Le surcoût restant est d’environ 16 % par rapport à la V2.

## Contrastes calculés
Palette inchangée depuis la V2. Rapports sur papier / feuille, calcul WCAG des luminances RGB :
| Texte | Clair | Salle noire |
|---|---|---|
| Encre | 14,45 / 15,37 | 15,42 / 14,14 |
| Graphite | 6,17 / 6,57 | 8,04 / 7,38 |
| Rouge clé | 5,25 / 5,59 | 6,01 / 5,51 |
| Bleu rough interactif | 5,25 / 5,59 | 8,36 / 7,67 |
| Générique (fond nuit #15133A) | encre 15,42 / graphite 8,04 | identique |

Pastilles de calque non textuelles. Corps de texte, champs et descriptions en 16 px ; navigation et indications système plus compactes.

## Captures
32 captures régénérées par Chrome Windows : 7 écrans × 2 tailles × 2 thèmes (390 × 844 et 1440 × 900), plus 4 vues de liste défilées. Écrans : today, offres, offre-exemple-3, contacts, profil, ajouter, sources. Inspection visuelle de l’accueil, de la liste, du détail, du profil et des contacts dans les deux thèmes, de pages entières (accueil, profil), et d’une image intermédiaire de la signature (0,8 s). Pas de contrôle sur un iPhone physique.

## Tests de parcours
Contrat inchangé (`tests/parcours.spec.ts`) : filtres cumulables et remise à zéro, score sur cinq critères, lien EXEMPLE désactivé, mode sans exemples vide, import local avec e-mail du texte, statut conservé après rechargement, doublon refusé, fichier invalide avec erreur visible, clavier et reduced-motion, signature terminée en deux secondes et jouée une seule fois par jour. Les contextes de test sont jetables : leurs imports n’apparaissent pas dans le navigateur de Joanna.

## Réexécution
Dans la racine : `npm run check`, `npm run test`, `npm run test:e2e`.
Avec `npm run dev -- --port 5173 --strictPort` actif : `npm run qa:visual`.
Avec `npm run build` puis `npm run preview -- --port 4173 --strictPort` actif : `npm run qa:lighthouse`.
Le script Lighthouse utilise Chrome au chemin standard Windows et des profils propres sous `tmp/`. Dans un environnement Linux, définir `NODE_ENV=production` pour le build, sinon Vite produit un bundle de développement.

## Historique V2 (7 octobre 2026)
Lighthouse accueil/offres 100/100/100, CLS 0,01704 / 0,000335, JS 119,46 Ko gzip, Axe 0 sur 28 combinaisons, 32 captures. Détails dans `docs/JOURNAL.md`, phases 2 et 3.

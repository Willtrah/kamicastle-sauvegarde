# Britannia — Endless Green Plains V2 High

## Statut

Zone représentative 250 × 250 m reconstruite après rejet de la V1 pour aspect trop low-poly.

- Blender source éditable : `britannia_endless_plains_v2_high.blend`
- 10 vues finales 1280 × 720 inspectées
- 20 formations rocheuses, 3 LOD par formation
- 4 chunks de terrain
- herbe géométrique, vent source, fleurs, arbres, eau, collisions et marqueurs
- V1 conservée sans écrasement

Cette passe corrige la facettisation visible, mais n'est pas déclarée AAA finale. Les masses rocheuses sont désormais lisses et denses ; les limites restantes sont surtout la simplicité des canopées, la stylisation des nuages et certaines transitions de berge trop graphiques.

## Corrections effectuées après inspection

1. Rochers LOD0 portés à 48 segments × 24 anneaux, profils continus et bruit large cohérent ; suppression des terrasses radiales et du bruit vertex aléatoire qui produisaient des facettes.
2. Arche/falaise héro portée à 72 × 32 sections, surface continue et déformation sinusoïdale.
3. Suppression de la mousse assignée face par face ; remplacement par un shader procédural continu orienté par la normale, bruit de couleur et microrelief.
4. Canopées reconstruites avec davantage de petites touffes lisses, branches/troncs plus denses et feuillage plus lumineux.
5. Éclairage recalibré : contraste AgX réduit, fill frontal renforcé, ombres moins bouchées.
6. Berges lissées par rubans dédiés et caméra d'arène corrigée après deux inspections rejetées.

## Évaluation visuelle honnête

| Catégorie | Note | Observation |
|---|---:|---|
| Direction artistique | 6.8/10 | Palette anime claire et lecture immédiate ; encore trop simple dans les arbres et les nuages. |
| Fidélité Seven Deadly Sins | 6.5/10 | Grandes plaines, ciel bleu, roches claires et silhouettes monumentales présents ; manque encore la richesse de détail d'un jeu commercial. |
| Terrain | 6.7/10 | Relief continu, quatre chunks et parcours lisible ; certaines transitions de berge restent trop graphiques en vue aérienne. |
| Végétation | 6.2/10 | Herbe géométrique dense, variations, fleurs et vent source ; canopées encore rondes et peu feuillues. |
| Matériaux | 7.0/10 | Pierre continue avec variation, mousse organique et micro-bump ; exports GLB utilisent un fallback plus simple que le shader Blender. |
| Composition | 6.8/10 | Le parcours, la falaise héro et les plans de profondeur fonctionnent ; les limites de la tranche restent visibles sur les vues de contrôle aériennes. |
| Éclairage | 7.1/10 | Les détails ne sont plus noyés ; les ombres restent fortes sous les arbres dans certains angles. |
| Immersion | 6.4/10 | Bonne sensation d'espace au niveau joueur ; répétition des touffes et horizon stylisé encore perceptibles. |
| Jouabilité | 7.5/10 | Route source validée à pas de 3 m, grande clairière de combat, collisions simplifiées et destructibles marqués ; aucun playtest moteur réel. |
| Performances | 6.6/10 | LOD, chunks et collisions séparées présents ; 483 980 triangles au réimport runtime, budget encore provisoire sans profilage Roblox. |

## Validation technique

- Audit Blender : `REVIEW_REQUIRED`, 207 objets mesh, 159 meshes uniques, 461 320 triangles source uniques, 688 384 triangles évalués. Les 49 flags concernent uniquement des proxies collision/review sans matériau.
- GLB runtime : contrôles structurels passés, 37 meshes, 65 nodes, 52 primitives, 8 898 216 octets.
- Kit roche : contrôles structurels passés, 60 meshes, 60 nodes, 88 400 triangles uniques déclarés.
- Réimport propre Blender : PASS pour runtime, kit roche et chunk représentatif ; UV présents sur tous les meshes réimportés.
- Manifest : structure PASS, 26 assets, 4 cellules, 4 zones, 24 instances, 2 marqueurs.
- Navigation source : PASS du spawn au goal, pente maximale testée 42°.
- Roblox Studio : connexion `Place1` détectée, mais le proxy ne fournit pas d'import local GLB. Import, rendu moteur et mesure 60 FPS restent donc non testés et ne sont pas revendiqués.

## Limites à traiter avant extension 4 × 4 km

1. Remplacer les canopées en amas ronds par des feuillages à cartes/branches plus fins.
2. Refaire les berges en spline avec talus sculpté afin d'éliminer les derniers bords en dents de scie visibles en hauteur.
3. Ajouter brouillard atmosphérique et nuages volumétriques plus crédibles.
4. Importer dans Roblox Studio, vérifier collisions, échelle, streaming, draw calls et FPS sur appareil cible.

Conclusion : la plainte « trop low-poly » est corrigée sur les rochers et falaises, mais la zone reste une tranche artistique V2 à valider, pas un environnement AAA déclaré terminé.

# Chapitre XXVIII — Les briques AAA ne font pas le château

Titre proposé par Bond, Nova5 baptise.

Source : reel de damyx.ai du 14 décembre 2026, https://www.instagram.com/reel/Dg7RTkWK2T4/ — dix dépôts GitHub présentés comme les briques gratuites des jeux PlayStation, cinq nommés, cinq cachés derrière un guide envoyé en DM contre un commentaire.

## Désavantages d'abord

1. **Cinq dépôts sur dix sont inconnus.** Le reel nomme Jolt Physics, Terrain3D, Effekseer, Voxel Tools et Recast Navigation. Les cinq autres ne sont que des catégories : textures, animation des personnages, modèles 3D plus rapides, terrain procédural, ton propre moteur. Tant que le guide n'est pas reçu, leurs noms, licences et qualité sont non établis. Des listes similaires circulent avec Material Maker, ozz-animation, meshoptimizer, FastNoise2 et The Forge : ce sont des candidats probables, pas les dépôts prouvés de damyx.ai.
2. **« AAA » est une promesse publicitaire.** Ces bibliothèques sont de vraies briques professionnelles, mais un jeu AAA, c'est aussi des années d'art, d'animation, de level design, de tests et d'optimisation. Claude Code branché sur dix dépôts ne produit pas Horizon Forbidden West.
3. **La moitié est pensée Godot, pas web.** Kamicastle vit dans le navigateur, Three.js, téléphone d'abord. Terrain3D et Voxel Tools sont des extensions Godot 4 en C++ : excellentes dans Godot, pas branchables telles quelles dans notre Chambre. Les adopter voudrait dire changer de moteur ou porter les idées.
4. **Gratuit ne veut pas dire sans conditions.** Quatre licences MIT et une zlib : usage commercial permis, mais notices de copyright à conserver. Les assets de démo de chaque dépôt ont leurs propres droits et ne suivent pas automatiquement.
5. **Le coût caché, c'est l'intégration.** Physique, terrain, particules, voxels et navigation doivent parler ensemble, tenir 60 FPS sur téléphone et ne pas casser l'existant. Chaque brique ajoutée sans preuve téléphone est une dette.

## Ce qui est vérifié

- **Jolt Physics** — https://github.com/jrouwe/JoltPhysics — MIT, C++, 13 355 étoiles au 20 décembre 2026. Son README confirme l'usage dans Horizon Forbidden West et Death Stranding 2. Corps rigides, collisions, véhicules, ragdolls. Portage web officiel JoltPhysics.js en WebAssembly : c'est la brique la plus directement utile à Kamicastle pour des collisions réelles, la voiture qui s'abîme, les bâtiments qui cassent sous les pouvoirs Z. À comparer honnêtement à Rapier déjà connu de l'archipel avant tout remplacement.
- **Terrain3D** — https://github.com/TokisanGames/Terrain3D — MIT, C++ GDExtension Godot 4, 5 430 étoiles. Terrains éditables jusqu'à environ 65 km, sculpture, peinture, trous, feuillage instancié. Pour Kamicastle : référence de méthode pour la map immense et les districts, pas une dépendance web directe.
- **Effekseer** — https://github.com/effekseer/Effekseer — MIT, éditeur d'effets de particules, runtimes DirectX/OpenGL/Unity/Unreal/WebGL. Le runtime WebGL existe : https://github.com/effekseer/EffekseerForWebGL — MIT aussi. Pour Kamicastle : aura, explosions, sorts, impacts avec panache, à condition de prouver le poids et les FPS sur téléphone.
- **Voxel Tools** — https://github.com/Zylann/godot_voxel — MIT, module voxel pour Godot, 4 468 étoiles. Mondes creusables, grottes, tunnels, chargement dynamique. Pour Kamicastle : l'idée de destruction creusable est précieuse pour les pouvoirs Z, mais l'implémentation web devra être la nôtre ou passer par une bibliothèque voxel JavaScript à vérifier séparément.
- **Recast Navigation** — https://github.com/recastnavigation/recastnavigation — zlib, C++, 8 849 étoiles. Navmesh, pathfinding Detour, foules DetourCrowd. Pour Kamicastle : PNJ, penguins, corbeau, foule du château qui se déplace sans se rentrer dedans. Portage WebAssembly à vérifier avant promesse ; sinon navmesh précalculé hors ligne et lecture légère dans le navigateur.

## Verdict

**Solide comme carte de briques professionnelles, Fragile comme promesse « jeux AAA gratuits ».** Les cinq dépôts nommés sont réels, actifs, sous licences permissives. Deux sont directement exploitables dans notre web après preuve : Jolt via WebAssembly et Effekseer via son runtime WebGL. Recast est un candidat sérieux sous condition de portage. Terrain3D et Voxel Tools sont des références Godot dont on prend les idées, pas le code tel quel. Les cinq cachés restent inconnus : on ne les invente pas, on attend le guide ou on choisit nos propres briques en connaissance de cause.

Règle Kamicastle : une brique n'entre dans la Chambre qu'avec licence lue, poids mesuré, preuve téléphone FPS/p95 et un usage nommé. Un seul bon système prouvé vaut mieux que dix dépôts empilés.

# World Forge V4 — skill Antigravity

**Installation** : télécharger `game-assets-3d-local-v4.zip` et `install-v4.ps1`, ouvrir PowerShell à la racine du projet, puis lancer :

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "$HOME\Downloads\install-v4.ps1"
```

Le script cherche le ZIP dans le projet, Téléchargements et le dossier de l'installateur. Si besoin, indiquer `-ZipPath "C:\chemin\game-assets-3d-local-v4.zip"`. Il sauvegarde les anciennes versions du skill dans `.skill-backups`, installe dans `.agents/skills/game-assets-3d-local` et tente une restauration en cas d'échec. Ne modifie pas les autres skills. Installation manuelle : extraire uniquement le dossier `game-assets-3d-local` dans `.agents/skills/` après sauvegarde de la version précédente. Recharger le workspace. Documentation : https://antigravity.google/docs/skills

**Usage** : demander à l'agent d'utiliser `game-assets-3d-local` V4, avec une direction artistique, le moteur et les contraintes. Il doit inspecter le projet, exécuter Blender et itérer, pas seulement écrire un script. Blender doit être installé localement. Pas de service payant supplémentaire, pas d'IA tierce. Antigravity reste soumis à son propre forfait.

**Exemple PowerShell** (depuis la racine du projet, adapter le chemin de Blender si absent du PATH) :
```powershell
$skill = Join-Path (Get-Location) '.agents\skills\game-assets-3d-local'
blender -b --factory-startup --python-exit-code 1 --python "$skill\scripts\generate_desert.py" -- --output "assets/maps/desert-test-v4" --size 240 --seed 41 --render
python "$skill\scripts\audit_glb.py" "assets/maps/desert-test-v4/desert.glb"
```
Le dossier de sortie ne doit pas déjà exister. Le générateur est un prototype original : terrain, huit formations principales, débris, matériaux colorés simples, UV de projection, GLB et trois vues optionnelles. Pas de textures PBR bakées, shader toon, collisions, LOD, streaming ou moteur intégré dans ce prototype. Le skill demande à l'agent de les produire selon le besoin et de vérifier les résultats.

**Tests** : depuis le dossier du skill, `python -m unittest discover -s tests -v`. Les tests standard Python ont été exécutés à la création de cette archive ; ni Blender, ni PowerShell, ni Antigravity n'étaient disponibles pour les essais d'intégration. Voir `TESTS.md`. Les outils ne certifient pas une qualité AAA.

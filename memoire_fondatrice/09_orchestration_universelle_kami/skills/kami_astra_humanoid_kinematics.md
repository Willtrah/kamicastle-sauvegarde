---
name: kami-astra-humanoid-kinematics
description: Modélisation procédurale humanoïde, rigging et métrologie des allures corporelles (marche 48°, course 78°) sous Blender headless.
---

# 🏃 Skill : Cinématique Corporelle & Rigging Procédural (Astra)

## 1. Métrologie des Allures
- **Marche (Walk)** :
  - Vitesse nominale : 2,5 m/s
  - Amplitude d'oscillation de cuisse : **~48°**
  - Balancier de bras opposé : 32°
  - Fréquence de pas : 1,8 Hz (animé à 12 fps sans lissage en mode cut-out).
- **Course (Run)** :
  - Vitesse nominale : 5,5 m/s
  - Amplitude d'oscillation de cuisse : **~78°**
  - Inclinaison du torse vers l'avant : 12°
  - Amorti vertical au contact du sol.

## 2. Pipeline d'Optimisation des Modèles
- Réduction des sommets superflus via script Blender headless.
- Compression avec `gltfpack -cc -kn` pour conserver les pistes d'animation sans dépasser **150 Ko**.

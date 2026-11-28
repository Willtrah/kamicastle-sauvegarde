# 📜 Workflow Astra Reconstruit : `Atelier 3D & Passerelle Double Moteur Web / Godot 4 (Astra)` (`WF-12`)

## 1. Vue d'Ensemble
- **Identifiant Unique** : `WF-12` (`kami-astra-atelier-3d-godot`)
- **Description** : Génération procédurale de personnages humanoïdes sous Blender headless, export GLTF compressé, et contrôleur de joueur Godot 4.x.
- **Source Historique** : `PR_117_feat/atelier-3d-pipeline`

---

## 2. Graphe des Phases & Contrats de Livrables
| Phase | Nom de Phase | Modèle Gemini | Agents Mobilisés | Livrables Cibles |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Génération et Rigging** | `pro` (high_reasoning) | `astra:procedural-avatar-blender` | `generate_humanoid.py, character.glb, character_optimized.glb` |
| 2 | **Intégration Godot** | `pro` (high_reasoning) | `astra:godot-web-bridge` | `player.gd, door.gd, main.tscn` |

---

## 3. Règle de Préservation Non Négociable
- Le site original reste 100% inaltéré sans `?version=beta`.
- Le catalogue des 833 annonces demeure strictement protégé.
- Aucune fusion de Pull Request automatique.

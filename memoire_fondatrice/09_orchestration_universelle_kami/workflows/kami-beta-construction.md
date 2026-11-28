# 📜 Workflow Gemini Reconstruit : `Construction Maîtresse KAMI BÊTA « Château de papier »` (`WF-01`)

## 1. Vue d'Ensemble
- **Identifiant Unique** : `WF-01` (`kami-beta-construction`)
- **Description** : Construire la BÊTA Château de papier : coque et feuilles (CSS tokens, bascule ?version=beta), scène 3D Three.js (pop-up, 6 portes, pantin cut-out), relecture adverse et recette.
- **Source Historique** : `01_workflows_scripts/kami-beta-construction-wf_09179514-cfe.js`

---

## 2. Graphe des Phases & Contrats de Livrables
| Phase | Nom de Phase | Modèle Gemini | Agents Mobilisés | Livrables Cibles |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Coque et feuilles** | `pro` (high_reasoning) | `coque-et-feuilles` | `ChateauPapier.tsx, types.ts, AccueilChateau.tsx, feuilles.css` |
| 2 | **Scène 3D** | `pro` (high_reasoning) | `scene-3d` | `Chateau3D.tsx, scene.ts, pantin.ts, glyphes.ts, beta-labo.html` |
| 3 | **Relecture et recette** | `pro` (high_reasoning) | `relecture-recette` | `RAPPORT_RECETTE_BETA.md` |

---

## 3. Règle de Préservation Non Négociable
- Le site original reste 100% inaltéré sans `?version=beta` dans l'URL.
- Le catalogue de 833 annonces demeure strictement protégé.
- Aucune commande git d'écriture automatique.

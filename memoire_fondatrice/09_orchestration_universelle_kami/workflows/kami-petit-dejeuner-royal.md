# 📜 Workflow Gemini Reconstruit : `L'Assemblée Royale des 38 Agents Créatifs` (`WF-06`)

## 1. Vue d'Ensemble
- **Identifiant Unique** : `WF-06` (`kami-petit-dejeuner-royal`)
- **Description** : La grande assemblée créative de KAMI BÊTA et Dark Kami : 20 lecteurs/chercheurs, 1 condensé de synthèse, 5 regards d'inventeurs (magicien, poète, alliée, animatrice, ingénieur), 3 juges critiques sévères (éblouissement, utilité, faisabilité), et 2 rédacteurs (carnet & contre-épreuve).
- **Source Historique** : `01_workflows_scripts/kami-petit-dejeuner-royal-wf_6be35709-847.js`

---

## 2. Graphe des Phases & Contrats de Livrables
| Phase | Nom de Phase | Modèle Gemini | Agents Mobilisés | Livrables Cibles |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Grande lecture** | `flash` (fast_execution) | `lot:001, lot:002, lot:003, lot:004...` | `notes_lecture.json` |
| 2 | **Condensé** | `pro` (high_reasoning) | `condense` | `CONDENSE.md` |
| 3 | **Idées** | `pro` (high_reasoning) | `idees:animatrice, idees:magicien, idees:alliee, idees:ingenieur...` | `idees_propositions.json` |
| 4 | **Jugement** | `pro` (high_reasoning) | `juge:eblouissement, juge:utilite, juge:faisabilite` | `classement_podium.json` |
| 5 | **Carnet** | `pro` (high_reasoning) | `carnet, contre-epreuve` | `BETA_INSPIRATION.md` |

---

## 3. Règle de Préservation Non Négociable
- Le site original reste 100% inaltéré sans `?version=beta` dans l'URL.
- Le catalogue de 833 annonces demeure strictement protégé.
- Aucune commande git d'écriture automatique.

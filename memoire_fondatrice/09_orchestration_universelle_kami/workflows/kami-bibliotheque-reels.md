# 📜 Workflow Gemini Reconstruit : `Dépouillement des 12 Lots de Reels & Skills` (`WF-04`)

## 1. Vue d'Ensemble
- **Identifiant Unique** : `WF-04` (`kami-bibliotheque-reels`)
- **Description** : Analyse OCR et transcription vocale des 623 réels Instagram, classement et extraction des compétences exploitables dans la bibliothèque de skills.
- **Source Historique** : `01_workflows_scripts/kami-bibliotheque-reels-wf_b3e09533-133.js`

---

## 2. Graphe des Phases & Contrats de Livrables
| Phase | Nom de Phase | Modèle Gemini | Agents Mobilisés | Livrables Cibles |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Lecture des lots** | `flash` (fast_execution) | `lot:001, lot:002, lot:003, lot:004...` | `lots_notes.json` |
| 2 | **Vérification** | `pro` (high_reasoning) | `verif:1/6, verif:2/6` | `verifications.json` |
| 3 | **Rédaction** | `pro` (high_reasoning) | `bibliotheque:redacteur` | `BIBLIOTHEQUE_SKILLS.md` |

---

## 3. Règle de Préservation Non Négociable
- Le site original reste 100% inaltéré sans `?version=beta` dans l'URL.
- Le catalogue de 833 annonces demeure strictement protégé.
- Aucune commande git d'écriture automatique.

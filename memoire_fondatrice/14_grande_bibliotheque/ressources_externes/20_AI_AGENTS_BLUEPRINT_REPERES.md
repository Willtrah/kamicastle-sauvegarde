# 20 AI Agents Blueprint (`@aiwithanushka`) — Repères exploitables pour KAMI

- **Source** : [Google Docs publié — 20-AI-Agents-Blueprint](https://docs.google.com/document/d/e/2PACX-1vTXQRCRoT3t4yRYxbG8YpII83wvesGjrkxVY03Uiqm1e8r-GGf4ljX3dOHOH4FLiItCyNxNxdmAaP1v/pub) (Anushka Mimani, `@aiwithanushka`)
- **Portée** : référence méthodologique pour les intelligences du Nexus (aucun code exécuté, aucun outil payant souscrit, aucune activation sur `jaune.lol` ni les boîtes mail).

## Principes structurants à retenir
1. **Boucle en 5 étapes** : `Trigger → Context → Brain → Action → Approval` (« 90 % des erreurs viennent du contexte ou des exemples, rarement du modèle »).
2. **Progression à 3 niveaux de confiance** :
   - **Niveau 1 (Shadow)** : exécution simulée en lecture seule / log pendant plusieurs passages avant toute promotion.
   - **Niveau 2 (Approve)** : préparation de brouillons avec validation humaine explicite — niveau obligatoire pour tout ce qui touche au recrutement, à l’argent ou aux messages sortants (cohérent avec la règle KAMI : zéro candidature automatique).
   - **Niveau 3 (Autopilot)** : réservé aux tâches à faible risque et réversibles.
3. **Garde-fous d’hallucination & coûts** :
   - Centraliser profil, règles, offres et exemples dans un document de contexte unique (« Business Brain »).
   - Imposer un marqueur explicite `[CHECK]` plutôt que de deviner une donnée absente.
   - Réserver les tâches récurrentes à fort volume à des scripts déterministes / connecteurs sans quota LLM (comme l’Explorateur H24 de `google/mission-004-explorateur-h24`).

## Correspondances directes avec KAMI
| Fiche du Blueprint | Usage KAMI pertinent | Règle d’isolation |
| --- | --- | --- |
| `#01 Inbox Agent` & `#11 Calendar Agent` | Tri des réponses studios et propositions de créneaux | Niveau 2 strict : brouillons uniquement, jamais d’envoi automatique |
| `#03 Follow-up Agent` | Relance manuelle structurée J+3 / J+7 après candidature | Pas de prospection ni WhatsApp non sollicité |
| `#10 Recruiting Agent` | Grille à 5 critères obligatoires + preuves chiffrées (lecture miroir du CV de Joanna) | Aucune décision automatique ; valorisation explicite du CV |
| `#18 Competitor Watch Agent` | Diff quotidien sur pages carrières / annonces sans re-traiter l’inchangé | Implémenté en PHP/JSON déterministe sans LLM dans Mission 004 |
| `#14 Coding Agent` | Workflow Plan → Briques → Tests → Revue PR | Standard appliqué sur `kamicastle-site` et `kamicastle-sauvegarde` |

## Vigilances
- Écarter les dépendances SaaS payantes / liens affiliés du guide (`Apollo`, `Clay`, `Blotato`, `ManyChat`, `Opus Clip`, `n8n Cloud`) au profit de scripts locaux et connecteurs souverains du dépôt.

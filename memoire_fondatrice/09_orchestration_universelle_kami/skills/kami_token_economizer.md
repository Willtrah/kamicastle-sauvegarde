---
name: kami-token-economizer
description: Protocoles d'économie de jetons et de préservation du contexte (Caveman / Stop-slop / Lectures AST partielles).
---

# ⚡ Skill : Sobriété de Jetons & Préservation de Contexte

1. **Ne jamais lire un fichier géant (> 2 000 lignes) en entier sans besoin** : Utiliser `rg` pour cibler les lignes, ou des tranches de 100 lignes.
2. **Utiliser des JSON synthétiques compacts** : Pas de répétition de prompts dans les résultats de sous-agents.
3. **Checkpoints d'état** : Sauvegarder l'avancement dans `state.json` au lieu de tout retransmettre dans le prompt à chaque tour.
4. **Modèles adaptés aux tâches** :
   - Ingestion de masse / OCR : `flash` ou `flash_lite`
   - Conception / Décision / Éblouissement : `pro`

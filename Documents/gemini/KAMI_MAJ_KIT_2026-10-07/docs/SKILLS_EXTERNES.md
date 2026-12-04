# Compétences externes — registre

Seules les compétences marquées **validée** dans ce tableau peuvent être utilisées. Elles sont installées dans `.agents/skills/`, que Codex et Antigravity lisent tous les deux.

| Compétence | Source | Licence | Statut | Rôle dans le projet |
|---|---|---|---|---|
| kami-direction-artistique | Projet (Manus) | — | validée | Direction artistique de Kami, prioritaire sur les autres |
| frontend-design | github.com/anthropics/skills, `skills/frontend-design` | Apache-2.0 (LICENSE.txt joint) | validée | Méthode : plan, revue contre le brief, construction, autocritique et repérage des choix trop génériques |

## Règles pour ajouter une compétence (vidéos Instagram, GitHub…)
1. Retrouver la **source exacte** : dépôt GitHub ou site de l’auteur. Une compétence sans source vérifiable est écartée.
2. Lire tout le `SKILL.md` et la liste des fichiers. Une compétence qui contient des scripts est classée « à risque » tant que chaque script n’a pas été lu.
3. Ne jamais exécuter de script, d’installation globale, de commande `curl … | sh` ou de paquet npm inconnu provenant d’une vidéo.
4. Les serveurs MCP ne sont pas installés automatiquement : il faut d’abord les décrire, puis obtenir la validation de Sofiene.
5. Si une compétence impose une esthétique contraire à la direction artistique (palette, glassmorphism, animations partout), on garde uniquement sa méthode et on note le conflit.
6. Ajouter une ligne dans ce tableau : nom, source, licence, statut (validée, écartée ou à risque) et motif.

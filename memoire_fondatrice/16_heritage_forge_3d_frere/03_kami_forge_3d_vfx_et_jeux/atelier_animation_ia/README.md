# Roblox Anim Creator

Studio web 3D pour créer des animations Roblox sur rigs R6 et R15, ajuster les poses dans une timeline et exporter le résultat pour Roblox Studio.

## Démarrer

Prérequis : Node.js et npm.

```bash
npm install
npm run dev
```

Vite démarre le studio sur `http://localhost:3000`.

Pour produire la version de déploiement :

```bash
npm run build
npm run preview
```

## Fonctions

- Éditeur de rigs R6 et R15 avec aperçu 3D, gizmos, vues prédéfinies et chemins de mouvement.
- Timeline en feuilles de poses et éditeur de courbes, lecture en boucle et réglage de vitesse.
- Calques d’animation, poses prédéfinies, diagnostic et outils de génération assistée.
- Sauvegarde automatique dans le navigateur et bibliothèque locale pour enregistrer plusieurs projets.
- Import et export de projets JSON, export de scripts Luau et export GLB.

La bibliothèque et la sauvegarde automatique restent dans le stockage local du navigateur. Exportez aussi un fichier JSON pour transférer un projet vers un autre navigateur ou appareil.

## Raccourcis

| Touche | Action |
| --- | --- |
| `Espace` | Lire ou mettre en pause |
| `K` | Ajouter une clé sur la pièce sélectionnée |
| `←` / `→` | Avancer ou reculer d’une image |
| `Maj` + `←` / `→` | Avancer ou reculer de dix images |
| `Début` / `Fin` | Aller au début ou à la fin |
| `Ctrl` + `Z` | Annuler |
| `Ctrl` + `Y` ou `Ctrl` + `Maj` + `Z` | Rétablir |
| `Échap` | Fermer la fenêtre ouverte |

Les mêmes raccourcis d’édition utilisent `Cmd` à la place de `Ctrl` sur macOS.

## IA

Le studio peut utiliser Gemini, OpenAI, Claude ou un serveur Ollama. Configurez le fournisseur et le modèle dans la fenêtre d’animation IA. La configuration et l’historique sont conservés dans le navigateur.

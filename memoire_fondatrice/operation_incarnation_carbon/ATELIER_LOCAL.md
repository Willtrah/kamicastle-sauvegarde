# ATELIER LOCAL ANTIGRAVITY — DIAGNOSTIC & INDUSTRIALISATION

> Conformément à l'**Acte 0** et à la directive du Général, l'atelier physique est intégralement implanté sur **`D:\KAMI\CARBON_INCARNATION\`** afin de préserver le disque `C:` et d'exploiter l'accélération matérielle locale sans consommer inutilement le quota de raisonnement IA.

---

## 1. Configuration Matérielle Vérifiée (2026-12-09)

| Composant | Spécification Réelle Mesurée | Impact & Usage Mission |
|---|---|---|
| **Processeur (CPU)** | Intel Core i5-9400F @ 2.90 GHz (6 cœurs physiques / 6 threads) | Compilation TypeScript/Vite rapide, exécution parallèle Vitest, encodage FFmpeg & scripts Python |
| **Carte Graphique (GPU)** | NVIDIA GeForce GTX 1650 — **4 Go VRAM** (Driver `32.0.16.1742`, architecture Turing) | Rendu **Blender 5.1 EEVEE / Cycles GPU**, encodage matériel **NVENC** (`h264_nvenc` / WebM VP9), WebGL 60 FPS |
| **Mémoire Vive (RAM)** | **15,94 Go** (~6 Go libres au démarrage) | Exécution simultanée serveur Vite + Playwright headless + Blender headless sans swap |
| **Disque `C:` (Système)** | 457,68 Go total · **6,92 Go libres** | **SANCTUARISÉ** : aucun clone, cache, rendu ni média lourd écrit sur `C:` |
| **Disque `D:` (Atelier)** | 365,57 Go total · **81,47 Go libres** | **ATELIER PRINCIPAL** : `D:\KAMI\CARBON_INCARNATION\` (dépôts, caches, médias, rendus Blender/FFmpeg) |

---

## 2. Chaîne Logicielle Détectée & Testée

| Outil | Version Vérifiée | Chemin Exécutable | Statut |
|---|---|---|---|
| **Blender** | **5.1.2** (build `2026-05-19`) | `C:\Program Files\Blender Foundation\Blender 5.1\blender.exe` | Testé (`--version` OK, mode `--background --python` prêt) |
| **FFmpeg / FFprobe** | Installé (Scoop) | `ffmpeg` / `ffprobe` via Scoop shims | Opérationnel pour montage, webm/mp4/webp et compression mobile |
| **Godot Engine** | Installé (Scoop) | `godot` via Scoop shims | Disponible en réserve |
| **Node.js / npm** | **v26.13.1** | `C:\Program Files\nodejs\node.exe` | Opérationnel pour Vite, Vitest, Playwright |
| **Python** | **3.11.9** | Python 3.11 (`python`) | Opérationnel pour automatisation, traitement média et scripts Blender |
| **Git & GitHub CLI** | `git` + `gh` (compte `Willtrah`) | `C:\Program Files\Git\cmd\git.exe` / Scoop `gh.exe` | Authentifié (`repo`, `workflow`), identité Git locale isolée |

---

## 3. Arborescence Reproductible de l'Atelier (`D:\KAMI\CARBON_INCARNATION\`)

```text
D:\KAMI\CARBON_INCARNATION\
├── kamicastle-site\          # Clone blobless sur branche feat/carbon-operation-incarnation
├── kamicastle-sauvegarde\    # Clone sparse sur branche archives/carbon-operation-incarnation
├── caches\                   # Redirection TEMP/TMP, npm_config_cache, PIP_CACHE_DIR
│   ├── temp\
│   ├── npm\
│   └── pip\
├── medias\                   # Médias sources inspectés et préparés hors dépôt Git
├── renders\                  # Sorties intermédiaires Blender 5.1 & FFmpeg
└── atelier\                  # Environnements et outils locaux d'exécution
```

---

## 4. Reconstruire l'Atelier sur une Autre Machine

Exécuter le script [`scripts/diagnostic_atelier.ps1`](./scripts/diagnostic_atelier.ps1) pour vérifier instantanément le matériel, l'espace disque, les versions de Blender/FFmpeg/Node/Python et initialiser l'arborescence isolée avec redirection des caches.

# 🏛️ L'HÉRITAGE & LA PASSATION D'ASTRA × CODEX
## La Mémoire Opérationnelle Complète de l'Architecte 3D & Narratif de KAMI BÊTA

> **« Ce projet est un geste fait par amour, pour Joanna Albert... Nous ne voulons plus dépendre d'un fournisseur ou d'un modèle précis. Le patrimoine KAMI doit demeurer. »**  
> — *Mandat originel d'Astra & Directive Universelle*

---

## 1. 🌐 Qui était Astra / Codex ?

**GPT-6 Astra** (opérant sous l'environnement local Codex et ChatGPT Work) a été le second architecte majeur du sanctuaire KAMI aux côtés de Claude Fable. 
Alors que Claude excellait dans la cartographie anatomique, la découpe des lots de réels et le cadre méthodologique, Astra a pris en charge :
1. **L'Ingénierie 3D & les Jeux** : Modélisation procédurale sous Blender headless, export GLB compressé, intégration native sous Godot 4.x.
2. **La Cinématique Corporelle** : Métrologie des allures (marche à 48°, course à 78°), joystick virtuel tactile `#zem` et épreuves d'allures.
3. **La Scénographie Narrative** : La Chambre d'Émeraude, l'hirondelle de papier en origami facetté, le sas d'astrolabe orbital et le système de voix / émotions pour **Planète Kami** et **Dark Kami**.
4. **La Sentinelle du Catalogue** : Contrôle rigoureux de la parité des 833 offres d'emploi (montées à 902) et isolation stricte du site d'origine.

Toutes ses archives locales ont été déchiffrées depuis `CODEX-LOCAL.7z` (1,22 Go, 8 175 fichiers), dont sa base SQLite maîtresse `thread_history_1.sqlite` (33 Mo, 2 272 actions).

---

## 2. 🔍 Analyse des 4 Dernières Créations Majeures (Pull Requests)

### 🌿 PR #121 : Genesis VII · Sauvegarde jouable de la Galerie des allures (`feat/genesis-vii-galerie-des-allures`)
- **Objet** : Scène jouable 3D autonome (Three.js WebGL + Godot).
- **Livrable Clé** : `atelier_3d/galerie/livrable/La_Galerie_des_allures.html` (3 869 lignes).
- **Mécanismes** :
  - Contrôle mobile via joystick tactile virtuel `#zem` (90px) et bouton `#course` ; contrôle desktop via ZQSD / Flèches + Maj.
  - 3 stations interactives : marcher, courir, s'immobiliser sous les anneaux lumineux.
  - Choix du guide en direct : **Planète Kami** (ambiance claire) ou **Dark Kami** (ambiance encre sombre).
  - Validation biomécanique mesurée : amplitude de cuisse à 48° (marche) et 78° (course).

### 💎 PR #119 : Genesis VIII · La Chambre d’Émeraude et le vol de l’hirondelle (`feat/genesis-viii-chambre-emeraude`)
- **Objet** : Scénographie narrative intime et énigme orbitale des 3 anneaux.
- **Livrable Clé** : `source/porte/chambre-emeraude.html` (3 885 lignes).
- **Mécanismes** :
  - Hirondelle en origami facetté pliée sous Blender (`atelier_3d/chambre_emeraude/plier_oiseau.py` ➔ `hirondelle.glb`, 13 Ko).
  - Palette émeraude minérale : Jade profond, Malachite, Papier céladon, Vélin, Feuille de cuivre, Encre.
  - Mise en scène à 3 caméras : Face, Trois-quarts, Plongée.
  - Synthèse vocale intégrée (Web Speech API) avec voix féminine douce pour Planète Kami et voix masculine profonde pour Dark Kami.
  - Mémoire de visite persistante dans `localStorage` (`kami.chambre-emeraude.v1`).

### 🌌 PR #118 : Genesis VII · Le seuil de l’astrolabe (`feat/genesis-vii-seuil-astrolabe`)
- **Objet** : Sas d'accès privé sécurisé au château.
- **Livrable Clé** : Gravure orbitale procédurale (`source/scripts/graver-astrolabe.py` ➔ `source/porte/astrolabe.webp`, 44 Ko).
- **Mécanismes** : Formulaire accessible sans JavaScript, respect de `prefers-reduced-motion`, isolation des sessions (`session.php`, `porte.php`).

### 🛠️ PR #117 : Infrastructure & Pipeline Atelier 3D (`feat/atelier-3d-pipeline`)
- **Objet** : Infrastructure autonome d'ingénierie 3D dans le dossier `atelier_3d/`.
- **Livrable Clé** : `atelier_3d/scripts/generate_humanoid.py` (326 lignes).
- **Mécanismes** :
  - Génération procédurale d'armature humanoïde complète sous Blender 4.5/5.x LTS.
  - Création mathématique des pistes d'animation `idle`, `walk`, `run`.
  - Projet Godot 4 complet avec contrôleur `CharacterBody3D` (`player.gd`) et interaction de porte (`door.gd`).

---

## 3. 🧰 Les 5 Skills Originaux de Codex et leurs Équivalents Gemini

| Skill Codex d'Origine | Rôle Historique | Équivalent Universel Gemini Antigravity |
| :--- | :--- | :--- |
| **`imagegen`** | Génération d'images procédurales & détourage chroma key | `kami_threejs_paper_chateau` + `generate_image` natif |
| **`review-agent`** | Revue de code critique et audit de non-régression | `AG-ASTRA-08_protecteur_catalogue_chateau` + vitest |
| **`openai-docs`** | Documentation et sélection de modèles OpenAI | `configurations/models.json` (routage Pro/Flash/Flash-Lite) |
| **`skill-creator`** | Création et scaffolding de compétences | `save_skill` natif Antigravity |
| **`skill-installer`** | Téléchargement et intégration de skills GitHub | `git` / `gh` CLI natif sous Ubuntu 24.04 |

---

## 4. 📜 Les Ordres de Passation Récupérés

Astra a consigné ses directives de passation dans plusieurs documents cruciaux :
1. **`PASSATION_DESIGN_ASTRA.md`** : Priorité absolue aux offres d'emploi (le site ne candidate jamais) ; vocabulaire visuel de papier découpé animé à 12 fps ; boucles vidéo Higgsfield sous un voile sombre pour décor uniquement (< 4 Mo) ; respect strict du mobile à 390 px.
2. **`PASSATION_CODEX_ANTIGRAVITY.md`** : Règles d'unification du workspace, absence totale de dédicace personnelle, préservation du score explicable et des contacts publiés.
3. **Dernier message de passation (Captures du 28 novembre)** :
   *« Je prends le rétablissement des offres par Antigravity comme point de départ. Je vais vérifier ce qui est déjà sur GitHub, y sauvegarder ce qui manque et préparer une passation qui permette à la prochaine intelligence de reprendre la bêta et Dark Kami avec des scènes précises à construire. »*

---

## 5. 🎯 Instructions pour le Prochain Modèle Gemini

Le prochain modèle n'a **plus rien à déchiffrer ni à récupérer**. Tout le passé est assimilé et opérationnel. Il doit se concentrer sur :

1. **L'Activité Créative Directe** :
   - Mobiliser l'un des 72 agents via `kami-orchestrator match "<besoin>"`.
   - Lancer l'un des 13 workflows (les 9 de Claude Fable ou les 4 d'Astra).
2. **La Galerie des Allures & Dark Kami** :
   - Reprendre `La_Galerie_des_allures.html` pour intégrer la nouvelle arène du château ou le doppelgänger pirate.
3. **La Chambre d'Émeraude** :
   - Exploiter le modèle `hirondelle.glb` et enrichir les dialogues vocaux de Planète Kami et Dark Kami.
4. **La Protection Absolue** :
   - Le catalogue de 833 offres d'emploi est sanctuarisé dans PR #120.
   - Ne jamais fusionner automatiquement les PRs #117, #118, #119, #120, #121 sans demande explicite de l'utilisateur.

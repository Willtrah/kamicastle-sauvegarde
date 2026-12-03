# VFX FORGE AI — STUDIO DE GÉNÉRATION VFX POUR ROBLOX STUDIO

> Plateforme web professionnelle et 100% gratuite / open source pour concevoir, simuler en 3D temps réel et exporter des effets visuels (VFX) multi-couches vers Roblox Studio à partir d'une simple description textuelle.

---

## ⚡ Démarrage Rapide en 1 Clic

Double-cliquez simplement sur :
```bat
start_all.bat
```
Ce script démarre automatiquement le serveur FastAPI (port 8000), le serveur frontend Vite (port 5173) et ouvre votre navigateur à l'adresse **http://localhost:5173**.

---

## 🌟 Fonctionnalités Principales

### 1. Générateur IA & Moteur de Composition Sémantique
- **100% Hors-Ligne & Gratuit par défaut** : Moteur procédural et sémantique instantané, zéro clé d'API requise, zéro dépendance obligatoire.
- **Support Ollama Local** : Connexion directe avec vos modèles locaux (`qwen2.5-coder`, `llama3`, etc.) sur `http://localhost:11434`.
- **Règles de Composition Multi-Couches** :
  1. *Concentration / Charge d'énergie* (particules convergentes)
  2. *Cœur de l'attaque* (orbe, slash katana, faisceau beam, éclair central)
  3. *Éclairs plasma* (décharges électriques en zigzag animées)
  4. *Flash d'impact* (PointLight dynamique)
  5. *Onde de choc au sol* (Shockwave expansive)
  6. *Étincelles & Débris* (particules rapides soumises à la gravité)
  7. *Volutes de fumée & Dissipation* (fumée volumétrique ascendante)

### 2. Édition Différentielle & Itérative
- Modifiez n'importe quel VFX avec une nouvelle instruction :
  *« Transforme le feu en flammes bleues et ajoute des éclairs »*
  *« Rends cette attaque 40% plus rapide et plus violente »*
- Système complet **Undo / Redo** (Ctrl+Z / Ctrl+Y).

### 3. Prévisualisation 3D Temps Réel
- Moteur Three.js optimisé avec `ShaderMaterial`, `BufferGeometry` et calculs déterministes.
- **Mannequin Roblox R6** aux proportions exactes (Torso, Tête jaune classique, Membres) pour évaluer l'échelle de l'effet par rapport à un joueur.
- **Grille de référence Roblox** (Studs).
- Contrôles caméra orbitaux et vues prédéfinies (*Perspective*, *Face*, *Côté*, *Haut*).
- Barre de lecture complète : Play/Pause (Espace), Pas à pas, Vitesse (0.5x, 1x, 2x), Boucle (Loop), Scrubber précis.

### 4. Timeline Multi-Couches Interactive
- Pistes visuelles par couche avec codes couleur.
- Déplacement temporel par glisser-déposer des blocs d'effet.
- Synchronisation millimétrée entre charge, impact et dissipation.

### 5. Inspecteur de Couche Avancé
- Dégradés de couleurs interactifs (Start Color &rarr; End Color).
- Taille, Transparence, Vitesse, Accélération, Gravité, Traînée (Drag).
- Bibliothèque de textures procédurales intégrées (*Glow*, *Spark*, *Smoke*, *Fire*, *Lightning*, *Magic Rune*, *Slash Arc*, *Star*).
- Paramètres d'onde de choc (rayons, épaisseur, orientation).
- Paramètres d'éclairs (arcs, jitter, dispersion).

### 6. Bibliothèque de 12 Presets AAA
1. **Orbe d'Énergie Anime** (Énergie violette shonen)
2. **Frappe de Foudre Divine** (Impact céleste cyan)
3. **Flammes Bleues Infernales** (Brasier azur et braises)
4. **Slash de Katana Tranchant** (Arc rouge sang avec étincelles)
5. **Trou Noir / Dark Void** (Aspiration gravitationnelle)
6. **Aura Divine / Super Saiyan** (Émanation dorée ascendante)
7. **Dash Cyberpunk Néon** (Traînée rose & cyan)
8. **Nova de Glace Boréale** (Cristaux et onde de gel)
9. **Nuage Toxique d'Acide** (Brume corrosive verte)
10. **Impact Sanglant / Crimson Burst** (Impact viscéral)
11. **Météore de Lave / Magma** (Percussion terrestre violente)
12. **Cercle Magique d'Invocation** (Rune ésotérique montante)

---

## 📦 Exportation vers Roblox Studio

### 1. Format `.rbxmx` (Modèle XML Roblox)
- Génère un fichier XML conforme à la spécification Roblox `version="4"`.
- Contient une pièce racine transparente `VFXRoot` (Anchored, CanCollide=false).
- Intègre tous les `ParticleEmitter` avec leurs `ColorSequence`, `NumberSequence` de taille et de transparence, `NumberRange` de vitesse et durée de vie.
- Intègre les `PointLight`, `Beam` et `MeshPart` pour les ondes de choc.
- **Import dans Roblox Studio** : Faites simplement un glisser-déposer du fichier `.rbxmx` dans la fenêtre **Explorer** de Roblox Studio !

### 2. Format `.luau` (ModuleScript Runtime)
- Script Luau optimisé avec `TweenService` et nettoyage automatique via `Debris:AddItem`.
- Méthode `PlayAt(targetCFrame)` pour jouer l'effet à n'importe quelles coordonnées.
- Méthode `PlayOnCharacter(character)` pour attacher l'effet au `HumanoidRootPart` d'un joueur.

### 3. Sauvegarde `.json`
- Configuration complète réimportable à tout moment.

---

## 🏗️ Structure du Projet

```
vfx-forge-ai/
├── backend/
│   ├── ai/
│   │   ├── prompt_builder.py     # Instructions et prompts structurés
│   │   ├── rule_generator.py     # Synthétiseur procédural multi-couches hors-ligne
│   │   ├── ollama_client.py      # Client Ollama async + fallback procédural
│   │   └── json_validator.py     # Validation et réparation des configurations
│   ├── exporters/
│   │   ├── rbxmx_exporter.py     # Générateur de modèle XML Roblox Studio (.rbxmx)
│   │   ├── luau_exporter.py      # Générateur de script Luau avec TweenService (.luau)
│   │   └── texture_exporter.py   # Catalogue de textures et IDs Roblox
│   ├── schemas/
│   │   └── vfx_schema.py         # Modèles Pydantic complets
│   ├── services/
│   │   └── project_service.py    # Persistance SQLite async (projets & presets)
│   ├── requirements.txt
│   └── main.py                   # Serveur FastAPI
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.tsx        # Barre supérieure (titre, presets, export)
│   │   │   ├── VFXViewer.tsx     # Viewport 3D Three.js avec mannequin et contrôles
│   │   │   ├── LayerPanel.tsx    # Panneau gauche de gestion des couches
│   │   │   ├── ParticleEditor.tsx# Inspecteur droit de paramètres
│   │   │   ├── Timeline.tsx      # Timeline multi-pistes avec scrubber
│   │   │   ├── PromptInput.tsx   # Centre de commande IA avec suggestions
│   │   │   ├── ExportModal.tsx   # Fenêtre d'export Roblox (.rbxmx & .luau)
│   │   │   └── PresetLibraryModal.tsx # Catalogue visuel des 12 presets
│   │   ├── engine/
│   │   │   ├── VFXEngine.ts           # Coordinateur Three.js principal
│   │   │   ├── ParticleSystem.ts      # Système de particules BufferGeometry
│   │   │   ├── ShockwaveSystem.ts     # Simulation d'onde de choc expansive
│   │   │   ├── LightningSystem.ts     # Éclairs plasma procéduraux
│   │   │   ├── BeamSystem.ts          # Faisceau laser directionnel
│   │   │   ├── DummyMannequin.ts      # Mannequin Roblox R6 3D
│   │   │   └── TextureGenerator.ts    # Générateur de textures 2D procédurales
│   │   ├── stores/
│   │   │   └── vfxStore.ts       # Store Zustand complet avec Undo/Redo
│   │   ├── types/
│   │   │   └── vfx.ts            # Définitions TypeScript
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   └── package.json
├── tests/
│   └── test_vfx_backend.py       # Tests unitaires Pytest (synthèse, export, validation)
├── start_all.bat                 # Lanceur complet 1-clic
├── start_backend.bat             # Lanceur backend seul
└── start_frontend.bat            # Lanceur frontend seul
```

---

## 🧪 Tests & Validation

Pour lancer la suite de tests unitaires du backend :
```bash
python -m pytest tests/test_vfx_backend.py -v
```

Pour tester la compilation du frontend :
```bash
cd frontend
npm run build
```
Tous les tests sont au vert (100% de réussite) !

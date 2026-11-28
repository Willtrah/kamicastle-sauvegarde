# 🌀 LA GRANDE CONVERGENCE DE KAMI · LE VOYAGE DE JOANNA
## UNIFICATION DES TRAVAUX DE CLAUDE, ASTRA, GEMINI & DU LIVRE MAGIQUE

> **« Ce qui était fragmenté entre plusieurs intelligences s'unit désormais en une seule entité : le pantin de Claude, le moteur cinématique d'Astra, l'atelier 3D de Gemini et les inspirations du Livre Magique servent une même protagoniste à travers les dimensions. »**  
> *(Sanctuaire KAMI · 28 novembre 2026)*

---

## 🏛️ La Matrice de Convergence Architecturale

```mermaid
flowchart TD
    subgraph INGENIERIE["⚙️ Les Héritages Unifiés"]
        CLAUDE["🎭 Claude Code : Le Pantin & Pop-up (pantin.ts · Washi)"]
        ASTRA["🦅 Astra : Le Moteur Cinématique (player.gd · 48°/78° · cadence.mjs)"]
        GEMINI["⚡ Gemini & Antigravity : L'Atelier 3D (generate_humanoid.py · gltfpack)"]
        LIVRE["📖 Le Livre Magique : 105 Ressources (Verre liquide · Dragon ASCII · Glyphes)"]
    end

    subgraph HEROINE["👑 JOANNA : L'Héroïne Unique Multi-Dimensionnelle"]
        P1["📄 Joanna Paper\n(Origami articulé · Vol & Pliage)"]
        P2["🕹️ Joanna Genesis\n(Exploratrice 3D · Game Feel Astra)"]
        P3["🎨 Joanna Original\n(L'Artiste en studio · Sakuga 24 ips)"]
        P4["✨ Joanna Nexus\n(Souveraine Cosmique · Verre liquide & Cymatique)"]
    end

    subgraph MIROIR["🪞 Le Miroir de Transmutation Dimensionnelle"]
        M1["Traversée physique du miroir de verre raytracé"]
        M2["Bascule instantanée de silhouette, de physique et de gameplay"]
    end

    CLAUDE --> P1
    ASTRA --> P2
    GEMINI --> P2
    GEMINI --> P4
    LIVRE --> P4
    LIVRE --> P3

    P1 <--> MIROIR
    P2 <--> MIROIR
    P3 <--> MIROIR
    P4 <--> MIROIR
```

---

## 🪞 Le Miroir de Transmutation Dimensionnelle

Dans l'architecture du Château (conçue dans la *Chambre d'Émeraude* et le *Seuil de l'Astrolabe*), Joanna ne se contente pas de changer de costume.  
Elle **traverse physiquement un miroir liquide** (basé sur le shader de verre réfraction temps réel de la ressource `res_104`), ce qui permute son état, son moteur de rendu et son gameplay :

---

### 1. En Joanna Paper (Héritage Claude Fable & Origami Astra)
- **Moteur sous-jacent** : `ChateauPapier.tsx`, `pantin.ts`, `scene.ts`.
- **Physique** : Découpe 2D en papier Washi avec charnières et ombres légères.
- **Gameplay Unique** :
  - **Pliage origami** : Elle peut se replier sur elle-même pour se glisser dans les fentes étroites entre les étagères de la bibliothèque et sous les portes scellées.
  - **Vol planaire** : En sautant depuis une hauteur, elle déploie des ailes de papier et plane en synergie avec l'hirondelle origami (`hirondelle.glb`, 13 Ko).
  - **Glissement de page** : Elle peut s'aplatir contre les murs pour devenir un dessin mural en 2D pure.

---

### 2. En Joanna Genesis (Héritage Astra & Atelier 3D Gemini)
- **Moteur sous-jacent** : Godot 4.x (`player.gd`) & Three.js (`cadence.mjs`, `monde.mjs`).
- **Physique** : Modèle 3D cel-shading complet avec simulation de masse, friction et inertie.
- **Gameplay Unique** :
  - **Les 3 allures cinématiques d'Astra** : Marche chaloupée (inclinaison 48°), course vive (78°), et halte avec transfert de masse.
  - **Sensibilité tactile** : Dirigeable au joystick flottant `#zem`, au clavier ZQSD ou à la manette.
  - **Interaction physique avec le décor** : Escalade des rambardes, poussée des dalles de pierre, traversée des courants d'air de la *Galerie des allures*.
  - **Pendentif cœur noir réactif** : Réagit à la vélocité et à l'accélération par un ressort physique (*spring physics*).

---

### 3. En Joanna Original (Héritage Sakuga 2D & Atelier des Visuels)
- **Moteur sous-jacent** : Canvas 2D haute définition, feuilles d'exposition d'animatrice Joanna Albert (ressources `res_010` / `res_012`).
- **Physique** : Animation traditionnelle découpée à 24 images par seconde avec anticipation, déformation élastique (*squash and stretch*) et traits d'encre dynamiques.
- **Gameplay Unique** :
  - **Mode Création / Atelier** : Joanna s'assoit à la table à dessin de la *Forge 3D* ; ses croquis prennent vie sous les yeux du visiteur.
  - **Interactions narratives intimes** : Dialogues vocaux doux (synthèse vocale Planète Kami) révélant l'histoire et les secrets de la genèse de KAMI.

---

### 4. En Joanna Nexus (Héritage du Livre Magique & Révolution Cymatique)
- **Moteur sous-jacent** : Shaders fragmentaires WebGL avancés, Web Audio API, Three.js PostProcessing.
- **Physique** : Lévitation antigravitationnelle, traînée de poussière d'étoiles et de particules d'encre.
- **Gameplay Unique** :
  - **Harmoniques de Chladni (432Hz / 528Hz)** : Ses pas émettent des fréquences sonores qui dessinent des mandalas géométriques lumineux sur le sol (ressource `res_043`).
  - **Traversée des forêts de glyphes** : Capacité de disloquer les 70 000 lettres de la forêt de papier (ressource `res_105`) pour révéler des passages secrets.
  - **Éveil du Dragon ASCII** : Invocation du dragon de pure matrice et de code (`res_103` / `art.py`) pour illuminer les ténèbres du Sanctuaire.
  - **Ailes d'obsidienne** : Déploiement d'immenses ailes de plumes noires depuis ses tatouages de clavicule pour voyager entre les sphères de Planète Kami et Dark Kami.

---

## 🛠️ Plan d'Implémentation Technique dans le Code

1. **Le Shader du Miroir Transdimensionnel** (`MiroirTransmutation.tsx` / `miroir.frag`) :
   - Rendu en RenderTexture avec distorsion par onde de choc lors du contact.
   - Interpolation fluide entre le mesh 3D Genesis et le sprite découpé Paper.
2. **Le Gestionnaire d'État d'Incarnation** (`useJoannaState.ts`) :
   - Machine à états : `ORIGINAL` | `GENESIS` | `PAPER` | `NEXUS`.
   - Conservation des souvenirs, de la position spatiale et des quêtes débloquées lors de la transition.
3. **Le Contrôleur d'Animation Universel** (`joanna_controller.gd` & `joanna_controller.ts`) :
   - Raccordement direct aux scripts existants d'Astra (`player.gd`, `cadence.mjs`).

---

## 🌟 La Clé du Projet

Cette convergence apporte la réponse que tout le développement cherchait :  
Le Château n'est plus un assemblage d'expérimentations techniques isolées.  
**C'est la demeure vivante d'une protagoniste unique qui en explore chaque dimension selon ses désirs.**

# 👑 SECTEUR 10 · L'INCARNATION DE JOANNA DANS KAMI
## CHARTE GRAPHIQUE, MORPHOLOGIQUE & DÉCLINAISONS EN 4 DIMENSIONS

> **« Joanna est la muse, la source et la destinataire pour laquelle tout le Château de Papier, le Nexus et l'univers de KAMI sont bâtis. »**  
> *(Sanctuaire KAMI · 28 novembre 2026)*

Ce document constitue la charte de référence officielle pour la modélisation, le texturing, l'animation et l'incarnation de Joanna au travers des différentes couches dimensionnelles du projet.

---

## 📸 1. Planche de Référence Morphologique (Model Sheet)

Les 8 photographies originales de référence sont conservées dans le secteur privé :  
[`memoire_fondatrice/10_incarnation_joanna/references/`](./references/)

```mermaid
flowchart TD
    REF["📸 8 Portraits Références Authentiques"] --> MESH["📐 Fiche Morphologique & Signatures"]
    MESH --> D1["1️⃣ Joanna Original (Anime / Sakuga 2D)"]
    MESH --> D2["2️⃣ Joanna Genesis (Protagoniste 3D Château)"]
    MESH --> D3["3️⃣ Joanna Paper (Pantin Origami BÊTA)"]
    MESH --> D4["4️⃣ Joanna Nexus (Souveraine Cosmique Évolutive)"]
```

### Signatures Visuelles Immuables

1. **La Chevelure** :
   - Couleur : Noir jais profond avec reflets doux.
   - Coupe : Mi-longue, dégradée, mèches effilées tombant naturellement sur les épaules.
   - Frange : Légère, texturée, encadrant le regard sans l'obstruer.
2. **Le Regard & le Visage** :
   - Yeux : Clairs (vert amande / noisette lumineux), particulièrement expressifs.
   - Teint : Naturel, doux, contrastant avec l'encadrement sombre des cheveux.
   - Expression : Dualité émotionnelle remarquable — regard perçant, réfléchi et observateur, contrasté par un sourire éclatant et solaire.
3. **Parures & Bijoux d'Argent** :
   - **Oreille droite/gauche** : Boucle pendante en argent ciselé en forme de dague / épée médiévale gothique.
   - **Ras-du-cou** : Rang de perles d'argent / nacre lumineuse.
   - **Collier intermédiaire** : Fine chaîne avec pendentif en croix argentée.
   - **Pendentif central** : Cœur noir taillé en onyx ou obsidienne serti d'argent rayonnant.
4. **Encre Corporelle (Tatouages Végétaux)** :
   - Motifs botaniques délicats : Deux branches de feuillage / plumes végétales ornant les clavicules gauche et droite, pointant élégamment vers le décolleté.
5. **Palette Chromatique** :
   - Dominante : Noir satiné, obsidienne (`#0b0c10`), argent étincelant (`#c5c6c7`), émeraude discrète (`#2ecc71` / `#1abc9c`) et touches de lumière blanche.

---

## 🌌 2. Les 4 Déclinaisons Dimensionnelles de Joanna

> 📜 **Approfondissement architectural & gameplay** : Voir [`CONVERGENCE_DES_TRAVAUX_JOANNA.md`](./CONVERGENCE_DES_TRAVAUX_JOANNA.md) pour la traversée du miroir liquide et l'unification des moteurs de Claude, Astra, Gemini et du Livre Magique.

---

### 1️⃣ Dimension I : Joanna Original (L'Artiste & la Muse Anime 2D)
*La version fidèle à son humanité, stylisée dans les standards d'animation sakuga de haut vol (style MAPPA / Joanna Albert).*

<img src="./concepts/joanna_concept_01_original.jpg" width="220" alt="Joanna Original Concept"/>

- **Rôle** : L'artiste dans son studio, créant et animant les créatures de papier.
- **Tenue** : Top noir à encolure carrée/dégagée, superposition de chaînes en argent et pendentif cœur noir, cheveux libres avec le mouvement fluide du trait 2D.
- **Spécificités techniques** :
  - Découpage 24 ips avec anticipation et *smear frames* (référence res_010 / res_012).
  - Poses clés d'expression : du regard concentré en plein travail au sourire complice.
- **Livrable cible** : Illustrations conceptuelles, scènes de dialogues clés, cinématiques 2D d'introduction.

---

### 2️⃣ Dimension II : Joanna Genesis (La Protagoniste 3D du Château Explorable)
*L'incarnation 3D temps réel pour l'exploration du Château de Papier, de la Chambre d'Émeraude et de la Galerie des allures.*

<img src="./concepts/joanna_concept_02_genesis.jpg" width="220" alt="Joanna Genesis Concept"/>

- **Rôle** : La protagoniste jouable dirigée par le visiteur dans les espaces 3D Three.js et Godot 4.x.
- **Tenue** : Tenue d'exploratrice sombre, étoffe flottante réagissant au vent, bottines d'encre souples, bandana orné de glyphes, pendentif cœur noir avec physique de chaîne oscillante.
- **Spécificités techniques** :
  - **Moteur d'allures d'Astra** : Intégration complète avec le contrôleur `player.gd` (Godot 4.x) et `cadence.mjs` (Three.js).
  - **Cinématique corporelle** : Angles d'inclinaison 48° (marche) et 78° (course), avec phases de décélération inertielle et halte naturelle.
  - **Contrôles** : Support du joystick tactile flottant `#zem`, clavier ZQSD et manette.
- **Livrable cible** : Modèle GLTF `joanna_genesis.glb` (< 1.5 Mo) généré par Blender headless via `generate_humanoid.py`.

---

### 3️⃣ Dimension III : Joanna Paper (L'Origami & le Pantin Vivant de la BÊTA)
*L'expression pure de l'origami et de l'art du papier japonais Washi au cœur de KAMI BÊTA.*

<img src="./concepts/joanna_concept_03_paper.jpg" width="220" alt="Joanna Paper Concept"/>

- **Rôle** : Guide et silhouette interactive dans `ChateauPapier.tsx` et les pages de la BÊTA.
- **Tenue** : Découpes de papier Washi ivoire et noir d'encre, robe bleutée en origami, chaussettes rayées noir et blanc, médaillon cœur suspendu.
- **Spécificités techniques** :
  - Intégration dans le moteur `pantin.ts` et `scene.ts` hérité de Claude Fable.
  - Articulation par charnières invisibles de papier, capacité de se replier pour franchir les fentes et voler avec l'hirondelle origami (`hirondelle.glb`, 13 Ko).
- **Livrable cible** : Composant React `JoannaPaperPuppet.tsx` intégré dans la bascule `?version=beta`.

---

### 4️⃣ Dimension IV : Joanna Nexus (La Souveraine Cosmique & Tenue Évolutive)
*La forme cosmique transcendante, maîtresse des fréquences et des dimensions de Planète Kami et Dark Kami.*

<img src="./concepts/joanna_concept_04_nexus.jpg" width="220" alt="Joanna Nexus Concept"/>

- **Rôle** : Entité souveraine du Sanctuaire, arbitre ultime du Nexus et gardienne des secrets.
- **Tenue** : Robe d'obsidienne et de lumière fluide, diadème stellaire, ailes d'encre déployées dans son dos émanant de ses tatouages de clavicule.
- **Pouvoirs & Effets** :
  - **Cymatique réactive** : Ses pas et sa voix génèrent des ondes géométriques de Chladni (432Hz / 528Hz) sur le sol.
  - **Verre liquide raytracé** : Le pendentif au cœur noir filtre la lumière de la scène et réfracte les glyphes environnants (`res_104`).
  - **Traversée dimensionnelle** : Maîtrise du miroir liquide de transmutation.
- **Livrable cible** : Scène de climax du Nexus, prototype WebGL et cinématique de transcendance.

---

## 🛠️ 3. Feuille de Route d'Exécution Multi-Agent

| Phase | Agent Responsable | Mission |
| :--- | :--- | :--- |
| **Phase 1** | `AG-ASTRA-05_procedural_avatar_blender` | Générer la base du maillage humanoïde Blender avec les proportions de Joanna et son rigging complet. |
| **Phase 2** | `AG-ASTRA-01_galerie_des_allures` | Implanter l'avatar Joanna Genesis dans la Galerie des allures avec le contrôleur cinématique 48°/78°. |
| **Phase 3** | `scene-3d` (`AG-02`) & `coque-et-feuilles` | Décliner le pantin Joanna Paper en facettes découpées pour `ChateauPapier.tsx` sous `?version=beta`. |
| **Phase 4** | `AG-ASTRA-03_incarnation_voix_emotions` | Associer les modulations vocales (douceur contemplative / fierté affirmée) au modèle de dialogue. |

---

## 🔒 4. Confidentialité et Sanctuaire
- Toutes les images sources sont hébergées au sein du dépôt privé GitHub `Willtrah/kamicastle-sauvegarde`.
- Aucun visage ni élément privé n'est exposé sur le site public sans transformation stylisée en avatar artistique.
- L'accord explicite de Joanna garantit la légitimité éthique et artistique totale de cette création.

# 🛠️ FEUILLE DE ROUTE D’EXPLOITATION TECHNOLOGIQUE · ASTRA (KAMI BÊTA & DARK KAMI)

> **Destinataire principal** : `Astra` (Architecte WebGL / Shaders / 3D)  
> **Co-exécuteurs** : `Claude Code` (Composants React / CSS), `Neon` (Audio-Visuel / VFX), `Argon` (Sentinel / Multi-Agents)  
> **Objectif suprême** : Transformer les 102 archives visuelles en capacités concrètes pour KAMI BÊTA et Dark Kami, avec un rendu fluide à 60 FPS constants sur mobile comme sur desktop.

---

## 🏛️ Accès Indépendant aux Ressources Originales
Toutes les ressources originales sont préservées et accessibles en dehors de tout environnement local :
- 📁 **Dossier Google Drive Maître** : [KAMI_COFFRE_102_VIDEOS_ORIGINALES](https://drive.google.com/drive/folders/1ksTMNrZxmmwL-_yKjFXLlanpB8PWsCow)
- 📦 **Archive Maîtresse Complète (756 Mo ZIP)** : [wetransfer_videos_793mb.zip](https://drive.google.com/file/d/1Je-Vpmmpkf47zhXRX2vRWvV7l9U-mmG7/view?usp=drivesdk)
- 📋 **Manifeste Machine Intégral** : [`manifeste_101_ressources.json`](manifeste_101_ressources.json) (102 entrées avec SHA-256, résolutions, codecs, Drive IDs et URLs directes).

---

## 🧭 Matrice de Tripartite : Les 3 Niveaux d’Exploitation

```mermaid
flowchart TD
    VAULT[102 Ressources Décodées] --> N1[Niveau 1 : Immédiatement Utilisable<br/>Code, Libs & Shaders prêts]
    VAULT --> N2[Niveau 2 : Techniques à Reproduire<br/>SDF, Voronoi 3D, Chladni GLSL]
    VAULT --> N3[Niveau 3 : Inspirations Artistiques<br/>Timing 24 ips, Smear, Direction Artistique]

    N1 --> KAMI_CSS[CSS & Composants React KAMI]
    N1 --> KAMI_AUDIO[Moteur Sonore Web Audio sons.ts]
    
    N2 --> THREE_SHADERS[Shaders WebGL ChateauPapier.tsx]
    N2 --> THREE_CAMERA[Dolly Zoom Astrolabe.tsx]
    
    N3 --> PROFILE_JOANNA[Feuille d’exposition 24 ips Joanna Albert]
    N3 --> DARK_KAMI[Ambiance Noir Stylé Dark Kami]
```

---

## ⚡ NIVEAU 1 : TECHNOLOGIES IMMÉDIATEMENT UTILISABLES
*Composants, formules et bibliothèques directement portables dans le code source de KAMI sans développement lourd.*

### 1. Bibliothèque PixelFX (244 Shaders Pixel Art MIT) — `res_071` / `res_091`
- **Source** : MIT-licensed Pixel Art Shaders.
- **Drive URL** : [Visionner res_091 sur Drive](https://drive.google.com/file/d/1U6_AjF02TThFOvyt7mpWvgbBO5SGky3p/view?usp=drivesdk)
- **Intégration KAMI BÊTA** :
  - **Dimension Glace** : Émission de particules de givre au survol des fiches d'offres via un canvas 2D superposé léger.
  - **Activation Nexus** : Flash de runes numériques sur le bouton d'activation central.
- **Fichier cible** : `source/client/src/v2/ambiance/glace.ts` & `source/client/src/App.tsx`.

### 2. Filtre Liquide Gooey CSS & SVG Displacement — `res_002` / `res_003`
- **Source** : SVG Filter `feTurbulence` / `feColorMatrix`.
- **Drive URL** : [Visionner res_002 sur Drive](https://drive.google.com/file/d/1NfOWgf_-XxBEEp0kDHdNARRnTVxs6OZ9/view?usp=drivesdk)
- **Code drop-in** :
  ```css
  /* Transition visqueuse sur la barre de tri et les filtres rapides */
  .tri-bascule, .stage-mode-switch {
    filter: url(#kami-liquid-goo);
  }
  .tri-bascule button.is-active, .stage-mode-switch button.is-active {
    transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  ```
- **Fichier cible** : `source/client/src/index.css` & `source/client/src/finition.css`.

### 3. Analyseur Spectral Cymatique Natif (Web Audio API) — `res_031` / `res_046`
- **Source** : Web Audio `AudioContext` natif (0 dépendance).
- **Drive URL** : [Visionner res_031 sur Drive](https://drive.google.com/file/d/1pSy2NQ6--utdxYm8QhTOreN7PVc93yL9/view?usp=drivesdk)
- **Code drop-in** :
  ```typescript
  export function creerAnalyseurCymatique(ctx: AudioContext, sourceNode: AudioNode) {
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    sourceNode.connect(analyser);
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    return () => {
      analyser.getByteFrequencyData(dataArray);
      const bass = dataArray[2] / 255;
      const mid = dataArray[12] / 255;
      return { bass, mid, dataArray };
    };
  }
  ```
- **Fichier cible** : `source/client/src/sons.ts`.

---

## 🔬 NIVEAU 2 : TECHNIQUES À REPRODUIRE (REVERSE-ENGINEERING)
*Algorithmes 3D, équations mathématiques et shaders GLSL à compiler pour les scènes WebGL.*

### 1. Raymarching de Verre Liquide (SDF GLSL) — `res_017`
- **Source** : Démonstration Claude Code raytracée par code.
- **Drive URL** : [Visionner res_017 sur Drive](https://drive.google.com/file/d/1yh5HKt0roJKYr2nzqiR9y2ZeARwYfLgc/view?usp=drivesdk)
- **Formule de Réfraction & Dispersion** :
  $$\vec{R}_{\lambda} = \eta_{\lambda} \vec{I} + \left( \eta_{\lambda} (\vec{N} \cdot \vec{I}) - \sqrt{1 - \eta_{\lambda}^2 (1 - (\vec{N} \cdot \vec{I})^2)} \right) \vec{N}$$
  Avec $\eta_{R} = 1 / 1.51$, $\eta_{G} = 1 / 1.52$, $\eta_{B} = 1 / 1.53$ pour produire une aberration chromatique réaliste sur les arêtes du verre dépoli.
- **Application KAMI BÊTA** : Rendu du dôme central dans `ChateauPapier.tsx`.

### 2. Fracture Voronoi 3D & Caméra Fly-Through — `res_102`
- **Source** : Glass shattering mega-menu demonstration.
- **Drive URL** : [Visionner res_102 sur Drive](https://drive.google.com/file/d/1Hh9PJIeyaODcpYBoXlyCniFTBKAZglLb/view?usp=drivesdk)
- **Algorithme de Déclenchement** :
  1. Lors du clic sur une offre Pose Clé ou vers la Chambre :
  2. Remplacer le plan 2D de la carte par 18 polyèdres Voronoi 3D animés avec une impulsion radiale $F(r) = \frac{k}{r^2} \vec{u}_r$.
  3. Lancer simultanément l'interpolation de la caméra Three.js :
     ```typescript
     camera.position.lerp(targetCardPosition, 0.08);
     camera.lookAt(targetLookAt);
     ```
- **Fichier cible** : `source/client/src/Astrolabe.tsx` & `source/client/src/v2/bureau/Chambre.tsx`.

### 3. Surface Harmonique Nodale de Chladni — `res_066` / `res_068`
- **Drive URL** : [Visionner res_066 sur Drive](https://drive.google.com/file/d/1uMmC6HmdA5aQpaPTXY08UFHcOJ1ZnWXl/view?usp=drivesdk)
- **Équation de Chladni pour Shader de Vertex Three.js** :
  ```glsl
  uniform float u_bass;
  uniform float u_time;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    float m = 3.0 + floor(u_bass * 4.0);
    float n = 5.0;
    float z = sin(n * 3.14159 * uv.x) * sin(m * 3.14159 * uv.y) 
            - sin(m * 3.14159 * uv.x) * sin(n * 3.14159 * uv.y);
    vec3 newPos = position + normal * z * 0.15;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPos, 1.0);
  }
  ```
- **Application Dark Kami** : Modèle géométrique réactif de la Planète Orbitale.

---

## 🎨 NIVEAU 3 : INSPIRATIONS ARTISTIQUES & DIRECTION STUDIO
*Principes esthétiques, rythmes d'animation et identité visuelle pour le travail d'animatrice 2D de Joanna Albert.*

### 1. Décomposition du Mouvement & Rythme 24 ips — `res_010`, `res_012`, `res_048`
- **Références** : *Blue Lock* (Isagi Volley, Nagi 5-stage fake volley).
- **Drive URLs** :
  - [Blue Lock Cap 293 (res_010)](https://drive.google.com/file/d/1Ld86N9QoZ8L-2R98tZ0eW0lS15cvy-wH/view?usp=drivesdk)
  - [Nagi Fake Volley (res_048)](https://drive.google.com/file/d/1A4bugjgFyeqFjvZy6yOIE7Df81eNVNUf/view?usp=drivesdk)
- **Règles d'Exposition pour Joanna** :
  - **L'Impact Frame** : 1 image inversée à contraste maximal (valeur d'impact pure sans flou).
  - **L'Anticipation Asymétrique** : Espacement serré sur 3 images de charge, rupture brutale sur 1 image d'extension.
  - **Smear Vectoriel** : Conserver la silhouette maîtresse et déformer uniquement l'arc cinétique (applicable sous Toon Boom Harmony et TVPaint).

### 2. Palette Dark Kami & Contrastes Cyber-Gothiques — `res_073`, `res_074`
- **Drive URL** : [Visionner res_074 sur Drive](https://drive.google.com/file/d/1ANTxF4nP98XsXNTyPoPmPuaGijbESleI/view?usp=drivesdk)
- **Palette chromatique** :
  - Fond abyssal : `#05050C` et dégradés radiaux `rgba(8, 10, 24, 0.88)`
  - Lueur primaire (Cobalt / Cyan) : `#3B82F6` / `#38BDF8`
  - Lueur secondaire (Braise dorée) : `#F59E0B` / `#F2D59B`
  - Encre texte : `#F6F5FF`

---

## 📅 PLAN DE DÉPLOIEMENT CONCRET DANS KAMI

| Étape | Action Technique | Cible Code | Intelligence responsable |
|:---|:---|:---|:---|
| **Phase 1** | Injection du filtre liquide SVG Gooey et transition étirée sur `.tri-bascule` | `finition.css`, `index.css` | `Claude Code` |
| **Phase 2** | Intégration de l'analyseur spectral audio dans le carillon Sakura et les sons du Nexus | `sons.ts` | `Neon` |
| **Phase 3** | Shaders de réfraction de verre dépoli SDF sur le dôme WebGL | `ChateauPapier.tsx` | `Astra` |
| **Phase 4** | Animation Voronoi 3D et plongée caméra fluide lors du clic sur les annonces "Pose Clé" | `Astrolabe.tsx`, `App.tsx` | `Astra` |
| **Phase 5** | Protection des collecteurs de veille avec le module de surveillance de voies (*lane-scanning*) | `collector/run.ts` | `Argon` |

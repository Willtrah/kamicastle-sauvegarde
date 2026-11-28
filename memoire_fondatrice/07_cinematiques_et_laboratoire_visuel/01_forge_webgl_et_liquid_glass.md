# 🔮 FORGE WEBGL, INTERFACES LIQUIDES & CREATIVE DEV
> **Destinataires privilégiés** : `Astra` (Shader Master) & `Claude Code` (Creative Architect)
> **Objectif KAMI BÊTA & Dark Kami** : Rendu visuel d'exception sans perte de performance (60 FPS constants).

---

## 1. Verre Liquide & Raytracing Génératif par Code

### `res_017` : Claude Code Liquid Glass Reel
- **Fichier** : `Claude Code made every frame of this liquid glass reel from code, with real ray-traced 3D glass .mp4`
- **Empreinte SHA-256** : `ee7b036ca14068222a00966a3ca4ba8a69a473f7514a60f9ec39871fcfe17b1f`
- **Statut** : `[TECHNOLOGIE EXPLOITABLE - DISPONIBLE]`
- **Technologies** : Three.js, GLSL Signed Distance Functions (SDF), Raymarching temps réel.
- **Dépôt source de référence** : [glsl-sdf-primitives](https://github.com/actarian/glsl-sdf-primitives)
- **Recette d'intégration pour Astra** :
  ```glsl
  // Fragment Shader : Réfraction liquide (IOR 1.52)
  vec3 refractLiquid(vec3 rayDir, vec3 normal, float ior) {
      float eta = 1.0 / ior;
      float cosi = dot(-rayDir, normal);
      float k = 1.0 - eta * eta * (1.0 - cosi * cosi);
      if (k < 0.0) return reflect(rayDir, normal);
      return eta * rayDir + (eta * cosi - sqrt(k)) * normal;
  }
  ```
  À brancher dans le shader de fond de `ChateauPapier.tsx`.

---

### `res_002` : Dark Glass Sidebar Visqueuse
- **Fichier** : `A dark glass sidebar whose accent bar stretches like liquid between items...`
- **Empreinte SHA-256** : `01683d73507119ff3d0ee0228bb332da1e410b02bb74b627fc0ff9e061ec839b`
- **Statut** : `[TECHNOLOGIE EXPLOITABLE - DISPONIBLE]`
- **Technologies** : CSS Gooey Effect, SVG Filter `feDisplacementMap`, Bézier étiré.
- **Recette d'intégration pour Claude Code** :
  ```html
  <svg style="position: absolute; width: 0; height: 0;">
    <filter id="goo">
      <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
      <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9" result="goo" />
      <feComposite in="SourceGraphic" in2="goo" operator="atop"/>
    </filter>
  </svg>
  ```
  Appliquer `filter: url(#goo)` sur le conteneur des onglets (`.stage-mode-switch` et `.tri-bascule`) pour un étirement liquide entre les sélections.

---

## 2. Bibliothèques et Frameworks Clés en Main

### `res_071` : Pixelfx (244 Shaders Pixel Art MIT)
- **Fichier** : `pixelfx is a free, MIT-licensed library of 244 pixel art effects...`
- **Empreinte SHA-256** : `6f8d0a0b224e2d3bbd31c4f6970fe45e221379ec845a7bb918fe7c88b8e055f5`
- **Statut** : `[TECHNOLOGIE EXPLOITABLE - CODE DISPONIBLE]`
- **Application KAMI** : Déclenchement d'un système de particules légères à l'activation du Nexus et particules de givre dans le mode Glace.

### `res_020` : Astra 3D Framework & Viewport Tuning
- **Fichier** : `Comment ‘Astra’ to receive the exact framework I use to create 3D websites!`
- **Empreinte SHA-256** : `39f75f782c5d19a3b9347d4e5be4914c8038d415eb6f6580f49f50e8ceec6b30`
- **Statut** : `[TECHNOLOGIE EXPLOITABLE]`
- **Recette** : `EffectComposer` de Three.js avec `UnrealBloomPass(threshold=0.85, strength=0.4, radius=0.2)` pour illuminer les néons cobalt/violet sans noyer le texte.

---

### `res_102` : Glass Shattering Mega-Menu & Camera Fly-Through
- **Fichier** : `Hover a nav item and a sheet of glass shatters into the mega-menu columns; a link flies the came.mp4`
- **Empreinte SHA-256** : `b046d0ac650f8b763250170045e3b79ad57fab8b9311acaed92917b9ca448d5c`
- **Statut** : `[TECHNOLOGIE EXPLOITABLE - DISPONIBLE]`
- **Technologies** : Three.js, Voronoi 3D Fracture, Camera Lerp Dolly Zoom, GLSL Refractive Dispersion.
- **Recette d'intégration pour Astra & Claude Code** :
  ```typescript
  // Camera Fly-Through vers la cible au clic d'un lien
  function flyCameraToTarget(camera: THREE.PerspectiveCamera, targetPos: THREE.Vector3, targetLookAt: THREE.Vector3, progress: number) {
      const ease = 1 - Math.pow(1 - progress, 4); // Quartic ease-out
      camera.position.lerpVectors(camera.position, targetPos, ease * 0.1);
      controls.target.lerp(targetLookAt, ease * 0.1);
  }
  ```
  Permet lors du clic sur une offre clé (ex: "Pose Clé") de faire plonger la caméra 3D de l'Astrolabe directement à l'intérieur de la carte d'exposition 24 ips.

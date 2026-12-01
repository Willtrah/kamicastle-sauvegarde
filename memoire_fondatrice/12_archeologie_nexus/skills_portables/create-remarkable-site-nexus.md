---
name: create-remarkable-site-nexus
description: Méthode combinée de direction artistique, storyboard et ingénierie WebGL/Motion issue de create-remarkable-site et site-premium-reutilisable (KIT_SITES_PREMIUM).
provenance:
  - TOUS_LES_SKILLS_ET_CONFIGS_CLAUDE.zip :: gemini_skills/create-remarkable-site/SKILL.md
  - KAMI_STUDIO_SOURCE_COMPLETE.zip :: SITE_JOANNA/09_HERITAGE_CODEX_JAUNE/20261016_1447/kit_sites_premium/site-premium-reutilisable/SKILL.md & references/01_METHODE.md
---

# Méthode Nexus — Sites Remarquables & Scènes 3D Légères

## 1. Principes non négociables
- **Identité propre** : réutiliser les *méthodes* d'une référence (cadence, lumière, séparation état/rendu), **jamais** sa marque, ses produits, son domaine ni ses données personnelles.
- **Vérité factuelle** : ne jamais inventer de métriques, témoignages ou statuts. Distinguer ce qui a été réellement inspecté de ce qui est proposé.
- **Accès direct à l'action** : la 3D ou le motion ne doivent jamais bloquer ou retarder l'usage principal (mobile et clavier en priorité).

## 2. Chaîne de production en 6 étapes

1. **Cadrage & Couple identitaire** : définir public, action principale, palette contrastée (WCAG AA >= 4.5:1 pour texte sur boutons/cartes) et couple typographique local (zéro appel tiers inutile).
2. **Storyboard avant le code** :
   `Intention -> Composition d'entrée -> Mouvement dominant -> Point de fixation (lecture) -> Sortie / Transition -> Action`
3. **Scène représentative unique d'abord** : valider une seule scène complète (cadrage d'entrée, mouvement, sortie, variante mobile, `prefers-reduced-motion`) avant de généraliser au reste du site.
4. **Architecture découplée (héritée de `cinema-state.mjs`)** :
   - État pur déterministe (`progress -> { camera, chapter, envelopes }`, même état au scroll avant/arrière ou à la restauration).
   - Renderer isolé (WebGL/Three.js ou DOM/CSS GPU-only via `transform` + CSS custom properties).
   - Orchestrateur (scroll, clavier, visibilité, nettoyage strict des `requestAnimationFrame`).
5. **Budget GPU & Sobriété motion** :
   - Préférer géométrie procédurale / textures légères / reflets `mask-composite: exclude` à de lourds shaders plein écran.
   - Zéro boucle `RAF` permanente au repos ; arrêt automatique quand `document.hidden` ou après convergence (`< 0.05 %`).
   - Désactivation automatique des suivis pointeur sur `(pointer: coarse)` et `(hover: none)`.
6. **Recette mesurée multi-viewports** : vérifier en **1440x900** et **390x844**, mode normal et `prefers-reduced-motion: reduce`, sans erreur console.

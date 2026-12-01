---
name: economie-credits-et-zero-loss
description: Protocoles opérationnels d'économie de crédits multi-modèles (Banque de Charge Élite, Salve 4 relais) et correctifs de robustesse locale (verrou d'instance, anti-double-collage).
provenance:
  - KAMI_STUDIO_SOURCE_COMPLETE.zip :: SITE_JOANNA/07_COORDINATION/BANQUE_CHARGE_ELITE.md & SALVE_SUBLIMATION_ESTHETIQUE.md
  - discussions_antigravity_2026-11-30 :: antigravity_c656acca.txt (L116421-117815, incident Gaiko STT)
---

# Économie de Crédits, Relais Multi-Modèles & Résilience Zero-Loss

## 1. Doctrine « Banque de Charge Élite » & Salve en 4 Relais
Issue de la coordination `SITE_JOANNA` (16–17 oct. 2026) :
- **Séparer le moteur des finitions** : ne pas dépenser les modèles les plus coûteux sur le câblage, les tests de base ou la collecte. Mettre les idées d'embellissement dans un *Carnet de raffinements* et les exécuter par salve groupée.
- **Chaîne de relais spécialisés** :
  1. Fondations Motion & État pur (ex. GPT / Astra / Codex).
  2. Éclairage volumétrique & Shaders ciblés.
  3. Architecture narrative, contraste WCAG & cohérence (ex. Claude Opus / Gemini Pro).
  4. Polissage final, micro-typographie & recettes multi-viewports.
- **Réservation de fichiers (`TACHES.md`)** : un seul agent écrit un fichier donné à la fois ; chaque passation précise fichiers modifiés, commit exact, valeurs mesurées et point d'arrêt.

## 2. Règle « Zero-Loss » (anti-coupure et anti-épuisement quota)
1. **Commit atomique immédiat** dès qu'un lot passe ses tests/recettes. Aucune modification majeure laissée non commitée.
2. **Journal de reprise explicite** :
   - Ce qui est terminé et vérifié (avec SHA de commit).
   - Ce qui est en cours (fichier + ligne exacte).
   - Les pistes abandonnées / différées conservées comme graines (Chapitre VIII).

## 3. Patron de robustesse desktop retrouvé (correctif Gaiko STT, 2 nov. 2026)
Lors du débogage d'un utilitaire de dictée vocale réduisant sa fenêtre en barre système (systray), trois causes cumulées provoquaient une écriture en double :
1. **Lancements multiples en parallèle** → Corriger par un **verrou d'instance unique** (ex. Windows Mutex `ensure_single_instance`) qui réaffiche la fenêtre existante au lieu de démarrer un second processus.
2. **Désinscription incomplète des raccourcis globaux** → Purger explicitement les anciens hooks (`unhook`) lors de tout changement de touche ou de mode, et ignorer l'auto-répétition clavier OS.
3. **Absence de verrou atomique sur le tampon + injection rapide** → Vider le tampon audio sous verrou atomique et appliquer un **anti-rebond (debounce)** sur le collage identique (ex. fenêtre de blocage ~`0.85 s` dans l'injecteur).

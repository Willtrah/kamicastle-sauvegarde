# REGISTRE DES TESTS & ÉPREUVES DE VÉRITÉ — OPÉRATION INCARNATION

> Ce document consigne l'ensemble des vérifications automatisées (Vitest, TypeScript, Build Vite, Playwright) et des épreuves fonctionnelles exigées par les Actes I, II, V et VII.

---

## 1. Matrice de Validation Exigée

### A. Acte I — Épreuve de Vérité Conversationnelle (Planète Kami & Dark Kami)
- [ ] **Salutation simple (« Yo », « Coucou », « Salut »)** : réponse naturelle incarnée selon la personnalité, **zéro déclenchement abusif de filtre/recherche d'offres**.
- [ ] **Conversation naturelle prolongée (8+ tours inédits)** : maintien du fil, variation des formulations (zéro boucle répétitive), humour et changement de sujet fluide.
- [ ] **Continuité référentielle & questions ambiguës** : résolution du contexte précédent (*« et là-bas ? »*, *« plutôt en télétravail »*, clarification intelligente en cas d'ambiguïté).
- [ ] **Mémoire persistante contrôlable** : mémorisation entre deux ouvertures du site, consultation transparente des souvenirs par Joanna, oubli ciblé ou effacement total fonctionnel.
- [ ] **Distinction conversation vs recherche métier vs navigation château** : requêtes d'offres animatrice 2D/cutout/layout/studios reliées aux vraies offres du catalogue, commandes de navigation routées proprement.
- [ ] **Différenciation radicale des deux identités** : Planète Kami (douce, lumineuse, kawaii bienveillante) vs Dark Kami (masculin, blasé, sarcastique, tsundere attachant et kawaii, jamais horrifique).
- [ ] **Résilience hors-ligne & mobile** : fonctionnement intégral en cas d'interruption réseau / indisponibilité d'API distante ; ergonomie tactile vérifiée sur viewport mobile (type Redmi Note 11 `360x800` / `390x844`) ; synchronisation parole/émotion/animation.

### B. Acte II — Épreuve Cinématographique du Château de Papier
- [ ] **Traversée de la Chambre de Joanna** : clic porte → cinématique d'approche/franchissement → fondu sans rupture vers l'interface interactive de la Chambre.
- [ ] **Extension aux autres portes du Château** : identité cinématographique propre par destination via le moteur réutilisable.
- [ ] **Contrôle utilisateur & accessibilité** : bouton **« Passer »** immédiat, transition raccourcie lors des visites répétées, gestion propre du changement de destination en cours, respect de `prefers-reduced-motion`, repli direct sans blocage si un média est absent.

### C. Acte V — Non-Régression & Protection du Château
- [ ] Suite complète `vitest` existante + nouveaux tests unitaires et d'intégration à 100 % au vert.
- [ ] Compilation TypeScript (`tsc --noEmit`) et build de production (`vite build`) sans erreur.
- [ ] Intégrité vérifiée du catalogue d'offres (`offres.json`), du Prospecteur, des candidatures et de l'absence totale d'envoi automatique.

---

## 2. Journal d'Exécution des Tests

- **2026-12-09T11:10+01:00 (Jalon J0)** : Vérification d'exécution binaire de `Blender 5.1.2`, `ffmpeg`, `node v26.13.1`, `python 3.11.9`, `git` et `gh` sur `D:\KAMI\CARBON_INCARNATION\` → **SUCCÈS**.

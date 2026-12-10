# REGISTRE DES TESTS & ÉPREUVES DE VÉRITÉ — OPÉRATION INCARNATION

> Toutes les épreuves exigées par les Actes I, II, V et VII ont été exécutées et validées à 100 % sur le commit **`706a668d5ff29cd7437e0654ad9999c75db72060`** (`feat/carbon-operation-incarnation`).

---

## 1. Matrice de Validation Accomplie

### A. Acte I — Épreuve de Vérité Conversationnelle (`incarnation-planetes.test.tsx` + `neon-refonte.test.tsx`)
- [x] **Salutation simple (« Yo », « Coucou », « Salut ») & Humour** : réponse naturelle incarnée selon la personnalité, **zéro déclenchement abusif de recherche d'offres** (`demande === null`).
- [x] **Conversation naturelle prolongée multi-tours inédite** : maintien de la liste active à travers zooms et comparaisons (*« parle-moi de la première »* → *« et la deuxième ? »* → *« j'hésite entre les deux »*), rappel du tour précédent (*« tu te souviens de ce que je viens de te dire ? »*), et bascule hors-boulot (*« changeons de sujet »*).
- [x] **Questions ambiguës sans référent** : *« Et là-bas ? »* ou *« Parle-moi de celle-là »* à froid déclenche une demande de clarification naturelle sans filtrage aléatoire.
- [x] **Mémoire persistante contrôlable & anti-secrets** : mémorisation inter-sessions, enrichissement des demandes ouvertes, refus strict des mots de passe/clés API, oubli ciblé ou effacement total via le dialogue ou `CarnetMemoirePlanete.tsx`.
- [x] **Deux identités distinctes & expressives** : Planète Kami (6 émotions Canvas `VISAGES_KAMI`, douceur lumineuse) vs Dark Kami (observatoire *Éclipse Noire*, bottes cartoon d'entrée PR #97, sarcasme tsundere bienveillant, dictée `🎤`, fil persistant).
- [x] **Résilience hors-ligne & mobile** : fonctionnement autonome sans dépendance réseau (`navigator.onLine === false`) et vérification visuelle mobile (`390x844`).

### B. Acte II — Épreuve Cinématographique du Château de Papier (`passages-chateau.test.tsx` + Playwright Chrome)
- [x] **Intégrité physique & SHA-256 des 5 passages** : vérification sur disque des 5 `.mp4`, des 5 `.webp` et de `manifest.json` (`24 ips`, `960x540`).
- [x] **Traversée de la Chambre de Joanna & visites répétées** : entrée complète (`2 650 ms`) à la première visite, condensation automatique (`1 120 ms` depuis `1,42 s`) au retour, option `forcerComplet` vérifiée, arrivée effective sur `#chambre`.
- [x] **Interruption immédiate & bifurcation** : clic sur `Passer ⇥` et touche `Échap` conclus en `0 ms` ; changement de destination en plein vol (`chambre` → `atelier`) sans collision de timers ; fenêtre de dissolution optique (`.est-dissolution`) vérifiée avant la fin du plan.
- [x] **Sobriété, accessibilité & panne média** : respect de `prefers-reduced-motion: reduce`, du mode `direct`, et bascule instantanée en `.est-repli-optique` sur erreur `<video>`.

### C. Acte V — Non-Régression Globale & Protection du Château
- [x] **Vitest complet** : **44/44 fichiers de tests — 355/355 tests réussis** (`0` échec).
- [x] **TypeScript strict (`npx tsc --noEmit`)** : **0 erreur**.
- [x] **Build de production (`npm run build` / `vite build`)** : **363 modules compilés en 5,68 s**.
- [x] **Intégrité métier (`git diff main`)** : `0` ligne modifiée dans `offres.json`, `prospecteur_lot_revue.json` et `source/collector/` ; règle sacrée de non-envoi automatique vérifiée par `CandidaturesGroupe.test.tsx`, `Candidature.test.tsx` et `incarnation-planetes.test.tsx`.

---

## 2. Preuves Visuelles Archivées (`preuves/`)

1. `00_planche_contact_forge_blender_chambre.jpg` — Planche 3x3 du passage hybride Higgsfield → Couloir Origami 3D Blender 5.1.2 (Clé dorée de Joanna).
2. `00_planche_contact_forge_blender_atelier.jpg` — Planche 3x3 du passage Atelier (tenons & feuilles cellulo 24 ips).
3. `01_planete_kami_memoire_desktop.png` — Planète Kami & son Carnet de Mémoire contrôlable (`1440x900`).
4. `02_dark_kami_eclipse_desktop.png` — Dark Kami en dimension *Éclipse Noire* avec mémoire partagée & suggestion de passage vers la Chambre (`1440x900`).
5. `03_chateau_360_portes_desktop.png` — Château de papier 360° sur table lumineuse avec info-bulle de traversée de La Chambre (`1440x900`).
6. `04_passage_cinematique_chambre.png` — Capture en plein franchissement cinématographique vers La Chambre de Joanna (`1440x900`).
7. `05_incarnation_mobile_390x844.png` — Rendu mobile tactile vérifié (`390x844`).

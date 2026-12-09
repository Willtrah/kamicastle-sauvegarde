# POINT DE REPRISE OFFICIEL — CARBON · OPÉRATION INCARNATION

> **PORTE D'ENTRÉE UNIQUE DE REPRISE INTER-INTELLIGENCES**
> Dernière mise à jour : **2026-12-09T11:26:00+01:00** (Jalon J1 — Acte 0 & Audit Patrimonial achevés, 343/343 tests de référence au vert, vidéos Higgsfield 1080p24 récupérées et visionnées, lancement de l'Acte I)

---

## 1. État de Synchronisation GitHub

- **Dépôt Code Source** : [`Willtrah/kamicastle-site`](https://github.com/Willtrah/kamicastle-site)
  - **Branche officielle** : [`feat/carbon-operation-incarnation`](https://github.com/Willtrah/kamicastle-site/tree/feat/carbon-operation-incarnation)
  - **Draft PR** : **[#138](https://github.com/Willtrah/kamicastle-site/pull/138)**
  - **Dernier SHA vérifié** : `b214ca426ef047557633cfe2edbef7e4b2bb2964` ([lien commit](https://github.com/Willtrah/kamicastle-site/commit/b214ca426ef047557633cfe2edbef7e4b2bb2964))
  - **Dernière version fonctionnelle** : `343 / 343` tests Vitest passent à 100 % (42 fichiers) sous Node `v26.13.1` avec `NODE_OPTIONS=--no-experimental-webstorage`.
- **Dépôt Mémoire & Coffre** : [`Willtrah/kamicastle-sauvegarde`](https://github.com/Willtrah/kamicastle-sauvegarde)
  - **Branche officielle** : [`archives/carbon-operation-incarnation`](https://github.com/Willtrah/kamicastle-sauvegarde/tree/archives/carbon-operation-incarnation)
  - **Draft PR** : **[#16](https://github.com/Willtrah/kamicastle-sauvegarde/pull/16)**
  - **Dossier officiel** : `memoire_fondatrice/operation_incarnation_carbon/`
  - **Commit d'initialisation J0** : `f5115f71e4bf45734c16e0aaf672a85969b65a5c`

## 2. Synthèse de l'Audit Acte 0 & Patrimoine (Accompli)

1. **Suite de tests existante (100 % verte)** :
   - Sous Node.js `v26.13.1`, le flag natif `--experimental-webstorage` masquait `localStorage` dans certains tests Vitest. Avec `NODE_OPTIONS=--no-experimental-webstorage`, **42/42 suites (343/343 tests)** passent sans aucune erreur.
2. **Diagnostic précis des limites actuelles de Planète Kami & Dark Kami sur `main`** :
   - **Absence de mémoire persistante contrôlable** : `PlaneteKami.tsx` perd tout à la fermeture d'onglet (`sessionStorage`) et `DarkKamiScene.tsx` perd même toute sa conversation au simple changement de dimension (`useState` non persisté, limité aux 4 dernières bulles). Aucune des deux planètes ne possède de carnet de souvenirs consultable, corrigeable et effaçable par Joanna.
   - **Continuité discursive & ambiguïté incomplètes dans `cerveau-kami.ts`** : pas de suivi d'objet discursif multi-tours hors filtres d'offres (impossible de demander *« pourquoi la première ? »*, *« et la deuxième ? »*, *« changeons de sujet »*, ou de clarifier intelligemment une demande ambiguë comme *« et là-bas ? »* sans antécédent), pas de célébration des jalons de Joanna (*« on m'a proposé un entretien ! »*), et pas de commandes conversationnelles de navigation dans les pièces du Château.
   - **Expressivité faciale inexploitée** : `parole-kami.ts` définit `VISAGES_KAMI` (6 émotions : `douce`, `joyeuse`, `rassurante`, `curieuse`, `timide`, `surprise`), mais `PlaneteKami.tsx` n'appelait pas `visageParoleKami()` dans `dessinerVisage()`. De son côté, `DarkKamiScene.tsx` n'avait ni dictée vocale, ni ouverture labiale par syllabe, ni les jambes cartoon éphémères de son entrée comique (`DARK_KAMI_BIBLE.md` PR #97), ni la profondeur théâtrale d'*Éclipse Noire* (PR #137).
3. **Découverte décisive pour l'Acte II (Vidéos Higgsfield 1080p24 récupérées et visionnées pour la première fois)** :
   - Les 5 vidéos maîtresses Higgsfield (`1920x1080` @ 24 ips) et l'affiche 2K référencées dans `ACTIFS_HIGGSFIELD.md` ont été téléchargées dans `D:\KAMI\CARBON_INCARNATION\medias\higgsfield\`, vérifiées par `ffprobe` (empreintes SHA-256 consignées dans `MANIFESTE_RESSOURCES.md`) et inspectées visuellement sur planches de contact :
     - `v-chateau-entree.mp4` (`FAACFABE...`) réalise exactement un travelling avant vers le Château sur la table lumineuse, l'ouverture de la porte centrale et la **traversée physique du seuil dans un halo de lumière chaude** — raccord idéal pour un fondu optique vers la pièce interactive !
     - `v-chateau-portes.mp4` (`9383904F...`) ouvre tour à tour les portes colorées du Château dans une lueur dorée.
     - `v-chateau-dessus.mp4` (`78A8CDC7...`) offre une plongée orbitale majestueuse depuis le zénith de la table lumineuse jusqu'à la façade.
     - `v-chateau-depliage.mp4` (`C638D885...`) et `v-chateau-nuit-vivante.mp4` (`83BEC3F8...`) complètent la grammaire visuelle, aux côtés des 72 vues orbitales et 34 frames WebP déjà présentes dans `public/media/beta/chateau-nuit/`.

## 3. Travaux en Cours (Acte I — Forge des Planètes Communicantes)

1. Création de `source/shared/renaissance/memoire-planetes.ts` : coffre de mémoire locale persistante, contrôlable, exportable et effaçable par Joanna (compatible hors-ligne, filtrage anti-secrets strict, persistance des fils de discussion des deux planètes).
2. Refonte élargie de `source/shared/renaissance/cerveau-kami.ts` : suivi discursif multi-tours (`EtatDiscoursKami`), résolution anaphorique (*« la première »*, *« pourquoi celle-là »*, *« et à distance ? »*), gestion naturelle de l'ambiguïté, commandes de navigation dans le Château, célébration d'entretiens, intégration de la mémoire persistante et différenciation profonde Planète Kami / Dark Kami.
3. Création du composant partagé `source/client/src/renaissance/CarnetMemoirePlanete.tsx` et mise à niveau expressive de `PlaneteKami.tsx` (6 émotions faciales Canvas + synchronisation syllabique) et `DarkKamiScene.tsx` (direction artistique *Éclipse Noire* PR #137 + entrée cartoon + synchronisation labiale + dictée micro + fil persistant + navigation Château).

## 4. Commandes Rapides de Reprise

```powershell
$env:NODE_OPTIONS = "--no-experimental-webstorage"
cd D:\KAMI\CARBON_INCARNATION\kamicastle-site\source
npx vitest run
```

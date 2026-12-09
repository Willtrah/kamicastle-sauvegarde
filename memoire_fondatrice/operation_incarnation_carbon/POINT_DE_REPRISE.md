# POINT DE REPRISE OFFICIEL — CARBON · OPÉRATION INCARNATION

> **PORTE D'ENTRÉE UNIQUE DE REPRISE INTER-INTELLIGENCES**
> Dernière mise à jour : **2026-12-09T11:42:00+01:00** (Jalon J2 — **ACTE I TERMINÉ, TESTÉ ET SAUVEGARDÉ SUR GITHUB** · Démarrage de l'Acte II : Cinématisation du Château de papier & Forge Blender 5.1 / FFmpeg)

---

## 1. État de Synchronisation GitHub

- **Dépôt Code Source** : [`Willtrah/kamicastle-site`](https://github.com/Willtrah/kamicastle-site)
  - **Branche officielle** : [`feat/carbon-operation-incarnation`](https://github.com/Willtrah/kamicastle-site/tree/feat/carbon-operation-incarnation)
  - **Draft PR** : **[#138](https://github.com/Willtrah/kamicastle-site/pull/138)**
  - **Dernier SHA Acte I poussé** : `a3a470ab866c692120309a29ad6b9673657511da` ([lien commit](https://github.com/Willtrah/kamicastle-site/commit/a3a470ab866c692120309a29ad6b9673657511da))
- **Dépôt Mémoire & Coffre** : [`Willtrah/kamicastle-sauvegarde`](https://github.com/Willtrah/kamicastle-sauvegarde)
  - **Branche officielle** : [`archives/carbon-operation-incarnation`](https://github.com/Willtrah/kamicastle-sauvegarde/tree/archives/carbon-operation-incarnation)
  - **Draft PR** : **[#16](https://github.com/Willtrah/kamicastle-sauvegarde/pull/16)**
  - **Dossier officiel** : `memoire_fondatrice/operation_incarnation_carbon/`

## 2. Travaux Accomplis (Acte 0 & Acte I — 100 % Validés)

- [x] **Coffre de Mémoire Persistante & Souveraine (`source/shared/renaissance/memoire-planetes.ts`)** :
  - Persistance locale `localStorage` (`kami-incarnation-memoire-v1`) partagée entre Planète Kami et Dark Kami avec repli mémoire transparent.
  - Filtrage anti-secrets strict (refuse toute clé API, mot de passe, jeton GitHub/Anthropic, IBAN ou numéro bancaire).
  - Enrichissement intelligent des recherches ouvertes, commandes naturelles (*« souviens-toi que… »*, *« qu'as-tu retenu ? »*, *« oublie tout »*) et composant interactif `CarnetMemoirePlanete.tsx` (ajout rapide, export JSON, oubli unitaire ou purge totale).
  - Persistance des fils de discussion des deux planètes à la réouverture du site et lors des changements de dimension.
- [x] **Cerveau Conversationnel Multi-Tours V2 (`source/shared/renaissance/cerveau-kami.ts`)** :
  - Suivi discursif complet (`EtatDiscoursKami`) : suivi anaphorique (*« parle-moi de la première »*, *« et la deuxième ? »*, *« j'hésite entre les deux »*), rappel du fil immédiat, changement de sujet explicite (*« changeons de sujet »* met la recherche en pause), célébration des entretiens obtenus, détection de l'ambiguïté (*« et là-bas ? »* sans antécédent → clarification naturelle), et commandes conversationnelles de navigation vers les pièces du Château.
  - Zéro recherche déclenchée sur *« Yo »*, une blague ou une discussion quotidienne.
- [x] **Incarnations Distinctes & Expressives (`PlaneteKami.tsx` & `DarkKamiScene.tsx`)** :
  - **Planète Kami** : 6 émotions faciales (`VISAGES_KAMI` : sourcils, ouverture des yeux, rougeur des joues, regard et pulsation labiale) branchées dans la boucle Canvas + tiroir `✿ Mémoire` + boutons de passage vers le Château.
  - **Dark Kami** : intégration de la direction artistique *Éclipse Noire* (PR #137 : observatoire obsidienne & or d'éclipse, horizon découpé), jambes cartoon éphémères lors de l'entrée comique (Bible PR #97), dictée vocale `🎤`, pulsation labiale, fil persistant déroulant (24+ bulles), `🧠 Mémoire` et boutons de passage Château.
- [x] **Épreuve de Vérité Automatisée (`incarnation-planetes.test.tsx`)** : 7 suites multi-tours inédites + 12 suites `neon-refonte.test.tsx` → **19/19 tests au vert**.

## 3. Travaux en Cours (Acte II — Cinématisation du Château de Papier)

1. Extraction temporelle précise des vidéos Higgsfield (`v-chateau-entree.mp4`, `v-chateau-portes.mp4`, `v-chateau-dessus.mp4`) et génération par **Blender 5.1.2 + FFmpeg** des séquences de seuils intérieurs propres aux 5 pièces du Château (**La Chambre de Joanna** en priorité + **L'Atelier / Table 24 ips**, **La Vigie**, **Le Mur**, **L'Observatoire**).
2. Construction du moteur réutilisable `source/shared/renaissance/passages-chateau.ts` et de la surcouche optique `source/client/src/renaissance/PassageChateauOverlay.tsx` (fondu organique dans l'interface pré-montée, transition condensée en visite répétée, bouton « Passer » immédiat, préchargement au survol, respect de `prefers-reduced-motion` et repli instantané).
3. Raccordement complet dans `App.tsx`, `PortailChateauNeon.tsx`, `PlaneteKami.tsx` et `DarkKamiScene.tsx`.

## 4. Prochaine Action Exacte en Cas de Reprise

Exécuter `source/scripts/forge-passages-chateau.py` (ou lire `memoire_fondatrice/operation_incarnation_carbon/scripts/`) et vérifier le raccord du moteur `PassageChateauOverlay.tsx` avec `PortailChateauNeon.tsx` et `App.tsx`.

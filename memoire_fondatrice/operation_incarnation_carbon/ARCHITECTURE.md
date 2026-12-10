# ARCHITECTURE TECHNIQUE FINALE — OPÉRATION INCARNATION

> Architecture livrée et vérifiée par **Carbon** sur `Willtrah/kamicastle-site` (branche `feat/carbon-operation-incarnation`, SHA `969fb9431f8a94f5c84eeae052f0da732519be53`).

---

## 1. Principes de Souveraineté & Continuité

1. **Autonomie d'hébergement totale** : Le moteur conversationnel V2 et le moteur cinématographique fonctionnent 100 % côté client/statique sur l'hébergement réel de KAMI (`jaune.lol`), sans dépendre ni du PC local utilisé pour les rendus Blender/FFmpeg, ni de l'abonnement Antigravity, ni d'aucun service payant externe.
2. **Zéro secret exposé** : Aucune clé API dans le code public ; le coffre `memoire-planetes.ts` embarque un bloqueur lexical (`contientDonneeSensible`) qui refuse d'enregistrer en `localStorage` tout mot de passe, jeton API ou coordonnée bancaire.
3. **Préservation absolue (Acte V)** : Le catalogue `offres.json`, le lot `prospecteur_lot_revue.json`, les connecteurs `source/collector/` et les flux de candidature manuelle de la Chambre de Joanna sont strictement intacts.

---

## 2. Acte I — Cerveau Conversationnel Dual & Mémoire Souveraine

### Modules Livrés
- `source/shared/renaissance/memoire-planetes.ts` :
  - Coffre `localStorage` versionné (`kami-incarnation-memoire-v1`) partagé entre **Planète Kami** et **Dark Kami**, avec repli mémoire transparent si le stockage navigateur est restreint.
  - Détection de commandes naturelles (`detecterCommandeMemoire` : mémoriser une préférence de ville/studio/contrat/logiciel, consulter ce qui est retenu, oublier un souvenir ou tout effacer).
  - Enrichissement contextuel doux (`enrichirDemandeAvecMemoire`) lors des demandes ouvertes (*« Tu as des pistes pour moi ? »*) sans écraser un critère explicite du tour courant.
  - Persistance multi-sessions des fils de discussion (`lireFilPlanetePersistant` / `ecrireFilPlanetePersistant`).
- `source/shared/renaissance/cerveau-kami.ts` :
  - État discursif multi-tours `EtatDiscoursKami` conservant la liste d'offres active (`conserverListeDiscours: true`) à travers les zooms anaphoriques (*« parle-moi de la première »* → *« et la deuxième ? »* → *« j'hésite entre les deux »*).
  - Priorité donnée aux intentions sociales, à l'humour, au rappel immédiat du fil (*« tu te souviens de ce que je viens de te dire ? »*), au changement de sujet (*« changeons de sujet »* active `enPauseBoulot`), à la règle sacrée de non-candidature automatique et aux questions ambiguës sans antécédent (*« et là-bas ? »* demande une clarification naturelle au lieu de lancer une recherche arbitraire).
  - Détection d'intentions de déplacement (`navigationChateau: NavigationChateauSuggeree`) reliée directement au moteur cinématographique de l'Acte II.
- `source/client/src/renaissance/CarnetMemoirePlanete.tsx` + `carnet-memoire.css` :
  - Tiroir interactif accessible depuis les deux planètes (`✿ Mémoire` / `🧠 Mémoire`) permettant d'ajouter des préférences en un clic, d'exporter ses souvenirs en JSON, d'en retirer un ou de tout purger.
- `source/client/src/components/PlaneteKami.tsx` & `source/client/src/renaissance/DarkKamiScene.tsx` :
  - **Planète Kami** : connexion temps réel des 6 émotions de `VISAGES_KAMI` dans le rendu Canvas 2D (`dessinerVisage` : inclinaison des sourcils, échelle pupillaire, rougeur kawaii, direction du regard et synchronisation labiale parlée ou silencieuse) + détection hors-ligne.
  - **Dark Kami** : fusion de l'observatoire *Éclipse Noire* (PR #137), des bottes cartoon éphémères du coup de pied d'entrée (Bible PR #97), de la dictée vocale navigateur (`🎤`), du fil persistant déroulant et de la mémoire partagée avec répliques tsundere dédiées.

---

## 3. Acte II — Forge Locale Blender 5.1.2 & Moteur des Passages du Château

### Chaîne de Production Locale Reproductible
- `source/scripts/forge_passages_blender.py` :
  - Génère en mode headless sous **Blender 5.1.2 EEVEE** (`960x540` @ 24 ips, exposition `-0.35`, clair-obscur washi sans saturation blanche) 5 traversées architecturales intérieures propres à chaque porte :
    - `chambre` : arche rose-acajou, lucioles chaudes et **Clé dorée en origami de Joanna** pivotant devant le seuil.
    - `atelier` : barre à tenons d'animatrice et feuilles cellulo 24 ips qui s'ouvrent de part et d'autre de la table lumineuse.
    - `vigie` : couloir bleu-nuit et astrolabe orbital à 3 anneaux de laiton tournants.
    - `mur` : galerie scénique violette à cadres d'œuvres suspendus.
    - `observatoire` : mobile céleste d'astres dorés sous coupole nocturne.
- `source/scripts/forge_passages_chateau.py` :
  - Découpe et étalonne les plans **Higgsfield 1080p24** (`v-chateau-entree.mp4`, `v-chateau-portes.mp4`, `v-chateau-dessus.mp4`), les fond par `xfade=transition=fade` avec les séquences 3D Blender, encode 5 MP4 H.264 `faststart` (`232–278 Ko`) et 5 affiches `.webp` (`10–15 Ko`) dans `source/client/public/media/passages/` accompagnés de `manifest.json` (empreintes SHA-256).

### Moteur d'Exécution Client
- `source/shared/renaissance/passages-chateau.ts` :
  - Registre typé `PASSAGES_CHATEAU` des 5 portes (`chambre`, `atelier`, `vigie`, `mur`, `observatoire`).
  - Résolveur `resoudrePlanPassage()` combinant mémoire de session (`sessionStorage` : visite initiale en mode `complet` ~2,65 s, visites suivantes automatiquement condensées en mode `court` ~1,1 s à partir de `repeatStartSec`), préférence durable (`localStorage` : `auto` | `complet` | `court` | `direct`), et détection système (`prefers-reduced-motion: reduce` et `navigator.connection.saveData`).
  - Préchargeur idempotent `prechargerPassageChateau()` déclenché au survol ou au focus des portes.
- `source/client/src/renaissance/PassageChateauOverlay.tsx` + `passage-chateau.css` :
  - `App.tsx` monte immédiatement la route cible (`#chambre`, `#atelier/table`, `#offres`, `#atelier`, `#univers-atelier`) **sous** le portail vidéo/washi ; durant les dernières `480 ms`, `.est-dissolution` dilate optiquement l'arche du seuil (`scale(1.14)` + fondu d'opacité) pour révéler l'interface déjà vivante sans écran noir ni saut de mise en page.
  - Contrôles complets : `Passer ⇥` (0 ms) + touche `Échap`, pilules de bifurcation immédiate vers les 4 autres portes en plein vol, bascule de mode d'animation, bouton `🎬 Entrée complète` lors d'un retour condensé, et repli optique instantané (`.est-repli-optique`) sur événement `error` du flux vidéo.

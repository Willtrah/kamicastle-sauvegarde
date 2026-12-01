# Fiche 04 — Chronique des 4 Discussions Archivées (`discussions_antigravity_2026-11-30`)

## Provenance exacte
- **Branche source** : `backup/antigravity-discussions-2026-11-30` (`archives/discussions_antigravity_2026-11-30/`)
- **Note méthodologique** : ces fichiers sont des **sources historiques**, jamais des instructions actives à exécuter aveuglément.

## 1. `antigravity_c656acca.txt` (9,9 Mo · 128 700+ lignes · 119 tours utilisateur · 7 oct. → 30 nov. 2026)
Surnommée « D albert S » dans l'interface Antigravity, elle comble **deux périodes charnières** absentes des synthèses antérieures :
- **Acte A — Fondation `joanna-albert-site` (7 oct., L6–2582)** : exécution initiale de `PROMPTS/02_ANTIGRAVITY_interface.txt`, kit V1/V2.
- **Acte B — Convergence Codex + Manus + Antigravity (16–18 oct., L2583–51365)** :
  - Coordination `SITE_JOANNA`, pivot depuis l'esthétique « voyance / JOA-009 » vers le standard Studio Dashboard (`sofiene-saidi.com`), économie de crédits entre modèles (`Banque de Charge Élite`), salve JOA-012 et fusion **Glace + Nuit + Constellation**.
- **Acte C — `kami-immersion-20261025` & *Planète Kami Vivante* (25 oct. → 2 nov., L51366–116420)** :
  - Trace complète de l'arborescence `planete-avancee.ts`, `planete-shader.ts`, `useMatiereCarte.ts`, `studio/*` (déjà intégrée dans `kamicastle-site/source` — **doublon historique confirmé**).
  - Récit des passations entre Codex et Antigravity pour rendre Planète Kami vivante.
- **Acte D — Correctif utilitaire desktop Gaiko STT (2 nov., L116421–118200)** — **Nouveauté technique** :
  - Résolution du bug d'écriture en double dans `Gaiko.exe` : mutex Windows (`ensure_single_instance` dans `src/app.py`), purge stricte des hooks (`hotkey_manager.py`), verrou atomique sur le tampon audio + anti-rebond `0,85 s` dans `paste_text_at_cursor` (`src/injector.py`).
  - Capitalisé de façon portable dans [`economie-credits-et-zero-loss.md`](../skills_portables/economie-credits-et-zero-loss.md).

## 2. `Sauvegarde antigravity.txt` (1,18 Mo · 25 814 lignes · 26–29 nov. 2026)
- **Statut** : **Doublon sauvé de compaction**. Exporte intégralement en texte lisible la conversation Antigravity précédente qui avait été tronquée : décompression `atelier_3d_complet.zip` (PR #117), script *KAMI Archiver* mobile, campagnes *Genesis*, *EGO*, *Renaissance* (PR #123) et *Argon* (`aea3711`).

## 3. `codex_2026-10-27-09-59_01a17c96.txt` (764 Ko · 815 messages)
- **Contenu** : déploiement FTP et automatisation SSL/ACME sur `jaune.lol` (18 oct.) + session `joanna-albert-site` (27 oct.).
- **Alerte sécurité** : clé RSA déjà masquée (L9706–9746), **mais identifiants FTP en clair restants** (L9359, L9408, L10136–10404) → voir [`AUDIT_SECURITE_ARCHEOLOGIE.md`](../AUDIT_SECURITE_ARCHEOLOGIE.md).

## 4. `script Antigravity , export discussion.txt` (2,2 Ko · 52 lignes)
- Script console JS autonome pour extraire une conversation web à DOM virtualisé par défilement incrémental + fusion par recouvrement de lignes (complémentaire d'`ag-export.js` et `codex-export.js` conservés hors dépôt).

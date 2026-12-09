# POINT DE REPRISE OFFICIEL — CARBON · OPÉRATION INCARNATION

> **PORTE D'ENTRÉE UNIQUE DE REPRISE INTER-INTELLIGENCES**
> Dernière mise à jour : **2026-12-09T11:14:00+01:00** (Jalon J0 — Initialisation officielle des branches, du coffre permanent et de l'atelier `D:\KAMI\CARBON_INCARNATION\`)

---

## 1. État de Synchronisation GitHub

- **Dépôt Code Source** : [`Willtrah/kamicastle-site`](https://github.com/Willtrah/kamicastle-site)
  - **Branche officielle** : [`feat/carbon-operation-incarnation`](https://github.com/Willtrah/kamicastle-site/tree/feat/carbon-operation-incarnation)
  - **SHA de base (`main`)** : `34e8f6e66b8485ce1d3475be474fb1aa47f0b794`
  - **Statut** : Branche créée et initialisée, prête pour le développement de l'Acte I et de l'Acte II.
- **Dépôt Mémoire & Coffre** : [`Willtrah/kamicastle-sauvegarde`](https://github.com/Willtrah/kamicastle-sauvegarde)
  - **Branche officielle** : [`archives/carbon-operation-incarnation`](https://github.com/Willtrah/kamicastle-sauvegarde/tree/archives/carbon-operation-incarnation)
  - **Dossier officiel** : `memoire_fondatrice/operation_incarnation_carbon/`
  - **SHA de base (`main`)** : `110e8b96de158603424de190704dfa281038c83f`
  - **Statut** : Coffre permanent complet créé, indexé depuis `INDEX_INTELLIGENCES.md` et `memoire_fondatrice/14_grande_bibliotheque/RENVOI_OPERATION_INCARNATION_CARBON.md`.

## 2. Diagnostic Atelier Local (Acte 0 — Vérifié)

- **Emplacement sanctuarisé** : `D:\KAMI\CARBON_INCARNATION\` (**81,47 Go libres** sur `D:`, préservant le disque `C:` limité à 6,92 Go libres).
- **Matériel vérifié** : Intel Core i5-9400F (6 cœurs @ 2.90 GHz) · NVIDIA GeForce GTX 1650 (4 Go VRAM) · 16 Go RAM.
- **Chaîne logicielle opérationnelle** :
  - **Blender 5.1.2** (`C:\Program Files\Blender Foundation\Blender 5.1\blender.exe`) — exécutable vérifié.
  - **FFmpeg & FFprobe** (Scoop shims) — disponibles en ligne de commande.
  - **Godot Engine** (Scoop shim) — disponible.
  - **Node.js v26.13.1** + `npm` / `npx` — opérationnels.
  - **Python 3.11.9** — opérationnel.
  - **Git & GitHub CLI (`gh`)** — authentifiés sur le compte `Willtrah` avec identité Git locale isolée (`271899275+Willtrah@users.noreply.github.com`).

## 3. Travaux Accomplis

- [x] Vérification de disponibilité des deux branches officielles sur GitHub (aucune collision).
- [x] Migration intégrale de l'atelier et des dépôts vers `D:\KAMI\CARBON_INCARNATION\` avec isolation des caches (`D:\KAMI\CARBON_INCARNATION\caches\`).
- [x] Création de la structure complète du coffre permanent (10 documents normatifs + dossiers `experiences/`, `preuves/`, `scripts/`).
- [x] Ajout des renvois uniques depuis `INDEX_INTELLIGENCES.md` et la Grande Bibliothèque (`memoire_fondatrice/14_grande_bibliotheque/RENVOI_OPERATION_INCARNATION_CARBON.md`).
- [x] Mise en place des scripts reproductibles `scripts/diagnostic_atelier.ps1` et `scripts/sauvegarde_continue.ps1`.

## 4. Travaux en Cours

- Audit croisé approfondi du code actuel de `PlaneteKami.tsx`, `dialogue-planete.ts`, `compagnon.ts`, `voix-kami.ts`, `DarkKamiScene.tsx`, `PortailChateauNeon.tsx`, `Chambre.tsx` et des PR patrimoniales (#97, #99, #132, #133, #135, #137) avant forge du Cerveau conversationnel unifié (Acte I).

## 5. Prochaine Action Exacte (En cas de reprise immédiate)

1. Cloner `Willtrah/kamicastle-site` sur la branche `feat/carbon-operation-incarnation` et `Willtrah/kamicastle-sauvegarde` sur `archives/carbon-operation-incarnation`.
2. Exécuter l'audit technique des fichiers `source/shared/dialogue-planete.ts`, `source/shared/compagnon.ts`, `source/client/src/components/PlaneteKami.tsx`, `source/client/src/renaissance/DarkKamiScene.tsx`, `source/client/public/planete/api.php` et des PR #97 / #99 / #137.
3. Concevoir et implémenter le moteur conversationnel souverain commun (`Acte I.1`) distinguant NLU/conversation naturelle, mémoire persistante contrôlable, actions du château et recherche d'offres, puis incarner Planète Kami (`Acte I.2`) et Dark Kami (`Acte I.3`).

## 6. Commandes Rapides de Reprise

```powershell
# Reprise depuis n'importe quelle machine Windows/Linux/macOS
git clone --branch feat/carbon-operation-incarnation https://github.com/Willtrah/kamicastle-site.git
git clone --filter=blob:none --sparse --branch archives/carbon-operation-incarnation https://github.com/Willtrah/kamicastle-sauvegarde.git
cd kamicastle-sauvegarde
git sparse-checkout add memoire_fondatrice/operation_incarnation_carbon memoire_fondatrice/14_grande_bibliotheque
```

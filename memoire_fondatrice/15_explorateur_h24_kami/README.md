# Secteur 15 — L'Explorateur H24 KAMI (Mission 004)

> *Principe fondamental : **Addition de capacités (API existantes + Agent Explorateur)**, jamais substitution.*  
> *Chapitre XII du Livre Magique · Secteur 12 (Archéologie du Nexus).*

- **Branche de livraison :** `google/mission-004-explorateur-h24` (issue de `feat/genesis-x-bureau-nexus`, zéro fusion, zéro modification de `kamicastle-site/main` ni du catalogue 833).
- **Responsable :** Google Antigravity · **Date de vérification :** 2026-12-01.

## Contenu & Preuves
| Fichier | Rôle | État |
|---|---|---|
| [explorateur.py](./explorateur.py) | Prototype additionnel : chargement baseline (`main` 99 + PR #120 833), découverte d'ATS/JSON-LD, audit `robots.txt`, scoring 3 spécialités, dédoublonnage et mesure exacte | Testé en live + hors-ligne |
| [rapport_mesure.json](./rapport_mesure.json) | Mesure réelle datée : `7` sources auditées, `5` connecteurs candidats validés (`2` bloqués par `robots.txt` respectés), `614` offres inspectées, **offres inédites et pertinentes mesurées** | Généré par exécution live |
| [ETUDE_CONNECTEURS_PERMANENTS.md](./ETUDE_CONNECTEURS_PERMANENTS.md) | Étude de promotion des sources découvertes vers `veille.php` / `diffuseurs.php` / `studios.yaml` par addition uniquement | Rédigé |
| [tests/test_explorateur.py](./tests/test_explorateur.py) | Tests unitaires hors-ligne (scoring 3 spécialités, JSON-LD, découverte ATS, lecture baseline) | Passent (`4/4`) |

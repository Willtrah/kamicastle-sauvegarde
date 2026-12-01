# Audit de Sécurité — Archéologie du Nexus (Mission 003)

- **Date de vérification** : 2026-12-01
- **Périmètre inspecté (lecture seule, espace isolé `/tmp/archeologie_nexus`)** :
  - `backup/kami-joanna-2026-11-30`: `KAMI_STUDIO_SOURCE_COMPLETE.zip` reconstitué (5 parties, 442 161 640 octets, SHA-256 vérifié = `ed2ee0159ad062f157d08b9eb4ae114116abc7b8197115da54b0f27a0e23fd0d`), `JOANNA_APP_CODE_LEGER.zip`, `SITE_WEB_EN_LIGNE_DIST.zip`, `TOUS_LES_SKILLS_ET_CONFIGS_CLAUDE.zip`, `SITE_JOANNA.bundle` (25 commits), `joanna-albert-site.bundle` (18 commits), archives `.zip` et `.tar.gz` imbriquées (jusqu'à profondeur 2).
  - `backup/antigravity-discussions-2026-11-30`: les 4 fichiers de discussions (`antigravity_c656acca.txt`, `Sauvegarde antigravity.txt`, `codex_2026-10-27-09-59_01a17c96.txt`, `script Antigravity , export discussion.txt`).
- **Contrôle anti-traversée de chemins** : **0** chemin dangereux (`..` ou chemin absolu) détecté sur les 4 archives ZIP (6 999 + 6 144 + 34 + 644 entrées).
- **Règle d'isolation** : aucun script, hook, binaire ou configuration archivée n'a été exécuté. Aucun secret ni donnée personnelle (CV) n'est recopié dans ce livrable.

## 1. Expositions réelles identifiées (références non sensibles uniquement)

| Gravité | Type | Emplacement exact | Empreinte / Indice | État & Action recommandée |
|---|---|---|---|---|
| **Élevée** | **Clé API OpenRouter** (`sk-or-...`) | `backup/kami-joanna-2026-11-30` → `TOUS_LES_SKILLS_ET_CONFIGS_CLAUDE.zip` : `claude_config/paste-cache/49e6b9868dc5fe84.txt` et 3 journaux `.jsonl` (`IronTap`, `Zama`) | SHA-256 `9f7cffceec`, suffixe `...a9` | **Révoquer et régénérer immédiatement** sur OpenRouter. Exclure `claude_config/paste-cache/` et `claude_config/projects/` de toute réutilisation. |
| **Élevée** | **Identifiants FTP en clair (`ftp.jaune.lol`)** | `backup/antigravity-discussions-2026-11-30` → `codex_2026-10-27-09-59_01a17c96.txt` (L9359, L9408, L10136–10149, L10365, L10377, L10404) | Utilisateur FTP `jaunbxbm`, mot de passe présent en clair dans le log | **Changer immédiatement le mot de passe FTP sur cPanel/Namecheap** (sans casser `jaune.lol` ni les messageries). Purger ou masquer ces lignes sur la branche backup si souhaité. |
| **Moyenne** | **Clé privée RSA (SSL)** | `backup/antigravity-discussions-2026-11-30` → `codex_2026-10-27-09-59_01a17c96.txt` (L9706–9746, L9934) | Déjà masquée dans la copie GitHub (`[CLE PRIVEE MASQUEE A LA SAUVEGARDE]`) | **Vérifier si ce certificat/clé SSL est encore actif** ; la clé ayant transité en clair dans l'archive WeTransfer d'origine, **prévoir rotation/réémission SSL** par précaution. |
| **Faible** | **Jeton client Mapbox (`pk.*`)** | `backup/antigravity-discussions-2026-11-30` → `antigravity_c656acca.txt` (L40768, L40871) | SHA-256 `6607eacfe5` (jeton public client dans un extrait de code) | Vérifier la restriction par URL (domain allowlist) sur le tableau de bord Mapbox si ce jeton appartient au propriétaire. |

## 2. Faux positifs vérifiés (non sensibles)
- **`antigravity_c656acca.txt` (L80654, L89630, L90059, L101053, L105152, L111263)** : les URLs `https://x-access-token:...@github.com/...` contiennent uniquement des noms de variables shell (`$token`, `$tok`), vérifié programmatiquement (`is_var=True`).
- **`JOANNA_APP_CODE_LEGER` & `joanna-albert-site.bundle@076cee2b`** (`collector/connectors/connectors.test.ts` L44, L55–57) : chaînes de test unitaire explicites (`FAUX_SECRET`, `FAUX_TOKEN`).
- **`SITE_WEB_EN_LIGNE_DIST.zip`** et **`SITE_JOANNA.bundle`** : **0** secret détecté par l'outil [`audit_archives_securise.py`](./composants_reutilisables/audit_archives_securise.py).

## 3. Exclusions PII & Données Personnelles
Conformément aux consignes de sécurité :
- `CV_2026-10-06_Joanna_Albert.pdf` (présent dans `backup/kami-joanna-2026-11-30`, dans `JOANNA_APP_CODE_LEGER/00_sources/`, et dans `joanna-albert-site.bundle`) est **strictement exclu** de tous les livrables.
- Les journaux bruts contenant des chemins locaux Windows ou adresses personnelles (`claude_config/projects/*`, `history.jsonl`, transcriptions brutes) ne sont pas recopiés.
- Pour la future **Grande Bibliothèque** (Mission 002), utiliser [`audit_archives_securise.py`](./composants_reutilisables/audit_archives_securise.py) avant toute indexation.

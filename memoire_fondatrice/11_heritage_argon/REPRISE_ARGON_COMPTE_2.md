# REPRISE ARGON — COMPTE 2

Document autonome : une nouvelle instance sans historique peut reprendre ici.
Historique détaillé : `HISTORIQUE_MISSION_ARGON.md`.

## 1. Réellement accompli (vérifié sur disque/git)
- Arborescence `00_INDEX` … `10_PASSATION_UNIVERSELLE` (seuls 00 et 01 contiennent des fichiers, plus `scripts/`).
- `00_INDEX/INDEX_HERITAGE_ARGON.md` : plan directeur. ⚠ Son tableau d'état indique « COMPLET » : c'est FAUX, il décrit le plan, pas la réalité.
- `00_INDEX/BASE_623_REELS_PEPITES_ET_OUTILS.json` (193 pépites, 150 moments visuels, 128 ressources réservées, 255 outils, 79 standouts, 30 DM reçues, 25 à demander).
- `00_INDEX/TELEMETRIE_MULTIMODALE_105_VIDEOS.json` : palettes temporelles, luminance, densité de contours, delta de mouvement, durée, résolution, fps.
- `01_ANALYSES_VIDEO/CORPUS_623_REELS_SYNTHESE_EXHAUSTIVE.md` (753 lignes).
- `01_ANALYSES_VIDEO/archives_623_reels/` (47 fichiers).
- `01_ANALYSES_VIDEO/planches_temporelles/vague_01..07_temporelle.jpg` et `strips_individuels/res_001..105_strip.jpg` (≈4 Mo).
- `scripts/extract_telemetry_105.py`, `scripts/gen_corpus_623.py` (copies des /tmp).

## 2. Observé mais NON rédigé
- Les 7 planches temporelles ont été regardées visuellement, mais aucune analyse écrite par vidéo n'existe. À refaire en les rouvrant et en s'appuyant sur la télémétrie.

## 3. Seulement prévu (n'existe pas)
- `MATRICE_EXTRACTION_105_VIDEOS.md`, `VAGUE_1..3` (analyses par lots de 10-15 vidéos)
- 24 fiches techniques (dossier 02), shaders/maths (04), animations/cinématiques (05)
- 8 skills réutilisables (03)
- 8 inventions hybrides (06)
- 3 prototypes fonctionnels (07)
- Plans d'application KAMI Original (08) et Bêta (09), passation universelle (10)
- Liens avec les 5 Piliers d'EGO et la Charte de Joanna Albert (secteur 10)

## 4. Ressources
- GitHub (privé) : https://github.com/Willtrah/kamicastle-sauvegarde, branche `main`
- Reels : `memoire_fondatrice/08_heritage_claude_fable/08_tresors_623_reels_et_skills/` (`catalogue.csv`, `index_enregistrements.csv`, `BIBLIOTHEQUE_SKILLS.md`), `02_sous_agents_et_journaux/`, `05_journal_maitre_claude/`
- 105 vidéos : `memoire_fondatrice/07_cinematiques_et_laboratoire_visuel/manifeste_105_ressources.json`, `INDEX_CINEMATIQUES.md`
- Drive dossier (105 vidéos) : https://drive.google.com/drive/folders/1ksTMNrZxmmwL-_yKjFXLlanpB8PWsCow
- Drive ZIP maître (814 Mo) : https://drive.google.com/file/d/1NivYBZxs_-98q2cmCS4FbNN_UbFAdDlM/view
- Drive ZIP ancien (793 Mo) : https://drive.google.com/file/d/1Je-Vpmmpkf47zhXRX2vRWvV7l9U-mmG7/view

## 5. Restauration de l'environnement
```bash
gh auth status   # le compte 2 doit avoir accès au dépôt privé
git clone https://github.com/Willtrah/kamicastle-sauvegarde && cd kamicastle-sauvegarde
sudo apt-get install -y ffmpeg && pip install pillow
mkdir -p ~/incoming_wetransfer_105/extracted
# télécharger le ZIP maître depuis Drive, puis :
unzip wetransfer_mon-univers_2026-11-28_1818.zip -d ~/incoming_wetransfer_105/extracted
# adapter les chemins puis relancer si besoin :
python3 memoire_fondatrice/11_heritage_argon/scripts/extract_telemetry_105.py
```
numpy, cv2 et scipy ne sont pas installés ; installer seulement si nécessaire.

## 6. Prochaines actions exactes
1. Rouvrir `vague_01..07_temporelle.jpg` + la télémétrie, rédiger `MATRICE_EXTRACTION_105_VIDEOS.md` et `VAGUE_1..3` ; commit/push par vague.
2. Rédiger les 24 fiches (dossier 02), puis skills, shaders/maths, animations.
3. Inventions hybrides, 3 prototypes, plans Original/Bêta, passation.
4. Corriger le tableau « COMPLET » de l'index.

## 7. Blocages et accès (compte 2)
- Dépôt privé : donner l'accès GitHub au compte 2 (collaborateur ou token). Ne jamais le rendre public.
- Drive : partager nominativement avec le compte Google 2, jamais « Anyone with the link ».
- `/tmp` et les mp4 locaux sont volatils : les retélécharger depuis Drive.
- Aucun secret n'est stocké dans ces fichiers.

# Sauvegarde KAMI / Joanna — 2026-11-30
Source : archive WeTransfer fournie par l'utilisateur (SAUVEGARDE_KAMI_JOANNA).

| Élément | Contenu |
|---|---|
| KAMI_STUDIO_SOURCE_COMPLETE_parts/ | KAMI_STUDIO_SOURCE_COMPLETE.zip (422 Mo) découpé en morceaux de 90 Mo (limite GitHub 100 Mo/fichier) |
| JOANNA_APP_CODE_LEGER.zip | code léger de l'app Joanna |
| SITE_WEB_EN_LIGNE_DIST.zip | build du site en ligne |
| SITE_JOANNA.bundle, joanna-albert-site.bundle | bundles git (git clone <fichier>.bundle) |
| TOUS_LES_SKILLS_ET_CONFIGS_CLAUDE.zip | skills et configs Claude |
| POUR_JOANNA/, CV_2026-10-06_Joanna_Albert.pdf | captures et CV |

## Reconstituer le zip KAMI
Linux/Mac : `cat KAMI_STUDIO_SOURCE_COMPLETE.zip.part* > KAMI_STUDIO_SOURCE_COMPLETE.zip`
PowerShell : `cmd /c copy /b KAMI_STUDIO_SOURCE_COMPLETE.zip.part* KAMI_STUDIO_SOURCE_COMPLETE.zip`
SHA-256 attendu du zip complet : ed2ee0159ad062f157d08b9eb4ae114116abc7b8197115da54b0f27a0e23fd0d

Aucun secret détecté par scan des formats courants (clés API, jetons, clés privées). Le dossier SITE_WEB_EN_LIGNE_DIST (doublon extrait du zip) n'est pas copié.

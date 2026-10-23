# À faire plus tard (note de reprise — 18 octobre 2026, fin de journée)

Site : https://kamicastle.art — en ligne et vérifié. Règle : modifier → `npx tsx scripts/fige-veille.ts` → `npm run build` → `bash scripts/deploy_ftp.sh "<mot de passe FTP>"` → vérifier en ligne (ordinateur ET téléphone).

## En ligne aujourd'hui
Accueil allégé (GPT), son de gel plus naturel + bouton Son, Glace et Nexus jamais ensemble, atelier public, chambre secrète (bouton « 🗝 Ma chambre », clé : kawaineko), veille automatique des annonces (JobVFX, Ankama, Superprod, AFJV, Magelis, liens vérifiés), bouton « Annonce d'origine », lettres de motivation courtes à la 1re personne en 3 tons (éditeur avec annuler/rétablir et brouillon sauvegardé par offre).

## Prêt mais PAS intégré (dossier GPT : Documents/Playground/SITE_JOANNA/06_CONTROLES/JOA_015_NEXUS/)
1. (Fait) Table lumineuse intégrée : onglet « Table lumineuse » de l’Atelier et tiroir « Dessiner » de la chambre. Ajouts possibles : vrai pinceau texturé, calques.
2. **Nexus économe** (pause quand l'onglet est caché, mouvement réduit) : `audit/NexusCanvas.tsx` à comparer avec `client/src/components/NexusCanvas.tsx`. Détails dans `audit/AUDIT_AVANT_SUBLIMATION.md`.
3. Autres points de l'audit : cibles tactiles de 44 px, ombres plus douces en thème clair.

## Pas commencé
- **Jeu interactif** (idée : « Pantin 24 » — assembler un personnage cut-out puis le faire marcher sur 24 images ; autres idées dans docs/PROMPT_GPT_TEXTE_SIMPLE.md).
- **Tâche planifiée** : dans cPanel → Tâches Cron, toutes les 6 h : `/usr/local/bin/php -q /home/jaunbxbm/public_html/veille/veille.php` (sans ça, la veille se relance à chaque visite, au plus toutes les 6 h).
- **Nettoyage serveur** : `kami_prive/bac_test.flag`, fichiers `*_test*`, dossier `public_html/chambre/medias_test/`. En dev (`npm run dev`) les textes d'essai (ex. « mve026vv ») s'affichent : c'est normal, pas en ligne.
- Supprimer `client/src/components/Observatoire.tsx` (inutilisé) et `.claude/launch.json`.
- Tester l'Atelier et la Chambre sur téléphone en détail.
- Plus de sources d'annonces : studios Teamtailor/WeRecruit (une ligne dans `veille.php`), France Travail, Adzuna.
- Rien n'est « commité » dans git.

## Sécurité
Les mots de passe FTP et le jeton cPanel ont été partagés avec des IA : les changer quand le chantier est fini.
- Villes prioritaires : liste VILLES_PRIORITAIRES dans shared/offres.ts.
- Boîte à idées : bouton « Télécharger toutes les idées » dans la chambre (clé requise). Les idées sont sur le serveur : kami_prive/idees.json.

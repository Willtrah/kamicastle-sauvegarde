# Plan partagé — Kami
Mis à jour le 9 novembre 2026 par Codex. Référence des intentions : [CARNET_PROJET.md](CARNET_PROJET.md).
Branche de travail : essai-mobile-dashboard-20261109. Rien dans ce plan ne prouve une mise en ligne.

## Reprise obligatoire par chaque IA
1. Lire ce plan, le carnet, CLAUDE.md, source/AGENTS.md et la dernière entrée de source/docs/JOURNAL.md.
2. Vérifier main, la branche, les commits récents, git status et les travaux des autres agents. Un seul écrivain ; ne pas écraser un travail existant.
3. Choisir un identifiant ci-dessous ; préciser agent, date, périmètre et état. Mettre à jour ce plan à la fin, même en cas de blocage.
4. Distinguer : à faire / cadré / implémenté / vérifié / publié. Joindre des preuves ; une CI verte ne remplace pas une recette réelle.
5. Branches et PR uniquement, jamais de push direct sur main. Préserver les réglages et les données. Ne pas acheter ou abonner sans autorisation spécifique.

## Ordre de travail et critères de fin
| ID | Mission | État au 9 novembre | Livrable et critère de fin |
|---|---|---|---|
| M00 | Conserver les demandes et préparer la passation | Fait pour cette session | Carnet versionné, présent plan et journal ; à entretenir à chaque session |
| M01 | Tableau de bord en haut sur MOBILE | Implémenté sur branche, vérification en cours | Spécification dans source/docs/ATELIER_PRO_CADRAGE.md ; statistiques visibles immédiatement après en-tête compact à 390×844 et accès direct recherche ; captures 320/360/390/430, aucun recouvrement par dock/navigation |
| M02 | Inventorier l'atelier actuel | Audit du code fait, usage à tester | Inventaire sourcé dans le cadrage ; recette sur appareil tactile et exports à compléter |
| M03 | Définir l'assistance professionnelle | Première spécification faite | Parcours image + consigne + proposition + étapes + comparaison ; validation par cas réels avec l'artiste |
| M04 | Enquête sur les outils de production actuels | À faire | Comparatif daté, sources officielles et témoignages de production, versions/licences/formats/coûts ; usages Ankama vérifiés séparément, jamais supposés |
| M05 | Étude infrastructure et investissements | À faire après M04 | Trois scénarios : navigateur, poste cloud GPU, poste physique distant ; devis datés, coût mensuel, stockage, latence/stylet/mobile, sécurité et limites |
| M06 | Prototype privé de coaching IA | À faire après M03 et choix technique | Import volontaire image/référence, analyse, étapes et proposition ; suppression, quotas, coût visible ; aucun fichier professionnel envoyé sans autorisation |
| M07 | Moderniser dessin et animation | À faire après M02/M04 | Choix justifié entre évolution interne et outils connectés ; formats professionnels, calques/timeline/références selon besoin ; import/export réellement testés |
| M08 | Achever la finition visuelle du site entier | Première passe ancienne, recette à reprendre | Toutes routes et thèmes, clavier, mouvement réduit, petits écrans ; inspecter captures/recette.json et images sur branche, corriger puis refaire captures sur commit final |
| M09 | Vérification et livraison | À faire | Types, tests, build, parcours privé simulé et public, PR propre sans captures/dist de CI inutiles ; déploiement et contrôle du site servi si publication autorisée |

## Point d'arrêt précédent
Cette session a produit M00, le bilan de code M02 et les cadrages M01/M03.
Aucun code produit, abonnement, envoi de fichier professionnel ni déploiement effectué cette session.
La première passe visuelle historique est sur cette branche, non déclarée terminée : le journal JOA-016 attend encore sa clôture. Ne pas confondre ses anciens résultats avec une vérification actuelle.

## Prochaine action recommandée
Prendre M01 : inspecter le DOM actuel dans App.tsx et l'ordre hero / hero-outils. Réorganiser réellement l'ordre mobile, sans simple décalage visuel qui contredit l'ordre clavier. Capturer avant/après et confirmer l'espace visible. Puis M04, avec recherche externe documentée, avant tout choix de fournisseur ou matériel.

## Session M01 — 9 novembre 2026
Codex : tableau de bord déplacé dans l’ordre réel du DOM avant le hero, région nommée, espacements mobiles réduits. Vérifications CI et captures à suivre. Aucun déploiement.

### Reprise sur main actuel
La branche visuelle d’octobre est ancienne. Ne pas la fusionner intégralement : main contient de nouvelles fonctions. M01 est reporté sur main eee5be90 via essai-mobile-dashboard-20261109. Les preuves de l’ancienne branche ne valident pas cette version.

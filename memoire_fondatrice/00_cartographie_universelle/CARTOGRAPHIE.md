# Cartographie universelle du Nexus

Relevé du 2026-12-01. Chaque lien ouvre l’objet à la révision inspectée. « Présent » désigne un fichier ou un répertoire retrouvé dans l’arbre Git. Le journal de la mission porte ses résultats d’exécution.

[Données pour les agents](arsenal.json)

## Registre

| Ressource | Quand l’ouvrir | Branche · révision |
| --- | --- | --- |
| [Livre des missions](https://github.com/Willtrah/kamicastle-sauvegarde/blob/cc8abab1122a9784d1ec2ffce09b4645321e3c38/instructions/google/README.md) | Prioriser un lot, lire les règles de coordination et trouver la fiche originale. | `docs/livre-missions-google` · `cc8abab1` |

## Instruction

| Ressource | Quand l’ouvrir | Branche · révision |
| --- | --- | --- |
| [France Travail · fiche canonique](https://github.com/Willtrah/kamicastle-sauvegarde/blob/cc8abab1122a9784d1ec2ffce09b4645321e3c38/instructions/google/001_FRANCE_TRAVAIL.md) | Lire la demande et le journal technique de la mission 001. | `docs/livre-missions-google` · `cc8abab1` |
| [Grande Bibliothèque · mandat d’étude](https://github.com/Willtrah/kamicastle-sauvegarde/blob/cc8abab1122a9784d1ec2ffce09b4645321e3c38/instructions/google/002_GRANDE_BIBLIOTHEQUE.md) | Vérifier le périmètre et les conditions de lancement de l’étude. | `docs/livre-missions-google` · `cc8abab1` |
| [Archéologie · ordre initial](https://github.com/Willtrah/kamicastle-sauvegarde/blob/cc8abab1122a9784d1ec2ffce09b4645321e3c38/instructions/google/003_ARCHEOLOGIE_NEXUS.md) | Retrouver les consignes originales et les deux sources à comparer. | `docs/livre-missions-google` · `cc8abab1` |

## Preuve

| Ressource | Quand l’ouvrir | Branche · révision |
| --- | --- | --- |
| [Archéologie · journal de livraison](https://github.com/Willtrah/kamicastle-sauvegarde/blob/2ee9e7895e22d7747e4898a2c3e8bd480f910418/instructions/google/003_ARCHEOLOGIE_NEXUS.md) | Lire le statut déclaré par Antigravity et les checkpoints de sa branche. Accès GitHub réservé. | `google/mission-003-archeologie-nexus` · `2ee9e789` |
| [Vérification des primitives et de la démo](https://github.com/Willtrah/kamicastle-sauvegarde/blob/2ee9e7895e22d7747e4898a2c3e8bd480f910418/memoire_fondatrice/12_archeologie_nexus/demo_isolee/test_demo_et_primitives.mjs) | Retrouver le test livré au même commit que la démonstration. | `google/mission-003-archeologie-nexus` · `2ee9e789` |

## Composant

| Ressource | Quand l’ouvrir | Branche · révision |
| --- | --- | --- |
| [Garde-fou du catalogue](https://github.com/Willtrah/kamicastle-site/blob/99a9253bc1c7f10333ae3111a29c7f2d33f5d00a/source/client/public/veille/veille.php) | Examiner le repli sur le dernier catalogue valide et les protections préparées par Google. | `google/france-travail-protection` · `99a9253b` |
| [Vérification du connecteur France Travail](https://github.com/Willtrah/kamicastle-site/blob/99a9253bc1c7f10333ae3111a29c7f2d33f5d00a/source/client/public/planete/api.php) | Retrouver le contrôle de connexion et de lecture des offres sur la branche de protection. | `google/france-travail-protection` · `99a9253b` |
| [Lecture isolée des archives](https://github.com/Willtrah/kamicastle-sauvegarde/blob/2ee9e7895e22d7747e4898a2c3e8bd480f910418/memoire_fondatrice/12_archeologie_nexus/composants_reutilisables/audit_archives_securise.py) | Retrouver le composant d’inspection et vérifier ses limites avant de l’utiliser. | `google/mission-003-archeologie-nexus` · `2ee9e789` |
| [Primitives de mouvement du studio](https://github.com/Willtrah/kamicastle-sauvegarde/blob/2ee9e7895e22d7747e4898a2c3e8bd480f910418/memoire_fondatrice/12_archeologie_nexus/composants_reutilisables/studio-motion-primitives.mjs) | Réutiliser les transitions démontrées dans l’exemple de la mission 003. | `google/mission-003-archeologie-nexus` · `2ee9e789` |
| [Château de papier](https://github.com/Willtrah/kamicastle-site/blob/e08cd0db69492787fdc348d9375f0a8cda7e4217/source/client/src/beta/ChateauPapier.tsx) | Situer l’identité de Fable avant de dessiner un accès aux ouvrages en 3D. | `claude/beta-fable` · `e08cd0db` |
| [Monde de la serre des plis](https://github.com/Willtrah/kamicastle-site/blob/1475f7d3feb3632cfaa22db7830c5d9d060f34dd/source/client/src/beta/serre/monde.mjs) | Repérer un point d’intégration possible pour l’exploration spatiale des ouvrages. | `feat/genesis-vi-serre-des-plis` · `1475f7d3` |

## Workflow

| Ressource | Quand l’ouvrir | Branche · révision |
| --- | --- | --- |
| [Restauration du catalogue · PR 120](https://github.com/Willtrah/kamicastle-site/blob/df9dc809a0d61f0dd8341b9f66c984ad2cd93f6c/.github/workflows/retablir-catalogue-833.yml) | Lire le flux restaurateur avant toute intervention sur la veille. | `fix/retablissement-integral-catalogue-833` · `df9dc809` |
| [Workflows et scripts de Claude](https://github.com/Willtrah/kamicastle-sauvegarde/tree/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/08_heritage_claude_fable/01_workflows_scripts) | Rechercher une méthode de production existante à adapter. | `main` · `aea3711d` |
| [Registre des workflows](https://github.com/Willtrah/kamicastle-sauvegarde/blob/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/09_orchestration_universelle_kami/registry/workflows_registry.json) | Choisir une séquence de travail et retrouver ses sources. | `main` · `aea3711d` |

## Directive

| Ressource | Quand l’ouvrir | Branche · révision |
| --- | --- | --- |
| [Livre magique · chapitre XI](https://github.com/Willtrah/kamicastle-site/blob/31a1a9a80ea88217821c3d2056e468a2d777b530/source/docs/LIVRE_MAGIQUE_EVOLUTION_VIVANTE.md) | Retrouver la conception des ouvrages évolutifs et de leur consultation dans le château. | `docs/livre-magique-election-virtua-nexus` · `31a1a9a8` |

## Index

| Ressource | Quand l’ouvrir | Branche · révision |
| --- | --- | --- |
| [Index des intelligences](https://github.com/Willtrah/kamicastle-sauvegarde/blob/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/INDEX_INTELLIGENCES.md) | Trouver le premier point d’entrée pour les mémoires du projet. | `main` · `aea3711d` |
| [Patrimoine de Claude et Fable](https://github.com/Willtrah/kamicastle-sauvegarde/blob/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/08_heritage_claude_fable/INDEX_HERITAGE_CLAUDE_FABLE.md) | Orienter une recherche de techniques, workflows et patrimoine artistique. | `main` · `aea3711d` |
| [Atlas du laboratoire visuel](https://github.com/Willtrah/kamicastle-sauvegarde/blob/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/07_cinematiques_et_laboratoire_visuel/INDEX_CINEMATIQUES.md) | Relier shader, cinématique et interaction à des références indexées. | `main` · `aea3711d` |
| [Forge 3D et interfaces](https://github.com/Willtrah/kamicastle-sauvegarde/blob/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/06_forge_3d_et_interfaces/README.md) | Trouver les points d’entrée de l’atelier 3D. | `main` · `aea3711d` |
| [Inventaire livré par Antigravity](https://github.com/Willtrah/kamicastle-sauvegarde/blob/2ee9e7895e22d7747e4898a2c3e8bd480f910418/memoire_fondatrice/12_archeologie_nexus/INDEX_ARCHEOLOGIE_NEXUS.md) | Voir les lots et leurs preuves, puis aller directement à la fiche pertinente. | `google/mission-003-archeologie-nexus` · `2ee9e789` |

## Catalogue

| Ressource | Quand l’ouvrir | Branche · révision |
| --- | --- | --- |
| [Catalogue des 623 Reels](https://github.com/Willtrah/kamicastle-sauvegarde/blob/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/08_heritage_claude_fable/08_tresors_623_reels_et_skills/catalogue.csv) | Rapprocher plusieurs références d’un même concept avant de définir un ouvrage. | `main` · `aea3711d` |
| [Manifeste des 105 ressources](https://github.com/Willtrah/kamicastle-sauvegarde/blob/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/07_cinematiques_et_laboratoire_visuel/manifeste_105_ressources.json) | Comparer les références candidates avec les sources déjà répertoriées. | `main` · `aea3711d` |
| [Base de techniques d’Argon](https://github.com/Willtrah/kamicastle-sauvegarde/blob/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/11_heritage_argon/00_INDEX/BASE_623_REELS_PEPITES_ET_OUTILS.json) | Croiser outils et techniques extraits avec le catalogue des références. | `main` · `aea3711d` |
| [Télémétrie des 105 vidéos](https://github.com/Willtrah/kamicastle-sauvegarde/blob/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/11_heritage_argon/00_INDEX/TELEMETRIE_MULTIMODALE_105_VIDEOS.json) | Distinguer données de préparation et analyse déjà documentée. | `main` · `aea3711d` |
| [Genesis IX · catalogue de composants](https://github.com/Willtrah/kamicastle-sauvegarde/blob/8a6d93f79d21243db6173a9377395e36be2ac28f/memoire_fondatrice/13_genesis_ix_passe_decisive/02_PATRIMOINE_REUTILISABLE/CATALOGUE.md) | Trouver une pièce existante et son chemin d’intégration le plus court. | `docs/genesis-ix-passe-decisive` · `8a6d93f7` |

## Skill

| Ressource | Quand l’ouvrir | Branche · révision |
| --- | --- | --- |
| [Bibliothèque de skills artistiques](https://github.com/Willtrah/kamicastle-sauvegarde/blob/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/08_heritage_claude_fable/08_tresors_623_reels_et_skills/BIBLIOTHEQUE_SKILLS.md) | Repérer les techniques artistiques déjà décrites dans le patrimoine. | `main` · `aea3711d` |
| [Skills d’orchestration](https://github.com/Willtrah/kamicastle-sauvegarde/tree/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/09_orchestration_universelle_kami/skills) | Repérer une compétence portable et en examiner les prérequis. | `main` · `aea3711d` |
| [Cinq skills portables](https://github.com/Willtrah/kamicastle-sauvegarde/blob/2ee9e7895e22d7747e4898a2c3e8bd480f910418/memoire_fondatrice/12_archeologie_nexus/skills_portables/README.md) | Identifier un skill extrait et documenté par la mission 003. | `google/mission-003-archeologie-nexus` · `2ee9e789` |
| [Orchestration Antigravity](https://github.com/Willtrah/kamicastle-sauvegarde/blob/2ee9e7895e22d7747e4898a2c3e8bd480f910418/memoire_fondatrice/12_archeologie_nexus/skills_portables/antigravity-sdk-orchestration.md) | Structurer une étude par lots et documenter les limites de l’environnement cloud. | `google/mission-003-archeologie-nexus` · `2ee9e789` |

## Agent

| Ressource | Quand l’ouvrir | Branche · révision |
| --- | --- | --- |
| [Instructions des sous-agents](https://github.com/Willtrah/kamicastle-sauvegarde/tree/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/08_heritage_claude_fable/03_instructions_agents) | Choisir une spécialité et lire les instructions de l’agent avant le lot. | `main` · `aea3711d` |
| [Registre des agents](https://github.com/Willtrah/kamicastle-sauvegarde/blob/aea3711db5cd0d0b3c201c4d469deeb15373d7ac/memoire_fondatrice/09_orchestration_universelle_kami/registry/agents_registry.json) | Rechercher un rôle, puis confirmer l’agent et les moyens disponibles pour le lot. | `main` · `aea3711d` |

## Archive

| Ressource | Quand l’ouvrir | Branche · révision |
| --- | --- | --- |
| [Sauvegarde du studio · guide de lecture](https://github.com/Willtrah/kamicastle-sauvegarde/blob/a812064242c566cd9dd02a2ca7a26f70395bb855/archives/SAUVEGARDE_KAMI_JOANNA_2026-11-30/README.md) | Suivre le guide privé pour reconstruire les sources en espace isolé. | `backup/kami-joanna-2026-11-30` · `a8120642` |
| [Archives Antigravity · index](https://github.com/Willtrah/kamicastle-sauvegarde/blob/2065f23e089f76bf12e55733fc828ee2e15feb39/archives/discussions_antigravity_2026-11-30/README.md) | Identifier les exports historiques depuis leur README sur la branche de sauvegarde. | `backup/antigravity-discussions-2026-11-30` · `2065f23e` |
| [Archives Manus · index](https://github.com/Willtrah/kamicastle-sauvegarde/blob/edb8af500e49668968f0936ae88888c8da3c9102/archives/discussions_manus_2026-12-01/README.md) | Localiser la sauvegarde distincte du 1er décembre. Source complémentaire hors des deux archives du mandat 003. | `backup/manus-discussions-2026-12-01` · `edb8af50` |

## Prototype

| Ressource | Quand l’ouvrir | Branche · révision |
| --- | --- | --- |
| [Ouvrage prototype · démo du studio](https://github.com/Willtrah/kamicastle-sauvegarde/blob/2ee9e7895e22d7747e4898a2c3e8bd480f910418/memoire_fondatrice/12_archeologie_nexus/demo_isolee/archeologie_studio_demo.html) | Relier un composant réel à une démonstration isolée pour l’étude 002. | `google/mission-003-archeologie-nexus` · `2ee9e789` |
| [Le Pli des marées](https://github.com/Willtrah/kamicastle-sauvegarde/blob/8a6d93f79d21243db6173a9377395e36be2ac28f/memoire_fondatrice/13_genesis_ix_passe_decisive/06_PROTOTYPES_ET_COMPOSANTS/pli-des-marees/Le_Pli_des_marees.html) | Examiner le prototype isolé pour relier concept, comportement et démonstration. | `docs/genesis-ix-passe-decisive` · `8a6d93f7` |

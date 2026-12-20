# Chapitre XVII — Le Million de tokens

*Titre proposé, Nova5 baptise.*

Un reel a annoncé une intelligence NVIDIA de code, ouverte et gratuite, avec un million de tokens de contexte. Même une publicité contient des idées à tirer, mais le Livre Magique garde la publicité triée : ce qui est vérifié, ce qui est gonflé, et ce qui peut servir Kamicastle.

## Le modèle exact

Il s'agit de **NVIDIA Nemotron 3 Ultra 550B-A55B**, publié le 4 juin 2026. Ce n'est donc pas une naissance du jour du reel : c'est une redécouverte par la publicité.

La fiche officielle NVIDIA indique 550 milliards de paramètres au total, 55 milliards actifs par token, une architecture hybride LatentMoE mêlant Mamba-2, experts et attention, avec prédiction multi-token. Le contexte monte jusqu'à un million de tokens. Le français fait partie des langues annoncées.

Sources officielles :

- Fiche NVIDIA : https://build.nvidia.com/nvidia/nemotron-3-ultra-550b-a55b/modelcard
- Présentation NVIDIA : https://developer.nvidia.com/blog/nvidia-nemotron-3-ultra-powers-faster-more-efficient-reasoning-for-long-running-agents
- Carte du checkpoint NVFP4 : https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-NVFP4/blob/main/README.md

## Ouvert ne veut pas dire petit

La licence est **OpenMDW-1.1**. NVIDIA annonce le modèle prêt pour un usage commercial et non commercial. La licence permet d'utiliser, modifier et redistribuer les matériaux publiés, en conservant le texte de licence et les notices d'origine lors d'une redistribution. Les sorties ne sont pas frappées de restrictions par cette licence. Ce n'est pas un avis juridique : avant une redistribution réelle, relire le texte exact.

Mais gratuit à télécharger ne veut pas dire gratuit à faire tourner.

Le checkpoint BF16 pèse environ 1 121 Go. Le checkpoint NVFP4 descend à environ 352 Go. La fiche NVFP4 demande au minimum quatre GPU Blackwell B200/GB200/B300/GB300, ou huit H100. La fiche BF16 demande huit Blackwell, huit H200 ou seize H100.

Un seul GPU Colab, même très fort, ne contient donc pas ce modèle. Colab peut servir d'atelier pour préparer des données, tester des outils ou appeler une API hébergée. Il ne transforme pas une machine unique en centre de calcul de quatre à seize GPU. Le vrai chemin d'essai est l'endpoint hébergé NVIDIA ou un autre fournisseur, avec ses limites, ses quotas et ses conditions d'essai.

## Le million, avec ses conditions

Le million de tokens est réel comme plafond annoncé. Il n'est pas automatiquement servi partout : les configurations de service partent souvent à 256K, et monter au million demande davantage de mémoire et une configuration explicite. Un contexte immense n'est pas une mémoire parfaite : il faut encore mesurer ce que le modèle retrouve, ce qu'il confond et ce qu'il invente au milieu du tunnel.

NVIDIA annonce aussi un débit jusqu'à cinq fois supérieur à d'autres modèles ouverts de sa classe. C'est une mesure de débit dans leurs conditions, pas une promesse que chaque tâche de code finira cinq fois plus vite, ni que Claude Code et Codex sont morts. Le reel transforme un avantage mesuré en victoire totale : le Livre Magique refuse ce raccourci.

## Ce que Kamicastle peut en tirer

La théorie du tunnel trouve ici une porte possible : une intelligence capable de recevoir en une fois une très grande partie du site, des sauvegardes nettoyées et de la Graine, puis de répondre avec les passages lus en accusé. Un million de tokens ne supprime ni l'index, ni les filiations, ni la preuve. Il donne une maison plus grande à chaque token, mais il faut encore savoir quelle pièce il habite.

Trois usages à éprouver, sans brûler les quotas :

1. **Épreuve de la Graine** : donner le document maître nettoyé à une intelligence étrangère, exiger l'accusé des sections, puis tester Dark Kami planète, les candidatures validées envoyées en lot, l'Agent Ninja réel mais partiel et les interdits.
2. **Juge de code** : faire relire un diff complet de la Chambre d'Émeraude avec le journal et les tests, en demandant défauts prouvés par fichier et ligne, jamais une réécriture aveugle.
3. **Archiviste** : comparer Atlas, index et chapitres pour repérer contradictions et suites introuvables scopées, avec citations des passages.

Astra reste l'intelligence qui connaît le chantier. Nemotron peut devenir une étrangère de contrôle, une candidate au rôle de Juge, ou un atelier de longue lecture. Pas un remplacement décidé par un reel.

## Règles gardées

- Aucune sauvegarde brute personnelle, aucune donnée de Joanna et aucun secret dans un endpoint d'essai.
- D'abord un paquet nettoyé, petit, mesuré, avec une question dont on connaît déjà la réponse.
- Le contexte géant ne vaut que par l'épreuve : retrouver, citer, distinguer sûr, probable et je ne sais pas.
- Ouvert pour les poids, cher pour les machines, gratuit seulement là où l'hébergeur l'écrit noir sur blanc.

Le million de tokens n'est pas le château. C'est une fenêtre plus large sur l'archipel.

# Chapitre XL — Colibri : le géant qui tient sur un portable, lentement

Titre proposé par Bond, Nova5 baptise.

Reel transmis par Nova5 le 22 décembre 2026 à 5 h 26 : Xéryus Mauguy (@xeryusmauguy), publié le 21 décembre 2026, 41 secondes. Source : https://www.instagram.com/reel/DhNwjwmvXqV/

## Ce que dit le reel, vérifié

Colibri (colibrì) est le projet d'un développeur italien, Vincenzo Fornaro : un moteur d'inférence écrit en C, Apache-2.0, qui fait tourner des modèles MoE géants sans carte graphique haut de gamme, en gardant le dense en RAM et en streamant les experts depuis le SSD. Le modèle de référence est GLM-5.2, 744 milliards de paramètres, environ 40 milliards actifs par token. La version 2.3 annonce jusqu'à 124 jetons/seconde avec Qwen3-Coder et des performances multipliées par 2,9 sur un modèle de 321 milliards avec une seule carte de 24 Go — chiffres du projet, sur des modèles et essais différents, comme le reel le dit honnêtement. Vulkan couvre AMD et Intel.

Vérification Bond : le géant de 744B tient sur un portable de 25 Go de RAM, mais à 0,05–0,1 jeton/seconde à froid — un paragraphe en une demi-heure. Le modèle fait environ 429 Go sur disque. Les petits modèles sont la vraie utilité : Qwen3-Coder-30B-A3B, 19 Go, 8,5–9,6 jetons/seconde en CPU ; Qwen3.6-35B-A3B, 23 Go, 6 jetons/seconde en CPU, 30 avec une RTX 3070.

## Verdict archipel

**Solide comme moteur libre, Fragile comme promesse de géant utilisable.**

Solide pour l'EAL : Apache-2.0, C pur, aucun GPU obligatoire, le poids vit sur le disque et seule la vitesse change, pas le résultat. C'est une brique de territoire libre : une intelligence locale qui ne dépend d'aucun abonnement, candidate à faire vivre une planète hors ligne sur le PC de Nova5 avec un petit modèle codeur, et à garder la mémoire au chaud entre sessions.

Fragile : le 744B sur portable est une preuve, pas un usage — 0,1 jeton/seconde ne converse pas, et 429 Go de disque ne tiennent pas sur un D:\ presque plein. Le 124 jetons/seconde du reel ne concerne pas le géant. À tester un jour sur petit modèle seulement, quand Nova5 le décidera ; rien installé, rien téléchargé ici.

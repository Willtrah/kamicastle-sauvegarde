# Chapitre XXIX — MiroFish, le thermomètre n'est pas l'oracle

Titre proposé par Bond, Nova5 baptise.

Source : reel de benjamin.gads du 20 décembre 2026, https://www.instagram.com/reel/DhLaOhqoomb/ — un programme qui simulerait des milliers de personnes testant une idée dans un faux réseau social, puis rendrait un rapport sur qui aime, qui rejette et pourquoi. Le reel lui-même donne l'avertissement juste : personne n'a prouvé qu'il voit juste, ce sont des rôles joués par la même IA, pas de vrais clients. Un thermomètre, pas un oracle.

## Désavantages d'abord

1. **Les milliers de personnes sont surtout une promesse.** Le README parle de milliers d'agents, mais le nombre réel dépend des entités extraites du document graine ; on ne règle pas librement « 1 000 clients ». Les tests extérieurs rapportent couramment quelques dizaines d'agents, par exemple 25 à 68, et un long test à 52 agents et 40 rounds. Le moteur OASIS sous-jacent sait monter très haut en recherche, mais MiroFish livré, avec mémoire et appels LLM par action, ne transforme pas cela en foule gratuite et fidèle.
2. **Ce ne sont pas des personnes indépendantes.** Tous les rôles sont joués par le même modèle de langage, avec ses biais, sa tendance à suivre la foule et à amplifier ce qui est déjà dans le document graine. Si l'objection décisive n'est pas dans la graine, la foule simulée peut ne jamais la voir. Le rapport peut donc être très convaincant et faux.
3. **Aucune preuve de prédiction publiée.** Le projet ne publie pas de backtest sérieux montrant que ses rapports prévoient mieux qu'un seul appel au modèle. Les comparaisons extérieures trouvées ne montrent pas un gain clair de l'essaim sur le modèle seul. Les étoiles GitHub mesurent l'attention, pas la justesse.
4. **Gratuit veut dire code gratuit, pas simulation gratuite.** Il faut une clé API LLM compatible OpenAI, recommandée Alibaba Qwen-plus via Bailian, plus un compte Zep Cloud pour la mémoire graphe. Le README prévient : consommation élevée, commencer sous 40 rounds. Un abonnement ChatGPT ou Claude ne suffit pas. Ordre de grandeur extérieur : environ 1 à 5 dollars par simulation selon modèle, agents et rounds, avant Zep au-delà du quota gratuit.
5. **Les données partent chez des tiers.** Document graine, graphe et mémoires des agents vont au fournisseur LLM et à Zep Cloud dans la version officielle. Aucune donnée personnelle, aucune sauvegarde brute, aucun document Joanna ou Blaak sensible ne doit y entrer. Le fork hors ligne Neo4j + Ollama existe, mais c'est un autre dépôt à auditer.
6. **Licence AGPL-3.0, pas MIT.** On peut étudier, utiliser et modifier, mais servir une version modifiée en ligne déclenche l'obligation d'offrir le code source correspondant aux utilisateurs du service. Pour Kamicastle, pas d'intégration copiée dans le site sans décision explicite assumant l'AGPL ; usage en atelier séparé ou étude d'abord.
7. **Le site mirofish.my n'est pas le projet.** Des services payants reprennent le nom. La source officielle vérifiée est le dépôt GitHub ci-dessous ; ne pas confondre abonnement tiers et moteur libre.

## Ce qui est vérifié

- **Dépôt réel** — https://github.com/666ghj/MiroFish — Python, créé le 26 novembre 2025, 88 510 étoiles et 13 403 forks au contrôle du 20 décembre 2026. Description : moteur d'intelligence en essaim simple et universel, « Predicting Anything ».
- **Auteur** — compte 666ghj, Guo Hangjiang dit BaiFu selon la presse chinoise rapportée par plusieurs sources ; étudiant chinois de dernière année au moment du succès, projet construit pendant un stage chez Shanda. Le README confirme le soutien stratégique et l'incubation de Shanda Group ; le montant de 30 millions de yuans vient de la presse, pas du README.
- **Numéro un GitHub** — vrai au sens GitHub Trending mondial le 7 mars 2026, pas « meilleur projet du monde ». Le reel simplifie, le fait de fond tient.
- **Licence** — AGPL-3.0, lue dans le fichier LICENSE du dépôt.
- **Fonctionnement** — cinq étapes : construction d'un graphe de connaissances depuis le document graine, génération des personas depuis les entités, simulation sur deux plateformes façon Twitter et Reddit via OASIS de CAMEL-AI, rapport par un agent lecteur, puis discussion possible avec les agents.
- **Modèles et coût** — toute API LLM au format OpenAI ; modèle recommandé qwen-plus sur Alibaba Bailian, clé LLM et clé Zep Cloud requises dans .env.example. Consommation élevée annoncée par le projet lui-même ; commencer sous 40 rounds. Estimations extérieures : de l'ordre de 1 à 5 dollars la simulation selon taille, plus Zep après quota gratuit de 10 000 crédits par mois rapporté par les analyses.
- **Fork hors ligne** — https://github.com/nikmcfly/MiroFish-Offline — remplace Zep Cloud par Neo4j et l'API payante par Ollama local. Intéressant pour l'archipel libre, mais licence, qualité et coût machine à vérifier avant usage ; un modèle local 32B demande une grosse machine.

## Usage Kamicastle, Joanna, Blaak

- **Kamicastle** : tester en atelier les objections à une présentation du site, un trailer, une page d'offres, avant de montrer à de vrais humains. La graine doit contenir les contre-arguments, sinon l'essaim applaudit le document. Résultat = liste d'objections à vérifier, jamais verdict.
- **Joanna** : simuler des recruteurs et studios réagissant à une candidature ou un portfolio, uniquement avec des données fictives ou anonymisées, jamais ses données personnelles. La vraie validation reste Joanna et les vraies réponses des studios. Aucune candidature ne part sur la foi d'une simulation.
- **Blaak Paparazzi** : tester un nom de soirée, une affiche, un prix, un line-up auprès de personas de fêtards d'Annemasse et Genève. Thermomètre avant dépense pub ; la vraie preuve reste les entrées réelles.
- **EAL** : candidat d'atelier Colab ou local pour l'empire des IA libres si le fork hors ligne tient ses promesses, modèle libre local, aucune donnée personnelle sur machine empruntée.

## Verdict

**Solide comme thermomètre d'objections, Fragile comme oracle de marché.** MiroFish est réel, énorme, bien emballé, et son idée de foule simulée a de l'aura. Mais la foule est petite en pratique, jouée par un seul modèle, nourrie par la graine qu'on lui donne, payée en tokens et en mémoire cloud, sous AGPL. On l'utilise pour trouver où l'idée casse avant de dépenser, puis on vérifie avec de vrais humains. Un seul vrai client qui dit non vaut mieux que mille rôles qui disent oui.

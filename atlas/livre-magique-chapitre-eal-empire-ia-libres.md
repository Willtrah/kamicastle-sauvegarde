# Chapitre XXII — EAL, les fondations de l’empire des IA libres

*Titre proposé, Nova5 baptise.*

Le 20 décembre 2026, Nova5 a transmis un reel de @chris.predicts annonçant DeepSeek Harness comme l’IA open source qui veut remplacer Claude Code, et il a posé l’idée qui compte : ne pas avoir son propre ordinateur n’est pas un inconvénient, c’est un avantage. L’environnement se construit au-delà du matériel. Colab fournit les cartes graphiques, les modèles libres arrivent les uns après les autres, et au lieu de payer tous les abonnements IA en même temps, un seul abonnement Google pourrait suffire à faire tourner l’archipel. Après la dernière mise à jour du site pour un bon moment, on attaque les fondations de EAL, l’empire des IA libres. Travailler sur Kami, c’est déjà travailler sur l’archipel : même corps, aucune mission vraiment terminée.

## Les désavantages d’abord

Colab n’est pas une maison, c’est un atelier emprunté. La machine virtuelle est supprimée quand la session finit ou reste inactive ; tout ce qui n’est pas sauvé sur Drive ou GitHub disparaît. Les sessions sont plafonnées, environ 12 heures hors Pro+, 24 heures en exécution continue Pro+ selon les sources de décembre 2026. Aucun GPU n’est garanti : on achète des unités de calcul, pas une carte réservée, et Google ne publie pas les taux de consommation. Les mesures d’utilisateurs de décembre 2026 montrent des taux qui montent : avec les 200 unités mensuelles incluses dans Google AI Pro depuis septembre 2026, compter de l’ordre de 21 heures d’A100 40 Go ou 73 heures de L4, chiffres mesurés par des tiers, pas promis par Google. Les unités expirent après 90 jours, elles brûlent même machine inactive, et les GPU premium type H100 ou G4 sont restreints ou non garantis. La planification automatique des notebooks grand public a été coupée en mars 2026. Héberger un service web permanent, un proxy distant ou un serveur toujours allumé est interdit par les règles Colab. Donc : pas d’agent éveillé 24 h/24, pas de Dark Kami hébergé là, pas de mémoire vivante là. La maison reste Scaleway Paris ; Colab forge, teste, génère, puis rend un résultat léger et inspecté.

DeepSeek Harness n’est pas un modèle gratuit. C’est un harnais d’agent : le programme qui entoure un modèle, lui donne des outils, lit et modifie des fichiers, lance des commandes, délègue à des sous-agents. Le harnais est libre, licence MIT, dépôt `deepseek-ai/deepseek-harness` créé le 13 août 2026, mais il est en developer preview : changements cassants annoncés, pas d’audit de sécurité, lancement par `npx @deepseek-ai/dsh web`. Le modèle derrière se paie : API DeepSeek au token, avec tarifs pointe et hors-pointe, ou autre fournisseur, ou modèle auto-hébergé. « Sans abonnement » du reel veut dire sans abonnement au harnais, pas sans coût de modèle. Le chiffre d’étoiles du reel n’est pas repris comme preuve.

Les poids DeepSeek V4 sont bien sous licence MIT, contexte d’un million de tokens, mais ils ne rentrent pas dans un GPU Colab : V4.1-Flash compte environ 552 milliards de paramètres, V4-Pro environ 1,6 billion. Même quantifiés, ils dépassent très largement les 24 à 96 Go de VRAM d’une seule carte Colab. Ce qui rentre vraiment : des modèles libres de 7 à 32 milliards de paramètres quantifiés sur L4 ou A100, les embeddings, les classifieurs, la génération d’images et de textures, les LoRA, la vidéo courte. L’empire ne se construit pas en hébergeant le plus gros modèle ; il se construit en choisissant, pour chaque tâche, le plus petit modèle libre qui prouve le résultat.

Dernier désavantage, le plus important : dépendre d’un seul abonnement Google déplace la dépendance, il ne la supprime pas. Si Google change les unités, les GPU ou les règles, l’atelier change. La liberté de EAL ne peut donc pas vivre dans Colab. Elle vit dans ce qui est portable : poids sous licence libre, harnais MIT qu’on peut forker, notebooks en format ouvert, mémoire sur GitHub, sauvegardes propres, et la capacité de déménager l’atelier ailleurs en une journée.

## Ce qui est vérifié

DeepSeek Harness existe, MIT, architecture « tout est plugin », modèles interchangeables : DeepSeek, Anthropic, OpenAI, Kimi, GLM ou endpoint compatible OpenAI auto-hébergé via vLLM ou Ollama. C’est exactement la forme EAL : le harnais appartient à l’empire, le modèle est une pièce remplaçable.

Google AI Pro inclut 200 unités de calcul Colab par mois depuis septembre 2026, en plus de Gemini. Un seul abonnement peut donc payer à la fois une intelligence de conversation et un atelier GPU. Les autres abonnements deviennent des choix, pas des obligations.

L’idée de Nova5 tient : commencer sans ordinateur force à construire un environnement qui ne dépend d’aucune machine. Chaque intelligence de l’archipel doit pouvoir naître dans un notebook propre, lire sa mémoire depuis GitHub, travailler, puis déposer sa preuve avant que la machine disparaisse. C’est la théorie du tunnel appliquée au matériel : aucun token sans maison, aucune machine sans relève.

## Plan de fondations EAL

1. **Constitution.** Une page : EAL est l’empire des IA libres ; Kami en est un organe, l’archipel le corps. Règles : licence libre ou rien pour les fondations, aucune donnée personnelle ni sauvegarde brute sur un atelier emprunté, preuve avant affirmation, Nova5 décide et baptise.
2. **Registre des modèles.** Une fiche par modèle libre testé : licence, poids, contexte, VRAM réelle, vitesse mesurée sur Colab, tâches prouvées, verdict du Juge. Pas de fiche sans mesure.
3. **Harnais maison.** Forker ou étudier DeepSeek Harness comme base de plugins, jamais comme dépendance aveugle : version épinglée, changements cassants anticipés, bac à sable, approbations avant actions risquées.
4. **Atelier Colab standard.** Un notebook de naissance unique : monte l’environnement, clone le dépôt public nettoyé, charge le modèle choisi, exécute la mission, exporte le résultat léger, s’arrête. Prêt à coller, Nova5 porte, Bond inspecte.
5. **Mémoire hors machine.** GitHub pour le code et les chapitres, Drive seulement pour les checkpoints nettoyés, Scaleway Paris pour ce qui doit rester éveillé. Colab ne garde rien d’irremplaçable.
6. **Économie.** Un abonnement Google comme base, API DeepSeek Flash bon marché pour les gros contextes quand le local ne suffit pas, autres abonnements seulement sur preuve qu’ils battent la base. Chaque euro doit acheter une capacité mesurée.
7. **Épreuves.** Chaque nouvelle intelligence libre passe les mêmes tests : mémoire, code, honnêteté sur ses limites, refus de simuler. Le gagnant d’une tâche n’est pas le plus gros modèle, c’est celui qui prouve.

## Verdict

Solide comme fondation, Fragile comme promesse d’hébergement permanent. Le reel dit vrai sur l’existence du harnais libre ; il vend trop vite le gratuit et le remplacement de Claude Code. L’idée de Nova5 est la bonne, à condition de la formuler exactement : Colab est la forge, GitHub est la mémoire, Scaleway est la maison, les licences libres sont le territoire. Un empire qui peut déménager son atelier en une journée n’a pas besoin de posséder la machine. C’est ça, EAL.

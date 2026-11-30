# Travailler à deux comptes sur une BÊTA commune

Le premier compte tient la coque et les points de raccord. Le second peut produire l’autre lot dans son propre worktree. Le propriétaire conserve les décisions de fusion et de publication. La livraison attendue de chaque session est un commit de branche, une preuve observable et le prochain geste.

| Rôle de travail | Emprunt au patrimoine | Droits d’écriture pour la première tranche |
| --- | --- | --- |
| Google A, intégration | Contrat Fable « coque et feuilles », art de la réglette, Serre Genesis | `beta/exploration/HoteSalle.tsx`, `PliDesMarees.tsx`, `passerelle.mjs`, accueil partagé. |
| Google B, réalisation indépendante | Profil de protection catalogue et rapports de contre-épreuve, registre SoulSeed | `beta/registre/` et `beta/exploration/journal.ts`. Communiquer les exports à A. |
| Relecture croisée | Profil Claude « juge utilité » ou « juge faisabilité », charte de Joanna et fiche de recette | Commenter avec la preuve attachée au SHA. Une revue n’est attribuée qu’à son auteur réel. |
| Relais artistique ultérieur | Claude/Fable si disponible, profils de pose et de scène d’Astra, matériaux de Google | Relire plis, silhouette, expression et continuité depuis l’accueil avant de proposer la prochaine matière. |

## Un passage de témoin

1. Inscrire dans le point de reprise de la branche le lot, le SHA de départ, le rédacteur, les fichiers réservés et le résultat à obtenir. Lire l’état distant avant d’écrire. Un seul écrivain par fichier partagé.
2. Figer le contrat entre lots. Pour G01/G02, l’accomplissement est `observatoire/passerelle` avec `angle`, `force` et `version:1`. Le stockage facultatif et son déverrouillage relèvent de B ; A branche la lecture et les commandes.
3. Après un geste visible, enregistrer le lot dans un commit de branche. Fournir `avant → geste → résultat`, le fichier de preuve et la limite constatée. Un commit qui documente une intention reste une proposition.
4. Le lecteur compare les fichiers à la base de la PR 115 et au contrat accepté. Si deux sessions touchent le même fichier, le propriétaire du fichier réalise la composition sur un nouveau commit et fait relire son diff. Toute branche de contribution reste récupérable.
5. À l’interruption d’un compte, noter le dernier commit distant et ce qui existe encore uniquement en local. Reprendre depuis le distant. Un travail seulement annoncé qui n’a ni fichier ni preuve redevient une proposition. Passer à un autre lot indépendant si la décision requiert du matériel.
6. Une session de calcul utile pour un problème précis suffit. Inventaire et mesures par script ; une seule recette complète au point d’intégration final. Aucune recharge facturée ni utilisation de crédit tiers ne découle d’un nom de modèle ou d’un abonnement présumé.

## Ce que fournit réellement le secteur 09

Le registre JSON a 72 profils et 13 workflows ; l’arbre suit 64 descriptions Claude et 8 Astra par paire JSON/Markdown. Sept fichiers de compétence Markdown sont suivis dans son dossier `skills/`. Le guide de CLI conserve certains nombres historiques (64/9). Les runners et les exemples sont bien présents. Dans `engine.py`, `run_agent_task` renvoie un statut et des listes vides ; `execute_workflow` renvoie l’identifiant et le chemin d’état. La CLI déclare `run-workflow` mais sa chaîne de traitement ne l’exécute pas. L’adaptateur d’environnement contient des chemins absolus d’une autre machine.

Pour lancer une mission réelle, sélectionner un profil par son identifiant dans le registre et donner au compte disponible son mandat et sa fiche. Tenir la preuve dans la PR. On peut consulter `AG-01` pour la coque, `AG-02` pour la scène, `AG-ASTRA-01` pour les allures et `AG-ASTRA-08` pour le catalogue. Les appels modèles, connecteurs MCP et médias payants restent facultatifs et requièrent leurs véritables accès. Le flux décrit ici fonctionne sans eux.

## Contrat bref de livraison

```text
Lot / état :
Base du site / branche / commit livré :
Fichiers touchés / contrat transmis :
Geste reproduit / résultat observé / preuve :
Limite réelle / prochaine action / rédacteur :
```

Les clés, cookies, captures de comptes, photos de référence et données d’annonces identifiantes restent dans leur contexte d’origine. Une fixture de démonstration suffit pour la revue entre comptes.

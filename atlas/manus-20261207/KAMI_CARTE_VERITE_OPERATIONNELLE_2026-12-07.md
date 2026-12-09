# KAMI — CARTE DE VÉRITÉ OPÉRATIONNELLE

Version de travail : 7 décembre 2026

Ce document devient la référence de tri du projet Kami. Il ne remplace pas la mémoire historique ; il indique ce qui est vrai, où cela se trouve et quel niveau de confiance lui accorder.

## 1. Règle de lecture

Un élément n’est considéré comme livré que s’il est présent sur `main`, vérifié dans une copie propre et observable sur le site réel lorsque son périmètre concerne le site public. Une branche ou une PR peut être très bien testée sans être une livraison. Une archive peut être essentielle sans être exécutable. Ces états ne doivent plus être confondus.

## 2. Production actuelle

### Site applicatif

Dépôt : https://github.com/Willtrah/kamicastle-site

Branche de production : `main`

Dernier commit observé : `c637dfaa8ca10b9f296d2e52b89b7bd5359d5d61`

Objet : rétablissement de la lecture des candidatures serveur, déduplication des historiques et synchronisation des fiches.

État : **production confirmée sur `main`**. Le dépôt est public. Il contient 204 branches, 306 commits et 34 PR ouvertes.

Domaine : https://kamicastle.art/

État observé : **seuil privé Kami Castle accessible**, avec champ de mot de passe et accès vers la Chambre d’Émeraude. L’application publique n’est pas considérée comme validée au-delà de ce seuil tant qu’un parcours réel n’a pas été contrôlé.

### Sauvegarde

Dépôt : https://github.com/Willtrah/kamicastle-sauvegarde

Branche de référence documentaire : `main`

Dernier commit observé : `dd38535b4c41c10a8ba94350caf4dc3cfc831895`

Objet : archive de continuité de session, spécification Dock, PR #128, reprise et prompt Neon.

État : **sauvegarde publique confirmée**. Elle contient 292 branches, 278 commits, 3 tags et 13 PR ouvertes.

Point d’entrée : `INDEX_INTELLIGENCES.md`.

## 3. Prochaine tranche de livraison recommandée

La tranche la plus cohérente est **Renaissance II — Fil de carrière + Écho Studio**, dans cet ordre :

1. PR #126, contrat v1, stockage et reprise locale ; tête documentée `264c4c89f4635623c6c7cd2aa25c1be366900cf7`.
2. PR #127, parcours Écho Studio → Atelier ; tête de code documentée `50d901796cbb80a0ea661a43f207285e6247af67`.
3. PR #128, « Prêter une image » ; commit documenté `5480136`.

Statut actuel : **branche de travail / prototype avancé, non fusionné dans `main`**.

Conditions avant fusion : vérifier le diff réel contre `main`, relancer les tests depuis une copie propre, vérifier que le catalogue, la chambre privée, `jaune.lol` et la BÊTA ne sont pas touchés, puis effectuer une recette sur le domaine réel ou une prévisualisation équivalente.

## 4. Correctifs déjà intégrés au socle

Les commits du 2 décembre ont renforcé la veille : une collecte vide ne doit plus masquer `data/offres.json`, et `snapshot.json` possède des replis de sauvegarde. Le commit du 7 décembre a ajouté la reconstitution des candidatures serveur et la synchronisation des fiches.

Statut : **intégré dans `main`**.

## 5. Prototypes et branches non productives

### Renaissance

Écho Studio, Fil de carrière, Table lumineuse, Pose clé et « Prêter une image » sont documentés et testés sur branches dédiées. Ils constituent le chantier applicatif prioritaire, mais ne doivent pas être décrits comme déjà disponibles sur le domaine public.

### Forge 3D et Secteur 16

Point d’entrée : `memoire_fondatrice/16_heritage_forge_3d_frere/` sur la branche liée à la PR #9.

Contenu : Chambre des marées 3D, Atelier Animation IA, Kiwi Lang et Bon Horror Engine.

Statut : **patrimoine récupérable et documenté, non consolidé en production**. Les limites sont explicitement connues : Omega, certains binaires, audio tiers, DLL intégrée et preuve de compilation complète ne sont pas garantis.

### Orchestration et intelligences

Le secteur 09 documente les agents, workflows, orchestrateurs, permissions et matrices de correspondance. Les nombres documentés — 72 agents et 13 workflows — doivent être lus comme un registre de reconstruction. Ils ne prouvent pas que tous sont actuellement actifs dans le site public ou dans le compte courant.

Statut : **architecture et patrimoine d’orchestration**, pas fonctionnalité publique autonome.

### BÊTA, Dark Kami et Genesis

Ces éléments apparaissent dans les PR, exemples, permissions et archives de reprise. Ils doivent rester dans la catégorie **prototype / expérimentation** tant qu’une branche livrable et une recette publique n’ont pas été désignées.

## 6. Archives et transmission

La sauvegarde contient désormais une mémoire structurée des travaux Claude, Astra, Gemini, Codex, Antigravity, Argon et ChatGPT. Les PR #8, #9 et #13 sont particulièrement importantes : elles rendent partageables les ressources Antigravity, documentent la Forge 3D et archivent une discussion ChatGPT fragmentée.

Statut : **archive de référence et matière de reprise**. Une archive n’est pas automatiquement une dépendance d’exécution.

## 7. Règles de gouvernance que j’applique

- `main` reste la seule référence de production.
- Une seule tranche applicative est préparée à la fois.
- Les nouvelles idées vont en branche ou en archive avant toute intégration.
- Aucun fichier historique n’est supprimé pour simplifier la carte.
- Toute affirmation de livraison doit comporter un chemin, un SHA, un statut et une preuve.
- Les ressources externes, locales ou hors Git sont marquées explicitement.
- Les secrets et données privées restent hors dépôt ; la visibilité publique ne change pas cette règle.

## 8. Décision immédiate

Le projet est assez riche. La priorité est donc de consolider Renaissance II plutôt que d’ouvrir un nouveau secteur. Jusqu’à la fin de cette consolidation, les travaux d’orchestration, de Forge 3D et de nouvelles intelligences restent en veille documentaire.

## Sources

- https://github.com/Willtrah/kamicastle-site
- https://github.com/Willtrah/kamicastle-site/commits/main/
- https://github.com/Willtrah/kamicastle-site/pull/126
- https://github.com/Willtrah/kamicastle-site/pull/127
- https://github.com/Willtrah/kamicastle-site/pull/128
- https://github.com/Willtrah/kamicastle-sauvegarde
- https://github.com/Willtrah/kamicastle-sauvegarde/commits/main/
- https://github.com/Willtrah/kamicastle-sauvegarde/blob/main/INDEX_INTELLIGENCES.md
- https://github.com/Willtrah/kamicastle-sauvegarde/pull/8
- https://github.com/Willtrah/kamicastle-sauvegarde/pull/9
- https://github.com/Willtrah/kamicastle-sauvegarde/pull/13
- https://kamicastle.art/


## 9. Graphe des liaisons Kami

Le graphe suivant sert à lire Kami comme un réseau de passages. Une flèche signifie « mène vers », « dépend de », « documente » ou « doit être vérifié dans ». Elle ne signifie pas automatiquement « fusionné » ou « actif en production ».

```mermaid
flowchart LR
    K[KAMI · univers de reprise]
    K --> S[ kamicastle-site ]
    K --> B[ kamicastle-sauvegarde ]

    S --> M[main · production applicative]
    M --> D[kamicastle.art · seuil privé]
    M --> C129[PR 129 · candidatures serveur]
    M --> V[PR 124 + PR 125 · veille et snapshots]

    R0[PR 126 · contrat Fil de carrière] --> R1[PR 127 · Écho Studio → Atelier]
    R1 --> R2[PR 128 · Prêter une image]
    R2 -. branche de travail, non fusionnée .-> M

    B --> I[INDEX_INTELLIGENCES.md]
    I --> F[secteurs fondateurs 01–10]
    I --> O[secteur 09 · orchestration]
    I --> J[secteur 10 · incarnation Joanna]
    I --> G[secteur 16 · Forge 3D]

    P8[PR 8 · bibliothèque Antigravity] --> B
    P9[PR 9 · reprise Forge 3D] --> G
    P13[PR 13 · archive ChatGPT] --> B

    E[ressources externes · Drive / local / médias] -. dépendances hors Git .-> B
    A[agences et partenaires participants] --> AR[registre des agences]
    AR --> I
    AR -. contribution documentée .-> S
```

## 10. Rond-point des passages

Le point de décision principal est `main` du site. Toute fonctionnalité venant d’une branche doit arriver au rond-point avec quatre informations : son origine, son SHA, sa destination et sa preuve de recette. La prochaine sortie recommandée est Renaissance II, dans l’ordre `126 → 127 → 128`. Les sorties Forge 3D, orchestration, BÊTA et archives restent accessibles, mais elles ne doivent pas contourner la sortie de production.

## 11. Registre des agences et partenaires

Pour encourager les agences participant au projet à se répertorier dans l’univers Kami, le registre doit rester factuel et non promotionnel. Il ne doit pas inventer de partenariat, d’accord ou de validation. Une agence ne peut apparaître comme « partenaire Kami » que si la relation est confirmée ; sinon elle doit être marquée comme `source publique`, `agence observée`, `studio de référence`, `contact à vérifier` ou `contributeur technique`.

Chaque fiche d’agence devra suivre ce format :

```yaml
id: agence-a-definir
nom: "Nom public"
statut: agence-observee
specialites: []
territoire: "France / Europe / autre"
site_officiel: "https://..."
source_verifiee: "URL publique"
date_verification: "AAAA-MM-JJ"
relation_kami: "Aucune relation confirmée / contribution / partenaire confirmé"
liaisons:
  - vers: "site ou secteur Kami concerné"
    nature: "source / contribution / inspiration / contact"
preuve: "chemin GitHub, PR, URL ou document"
notes: "Éléments factuels uniquement"
```

Le registre recommandé est :

`memoire_fondatrice/10_incarnation_joanna/` pour les agences liées au parcours professionnel de Joanna ;

`source/docs/` pour les règles de provenance, les sources publiques et les notes de vérification directement utiles au site ;

`memoire_fondatrice/14_grande_bibliotheque/` pour les ressources externes, références visuelles et inventaires qui ne sont pas des partenariats ;

`INDEX_INTELLIGENCES.md` pour le lien d’entrée vers le registre, pas pour recopier toutes les fiches.

## 12. Règle anti-confusion pour les agences

Une agence répertoriée n’est pas automatiquement une agence participante. Une agence citée dans une annonce n’est pas automatiquement un partenaire. Une ressource visuelle n’est pas automatiquement une autorisation d’utilisation. Chaque liaison doit donc porter une nature explicite et une preuve vérifiable.

Le registre des agences devient ainsi une nouvelle sortie du rond-point documentaire : il relie l’univers Kami au monde professionnel sans transformer une observation en promesse commerciale.


## 13. Toile complète des liaisons

Cette vue ne laisse pas les grands points isolés. Elle relie la production au catalogue, le catalogue à la veille, la veille aux candidatures, les candidatures au Fil de carrière, puis le Fil de carrière à Écho Studio, à l’Atelier et à la Table lumineuse. En parallèle, elle relie la sauvegarde à l’index, aux secteurs historiques, aux intelligences et aux archives externes.

```mermaid
flowchart TD
    K[KAMI · univers commun]
    K --> SITE[kamicastle-site]
    K --> SAVE[kamicastle-sauvegarde]
    K --> INT[Intelligences participantes]
    K --> AGENCES[Agences et studios répertoriés]

    SITE --> MAIN[main · production]
    MAIN --> DOMAIN[kamicastle.art]
    MAIN --> CATALOGUE[Catalogue des offres]
    MAIN --> VEILLE[Veille et collecte]
    VEILLE --> SNAP[snapshot.json / replis]
    SNAP --> CATALOGUE
    CATALOGUE --> FICHES[Fiches d’offres]
    FICHES --> CAND[Candidatures serveur]
    CAND --> MAIN

    FICHES --> R126[PR 126 · contrat Fil de carrière]
    R126 --> R127[PR 127 · Écho Studio]
    R127 --> ATELIER[Atelier]
    ATELIER --> TABLE[Table lumineuse]
    TABLE --> R128[PR 128 · Prêter une image]
    R128 -. branche non fusionnée .-> MAIN
    R126 -. tests et contrat à vérifier .-> MAIN
    R127 -. tests et parcours à vérifier .-> MAIN

    SAVE --> INDEX[INDEX_INTELLIGENCES.md]
    INDEX --> FOND[01–10 · mémoire fondatrice]
    INDEX --> JOANNA[10 · incarnation Joanna]
    INDEX --> ORCH[09 · orchestration universelle]
    INDEX --> FORGE[16 · Forge 3D]
    INDEX --> ARCH[archives et fragments]
    INDEX --> BIB[14 · grande bibliothèque]

    ORCH --> AGENTS[agents documentés]
    ORCH --> WORKFLOWS[workflows documentés]
    ORCH --> GUARD[permissions et garde-fous]
    FORGE --> BLENDER[Blender / GLB / Three.js]
    FORGE --> KIWI[Kiwi Lang]
    FORGE --> BON[Bon Horror Engine]
    BIB --> P8[PR 8 · ressources Antigravity]
    FORGE --> P9[PR 9 · passation Forge 3D]
    ARCH --> P13[PR 13 · archive ChatGPT]
    P8 --> SAVE
    P9 --> SAVE
    P13 --> SAVE

    INT --> INDEX
    INT --> SITE
    INT --> SAVE
    INT --> REVIEW[revue critique et preuve]
    REVIEW --> MAIN
    REVIEW --> SAVE

    AGENCES --> REG[registre des agences]
    REG --> SOURCES[sources publiques vérifiées]
    REG --> SPECIALITES[spécialités et territoires]
    REG --> AGENCE_LIENS[liaisons vers offres, studios ou contributions]
    AGENCE_LIENS --> FICHES
    SOURCES --> REG
    SPECIALITES --> REG

    DRIVE[Drive / médias / ressources locales]
    DRIVE -. dépendances hors Git .-> BIB
    DRIVE -. éléments à rapatrier ou référencer .-> FORGE
```

## 14. Règle de liaison pour chaque intelligence

Chaque intelligence qui intervient dans Kami doit partir de `INDEX_INTELLIGENCES.md`, rejoindre la carte opérationnelle, identifier le point qu’elle veut modifier ou documenter, puis revenir vers la preuve correspondante. Elle ne doit pas créer un nouveau centre de vérité à côté de `main`, de la sauvegarde ou de la carte.

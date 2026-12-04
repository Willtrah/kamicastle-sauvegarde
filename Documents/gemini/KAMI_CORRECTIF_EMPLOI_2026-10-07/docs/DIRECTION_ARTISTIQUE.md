# Direction artistique — « Kami »

## L’idée
Joanna signe **Kami** (kamikami_art_cos). En japonais, *kami* (紙) veut dire **papier**. Son métier principal, l’animation cut-out, consiste justement à animer des pièces de papier découpées et articulées par des pivots, et elle travaille dans un style japanime (Wakfu).

**Kami** est un nom de travail pour l’interface de veille emploi. Son objectif est opérationnel : trouver des offres pertinentes en France et en Europe, les classer, expliquer leur score, afficher les contacts publiés et permettre à Joanna de décider comment postuler elle-même. Le langage de l’animation soutient cette lecture sans prendre le pas sur les annonces.

Tout le vocabulaire visuel vient de son atelier : le papier de layout, le crayon bleu des roughs, le crayon rouge des poses clés, les pièces découpées tenues par des attaches parisiennes, les calques de Toon Boom Harmony et la salle noire du vidéo mapping. Le site ne doit ressembler ni à un tableau de bord SaaS générique, ni au site cosmique de Slegh.

Nom de travail : **Kami**. Le nom définit un langage graphique, pas un hommage ni une dédicace ; il reste modifiable sans toucher aux fonctions du produit.

## Palette
Le rouge clé reprend le magenta de son propre CV, poussé vers le rouge du crayon de pose clé.

| Nom | Thème clair | Salle noire | Rôle |
|---|---|---|---|
| Papier layout | #F3F6FA | — | Fond clair |
| Nuit de projection | — | #15133A | Fond sombre, indigo assumé et non presque noir |
| Encre indigo | #1F1D4D | #EDEFF7 | Texte principal |
| Graphite | #565B73 | #A9AEC4 | Texte secondaire |
| Bleu rough | #4D86D9 | #8DB4F0 | Repères de cadrage, grilles, focus, calque Layout |
| Rouge clé | #C8174F | #FF5C86 | Uniquement les poses clés (offres au-dessus du seuil) et l’action principale |
| Kraft | #B98A5E | #D6AE84 | Calque Cut-out, attaches parisiennes |
| Violet projecteur | #6F4BFF | #9C85FF | Calque Vidéo mapping |

Les couleurs de calque (kraft, bleu, violet) **ne portent jamais de petit texte**. Elles servent de pastille, à côté d’un texte en encre. Les contrastes réels doivent être calculés et notés dans `docs/DESIGN_PLAN.md`.

## Typographie
| Rôle | Police | Réglages |
|---|---|---|
| Titres, grands chiffres de score | **Bricolage Grotesque** (variable) | Largeur condensée pour les pourcentages. Ses découpes d’encre rappellent les pièces taillées au cutter. |
| Texte, listes, formulaires | **Atkinson Hyperlegible Next** | 16 px minimum sur mobile, interligne 1,5, chiffres tabulaires |

Les polices sont **auto-hébergées** : quatre fichiers woff2 au maximum, `font-display: swap`, sous-ensemble latin. Typographie française obligatoire : espace fine insécable avant `; : ! ?`, guillemets « », espace insécable avant « % » (75 %). Utiliser `text-wrap: balance` sur les titres et `pretty` sur les paragraphes. Écrire en casse de phrase, sans capitales décoratives.

## Le moment signature
C’est l’unique accent visuel fort. Au premier chargement de la journée, le mot **Kami** arrive en pièces de papier découpé, tenues par des attaches parisiennes, qui pivotent puis se mettent en pose. Sur mobile, il ne doit pas repousser les premières offres hors de vue : donner la priorité aux résultats de la recherche.

Il est animé **à 12 images par seconde, « en deux »**, par paliers (`steps()` ou une horloge à images), et non par un easing fluide. C’est le rythme réel de l’animation : un animateur le remarque immédiatement.

| Règle | Détail |
|---|---|
| Durée | 2 secondes au maximum, une seule fois par jour (localStorage), interruptible d’un toucher ; la consultation des offres ne doit jamais attendre la fin de l’animation |
| Mouvement réduit | Si `prefers-reduced-motion` est actif, afficher directement la pose finale |
| Pose finale | Liée aux données du jour. Au moins une pose clé : le K lève son bras (sa pièce supérieure). Aucune nouveauté : pose d’attente, le i penché. |
| Ombres | Ombre de papier courte et nette, plus un léger flou. Sa profondeur dépend du plan, comme sur un banc multiplane : jamais la même ombre partout. |
| Technique | SVG et CSS/JS léger. Ni vidéo, ni grosse bibliothèque d’animation. |
| Évolution | Prévoir des pièces interchangeables avec leurs pivots, pour que Joanna puisse un jour y mettre son propre pantin dessiné. |

## Le système (tout le reste reste calme)
| Élément | Traitement |
|---|---|
| Offre | **Panneau de layout** : fond papier et repères de cadrage aux quatre coins, au crayon bleu. Pas de carte arrondie avec ombre grise. |
| Score | Grand pourcentage en Bricolage condensé, plus une **barre de 24 images**, soit une seconde d’animation. Chaque image remplie vaut 1/24 du score. |
| Pose clé (offre au-dessus du seuil) | **Cercle au crayon rouge** autour du score : trait SVG irrégulier, tracé une seule fois à l’apparition |
| Spécialités | Panneau **Calques** inspiré de Harmony : chaque spécialité est un calque avec un œil pour l’afficher ou le masquer, et sa pastille de couleur |
| Détail d’une offre | **Feuille d’exposition** : une ligne par critère du score (spécialité, logiciels, lieu, contrat, langues), avec ce que l’annonce demande, ce que Joanna possède et les points obtenus |
| Manques | Notés comme des corrections au crayon bleu dans la marge, par exemple : « Demandé : Moho. Absent du CV. » |
| Mon profil | Une section **Générique** présente ses productions comme un générique de fin : Wakfu, Tyler Cross, Putain de Chat, La Quête d’Ewilan, Bestiale, Krokis and the Blank Page, The Tiny Cabaret. Typographie uniquement, aucune image protégée. |
| Thème sombre | **Salle noire** (icône de projecteur) : mêmes repères, en lumière projetée sur fond de nuit. Suit par défaut le réglage du téléphone. |
| Navigation | Sur mobile, barre d’onglets en bas : Aujourd’hui, Offres, Contacts, Profil, avec un bouton central « Ajouter ». Sur ordinateur, colonne latérale. « Sources » se trouve dans Profil. |
| État vide | « Rien de nouveau ce matin. Prochain passage du robot demain à 6 h. », avec le pantin en pose d’attente |

## Maquettes de principe (mobile, 390 px)
Point de départ à améliorer dans `docs/DESIGN_PLAN.md` :

```
┌────────────────────────────────┐
│  [K][a][m][i]  pièces de papier │  moment signature, puis pose finale
│  Opportunités du jour            │
│  7 nouvelles offres,            │
│  dont 2 très pertinentes.       │
├────────────────────────────────┤
│  Calques  (o) Cut-out           │
│           (o) Layout posing     │
│           (o) Vidéo mapping     │
├────────────────────────────────┤
│ ⌐                            ¬ │
│   Animatrice 2D cut-out         │
│   Studio, Angoulême             │
│   CDDU, sur site                │
│   (75 %)  ▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▯▯▯▯▯▯ │  cercle rouge = pose clé
│ L                            ┘ │  repères de cadrage bleus
├────────────────────────────────┤
│ Aujourd’hui  Offres  (+)  Contacts  Profil │
└────────────────────────────────┘
```

## Le mouvement
- Le moment signature joue **une seule fois**.
- Les mouvements qui répondent à un geste restent courts, entre 120 et 220 ms. Par exemple, une offre s’ouvre comme une feuille qu’on pose, et un statut se coche avec un petit « clic » de punaise.
- Ce qui relève de l’animation dessinée (pantin, cercle rouge) avance par paliers. Les transitions d’interface, elles, restent fluides.
- Sont interdits : les fondus ou glissements à l’entrée de chaque section, les survols animés sur toutes les cartes, la parallaxe décorative.

## Le ton
Phrases courtes, factuelles et orientées tâche. Pas de formule affective, de dédicace, de signature personnelle, de sous-entendu romantique ou de mise en scène d’une relation. Le site est un **outil professionnel de veille et de décision**, non une page consacrée à la personne qui le fabrique. Le vocabulaire métier sert de repère secondaire : afficher aussi les termes ordinaires (« offres pertinentes », « spécialités »), afin que les fonctions soient immédiatement comprises.

| Où | Texte |
|---|---|
| Accueil | « Opportunités du jour — 7 nouvelles offres, dont 2 très pertinentes. » (chiffres dynamiques uniquement) |
| Boutons | « Voir l’annonce », « Copier l’e-mail », « Marquer comme postulé » |
| Interdit | Aucun bouton « Postuler » : le site ne postule jamais. |
| Pied de page | « Données mises à jour le [date réelle] · Les scores sont indicatifs · Aucune candidature envoyée » ; pas de crédit à Sofiene ni de dédicace. |

**Hiérarchie fonctionnelle obligatoire :** en tête, offres récentes, filtres par spécialité, date de collecte, score explicable et accès à l’annonce. Le symbole de marque et ses effets restent secondaires. Le site doit réduire le temps passé à trouver les annonces, pas demander à Joanna de regarder une animation.

## À éviter : les signes d’un design généré
- Un fond crème avec une serif contrastée et un accent terracotta, ou un fond presque noir avec un seul accent vert acide.
- Une mise en page de journal, avec des filets partout.
- Le kit de cartes SaaS : des cartes identiques avec le même arrondi, la même ombre grise et des dégradés décoratifs.
- Des surtitres en capitales espacées au-dessus de chaque titre, des métadonnées séparées par des points médians (A · B · C), une flèche « → » ajoutée aux boutons, une police monospace pour les petites étiquettes.
- Un seul mot mis en couleur ou en italique dans un titre.
- Des numéros 01 / 02 / 03 sur un contenu qui n’est pas une séquence.
- Du verre dépoli (glassmorphism), des taches de dégradé, des émojis utilisés comme icônes.

## Barre de qualité « parfait »
À vérifier et noter avant chaque livraison.

| Contrôle | Seuil |
|---|---|
| Lighthouse mobile | Performance ≥ 95, Accessibilité = 100, Bonnes pratiques ≥ 95 |
| Contraste | AA (4,5:1 pour le texte, 3:1 pour les grands textes et les icônes), dans les deux thèmes |
| Cibles tactiles | 44 × 44 px minimum |
| Captures | 390 × 844 et 1440 × 900, thème clair et Salle noire, pour chaque écran |
| Stabilité | CLS < 0,05, aucune police qui « saute » |
| Mouvement réduit | Toutes les animations remplacées par leur état final |
| Clavier | Tout est accessible au clavier, avec un focus visible au crayon bleu |
| Typographie française | Espaces insécables, guillemets « », aucun mot seul en fin de titre |
| Poids | JavaScript initial < 200 Ko compressé, 4 fichiers woff2 au maximum |
| Confidentialité | Aucun traqueur, aucune ressource tierce chargée à l’exécution |
| Test du miroir | Avant de livrer, retirer un élément décoratif et noter lequel |

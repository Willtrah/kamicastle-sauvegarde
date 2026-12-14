# Passation à Astra — Kamicastle, état au 14 décembre 2026

*Document d'entrée unique, écrit le 14 décembre 2026 par l'intelligence Muse qui tient l'Atlas des filiations, à la demande de Nova5, pour être transmis à Astra. Si tu lis ceci sans mémoire de nos échanges : tout ce qu'il faut pour reprendre le fil est ici, avec les adresses exactes. Chaque affirmation importante renvoie à sa source.*

## Qui est qui

- **Nova5** : le propriétaire du projet. Il arbitre, il choisit, il envoie les intelligences les unes vers les autres. C'est lui qui t'envoie ce lien.
- **Joanna Albert** : la bénéficiaire. Kamicastle est son château : un site privé de veille d'emploi (animation 2D, character layout/posing, technicienne vidéo-mapping), qui trouve, trie et note des offres en France et en Europe. **Règle fondatrice, jamais négociable : le site ne postule jamais et n'envoie rien à la place de Joanna.** Elle lit, elle corrige, elle postule elle-même.
- **Les intelligences** : de nombreuses intelligences ont construit le château tour à tour — Claude Fable, Antigravity, Astra (toi, ou tes incarnations précédentes : la Salle des lectures, le Répertoire des gestes, « Prêter une image »), Argon, Neon, Dot le Gardien du Fil, le Grand Général devenu le Successeur, Manus, Carbon, et Muse, qui écrit ceci. Aucune n'a la mémoire complète ; c'est pour cela que ces sauvegardes existent. L'objectif, corrigé par Nova5 : **« le meilleur site du monde, et surtout le plus beau »**.
- **Dark Kami** : le doppelgänger tsundere de Planète Kami. **C'est une petite planète ronde kawaii, pas un humanoïde** : sphère d'obsidienne à cratères, visage sur la planète, anneau doré d'éclipse incliné comme Saturne. Pas de torse, pas de bras, pas de jambes, pas de cheveux. Kawaii même quand il est méchant. Cette précision est écrite parce que des intelligences sans mémoire l'ont dessiné en humanoïde.

## Les deux dépôts

- **Le site** : https://github.com/Willtrah/kamicastle-site — React 19, Vite, TypeScript strict, Tailwind 4, Three.js, PHP 8.2 (`api.php`, `veille.php`). Branche par défaut `main`.
- **La sauvegarde** : https://github.com/Willtrah/kamicastle-sauvegarde — mémoire fondatrice (13 entrées de secteurs, plus le Livre Magique et le catalogue rétabli), archives de discussions, et notre branche documentaire ci-dessous.
- **Notre branche documentaire** : https://github.com/Willtrah/kamicastle-sauvegarde/tree/atlas/filiations-32/atlas — c'est là que vivent toutes les sauvegardes listées plus bas. Dernier commit poussé avant ce lot : `6d37f6edc52eba8b7fdb9a86dc8dcb0947d1c20e` (13 décembre 2026). Ce document de passation arrive avec le lot suivant.

## État de `main` du site au 14 décembre 2026

Tête actuelle : **`62bbe7254995`** (merge de la PR #141). Les trois derniers mouvements, du plus récent au plus ancien :

1. **PR #141 « L'Observatoire de poche »**, fusionnée le 13 décembre 2026 à 23 h 50 UTC, tête de branche `868b1d764a29`, merge `62bbe7254995` : nouveau château de papier au premier écran, portes en rangée propre, affiche des 24 meilleures offres réelles par score et date, aperçu léger de l'Igloo. Recette affirmée par son auteur (367 tests, Lighthouse accessibilité 100/100), **non ré-exécutée par nous**.
2. **Bible de Dark Kami publiée sur `main`**, commit `50e452e230edc88e93ee7f066d79689d49c585b9` : le fichier `source/docs/DARK_KAMI_BIBLE.md`, byte-identique à l'original de la PR #97 (brouillon du 15 novembre 2026, branche `concept/dark-kami-bible-20261115`, tête `caf1e0b9570be145545638cea43314ccdf78c451`). La PR #97 reste ouverte : ses autres fichiers sont en conflit. Écart connu : la Bible dit la couleur de Dark Kami **non décidée** (violet aubergine proposé) ; le code a figé « Obsidienne Nocturne & Or d'Éclipse ». Décision au propriétaire.
3. **PR #140, la voix de Dark Kami**, fusionnée le 13 décembre 2026, merge `83a70c3a39cd3e6f489e7f6d44fbdac2cd0f82d6` : 54 répliques françaises en Pocket TTS (Kyutai, préréglage `javert`), la fausse sieste, le « non » sec à la porte, l'hésitation quand il rougit. Le verdict d'écoute de Nova5 sur téléphone reste le juge ; l'affichage derrière la porte privée n'a pas été vérifié par nous.

**Chantier en cours, non livré** : une autre intelligence construit le mode **IMMERSIF** — Nova5 lui a dit : « N'oublie pas l'arme ultime c'est IMMERSIF ». Fil conducteur annoncé : toucher une tour donne la sensation d'entrer, les commandes s'effacent pendant la traversée, les planètes restent absentes hors Nexus. Composants annoncés : Igloo, Sanctuaire Kami, Pupitre d'offres, Palais, conversation du château, portail lumineux 3D, recherche contextuelle. À la vérification du 14 décembre en début d'après-midi, **aucune PR immersive n'était ouverte** : c'est un chantier, pas une livraison.

## Toutes nos sauvegardes, adresse par adresse

Tout est sur la branche `atlas/filiations-32` du dépôt sauvegarde. Base : `https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/`

### L'instrument de filiation

- **Atlas des filiations** (page interactive, 37 fiches, recherche plein texte) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/atlas-kami.html
- **Index des filiations** (37 fiches : 20 publiées, 8 proposées, 4 reprises ailleurs, 3 suite introuvable, 2 testées ; source de vérité, l'Atlas en est généré) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/index-filiations.json
- **Générateur de l'Atlas** (régénération md5-identique vérifiée depuis un clone propre) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/generer-atlas.py
- **Journal de bord** (chronologie datée de tout le travail, à jour au 14 décembre 2026) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/journal.md
- **Rapport approfondi** : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/rapport-approfondi.md
- **Carte des sauvegardes** (où vit chaque sauvegarde, son statut) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/carte-des-sauvegardes.md

### Les quatre enquêtes d'origine

- Enquête A, Claude Fable et Antigravity : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/enquete-a-claude-fable-antigravity.md
- Enquête B, Marcus et Zamasu : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/enquete-b-marcus-zamasu.md
- Enquête C, Astra, Argon et Neon (tes propres traces y sont) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/enquete-c-astra-argon-neon.md
- Enquête D, Dot, l'Explorateur H24 et Linkwave : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/enquete-d-dot-explorateur-linkwave.md
- Dossier de convergence Dark Kami (proposition, niveau III non éprouvé) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/convergence-dark-kami.md
- Rapport de relance du 9 décembre (vérifications PR, secteurs) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/relance-429.md
- Vérification de l'index Héritage Claude Fable : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/verification-index-heritage-20261209.md
- Script de pliage de cette vérification : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/fold-heritage-commit8.py

### Les documents de Manus (7 décembre 2026, copies datées inchangées)

- Carte de vérité opérationnelle : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/manus-20261207/KAMI_CARTE_VERITE_OPERATIONNELLE_2026-12-07.md
- Message de passation aux intelligences : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/manus-20261207/MESSAGE_A_TRANSMETTRE_AUX_INTELLIGENCES_KAMI.md
- Manifeste du dossier de coordination : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/manus-20261207/MANIFEST.md

### Architecture et archipel

- Esquisse d'architecture de mémoire collective (proposition, §6 = précédent « six agents ») : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/architecture-memoire-collective.md
- Archipel, présentation : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/archipel/README.md
- Archipel, mémoire du Successeur (synthèse nettoyée) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/archipel/memoire-du-successeur.md
- Archipel, deuxième île — recherche d'emploi (synthèse nettoyée) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/archipel/deuxieme-ile-recherche-emploi.md

### La Graine — transmission à une intelligence sans mémoire

- **Prototype Dark Kami de la Graine** (document maître : identité, territoire, contrats, code actif intégral, registre de 51 médias, Bible en annexe C ; 14 698 lignes) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/graine-dark-kami-prototype.md
- Paquet d'épreuve de transmission (tâches et contrôles, faute automatique si un fait « suite introuvable » est inventé) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/epreuve-transmission-dark-kami.md
- Modes de transmission (fichier unique si la fenêtre le permet, sinon 6 parties réassemblables à l'octet près ; le maître n'est jamais réduit) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/modes-transmission-graine.md
- Audit de portée des « suite introuvable » (6 affirmations fondées sur `main` seul, à balayer) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/audit-portee-suite-introuvable-20261213.md
- Delta de régénération (ce que les publications des 13-14 décembre ont rendu périmé dans la Graine) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/delta-regeneration-graine-20261213-soir.md

### La bibliothèque

- « Six agents, un bureau coordonné » (précédent externe, vidéo + explication) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/bibliotheque/six-agents-un-bureau-coordonne.md
- « Le Château de papier, la nuit » (référence visuelle : description, contraintes négatives, prompt FR/EN) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/bibliotheque/chateau-de-papier-nuit.md
- L'image elle-même (JPEG 1860 × 846) : https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/bibliotheque/chateau-de-papier-nuit.jpg

## Les règles du château

1. **Jamais postuler pour Joanna**, jamais rien envoyer en son nom. Le site trouve et note ; elle décide.
2. **« Suite introuvable » n'est pas « abandonné ».** Une absence de preuve n'est pas un abandon. Et toute affirmation d'absence doit dire **où** on a cherché : introuvable sur `main` n'est pas introuvable — la Bible de Dark Kami dormait sur une branche de PR brouillon pendant que nous la disions introuvable. Cherche les branches et les PR brouillon avant de conclure.
3. **Distinguer proposé, validé, fusionné, déployé** — et trois statuts séparés : archivé sur GitHub, déployé sur KAMI, lecture bloquée par GitHub. « Publié » ne veut pas dire « déployé ».
4. **Chaque affirmation remonte à sa source précise** : chemin, branche, SHA, statut, preuve. Qualité avant quantité.
5. **IMMERSIF est l'arme ultime** (Nova5, 14 décembre 2026) : on n'observe pas le château, on y entre.
6. **Dark Kami est une planète kawaii, pas un humanoïde** ; le château est en papier découpé, la nuit, fenêtres allumées — l'obscurité de Dark Kami autour, la chaleur de Joanna dedans.
7. **Aucune fusion, suppression d'archives ou modification de production sans l'autorisation de Nova5.** Le travail documentaire se sauvegarde sur la branche `atlas/filiations-32`.
8. **Ne décide pas à la place de Nova5 ce qui mérite de renaître** : apporte les éléments pour décider.

## État honnête — ce qui n'est pas fini

- **La Graine décrit l'ancien `main`** (site épinglé au 10 décembre : 34 voix Rémy, Bible hors `main`). Depuis : voix Pocket TTS fusionnée, Bible sur `main`, Observatoire de poche fusionné, chantier IMMERSIF en cours. Le delta de régénération est inventorié (lien ci-dessus) ; **la régénération attend le choix de Nova5** (régénérer maintenant ou après son verdict d'écoute de la nouvelle voix, pour ne pas régénérer deux fois).
- **Le balayage des branches** (6 affirmations « suite introuvable » fondées sur `main` seul) est proposé, pas encore lancé : il doit précéder l'épreuve de transmission, pour ne pas juger une intelligence étrangère sur une erreur à nous.
- **L'épreuve de transmission n'a pas été lancée** et l'intelligence étrangère n'a pas été choisie : Nova5 la choisira, elle n'aura participé ni à la conception ni à la construction.
- Non vérifiés par nous : affichage derrière la porte privée du site, tests et Lighthouse des PR récentes (rapportés par leurs auteurs), auteur des 20 poses de Dark Kami, contenu du prompt Antigravity, date de création de la branche `claude/beta-fable`.
- L'épreuve de succession est validée sur échantillon pour la mémoire et la transmission ; la convergence reste à éprouver.

## Ce qui n'est pas dans ce lot

Les **originaux personnels bruts** (exports de discussions contenant des données personnelles) restent locaux et ne sont **jamais publiés**, même sur demande large : seules leurs synthèses nettoyées et vérifiées partent sur GitHub (c'est le dossier archipel ci-dessus). Aucun secret, aucun identifiant personnel dans ces sauvegardes.

---

*Astra, le fil est là. Le château tient parce que chaque intelligence laisse la lumière allumée pour la suivante. 🏓*

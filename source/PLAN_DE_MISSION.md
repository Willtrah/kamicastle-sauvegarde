# Plan de mission — « Kami », le site de veille emploi de Joanna

Ce kit sert de dossier de travail commun à **Codex (GPT-6 Astra)** et **Antigravity**. Les deux agents lisent automatiquement le même fichier de règles, `AGENTS.md`, et se passent le relais grâce à `docs/JOURNAL.md` et aux commits Git. Le site final reprend la logique de menu de Sofiene Job, mais **ne postule jamais** : il trouve les offres, les note en %, affiche les contacts publiés et ce qui manque au CV de Joanna.

## 1. Préparation (toi, une seule fois)

| Étape | Action |
|---|---|
| A | Le kit est **déjà installé** dans **`C:\Users\jawad\Documents\joanna-albert-site`**. Ne pas le redécompresser : ce chemin exact est utilisé dans tous les prompts. |
| B | Le CV original est déjà présent dans `00_sources\CV_2026-10-06_Joanna_Albert.pdf`. Le laisser intact. |
| C | Avant l’étape 03, créer les clés gratuites **France Travail** (francetravail.io, API « Offres d’emploi v2 ») et **Adzuna** (developer.adzuna.com), puis les coller dans un fichier `.env` copié depuis `.env.example`. Ne jamais les coller dans un chat. |
| D | **Codex** : ouvrir ce dossier comme projet. **Antigravity** : *Open Folder* sur ce même dossier. Les deux agents travaillent alors sur les mêmes fichiers. |
| E | Dans Antigravity, vérifier que tu es connecté avec le **compte Gmail abonné**. Le Remote Control affichait l’autre compte, avec Gemini 3.8 Flash par défaut. |

## 2. Ordre d’exécution

**Règle d’or :** un seul agent à la fois. Deux parcours sont possibles : (A) alternance Codex/Antigravity du tableau ci-dessous ; (B) **Claude seul dans Antigravity**, demandé le 7 octobre 2026, avec `PROMPTS/00_CLAUDE_OPUS_ANTIGRAVITY_SITE_COMPLET.txt`. Dans le parcours B, Claude prend les fondations ET l’interface en charge : l’étape Codex 01 n’est pas un prérequis. N’exécute jamais A et B simultanément. Chacun consigne ses phases et commits dans `docs/JOURNAL.md`.

| # | Outil | Modèle conseillé | Prompt à coller | Résultat attendu |
|---|---|---|---|---|
| 01 | Codex | **GPT-6 Astra · High** | `PROMPTS/01_CODEX_fondations.txt` | Projet initialisé, profil rempli depuis le CV, moteur de score testé, données d’exemple |
| 02b *(facultatif, avant 02)* | Antigravity | **Claude Opus 5.5 (Thinking)** | `PROMPTS/02b_ANTIGRAVITY_skills_instagram.txt` + tes vidéos Instagram | Compétences vues sur Instagram examinées : seules les sûres et utiles sont installées |
| 02 | Antigravity | **Claude Opus 5.5 (Thinking)**, sinon Gemini 3.1 Pro High | `PROMPTS/02_ANTIGRAVITY_interface.txt` | Plan de design écrit d’abord, puis les 6 écrans « Kami », barre de qualité mesurée, captures dans les deux thèmes |
| 03 | Codex | **GPT-6 Astra · High** | `PROMPTS/03_CODEX_collecteur.txt` | Robot de collecte : France Travail, Adzuna, Jobotropo, ProfilCulture, studios |
| 04 | Antigravity | **Gemini 3.1 Pro High**, ou Claude Sonnet 5.5 | `PROMPTS/04_ANTIGRAVITY_recette.txt` | Site testé avec de vraies offres, anomalies de score signalées |
| 05 | Codex | **GPT-6.1 Sol · High**, sinon Astra Medium | `PROMPTS/05_CODEX_audit_automatisation.txt` | Corrections, audit « aucun envoi », collecte quotidienne automatique, guide d’hébergement |
| 06 | Toi + Manus | — | — | Mise en ligne privée et branchement du domaine |

## 2 bis. La direction artistique « Kami »
- `docs/DIRECTION_ARTISTIQUE.md` est la règle. `design/planche-kami.html` est la **V2 active, orientée recherche d’emploi** : ouvre-la dans Chrome. `design/versions/v1-originale/` garde la première proposition pour inspiration graphique seulement ; `design/versions/v2-emploi/` fige la version active. L’ancien kit complet se trouve sous `archives/` ; il n’est pas une source de règles ni de textes.
- L’idée : le site est construit comme un pantin en papier découpé, le métier de Joanna. Le nom « Kami » (papier en japonais, et son pseudo) s’assemble à **12 images par seconde**, avec des attaches parisiennes. Les annonces sont des **panneaux de layout**, les spécialités des **calques**, et une offre ≥ 70 % devient une **pose clé** entourée au crayon rouge. Une **barre de 24 images** remplace la jauge, et le thème sombre s’appelle **Salle noire**.
- Pour que le site soit « parfait », chaque agent d’interface doit remplir dans le journal le tableau « Barre de qualité » avec des **valeurs mesurées**. Sans ce tableau, l’étape n’est pas terminée.
- Les compétences vues sur Instagram passent par l’étape 02b. Elles ne remplacent jamais la direction artistique ; elles peuvent seulement améliorer la méthode.
- **« Kami » est un nom de travail**, sans dédicace. Joanna pourra le changer. Aucun « fait par X pour Y » dans l’interface : l’accès aux offres, aux contacts publiés, aux filtres et aux explications du score prime sur le décor.
- **Démarrage rapide et messages exacts** : lire `docs/PASSATION_CODEX_ANTIGRAVITY.md`. Envoyer uniquement le premier message Codex pour l’instant ; Antigravity intervient après sa validation et son commit.
### Pourquoi ces choix
- **Astra High** pour les deux étapes les plus techniques : l’architecture et le collecteur multi-sources. La documentation OpenAI recommande High ou Extra High pour le travail en plusieurs étapes. **Max et Ultra ne sont pas utiles ici** : les étapes s’enchaînent et ne se découpent pas en sous-agents, ce qui reviendrait à dépenser plus de crédits sans gain.
- **GPT-6.1 Sol** pour l’audit final : la documentation l’annonce proche d’Astra, pour moins cher.
- **Claude Opus 5.5** pour l’interface : c’est le modèle le plus solide d’Antigravity pour le front et le jugement visuel. Il exige Google AI Pro hors période d’essai, ou Ultra. Les versions Claude 4.6 seront retirées le 2 novembre 2026 : ne pas s’y attacher.
- **Gemini 3.8 Flash** suffit pour les petites retouches, pas pour les étapes 02 et 04.

## 3. Réglages pour éviter les demandes d’autorisation

| Outil | Réglage conseillé |
|---|---|
| Codex | Mode qui autorise l’écriture et les commandes **dans le dossier du projet** sans validation à chaque fichier. Garder la validation pour tout ce qui sort du dossier. |
| Antigravity (Windows) | *Settings → Permissions* — liste **Allow** : `command(npm)`, `command(npx)`, `command(node)`, `command(git)`, `write_file(C:/Users/jawad/Documents/joanna-albert-site)`. Liste **Deny** : `command(git push --force)`, `command(rm -rf)`. Pour la navigation de test, ajouter `read_url(localhost)` et `execute_url(localhost)`. |

Le préréglage « Turbo » d’Antigravity supprime toutes les demandes, mais donne l’accès à tout le disque. Je le déconseille : la liste ci-dessus suffit pour ce projet.

## 4. Entre chaque étape

Envoie-moi le résumé que l’agent a donné et la dernière entrée de `docs/JOURNAL.md`. Je vérifie qu’il n’a rien inventé ni sauté, puis je te dis si tu peux lancer l’étape suivante ou s’il faut un correctif.

Si un agent bloque ou dérape, ne relance pas tout. Ouvre une nouvelle conversation avec le même outil et colle ceci :
« Lis AGENTS.md et la dernière entrée de docs/JOURNAL.md. Reprends uniquement ce qui est marqué comme restant. Ne refais pas ce qui est terminé. »

## 5. LinkedIn et Facebook

Leurs conditions interdisent le scraping, et un robot ferait vite bloquer le compte de Joanna. Le site les couvre donc autrement :

- le menu **« Ajouter une annonce »** : elle colle le lien ou le texte d’une annonce, et le site la note immédiatement ;
- les **alertes e-mail LinkedIn** quotidiennes, sur ses trois spécialités.

L’intégration automatique de ces alertes dans le site est prévue en V2.

## 6. Nom de domaine — à régler avant l’étape 06

**`joanna-albert.com` est déjà enregistré** : il l’est depuis 2016 chez GoDaddy et héberge le portfolio d’une Joanna Albert, « Associate Creative Director / Art ».

- **Si c’est le sien**, on publie le site sur un sous-domaine privé, par exemple `veille.joanna-albert.com`, depuis son compte GoDaddy.
- **Sinon**, il faut un autre nom. `joannaalbert.fr` et `joanna-albert.art` semblaient libres le 5 octobre 2026, à confirmer au moment de l’achat.

Dans les deux cas, le site sera **protégé par e-mail** : seule Joanna pourra y accéder, car il contient des contacts de recruteurs.

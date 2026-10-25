# JOA-014 — Glace sur verre, éclats et réverbération

18 octobre 2026 · Codex · dépôt actif : `C:\Users\jawad\Documents\joanna-albert-site`.

## Point de départ et respect du travail partagé

Cette passe suit le prompt Dimension de Glace transmis par l'utilisateur. Les fichiers réels ont été relus : React **19.3**, TypeScript **5.9**, Vite **7.3**, et non les versions historiques annoncées dans le texte. Aucun changement de dépendances. Le mode glace, le CosmosCanvas et la composition existante sont conservés.

L'arbre comportait de nombreux changements de partenaires non commités. Leur état public nécessaire au fonctionnement est sauvegardé au commit **b5ea47c**, avant les changements glace de cette passe. Ce commit est un snapshot d'héritage, pas une attribution de ces travaux à Codex. Il a été construit dans l'index depuis les copies `avant/`, sans remplacer les fichiers de travail. Les fichiers privés `.claude`, réglages Git, prompts et scripts de déploiement n'ont pas été inclus.

Le refus temporaire du contrôle d'autorisation (quota) a été respecté ; la lecture et la préparation ont continué dans l'espace partagé. Après l'heure de réinitialisation annoncée, l'autorisation a de nouveau fonctionné. Aucun contournement ni publication.

## Ce qui a été livré

### FrostDendrites.tsx

- 20 germes répartis sur les quatre bords, générations 0 à 5 : **1260 branches**.
- Racines fuselées : cœur jusqu'à 11 px, volume translucide de 14 px et pointe de 1 px. Halo cyan 24 px, corps prismatique, arête claire, plaquettes latérales et barbules.
- Nœuds hexagonaux à six bras avec trois paires de barbules par bras ; rayons 14, 8, 5 px puis décroissants. Variations déterministes de longueur et faibles irrégularités angulaires pour éviter une grille répétitive.
- Dépôt mat et grain de givre calculés sur un canvas hors écran. Ouverture centrale moins dense. Cette matière évite de conserver seulement des fils colorés.
- Atlas de 24 poses par génération : géométrie, ombres et gradients calculés hors du RAF. La boucle dessine des images préexistantes, à cadence moyenne de 24 i/s. Pas d'objet de géométrie, gradient ou tableau créé dans cette boucle.
- Fin de croissance à 1100 ms ; éclat radial de 280 ms, opacité centrale maximale 0,35 ; fondu de 650 ms après la fin du gel de 1900 ms.
- Canvas toujours monté. Au repos : RAF de veille sans dessin. Onglet masqué : suspension. Préférence réduite au chargement ou à chaud : aucun dessin animé, effacement immédiat. DPR plafonné à 1,5.

### FrostCursorWake.tsx

- Cristaux convexes irréguliers de 5 à 8 sommets, rayons variables ±30 %, facettes intérieures, dégradé blanc/cyan/pétrole et arête spéculaire courbe. Coque convexe calculée une seule fois.
- Sillage fuselé à 15 % ; brume à trois lobes et halo externe. Taille normale plafonnée à 35 px ; exceptions de gerbe de 40–70 px.
- Gerbe de 12–18 petits éclats, 3–4 grosses bouffées et 2 cristaux de 14–20 px à rotation lente. Pool fixe de 96 particules ; physique corrigée par delta temps.
- Atlas de 20 sprites locaux ; aucun fichier image. Pas de RAF lorsqu'il ne reste aucune particule. Pointeur tactile : gerbe au toucher, pas de traînée pendant le défilement. Montage unique et prop lue par ref.

### sound.ts et App.tsx

- Quatre réflexions du souffle après son enveloppe : 0,08 / 0,18 / 0,34 / 0,56 seconde, gains 0,22 / 0,14 / 0,08 / 0,04, panoramiques alternés. Chaînes Delay/Gain/Panner déconnectées après leur queue ; aucun ConvolverNode ni fichier audio.
- Deux voix supplémentaires 996 Hz triangle et 1002 Hz sinus, amplitudes 60 % / 40 % de la résonance de base, convergence vers 999 Hz en 300 ms.
- Nouvel export `playIceCrackHoverSound()`, gain 0,04 au lieu de 0,13. Déclenchement délégué à l'entrée de chaque carte, pas sur chaque enfant ; limitation à 180 ms. Aucun son au survol avant déverrouillage audio par un geste, ni en mode réduit/tactile.
- Tous les exports existants sont conservés. Le son de transition est sorti du state updater React pour éviter son double déclenchement sous StrictMode. Le timer précédent est annulé lors d'une bascule rapide et au démontage.

### Correctifs complémentaires justifiés par la recette

- `index.css` : trois `transform-style: preserve-3d` remplacés par `flat`, conformément à la contrainte de compatibilité backdrop-filter. Aucun autre style modifié dans cette passe.
- `CosmosCanvas.tsx` : correction de trois puissances fractionnaires de valeurs négatives en fin de vie des particules. Le bug produisait une couleur `hsla(... NaN)` et interrompait le dessin. Arrêt/reprise ajoutés pour mouvement réduit à chaud et visibilité de l'onglet. Pas de réécriture du paysage ou de nouvelle scène.

## Vérifications réellement exécutées

- `npm run check` : **0 erreur**.
- `npm test` : **37/37**, 4 fichiers, dernière exécution 969 ms.
- `npm run build` : **0 warning**, **4,49 s**, deux entrées construites. Index JS 26,58 Ko gzip, CSS 14,08 Ko gzip ; chunk commun 120,60 Ko gzip.
- Recette du build sur `http://127.0.0.1:5194` : Chrome 155 Windows headless, **1440×900** et **390×844 tactile**, 16 captures, **0 erreur JavaScript**.
- Temps virtuel figé pendant les captures pour ne pas confondre durée d'animation et temps d'écriture PNG. Croissance à 300/750/1220/1650 ms, puis disparition, 1260 branches dans les deux formats.
- À 1650 ms, pixels du canvas givre dont alpha >16/255 : **70,53 % desktop**, **77,52 % mobile**. Cette mesure inclut le dépôt translucide, pas seulement les filaments ; ce n'est pas une mesure d'occlusion opaque du texte.
- Au repos : compteur d'appels de dessin du givre stable sur 500 ms. Particules de gerbe observées 25 desktop / 22 mobile (les déplacements du pointeur peuvent s'ajouter à la gerbe), sous le plafond de 96 ; pool revenu à zéro.
- Mode réduit activé à chaud, puis double bascule du mode glace : scène nouvelle neutralisée. Givre et sillage toujours montés.
- Audio instrumenté : quatre retards mesurés conformes, voix initiales 996/1002 Hz observées, gain de survol 0,04 observé, absence de redéclenchement en passant au titre de la même carte.
- Captures de gel desktop/mobile et des éclats inspectées : masse et facettes visibles, état stable libéré du givre transitoire. Aucune dépendance ou image importée pour ces effets.

## Limites honnêtes

Pas de test Safari/iPhone physique, de mesure batterie ni de certification universelle 60 fps. L'audio a été contrôlé par son graphe et ses paramètres, sans session d'écoute avec Joanna. Les ombres sont précalculées ; le paysage Cosmos hérité reste plus coûteux que les seuls nouveaux effets.

Les anciens audits Axe/Lighthouse concernent d'autres versions de l'interface et ne certifient pas cette composition. L'ancienne suite E2E complète a encore des sélecteurs liés à la précédente fusion (résultat historique 8/10, sélecteur « Provenance ») ; elle n'a pas été présentée comme passant ici. La recette glace dédiée, les 37 tests métier, le check et le build passent.

## Reprise pour Antigravity / Manus / Codex

1. Lire ce rapport et réserver la prochaine tâche dans `07_COORDINATION/TACHES.md`.
2. L'entrée **`/`** charge App et le mode glace. **`/constellation.html` reste une autre vue historique** ; cette passe ne lui injecte pas le mode glace. Ne pas confondre l'onglet actuellement ouvert et le fichier à modifier.
3. Références consultées : `C:\Users\jawad\Downloads\s\IMG-20250406-WA0081.jpg` et `IMG-20250406-WA0088.jpg`. Inspiration retenue : facettes cyan, masse des cristaux, profondeur froide. Aucun logo, texte ou fichier de ces images n'a été intégré.
4. `avant/` contient les sources de départ. `apres/` contient les six fichiers finaux et la recette. `proposition/` conserve les étapes de fabrication, dont les fichiers `*-next.tsx` : **ne pas recopier aveuglément le premier fichier homonyme de ce dossier**.
5. Pour reproduire : `npm run check`, `npm test`, `npm run build`; lancer un preview libre sur 5194, définir `KAMI_QA_URL=http://127.0.0.1:5194` et `KAMI_QA_OUT` vers un nouveau dossier de preuves, puis `node scripts/recette-glace.mjs`.
6. Aucun sous-agent créé dans cette passe. Travail séquentiel sur les fichiers réservés. Aucun déploiement ou message envoyé à un autre service.

Les anciens fichiers `.work/kami-observatoire` appartiennent à la fusion précédente. Ils ne doivent jamais être recopiés sur App/CSS actuels : ils supprimeraient les ajouts glace des partenaires.

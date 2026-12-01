# Ouvrage #01 — Liquid Glass & Verre Vivant
*Rayonnage : Matières & Lumière · Version `1.0.0` · Statut : `prototype_verifie`*

> **Édition interactive consultable :** ouvrir [`Ouvrage_01_Liquid_Glass.html`](./Ouvrage_01_Liquid_Glass.html) dans un navigateur moderne (bureau ou mobile, hors ligne) pour feuilleter cet ouvrage et manipuler le laboratoire optique en direct.

---

## Distinction épistémique
- **[VÉRIFIÉ]** : code mesuré, équations testées unitairement ou composants exécutés dans `kamicastle-site` / `kamicastle-sauvegarde`.
- **[OBSERVÉ]** : effets, technologies et captures observés dans les vidéos/Reels déjà analysés (secteurs 07 et 11).
- **[HYPOTHÈSE]** : propositions d'application future dans KAMI BÊTA (Genesis IX/X/XI) restant à benchmarker sur téléphone physique.

---

## Chapitre 1 — Pourquoi le simple flou CSS n'est pas du verre `[VÉRIFIÉ]`
Un `backdrop-filter: blur()` applique une convolution gaussienne uniforme : il rend l'arrière-plan illisible sous forme de brume, mais ne dévie aucun rayon lumineux. Comme l'illustre la ressource `res_104` (*« CSS blur isn't glass. This is. »*), l'illusion d'un verre physique ou liquide repose sur trois propriétés :
1. **La réfraction géométrique aux bords** : seul un biseau courbe dévie l'image sous-jacente, tandis que le centre plat reste net pour la lecture.
2. **La réflexion de Fresnel** : les rayons rasants réfléchissent davantage la lumière, d'où un filet lumineux sur l'arête.
3. **La dispersion chromatique** : les longueurs d'onde R, G, B n'ont pas exactement le même indice de réfraction, créant un léger liseré prismatique.

À l'inverse, l'analyse Argon du Reel `De1oC7Wm7op` (*25 signes d'un site « vibecode »*) rappelle qu'abuser du glassmorphism sur des listes de travail nuit à la lisibilité — ce que la règle officielle `DIRECTION_ARTISTIQUE.md` de Kami interdit déjà pour la veille d'offres.

---

## Chapitre 2 — Mathématiques optiques : SDF, Snell-Descartes & Fresnel `[VÉRIFIÉ]`
Dans [`glass-engine.mjs`](./glass-engine.mjs), la lentille est modélisée par une fonction de distance signée d'un rectangle arrondi :

$$\text{sdRoundBox}(p, b, r) = \lVert \max(|p| - b + r, 0) \rVert + \min(\max(q_x, q_y), 0) - r$$

Son gradient analytique $\vec{N}$ reste vertical $(0, 0, 1)$ au centre (zéro déformation du texte) et s'incline progressivement dans la bande de biseau. Chaque rayon incident $\vec{I}$ est dévié selon la **loi de Snell-Descartes** :

$$n_1 \sin\theta_1 = n_2 \sin\theta_2, \qquad \eta = \frac{n_1}{n_2}$$

Et le reflet de bord suit l'**approximation de Schlick** :

$$F(\theta) = F_0 + (1 - F_0)(1 - \cos\theta)^5$$

Pour la dispersion chromatique, on évalue trois décalages d'indice $(\eta_R, \eta_G, \eta_B)$ contrôlés par le curseur de dispersion.

---

## Chapitre 3 — Architecture à 3 Niveaux & Repli Mobile `[VÉRIFIÉ]`
| Niveau | Mécanisme | Coût GPU | Repli / Accessibilité |
|---|---|---|---|
| **Niveau 1** | CSS `backdrop-filter` (`verre-vivant.css`) + biseau 1 px GPU `mask-composite: exclude` (`studio-lighting-bevel.css`) | Minimal | Actif par défaut en `prefers-reduced-motion: reduce` et si WebGL2 absent |
| **Niveau 2** | Lentille Canvas 2D avec normales SDF + réfraction Snell + dispersion RGB | Modéré (zone locale) | Prend le relais si WebGL2 est indisponible |
| **Niveau 3** | Shader WebGL2 GLSL temps réel (`sdRoundBox`, `refract()`, Fresnel Schlick) | Élevé sur grande surface | Restreint à la lentille interactive ; désactivé en mode calme |

---

## Chapitre 4 — Usages réels vérifiés dans le Château Kami `[VÉRIFIÉ]`
- **Dimensions V2 (`kamicastle-site:source/client/src/v2/vivant/verre-vivant.css`)** : densités mesurées pour garantir un contraste >= 4,5:1 selon le ciel (`56 %` cosmos sombre, `68–70 %` sous Sakura lumineux, `72–78 %` en Glace/Nexus).
- **Correctif Chromium (`RECETTE_GLACE_JOA014.md`)** : remplacement de `transform-style: preserve-3d` par `flat` sur les ancêtres afin d'éviter la désactivation silencieuse de `backdrop-filter`.
- **Reflet spéculaire biseauté 1 px (`12_archeologie_nexus/composants_reutilisables/studio-lighting-bevel.css`)** : extrait de `joanna-albert-site.bundle@7a42f20`, anime uniquement `transform: translate3d(...)` sans boucle `RAF` permanente au repos.

---

## Chapitre 5 — Pistes ouvertes & Hypothèses BÊTA `[HYPOTHÈSE]`
- **Lot G05 (Genesis IX — Miroir et Verrière)** : appliquer une lentille Niveau 2/3 uniquement au cadre du *Miroir de Joanna* lors de la transition `Paper <-> Genesis`.
- **Chambre d'Émeraude / Rayonnages** : tester le filtre SVG `feGaussianBlur` + `feColorMatrix` (`res_002`) sur un petit sélecteur de 3 à 5 onglets, en évitant les listes d'annonces.
- **Voronoi 3D Shatter (`res_102`)** : limiter à < 32 éclats sur desktop et basculer en fondu simple sur mobile.

---

## Chapitre 6 — Sources croisées & Déduplication `[VÉRIFIÉ]`
- **Corpus 105 vidéos** : `res_017` (Raytraced 3D glass), `res_104` (CSS blur vs WebGL water/glass), `res_102` (Glass shattering Voronoi), `res_002` (**doublon détecté de `res_003`** — barre liquide dark glass).
- **Corpus 623 Reels Argon** : `76213610093_Dfgw-2iTd-h`, `De16QLgPl9c` (`@code_x_sg`), `DYE08W8TwYW` (HyperFrames), `Dek-M0HxDJM` (HALCYN), `Glisse` (MIT), `De1oC7Wm7op` (anti-patterns vibecode).
- **PR #98 (`BIBLIOTHEQUE_STYLES.md`)** : piste externe `zakisheriff/Liquid-Glass` (à isoler, non installée).
- **Données complètes machine-readable** : [`ouvrage.json`](./ouvrage.json) & [`bibliotheque_index.json`](../../bibliotheque_index.json).

# Bible de jeu & Blockout 3D — *La Chambre des marées*

> **Source :** Extraits ciblés de la session Codex `2026-12-03` (`C:\Users\jawad\Documents\Codex\2026-12-03\ut`) — uniquement les décisions créatives, dimensions de level design et réglages techniques utiles pour reprendre le projet.

---

## 1. Bible de jeu

- **Concept :** Dans une station météo engloutie (*Saint-Lazare · −84 m · Atlantique Nord · 04 / 1987*), une opératrice descend relancer trois balises avant la prochaine marée. Les messages qui répondent sur la radio reprennent la voix des personnes disparues lors du naufrage — et répondent parfois avant qu’elle parle.
- **Ouverture :** Noir, puis voyant rouge au-dessus d’une porte étanche. La radio annonce la date du naufrage comme si c’était ce soir. Le joueur entre dans la salle des pompes avec une lampe presque vide et une carte annotée à la main.
- **Boucle jouable :** Explorer, trouver le fusible de secours, rétablir les balises en accordant trois impulsions sonores (`E`), puis rejoindre la suivante avant que l’eau monte. Courir (`Maj`) accélère mais fait du bruit ; la lampe (`F`) révèle les indices mais attire la menace ; s’accroupir (`C`) ou retenir son souffle (`G`) laisse passer le Veilleur.
- **Menace (*Le Veilleur*) :** Silhouette d’environ **2,35 m**, épaules étroites, jambes longues, couches de cirés lourds (`veilleur-oilskin.png`), visage remplacé par une visière de verre noir fendue. Réagit aux sons et aux reflets de lampe. Quatre clips dans `assets/la-chambre-des-marees.glb` : `veille`, `marche`, `recherche`, `poursuite`.
- **Fins :** Deux choix à l’émetteur final (`1` **TRANSMETTRE** l’archive vers la surface / `2` **COUPER** la dernière balise).

---

## 2. Blockout 3D & Parcours

Station compacte (~**70 × 45 m**, tranche 8–12 min), couloirs 2,4 m de large, plafonds 3,2 m (6 m dans les salles principales) :

```text
Entrée étanche → Galerie des casiers → Salle des pompes → Réfectoire noyé
                      ↑                       ↓
                      └── Raccourci ── Archives / Balise finale
```

1. **Entrée étanche (8 × 10 m)** : sas bas, porte circulaire, hublot sur eau noire.
2. **Galerie des casiers (24 × 3 m)** : répétition de portes métalliques, éclairage d’urgence intermittent (didacticiel bruit/dissimulation).
3. **Salle des pompes (18 × 14 × 6 m)** : trois pompes verticales, passerelle supérieure, bassin central, première balise.
4. **Réfectoire noyé (14 × 12 m)** : tables fixées, eau à mi-mollet, radio incomplète.
5. **Archives (16 × 10 m)** : rayonnages serrés, récupération du fusible.
6. **Balise finale (12 × 12 m)** : chambre circulaire, antenne centrale, montée de la marée, choix final.

---

## 3. Décisions & réglages techniques retenus

- **Pivot pseudo-3D → vraie 3D :** Un prototype initial autonome (`passation/la-chambre-des-marees-pseudo3d.html`, 45,8 Ko) a été remplacé par une scène complète générée par Python dans **Blender 4.5** (`build_scene.py` → `LaChambreDesMarees.blend` + `assets/la-chambre-des-marees.glb` + `assets/colliders.json`).
- **Blender sans `bpy` système :** Le Python système n’embarque pas `bpy` ; régénération impérative via Blender 4.5 (`blender --background --python ./build_scene.py`).
- **Correction matériaux/éclairage :** Lors de la vérification visuelle 3D, les matériaux des casiers et la puissance du spot de lampe torche ont été ajustés pour éviter un panneau brûlé dans le couloir avant ré-export du `.glb`.
- **Dépendances 100 % hors-ligne :** Three.js **`0.187.0`** vendored dans `vendor/` (importmap local dans `index.html`, sans CDN). Manifeste exact archivé dans `_deps/package.json` et `_deps/package-lock.json`.

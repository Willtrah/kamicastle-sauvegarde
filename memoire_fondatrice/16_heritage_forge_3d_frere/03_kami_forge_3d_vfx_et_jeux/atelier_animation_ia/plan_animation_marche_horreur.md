# 🎬 Direction Artistique & Plan de l'Animation de Marche Horror Survival

> [!IMPORTANT]
> L'animation de marche par défaut de Roblox est verticale, raide et joyeuse comme un pantin de dessin animé. Dans un jeu d'horreur en pleine forêt brumeuse traqué par le Locust, la marche doit communiquer la **vulnérabilité**, la **prudence absolue**, la **peur viscérale** et la **stabilisation de la lampe torche**.

---

## 1. À quoi elle doit ressembler (Vision & Anatomie)

```mermaid
flowchart TD
    A["Tête Alerte (-4° à +4°) : Scan du brouillard, rentrée dans les épaules"] --> B["Buste & Torse Incliné (6° à 8° en avant) : Posture défensive voûtée"]
    B --> C["Bras Droit : Fixe & Verrouillé, coude fléchi à 75°, lampe stable vers l'avant"]
    B --> D["Bras Gauche : Semi-fléchi, main prête à parer des branches ou un saut"]
    B --> E["Bassin & Jambes : Foulée feutrée, genoux légèrement fléchis pour amortir le bruit des pas"]
```

### 1.1. Le Torse (Le centre de la tension)
* **Inclinaison vers l'avant (Hunch)** : Incliné de **6° à 8° vers l'avant** en permanence. Le survivant ne marche pas droit ; il se courbe pour faire moins de bruit, réduire sa silhouette et scruter le sol mouillé.
* **Amorti vertical (Bobbing)** : À chaque pas, le torse descend légèrement (**-0.12 stud**) lors de la réception du pied, puis remonte lors de la poussée.
* **Micro-rotation** : Une légère torsion naturelle du tronc de **2° à 3°** opposée au pied qui avance, donnant du poids et de la physicalité.

### 1.2. Le Bras Droit (Le port de la lampe torche)
* **Pas de balancement classique** : Dans un jeu d'horreur, balancer le bras qui tient la lampe fait virevolter le faisceau lumineux de haut en bas, ce qui fatigue les yeux et casse le réalisme.
* **Posture tactique** :
  * Coude replié à environ **70° - 80°**, collé près des côtes.
  * Main droite maintenue haute au niveau du sternum / clavicule.
  * La lampe reste **stabilisée vers l'horizon** : le bras compense légèrement les oscillations du torse pour garder le faisceau droit devant dans la brume.

### 1.3. Le Bras Gauche (Le bras libre défensif)
* **Posture semi-fléchie** : Coude plié à **45°**, avant-bras ramené vers l'avant.
* **Balancement réduit & feutré** : Balancement très court (amplitude de seulement **12° à 15°**, contre 40° sur une marche classique). La main reste prête à repousser un obstacle, des toiles d'araignées ou une branche d'arbre.

### 1.4. La Tête (Le radar de survie)
* **Rentrée dans les épaules** : Légère translation vers le bas pour donner l'impression que le cou est crispé par le froid et la peur.
* **Scan d'ambiance (Paranoïa)** : Pendant que les jambes avancent, la tête effectue un micro-mouvement d'observation :
  * Passe de **0°** à **+4° vers la droite** pendant le premier pas.
  * Revient au centre, puis fait **-4° vers la gauche** au pas suivant.
  * Donne l'illusion vivante que le personnage inspecte l'obscurité entre les troncs d'arbres.

### 1.5. Les Jambes (La foulée furtive)
* **Genoux fléchis** : Jamais de jambes raides tendues à 100%. Les genoux restent fléchis pour absorber les chocs.
* **Déroulé du pied silencieux** : Contact doux du talon, suivi d'un écrasement progressif de la plante. Le pas donne une impression de prudence (comme si le joueur évitait de briser une branche sèche).

---

## 2. Découpage Frame par Frame (Cycle de 1.2 seconde / 36 frames)

Un cycle de marche réaliste se décompose en 4 phases fondamentales :

| Temps (s) | Frame (30 FPS) | Phase | Action des Jambes | Mouvement Torse / Tête | Lampe Torche (Bras Droit) |
|---|---|---|---|---|---|
| **0.00s** | **Frame 0** | **Contact Droit** | Pied droit posé en avant, pied gauche en arrière prêt à décoller | Torse incliné 7° avant, hauteur neutre | Verrouillé en avant, main au sternum |
| **0.30s** | **Frame 9** | **Amorti (Down)** | Pied droit à plat au sol, genou fléchi absorbe le poids | Torse descend de **-0.12 stud**, tête regarde subtilement à droite (+3°) | Absorbe l'amorti pour garder le faisceau horizontal |
| **0.60s** | **Frame 18** | **Contact Gauche** | Pied gauche posé en avant, pied droit en arrière | Torse remonte en hauteur neutre, tête revient au centre (0°) | Lampe stable |
| **0.90s** | **Frame 27** | **Amorti (Down)** | Pied gauche à plat au sol, genou gauche absorbe le poids | Torse descend de **-0.12 stud**, tête regarde subtilement à gauche (-3°) | Lampe stable |
| **1.20s** | **Frame 36** | **Boucle (Loop)** | Identique à la Frame 0 pour une transition 100% invisible | Identique Frame 0 | Identique Frame 0 |

---

## 3. Détails qui font passer l'animation au niveau "Triple A"

1. **Easing (Courbes d'accélération)** :
   * Pas d'interpolation linéaire (`Linear`). Utiliser `Cubic` ou `Quad` (`Out` sur les amortis, `InOut` sur les balancements) pour éviter l'effet robotique.
2. **Délai d'inertie (Follow-through)** :
   * La tête et les bras doivent avoir 1 ou 2 frames de retard sur le mouvement du torse. Cela donne de la masse physique et du naturel à l'avatar.
3. **Respiration lourde intégrée** :
   * Un très léger gonflement du torse au sommet de chaque foulée traduit le souffle court du survivant stressé dans le froid de la nuit.

---

## 4. Deux façons de l'intégrer dans le jeu

* **Option 1 (Automatisée par script Luau)** : Je peux générer directement la `KeyframeSequence` mathématiquement parfaite dans `ReplicatedStorage.HorrorAnimations.WalkAnim` avec tous les angles et easing calculés au millimètre.
* **Option 2 (Manuelle dans l'Animation Editor)** : Vous ouvrez un Dummy R6 dans l'éditeur d'animation de Roblox Studio et vous posez les clés selon le tableau ci-dessus pour ajuster le style à votre goût.

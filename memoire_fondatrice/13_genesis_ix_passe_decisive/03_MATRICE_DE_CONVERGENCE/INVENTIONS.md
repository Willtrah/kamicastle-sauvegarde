# Inventions et premières matérialisations

Les composants nommés ci-dessous ont leurs chemins et SHA dans le [catalogue](../02_PATRIMOINE_REUTILISABLE/CATALOGUE.md). Le manifeste du laboratoire indexe les références visuelles par `res_NNN`. Une référence vidéo peut orienter une matière ou un mouvement sans fournir de code ni de droit de redistribution.

| Convergence | Invention et raison de la fusion | Première matérialisation |
| --- | --- | --- |
| Liquid Glass × réfraction WebGL | **Miroir des quatre encres**. La distorsion révèle la forme suivante de Joanna au point de contact. | Deux silhouettes sur une même ancre et un masque. |
| Cymatique × géométrie procédurale | **Verrière de résonance**. Les lignes immobiles d’une onde dessinent les nervures porteuses du vitrail. | Une cellule de verre issue d’un motif de Chladni, commandée par deux curseurs. |
| Sakuga × animation interactive | **Silence de Dark Kami**. L’hésitation entre deux poses signale à Joanna qu’elle garde la décision. | Une pose d’anticipation, une pose tenue, un geste d’indice annulable. |
| Origami × architecture 3D | **Pli des marées**. Le trajet réussi devient le patron de la passerelle qu’on peut ensuite traverser. | Éprouvette livrée avec le moteur historique, cinq panneaux et un parcours. |
| ASCII × cinématiques | **Théâtre des témoins**. Chaque guide remonte le même événement avec les seuls signes qu’il a vus. | Un travelling en trois plans de glyphes, avec une légende par témoin. |
| Voronoï × dimensions | **Miroir des quatre encres**. Les éclats deviennent les portes de quatre chambres contiguës. | Transition à graine fixe et choix direct par bouton en mode calme. |
| Gravité × exploration | **Pli des marées**. Deux masses donnent au trajet sa courbure ; celle-ci détermine le profil franchissable de la passerelle. | Trajectoire réelle pour le vol, parcours par stations sur son empreinte. |
| Expressions faciales × événements | **Silence de Dark Kami**. Une arrivée, un refus ou un temps d’attente modifie le regard et la posture de deux personnages distincts. | Alimenter les poses de Genesis III avec le journal filtré par témoin. |
| Périphériques × espaces virtuels | **Table des gestes**. La pression du stylet devient l’épaisseur du dessin qui peut se dresser dans la salle. | Entrée Pointer Events locale, exercice de trois poses, double commande clavier/souris. |

## C1 · Le Pli des marées — éprouvette livrée

**Construction.** Le moteur de Genesis V calcule deux attractions adoucies et la collision avec la porte. La projection rééchantillonne la trajectoire par longueur d’arc, prend six points et dessine cinq panneaux contigus. Le journal ne garde que les deux paramètres d’un succès, sa version et sa clé. Au rechargement, recalculer le vol puis la géométrie. Changer le support de dessin ne change pas le résultat.

**Dans la BÊTA.** Brancher `simuler` directement depuis le moteur déjà utilisé par la Serre. En 3D, construire deux sommets par bord de panneau, réunir les paires en triangles et placer une charnière à chaque station. Le ruban vu de dessus reprend le profil du tracé. Vérifier la correspondance entre plan et maillage en comparant les six points et les cinq connexions. Le prototype fourni couvre la projection 2D et la marche par stations. Le maillage Three appartient à la fiche G03.

## C2 · Miroir des quatre encres — proposition

**Architecture.** Un moteur de passage conserve l’ancre, le personnage et le guide. Un masque de verre agit devant les deux représentations Paper et Genesis. Pour le premier essai, rendre uniquement les deux silhouettes dans une petite cible, puis appliquer `uv' = clamp(uv + k × normale.xy × masque, 0, 1)`. Éviter de lire la texture en cours d’écriture. Un second mode transforme la surface en éclats à partir de 12 germes stables. Attribuer chaque point au germe le plus proche, préserver les cellules adjacentes, faire pivoter chacune autour de sa charnière. La sélection d’une dimension reste un vrai contrôle HTML.

**Prélèvement et épreuve.** Prendre l’interface de la réglette, la charte du secteur 10, le projecteur d’Émeraude et les repères 104 et 102. Commencer par deux encres, une seule porte et un fondu court. Le passage est réussi quand Joanna arrive sur la bonne ancre, que revenir conserve sa position et qu’un contexte graphique perdu permet encore la traversée par le plan.

## C3 · Verrière de résonance — proposition

**Architecture.** Construire une grille normalisée 32 × 32. Évaluer `f = cos(mπx)cos(nπy) − cos(nπx)cos(mπy)` avec deux modes distincts. Extraire le contour de niveau zéro par marching squares, interpoler les coupures d’arête puis extruder les segments en baguettes de papier. Mettre en cache le motif pour chaque paire ; changer seulement l’amplitude de la lumière pendant une note. L’option sonore lit l’énergie du son synthétisé localement, sans microphone.

**Prélèvement et épreuve.** Utiliser la fiche de cymatique du secteur 07 (repères 066/068), le matériau de papier et les anneaux d’Émeraude. Matérialiser une seule fenêtre en SVG avec un bouton « Accorder ». La récurrence du même couple de modes doit redonner les mêmes nervures, y compris sans audio. Passage Three une fois la silhouette validée.

## C4 · Le silence de Dark Kami — proposition

**Architecture.** Une table `(type de fait, témoin, phase) → regard, pose, durée, texte` alimente le visage existant. PK avance et se penche vers un objet nouveau. DK reste un pas en arrière, observe le point d’impact puis lève un sourcil avant de proposer une correction. Dessiner le mouvement sur une feuille de 24 cases/s, tenir certaines poses deux cases. Horodater la simulation à sa cadence propre. L’interruption du geste replace le personnage en pose neutre et annule toute parole en file.

**Prélèvement et épreuve.** Lire `Visage.tsx`, `decisions.ts`, la bible Dark, `Chronique.pour` et les ressources 010/012. Commencer par un échec orbital, un refus d’aide et un succès. Le guide absent ignore l’événement ; un refus n’entraîne pas une nouvelle sollicitation. Une capture en pose fixe doit suffire à distinguer l’intention des deux guides.

## C5 · Théâtre des témoins — proposition

**Architecture.** À partir des faits visibles pour le témoin choisi, produire trois plans (départ, inflexion, arrivée). Échantillonner les points de la plaque avec le code de glyphes Fable ; choisir le caractère par luminance et normale. Une graine issue de la clé du fait stabilise l’échantillonnage. La narration dépend du témoin, la trajectoire reste identique. Sous mouvement réduit, trois vignettes fixes et une légende constituent le montage. Sur petit écran, plafonner la grille et espacer les colonnes.

**Prélèvement et épreuve.** Rampe et atlas de `glyphes.ts`, `art.py` de la forge, `Chronique.pour`, repères 103 et 105. Commencer par une seule projection de trois secondes avec bouton Passer. Aucune phrase ne doit attribuer à PK un calcul privé de DK. La légende continue de transmettre l’action avec les glyphes masqués.

## C6 · Table des gestes — proposition

**Architecture.** Une surface HTML reçoit un trait volontaire. Normaliser coordonnées et pression dans le rectangle de la table ; traiter les événements groupés quand disponibles, rééchantillonner par distance, lisser avec une moyenne glissante courte. Une souris reçoit une épaisseur réglable, le clavier pose et déplace trois points. Un bouton « Matérialiser » fabrique un ruban local ; la profondeur du pli dérive de la pression médiane bornée. Pointer cancel et perte de focus abandonnent le trait en cours.

**Prélèvement et épreuve.** Relier Table lumineuse, pivots du pantin et format des défis de la PR 123 à une offre synthétique. Reconstituer un geste métier précis, par exemple contact, passage, réception d’une hirondelle sur trois poses. Sauver un dessin local seulement sur demande. La simulation professionnelle commence avec un poste d’animation fictif et un résultat exportable. Relever sur tablette réelle le délai entre événement et peinture ; les ponts matériels natifs restent un chantier ultérieur.

## Connaissances qui justifient une recherche complémentaire

| Décision bloquée | Preuve minimale suffisante | Chemin de repli |
| --- | --- | --- |
| Courbure et intensité du miroir | Une bande temporelle 104 et un rendu du matériau sur le profil visé ; contrôler les droits du matériau à incorporer. | Masque SVG original et deux poses. |
| Timing de la réaction de DK | Une référence 010 ou 012 et une validation artistique des poses. | Three/React conservent une pose et du texte. |
| Réalisme d’un lieu de travail | Sources datées et autorisées pour cette pièce et ce poste. | Signaler « atelier pédagogique fictif ». |
| Pression et latence | Essai physique avec le modèle de tablette réellement disponible. | Souris, clavier et épaisseur réglable. |

Les JSON et les planches d’Argon suffisent pour choisir ces échantillons ; l’analyse écrite des autres vidéos ne conditionne aucun lot.

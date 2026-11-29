# Un château qui se souvient des gestes de Joanna

La première transformation tient dans un parcours. Depuis l’Observatoire du château de Claude, Joanna choisit un cap et lance une graine. Si son vol traverse la porte, le trajet devient le patron d’une passerelle en papier. Elle peut parcourir cette aile, entendre un commentaire différent de chaque guide et la conserver sur son appareil. L’offre qu’elle consultait reste accessible au retour.

## Architecture proposée

```mermaid
flowchart TD
  A["Accueil et réglette existants"] --> H["Hôte de salle BÊTA"]
  H --> C["Commandes de Joanna"]
  B["Stylet, souris ou clavier"] --> C
  C --> S["Simulation et règles de salle"]
  S --> J["Faits validés et témoins"]
  J --> P["Projection du château"]
  J --> K["Expressions des deux Kami"]
  P --> V["Vue Three.js"]
  P --> D["Plan SVG ou HTML"]
  L["Registre du Livre"] --> H
```

| Frontière | Contrat à construire | Point de raccord et défaillance prévue |
| --- | --- | --- |
| Hôte de salle | Une salle reçoit `mount(element, {signal, retour, publierFait, qualite})` et rend `dispose()`. Monter seulement une salle et une horloge. | À placer dans `source/client/src/beta/exploration/HoteSalle.tsx` (nouveau), appelé par le panneau Observatoire. Au retour, restaurer le focus sur l’invitation et le hash utile. Arrêter RAF, audio, événements, géométries et matériaux. |
| Commandes | `orienter(angle,force)`, `lancer()`, `interagir(id)`, `sortir()`. Le pointeur, le clavier et les boutons émettent ces mêmes intentions. | La réglette et le plan ont des contrôles HTML. Ignorer les commandes de scène lorsque le focus est dans les outils métier. Les ressources privées passent par leur route autorisée. |
| Simulation | Une règle pure décide du résultat. Marées garde sa propre unité et son pas de 1/60 s. La Galerie garde `Parcours.avancer`, la Chambre garde `tourner`. | Adapter à la frontière de chaque pièce. Une distance en coordonnées de carte ne devient jamais implicitement un mètre Three ou Godot. Les coordonnées locales du plan des marées sont 880 × 366 ; le pli est reconstruit en unités normalisées. |
| Projection | Un accomplissement fournit une clé stable, un auteur, une source et les paramètres vérifiables. Le réducteur matérialise une aile par clé. | Première clé `observatoire/passerelle` dans le composant livré. Un nouvel essai ne crée pas de doublon. Les fonctions d’emploi restent accessibles avant le premier succès. |
| Mémoire | État de session d’abord. Persistance locale sur choix, format et version explicites, entrées bornées ; reconstitution depuis un événement validé. | Préserver `kami.genesis3.*`, `kami.marees` (format d’export) et le journal de Serre. Les adaptateurs lisent des événements métier précis ; ils ne recopient pas les conversations ni les anciennes clés. Une archive future ou illisible conserve ses octets jusqu’à une décision explicite. |
| Habitants | Le témoin et la phase déterminent une intention de pose et une réplique. PK propose, DK mesure et explique, Joanna décide. | Réemployer `Visage`, ses poses existantes, la pause de `Liaison` et les règles de `Chronique.pour`. Une absence prolongée propose une seule interaction facultative ; relancer uniquement après un geste pertinent. |
| Rendu | Même état pour plan fixe, SVG interactif et Three chargé à la demande. Un rendu Three au maximum. | Renderer et contrôles dans la salle ; en cas de perte de contexte, conserver sélection et progression et basculer vers le plan. Mouvement réduit → images clés fixes, texte et retour immédiat. Les six portes de Claude gardent leur réglette. |
| Provenance et droits | Toute pièce a un ID, un commit de source, un auteur, un statut d’intégration et une preuve visible. | Le registre du Panthéon se lit hors ligne. Les photos privées de Joanna restent dans le secteur 10. Les rendus d’atelier sont choisis au cas par cas. |

### Quatre incarnations, une continuité

| Incarnation | Representation et geste | Continuité à conserver |
| --- | --- | --- |
| Paper | Silhouette en papier découpé, pivots de Pose clé, pose tenue sur deux. Elle touche le pli et suit ses charnières. | Ancre de pieds et signe distinctif de la charte, même sur le plan fixe. |
| Genesis | GLB animé de la Galerie comme rig de départ. Marche, course et repos se distinguent sur les stations. | Point d’arrivée projeté sur une zone libre ; vérifier échelle, axe avant et silhouette avec les concepts privés. |
| Nexus | Le tracé cymatique et les glyphes entourent l’avatar. Une pulsation reste visible sans son. | Les particules lisent le même squelette ou la même silhouette 2D. La lisibilité de Joanna prime lors du passage de dimension. |
| Original | Portrait ou pose de référence pour l’exercice d’animation, tel que défini par la charte. | Dans la BÊTA, l’utiliser comme forme d’exercice. La modification du site ORIGINAL relève de Renaissance. |

Lors d’un passage de miroir, conserver un tuple `{salle, ancre, orientation, forme, guide}`. Charger le nouveau rendu, vérifier son ancre et transférer le contrôle en fin de transition. Si le chargement échoue, garder l’ancienne salle et offrir le plan. Le dossier de Galerie utilise un GLB existant qui requiert encore la validation artistique de Joanna.

### Mémoire et évolution

| Fait émis | Preuve et témoins | Effet autorisé |
| --- | --- | --- |
| Vol terminé | `simuler(angle, force).fin` ; Joanna et les guides présents | Fermer le vol et proposer un indice ou une matérialisation. |
| Passerelle forgée | Le moteur recalcule une arrivée à la porte ; clé de réalisation stable | Projeter les plis et rendre la passerelle parcourable. Conserver le premier patron validé jusqu’à l’oubli volontaire. |
| Exercice terminé | Exercice identifié, trois poses ou livrable local confirmé par Joanna | Accrocher l’œuvre avec son accord. Une salle d’emploi reste libre d’accès. |
| Idée ou prototype | Proposition, auteur et lien de preuve | Semer une graine au Jardin. La promotion `idée → prototype → vérifié → intégré` exige un artefact et une revue. |

Pour les salles ultérieures, utiliser un enregistrement par accomplissement, et une transaction locale pour les ensembles de plusieurs actions. Un historique d’essais peut être borné indépendamment des accomplissements. Le démarrage d’une nouvelle version doit continuer de lire les formats précédents ou proposer leur export. Les deux comptes Google ne partagent aucune mémoire de navigateur implicitement.

### Ordre du Livre magique

Commencer par un registre de preuves en lecture seule (Panthéon), puis le geste local du Nexus Bridge, puis un exercice VirtuoSimulator relié à une offre de démonstration. Le futur de l’annonce est un scénario pédagogique. Le Jardin conserve les idées en attente, la Chambre de l’impossible accueille des expériences isolées et la métamorphose reflète seulement les réalisations choisies par Joanna. Genesis Zero et Civilization peuvent recevoir les mêmes références de création quand un contrat concret sera disponible.

### Cibles de recette proposées

Mesurer sur une largeur de 390 px et sur bureau. La première entrée ne télécharge aucun actif de la salle avant le clic. Pour la première salle enrichie, viser 30 images/s sur l’appareil de référence et un budget additionnel transféré de 1,5 Mio maximum pour sa première vue ; ces valeurs sont des cibles de conception à mesurer. Si le rendu manque le budget, réduire résolution et particules, puis proposer le plan. Vérifier les six portes, le retour vers l’Original, le focus, le zoom, les médias arrêtés en arrière-plan et le nombre de contextes après trois entrées/sorties.

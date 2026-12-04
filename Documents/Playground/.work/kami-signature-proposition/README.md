# Proposition — signature Kami en papier

Fichiers autonomes destinés à `source/client/src/components/` : `SignatureKami.tsx` et `signature-kami.css`. Aucun fichier du dépôt actif modifié.

```tsx
import { SignatureKami } from './components/SignatureKami';
<SignatureKami poseCle={pertinentes > 0} />
// Copie secondaire, toujours fixe :
<SignatureKami poseCle={pertinentes > 0} animation={false} className="marque-secondaire" />
```

Une seule instance animée visible est recommandée. La signature ne remplace ni `Kami.tsx`, ni la planète, ni l’astrolabe. Elle peut remplacer le petit dessin dans le lien de marque du menu ou accompagner la marque de l’en-tête. Le lien parent garde son comportement et son nom accessible ; le SVG lui-même est une image nommée « Kami », sans focus ni faux bouton.

- Lettres originales dessinées en paths SVG, aucune police ni ressource externe.
- Pièces séparées, pivots en coordonnées viewBox, attaches kraft, deux poses finales liées à `poseCle`.
- 24 poses sur 2 secondes (12 i/s), sans délai cumulé ni boucle. Toute touche ou tout pointerdown termine la séquence sans empêcher le geste demandé. Page cachée ou mouvement réduit activé à chaud : pose finale immédiate.
- Clé locale `kami-signature-papier-v1`, date locale. Le ref de réservation évite que StrictMode annule le premier passage en relisant sa propre clé. Stockage indisponible : un passage par instance.
- Les couleurs proviennent des jetons ; vérifier le résultat dans les six palettes, papier clair et dimensions. Les règles globales `.nav-brand svg` peuvent devoir être précisées par l’intégrateur si elles imposent une taille.

Validation effectuée ici : relecture statique des deux fichiers et de leurs contraintes ; transpilation TypeScript TSX (`transpileModule`, ES2022 / React JSX), zéro diagnostic syntaxique. Ce contrôle ne remplace pas le contrôle des types du projet. À faire par l’intégrateur : `npm run check`, inspection à 390/1440 px, vérification de l’animation lors d’un jour neuf puis d’un rechargement, geste d’arrêt, reduced-motion à chaud.

Choix : pas de paillettes ou de motif supplémentaire autour du mot. La matière et l’articulation suffisent ; l’astrolabe reste la grande scène.

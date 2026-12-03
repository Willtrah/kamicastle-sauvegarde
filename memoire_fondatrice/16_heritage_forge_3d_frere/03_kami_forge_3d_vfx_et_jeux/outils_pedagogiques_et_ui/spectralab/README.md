# SpectraLab — L'Application Ultime pour Apprendre l'Analyse Spectrale

**SpectraLab** est une application web éducative immersive, scientifiquement rigoureuse et ultra-moderne dédiée à l'apprentissage intensif de l'analyse spectrale des ondes lumineuses en **Physique-Chimie (Lycée : 2nde, 1ère et Terminale Spécialité)**.

Conçue selon la démarche d'investigation scientifique :
> **Je découvre → Je comprends → Je manipule → Je m'entraîne → Je vérifie que je sais faire.**

---

## 🌟 Points Forts & Fonctionnalités Clés

### 🎨 1. Design & Direction Artistique
- **Palette chromatique spatiale** : Fond bleu nuit profond (`#080D1B`), lueurs spectrales réactives, accents cyan, pourpre et bleu électrique.
- **Ruban spectral interactif** : Canvas temps réel en arrière-plan réagissant aux mouvements.
- **Glassmorphism & typographie scientifique** : Typographies *Inter* et *JetBrains Mono*, badges lumineux, contrastes vérifiés et compatibilité mobile/tablette/bureau.
- **Avertissement de rigueur optique** : Précision explicite sur l'approximation RGB trichrome par rapport aux radiations monochromatiques pures.

---

### ⏱️ 2. Le Parcours Intensif de 30 Minutes (6 Modules Chronométrés)

1. **Module 1 — Comprendre la lumière (0 à 5 min)** :
   - Dualité onde-corpuscule, longueur d'onde $\lambda$, fréquence $f$ ($\nu$), célérité $c \approx 2{,}998 \times 10^8 \text{ m}\cdot\text{s}^{-1}$.
   - Domaine visible (380 à 780 nm), infrarouge et ultraviolet.
   - **Simulateur d'onde en temps réel** : curseur $\lambda$, calcul dynamique de $f$ (THz/Hz) et $E$ (J/eV), bouton « Ralenti pédagogique », conversions automatiques $\text{nm} \leftrightarrow \mu\text{m} \leftrightarrow \text{m}$.
   - 3 questions interactives d'auto-évaluation immédiate.

2. **Module 2 — Comprendre les spectres (5 à 10 min)** :
   - Distinction nette entre spectre continu d'origine thermique, spectre de raies d'émission et spectre de raies d'absorption.
   - Lois de Kirchhoff de la spectroscopie.
   - **Spectroscope virtuel** : 5 sources (lampe à incandescence, tube à décharge H, vapeur de Sodium Na, tube Néon Ne, lumière blanche traversant un gaz froid absorbant).
   - Zoom haute résolution pour séparer le fameux doublet jaune du Sodium (589,0 nm & 589,6 nm).
   - Mode comparaison côte à côte de deux spectres pour observer la coïncidence émission/absorption.

3. **Module 3 — Identifier les éléments chimiques (10 à 15 min)** :
   - Quantification de l'énergie atomique et « code-barres » unique des atomes.
   - **Mini-jeu : Détective Spectral** :
     - *Niveau 1* : Échantillon pur (Hydrogène, série de Balmer).
     - *Niveau 2* : Éclairage urbain (Sodium pur).
     - *Niveau 3* : Gaz solaire historique de Janssen & Lockyer (Hélium).
     - *Niveau 4* : Mélange de deux éléments dans une nébuleuse stellaire (H + He).
     - *Niveau 5* : Analyse avec incertitude expérimentale de $\pm 1{,}5\text{ nm}$ (Mercure).
   - Bibliothèque de spectres étalons superposables et explications détaillées de chaque erreur.

4. **Module 4 — Calculs & Méthodes (15 à 20 min)** :
   - **Calculateur photonique interactif** : bascule entre $\lambda$, $f$ et $E$ (eV/J).
   - **Développement rédigé type bac en 6 étapes** :
     1. Formules littérales
     2. Inventaire des données physiques
     3. Conversions d'unités indispensables
     4. Remplacement numérique
     5. Calcul brut
     6. Résultat avec chiffres significatifs et unités S.I.
   - Exercices numériques d'entraînement avec tolérance d'arrondi et indices progressifs.

5. **Module 5 — Expériences Virtuelles (20 à 25 min)** :
   - **Expérience A : Le prisme de Newton** : Réfraction de Snell-Descartes à l'entrée et à la sortie, formule de dispersion de Cauchy $n(\lambda) = A + B/\lambda^2$, déviation supérieure du violet par rapport au rouge.
   - **Expérience B : Diagramme de Bohr & Transitions quantiques** : Niveaux d'énergie de l'hydrogène de $n=1$ à $n=6$, saut de l'électron, émission/absorption d'un photon $\gamma(h\nu)$, identification des séries (Lyman, Balmer, Paschen) et coïncidence avec les raies visibles ($H_\alpha, H_\beta, H_\gamma, H_\delta$).
   - **Expérience C : Spectre d'une étoile** : Analyse de la photosphère du Soleil (raies de Fraunhofer), de Véga et de Rigel, identification des éléments atmosphériques (H, He, Na, Ca).

6. **Module 6 — Contrôle Final & Diagnostic (25 à 30 min)** :
   - 10 questions progressives couvrant l'ensemble des compétences.
   - Bilan complet avec note sur 20 et pourcentage de réussite.
   - Diagnostic par compétence (Ondulatoire, Spectres, Quantique, Calculs, Astrophysique).
   - Bouton **« Refaire uniquement mes erreurs »** pour un apprentissage sans échec.

---

### 🧠 3. Tuteur Pédagogique Intelligent : SpectraCoach
- Assistant pédagogique local intégré (sans dépendance d'API externe).
- Analogies visuelles intuitives (l'escalier vs la rampe pour la quantification, le code-barres pour les spectres, le piano pour les fréquences).
- Boutons d'accès rapide : « Explique plus simplement », « Différence émission/absorption », « Réussir mes conversions », « Question piège », « Raisonnement énergie ».
- Questions flash d'application avec solutions pas à pas.

---

### 📚 4. Bibliothèque Complète & Révision Illimitée
- **4 Fiches de cours synthétiques** avec conseils de l'examinateur pour le bac.
- **Formulaire officiel baccalauréat** avec mise en garde sur les pièges fréquents.
- **Glossaire scientifique interactif** avec moteur de recherche en temps réel.
- **Approfondissements avancés** :
  - *Loi de déplacement de Wien* ($\lambda_{\max} \cdot T = 2{,}898 \times 10^{-3}\text{ m}\cdot\text{K}$) avec courbe de corps noir de Planck interactive.
  - *Effet Doppler-Fizeau & Redshift* ($z = \Delta\lambda/\lambda_0$) illustrant l'éloignement des galaxies et l'expansion de l'Univers.

---

### 🎮 5. Gamification & Progression
- Compteur de points d'expérience (**XP**) et 6 niveaux de maîtrise scientifique.
- 9 badges scientifiques débloquables (*Maître des Ondes, Détective Quantique, Physicien de Laboratoire, Lauréat du Baccalauréat, etc.*).
- Chronomètre de 30 minutes avec alertes visuelles.
- Sauvegarde automatique locale via `localStorage`.

---

## 🛠️ Stack Technique

- **Framework** : React 19 + TypeScript (typage strict).
- **Style** : Tailwind CSS v4 avec design system dark/neon glassmorphism.
- **Rendu graphique** : HTML5 Canvas & SVG pour les ondes, spectres, prismes et diagrammes de niveaux.
- **Icônes** : Lucide React.
- **Célébration** : Canvas Confetti.
- **Données scientifiques** : Constantes CODATA et longueurs d'onde de référence certifiées par le **NIST**.

---

## 🚀 Lancement & Installation

```bash
# Cloner ou naviguer dans le dossier
cd spectralab

# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev

# Compiler pour la production
npm run build

# Prévisualiser la version de production
npm run preview
```

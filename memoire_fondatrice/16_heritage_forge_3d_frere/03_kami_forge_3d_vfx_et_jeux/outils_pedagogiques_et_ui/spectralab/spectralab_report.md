# SpectraLab — Synthèse Technique et Pédagogique

SpectraLab est une application web éducative d'analyse spectrale des ondes lumineuses, développée en React 19, TypeScript et Tailwind CSS.

---

## 🏗️ Architecture Globale de l'Application

```
D:\spectralab\
├── src/
│   ├── types/
│   │   └── physics.ts                # Types stricts (SpectralLine, ChemicalElement, Question, StepByStepCalculation)
│   ├── utils/
│   │   └── physics.ts                # Algorithme Dan Bruton (CIE 1931), constantes CODATA, transitions de Bohr
│   ├── data/
│   │   ├── elements.ts               # Données de raies NIST (H, He, Na, Ne, Hg, Ca) et sources lumineuses
│   │   ├── questions.ts              # Banques de questions (Modules 1, 2, 4 et Contrôle Final de 10 questions)
│   │   ├── detectiveCases.ts         # 5 affaires progressives du mini-jeu Détective Spectral
│   │   ├── courseContent.ts          # Fiches de cours, formulaire Bac officiel et glossaire scientifique
│   │   ├── tutorKnowledge.ts         # Base de connaissances pédagogique et analogies de SpectraCoach
│   │   └── badges.ts                 # 9 trophées et badges scientifiques débloquables
│   ├── context/
│   │   └── UserProgressContext.tsx   # Gamification, XP, niveaux, chronomètre 30 min, erreurs et LocalStorage
│   ├── components/
│   │   ├── common/
│   │   │   ├── Header.tsx            # Navigation, chronomètre interactif, jauge XP, boutons tuteur et badges
│   │   │   ├── Footer.tsx            # Avertissements scientifiques, sources NIST et réinitialisation
│   │   │   ├── SpectrumBar.tsx       # Composant Canvas haute performance pour spectres continus, émission et absorption
│   │   │   └── BadgeModal.tsx        # Galerie des badges et critères de déblocage
│   │   ├── home/
│   │   │   └── HeroSection.tsx       # Accueil immersif avec ruban spectral animé et accès rapide aux 6 modules
│   │   ├── simulations/
│   │   │   ├── WaveSimulatorCanvas.tsx      # Simulation de l'onde lumineuse en temps réel avec mode ralenti
│   │   │   ├── SpectroscopeSimulator.tsx    # Spectroscope virtuel avec zoom haute résolution et comparaison
│   │   │   ├── PrismSimulation.tsx          # Expérience A : Dispersion par prisme (Snell-Descartes & Cauchy)
│   │   │   ├── BohrTransitionsSimulation.tsx# Expérience B : Diagramme de Bohr et émission/absorption de photons
│   │   │   ├── StellarSpectraSimulation.tsx # Expérience C : Raies de Fraunhofer et composition stellaire
│   │   │   ├── BlackbodyWienSimulation.tsx  # Approfondissement : Loi de Wien & rayonnement de Planck
│   │   │   └── DopplerShiftSimulation.tsx   # Approfondissement : Effet Doppler-Fizeau & redshift cosmologique
│   │   ├── modules/
│   │   │   ├── ModuleSelector.tsx           # Onglets de navigation des 6 modules chronométrés
│   │   │   ├── Module1LightWave.tsx         # Module 1 : Onde, célérité, visible et conversions
│   │   │   ├── Module2SpectraTypes.tsx      # Module 2 : Continu, émission, absorption et Kirchhoff
│   │   │   ├── Module3Detective.tsx         # Module 3 : Mini-jeu d'investigation criminelle et astronomique
│   │   │   ├── Module4Calculator.tsx        # Module 4 : Calculateur en 6 étapes et exercices d'entraînement
│   │   │   ├── Module5VirtualLab.tsx        # Module 5 : Les 3 bancs d'optique expérimentale
│   │   │   └── Module6FinalExam.tsx         # Module 6 : Contrôle final, note /20 et diagnostic personnalisé
│   │   ├── detective/
│   │   │   └── SpectralDetectiveGame.tsx    # Interface d'enquête forensique et spectres étalons
│   │   ├── calculator/
│   │   │   └── QuantumCalculator.tsx        # Calculateur photonique interactif et conversion automatique
│   │   ├── library/
│   │   │   └── CourseLibrary.tsx            # Bibliothèque de cours, formulaire bac, glossaire et approfondissements
│   │   └── tutor/
│   │       └── SpectraCoachModal.tsx        # Tuteur intelligent local avec analogies et explications simplifiées
│   ├── App.tsx                              # Coquille principale, routage d'état et modales
│   └── index.css                            # Palette bleu nuit (#080D1B) et styling glassmorphism
```

---

## 🔬 Validation Rigoureuse des Données Scientifiques

| Élément | Raies spectrales NIST visibles clés | Origine physique & application |
| :--- | :--- | :--- |
| **Hydrogène (H)** | 656,3 nm ($H_\alpha$), 486,1 nm ($H_\beta$), 434,0 nm ($H_\gamma$), 410,2 nm ($H_\delta$) | Série de Balmer ($n \to 2$). Gaz le plus abondant de l'Univers. |
| **Sodium (Na)** | 589,0 nm ($D_2$) et 589,6 nm ($D_1$) | Doublet jaune emblématique. Anciens éclairages publics et raies de Fraunhofer solaires. |
| **Hélium (He)** | 587,6 nm ($D_3$), 501,6 nm, 447,1 nm, 667,8 nm | Découvert dans la couronne solaire en 1868 avant d'être isolé sur Terre. |
| **Néon (Ne)** | Forêt dense de 585 à 660 nm | Lueur orangée vive des enseignes lumineuses à décharge. |
| **Mercure (Hg)** | 404,7 nm, 435,8 nm, 546,1 nm, doublet 577,0 / 579,1 nm | Étalon historique de longueur d'onde et tubes fluorescents. |
| **Calcium (Ca)** | Raies H (396,8 nm) et K (393,4 nm) | Raies sombres majeures du spectre solaire. |

---

## 🎯 Conformité avec les Exigences Pédagogiques

1. **Parcours 30 minutes minuté** : Découpé en tranches régulières de 5 minutes avec chrono persistant.
2. **Double mode d'apprentissage** : Parcours intensif structuré + Bibliothèque libre sans limite de temps.
3. **SpectraCoach autonome** : IA pédagogique locale sans dépendance API externe, avec analogies concrètes (escalier quantique, code-barres universel).
4. **Rédaction en 6 étapes type Baccalauréat** : Formule $\to$ Données $\to$ Conversions $\to$ Substitution $\to$ Calcul brut $\to$ Résultat final avec chiffres significatifs.
5. **Erreurs formatrices** : Le bouton « Refaire uniquement mes erreurs » permet une remédiation ciblée jusqu'à la note parfaite.

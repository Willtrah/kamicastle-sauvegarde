# Prompt de passation — Site Joanna Albert (kamicastle.art)

Copie-colle ce prompt dans Claude.ai pour continuer le travail sur le site.

---

## CONTEXTE

Tu travailles sur le site portfolio de **Joanna Albert**, animatrice 2D (cut-out, layout, vidéo mapping).  
Site live : **https://kamicastle.art/** (alias : https://jaune.lol/)

Le dossier du projet est sur mon PC :  
`C:\Users\jawad\Documents\joanna-albert-site\`

C'est un **repo Git** (branche `main`, remote GitHub user `Jotarokujo749`).

---

## STACK TECHNIQUE

| Élément | Détail |
|---------|--------|
| Framework | React 18 + TypeScript + Vite 7 |
| CSS | CSS pur (index.css ~3500 lignes), polices Space Grotesk + Instrument Serif |
| Canvas | API Canvas 2D native (pas de lib externe) |
| Node | 20+ |
| Build | `npm run build` → génère `dist/` |
| Deploy | FTP via `bash scripts/deploy_ftp.sh "Kamifraise"` |

---

## HÉBERGEMENT

| Paramètre | Valeur |
|-----------|--------|
| Serveur | server702.web-hosting.com |
| cPanel user | jaunbxbm |
| cPanel API token | AZE5J5NOE6TEPS4Q0FQDJE5QLR8YT5IT |
| Racine publique | /home/jaunbxbm/public_html |
| FTP host | ftp.jaune.lol |
| FTP user | jaunbxbm |
| FTP pass | Kamifraise |
| FTP port | 21 (FTPS explicite) |
| Domaines | kamicastle.art + www.kamicastle.art + jaune.lol |
| SSL | Let's Encrypt via cPanel API, valide jusqu'au 16 jan 2027 |

**Commandes build + deploy :**
```bash
cd C:\Users\jawad\Documents\joanna-albert-site
npm run build
bash scripts/deploy_ftp.sh "Kamifraise"
```

---

## ARCHITECTURE DU PROJET

```
joanna-albert-site/
├── client/
│   ├── src/
│   │   ├── App.tsx              # Racine React : routing, état global, onglets
│   │   ├── index.css            # Tout le CSS (~3500 lignes)
│   │   ├── components/
│   │   │   ├── Hologramme999.tsx  # Widget hologramme Nexus (canvas + contrôles fusion)
│   │   │   ├── NexusCanvas.tsx    # Canvas plein-écran mode Nexus
│   │   │   ├── Kami.tsx           # Composant boussole HUD + sélecteur de poses
│   │   │   ├── DaySheet.tsx       # Fiche journalière d'offres
│   │   │   └── ...
│   │   └── utils/
│   │       └── sound.ts           # Sons holographiques (Web Audio API)
│   └── public/
│       └── data/
│           ├── offres.json          # 12 vraies annonces d'animation
│           └── sources_status.json
├── shared/
│   └── types.ts                 # Types TypeScript partagés (OffreAnalysee, Specialite…)
├── dist/                        # Build Vite → uploadé sur le serveur
├── scripts/
│   └── deploy_ftp.sh            # Script FTP (curl --ftp-ssl --insecure)
└── docs/
    └── PROMPT_MANUS_KAMICASTLE.md  # Instructions déploiement Namecheap
```

---

## FONCTIONNALITÉS ACTUELLES

### Page principale (`/`)
- **Onglet Observatoire** : grille d'offres d'animation filtrables par spécialité
- **Onglet Nexus** : mode holographique immersif avec canvas 2D
  - `Hologramme999.tsx` : vortex de rayons, cubes quantiques, anneaux de résonance
  - Boutons **− FUSION** et **FUSION +** : maintien pour augmentation exponentielle (0.2 × e^{0.5t} Hz/s)
  - Fusion sans plafond : Normal → Surcharge → Critique → Brèche → Singularité → Éternité Noire (2000+) → Transcendance (5000+) → Omega Terminal (9999+)
  - Clic sur le canvas = impulsion de fusion + anneau visuel
  - Nœuds orbitaux (canvas, apparaissent à fusion > 200%)
  - Effet global : le niveau de fusion change la couleur/animation de tout le site via `data-fusion-level` et `--nexus-fusion`
- **Boussole HUD** (`Kami.tsx`) : compass tactique N/E/S/W, bearing, target lock
- **NexusCanvas** : fond de matrice digital rain (katakana + hex), hélice ADN, cubes

### Page constellation (`/constellation`)
- Visualisation constellation des compétences de Joanna

---

## DONNÉES

`client/public/data/offres.json` — 12 vraies annonces d'animation :
- Spécialités : `cut-out-2d`, `layout-posing`, `video-mapping`
- Champs : `id`, `titre`, `entreprise`, `lieu`, `contrat`, `salaire`, `datePublication`, `url`, `analyse.specialites`

---

## CE QUI EST EN COURS / MANQUE

1. **Boutons − FUSION / FUSION +** : visibles maintenant (texte dans style holo-action-btn), à vérifier sur le site
2. **Liens dans les annonces** : les offres ont un champ `url` mais les cards n'ouvrent pas directement l'annonce
3. **Annonces dynamiques** : les offres sont statiques dans offres.json, pas de scraping en temps réel
4. **SEO** : meta tags basiques, pas d'OG/Twitter cards
5. **PWA** : pas de service worker, pas de manifest

---

## RÈGLE IMPORTANTE

**Après chaque modification du code, toujours builder et déployer :**
```bash
npm run build
bash scripts/deploy_ftp.sh "Kamifraise"
```

---

## COMMITS RÉCENTS

```
0774cda nexus: boutons fusion textuels visibles (− FUSION / FUSION +)
11c8ddb nexus: contrôles +/- hold exponentiel, fusion illimitée, nœuds interactifs
1b1af98 sublimation-salle-noire: direction artistique cinematographique haute couture
ff53b92 sublimation-02: recette mesuree et passation Opus
```

---

Tu peux maintenant lire les fichiers clés et m'aider à améliorer le site.  
Commence par lire `client/src/components/Hologramme999.tsx` et `client/src/App.tsx` pour comprendre l'état actuel.

# Broch Builds — SpeedCam (`SPEEDCAM`) — Fiche technique de référence

- **Page d’origine** : [brochbuilds.com/code#speedcam](https://brochbuilds.com/code#speedcam) (Ben, `@brochbuilds`)
- **Archive code publique** : [brochbuilds.com/code/roadspeed.zip](https://brochbuilds.com/code/roadspeed.zip) (`speed.py`, 166 lignes)
- **Statut dans KAMI** : référence technique archivée pour les autres intelligences ; non branchée en production.

## Fonctionnement observé
- **Détection et suivi** : `YOLO11x + ByteTrack` (`ultralytics`), filtrage de bruit minimal (`MIN_BOX_H = 0.012`), séparation piétons / véhicules (`Person`, `Bike`, `Car`, `Motorcycle`, `Bus`, `Truck`).
- **Passage monde caméra → vue de dessus** : fonction `bird_eye(calib)` calculant une **homographie 4 points** (`cv2` + `numpy`) à partir d’un fichier de calibration JSON :
  - `"img"` : 4 points au sol (`near-left`, `near-right`, `far-right`, `far-left`)
  - `"w_m"`, `"l_m"` : largeur et longueur réelles en mètres
- **Calcul de vélocité** : fenêtre temporelle glissante (`WINDOW_S = 0.6 s`), seuil minimal de suivi (`MIN_SEEN = 8` images), borne anti-glitch (`MAX_MPH = 120`).
- **Sorties produites** :
  - Vidéo annotée `out/<clip>-speed.mp4` (avec conservation de la piste audio source via `subprocess`)
  - Tableau CSV `out/<clip>-speed.csv` (`track id`, `class`, `avg mph`, `top mph`, `frames seen`)

## Pistes d’adaptation utiles à KAMI / Atelier
- Mesure de vélocité et d’arcs de mouvement sur séquences vidéo de référence (analyse de timing en animation 2D, espacement entre poses clés, ou suivi caméra pour vidéo mapping) en remplaçant `mph` par unités normalisées / images par seconde (`24 ips`).

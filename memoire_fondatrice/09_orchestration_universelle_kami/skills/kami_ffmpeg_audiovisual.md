---
name: kami-ffmpeg-audiovisual
description: Automatisation FFmpeg pour découpe de planches mosaïques (3x3, 4x3), extraction d'images clés et contrôle de boucles vidéo.
---

# 🎬 Skill : Analyse & Découpe Audiovisuelle FFmpeg

## Commandes Normalisées

### 1. Planche Mosaïque 3x3 (9 vues équidistantes)
```bash
ffmpeg -i input.mp4 -vf "select='not(mod(n\,30))',scale=320:-1,tile=3x3" -frames:v 1 mosaique_3x3.png -y
```

### 2. Planche de Contrôle de Raccord de Boucle (Première & Dernière Image)
```bash
ffmpeg -i input.mp4 -vf "select='eq(n\,0)+eq(n\,100)',scale=320:-1,tile=2x1" -frames:v 1 raccord.png -y
```

### 3. Conversion Vidéo vers Suite d'Images WebP Optimisée
```bash
ffmpeg -i input.mp4 -vf "fps=12,scale=480:-1" -q:v 80 frame_%03d.webp -y
```

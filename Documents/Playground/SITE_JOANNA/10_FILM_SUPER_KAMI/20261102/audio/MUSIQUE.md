# Super Kami — Aurora

Musique originale générée pour ce film par Codex, le 2 novembre 2026.
Tous les oscillateurs, enveloppes, bruits filtrés, notes, harmonies et réverbérations
sont calculés dans `musique.py`. Aucun sample, enregistrement ou morceau externe.

- Durée : 80.000 s.
- WAV PCM 16 bits, stéréo, 48000 Hz.
- Tempo : 96 BPM.
- Couleur : La mineur add9, Fa, Do, Sol ; résolution finale La mineur suspendue.
- Pic échantillonné : -9.00 dBFS.
- Niveau RMS stéréo : -23.23 dBFS.
- Aucun écrêtage ; réserve prévue pour la voix off.

## Reconstruction
`python musique.py` dans ce dossier (Python 3 + NumPy).
RNG déterministe : 240112. Le fichier est recalculé à l'identique.

## Intentions du montage
0–8 s : nappes et piano feutré ; 8 s : bloom retenu et arrivée du rythme.
8–68 s : pulsation discrète, arpège troué, quelques réponses mélodiques.
72,5 s : accord final ; 76,8–80 s : extinction douce.
Pour un montage plus court, ajouter un fondu de 2 s et déplacer/couper la résolution.
Ne pas augmenter ce bed au-dessus de la narration ; le mix final est à réaliser
avec le gain voix puis une mesure de loudness/true peak sur l'ensemble.

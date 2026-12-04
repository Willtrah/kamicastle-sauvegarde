# Voix française — Super Kami

- Date : 2 novembre 2026. Création : sous-agent Codex `film_voice`.
- Texte : neuf phrases originales fournies par la direction du film, reproduites intégralement dans `narration.json` et `voix_generer.py`.
- Synthèse : service Microsoft Edge, via le paquet `edge-tts` **7.3.1 déjà installé** ; voix `fr-FR-EloiseNeural`, débit `+5%`, hauteur `+8Hz`.
- Aucune voix clonée, aucune prise audio d'une personne, aucune donnée privée ni clé transmise. Aucun nouvel abonnement ou paiement.
- Génération initiale sous réseau restreint restée en attente. Le seul processus Python de cette tâche a été arrêté après identification de son PID. Le lancement réseau escaladé autorisé a réussi : neuf fichiers MP3 et manifeste final.
- Reproduction : depuis ce dossier, `python voix_generer.py`. Nécessite l'accès réseau au service Microsoft, `edge_tts` et `ffprobe` disponibles. Le service reste externe ; le film livré conserve les fichiers audio et n'en dépend donc plus pour sa lecture.
- Durée totale brute : **61,440 secondes**. Chaque fichier contient ses pauses de diction propres. Le monteur peut raccourcir les blancs de début/fin, conserver la respiration et ajouter les temps visuels.
- Tous les segments ont été décodés par ffprobe pour mesurer leur durée. Les conditions d'utilisation du service sont celles de Microsoft ; aucune exclusivité ni certification de droits commerciaux n'est prétendue.

| Segment | Durée brute |
| --- | ---: |
| 01 | 3,960 s |
| 02 | 4,752 s |
| 03 | 7,008 s |
| 04 | 7,824 s |
| 05 | 7,872 s |
| 06 | 7,848 s |
| 07 | 8,520 s |
| 08 | 5,400 s |
| 09 | 8,256 s |

Le texte ne promet pas l'envoi aux formulaires externes : seules les offres publiant un email sont décrites comme éligibles à l'envoi groupé, après validation, avec vingt envois par jour. Cette précision est indispensable au montage.

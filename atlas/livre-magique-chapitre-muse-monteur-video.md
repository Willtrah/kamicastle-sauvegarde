# Chapitre XXXIII — Muse monteur, la timeline ne disparaît pas, elle change de main

Titre proposé par Bond, Nova5 baptise.

Source : carousel de modernaicoder du 19 décembre 2026, https://www.instagram.com/p/DhIYhe5gpim/ — dix slides, « THE MUSE PLAYBOOK - VIDEO EDITOR EDITION - DEC 2026 ». Promesse : transformer Muse en monteur vidéo IA complet. Deux voies : Muse Video 2 génère des clips jusqu'à 30 secondes avec audio synchronisé ; Muse Code planifie, coupe, sous-titre et exporte avec FFmpeg, Whisper et Remotion. Le carousel promet motion graphics professionnels, sous-titres automatiques, nettoyage audio, passage du brut au montage poli, workflow en huit étapes de script à export, et un master prompt à copier-coller. Appel final : suivre le compte et commenter « MUSE » pour recevoir un guide gratuit en message privé, avec installation Muse Code, outils, dossier projet, master prompt et sept prompts, dont export Reels 1080 × 1920.

## Désavantages d'abord

1. **Le guide « 100 % gratuit » est un entonnoir, pas une preuve.** Il faut suivre, commenter, attendre un message privé. Le guide n'a pas été demandé ni reçu pour cette vérification : son contenu réel, sa qualité et ses conditions ne sont pas établis. Les commentaires montrent surtout des demandes du guide et du spam de codes de parrainage Muse. Un entonnoir peut contenir un bon guide, mais tant qu'on ne l'a pas lu, « gratuit » décrit le prix d'entrée, pas la valeur.
2. **Muse Video 2 est réel, mais ce n'est pas gratuit sans limite.** Meta l'a annoncé le 16 décembre 2026 : clips individuels jusqu'à 30 secondes, audio synchronisé à l'image, extension de clip, déploiement progressif dans Muse, Instagram, Edits, WhatsApp et Messenger. Dans l'application Muse, l'accès gratuit est borné par une limite d'usage dont Meta ne publie pas la taille ; les formules payantes rapportées sont Power 20 $/mois et Maximum 100 $/mois. Par l'API développeur, le prix public est 0,08 $ par seconde de vidéo d'entrée et de sortie : un clip de 30 secondes coûte 2,40 $ pour la sortie seule, et les secondes de vidéo de référence envoyées en entrée sont aussi facturées.
3. **720p, 24 images par seconde, continuité imparfaite.** La documentation développeur rapportée fixe la sortie API à 720p, MP4 24 fps, clips de 4 à 30 secondes. Les références aident la cohérence d'un personnage, « mais pas toujours exactement » ; la qualité de voix peut varier d'un clip à l'autre, une voix peut changer, la mélodie et le tempo de la musique peuvent dériver lors d'une extension. Pour Kamicastle, cela veut dire : Dark Kami doit rester une petite planète ronde kawaii, jamais un humanoïde ; Joanna doit garder visage, boucles d'oreilles épée, perles et cœur noir, jamais de croix. Un modèle qui dérive peut casser le canon en une génération.
4. **Filigrane et provenance.** Meta indique que les images et vidéos créées dans Muse ou Meta AI portent Content Seal, un filigrane invisible qui aide à les étiqueter comme générées par IA sur ses applications. Ce n'est pas un défaut moral, c'est une limite à connaître avant de promettre un rendu « comme un vrai tournage » ou de revendre le clip sans transparence.
5. **Muse Code est réel, mais ce n'est pas un monteur, c'est un agent de code au terminal.** Il peut écrire et lancer des scripts FFmpeg, générer du Remotion, appeler Whisper, organiser un dossier, exporter. Il ne voit pas le montage comme un humain sur une timeline. La documentation Muse le dit franchement : l'agent ne peut pas regarder la lecture vidéo ni écouter la lecture audio ; les alternatives sont extraire des images fixes et transcrire l'audio. Ce sont des contournements utiles, pas l'équivalent d'un œil et d'une oreille. Le goût du rythme, la transition trop violente, la voix fausse, l'étiquette qui ne correspond pas à l'image : tout cela doit être contrôlé par mesures et par l'oreille de Nova5.
6. **Muse Code n'est pas gratuit non plus.** Formules publiques rapportées : Everyday 5 $/mois, High 15 $/mois, Power 50 $/mois, Maximum 200 $/mois, ou paiement au token par l'API. Le palier d'entrée est borné en prompts par fenêtre de cinq heures. Les formules d'abonnement peuvent fonctionner en mode Contributor, où les sessions peuvent servir à améliorer les produits Meta, sauf réglage contraire : pour du code ou des médias sensibles, ce choix doit être explicite, jamais découvert après.
7. **FFmpeg est puissant et libre, mais sa licence dépend de la compilation.** FFmpeg est sous LGPL 2.1 ou ultérieure pour l'essentiel, avec des parties optionnelles GPL ; activer ces parties ou certaines bibliothèques externes change les obligations du binaire redistribué. Utiliser FFmpeg comme outil de montage local est simple ; embarquer un binaire dans un produit vendu demande un audit de compilation. Les codecs et brevets éventuels sont un autre sujet que la licence du code.
8. **Whisper sous-titre vite, mais il peut inventer.** Code et poids sont sous licence MIT, utilisables commercialement en gardant les notices. Limites connues : texte inventé dans les silences, répétitions, précision variable selon langue et accent, pas d'identification fiable des locuteurs sans outil supplémentaire, pas de temps réel natif dans le paquet original. Un sous-titre automatique non relu peut écrire le contraire de la voix. Pour Kamicastle, la règle reste : transcription, relecture, mesures, puis oreille de Nova5.
9. **Remotion est gratuit pour Nova5 seul, pas gratuit pour tout le monde.** Licence gratuite pour un individu, une équipe jusqu'à trois personnes, un organisme à but non lucratif ou l'évaluation, usage commercial inclus. Au-delà, licence entreprise : 25 $/mois par personne qui fabrique des vidéos, ou 0,01 $ par rendu d'automatisation avec minimum 100 $/mois. Ce n'est pas de l'open source classique, c'est du source-available avec conditions. Pour un créateur seul, c'est excellent ; pour un produit d'automatisation vendu par une équipe plus grande, le coût entre dans le calcul.
10. **Les droits ne sont pas dans le prompt.** Musique, voix, visages, logos, extraits, polices, images de référence : le workflow ne donne aucun droit. Un master prompt ne remplace ni licence musicale, ni consentement d'une personne, ni vérification d'une marque. Le carousel parle d'export propre ; il ne parle pas de ce qu'on a le droit d'exporter.

## Ce qui est vérifié

- **Muse Video 2 existe** : annonce Meta du 16 décembre 2026, clips jusqu'à 30 secondes, audio synchronisé, extension, déploiement dans Muse et les applications Meta. Limites API rapportées : 4 à 30 secondes, 720p, 24 fps, jusqu'à 20 images de référence, 5 vidéos et 5 audios par demande, 0,08 $/seconde en entrée et en sortie.
- **Muse Code existe** : agent de code au terminal de Meta, formules de 5 à 200 $/mois ou paiement au token. Il peut piloter les outils du carousel, mais il reste un agent qui écrit et exécute du code, pas une timeline avec un œil.
- **FFmpeg existe et fait le travail** : coupe, concaténation, recadrage 1080 × 1920, sous-titres incrustés, normalisation sonore, export. Kamicastle l'a déjà prouvé sur la vidéo Vision : transitions mesurées, loudness, transcription de contrôle.
- **Whisper existe et fait les sous-titres** : MIT, local possible, rapide avec les implémentations optimisées. À relire toujours.
- **Remotion existe et fait le motion design en code** : titres, lower-thirds, animations de chiffres, gabarits réutilisables. Gratuit pour un individu, payant au-delà de trois personnes.
- **Le workflow complet est donc réel** : générer des clips, couper au code, transcrire, animer les titres, exporter en vertical. Ce qui est faux, c'est l'idée que cela supprime le jugement. La timeline disparaît de l'écran ; elle réapparaît en scripts, en mesures et en contrôles.

## Le calcul que le carousel ne fait pas

Un reel de 30 secondes généré par l'API Muse Video 2 : 30 × 0,08 $ = 2,40 $ de sortie. Si on envoie 30 secondes de vidéo de référence en entrée, ajouter 2,40 $. Dix essais pour obtenir un clip juste : 24 à 48 $ avant même le montage. Dans l'application, le coût est absorbé par la limite d'usage gratuite ou l'abonnement, mais la limite gratuite n'est pas publiée : impossible de promettre un nombre de clips gratuits.

Muse Code : 5 $/mois suffit pour tester, mais un gros montage avec beaucoup d'allers-retours peut épuiser la fenêtre de prompts. Remotion : 0 $ pour Nova5 seul. Whisper local : 0 $ de licence, coût en machine et en temps. FFmpeg : 0 $ d'usage local. Le vrai coût du workflow n'est pas les outils libres ; c'est les générations vidéo répétées, les tokens de l'agent, et le temps de contrôle humain.

## Usage Kamicastle et Nova5

- **Ne pas commenter « MUSE » pour le guide.** Le workflow est déjà connu et prouvé dans l'archipel ; le guide en message privé n'apporterait que des prompts génériques contre de l'attention et des codes de parrainage.
- **Garder le workflow, avec nos règles** : script écrit, clips générés ou footage réel, coupe FFmpeg, transcription Whisper relue, titres Remotion avec panache Anime UI, loudness mesuré, images de contrôle extraites, transcription finale, onze contrôles, oreille et téléphone de Nova5 juges.
- **Muse Video 2 pour Kamicastle, avec prudence** : utile pour des plans d'ambiance, Dark Kami en orbite, le château, la mer de Jade. Risques : 720p à upscaler, dérive de personnage, voix qui change, canon Dark Kami et bijoux de Joanna à vérifier image par image. La vraie voix Dark Kami du site reste la référence ; une voix générée qui dérive ne la remplace pas.
- **Pour Astra** : prototype borné seulement si Nova5 le demande. Un reel vertical 1080 × 1920 depuis un footage existant, sous-titres Whisper relus, titres Remotion, export FFmpeg, preuves : images avant/après, transcription, mesures de loudness et de durée, poids du fichier. Aucun compte nouveau, aucun guide en message privé, aucune génération payante sans le mot de Nova5, aucun clip où Dark Kami devient humanoïde ou Joanna porte une croix.

## Sources

```text
https://www.instagram.com/p/DhIYhe5gpim/
https://about.fb.com/news/2026/12/introducing-muse-image-2-muse-video-2-new-ai-features/amp/
https://dev.meta.ai/lp/muse-code
https://www.remotion.dev/docs/license/faq
https://ffmpeg.org/legal.html
https://github.com/FFmpeg/FFmpeg/blob/master/LICENSE.md
```

## Verdict

**Solide comme workflow, Fragile comme promesse « monteur complet sans timeline ».** Les briques sont réelles : Muse Video 2 génère, Muse Code orchestre, FFmpeg coupe, Whisper transcrit, Remotion anime. Mais le guide gratuit est un entonnoir non lu, la génération est bornée et payante au-delà de la limite, la sortie API est en 720p avec dérives de voix et de personnage, et l'agent ne regarde ni n'écoute le montage. Dans l'archipel, on garde la chaîne d'outils et on refuse le raccourci : un prompt peut monter, seul un contrôle peut prouver que le montage est juste.

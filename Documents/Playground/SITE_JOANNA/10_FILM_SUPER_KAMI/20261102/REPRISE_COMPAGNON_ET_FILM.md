# Reprise immédiate — 2 novembre 2026, 23 h 40

## État exact

Le lot applicatif est sauvegardé dans **d3ee7686462150e8ecb91e1657aefc681c7b4616**, branche `codex/super-kami-compagnon`, dépôt `C:\Users\jawad\Documents\Playground\kami-candidatures-20261031\kamicastle-site-main`. Il n’est PAS encore publié. Patch de secours dans ce dossier : `0001-feat-Super-Kami-compagnon-lettres-guidees-et-candida.patch`.

Source propre après commit (les fichiers `verif/` non suivis préexistants sont conservés). 195/195 tests, TypeScript sans erreur, build réussi. Contrôles PHP : 12 candidature, 18 file durable, 12 lettres, 12 courrier. Voir `source/docs/PASSATION_SUPER_KAMI_COMPAGNON.md` pour les comportements, endpoints, publication et repli.

Accès bloquants : contrôle du navigateur désactivé dans Work ; connecteur GitHub non installé au dernier contrôle. Le propriétaire a indiqué « Je reconnecte GitHub » ; l’invitation d’installation a été présentée. Ne pas réinventorier la conversation : publier le commit dès que l’accès est effectif.

## Site, ordre de finition

1. Vérifier main (dernière tête constatée `b84a19f`), publier le lot par PR puis attendre CI et déploiement verts. Ne pas forcer l’historique, ne pas écraser un changement concurrent. Ne pas déplacer les secrets.
2. Vérifier le nouveau bundle `index-CtHEXFqG.js`, chambre et lettre (bureau/téléphone), une vraie réponse du service de rédaction sans envoi mail automatique.
3. Installer le worker CLI `chambre/candidatures-cron.php` **toutes les cinq minutes**, après contrôle des crons existants. Il est HTTP 404 volontairement. Le code gère seul le lot privé confirmé et conserve les états d’envoi.
4. Faire la démonstration réelle autorisée sur **deux ou trois offres pertinentes**, pas le catalogue entier : emails publiés, lettres relues/factuelles, CV réel si disponible. Ne jamais envoyer de courrier d’essai aux recruteurs. Ne jamais répéter un départ pour améliorer une capture.
5. La mention « acceptée par le transport » est le résultat de mail(), pas une preuve que le recruteur a reçu ou lu le message. Conserver ce vocabulaire dans le film.

## Film déjà livrable, stabilisé

`D:\KAMI_FILM_SUPER_KAMI_20261102\projet\renders\stable\super-kami-presentation.mp4`

80 secondes, 1920×1080, 24 ips. La piste AAC originale est conservée. Le mouvement oscillant venait de l’arrondi des coordonnées du zoom ; le recadrage utilise maintenant des coordonnées continues. Le portrait stable existe aussi : `renders/stable/super-kami-vertical.mp4`.

Attention : ces versions gardent le contenu historique, dont le quota de 20/jour, car elles précèdent le nouveau lot. **Elles ne sont pas l’extension finale demandée.** Les versions `renders/final` restent préservées.

## Extension préparée (+24 secondes)

Dans `D:\KAMI_FILM_SUPER_KAMI_20261102\projet\sources` :

- `extension_manifest.json` : publication/proofs non confirmées par défaut. Le remplir seulement avec les faits observés.
- `preparer_extension.py` : produit la timeline 104 s, le SRT et le script cinéma ; il refuse de produire sans preuves réelles et revue de confidentialité.
- `mixer_audio_extended.py` : conserve les voix historiques, remplace la narration 07, insère les voix réelles de démonstration, prolonge la musique originale. Il crée `bande_son_extended_mix.wav`, à normaliser en `bande_son_extended.wav` (-16 LUFS / -1,5 dBTP).
- `assembler_vertical_extended.py` : portrait natif, scènes historiques conservées et quatre plans supplémentaires. Syntaxe vérifiée, rendu visuel final encore à faire.
- Les MP3 Eloise nouveaux sont déjà créés : `audio/voix_07_progressive.mp3`, `voix_demo_1_deux.mp3`, `voix_demo_1_trois.mp3`, `voix_demo_2.mp3`, `voix_demo_3.mp3`. Métadonnées/durées dans `audio/narration_extension.json`.

Nouvelle narration 07 : « Prépare tes candidatures pour toutes les offres avec un email publié. Les envois avancent progressivement, après ta confirmation. »

### Captures à fournir au manifeste

Captures réelles à viewport fixe ; ne pas animer la fenêtre pendant l’enregistrement. Masquer les coordonnées et données personnelles sur les **copies** destinées au film, pas en falsifiant le résultat de l’application.

`captures` : cockpit, lettre, serie, revue (chemins absolus de copies publiques).

`demo` : quatre captures successives : sélection réelle de 2–3 offres, relecture des lettres, départ/suivi, résultat réel. Chaque entrée demande `file`, `evidence`, `portrait_crop` `[gauche, haut, droite, bas]`, `title`. La quatrième utilise `result_caption` sans voix de résultat inventée.

Ajouter `portrait_crops` au manifeste avec les recadrages relevés sur les nouvelles captures :

```json
{
  "01-cockpit.png": [0, 0, 0, 0],
  "04-lettre.png": [0, 0, 0, 0],
  "05-candidatures-serie.png": [0, 0, 0, 0],
  "06-candidatures-revue.png": [0, 0, 0, 0]
}
```

Les zéros sont des champs à renseigner, pas des cadrages utilisables. Le rendu portrait refuse les rectangles hors image. Les originaux peuvent être plus hauts que 1080 px : adapter explicitement le cadrage, pas un faux scroll.

### Ordre de rendu après preuve réelle

1. `python sources/preparer_extension.py`
2. `python sources/mixer_audio_extended.py`
3. Normaliser le mix avec FFmpeg loudnorm vers `audio/bande_son_extended.wav` ; vérifier absence de saturation.
4. Produire des images de contrôle du cinéma et `python sources/assembler_vertical_extended.py --preview`. Lire les textes/cadrages à 100 %, corriger uniquement les coordonnées du manifeste si nécessaire.
5. Exporter cinéma et portrait dans `renders/extended`, vérifier durée 104 s, image/son synchronisés, sous-titres, stabilisation et absence de coordonnées privées. Les nouveaux scripts n’écrasent pas les films aimés par le propriétaire.

## Ce qui n’a PAS eu lieu

Aucun envoi réel pendant cette reprise, aucune clé exposée, aucun déploiement, aucun cron installé, aucune capture de succès inventée. Ne pas annoncer la mission terminée avant publication et extension réellement vérifiées.

## 3 novembre 2026 — contrôle du pipeline étendu, agent film_finalize

Cette entrée corrige les commandes historiques ci-dessus. La version étendue reste **en attente des captures et des résultats réels**. Le manifeste de D: n'a pas été validé artificiellement ; aucun nouveau film n'a été rendu et aucun mail n'a été envoyé par l'agent montage.

Corrections terminées dans D:/KAMI_FILM_SUPER_KAMI_20261102/projet/sources :
- `preparer_extension.py` contrôle les quatre plans, le compte deux/trois et sa voix, la durée de chaque phrase et un résultat visible au moins quatre secondes. Il ajoute aussi le résultat muet au SRT. Le badge historique 20/24 h et le chapitre 7 sont remplacés.
- Les nouvelles captures cinéma sont affichées entières, avec marges si nécessaire : aucun résultat masqué par un recadrage historique, aucune déformation. Les animations existantes de la planète et des arrière-plans sont conservées.
- Le générateur cinéma accepte désormais `KAMI_PREVIEW_ONLY=1` pour ne produire que les 13 images de preuve avant de lancer le MP4.
- `assembler_vertical_extended.py` conserve le ratio de tous les nouveaux panneaux ; la relecture n'est plus écrasée dans l'ancien bandeau du formulaire. Sa scène reste animée pendant toute sa durée. Les cadrages portrait viennent exclusivement des rectangles relevés sur les vraies captures.
- `mixer_audio_extended.py` produit directement **le WAV final normalisé** `audio/bande_son_extended.wav` : mesure et normalisation FFmpeg en deux passes, -16 LUFS / -1,5 dBTP. Il conserve les voix historiques hors phrase 7 et préserve les originaux. Le rapport sera `audio/normalisation_extended.json`.

Vérification faite : syntaxe des trois sources, génération du modèle cinéma en mémoire puis compilation Python réussies ; six occurrences du chemin de composition des panneaux réels. Lancement du préparateur avec le manifeste incomplet : refus correct. Cela vérifie les scripts, **pas encore le rendu des futures captures**.

Éléments encore nécessaires dans `extension_manifest.json` :
1. `publication_verified`, `published_commit`, `privacy_reviewed` après constat réel.
2. Les quatre chemins `captures` (cockpit, lettre, serie, revue), vers des copies publiques réellement capturées.
3. Chaque plan `demo` : capture réelle, `evidence`, titre, `portrait_crop`. Le quatrième : `result_caption` factuel. La voix du premier est `demo_1_deux` ou `demo_1_trois` suivant le compte.
4. `portrait_crops` pour 01-cockpit.png, 04-lettre.png, 05-candidatures-serie.png et 06-candidatures-revue.png. Rectangles [gauche,haut,droite,bas] en pixels de la capture d'origine, pas de son aperçu.

Depuis D:/KAMI_FILM_SUPER_KAMI_20261102/projet, après ces preuves :
```powershell
python sources/preparer_extension.py
python sources/mixer_audio_extended.py
$env:KAMI_PREVIEW_ONLY = '1'
python sources/assembler_cinema_extended.py
Remove-Item Env:KAMI_PREVIEW_ONLY
python sources/assembler_vertical_extended.py --preview
# Relire preuves/extended, puis seulement :
python sources/assembler_cinema_extended.py
python sources/assembler_vertical_extended.py
```

Durée prévue : 104 s, 24 ips (2 496 images), 1920×1080 et 1080×1920. Les sorties vont exclusivement dans `renders/extended/`. La phrase 7 Eloise existe déjà (8,256 s), ainsi que les voix des trois premiers plans de démonstration. Le résultat final reste sans voix inventée. Une acceptation par mail() doit être dite « acceptée par le transport », jamais « reçue/lue » sans preuve.

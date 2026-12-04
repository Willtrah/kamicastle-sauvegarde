# Film de présentation — Super Kami (`2026-11-02`)

## Statut : TERMINÉ (Codex / Astra + finalisation Antigravity)

Ce dossier contient le film de présentation complet en français des nouveautés **Super Kami** publiées sur `https://kamicastle.art/`, ainsi que toutes ses sources reproductibles (voix neurale, bande originale synthétisée, captures d'interface réelles, scripts de mixage et d'assemblage 24 ips, et images de contrôle).

---

## 1. Livrables vidéo (`renders/`)

| Fichier | Format | Résolution | Cadence | Durée | Audio | Taille |
|---|---|---|---|---|---|---|
| [`renders/super-kami-presentation.mp4`](file:///C:/Users/jawad/Documents/Playground/SITE_JOANNA/10_FILM_SUPER_KAMI/20261102/renders/super-kami-presentation.mp4) | 16:9 Cinéma / Bureau | `1920×1080` (`libx264`, `yuv420p`, `crf 18`, `faststart`) | `24 ips` (1920 images) | `80,00 s` | AAC `192 kb/s`, `48 kHz` stéréo | `20,48 Mo` |
| [`renders/super-kami-vertical.mp4`](file:///C:/Users/jawad/Documents/Playground/SITE_JOANNA/10_FILM_SUPER_KAMI/20261102/renders/super-kami-vertical.mp4) | 9:16 Vertical / Réseaux | `1080×1920` (`libx264`, `yuv420p`, `crf 20`, `faststart`) | `24 ips` (1920 images) | `80,00 s` | AAC `192 kb/s`, `48 kHz` stéréo | `10,81 Mo` |

---

## 2. Vérité produit respectée de bout en bout

1. **Courrier privé (`Mon courrier`)** :
   - Ouverture de la boîte professionnelle déjà raccordée (`joanna@kamicastle.art`) directement par la clé de la Chambre, sans ressaisir un deuxième mot de passe.
   - Bilan du jour (`boite_bilan`) en fuseau `Europe/Paris`, lecture IMAP non destructive (`FT_PEEK`), distinction des notices techniques serveur.
   - Sélection explicite jusqu'à 8 emails et question IA (`boite_question`, plafond 20/jour) uniquement après accord explicite (case de consentement Anthropic).
2. **Lettres courtes & Candidatures en série (`Lettre.tsx` & `CandidaturesGroupe.tsx`)** :
   - Préparation d'une lettre courte et personnalisée à partir du profil de Joanna, modifiable avant tout envoi.
   - Préparation en série réservée aux seules offres qui publient une adresse email de recrutement vérifiée.
   - Relecture obligatoire de chaque destinataire et de chaque lettre, pièce jointe CV PDF facultative (`5 Mo` max), plafond de **20 tentatives par 24 heures**, et confirmation finale explicite de Joanna.
   - Les offres sans email publié sont regroupées séparément avec redirection vers leur formulaire officiel (*« Tu gardes toujours la main »*).
3. **Confidentialité & Sécurité** :
   - Aucun secret, mot de passe, clé API, jeton ou contenu privé d'email n'apparaît dans le film, les captures ou les scripts. Aucun email réel n'a été envoyé lors des prises de vue.

---

## 3. Découpage des 9 scènes et synchronisation audio (`80,0 s`)

| Scène | Fenêtre | Voix (`fr-FR-EloiseNeural`) | Texte narré & sous-titré | Visuel & Preuve |
|---|---|---|---|---|
| **01** | `0,0 s – 6,5 s` | `voix_01.mp3` (`1,20 s – 5,16 s`) | *« Tu connaissais Kami. Voici Super Kami. »* | Planète Kami violette → onde d'éclosion dorée à `2,95 s` → Super Kami (lunettes cosmiques + anneaux dorés) + 3 badges de promesse. Preuve : [`preuves/frame_01.png`](file:///C:/Users/jawad/Documents/Playground/SITE_JOANNA/10_FILM_SUPER_KAMI/20261102/preuves/frame_01.png) |
| **02** | `6,5 s – 13,5 s` | `voix_02.mp3` (`7,20 s – 11,95 s`) | *« Une clé. Et ta petite planète devient ton alliée privée. »* | Transition de la Porte (`00-porte.png`) vers le cockpit déverrouillé (`01-cockpit.png` — *Ta chambre, Kami*). Preuve : [`preuves/frame_02.png`](file:///C:/Users/jawad/Documents/Playground/SITE_JOANNA/10_FILM_SUPER_KAMI/20261102/preuves/frame_02.png) |
| **03** | `13,5 s – 22,0 s` | `voix_03.mp3` (`14,10 s – 21,11 s`) | *« Ton courrier professionnel s'ouvre ici, sans deuxième mot de passe. Kami compte les messages du jour. »* | Travelling sur `02-courrier.png` et mise en valeur du *Bilan de Super Kami* (`joanna@kamicastle.art`). Preuve : [`preuves/frame_03.png`](file:///C:/Users/jawad/Documents/Playground/SITE_JOANNA/10_FILM_SUPER_KAMI/20261102/preuves/frame_03.png) |
| **04** | `22,0 s – 31,2 s` | `voix_04.mp3` (`22,60 s – 30,42 s`) | *« Sélectionne tes emails, pose ta question. Elle t'aide à comprendre les réponses des studios, avec ton accord. »* | Panoramique sur `03-question.png`, puces de questions rapides et case de consentement explicite Anthropic. Preuve : [`preuves/frame_04.png`](file:///C:/Users/jawad/Documents/Playground/SITE_JOANNA/10_FILM_SUPER_KAMI/20261102/preuves/frame_04.png) |
| **05** | `31,2 s – 40,4 s` | `voix_05.mp3` (`31,80 s – 39,67 s`) | *« Une offre te plaît ? Prépare une lettre courte, personnalisée. Relis-la. Ajuste-la. »* | Feuille `04-lettre.png` (*Quelques mots, à ta façon*), choix du ton (*Naturel / Direct / Créatif*) et Super Kami en compagnon. Preuve : [`preuves/frame_05.png`](file:///C:/Users/jawad/Documents/Playground/SITE_JOANNA/10_FILM_SUPER_KAMI/20261102/preuves/frame_05.png) |
| **06** | `40,4 s – 49,6 s` | `voix_06.mp3` (`41,00 s – 48,85 s`) | *« Pour toutes les offres qui publient un email, prépare tes candidatures en série. Tu valides. Elle envoie. »* | Bureau de candidatures (`05-candidatures-serie.png` — *Tes prochains départs*, offres avec email publié, CV PDF facultatif). Preuve : [`preuves/frame_06.png`](file:///C:/Users/jawad/Documents/Playground/SITE_JOANNA/10_FILM_SUPER_KAMI/20261102/preuves/frame_06.png) |
| **07** | `49,6 s – 59,6 s` | `voix_07.mp3` (`50,20 s – 58,72 s`) | *« Jusqu'à vingt envois par jour. Pour les autres offres, direction leur formulaire officiel. Tu gardes toujours la main. »* | Relecture finale (`06-candidatures-revue.png`), case d'autorisation d'envoi réel et section des offres à formulaire externe. Preuve : [`preuves/frame_07.png`](file:///C:/Users/jawad/Documents/Playground/SITE_JOANNA/10_FILM_SUPER_KAMI/20261102/preuves/frame_07.png) |
| **08** | `59,6 s – 67,2 s` | `voix_08.mp3` (`60,30 s – 65,70 s`) | *« Et elle reste Kami : vivante, expressive, à tes côtés dans chaque univers. »* | Carrousel des dimensions vivantes (`07-univers-sakura.png`, `08-univers-glace.png`, `09-univers-nexus.png`) avec `KamiBaladeuse` en mode Super Kami. Preuve : [`preuves/frame_08.png`](file:///C:/Users/jawad/Documents/Playground/SITE_JOANNA/10_FILM_SUPER_KAMI/20261102/preuves/frame_08.png) |
| **09** | `67,2 s – 80,0 s` | `voix_09.mp3` (`67,80 s – 76,06 s`) | *« Moins de démarches. Plus de place pour ton talent. Super Kami. Sur Kami Castle point art. »* | Final héroïque avec `super-kami.png`, anneaux dorés orbitaux, signature `kamicastle.art` et fondu de sortie. Preuve : [`preuves/frame_09.png`](file:///C:/Users/jawad/Documents/Playground/SITE_JOANNA/10_FILM_SUPER_KAMI/20261102/preuves/frame_09.png) |

---

## 4. Reproductibilité complète (`sources/` & `audio/`)

Pour régénérer intégralement l'audio et les vidéos :

```powershell
# 1. (Optionnel) Régénérer les 9 segments vocaux et la musique originale (80 s)
python "C:\Users\jawad\Documents\Playground\SITE_JOANNA\10_FILM_SUPER_KAMI\20261102\audio\voix_generer.py"
python "C:\Users\jawad\Documents\Playground\SITE_JOANNA\10_FILM_SUPER_KAMI\20261102\audio\musique.py"

# 2. Mixer la bande-son finale (ducking musical + effets d'éclosion)
python "C:\Users\jawad\Documents\Playground\SITE_JOANNA\10_FILM_SUPER_KAMI\20261102\sources\mixer_audio.py"

# 3. Assembler les deux vidéos MP4 (16:9 et 9:16) et extraire les 9 preuves PNG
python "C:\Users\jawad\Documents\Playground\SITE_JOANNA\10_FILM_SUPER_KAMI\20261102\sources\assembler_film.py"
```


## Reprise actualisée — 2 novembre 2026, 23 h 40
Lire REPRISE_COMPAGNON_ET_FILM.md dans ce dossier. Commit local d3ee768 validé, publication et démonstration réelle encore à faire. Film stabilisé disponible ; extension 104 s préparée sans résultats inventés.

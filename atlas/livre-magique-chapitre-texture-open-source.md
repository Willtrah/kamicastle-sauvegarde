# Chapitre L — La texture open source : Instagram avait raison, avec un piège

Titre proposé par Bond, Nova5 baptise.

Recherche ordonnée par Nova5 le 22 décembre 2026 à 7 h 58 : « Il y a forcément des solutions pour la texture, on vit dans un monde open source, fais des recherches sur Instagram, c'est là la nouvelle bibliothèque du monde. » Recherche faite sur Instagram et vérifiée sur le Web le même matin.

## Ce qu'Instagram montre

Presque tout le monde montre Hunyuan3D-2.1 de Tencent : image en entrée, modèle 3D texturé PBR en sortie, gratuit et « open source » selon les reels. Aussi vus : TRELLIS.2 de Microsoft, Spellcast3D local gratuit, ComfyUI Yedp UV Painter qui peint directement les UV par IA, PolySuite Studio qui génère des cartes PBR depuis une photo.

## Le piège vérifié

Hunyuan3D-2.1 n'est pas MIT ni Apache : licence communautaire Tencent qui exclut l'Union européenne, le Royaume-Uni et la Corée du Sud, plafond d'un million d'utilisateurs mensuels, sorties interdites pour entraîner d'autres modèles. En France, l'utiliser pour Joanna serait hors licence — exactement le piège déjà signalé pour Hunyuan. Les reels ne le disent jamais.

## Les vraies pistes libres

- **Paint3D** (OpenTexture, Apache-2.0) : textures UV 2K sans éclairage cuit sur un maillage existant, diffusion multi-vues, inpainting UV, conditionné par image. C'est la brique qui peut peindre notre passe 3 sans la régénérer.
- **Projection des vraies photos** dans Blender : gratuite, aucune licence, identité préservée — la feuille de route 0 € de Gemini.
- **SUPRA-Tex et Material Anything** : génération de cartes PBR (albédo, rugosité, métal, relief), licences à vérifier une par une avant usage.
- **ComfyUI UV Painter** : expérimental, à tester sur copie.

## Verdict archipel

**Solide : la solution existe sans payer. Fragile : le raccourci Instagram mène au piège Hunyuan.**

Nova5 avait raison sur le fond — le monde open source a la texture — et la bibliothèque Instagram a donné les noms. La vérification a donné les licences. Ordre de test proposé : projection photo d'abord (identité), Paint3D ensuite (finition), Hunyuan jamais en UE.

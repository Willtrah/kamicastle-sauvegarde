# Sauvegarde — Sofiene Job (`sofiene-saidi.com`)

Ce dossier contient la sauvegarde des artefacts publics du site logistique **Sofiene Job — Candidatures logistiques Grand Genève**, distincte de KAMI Original (`jaune.lol` / `kamicastle.art`) et du prototype local de la [PR #103](https://github.com/Willtrah/kamicastle-site/pull/103).

## Ce qui tourne réellement en ligne

- **URL** : `https://sofiene-saidi.com/`
- **Hébergement réel** : **Manus** (`cname.manus.space.`), et **non** Namecheap cPanel.
  - Dans Namecheap (`ap.www.namecheap.com`), le domaine `sofiene-saidi.com` possède uniquement des enregistrements DNS (`@` et `www` en CNAME vers `cname.manus.space.`, plus un enregistrement TXT `privateemail._domainkey` pour Namecheap Private Email).
  - Le cPanel Namecheap (`server702.web-hosting.com:2083`, compte `jaunbxbm`) héberge uniquement `jaune.lol` (`/home/jaunbxbm/public_html`, KAMI Original) et `kamicastle.art` (`/home/jaunbxbm/kami-chateau-genesis`).
- **Nature du site** : SPA Vite / React compilée (`index.html`, `assets/index-Dlzlef3H.js`, `assets/index-PCTikkQL.css`) présentant le système personnel de recherche d'emploi logistique (Préparation de commandes, Cariste, Magasinage, Logistique — Genève, Vaud, Annemasse), avec les pages `/confidentialite` et `/mentions-legales`.
  - Note : comme indiqué sur `/confidentialite`, ce site est une vitrine publique sans compte utilisateur ni formulaire ; l'outil de candidature lui-même s'exécute en local sur le poste de l'utilisateur.

## Différences avec la PR #103 (`Willtrah/kamicastle-site#103`)

- La **PR #103** (`feat/logistique-espace-prive`, « Espace logistique privé — tableau de bord simple (prototype local) ») est un prototype local de tableau de bord dans le dépôt `Willtrah/kamicastle-site`.
- Le site en production sur **`https://sofiene-saidi.com/`** est une vitrine publique **Sofiene Job** hébergée sur Manus, sans tableau de bord privé connecté.

## Comment relancer cette copie statique en local

Depuis ce dossier (`sofiene-job/`) :

```bash
npx serve .
# ou avec Python :
python -m http.server 8080
```

Puis ouvrir `http://localhost:8080` (ou le port affiché).  
*Note : les routes SPA (`/confidentialite`, `/mentions-legales`) nécessitent un serveur configuré avec fallback vers `index.html` (comme `npx serve -s .`).*

## Ce qui manque encore / Dépendances serveur

- **Code source TypeScript/React non minifié** : le dépôt source original est hébergé/géré côté **Manus** (hors Namecheap cPanel). Seuls les bundles compilés publics (`index.html`, JS, CSS) ont pu être archivés ici.
- **Dépendances Namecheap restantes** :
  - La **zone DNS** de `sofiene-saidi.com` (CNAME `@` et `www` → `cname.manus.space.`).
  - La messagerie **Namecheap Private Email** (`contact@sofiene-saidi.com`, enregistrement `privateemail._domainkey`).
- **Audit sécurité** : aucun secret, fichier `.env`, identifiant, CV, donnée de candidature, journal privé ni dump de base n'est présent dans cette sauvegarde.

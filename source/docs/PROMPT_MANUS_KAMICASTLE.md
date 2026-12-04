# Prompt Manus AI — Déploiement kamicastle.art sur Namecheap

---

## CONTEXTE

Tu es connecté à l'hébergement Namecheap de l'utilisateur (cPanel accessible via ton navigateur).

Il y a deux domaines :
- `jaune.lol` — domaine e-commerce en pause (vitrine hors ligne depuis le 17 oct. 2026 via un `.htaccess` 503). **On transfère son hébergement à kamicastle.art.**
- `kamicastle.art` — nouveau domaine acheté. Il doit pointer vers ce même hébergement Namecheap et afficher le site Joanna Albert.

**Serveur cPanel** : `server702.web-hosting.com`
**Utilisateur cPanel** : `jaunbxbm`
**Racine publique** : `/home/jaunbxbm/public_html`

---

## MISSION

### Étape 1 — Pointer kamicastle.art vers l'hébergement Namecheap

Dans le dashboard Namecheap (namecheap.com → Domain List → kamicastle.art → Manage) :

1. Aller dans **Nameservers**.
2. Sélectionner **Namecheap Web Hosting DNS**.
3. Définir les nameservers :
   - `dns1.namecheaphosting.com`
   - `dns2.namecheaphosting.com`
4. Sauvegarder.

Puis dans cPanel (server702.web-hosting.com:2083), section **Domains** ou **Addon Domains** :
- Ajouter `kamicastle.art` et `www.kamicastle.art` comme addon domain ou alias pointant vers `/home/jaunbxbm/public_html`.

### Étape 2 — Retirer le blocage 503 de jaune.lol

Dans cPanel → **File Manager** → `/home/jaunbxbm/public_html/` :
1. Activer l'affichage des fichiers cachés (Settings → "Show hidden files").
2. Trouver `.htaccess`.
3. Ouvrir en édition et **supprimer uniquement** le bloc suivant (celui ajouté le 17 oct. 2026) :

```apache
# JAUNE: mise hors ligne demandee le 17 octobre 2026
RewriteEngine On
RewriteCond %{REQUEST_URI} !^/\.well-known/
RewriteRule ^ - [R=503,L]
ErrorDocument 503 "Site temporairement indisponible."
<IfModule mod_headers.c>
Header always set Cache-Control "no-store, max-age=0"
</IfModule>
```

Si ce fichier ne contient QUE ce bloc, tu peux le supprimer entièrement.

### Étape 3 — Uploader les fichiers du nouveau site

Les fichiers du site Joanna Albert (Kami Observatoire) se trouvent dans `dist/` dans ce projet. Il faut les transférer sur le serveur.

**Option A — Via le File Manager cPanel :**
1. Zipper le contenu du dossier `dist/` (pas le dossier lui-même, son contenu).
2. Uploader le ZIP dans `/home/jaunbxbm/public_html/` via File Manager → Upload.
3. Extraire le ZIP sur place (clic droit → Extract).
4. Supprimer le fichier ZIP après extraction.

**Option B — Via FTP :**
- Host : `server702.web-hosting.com`
- User : `jaunbxbm`
- Port : 21
- Chemin distant : `/home/jaunbxbm/public_html/`
- Uploader récursivement tout le contenu de `dist/`.

**Contenu de dist/ à uploader :**
```
index.html
constellation.html
assets/
  index-*.js
  index-*.css
  constellation-*.js
  constellation-*.css
  ErrorBoundary-*.js
  *.woff2 (3 polices)
data/
  offres.json        (12 vraies annonces animation)
  sources_status.json
```

### Étape 4 — Vérifier

1. Attendre la propagation DNS (peut prendre 1–24h pour kamicastle.art).
2. Tester dans le navigateur :
   - `https://kamicastle.art/` → doit afficher "Kami · Observatoire Studio Joanna Albert"
   - `https://www.kamicastle.art/` → idem
   - `https://jaune.lol/` → doit également afficher le site (même fichiers, même serveur)
3. Vérifier qu'aucune erreur console n'apparaît.
4. Vérifier le HTTPS (certificat SSL) — si absent, aller dans cPanel → **SSL/TLS** → **AutoSSL** → forcer la génération pour `kamicastle.art`.

---

## IMPORTANT

- Ne supprimer aucun fichier existant sans les avoir sauvegardés (l'ancienne boutique JAUNE est dans public_html — elle sera écrasée par le nouveau site).
- Ne pas effectuer d'achat ni de paiement réel.
- Ne pas modifier le domaine `jaune.lol` lui-même (DNS, facturation, certificat), uniquement son hébergement partagé.
- Confirmer chaque étape par une capture ou une vérification HTTP avant de passer à la suivante.

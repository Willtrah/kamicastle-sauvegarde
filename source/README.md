# Kami — veille emploi de Joanna Albert

Projet local privé repris après Claude. React 19 / Vite / TypeScript / Tailwind 4, moteur de score partagé, profil provenant du CV original intact. **Aucune candidature envoyée.** 12 offres EXEMPLE fictives et ajout manuel fonctionnel. Collecte quotidienne et hébergement non activés.

## Ouvrir le site sur ce PC
```powershell
cd C:\Users\jawad\Documents\joanna-albert-site
npm ci
npm run dev
```
Ouvrir l'adresse locale affichée, normalement http://127.0.0.1:5173/. Ne pas exposer ce serveur sur Internet. Pas d'authentification multi-utilisateur dans cette version locale.

```powershell
npm run check
npm run test
npm run test:e2e
npm run build
npm run collect -- --dry-run
```
Les tests navigateur emploient Chrome installé, des contextes jetables et des coordonnées fictives. Les imports et statuts sont dans le navigateur de Joanna, sans synchronisation cloud. Utiliser le même navigateur et la même origine/port pour les retrouver ; vider ses données les efface. Le CV original reste sous 00_sources et n'est pas servi par l'application.

Documents : docs/AUDIT_REPRISE.md, docs/DESIGN_PLAN.md, docs/RECETTE.md et docs/COLLECTE.md. Captures : design/captures/application/. Journal et inventaire : docs/JOURNAL.md et MANIFEST.md. Reference et archives sont conservées en lecture seule ; aucun accès au moteur Sofiene.

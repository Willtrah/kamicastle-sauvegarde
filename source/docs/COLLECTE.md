# Collecte préparée, non quotidienne

Le site fonctionne localement avec 12 EXEMPLES et l'import manuel. **Aucune API authentifiée ni aucun flux de studio réel n'a été appelé pendant la reprise.** Aucun service permanent ni tâche planifiée créé. Joanna candidate elle-même.

## Connecteurs
| Source | Code livré | État prouvé |
|---|---|---|
| France Travail | Adaptateur v2, OAuth client_credentials, 3 requêtes ciblées, normalisation | Fixtures et absence de clés testées ; contrat/scopes et accès réels à valider |
| Adzuna | API France, première page par recherche, description tronquée signalée | Fixtures testées, aucun appel réel ; Europe à configurer pays par pays |
| Studios | Flux publics Lever global/EU et Greenhouse | Fixtures testées, studios.yaml vide ; aucun studio connecté |
| Jobotropo / ProfilCulture | État de source et import manuel | Scraping non implémenté avant contrôle robots.txt, CGU et parseur |
| LinkedIn / Facebook | Texte collé par Joanna | Aucun scraping, aucun login, aucun appel au lien |
| Alertes e-mail | État V2 non connecté | Aucun accès Gmail |

Les méthodes du collecteur sont GET, avec un unique POST d'authentification OAuth France Travail. Aucun endpoint de candidature. Hôtes API en liste fermée, redirections rejetées, délai 1,2 s entre requêtes, timeout 20 s. Aucun secret ni URL avec clé Adzuna dans les logs. Les erreurs de source sont génériques, conservant les données antérieures. Une date `updated_at` n'est jamais présentée comme une date de publication.

France Travail limite la première passe à 150 résultats par requête, Adzuna à 50 et Lever à 100 ; **pas de collecte exhaustive annoncée**. Les offres fraîches des trois spécialités en Europe sont retenues ; lieu inconnu à vérifier. Les offres précédentes sont conservées, même si leur source échoue ou si elles sortent de la première page. Pas de suppression automatique ou de confirmation d'actualité d'une ancienne offre. La première date de découverte et l'identifiant restent stables ; plusieurs provenances sont fusionnées. Le scoring est le même moteur que dans l'interface.

## Documentation primaire consultée
- [Adzuna, API overview](https://developer.adzuna.com/overview) : API `/v1/api`, app_id/app_key et JSON. Pays européens supplémentaires non validés dans cette livraison.
- [Lever, Postings API](https://github.com/lever/postings-api) : flux global/EU, contenu public, distinction GET des offres et POST de candidature (ce dernier absent du code Kami).
- [Greenhouse, Job Board API](https://docs.greenhouse.io/job-board.html) : jobs?content=true, contenu et updated_at.
- [France Travail, fiche officielle](https://francetravail.io/data/api/offres-emploi) : portail accessible, documentation dynamique non extractible lors du contrôle. L'adaptateur est préparé, pas déclaré validé contre l'API. Vérifier endpoint, scope et autorisation dans le portail avant le premier test réel.

## Commandes Windows
Depuis `C:\Users\jawad\Documents\joanna-albert-site` :

```powershell
npm ci
npm run check
npm run test
npm run collect -- --dry-run
```

Ce diagnostic ne lit pas `.env`, ne fait aucun réseau et n'écrit rien. `--write-status` prépare les états, avec sauvegarde sous `collector/.cache/backups/`, sans toucher les offres ni charger les secrets.

**Future connexion, après configuration :** créer `.env` depuis le modèle (hors Git), renseigner les clés en privé ; pour un studio, vérifier sa page carrières officielle et remplir `collector/studios.yaml`. Les exemples de champs sont des noms de contrat de configuration, pas des données réelles de studio. Aucun studio fictif dans cette liste.

```powershell
# Lecture réseau des seules API configurées, sans écrire les offres
npm run collect -- --live
# Après succès réel, écrire les fichiers validés avec sauvegarde
npm run collect -- --live --write
npm run build
```

Ces commandes futures n'ont pas été exécutées pendant ce chantier. `--live` charge `.env` en mémoire uniquement. Un échec de source renvoie un code non nul et préserve les offres anciennes ; le JSON de statut signale l'erreur. Écritures par fichier temporaire puis renommage, verrou exclusif des écritures ; aucun autre agent ne doit travailler pendant une collecte écrivant. Deux fichiers distincts ne constituent pas une transaction de base de données : en cas d'interruption d'écriture, restaurer depuis la sauvegarde **après inspection**, jamais automatiquement. Un verrou résiduel doit être inspecté, pas effacé aveuglément.

## Prochaines vérifications
1. Confirmer mobilité, contrats, niveaux de langues et disponibilité de Joanna dans le profil. Ne pas deviner les compétences de régie mapping.
2. Configurer une seule source officielle et faire le test en lecture seule. Vérifier lieu, dates, provenance, contacts et score sur ses résultats.
3. Écrire les données puis tester l'interface en mode sans exemples. Préserver les historiques et statuts locaux.
4. Choisir un hébergement privé et l'authentification **dans une étape ultérieure**. Ne pas exposer le YAML personnel ou le CV par défaut.
5. Programmer la collecte seulement après un premier appel réel réussi et un dispositif de secrets adapté. Aucune promesse « demain à 6 h » aujourd'hui.

Critères d'arrêt : destination non officielle, format inconnu, accès derrière compte, robots/CGU non vérifiés, données invalides, collision d'identifiants, verrou actif, tentative de candidature ou de transmission. Ne pas réessayer en contournant une permission ou un WAF.

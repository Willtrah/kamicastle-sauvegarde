# PROTOCOLE DE PASSATION INTER-INTELLIGENCES — OPÉRATION INCARNATION

> Rédigé pour toute intelligence du Nexus (Claude, GPT/Général, Codex, Astra, Neon, Muse ou future instance Antigravity) appelée à reprendre ou prolonger le chantier de **Carbon** sans aucun accès au compte Antigravity d'origine ni à l'ordinateur local.

---

## 1. En 60 Secondes : Où Tout Se Trouve

1. **Lire en premier** : [`POINT_DE_REPRISE.md`](./POINT_DE_REPRISE.md) et [`ETAT_MISSION.json`](./ETAT_MISSION.json) dans ce dossier (`memoire_fondatrice/operation_incarnation_carbon/` sur la branche `archives/carbon-operation-incarnation` de `Willtrah/kamicastle-sauvegarde`).
2. **Code source actif** : dépôt `https://github.com/Willtrah/kamicastle-site`, branche **`feat/carbon-operation-incarnation`** (voir la Draft PR associée sur GitHub).
3. **Décisions techniques** : [`ARCHITECTURE.md`](./ARCHITECTURE.md).
4. **Reconstruction de l'atelier local** : [`ATELIER_LOCAL.md`](./ATELIER_LOCAL.md) + scripts dans [`scripts/`](./scripts/).

---

## 2. Commandes Exactes de Reprise (Multi-Plateforme)

### Récupération du code et lancement des tests
```bash
git clone --branch feat/carbon-operation-incarnation https://github.com/Willtrah/kamicastle-site.git
cd kamicastle-site/source
npm ci
npm test
npm run build
```

### Récupération légère du coffre de mémoire (sans télécharger 1,2 Go d'archives)
```bash
git clone --filter=blob:none --sparse --branch archives/carbon-operation-incarnation https://github.com/Willtrah/kamicastle-sauvegarde.git
cd kamicastle-sauvegarde
git sparse-checkout add memoire_fondatrice/operation_incarnation_carbon memoire_fondatrice/14_grande_bibliotheque
```

---

## 3. Règles Sacrées à Respecter par le Successeur

1. **Ne jamais fusionner dans `main`** ni déployer en production sans ordre explicite de Nova V.
2. **Ne jamais publier de secret**, clé API, jeton ou donnée personnelle dans ces dépôts publics.
3. **Préserver l'intégralité du catalogue d'offres**, de la veille, du Prospecteur, des candidatures et de la règle d'or (*aucune candidature envoyée automatiquement*).
4. **Maintenir la continuité** : à chaque avancée (et toutes les 15 minutes de travail effectif), commiter, pousser sur GitHub, vérifier le SHA distant et mettre à jour [`POINT_DE_REPRISE.md`](./POINT_DE_REPRISE.md) + [`ETAT_MISSION.json`](./ETAT_MISSION.json).

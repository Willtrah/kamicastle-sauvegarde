---
name: career-ops-et-collecte-ethique
description: Patrons de qualification d'offres (grille A-H, détection ghost jobs) et bonnes pratiques de collecte web issues de career-ops et web-scraping-guide, alignés avec les garde-fou Nexus.
provenance:
  - TOUS_LES_SKILLS_ET_CONFIGS_CLAUDE.zip :: gemini_skills/career-ops/SKILL.md & gemini_skills/web-scraping-guide/SKILL.md
---

# Qualification Emploi (Career-Ops) & Collecte Responsable

> [!WARNING]
> **Règle absolue KAMI (alignée sur Mission 001 & `AGENTS.md`)** :
> - **Human-in-the-loop strict** : jamais d'envoi automatique de candidature ni d'email.
> - **Respect légal et technique** : aucun contournement de CAPTCHA, contrôle d'accès, authentification ou protection anti-bot. Les API officielles (France Travail IO, Adzuna, flux ATS publics des studios) priment toujours sur le scraping.

## 1. Apports réutilisables de `career-ops` pour Kami
- **Détection de « ghost jobs » & légitimité (Bloc G)** : vérifier ancienneté réelle, récurrence suspecte, cohérence entreprise/urlOrigine avant de promouvoir une annonce en *pose clé*.
- **Seuil strict de recommandation** : n'afficher en priorité haute que les offres dépassant le seuil de pertinence expliqué critère par critère (équivalent de la feuille d'exposition 24 images de Kami).
- **Analyse de patterns de refus** : croiser les critères manquants récurrents pour orienter la préparation ciblée (lien direct avec **VirtuoSimulator** et **L'Écho du futur**, Chapitre V).

## 2. Apports réutilisables de `web-scraping-guide` pour la veille légale
- **Choix gradué de l'outil** :
  1. Flux JSON/API officiels et endpoints publics documentés en premier.
  2. `requests` + parsing HTML léger pour pages statiques autorisées (ex. pages Carrières de studios 2D/mapping).
  3. Navigateur headless (`Playwright`) uniquement si rendu SPA indispensable et conforme aux conditions d'utilisation du site.
- **Hygiène de collecte** : `User-Agent` explicite identifiant le collecteur (ex. `KamiVeille`), limitation stricte de débit (rate-limiting), timeout réseau, et sauvegarde atomique avant remplacement du catalogue (comme préparé sur `google/france-travail-protection`).

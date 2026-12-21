# Chapitre XXXVI — Trois agents, une ligne rouge : Ninja, Détective et Scribe

Titre proposé par Bond, Nova5 baptise.

Réponse de Gemini Helium transmise par Nova5 le 21 décembre 2026, sections 3.3 à 5.1, rangée au Livre Magique. Contexte : Kamicastle, veille d'offres pour Joanna (2D cut-out, layout/posing, vidéo-mapping, France/Europe). Trois agents : l'Agent Ninja qui rapporte les offres, l'Agent Détective qui enquête sur les e-mails RH des offres déjà sur le site, et le troisième agent formulaires — nom provisoire **Agent Scribe**, à baptiser ensemble. Helium prépare techniquement ; Astra déclenchera le jour venu. Rien n'est envoyé sans choix et validation de Joanna ; les candidatures validées partent en lot par la fusion Super Kami, une par une avec progression : phase 1 e-mails, barre jusqu'à 100 %, puis phase 2 formulaires, barre plus lente.

## Ligne rouge LinkedIn / Facebook

La ligne rouge passe **avant** tout accès automatisé connecté. Le gain — quelques offres supplémentaires sans clic — ne justifie pas le risque de faire suspendre le compte LinkedIn ou Facebook personnel de Joanna, outil critique pour son réseau et son emploi dans l'animation. Aucun agent ne se connecte à ses comptes pour aspirer. Dépôt manuel d'un lien par Nova5 ou Joanna reste la voie propre pour ces sources.

## Désavantages d'abord

1. **Le rendement e-mail est surestimé.** Sur ~1 000 offres, souvent 120 à 350 studios distincts seulement, et 40 à 65 % des studios structurés n'affichent aucun e-mail RH public (ATS exclusif). Honnête : ~80 à 200 adresses uniques vérifiées, couvrant peut-être 200 à 450 offres. Les « 500 e-mails » supposent d'élargir studios/pays ou de viser « 500 offres actionnables » (e-mail vérifié OU formulaire prêt).
2. **Un agent poli est lent.** 1 requête / 3-5 s par domaine, plafond ~25 pages/mission, 50-100 studios/jour pour le Détective : la couverture prend des jours, pas une nuit.
3. **Le LLM ne décide rien seul.** Ni envoi, ni e-mail « prouvé », ni champ du profil, ni logiciel inventé, ni lien « encore ouvert », ni état de validation.
4. **La sécurité coûte.** Secrets hors Git, chiffrement du profil, utilisateurs Linux séparés, runbook de révocation : sans ça, un serveur compromis expose Joanna.

## Politesse d'un agent « comme un humain » (3.3)

- `robots.txt` et CGU vérifiés avant chaque nouveau domaine, cache 24 h.
- User-Agent honnête et stable, type `KamicastleBot/1.0 (+contact)`, jamais Googlebot déguisé, jamais d'empreintes randomisées pour tromper un WAF.
- Rythme : max 1 requête / ~3-5 s par domaine en HTML/Chromium, plafond ~25 pages/mission, 1 seul onglet Chromium actif.
- Erreurs : `Retry-After` respecté sur 429/503 ; 403, CAPTCHA ou écran de connexion = arrêt immédiat de la source, journal `blocked`, zéro contournement.

## Déduplication (3.4)

Trois clés : `canonical_url_hash` (hôte + chemin sans tracking), `identity_key` (studio + famille métier + ville + famille de contrat), `content_hash` + similarité texte (Jaccard/SimHash, seuil ≥ 0,85 dans un même studio). Même URL + même contenu = simple `last_verified_at`. Même URL + contenu différent = mise à jour historisée. URL différente + même studio + titre proche = doublon fusionné, URL ATS officielle en lien primaire. Offre fermée > 30 jours qui réapparaît = réouverture tracée `reopened_from_id`, nouvelle opportunité pour Joanna.

## Fraîcheur et liens morts (3.5)

`first_seen_at`, `published_at`, `last_verified_at`, âge max 45 jours. Revérification légère dans les 24 h avant validation ; 404/410/« poste pourvu » = `closed`. Si le lien meurt entre validation et envoi : phase 1, le dispatcher revérifie et passe en `EXPIRÉE_AVANT_ENVOI` sans envoyer, message clair à Joanna ; phase 2, Scribe bloque, capture preuve, même état.

## Rôle exact du LLM (3.6)

Utile : extraire les métadonnées structurées, expliquer le match en 2 lignes, brouillon ancré sur les lignes du CV. Interdit de décider seul : envoi, e-mail prouvé, profil, logiciel non listé, lien ouvert, validation. Coûts : extraction déterministe d'abord, petit modèle seulement sur contenu nouveau/modifié, JSON strict, texte tronqué ≤ 6 000-8 000 caractères, plafond ~0,002-0,01 €/offre, arrêt net au budget quotidien.

## Secrets et révocation en 5 minutes (3.7)

Variables d'environnement root-only ou coffre sops/age hors Git ; aucun secret dans React, Git, prompt ou logs (redaction automatique). Disque chiffré + chiffrement applicatif du profil Joanna et des payloads ; sauvegardes chiffrées avant S3. Utilisateur Linux dédié par service (`kami-ninja`, `kami-detective`, `kami-scribe`, `kami-dispatch`) ; seuls dispatch et scribe lisent le profil. Compromission : couper, révoquer clés API, SSH/jetons, mots de passe et sessions, vérifier les logs, reconstruire propre — jamais « réparer » une machine compromise.

## Preuves et parchemin (3.8)

Chaque offre embarque sa preuve : `source_url`, `captured_at`, extrait, `content_hash`, `score_breakdown_json`. Le parchemin quotidien est une requête agrégée vérifiable, jamais un récit LLM : sites interrogés et statuts, vues/nouvelles/mises à jour/doublons/rejetées par motif, coût LLM exact, liens des 5 meilleures « poses clés », alertes `needs_human`.

## Agent Détective : échelle de confiance (4.1-4.5)

Ordre de fiabilité : mailto de l'offre officielle, page carrières/contact RH officielle, page ATS officielle = `PROUVE_OFFICIEL` ; mentions légales seulement si adresse recrutement dédiée, sinon `PROBABLE_NON_PROUVE` ; communiqué/post public copié manuellement ou annuaire pro = `CORROBORE_DEUX_SOURCES` si croisé avec le domaine officiel. **Interdit** : deviner `prenom.nom@`, permutations, bases achetées, adresses privées, fuites. Seuls `PROUVE_OFFICIEL` et `CORROBORE_DEUX_SOURCES` reçoivent une candidature automatisée après validation Joanna.

Rattachement : contact spécifique à l'offre avant générique RH ; filtre négatif strict (presse, billetterie, support, legal, compta, sales, noreply…) ; `contact@`/`info@` seulement très petit studio sans ATS, étiqueté « boîte générale — à confirmer » ; adresse liée au couple (studio, pays).

Vérification passive seulement : syntaxe, DNS/MX, page source toujours en ligne avec l'adresse exacte. **Aucun e-mail de test, aucune sonde SMTP** : spam, catch-all, listes noires. Hard bounce = contact rejeté, alerte claire, bascule formulaire ; soft bounce = 2 retries différés puis échec lisible.

Fraîcheur : re-contrôle 60-90 jours, page source revérifiée avant lot si > 30 jours. File priorisée : poses clés récentes, puis ≤ 45 jours, puis studios multi-offres. RGPD : adresse fonctionnelle = usage légitime pour répondre à une offre ; adresse nominative = donnée personnelle, seulement si contact de candidature explicite, conservation courte, aucune revente.

## Agent Scribe, nom provisoire (5.1)

Troisième agent : formulaires pré-remplis depuis une fiche technique Joanna prête à rentrer, facilement pré-remplissables, **jamais d'envoi sans la volonté de Joanna**. Phase 2 après la phase 1 e-mails, barre de progression plus lente. Nom « Scribe » provisoire, à trouver ensemble. La suite de la réponse Helium (jusqu'où pré-remplir honnêtement) reste à transmettre et ranger.

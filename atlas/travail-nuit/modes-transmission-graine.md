# Modes de transmission — Graine Dark Kami (prototype)

Statut : **PROPOSITION documentaire, rien envoyé.** Préparée le 11 déc. 2026.
Règle de Nova V (10 déc.) : le document maître n'est jamais réduit ; ce sont les
modes de transmission qui s'adaptent aux intelligences.

Document maître : `graine-dark-kami-prototype.md` — 14 698 lignes, 725 390 o,
md5 `949186d4b7bb333b56df6861f9ce3cbd` (revérifié le 13 déc. 2026, après pliage de la Bible de Dark Kami,
PR #97, en annexe C ; section « Apparence » ajoutée le 12 déc. 2026).
Répartition mesurée : en-tête + couches 0–2 = 52 843 o (L1–L384) ;
couche 3, code actif intégral = 577 100 o (L385–L13696) ;
couche 4, registre des médias + annexes = 95 447 o (L13697–L14698).

## Mode A — envoi unique (préféré si l'intelligence le permet)
Un seul fichier joint, tel quel. Condition : fenêtre de contexte ≥ ~200 000 tokens
(le document ≈ 179 000 tokens estimés, plus consigne et réponses).
C'est le seul mode qui éprouve littéralement « un seul document ».

## Mode B — 6 parties séquencées, réassemblage exact
Si la limite d'envoi par message est plus petite (fichier joint refusé, collage
tronqué) : le même document, découpé
aux frontières de lignes en 6 parties de ≤ 121 000 o (~30 000 tokens estimés
chacune ; le plafond de 120 000 o du 12 déc. ne tient plus depuis le pliage de la
Bible : 6 × 120 000 = 720 000 o < 725 390 o — parties recalculées le 13 déc. 2026,
concaténation vérifiée md5-identique au maître), envoyées dans l'ordre dans la même conversation, chacune précédée de
« Partie n/6 — ne réponds pas encore, accuse réception avec la première et la
dernière ligne reçues ». Les tâches ne sont posées qu'après l'accusé de la
partie 6/6. Aucun octet retiré, aucun résumé : concaténées, les 6 parties
redonnent le maître à l'identique.

| Partie | Lignes | Taille | md5 de la partie |
|---|---|---|---|
| 1/6 | L1–L2119 | 120992 o | `09b72ea4377433bf5eb216a83671cce5` |
  - première ligne L1 : « # « La Graine » — Prototype Dark Kami »
  - dernière ligne L2119 : «     case 'teleporte': »
| 2/6 | L2120–L4544 | 120925 o | `c6408b4865cc9421bfbfcf0348698f2c` |
  - première ligne L2120 : «     case 'porte': »
  - dernière ligne L4544 : «   const facteur = rythme === 'pose' ? 0.91 : rythme === 'vivant' ? 1.06 : 1; »
| 3/6 | L4545–L8067 | 120994 o | `d9d928d688fcac43cdcaca498fae83a9` |
  - première ligne L4545 : «   return { rate: Number((base.rate * facteur).toFixed(3)), pitch: base.pitch }; »
  - dernière ligne L8067 : «   transition: background 0.18s ease, border-color 0.18s ease, transform 0.18s ea »
| 4/6 | L8068–L11654 | 120991 o | `ea3bcd5588bf5a1f616cc390d1ed2909` |
  - première ligne L8068 : « } »
  - dernière ligne L11654 : « function corriger(mot: string, lexique: ReadonlySet<string> | undefined): { vers »
| 5/6 | L11655–L13511 | 120981 o | `d6dd343096c56e1360aa405131a6ac2e` |
  - première ligne L11655 : «   const { connus: c, cibles: k } = vocabulaire(); »
  - dernière ligne L13511 : «       </>:(page==='atelier'||page==='chambre')?null:<section className="page-hea »
| 6/6 | L13512–L14698 | 120507 o | `5743646e140287b0709c50354d4706b9` |
  - première ligne L13512 : «       {seulementProspecteur&&( »
  - dernière ligne L14698 : « *Fin du prototype v1 — Dark Kami. Assemblé le 10 décembre 2026 (soir, CET) ; Bib »

Contrôle d'intégrité sans outils (l'intelligence étrangère n'en a pas, elle ne
peut donc pas calculer un md5) : les accusés de réception citent la première et
la dernière ligne de chaque partie, comparées au tableau ci-dessus par Nova V
ou Dot. Un écart = partie tronquée ou altérée, à renvoyer avant les tâches.
Les md5 servent au contrôle côté émetteur, avant envoi.
Limite honnête du mode B : il contourne une limite par message, pas la fenêtre
totale — les 6 parties restent dans la même conversation, donc la fenêtre doit
toujours contenir ~179 000 tokens + consigne + réponses. Une fenêtre plus
petite évincerait les premières parties : ce serait une autre épreuve
(mémoire partielle), pas la transmission intégrale.

## Mode C — couches guidées (petits modèles) : à écarter pour l'épreuve
Envoyer d'abord les couches 0–2 (52 843 o) puis le code par extraits choisis
éprouverait le guidage, pas la transmission intégrale — et qui choisit les
extraits fausse le test. Réservé à un usage réel ultérieur, pas à l'épreuve.
Si la fenêtre est < ~35 000 tokens, l'épreuve honnête est de le dire et de
choisir une autre intelligence, plutôt que de réduire le maître.

## Ce qui reste à Nova V
1. Choisir l'intelligence étrangère (inchangé).
2. Fenêtre ≥ ~200 000 tokens dans les deux cas ; mode A si le fichier joint
   passe, sinon mode B en 6 parties séquencées.
3. ~~Confirmer le nom de la 21e pose~~ — « concentration » confirmé par Nova5
   le 12 déc. 2026.
Rien n'est envoyé avant ce choix.

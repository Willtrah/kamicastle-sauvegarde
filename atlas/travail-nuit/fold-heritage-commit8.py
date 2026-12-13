#!/usr/bin/env python3
"""Plie la vérification INDEX_HERITAGE_CLAUDE_FABLE.md (9 déc. 2026, 11:10 CET,
rév. 110e8b9, 322 lignes — voir verification-index-heritage-20261209.md)
dans l'index à 37 fiches, en vue d'un commit 8. Ne publie rien.
Usage : python3 fold-heritage-commit8.py  (depuis travail-nuit/)
Idempotent : une seconde exécution ne change rien (garde sur la date 11:10 CET).
"""
import json
import sys
from pathlib import Path

ICI = Path(__file__).resolve().parent
INDEX = ICI / "index-filiations.json"

HERITAGE_URL = (
    "https://github.com/Willtrah/kamicastle-sauvegarde/blob/"
    "110e8b96de158603424de190704dfa281038c83f/memoire_fondatrice/"
    "08_heritage_claude_fable/INDEX_HERITAGE_CLAUDE_FABLE.md"
)
MARQUE = "lu intégralement le 9 déc. 2026, 11:10 CET"
FICHES = [
    "fable-table-lumineuse",
    "fable-chateau-papier-360",
    "fable-sablier-nexus",
    "fable-petit-dejeuner-royal",
    "fable-score-24ips-dialogue",
]
FICHES_PARTIELLES = FICHES[:3]

index = json.loads(INDEX.read_text(encoding="utf-8"))
assert len(index["inventions"]) == 37

# 1. limites[0] : retirer l'index Héritage de la liste des non-vérifiés.
# (Fragment sans apostrophe : l'original utilise des apostrophes typographiques.)
lim = index["limites"][0]
frag = "le contenu intégral de INDEX_HERITAGE_CLAUDE_FABLE.md, "
if MARQUE not in lim:
    assert frag in lim, "fragment Heritage introuvable dans limites[0]"
    lim = lim.replace(frag, "", 1)
    suite = (
        " SUITE \u2014 9 d\u00e9c. 2026, 11:10 CET : le contenu int\u00e9gral "
        "d\u2019INDEX_HERITAGE_CLAUDE_FABLE.md " + MARQUE +
        " (322 lignes, r\u00e9vision fixe 110e8b9, lecture par le navigateur, "
        "l\u2019appel get_file_contents ayant \u00e9chou\u00e9 sur une erreur "
        "DNS du service MCP \u2014 ni 404 ni preuve d\u2019absence) ; il ne "
        "fait plus partie des non-v\u00e9rifi\u00e9s."
    )
    lim = lim + suite
    index["limites"][0] = lim

# 2. relance_429 : ajouter la suite datée, sans réécrire l'historique 07:00 / 08:12.
rel = index["relance_429"]
if MARQUE not in rel:
    assert "Restent non vérifiés : contenu intégral d'INDEX_HERITAGE_CLAUDE_FABLE.md" in rel
    rel = rel.replace(
        "Restent non vérifiés : contenu intégral d'INDEX_HERITAGE_CLAUDE_FABLE.md, "
        "contenu du prompt Antigravity (absent comme fichier), date de claude/beta-fable.",
        "Restent non vérifiés : contenu du prompt Antigravity (absent comme fichier), "
        "date de claude/beta-fable. SUITE — 9 déc. 2026, 11:10 CET : contenu intégral "
        "d'INDEX_HERITAGE_CLAUDE_FABLE.md " + MARQUE + " (322 lignes, révision fixe "
        "110e8b9, lecture navigateur ; get_file_contents en erreur DNS MCP, non relancé). "
        "Contenu constaté : secteur 08, 9 sous-dossiers, 8 scripts de workflows, journal "
        "maître Claude (22 Mo, 64 fragments), 623 réels (affirmation du fichier, non "
        "recomptée), actifs Higgsfield, configs MCP. Prudence : le fichier affirme "
        "64 fiches d'agents mais son tableau répète plusieurs libellés — le nombre "
        "d'agents distincts n'est pas établi par cette lecture. Preuve ajoutée aux "
        "5 fiches fable-* concernées. Les 3 fiches fable-* restent en lecture "
        "« partielle » pour un seul motif : la date de création de claude/beta-fable "
        "n'est toujours pas affichée par GitHub.",
    )
    index["relance_429"] = rel

# 3. Les 5 fiches concernées : preuve + (pour les 3 partielles) précision du blocage.
for fiche in index["inventions"]:
    if fiche["id"] not in FICHES:
        continue
    if HERITAGE_URL not in fiche["preuves"]:
        fiche["preuves"].append(HERITAGE_URL)
    if fiche["id"] in FICHES_PARTIELLES and MARQUE not in fiche["lecture_bloquee"]:
        fiche["lecture_bloquee"] += (
            " ; contenu d'INDEX_HERITAGE_CLAUDE_FABLE.md " + MARQUE +
            " (rév. 110e8b9, 322 lignes) — ne fait plus partie du blocage"
        )
    if fiche["id"] == "fable-petit-dejeuner-royal":
        prudence = (
            "Prudence (vérification 9 déc. 2026, 11:10 CET) : l'index Héritage "
            "affirme 64 fiches d'agents dans 03_instructions_agents/, mais son "
            "tableau répète plusieurs libellés (ex. idees:alliee, lot:012, "
            "higgsfield:revue) — le nombre d'agents distincts n'est pas établi "
            "par cette lecture ; ne pas reprendre « 64 agents » comme un "
            "comptage vérifié indépendamment."
        )
        if prudence not in fiche["hypotheses"]:
            fiche["hypotheses"].append(prudence)
    if fiche["id"] == "fable-score-24ips-dialogue":
        vieille = (
            "Date de création de la PR #99 non établie (l'API publique consultée "
            "le 9 déc. 2026 n'a pas été relevée pour ce champ)."
        )
        neuve = (
            "Date de création de la PR #99 établie le 9 déc. 2026 ~09:11 CET "
            "(interface web GitHub) : 17 nov. 2026, 13:28 UTC — premier événement "
            "de la chronologie, pas de champ « created_at » distinct affiché."
        )
        if vieille in fiche["hypotheses"]:
            fiche["hypotheses"] = [
                neuve if h == vieille else h for h in fiche["hypotheses"]
            ]

# 4. Vérifications.
assert len(index["inventions"]) == 37
comptes = {}
for f in index["inventions"]:
    comptes[f["statut"]] = comptes.get(f["statut"], 0) + 1
assert comptes == index["comptes_par_statut"], (comptes, index["comptes_par_statut"])
import re
assert not re.search(r"[\w.+-]+@[\w-]+\.[\w.]+", json.dumps(index, ensure_ascii=False)), \
    "courriel trouvé dans l'index — ne pas générer"
for fiche in index["inventions"]:
    if fiche["id"] in FICHES:
        assert HERITAGE_URL in fiche["preuves"], fiche["id"]
INDEX.write_text(json.dumps(index, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print("OK : index plié — 5 fiches avec preuve Héritage, limites + relance_429 mis à jour,")
print("      hypothèse PR #99 corrigée (17 nov. 2026, 13:28 UTC), comptes inchangés", comptes)
print("OK : idempotent — relancer ce script ne change rien.")
sys.exit(0)

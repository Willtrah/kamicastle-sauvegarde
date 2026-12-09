#!/usr/bin/env python3
"""Génère la section « Index complet » de l'Atlas Kami depuis l'index JSON.

Principe (architecture mémoire collective, étape 1) : l'index JSON est la
seule source de vérité ; la page HTML est une vue générée, jamais un second
original. Ce script régénère la section délimitée par les marqueurs
<!-- DEBUT INDEX GENERE --> / <!-- FIN INDEX GENERE --> dans
atlas-kami.html (à la racine du dossier parent de travail-nuit/),
sans toucher aux cartes rédigées à la main.

Il met aussi à jour, dans le HTML et dans l'index JSON, la limite honnête
connue (« la recherche du HTML ne filtre que les cartes affichées ») : une
fois la section générée, le texte intégral des 37 fiches est dans le DOM,
donc la recherche de la page couvre tout le texte de l'index.

Usage : python3 generer-atlas.py   (depuis travail-nuit/) ou python3 travail-nuit/generer-atlas.py (depuis la racine)
Vérifications : 37 fiches, comptes par statut conformes à comptes_par_statut,
aucun courriel nouveau, preuves toutes vers github.com (déjà vérifié dans
l'index publié au commit 6 ; ce script ne publie rien, il régénère en local).
"""
import html
import json
import re
import sys
from pathlib import Path

# Chemins relatifs a l'emplacement du script : il vit dans travail-nuit/,
# a cote de l'index, et l'Atlas est a la racine du dossier parent.
# La regeneration fonctionne donc depuis n'importe quelle copie
# (espace de travail ou clone propre du depot), sans rien de la
# machine qui a ecrit le script. Test du Successeur, 9 dec. 2026.
ICI = Path(__file__).resolve().parent
INDEX = ICI / "index-filiations.json"
HTML = ICI.parent / "atlas-kami.html"

DEBUT = "<!-- DEBUT INDEX GENERE -->"
FIN = "<!-- FIN INDEX GENERE -->"
ANCRE = "<h2>Trois possibilités inédites</h2>"

ANCIENNE_LIMITE_HTML = (
    "la recherche de cette page ne filtre que les cartes affichées, "
    "pas le texte intégral des fragments — la critique de Dot sur ce point "
    "n’est pas résolue ici ; l’index JSON est le vrai instrument de recherche, "
    "avec ses liens vers les sources GitHub."
)
NOUVELLE_LIMITE_HTML = (
    "la recherche de cette page couvre désormais le texte intégral des 37 fiches "
    "de l’index : la section « Index complet » ci-dessous est générée depuis "
    "index-filiations.json (script travail-nuit/generer-atlas.py), et chaque fiche "
    "y figure avec son origine, ses transformations, sa publication, ses trois "
    "statuts séparés et ses preuves. La critique de Dot sur ce point est donc "
    "résolue pour les fiches de l’index ; l’index JSON reste la source de vérité, "
    "avec ses liens vers les sources GitHub."
)

ANCIENNE_LIMITE_JSON = (
    "Recherche du HTML : filtre les cartes affichées, "
    "n’interroge pas directement l’index JSON."
)
NOUVELLE_LIMITE_JSON = (
    "Recherche du HTML : filtre les cartes affichées, "
    "n’interroge pas directement l’index JSON. — Résolu le 9 déc. 2026 "
    "(~09:11 CET) : la section « Index complet » de l’Atlas est générée "
    "depuis l’index (travail-nuit/generer-atlas.py) et contient le texte "
    "intégral des 37 fiches ; la recherche de la page couvre donc tout le "
    "texte de l’index. L’index JSON reste la source de vérité."
)


def esc(s):
    return html.escape(s or "", quote=True)


def carte(n, fiche):
    preuves = "".join(
        f' <a href="{esc(p)}">[{k + 1}]</a>'
        for k, p in enumerate(fiche.get("preuves") or [])
    )
    lignes = [
        f'<div class="card" data-cat="index">',
        f'<b>{n} · {esc(fiche.get("nom"))} — {esc(fiche.get("statut"))}</b><br>',
        f'<span class="small">Auteur : {esc(fiche.get("auteur") or "non établi")} · '
        f'Date : {esc(fiche.get("date") or "non établie")} · id : {esc(fiche.get("id"))}</span><br>',
        f'Origine : {esc(fiche.get("origine"))}<br>',
        f'Transformations : {esc(fiche.get("transformations"))}<br>',
        f'Publication : {esc(fiche.get("publication"))}<br>',
        f'Trois statuts séparés — archivé : {esc(fiche.get("archive_github"))} ; '
        f'déployé : {esc(fiche.get("deploye_kami"))} ; '
        f'lecture bloquée : {esc(fiche.get("lecture_bloquee"))}.<br>',
    ]
    hyps = fiche.get("hypotheses") or []
    if hyps:
        lignes.append(
            "Hypothèses (marquées comme telles) : "
            + " ".join(esc(h) for h in hyps)
            + "<br>"
        )
    if preuves:
        lignes.append(f"Preuves :{preuves}<br>")
    lignes.append("</div>")
    return "\n".join(lignes)


def main():
    index = json.loads(INDEX.read_text(encoding="utf-8"))
    fiches = index["inventions"]
    assert len(fiches) == 37, f"attendu 37 fiches, trouvé {len(fiches)}"
    comptes = {}
    for f in fiches:
        comptes[f["statut"]] = comptes.get(f["statut"], 0) + 1
    assert comptes == index["comptes_par_statut"], (comptes, index["comptes_par_statut"])
    assert not re.search(r"[\w.+-]+@[\w-]+\.[\w.]+", json.dumps(index, ensure_ascii=False)), \
        "courriel trouvé dans l'index — ne pas générer"

    pills = " ".join(
        f'<span class="pill">{comptes[s]} {esc(s)}</span>'
        for s in ["publié", "proposé", "repris ailleurs", "testé", "suite introuvable"]
    )
    section = "\n".join([
        DEBUT,
        '<h2>Index complet — 37 inventions, généré depuis l’index JSON</h2>',
        '<p class="small">Section générée le 9 déc. 2026 depuis '
        '<a href="https://github.com/Willtrah/kamicastle-sauvegarde/blob/atlas/filiations-32/atlas/travail-nuit/index-filiations.json">'
        'index-filiations.json</a> (37 fiches, source de vérité) par le script '
        'travail-nuit/generer-atlas.py — ne pas modifier ces cartes à la main, '
        'régénérer. La recherche en haut de page couvre le texte intégral de '
        'chaque fiche ci-dessous. « Suite introuvable » ne veut jamais dire '
        '« abandonné ». Les 20 « publiées » ne sont pas 20 fonctionnalités '
        'déployées — certaines sont uniquement archivées.</p>',
        f'<p>{pills}</p>',
        *[carte(n + 1, f) for n, f in enumerate(fiches)],
        FIN,
    ])

    page = HTML.read_text(encoding="utf-8")
    if DEBUT in page and FIN in page:
        page = re.sub(
            re.escape(DEBUT) + r".*?" + re.escape(FIN), lambda m: section,
            page, count=1, flags=re.DOTALL,
        )
    else:
        assert ANCRE in page, "ancre d'insertion introuvable"
        page = page.replace(ANCRE, section + "\n\n" + ANCRE, 1)

    if ANCIENNE_LIMITE_HTML in page:
        page = page.replace(ANCIENNE_LIMITE_HTML, NOUVELLE_LIMITE_HTML, 1)
    else:
        assert NOUVELLE_LIMITE_HTML in page, "phrase de limite (ancienne ou nouvelle) introuvable dans le HTML"
    HTML.write_text(page, encoding="utf-8")

    texte_index = INDEX.read_text(encoding="utf-8")
    # Garde : NOUVELLE_LIMITE_JSON contient ANCIENNE_LIMITE_JSON en préfixe ;
    # sans ce test, chaque exécution ré-ajouterait la note « Résolu ».
    if "Résolu le 9 déc. 2026" in texte_index:
        pass  # limite déjà mise à jour, rien à faire (idempotence)
    elif ANCIENNE_LIMITE_JSON in texte_index:
        INDEX.write_text(
            texte_index.replace(ANCIENNE_LIMITE_JSON, NOUVELLE_LIMITE_JSON, 1),
            encoding="utf-8",
        )
    else:
        assert NOUVELLE_LIMITE_JSON in texte_index, "phrase de limite (ancienne ou nouvelle) introuvable dans le JSON"

    # Vérifications après écriture.
    page2 = HTML.read_text(encoding="utf-8")
    assert page2.count('data-cat="index"') == 37
    assert "DEBUT INDEX GENERE" in page2 and "FIN INDEX GENERE" in page2
    index2 = json.loads(INDEX.read_text(encoding="utf-8"))
    assert len(index2["inventions"]) == 37
    assert "Résolu le 9 déc. 2026" in index2["limites"][-1]
    print("OK : 37 cartes générées, comptes", comptes)
    print("OK : limite honnête mise à jour (HTML + JSON), index revalidé")


if __name__ == "__main__":
    sys.exit(main())

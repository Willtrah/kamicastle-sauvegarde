"""Vérifie les liens épinglés du kit via Git ou des listes d'arbres GitHub. Lecture seule."""
import argparse
from collections import defaultdict
from functools import lru_cache
from pathlib import Path
import re
import subprocess
from urllib.parse import unquote

KIT = Path(__file__).resolve().parents[1]
MEMOIRE = "aea3711db5cd0d0b3c201c4d469deeb15373d7ac"
LIEN = re.compile(
    r"https://github\.com/Willtrah/kamicastle-(site|sauvegarde)/(blob|tree)/([0-9a-f]{40})/([^\s)#]+)"
)


def cibles():
    revisions = defaultdict(set)
    for page in KIT.rglob("*.md"):
        for repo, type_objet, sha, chemin in LIEN.findall(page.read_text(encoding="utf-8")):
            revisions[repo, sha].add((type_objet, unquote(chemin)))
    return revisions


def lire_arbre(repo, sha, options):
    if options.arbres:
        fichier = options.arbres / f"{repo}-{sha}.tsv"
        return {tuple(ligne.split("\t", 1)) for ligne in fichier.read_text(encoding="utf-8").splitlines()}
    depot = options.site if repo == "site" else options.memoire
    donnees = subprocess.check_output(
        ["git", "-C", str(depot), "ls-tree", "-z", "-r", "-t", "--full-tree", sha]
    )
    arbre = set()
    for entree in donnees.split(b"\0"):
        if entree:
            entete, nom = entree.split(b"\t", 1)
            arbre.add((entete.split()[1].decode("ascii"), nom.decode("utf-8")))
    return arbre


def bilan_memoire(arbre):
    racine = "memoire_fondatrice/"
    fichiers = {p for t, p in arbre if t == "blob"}
    secteur09 = racine + "09_orchestration_universelle_kami/"
    secteur11 = racine + "11_heritage_argon/"
    comptes = {
        "profils JSON du secteur 09": (secteur09 + "agents/AG-", ".json", 72),
        "workflows JSON du secteur 09": (secteur09 + "workflows/kami-", ".json", 13),
        "compétences Markdown suivies dans skills/": (secteur09 + "skills/", ".md", 7),
        "planches temporelles": (secteur11 + "01_ANALYSES_VIDEO/planches_temporelles/vague_", ".jpg", 7),
        "strips individuels": (secteur11 + "01_ANALYSES_VIDEO/planches_temporelles/strips_individuels/res_", "_strip.jpg", 105),
    }
    anomalies = []
    for nom, (debut, fin, attendu) in comptes.items():
        total = sum(p.startswith(debut) and p.endswith(fin) for p in fichiers)
        print(f"{nom} : {total}")
        if total != attendu:
            anomalies.append(f"{nom} : {total}, attendu {attendu} au SHA de référence")
    if any(p.startswith(secteur11 + "00_INDEX/MATRICE_EXTRACTION_105_VIDEOS.md") or
           re.match(r"(?:0[2-9]|10)_", p.removeprefix(secteur11)) for p in fichiers if p.startswith(secteur11)):
        anomalies.append("Argon : la liste des réalisations annoncées doit être réexaminée")
    return anomalies


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--site", type=Path, help="clone local de kamicastle-site")
    cli.add_argument("--memoire", type=Path, help="clone local de kamicastle-sauvegarde")
    cli.add_argument("--arbres", type=Path, help="instantanés complets <site|sauvegarde>-<sha>.tsv (type, tabulation, chemin)")
    opt = cli.parse_args()
    if not opt.arbres and (not opt.site or not opt.memoire):
        cli.error("Indiquer --site et --memoire ou bien --arbres")
    arbre = lru_cache(maxsize=None)(lambda repo, sha: lire_arbre(repo, sha, opt))
    revisions = cibles()
    erreurs = []
    total = 0
    try:
        for (repo, sha), chemins in sorted(revisions.items()):
            manquants = chemins - arbre(repo, sha)
            erreurs.extend(f"{repo}@{sha} {t} {p}" for t, p in sorted(manquants))
            total += len(chemins)
        erreurs.extend(bilan_memoire(arbre("sauvegarde", MEMOIRE)))
    except (OSError, UnicodeError, subprocess.CalledProcessError) as exc:
        cli.exit(2, f"Instantané indisponible : {exc}\n")
    print(f"{total} emplacements distincts ; {len(revisions)} couples dépôt/révision")
    if erreurs:
        cli.exit(1, "\n".join(erreurs) + "\n")
    print("Tous les chemins et types Git correspondent.")


if __name__ == "__main__":
    main()

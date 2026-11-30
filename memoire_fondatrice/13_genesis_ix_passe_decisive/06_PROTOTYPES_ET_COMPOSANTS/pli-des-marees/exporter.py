"""Assemble le prototype privé en une page locale sans réseau ni installation."""
import argparse
from pathlib import Path

RACINE = Path(__file__).resolve().parent
MODULES = ("moteur-genesis-v.mjs", "passerelle.mjs", "scene.mjs")


def assembler():
    morceaux = []
    for nom in MODULES:
        lignes = (RACINE / nom).read_text(encoding="utf-8").splitlines()
        for ligne in lignes:
            if ligne.startswith("import "):
                cible = ligne.rsplit("'", 2)[1].removeprefix("./")
                if nom != "scene.mjs" or cible not in MODULES[:2]:
                    raise ValueError(f"Import inattendu dans {nom}: {cible}")
                continue
            morceaux.append(ligne.removeprefix("export "))
    script = "\n".join(morceaux)
    balise = '<script type="module" src="./scene.mjs"></script>'
    page = (RACINE / "index.html").read_text(encoding="utf-8")
    if page.count(balise) != 1 or "</script" in script.lower():
        raise ValueError("Gabarit incompatible")
    return page.replace(balise, '<script type="module">\n' + script + "\n</script>")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("sortie", type=Path)
    sortie = cli.parse_args().sortie
    if sortie.resolve().parent == RACINE and sortie.name in {"index.html", *MODULES}:
        cli.error("Choisir une sortie distincte des sources")
    sortie.write_text(assembler(), encoding="utf-8")

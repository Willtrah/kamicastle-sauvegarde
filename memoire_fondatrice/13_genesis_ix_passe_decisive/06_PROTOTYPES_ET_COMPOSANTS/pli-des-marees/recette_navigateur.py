"""Recette facultative du parcours avec Playwright Python et Chromium déjà installés."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import expect, sync_playwright
from exporter import assembler

RACINE = Path(__file__).resolve().parent
CLE = "kami.genesis9.observatoire.passerelle.v1"


class Silence(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def jouer(page):
    page.locator("#dk").click()
    page.locator("#adopter").click()
    page.locator("#vol").focus()
    page.keyboard.press("Enter")
    expect(page.locator("#etat")).to_contain_text("Porte atteinte")
    assert page.locator("#tablier polygon").count() == 10
    for _ in range(5):
        page.locator("#avancer").press("Enter")
    expect(page.locator("#position")).to_contain_text("nouvelle aile")
    page.locator("#revenir").click()
    expect(page.locator("#position")).to_contain_text("au château")


def verifier(chromium=None):
    serveur = ThreadingHTTPServer(("127.0.0.1", 0), partial(Silence, directory=str(RACINE)))
    fil = Thread(target=serveur.serve_forever, daemon=True)
    fil.start()
    adresse = f"http://127.0.0.1:{serveur.server_port}/index.html"
    erreurs = []
    try:
        with sync_playwright() as p, TemporaryDirectory() as temporaire:
            navigateur = p.chromium.launch(executable_path=chromium)
            contexte = navigateur.new_context(viewport={"width": 1280, "height": 800})
            page = contexte.new_page()
            page.on("pageerror", lambda err: erreurs.append(str(err)))
            page.goto(adresse)
            page.locator("#vol").click()
            page.locator("#halte").click()
            expect(page.locator("#etat")).to_contain_text("rappelée")
            page.locator("#vol").click()
            expect(page.locator("#etat")).to_contain_text("près de Dark Kami")
            jouer(page)
            assert page.evaluate("(k) => localStorage.getItem(k)", CLE) is None
            page.locator("#garder").click()
            expect(page.locator("#memo")).to_contain_text("conservée")
            page.reload()
            expect(page.locator("#marche")).to_be_visible()
            autre = contexte.new_page()
            autre.goto(adresse)
            autre.locator("#oublier").click()
            expect(page.locator("#marche")).to_be_hidden()
            page.evaluate("(k) => localStorage.setItem(k, JSON.stringify({version:99}))", CLE)
            page.reload()
            expect(page.locator("#memo")).to_contain_text("autre version")
            jouer(page)
            expect(page.locator("#garder")).to_be_hidden()
            assert page.evaluate("(k) => JSON.parse(localStorage.getItem(k)).version", CLE) == 99
            print("Bureau · rappel, échec, victoire, cinq plis, conservation, autre onglet et version inconnue : OK")
            contexte.close()
            mobile = navigateur.new_context(viewport={"width": 390, "height": 844}, is_mobile=True,
                                             has_touch=True, reduced_motion="reduce", offline=True)
            page = mobile.new_page()
            page.on("pageerror", lambda err: erreurs.append(str(err)))
            reseau = []
            page.on("request", lambda r: reseau.append(r.url) if r.url.startswith(("http:", "https:")) else None)
            autonome = Path(temporaire) / "pli.html"
            autonome.write_text(assembler(), encoding="utf-8")
            page.goto(autonome.as_uri())
            jouer(page)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert not reseau
            print("Mobile simulé · fichier autonome hors ligne, mouvement réduit, clavier, largeur 390 px : OK")
            mobile.close()
            prive = navigateur.new_context(reduced_motion="reduce")
            prive.add_init_script("Storage.prototype.getItem = Storage.prototype.setItem = () => { throw Error('indisponible'); };")
            page = prive.new_page()
            page.on("pageerror", lambda err: erreurs.append(str(err)))
            page.goto(adresse)
            jouer(page)
            page.locator("#garder").click()
            expect(page.locator("#memo")).to_contain_text("inaccessible")
            print("Stockage refusé · jeu, retour et message explicite : OK")
            assert not erreurs, erreurs
            navigateur.close()
    finally:
        serveur.shutdown()
        serveur.server_close()
        fil.join()


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--chromium", help="Chemin facultatif du Chromium installé")
    verifier(cli.parse_args().chromium)

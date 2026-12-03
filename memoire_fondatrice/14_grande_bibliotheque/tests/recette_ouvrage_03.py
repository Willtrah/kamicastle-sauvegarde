import argparse
import functools
import http.server
import json
import os
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

BIBLIO_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=str(BIBLIO_ROOT))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    thread = threading.Thread(target=srv.serve_forever, daemon=True)
    thread.start()
    return srv, srv.server_port


def launch_browser(p, explicit_path=None):
    exe = explicit_path or (str(DEFAULT_CHROME) if DEFAULT_CHROME.exists() else None)
    kwargs = {"headless": True}
    if exe:
        kwargs["executable_path"] = exe
    return p.chromium.launch(**kwargs)


def run_suite(chromium_path=None):
    srv, port = start_server()
    base = f"http://127.0.0.1:{port}/ouvrages/03_forge_3d_vfx_cinematique/Ouvrage_03_Forge_3D_VFX_Cinematique.html"
    try:
        with sync_playwright() as p:
            browser = launch_browser(p, chromium_path)

            # 1. Desktop 1440x900
            ctx = browser.new_context(viewport={"width": 1440, "height": 900})
            pg = ctx.new_page()
            errors = []
            pg.on("pageerror", lambda exc: errors.append(f"pageerror:{exc}"))
            pg.on("console", lambda msg: errors.append(f"console:{msg.text}") if msg.type == "error" else None)

            pg.goto(base, wait_until="networkidle")
            assert pg.locator("#page-indicator").inner_text().strip() == "Chapitre 1 / 5"

            # Navigation chapitres + persistance marque-page
            pg.click("#next-btn")
            assert pg.locator("#page-indicator").inner_text().strip() == "Chapitre 2 / 5"
            pg.reload(wait_until="networkidle")
            assert pg.locator("#page-indicator").inner_text().strip() == "Chapitre 2 / 5"

            # 4 modes de démonstration du laboratoire Forge 3D
            for mode in ("terrain", "flipbook", "spotlight", "nyoibo"):
                pg.click(f'#lab-mode-nav button[data-demo="{mode}"]')
                pg.click("#action-b-btn")
                assert pg.locator("#sim-kpis .kpi").count() >= 4, f"KPIs manquants pour {mode}"

            # Canvas non vide & pointeur
            box = pg.locator("#lab-canvas").bounding_box()
            assert box and box["width"] > 200 and box["height"] > 120
            pg.mouse.move(box["x"] + box["width"] * 0.65, box["y"] + box["height"] * 0.45)
            pg.locator("#main-slider").fill("75")
            pg.locator("#main-slider").dispatch_event("input")

            # Arsenal Secteur 16 + filtres
            pg.click("#tab-vault-btn")
            pg.wait_for_selector("#vault-view:not(.hidden)")
            total_text = pg.locator("#vault-count").inner_text()
            assert "modules" in total_text
            pg.select_option("#vault-pillar-filter", "eal")
            eal_cards = pg.locator("#vault-grid .item-card").count()
            assert eal_cards >= 2, f"Trop peu de cartes EAL ({eal_cards})"
            pg.fill("#vault-search", "Kiwi")
            kiwi_cards = pg.locator("#vault-grid .item-card").count()
            assert kiwi_cards >= 1, "Recherche Kiwi absente dans l'Arsenal"

            # Réinitialisation marque-page
            pg.click("#reset-bookmark-btn")
            assert pg.locator("#page-indicator").inner_text().strip() == "Chapitre 1 / 5"
            assert not errors, errors
            ctx.close()

            # 2. Mobile 390x844 tactile + prefers-reduced-motion
            m_ctx = browser.new_context(
                viewport={"width": 390, "height": 844},
                has_touch=True,
                is_mobile=True,
                reduced_motion="reduce",
            )
            mpg = m_ctx.new_page()
            m_errors = []
            mpg.on("pageerror", lambda exc: m_errors.append(f"pageerror:{exc}"))
            mpg.on("console", lambda msg: m_errors.append(f"console:{msg.text}") if msg.type == "error" else None)

            mpg.goto(base, wait_until="networkidle")
            mpg.click('#lab-mode-nav button[data-demo="spotlight"]')
            mpg.click("#tab-vault-btn")
            mpg.wait_for_selector("#vault-view:not(.hidden)")
            mpg.click("#tab-reader-btn")
            overflow = mpg.evaluate("document.documentElement.scrollWidth > window.innerWidth")
            assert not overflow, "Débordement horizontal détecté sur mobile 390px"
            assert not m_errors, m_errors
            m_ctx.close()

            browser.close()
            print(json.dumps({
                "ok": True,
                "desktop_1440": {"bookmark_restored": True, "modes_checked": 4, "eal_cards": eal_cards, "kiwi_cards": kiwi_cards},
                "mobile_390px": {"horizontal_overflow": overflow, "reduced_motion": True},
                "errors": 0,
            }, ensure_ascii=False, indent=2))
    finally:
        srv.shutdown()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--chromium", help="Chemin explicite binaire Chromium/Chrome")
    args = ap.parse_args()
    run_suite(args.chromium)

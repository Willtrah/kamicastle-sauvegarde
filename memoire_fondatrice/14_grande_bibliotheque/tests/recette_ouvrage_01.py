#!/usr/bin/env python3
"""Recette navigateur Playwright (Chrome headless) sur Ouvrage_01_Liquid_Glass.html :
- Desktop 1440x900 + Mobile tactile 390x844
- Prise du livre depuis le rayonnage, feuilletage, persistance marque-page localStorage
- Bascule Niveaux 1 / 2 / 3, curseur IOR, mode Calme (reduced-motion), zéro erreur JS.
"""
import argparse
import functools
import http.server
import json
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
BOOK_DIR = HERE.parent / "ouvrages" / "01_liquid_glass"


def run_suite(chromium_path=None):
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(BOOK_DIR))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = srv.server_address[1]
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    url = f"http://127.0.0.1:{port}/Ouvrage_01_Liquid_Glass.html"

    try:
        with sync_playwright() as p:
            launch_kw = {"headless": True}
            if chromium_path:
                launch_kw["executable_path"] = chromium_path
            else:
                launch_kw["channel"] = "chrome"
            browser = p.chromium.launch(**launch_kw)

            # 1. Desktop 1440x900
            ctx = browser.new_context(viewport={"width": 1440, "height": 900})
            pg = ctx.new_page()
            errors = []
            pg.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
            pg.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)

            pg.goto(url, wait_until="networkidle")
            pg.locator("#open-book-btn").click()
            pg.wait_for_selector("#view-reader:not([hidden])")

            # Aller au Chapitre 2 (équations Snell/Fresnel)
            pg.locator("#next-page-btn").click()
            pg.locator("#next-page-btn").click()
            ch_text = pg.text_content("#chapter-view")
            assert "Snell-Descartes" in ch_text, "Chapitre 2 attendu"
            badge = pg.text_content("#page-badge").strip()
            assert badge == "Page 3 / 8", badge

            # Rechargement -> reprise automatique sur Page 3 / 8
            pg.reload(wait_until="networkidle")
            assert pg.text_content("#page-badge").strip() == "Page 3 / 8", "Reprise localStorage échouée"

            # Bascule Niveau 2 (Canvas Snell), Niveau 1 (CSS), puis Niveau 3 (WebGL2 ou repli)
            pg.locator('button[data-level="2"]').click()
            status2 = pg.text_content("#backend-badge")
            assert "Niveau 2" in status2, status2

            pg.locator('button[data-level="1"]').click()
            assert not pg.locator("#css-lens-overlay").is_hidden(), "Lentille CSS Niveau 1 doit être visible"

            pg.locator('button[data-level="3"]').click()
            status3 = pg.text_content("#backend-badge")
            assert ("Niveau 3" in status3) or ("Niveau 2" in status3), status3

            # Changer dimension Sakura & IOR 1.90 (compatible toutes versions Playwright sur <input type="range">)
            pg.locator('button[data-dim="sakura"]').click()
            pg.locator("#ctrl-ior").evaluate(
                "el => { el.value = '1.90'; el.dispatchEvent(new Event('input', { bubbles: true })); }"
            )
            assert pg.text_content("#val-ior").strip() == "1.90"

            # Mode Calme -> repli Niveau 1 automatique depuis Niveau 3
            pg.locator("#ctrl-calm").check()
            assert "Repli Calme" in pg.text_content("#backend-badge")
            assert not pg.locator("#css-lens-overlay").is_hidden()

            assert not errors, errors
            ctx.close()

            # 2. Mobile tactile 390x844 + prefers-reduced-motion: reduce
            m_ctx = browser.new_context(
                viewport={"width": 390, "height": 844},
                has_touch=True,
                reduced_motion="reduce",
            )
            mpg = m_ctx.new_page()
            m_errors = []
            mpg.on("pageerror", lambda e: m_errors.append(str(e)))
            mpg.goto(url, wait_until="networkidle")
            mpg.locator("#open-book-btn").click()
            assert mpg.locator("#ctrl-calm").is_checked(), "reduced-motion doit activer le mode calme au chargement"
            overflow = mpg.evaluate("document.documentElement.scrollWidth > window.innerWidth")
            assert not overflow, "Aucun débordement horizontal toléré sur mobile 390 px"
            assert not m_errors, m_errors
            m_ctx.close()

            browser.close()
            print(json.dumps({
                "ok": True,
                "desktop": {"page_restored": badge, "level2": status2, "level3": status3},
                "mobile_390px": {"reduced_motion_calm": True, "horizontal_overflow": overflow},
                "errors": 0,
            }, ensure_ascii=False, indent=2))
    finally:
        srv.shutdown()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--chromium", help="Chemin explicite binaire Chromium/Chrome")
    args = ap.parse_args()
    run_suite(args.chromium)

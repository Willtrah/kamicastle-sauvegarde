#!/usr/bin/env python3
"""Recette navigateur Playwright (Chrome headless) sur Ouvrage_02_Atlas_3D_Intelligences.html :
- Desktop 1440x900 + Mobile tactile 390x844 + prefers-reduced-motion: reduce
- Navigation chapitres, persistance marque-page localStorage
- Bascule des 5 modes Canvas (Orbit / Shards / Dragon / Bloom / Origami)
- Filtrage du Corpus 99 + 44 dépôts + Simulateur Infinity, zéro erreur JS.
"""
import argparse
import functools
import glob
import http.server
import json
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
BOOK_DIR = HERE.parent / "ouvrages" / "02_atlas_threejs_intelligences"


def find_chromium():
    cands = sorted(glob.glob("/root/.cache/ms-playwright/chromium*/chrome-linux/chrome")) + sorted(
        glob.glob("/home/antigravity/.cache/ms-playwright/chromium*/chrome-linux/chrome")
    )
    for c in cands:
        if Path(c).exists():
            return c
    return None


def run_suite(chromium_path=None):
    exe = chromium_path or find_chromium()
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(BOOK_DIR))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = srv.server_address[1]
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    url = f"http://127.0.0.1:{port}/Ouvrage_02_Atlas_3D_Intelligences.html"

    try:
        with sync_playwright() as p:
            launch_kw = {"headless": True}
            if exe:
                launch_kw["executable_path"] = exe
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
            pg.locator("#next-btn").click()
            assert pg.text_content("#page-indicator").strip() == "Chapitre 2 / 5"

            # Persistance localStorage au rechargement
            pg.reload(wait_until="networkidle")
            assert pg.text_content("#page-indicator").strip() == "Chapitre 2 / 5", "Reprise marque-page échouée"

            # Bascule sur les 5 démos canvas
            for mode in ["shards", "dragon", "bloom", "origami", "orbit"]:
                pg.locator(f'button[data-demo="{mode}"]').click()
                pressed = pg.locator(f'button[data-demo="{mode}"]').get_attribute("aria-pressed")
                assert pressed == "true", f"Mode {mode} non activé"

            # Corpus 99 & 44 dépôts & Simulateur Infinity
            pg.locator("#tab-vault-btn").click()
            pg.wait_for_selector("#vault-view:not(.hidden)")
            assert "99 / 99 vidéos" in pg.text_content("#vault-count")

            pg.locator("#vault-search").fill("vgpu")
            assert "1 / 99 vidéos" in pg.text_content("#vault-count")

            pg.locator("#vault-search").fill("")
            pg.locator("#sub-repos-btn").click()
            assert "44 / 44 dépôts" in pg.text_content("#vault-count")

            pg.locator("#sub-inf-btn").click()
            sim_text = pg.text_content("#inf-sim-box")
            assert "RAM Infinity hibernée" in sim_text

            assert not errors, errors
            ctx.close()

            # 2. Mobile 390x844 tactile + prefers-reduced-motion
            m_ctx = browser.new_context(
                viewport={"width": 390, "height": 844},
                has_touch=True,
                reduced_motion="reduce",
            )
            mpg = m_ctx.new_page()
            m_errors = []
            mpg.on("pageerror", lambda e: m_errors.append(str(e)))
            mpg.on("console", lambda m: m_errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
            mpg.goto(url, wait_until="networkidle")
            mpg.locator('button[data-demo="origami"]').click()
            overflow = mpg.evaluate("document.documentElement.scrollWidth > window.innerWidth")
            assert not overflow, "Aucun débordement horizontal toléré sur mobile 390px"
            assert not m_errors, m_errors
            m_ctx.close()

            browser.close()
            print(json.dumps({
                "ok": True,
                "desktop_1440": {"bookmark_restored": True, "modes_checked": 5, "vault_99": True, "repos_44": True},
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

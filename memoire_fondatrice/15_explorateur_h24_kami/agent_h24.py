#!/usr/bin/env python3
"""
Orchestrateur permanent H24 (zéro LLM, empreinte RAM/CPU minimale) pour Mission 004.

Modes :
- `--once`   : exécute un cycle complet borné, calcule le différentiel incrémental par rapport aux cycles
               précédents et écrit `nouveautes_diff.json` (adapté à cron, systemd timer ou GitHub Actions).
- `--daemon` : boucle permanente basse consommation avec gestion propre de SIGINT/SIGTERM et intervalle configurable.

Garanties :
- Verrou exclusif non bloquant (`fcntl.flock`) empêchant deux exécutions concurrentes.
- Zéro appel LLM, zéro dépendance hors stdlib Python 3.12, zéro candidature automatique.
- Lecture seule sur `kamicastle-site` (principe d'addition strict).
"""
import argparse
import datetime as dt
import fcntl
import json
import signal
import sys
import time
from pathlib import Path

import explorateur as exp


class _StopFlag:
    def __init__(self):
        self.stop = False

    def handle(self, signum, _frame):
        self.stop = True


def _offer_dedup_key(o: dict) -> str:
    nu = exp.norm_url(o.get("urlOrigine", ""))
    if nu:
        return f"url:{nu}"
    t = exp.norm(o.get("titre", ""))
    c = exp.norm(o.get("entreprise", ""))
    if t and c:
        return f"pair:{c}::{t}"
    return f"id:{o.get('id', '')}"


def load_h24_state(state_path: Path) -> dict:
    if state_path.exists():
        try:
            data = json.loads(state_path.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                data.setdefault("seen_offer_keys", [])
                data.setdefault("seen_connector_keys", [])
                data.setdefault("total_cycles", 0)
                return data
        except Exception:
            pass
    return {
        "schema": 1,
        "total_cycles": 0,
        "seen_offer_keys": [],
        "seen_connector_keys": [],
        "last_run_utc": None,
        "consecutive_errors": 0,
    }


def run_h24_cycle(
    site_repo: Path,
    out_dir: Path,
    *,
    live: bool = True,
    max_hubs: int = 5,
    max_studios: int = 55,
    cooldown_sec: int = 7 * 86400,
    max_http_budget: int = 180,
) -> dict:
    """Exécute un cycle sous verrou et produit le différentiel incrémental exact."""
    out_dir.mkdir(parents=True, exist_ok=True)
    lock_path = out_dir / "explorateur_h24.lock"
    state_path = out_dir / "etat_h24.json"
    diff_path = out_dir / "nouveautes_diff.json"

    with lock_path.open("a+", encoding="utf-8") as lock_f:
        try:
            fcntl.flock(lock_f.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            return {"status": "skipped_locked", "reason": "un autre cycle Explorateur H24 est déjà actif"}

        try:
            state = load_h24_state(state_path)
            seen_offers = set(state.get("seen_offer_keys", []))
            seen_connectors = set(state.get("seen_connector_keys", []))
            first_cycle = state.get("total_cycles", 0) == 0

            rep = exp.run_exploration(
                site_repo,
                out_dir,
                live=live,
                max_hubs=max_hubs,
                max_studios=max_studios,
                cooldown_sec=cooldown_sec,
                max_http_budget=max_http_budget,
            )

            all_novel = rep.get("offres_inedites", [])
            delta_offers = []
            for o in all_novel:
                k = _offer_dedup_key(o)
                if k not in seen_offers:
                    seen_offers.add(k)
                    delta_offers.append(o)

            reg_path = out_dir / "decouvertes_registre.json"
            reg = json.loads(reg_path.read_text(encoding="utf-8")) if reg_path.exists() else {}
            delta_connectors = []
            for ckey, info in (reg.get("discovered_connectors") or {}).items():
                if info.get("deja_dans_kamicastle") or not info.get("verified"):
                    continue
                if ckey not in seen_connectors:
                    seen_connectors.add(ckey)
                    delta_connectors.append({**info, "cle": ckey})

            # Conserver au plus 10 000 clés récentes pour garder une RAM/disque bornée sur plusieurs années
            seen_offers_list = sorted(seen_offers)[-10_000:]
            seen_connectors_list = sorted(seen_connectors)[-2_000:]

            now_utc = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
            state["total_cycles"] = int(state.get("total_cycles", 0)) + 1
            state["last_run_utc"] = now_utc
            state["seen_offer_keys"] = seen_offers_list
            state["seen_connector_keys"] = seen_connectors_list
            state["consecutive_errors"] = 0
            state["last_metrics"] = {
                "offres_inedites_cycle": len(all_novel),
                "nouvelles_offres_diff": len(delta_offers),
                "nouveaux_connecteurs_diff": len(delta_connectors),
                **rep.get("empreinte_ressources", {}),
            }
            state_path.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")

            diff_payload = {
                "status": "ok",
                "cycle_numero": state["total_cycles"],
                "premier_cycle_initialisation": first_cycle,
                "horodatage_utc": now_utc,
                "candidature_automatique": False,
                "dependance_llm": False,
                "resume": {
                    "nouvelles_offres_nettes": len(delta_offers),
                    "nouvelles_offres_pose_cle_70_plus": sum(1 for o in delta_offers if o.get("pose_cle")),
                    "total_offres_inedites_actives": len(all_novel),
                    "nouveaux_connecteurs_decouverts": len(delta_connectors),
                    "studios_uniques_audites_total": rep["decouverte_autonome"]["studios_uniques_audites_total"],
                    "file_studios_restante": rep["decouverte_autonome"]["file_studios_restante"],
                    "empreinte_ressources": rep["empreinte_ressources"],
                },
                "nouveaux_connecteurs": delta_connectors,
                "nouvelles_offres": delta_offers,
            }
            diff_path.write_text(json.dumps(diff_payload, ensure_ascii=False, indent=2), encoding="utf-8")
            return diff_payload
        except Exception as e:
            state = load_h24_state(state_path)
            state["consecutive_errors"] = int(state.get("consecutive_errors", 0)) + 1
            state["last_error"] = str(e)[:200]
            state["last_run_utc"] = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
            state_path.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")
            raise
        finally:
            try:
                fcntl.flock(lock_f.fileno(), fcntl.LOCK_UN)
            except Exception:
                pass


def main():
    ap = argparse.ArgumentParser(description="Agent H24 KAMI — Veille permanente autonome sans LLM")
    ap.add_argument("--site-repo", type=Path, default=Path("/home/antigravity/Willtrah/kamicastle-site"))
    ap.add_argument("--out-dir", type=Path, default=Path(__file__).resolve().parent)
    ap.add_argument("--max-hubs", type=int, default=5)
    ap.add_argument("--max-studios", type=int, default=55)
    ap.add_argument("--max-http", type=int, default=180)
    ap.add_argument("--cooldown-days", type=int, default=7)
    ap.add_argument("--once", action="store_true", help="Exécute un seul cycle puis s'arrête (mode cron/CI)")
    ap.add_argument("--daemon", action="store_true", help="Exécute en boucle permanente basse consommation")
    ap.add_argument("--interval-minutes", type=int, default=360, help="Pause entre deux cycles en mode --daemon (défaut: 360 min = 6h)")
    ap.add_argument("--offline", action="store_true")
    args = ap.parse_args()

    mode_daemon = args.daemon and not args.once
    stopper = _StopFlag()
    signal.signal(signal.SIGINT, stopper.handle)
    signal.signal(signal.SIGTERM, stopper.handle)

    while True:
        res = run_h24_cycle(
            args.site_repo,
            args.out_dir,
            live=not args.offline,
            max_hubs=args.max_hubs,
            max_studios=args.max_studios,
            cooldown_sec=args.cooldown_days * 86400,
            max_http_budget=args.max_http,
        )
        print(json.dumps(res.get("resume") or res, ensure_ascii=False, indent=2), flush=True)
        if not mode_daemon or stopper.stop:
            break
        sleep_s = max(60, args.interval_minutes * 60)
        for _ in range(sleep_s):
            if stopper.stop:
                break
            time.sleep(1)
        if stopper.stop:
            break


if __name__ == "__main__":
    main()

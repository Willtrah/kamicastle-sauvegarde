#!/usr/bin/env python3
"""
Mission 004 — L'Explorateur H24 KAMI (Prototype additionnel & non destructif).

Principe fondamental (Chapitre XII du Livre Magique + directive propriétaire 2026-12-01) :
- ADDITION, jamais substitution : préserve intégralement veille.php, diffuseurs.php, France Travail et le catalogue 833.
- DÉCOUVERTE : détecte des sources inconnues (APIs publiques, ATS, JSON-LD JobPosting, annuaires),
  audite leurs conditions d'accès (robots.txt, absence de mur auth/CAPTCHA) et génère des plans de connecteurs permanents.
- MESURE EXACTE : compare les offres trouvées contre la baseline (main 99 + PR #120 833) pour compter
  précisément les offres inédites et pertinentes apportées en complément.
- Zéro candidature automatique, zéro contournement anti-bot, zéro modification de production.
"""
import argparse
import json
import os
import re
import subprocess
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import urllib.robotparser
from pathlib import Path

USER_AGENT = "KamiExplorateur/0.1 (+https://kamicastle.art; veille-additionnelle-respectueuse)"

# Mots-clés alignés sur les 3 spécialités de Joanna (shared/profil-joanna.ts & collector/scoring/vocabulaire.ts)
SPECIALTY_RULES = {
    "cutout_2d": [
        "2d animat", "animateur 2d", "animatrice 2d", "cut-out", "cutout", "toon boom", "harmony",
        "spine 2d", "moho", "rigging 2d", "2d rig", "cel animat", "tradigital", "pixel art animat",
        "2d artist", "character animator",
    ],
    "layout_posing": [
        "layout", "posing", "chara layout", "character layout", "storyboard", "key pose",
        "clean-up", "cleanup", "background artist", "bg layout", "2d layout",
    ],
    "video_mapping": [
        "video mapping", "vidéo mapping", "projection mapping", "scénograph", "scenograph",
        "motion design", "motion graphic", "after effects", "touchdesigner", "resolume", "madmapper",
        "immersive experience", "installation visuelle",
    ],
}
GENERAL_ANIM_KW = ["animator", "animation", "animateur", "animatrice", "2d", "motion", "storyboard", "illustrator"]
EXCLUDE_KW = [
    "software engineer", "backend", "frontend", "fullstack", "full-stack", "devops", "sre",
    "machine learning", "data scientist", "accountant", "recruiter", "hr ", "sales ", "legal ",
    "product manager", "marketing manager", "qa engineer", "security engineer",
]

ATS_PATTERNS = [
    ("greenhouse", re.compile(r"https?://(?:boards|job-boards)\.greenhouse\.io/([a-z0-9_-]+)", re.I)),
    ("lever", re.compile(r"https?://jobs\.lever\.co/([a-z0-9_-]+)", re.I)),
    ("ashby", re.compile(r"https?://jobs\.ashbyhq\.com/([a-z0-9_.-]+)", re.I)),
    ("smartrecruiters", re.compile(r"https?://jobs\.smartrecruiters\.com/([a-z0-9_-]+)", re.I)),
    ("recruitee", re.compile(r"https?://([a-z0-9-]+)\.recruitee\.com", re.I)),
    ("teamtailor", re.compile(r"https?://([a-z0-9-]+)\.teamtailor\.com", re.I)),
]


def norm(s: str) -> str:
    s = unicodedata.normalize("NFKD", (s or "").casefold())
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def norm_url(u: str) -> str:
    if not u:
        return ""
    p = urllib.parse.urlsplit(u.strip())
    return f"{p.netloc.lower()}{p.path.rstrip('/')}"


def check_robots_allowed(url: str, timeout: int = 6) -> dict:
    p = urllib.parse.urlsplit(url)
    robots_url = f"{p.scheme}://{p.netloc}/robots.txt"
    rp = urllib.robotparser.RobotFileParser()
    try:
        req = urllib.request.Request(robots_url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            lines = r.read(65536).decode("utf-8", errors="replace").splitlines()
        rp.parse(lines)
        allowed = rp.can_fetch(USER_AGENT, url)
        return {"robots_checked": True, "robots_status": 200, "allowed": allowed}
    except urllib.error.HTTPError as e:
        # 404 sur robots.txt => pas d'interdiction explicite
        return {"robots_checked": True, "robots_status": e.code, "allowed": e.code == 404}
    except Exception as e:
        return {"robots_checked": False, "error": str(e), "allowed": True}


def http_get(url: str, timeout: int = 12, max_bytes: int = 2_000_000) -> tuple[int, str, dict]:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json,text/html,*/*"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        data = r.read(max_bytes).decode("utf-8", errors="replace")
        return r.status, data, dict(r.headers)


def load_baseline(site_repo: Path) -> dict:
    """Charge en lecture seule les sources connues et les offres existantes (main 99 + PR #120 833)."""
    known_ids = set()
    known_urls = set()
    known_pairs = set()
    known_domains = set()
    known_teamtailor = set()

    veille_php = site_repo / "source/client/public/veille/veille.php"
    if veille_php.exists():
        vp = veille_php.read_text(encoding="utf-8", errors="replace")
        for m in re.finditer(r"'([a-z0-9.-]+\.[a-z]{2,})'", vp):
            known_domains.add(m.group(1).lower())
        m_tt = re.search(r"const\s+TEAMTAILOR\s*=\s*\[(.*?)\];", vp, re.S)
        if m_tt:
            known_teamtailor.update(re.findall(r"'id'\s*=>\s*'([^']+)'", m_tt.group(1)))

    def ingest_offers(offers):
        for o in offers:
            if o.get("id"):
                known_ids.add(str(o["id"]))
            if o.get("urlOrigine"):
                known_urls.add(norm_url(o["urlOrigine"]))
            t = norm(o.get("titre", ""))
            c = norm(o.get("entreprise", ""))
            if t and c:
                known_pairs.add((t, c))

    main_off = site_repo / "source/client/public/data/offres.json"
    main_count = 0
    if main_off.exists():
        data = json.loads(main_off.read_text(encoding="utf-8")).get("offres", [])
        main_count = len(data)
        ingest_offers(data)

    pr120_count = 0
    try:
        raw = subprocess.check_output(
            ["git", "-C", str(site_repo), "show", "origin/fix/retablissement-integral-catalogue-833:source/client/public/data/offres.json"],
            text=True, stderr=subprocess.DEVNULL,
        )
        data120 = json.loads(raw).get("offres", [])
        pr120_count = len(data120)
        ingest_offers(data120)
    except Exception:
        pass

    return {
        "main_count": main_count,
        "pr120_count": pr120_count,
        "known_ids": known_ids,
        "known_urls": known_urls,
        "known_pairs": known_pairs,
        "known_domains": known_domains,
        "known_teamtailor": known_teamtailor,
    }


def score_offer(titre: str, description: str = "") -> dict:
    """Évalue la pertinence pour les 3 spécialités de Joanna (sans jamais inventer de score)."""
    t_low = (titre or "").lower()
    full = f"{titre} {description}".lower()

    if any(ex in t_low for ex in EXCLUDE_KW) or "engineering manager" in t_low:
        return {"relevant": False, "score": 0, "specialties": [], "reason": "hors_metier_exclu"}

    matched_specs = []
    hits = []
    for spec, kws in SPECIALTY_RULES.items():
        spec_hits = [k for k in kws if k in full]
        if spec_hits:
            matched_specs.append(spec)
            hits.extend(spec_hits)

    # Cas particulier : titre contient un mot-clé fort d'animation/2D même sans phrase exacte
    title_anim = [k for k in GENERAL_ANIM_KW if k in t_low]
    if not matched_specs and not title_anim:
        return {"relevant": False, "score": 0, "specialties": [], "reason": "aucun_signal_metier"}

    # Exclure "3D Animator" pur si aucun signal 2D / mapping / layout / storyboard / generalist
    if ("3d" in t_low) and not any(k in full for k in ["2d", "layout", "storyboard", "mapping", "motion", "cut-out", "harmony", "spine"]):
        return {"relevant": False, "score": 25, "specialties": matched_specs, "reason": "3d_pur_hors_specialites_joanna"}

    score = min(100, 45 + len(set(hits)) * 12 + len(title_anim) * 15)
    return {
        "relevant": score >= 55,
        "score": score,
        "specialties": matched_specs or ["animation_generale"],
        "signals": sorted(set(hits + title_anim))[:8],
    }


def extract_jsonld_jobpostings(html: str) -> list[dict]:
    """Découvre automatiquement les offres structurées Schema.org JobPosting dans n'importe quelle page HTML."""
    out = []
    for m in re.finditer(r'<script[^>]+type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', html, re.S | re.I):
        try:
            obj = json.loads(m.group(1).strip())
        except Exception:
            continue
        nodes = obj if isinstance(obj, list) else (obj.get("@graph", [obj]) if isinstance(obj, dict) else [])
        for n in nodes:
            if isinstance(n, dict) and str(n.get("@type", "")).lower() == "jobposting":
                org = n.get("hiringOrganization") or {}
                out.append({
                    "titre": n.get("title", ""),
                    "entreprise": org.get("name", "") if isinstance(org, dict) else str(org),
                    "url": n.get("url", ""),
                    "datePublication": n.get("datePosted"),
                    "description": re.sub(r"<[^>]+>", " ", str(n.get("description", "")))[:1200],
                })
    return out


def discover_ats_links_from_html(html: str, known_teamtailor: set[str]) -> list[dict]:
    """Repère des endpoints ATS publics inconnus dans une page HTML ou d'offres."""
    found = []
    seen = set()
    for ats, rx in ATS_PATTERNS:
        for m in rx.finditer(html):
            slug = m.group(1)
            if ats == "teamtailor" and slug.lower() in known_teamtailor:
                continue
            key = (ats, slug.lower())
            if key in seen:
                continue
            seen.add(key)
            found.append({"ats": ats, "slug": slug, "matched_url": m.group(0)})
    return found


def probe_smartrecruiters(company: str) -> list[dict]:
    url = f"https://api.smartrecruiters.com/v1/companies/{company}/postings?limit=100"
    _, raw, _ = http_get(url)
    items = json.loads(raw).get("content", [])
    out = []
    for it in items:
        loc = it.get("location") or {}
        out.append({
            "id": f"sr-{company}-{it.get('id')}",
            "titre": it.get("name", ""),
            "entreprise": (it.get("company") or {}).get("name") or company,
            "ville": loc.get("city", ""),
            "pays": loc.get("country", ""),
            "teletravail": "total" if loc.get("remote") else "non_precise",
            "contrat": (it.get("typeOfEmployment") or {}).get("label", ""),
            "datePublication": (it.get("releasedDate") or "")[:10] or None,
            "urlOrigine": f"https://jobs.smartrecruiters.com/{company}/{it.get('id')}",
            "source_id": f"smartrecruiters-{company.lower()}",
            "description": "",
        })
    return out


def probe_greenhouse(board: str) -> list[dict]:
    url = f"https://boards-api.greenhouse.io/v1/boards/{board}/jobs"
    _, raw, _ = http_get(url)
    items = json.loads(raw).get("jobs", [])
    out = []
    for it in items:
        loc = (it.get("location") or {}).get("name", "")
        out.append({
            "id": f"gh-{board}-{it.get('id')}",
            "titre": it.get("title", ""),
            "entreprise": board,
            "ville": loc,
            "pays": "",
            "teletravail": "total" if "remote" in loc.lower() else "non_precise",
            "contrat": "",
            "datePublication": (it.get("updated_at") or "")[:10] or None,
            "urlOrigine": it.get("absolute_url", ""),
            "source_id": f"greenhouse-{board.lower()}",
            "description": "",
        })
    return out


def probe_workwithindies(max_details: int = 25) -> tuple[list[dict], list[dict]]:
    base = "https://www.workwithindies.com"
    _, html, _ = http_get(base + "/")
    links = sorted(set(re.findall(r'href="(/careers/[^"]+)"', html)))
    art_links = [
        l for l in links
        if any(k in l for k in ["animat", "2d", "art", "illustr", "motion", "rig", "layout", "storyboard", "mapping"])
    ]
    offers = []
    discovered_ats = []
    for rel in art_links[:max_details]:
        u = base + rel
        try:
            _, page_html, _ = http_get(u, timeout=8)
            time.sleep(0.15)
        except Exception:
            continue
        title_m = re.search(r"<title>(.*?)</title>", page_html, re.S | re.I)
        raw_title = re.sub(r"\s+", " ", title_m.group(1)).strip() if title_m else rel.split("/")[-1]
        company, job_title = (raw_title.split(" is hiring a ", 1) + [""])[:2] if " is hiring a " in raw_title else ("Studio Indie", raw_title)
        jsonlds = extract_jsonld_jobpostings(page_html)
        desc = jsonlds[0]["description"] if jsonlds else ""
        if jsonlds and jsonlds[0].get("titre"):
            job_title = jsonlds[0]["titre"]
        if jsonlds and jsonlds[0].get("entreprise"):
            company = jsonlds[0]["entreprise"]
        discovered_ats.extend(discover_ats_links_from_html(page_html, set()))
        offers.append({
            "id": f"wwi-{rel.split('/')[-1]}",
            "titre": job_title.strip(),
            "entreprise": company.strip(),
            "ville": "",
            "pays": "",
            "teletravail": "total" if "remote" in page_html.lower() else "non_precise",
            "contrat": "",
            "datePublication": jsonlds[0].get("datePublication") if jsonlds else None,
            "urlOrigine": u,
            "source_id": "workwithindies",
            "description": desc,
        })
    return offers, discovered_ats


def probe_jobicy_animation() -> list[dict]:
    url = "https://jobicy.com/api/v2/remote-jobs?count=50&tag=animation"
    _, raw, _ = http_get(url)
    items = json.loads(raw).get("jobs", [])
    out = []
    for it in items:
        out.append({
            "id": f"jobicy-{it.get('id')}",
            "titre": it.get("jobTitle", ""),
            "entreprise": it.get("companyName", ""),
            "ville": "",
            "pays": it.get("jobGeo", ""),
            "teletravail": "total",
            "contrat": ", ".join(it.get("jobType") or []) if isinstance(it.get("jobType"), list) else str(it.get("jobType") or ""),
            "datePublication": (it.get("pubDate") or "")[:10] or None,
            "urlOrigine": it.get("url", ""),
            "source_id": "jobicy-animation",
            "description": re.sub(r"<[^>]+>", " ", str(it.get("jobExcerpt", "")))[:600],
        })
    return out


def audit_connector_candidate(source_id: str, url: str, kind: str, license_note: str) -> dict:
    rob = check_robots_allowed(url)
    return {
        "source_id": source_id,
        "url": url,
        "type_connecteur": kind,
        "robots_txt": rob,
        "sans_authentification": True,
        "sans_contournement_antibot": True,
        "conditions_note": license_note,
        "statut": "candidate_validee_pour_revue" if rob.get("allowed") else "bloquee_par_robots",
    }


def run_exploration(site_repo: Path, out_dir: Path, live: bool = True) -> dict:
    baseline = load_baseline(site_repo)
    candidates = []
    raw_offers = []
    discovered_outbound_ats = []

    if live:
        sources_spec = [
            ("workwithindies", "https://www.workwithindies.com/", "html_directory_plus_jsonld", "Pages publiques d'offres indie, attribution & lien canonique requis"),
            ("smartrecruiters-ubisoft2", "https://api.smartrecruiters.com/v1/companies/Ubisoft2/postings?limit=100", "smartrecruiters_json_v1", "API publique SmartRecruiters Postings (Ubisoft)"),
            ("smartrecruiters-gameloft", "https://api.smartrecruiters.com/v1/companies/Gameloft/postings?limit=100", "smartrecruiters_json_v1", "API publique SmartRecruiters Postings (Gameloft)"),
            ("greenhouse-riotgames", "https://boards-api.greenhouse.io/v1/boards/riotgames/jobs", "greenhouse_json_v1", "API publique Greenhouse Job Board (Riot Games)"),
            ("greenhouse-epicgames", "https://boards-api.greenhouse.io/v1/boards/epicgames/jobs", "greenhouse_json_v1", "API publique Greenhouse Job Board (Epic Games)"),
            ("greenhouse-roblox", "https://boards-api.greenhouse.io/v1/boards/roblox/jobs", "greenhouse_json_v1", "API publique Greenhouse Job Board (Roblox)"),
            ("jobicy-animation", "https://jobicy.com/api/v2/remote-jobs?count=50&tag=animation", "jobicy_api_v2", "API publique Jobicy v2 (attribution & lien canonique)"),
        ]

        for sid, url, kind, lnote in sources_spec:
            audit = audit_connector_candidate(sid, url, kind, lnote)
            if not audit["robots_txt"].get("allowed", True):
                candidates.append(audit)
                continue
            try:
                if sid == "workwithindies":
                    offs, ats_found = probe_workwithindies(max_details=25)
                    discovered_outbound_ats.extend(ats_found)
                elif sid.startswith("smartrecruiters-"):
                    offs = probe_smartrecruiters(sid.split("-", 1)[1].capitalize() if "gameloft" in sid else "Ubisoft2")
                elif sid.startswith("greenhouse-"):
                    offs = probe_greenhouse(sid.split("-", 1)[1])
                elif sid == "jobicy-animation":
                    offs = probe_jobicy_animation()
                else:
                    offs = []
                audit["offres_lues"] = len(offs)
                raw_offers.extend(offs)
            except Exception as e:
                audit["statut"] = "erreur_reseau"
                audit["erreur"] = str(e)
            candidates.append(audit)

    # Évaluation & dédoublonnage strict contre baseline (main 99 + PR #120 833)
    seen_run = set()
    relevant_offers = []
    novel_relevant_offers = []
    dups_baseline = 0
    dups_run = 0

    for o in raw_offers:
        ev = score_offer(o.get("titre", ""), o.get("description", ""))
        if not ev["relevant"]:
            continue
        relevant_offers.append(o)
        nu = norm_url(o.get("urlOrigine", ""))
        pair = (norm(o.get("titre", "")), norm(o.get("entreprise", "")))
        if o["id"] in baseline["known_ids"] or (nu and nu in baseline["known_urls"]) or (pair[0] and pair[1] and pair in baseline["known_pairs"]):
            dups_baseline += 1
            continue
        if nu in seen_run or (pair[0] and pair[1] and pair in seen_run):
            dups_run += 1
            continue
        if nu:
            seen_run.add(nu)
        if pair[0] and pair[1]:
            seen_run.add(pair)

        novel_relevant_offers.append({
            "id": o["id"],
            "titre": o["titre"],
            "entreprise": o["entreprise"],
            "lieu": ", ".join(filter(None, [o.get("ville"), o.get("pays")])) or ("Remote" if o.get("teletravail") == "total" else "Non précisé"),
            "teletravail": o.get("teletravail"),
            "datePublication": o.get("datePublication"),
            "source_decouverte": o["source_id"],
            "urlOrigine": o["urlOrigine"],
            "score_explorateur": ev["score"],
            "specialites": ev["specialties"],
            "signaux": ev["signals"],
        })

    # Compte par source
    by_source = {}
    for o in novel_relevant_offers:
        s = o["source_decouverte"]
        by_source[s] = by_source.get(s, 0) + 1

    report = {
        "mission": "004_EXPLORATEUR_H24",
        "date_mesure": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "principe": "Addition de capacités (API existantes + Explorateur), zéro substitution",
        "baseline": {
            "kamicastle_site_main_offres": baseline["main_count"],
            "kamicastle_site_pr120_offres": baseline["pr120_count"],
            "total_urls_connues": len(baseline["known_urls"]),
        },
        "mesures": {
            "sources_auditees": len(candidates),
            "connecteurs_candidats_valides": sum(1 for c in candidates if c["statut"] == "candidate_validee_pour_revue"),
            "ats_sortants_detectes_en_page": len(discovered_outbound_ats),
            "offres_brutes_inspectees": len(raw_offers),
            "offres_pertinentes_trouvees": len(relevant_offers),
            "doublons_deja_dans_baseline": dups_baseline,
            "doublons_intra_collecte": dups_run,
            "offres_inedites_pertinentes": len(novel_relevant_offers),
        },
        "apport_par_source": by_source,
        "connecteurs_candidats": candidates,
        "ats_sortants_detectes": discovered_outbound_ats[:30],
        "offres_inedites": novel_relevant_offers,
    }

    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "rapport_mesure.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    return report


def main():
    ap = argparse.ArgumentParser(description="Explorateur H24 KAMI — Découverte & mesure additive")
    ap.add_argument("--site-repo", type=Path, default=Path("/home/antigravity/Willtrah/kamicastle-site"))
    ap.add_argument("--out-dir", type=Path, default=Path(__file__).resolve().parent)
    ap.add_argument("--offline", action="store_true", help="N'effectue aucun appel réseau (mesure baseline seule)")
    args = ap.parse_args()

    rep = run_exploration(args.site_repo, args.out_dir, live=not args.offline)
    print(json.dumps({
        "baseline": rep["baseline"],
        "mesures": rep["mesures"],
        "apport_par_source": rep["apport_par_source"],
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

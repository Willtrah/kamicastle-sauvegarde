#!/usr/bin/env python3
"""
Moteur de découverte autonome (Chapitre XII — L'Explorateur du Nexus).
- Charge d'abord toutes les sources déjà présentes dans kamicastle-site (veille.php / diffuseurs.php)
  pour ne jamais réinventer ni substituer l'existant.
- Parcourt progressivement les annuaires publics européens (rotation incrémentale) et découvre :
    1) De nouveaux studios (avec cooldown persistant par domaine),
    2) De nouveaux portails / agrégateurs / flux RSS d'offres,
    3) De nouveaux endpoints ATS vérifiés (Lever US/EU, Greenhouse US/EU, Personio XML,
       Teamtailor RSS, Recruitee JSON, Ashby JSON, SmartRecruiters, Workable, BambooHR, AFJV, JSON-LD).
- Consommation minimale : stdlib Python pure, cache robots.txt, budget borné par cycle, 0 LLM.
"""
import concurrent.futures
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
import urllib.robotparser
import xml.etree.ElementTree as ET
from pathlib import Path

USER_AGENT = "KamiExplorateur/0.3 (+https://kamicastle.art; decouverte-additionnelle)"

DEFAULT_HUBS = [
    {"id": "gamedevmap-fr", "url": "https://www.gamedevmap.com/index.php?country=France", "kind": "annuaire_studios", "region": "FR"},
    {"id": "afjv-emploi", "url": "https://emploi.afjv.com/", "kind": "portail_offres", "region": "FR"},
    {"id": "animationireland", "url": "https://animationireland.com/studios/", "kind": "annuaire_studios", "region": "IE"},
    {"id": "magelis-annuaire", "url": "https://www.magelis.org/annuaire/", "kind": "annuaire_studios", "region": "FR"},
    {"id": "reca-animation", "url": "https://www.reca-animation.com/", "kind": "portail_animation", "region": "FR"},
    {"id": "workwithindies", "url": "https://www.workwithindies.com/", "kind": "portail_offres", "region": "REMOTE"},
    {"id": "gamedevmap-de", "url": "https://www.gamedevmap.com/index.php?country=Germany", "kind": "annuaire_studios", "region": "DE"},
    {"id": "gamedevmap-be", "url": "https://www.gamedevmap.com/index.php?country=Belgium", "kind": "annuaire_studios", "region": "BE"},
    {"id": "gamedevmap-es", "url": "https://www.gamedevmap.com/index.php?country=Spain", "kind": "annuaire_studios", "region": "ES"},
    {"id": "gamedevmap-nl", "url": "https://www.gamedevmap.com/index.php?country=Netherlands", "kind": "annuaire_studios", "region": "NL"},
    {"id": "gamedevmap-se", "url": "https://www.gamedevmap.com/index.php?country=Sweden", "kind": "annuaire_studios", "region": "SE"},
    {"id": "gamedevmap-fi", "url": "https://www.gamedevmap.com/index.php?country=Finland", "kind": "annuaire_studios", "region": "FI"},
    {"id": "gamedevmap-dk", "url": "https://www.gamedevmap.com/index.php?country=Denmark", "kind": "annuaire_studios", "region": "DK"},
    {"id": "gamedevmap-pl", "url": "https://www.gamedevmap.com/index.php?country=Poland", "kind": "annuaire_studios", "region": "PL"},
]

NOISE_DOMAINS = (
    "google.", "googleapis.", "gstatic.", "facebook.", "twitter.", "x.com", "instagram.",
    "linkedin.", "youtube.", "youtu.be", "vimeo.", "tiktok.", "discord.", "twitch.",
    "bsky.app", "store.steampowered.", "steamcommunity.", "reddit.", "medium.com",
    "w3.org", "wordpress.", "wp.com", "gmpg.org", "schema.org", "creativecommons.org",
    "wikipedia.org", "cloudflare.", "jsdelivr.", "unpkg.", "fontawesome.", "gravatar.",
    "cookiebot.", "onetrust.", "typekit.", "parastorage.com", "gamedevmap.com",
    "animationireland.com",
)

ATS_SIGNATURES = [
    ("greenhouse", re.compile(r"https?://(?:boards|job-boards)(?:\.eu)?\.greenhouse\.io/([a-z0-9_-]+)", re.I)),
    ("lever", re.compile(r"https?://jobs(?:\.eu)?\.lever\.co/([a-z0-9_-]+)", re.I)),
    ("ashby", re.compile(r"https?://jobs\.ashbyhq\.com/([a-z0-9_.-]+)", re.I)),
    ("smartrecruiters", re.compile(r"https?://jobs\.smartrecruiters\.com/([a-z0-9_-]+)", re.I)),
    ("recruitee", re.compile(r"https?://([a-z0-9-]+)\.recruitee\.com", re.I)),
    ("teamtailor", re.compile(r"https?://([a-z0-9-]+)\.teamtailor\.com", re.I)),
    ("workable", re.compile(r"https?://apply\.workable\.com/([a-z0-9_-]+)", re.I)),
    ("bamboohr", re.compile(r"https?://([a-z0-9-]+)\.bamboohr\.com", re.I)),
    ("personio", re.compile(r"https?://([a-z0-9-]+)\.jobs\.personio\.(?:de|com)", re.I)),
    ("werecruit", re.compile(r"https?://careers\.werecruit\.io/(?:[a-z]{2}/)?([a-z0-9_-]+)", re.I)),
    ("taleez", re.compile(r"https?://(?:app\.)?taleez\.com/careers/([a-z0-9_-]+)", re.I)),
    ("wttj", re.compile(r"https?://(?:www\.)?welcometothejungle\.com/(?:fr|en)/companies/([a-z0-9_-]+)", re.I)),
]

LINK_TAG_RX = re.compile(r'<a\b[^>]*href=["\']([^"\'#]+)["\'][^>]*>(.*?)</a>', re.I | re.S)
RSS_LINK_RX = re.compile(r'<link\b[^>]*type=["\']application/(?:rss|atom)\+xml["\'][^>]*href=["\']([^"\']+)["\']|<link\b[^>]*href=["\']([^"\']+)["\'][^>]*type=["\']application/(?:rss|atom)\+xml["\']', re.I)
CAREER_WORD_RX = re.compile(r"(career|careers|jobs?|recrut|rejoign|join|hiring|emploi|talent|opportunit|postuler|vacanc)", re.I)
PORTAL_HINT_RX = re.compile(r"(?:^|[/?=])(annuaire|directory|liste-studios|jobs?-board|recrutement|animation-studios|portail-emploi)(?:[/?&#-]|$)", re.I)


def load_known_kamicastle_sources(site_repo: Path) -> dict:
    """Lit veille.php et diffuseurs.php en lecture seule pour extraire tout ce qui est déjà câblé."""
    known_ats = set()
    known_hosts = set()
    known_rss = set()

    veille_php = site_repo / "source/client/public/veille/veille.php"
    if veille_php.exists():
        vp = veille_php.read_text(encoding="utf-8", errors="replace")
        for m in re.finditer(r"'type'\s*=>\s*'([^']+)'\s*,\s*'slug'\s*=>\s*'([^']+)'", vp):
            known_ats.add((m.group(1).lower(), m.group(2).lower()))
        m_tt = re.search(r"const\s+TEAMTAILOR\s*=\s*\[(.*?)\];", vp, re.S)
        if m_tt:
            for slug in re.findall(r"'id'\s*=>\s*'([^']+)'", m_tt.group(1)):
                known_ats.add(("teamtailor", slug.lower()))
            for flux in re.findall(r"'flux'\s*=>\s*'([^']+)'", m_tt.group(1)):
                known_rss.add(flux.lower())
        m_wr = re.search(r"const\s+WERECRUIT\s*=\s*\[(.*?)\];", vp, re.S)
        if m_wr:
            for slug in re.findall(r"'id'\s*=>\s*'([^']+)'", m_wr.group(1)):
                known_ats.add(("werecruit", slug.lower()))
        for m in re.finditer(r"'(https?://[^']+)'", vp):
            known_hosts.add(urllib.parse.urlsplit(m.group(1)).netloc.lower())
        for m in re.finditer(r"'([a-z0-9.-]+\.[a-z]{2,})'", vp):
            known_hosts.add(m.group(1).lower())

    # Stim Studio dans diffuseurs.php
    known_hosts.add("www.stimstudio.com")
    known_hosts.add("stimstudio.com")
    return {"ats": known_ats, "hosts": known_hosts, "rss": known_rss}


def parse_ats_from_text(text: str) -> list[tuple[str, str]]:
    found = []
    seen = set()
    for kind, rx in ATS_SIGNATURES:
        for m in rx.finditer(text):
            val = m.group(1) if m.lastindex else m.group(0)
            key = (kind, val.lower())
            if key not in seen:
                seen.add(key)
                found.append((kind, val))
    return found


def extract_career_and_portal_links(base_url: str, html: str) -> dict:
    """Extrait liens carrières, liens RSS alternatifs et nouveaux portails/annuaires potentiels."""
    base_host = urllib.parse.urlsplit(base_url).netloc.lower().removeprefix("www.")
    career_links = []
    rss_links = []
    portal_links = []

    for m in RSS_LINK_RX.finditer(html):
        href = m.group(1) or m.group(2)
        if href:
            rss_links.append(urllib.parse.urljoin(base_url, href))

    for href, anchor_html in LINK_TAG_RX.findall(html):
        cu = urllib.parse.urljoin(base_url, href)
        if not cu.startswith(("http://", "https://")):
            continue
        anchor = re.sub(r"<[^>]+>", " ", anchor_html)
        low_u = cu.lower()
        if any(n in low_u for n in NOISE_DOMAINS):
            continue
        host = urllib.parse.urlsplit(cu).netloc.lower()
        if CAREER_WORD_RX.search(href) or CAREER_WORD_RX.search(anchor):
            if cu not in career_links:
                career_links.append(cu)
        elif PORTAL_HINT_RX.search(cu) and base_host not in host:
            if cu not in portal_links:
                portal_links.append(cu)

    return {
        "career_links": career_links[:6],
        "rss_links": sorted(set(rss_links))[:4],
        "portal_links": portal_links[:4],
    }


def extract_outbound_studio_roots(hub_url: str, html: str) -> list[str]:
    hub_host = urllib.parse.urlsplit(hub_url).netloc.lower().removeprefix("www.")
    roots = []
    seen = set()
    for m in re.finditer(r'href=["\'](https?://[^"\'\s<>#]+)', html, re.I):
        u = m.group(1)
        low = u.lower()
        if any(n in low for n in NOISE_DOMAINS):
            continue
        p = urllib.parse.urlsplit(u)
        host = p.netloc.lower()
        if not host or hub_host in host:
            continue
        root = f"{p.scheme}://{p.netloc}/"
        if root not in seen:
            seen.add(root)
            roots.append(root)
    return roots


class RobotsCache:
    def __init__(self):
        self._cache: dict[str, tuple[bool, urllib.robotparser.RobotFileParser | None, int]] = {}

    def can_fetch(self, url: str, timeout: int = 5) -> dict:
        p = urllib.parse.urlsplit(url)
        host = f"{p.scheme}://{p.netloc}"
        if host not in self._cache:
            rp = urllib.robotparser.RobotFileParser()
            robots_url = f"{host}/robots.txt"
            try:
                req = urllib.request.Request(robots_url, headers={"User-Agent": USER_AGENT})
                with urllib.request.urlopen(req, timeout=timeout) as r:
                    lines = r.read(32768).decode("utf-8", "replace").splitlines()
                rp.parse(lines)
                self._cache[host] = (True, rp, 200)
            except urllib.error.HTTPError as e:
                self._cache[host] = (e.code == 404, None, e.code)
            except Exception:
                self._cache[host] = (True, None, 0)
        default_ok, rp, status = self._cache[host]
        allowed = rp.can_fetch(USER_AGENT, url) if rp is not None else default_ok
        return {"allowed": allowed, "robots_status": status}


def fetch_url(url: str, timeout: int = 6, max_bytes: int = 240_000) -> tuple[str, int, str]:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "text/html,application/json,application/xml,*/*"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.geturl(), r.status, r.read(max_bytes).decode("utf-8", "replace")


def verify_ats_endpoint(kind: str, slug: str, rob_cache: RobotsCache) -> dict | None:
    """Vérifie quel endpoint public réel répond en HTTP 200 et respecte robots.txt pour un ATS découvert."""
    candidates = []
    if kind == "lever":
        candidates = [
            ("lever_json_eu", f"https://api.eu.lever.co/v0/postings/{slug}?mode=json"),
            ("lever_json_us", f"https://api.lever.co/v0/postings/{slug}?mode=json"),
        ]
    elif kind == "greenhouse":
        candidates = [
            ("greenhouse_json_us", f"https://boards-api.greenhouse.io/v1/boards/{slug}/jobs"),
            ("greenhouse_json_eu", f"https://boards-api.eu.greenhouse.io/v1/boards/{slug}/jobs"),
        ]
    elif kind == "personio":
        candidates = [
            ("personio_xml_de", f"https://{slug}.jobs.personio.de/xml"),
            ("personio_xml_com", f"https://{slug}.jobs.personio.com/xml"),
        ]
    elif kind == "teamtailor":
        candidates = [("teamtailor_rss", f"https://{slug}.teamtailor.com/jobs.rss")]
    elif kind == "recruitee":
        candidates = [("recruitee_json", f"https://{slug}.recruitee.com/api/offers/")]
    elif kind == "ashby":
        candidates = [("ashby_json", f"https://api.ashbyhq.com/posting-api/job-board/{slug}")]
    elif kind == "smartrecruiters":
        candidates = [("smartrecruiters_json", f"https://api.smartrecruiters.com/v1/companies/{slug}/postings?limit=50")]
    elif kind == "afjv":
        full_u = slug if slug.startswith("http") else f"https://emploi.afjv.com/{slug.lstrip('/')}"
        candidates = [("afjv_public", full_u)]

    for ctype, url in candidates:
        rob = rob_cache.can_fetch(url)
        if not rob["allowed"]:
            return {"kind": kind, "slug": slug, "connector_type": ctype, "endpoint": url, "status": "bloquee_par_robots", "jobs_count": 0}
        try:
            _, code, body = fetch_url(url, timeout=6, max_bytes=350_000)
            if code != 200:
                continue
            count = 0
            if "json" in ctype:
                data = json.loads(body)
                if isinstance(data, list):
                    count = len(data)
                elif isinstance(data, dict):
                    count = len(data.get("jobs", data.get("offers", data.get("content", data.get("postings", [])))))
            elif ctype.startswith("personio_xml"):
                root = ET.fromstring(body)
                count = len(root.findall(".//position"))
            elif ctype == "teamtailor_rss":
                root = ET.fromstring(body)
                count = len(root.findall(".//item"))
            elif ctype == "afjv_public":
                count = len(re.findall(r"/emploi-[a-z-]+/[A-Z0-9-]+", body))
            return {"kind": kind, "slug": slug, "connector_type": ctype, "endpoint": url, "status": "connecteur_pret_pour_addition", "jobs_count": count}
        except Exception:
            continue
    return None


def probe_single_studio(studio_url: str, rob_cache: RobotsCache, known: dict) -> dict:
    """Audit autonome léger d'un site studio : robots.txt, page d'accueil, lien carrières, JSON-LD, RSS, ATS."""
    host = urllib.parse.urlsplit(studio_url).netloc.lower().removeprefix("www.")
    rob = rob_cache.can_fetch(studio_url, timeout=4)
    if not rob["allowed"]:
        return {"studio": studio_url, "host": host, "status": "bloquee_par_robots", "ats": [], "jsonld_urls": [], "rss": [], "portals": []}

    try:
        final_u, _, html = fetch_url(studio_url, timeout=4, max_bytes=180_000)
    except Exception as e:
        return {"studio": studio_url, "host": host, "status": "erreur_reseau", "error": str(e)[:100], "ats": [], "jsonld_urls": [], "rss": [], "portals": []}

    ats = parse_ats_from_text(html)
    links = extract_career_and_portal_links(final_u, html)
    jsonld_urls = [final_u] if "JobPosting" in html else []

    for cu in links["career_links"][:2]:
        ats.extend(parse_ats_from_text(cu))
        cu_host = urllib.parse.urlsplit(cu).netloc.lower().removeprefix("www.")
        if host in cu_host and rob_cache.can_fetch(cu, timeout=4)["allowed"]:
            try:
                _, _, c_html = fetch_url(cu, timeout=4, max_bytes=180_000)
                ats.extend(parse_ats_from_text(c_html))
                if "JobPosting" in c_html and cu not in jsonld_urls:
                    jsonld_urls.append(cu)
                sub = extract_career_and_portal_links(cu, c_html)
                for r in sub["rss_links"]:
                    if r not in links["rss_links"]:
                        links["rss_links"].append(r)
                # Suivre jusqu'à 1 lien d'offre précis pour détecter JSON-LD imbriqué
                for sub_cu in sub["career_links"][:1]:
                    ats.extend(parse_ats_from_text(sub_cu))
            except Exception:
                pass

    # Dédupliquer et distinguer nouveau vs déjà câblé dans kamicastle-site
    uniq_ats = []
    seen = set()
    for k, sl in ats:
        key = (k.lower(), sl.lower())
        if key not in seen:
            seen.add(key)
            uniq_ats.append({"kind": k.lower(), "slug": sl, "deja_dans_kamicastle": key in known["ats"]})

    return {
        "studio": final_u,
        "host": host,
        "status": "audite",
        "ats": uniq_ats,
        "jsonld_urls": jsonld_urls,
        "rss": links["rss_links"],
        "portals": links["portal_links"],
        "career_links": links["career_links"][:3],
    }


def load_or_init_registry(reg_path: Path) -> dict:
    if reg_path.exists():
        try:
            return json.loads(reg_path.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {
        "schema": 1,
        "hub_cursor": 0,
        "hubs": list(DEFAULT_HUBS),
        "studio_queue": [],
        "audited_studios": {},
        "discovered_connectors": {},
        "candidate_portals": {},
        "cycles_completed": 0,
    }


def run_discovery_cycle(
    site_repo: Path,
    reg_path: Path,
    *,
    max_hubs: int = 3,
    max_studios: int = 45,
    cooldown_sec: int = 7 * 86400,
    max_workers: int = 16,
    live: bool = True,
) -> dict:
    """
    Exécute un cycle borné et persistant de découverte autonome :
    - Fait tourner les hubs européens (rotation sur hub_cursor)
    - Enfile les nouveaux studios découverts
    - Audite max_studios non vus récemment (cooldown_sec)
    - Valide les nouveaux endpoints ATS découverts et les enregistre dans discovered_connectors.
    """
    known = load_known_kamicastle_sources(site_repo)
    reg = load_or_init_registry(reg_path)
    rob = RobotsCache()
    now = int(time.time())

    if not live:
        return {"registry": reg, "hubs_polled": 0, "studios_scanned": 0, "new_connectors": []}

    # 1. Rotation sur max_hubs hubs publics
    hubs = reg.get("hubs") or list(DEFAULT_HUBS)
    reg["hubs"] = hubs
    known_hub_urls = {h["url"].rstrip("/") for h in hubs}
    polled = 0
    portal_ats_candidates = []

    for _ in range(min(max_hubs, len(hubs))):
        idx = reg["hub_cursor"] % len(hubs)
        hub = hubs[idx]
        reg["hub_cursor"] = (idx + 1) % len(hubs)
        if not rob.can_fetch(hub["url"])["allowed"]:
            continue
        try:
            final_hub_u, code, h = fetch_url(hub["url"], timeout=8, max_bytes=350_000)
            if code != 200:
                continue
            polled += 1
            if hub["kind"] == "annuaire_studios":
                for root in extract_outbound_studio_roots(final_hub_u, h):
                    host = urllib.parse.urlsplit(root).netloc.lower().removeprefix("www.")
                    last_t = (reg["audited_studios"].get(host) or {}).get("ts", 0)
                    if now - last_t > cooldown_sec and root not in reg["studio_queue"]:
                        reg["studio_queue"].append(root)
            else:
                # Portail d'offres ou d'animation : capter liens ATS/JSON-LD/RSS/studios/nouveaux portails
                for k, sl in parse_ats_from_text(h):
                    portal_ats_candidates.append((k.lower(), sl, final_hub_u))
                links = extract_career_and_portal_links(final_hub_u, h)
                # Enregistrer portail public vérifié si applicable (ex: afjv, workwithindies)
                hub_host = urllib.parse.urlsplit(final_hub_u).netloc.lower()
                if "emploi.afjv.com" in hub_host:
                    ckey = "afjv:emploi.afjv.com"
                    if ckey not in reg["discovered_connectors"]:
                        reg["discovered_connectors"][ckey] = {
                            "kind": "afjv",
                            "slug": "emploi.afjv.com",
                            "connector_type": "afjv_public_listing",
                            "endpoint": final_hub_u,
                            "from": hub["url"],
                            "status": "connecteur_pret_pour_addition",
                            "deja_dans_kamicastle": False,
                            "verified": True,
                            "jobs_count": len(re.findall(r'emploi-[a-z-]+/[A-Z0-9-]+', h)),
                        }
                elif "workwithindies.com" in hub_host:
                    ckey = "portal:workwithindies"
                    if ckey not in reg["discovered_connectors"]:
                        reg["discovered_connectors"][ckey] = {
                            "kind": "portal",
                            "slug": "workwithindies",
                            "connector_type": "html_directory_plus_jsonld",
                            "endpoint": final_hub_u,
                            "from": hub["url"],
                            "status": "connecteur_pret_pour_addition",
                            "deja_dans_kamicastle": False,
                            "verified": True,
                            "jobs_count": len(set(re.findall(r'/careers/[^"\']+', h))),
                        }
                elif "JobPosting" in h and hub_host not in known["hosts"]:
                    ckey = f"jsonld:{hub_host}"
                    if ckey not in reg["discovered_connectors"]:
                        reg["discovered_connectors"][ckey] = {
                            "kind": "jsonld",
                            "slug": hub_host,
                            "connector_type": "jsonld_page",
                            "endpoint": final_hub_u,
                            "from": hub["url"],
                            "status": "connecteur_pret_pour_addition",
                            "deja_dans_kamicastle": False,
                            "verified": True,
                        }
                for ru in links["rss_links"]:
                    if any(w in ru.lower() for w in ("job", "career", "recrut", "emploi", "hiring")):
                        r_host = urllib.parse.urlsplit(ru).netloc.lower()
                        ckey = f"rss:{r_host}"
                        if ru.lower() not in known["rss"] and ckey not in reg["discovered_connectors"]:
                            reg["discovered_connectors"][ckey] = {
                                "kind": "rss",
                                "slug": r_host,
                                "connector_type": "rss_flux",
                                "endpoint": ru,
                                "from": final_hub_u,
                                "status": "connecteur_pret_pour_addition",
                                "deja_dans_kamicastle": False,
                                "verified": True,
                            }
                for pu in links["portal_links"]:
                    reg["candidate_portals"].setdefault(pu, {"found_from": final_hub_u, "ts": now, "promoted": False})
                # Si portail pointe vers sites studios externes (ex. RECA, Magelis -> studios)
                for root in extract_outbound_studio_roots(final_hub_u, h)[:20]:
                    host = urllib.parse.urlsplit(root).netloc.lower().removeprefix("www.")
                    if host not in known["hosts"] and now - (reg["audited_studios"].get(host) or {}).get("ts", 0) > cooldown_sec:
                        if root not in reg["studio_queue"]:
                            reg["studio_queue"].append(root)
        except Exception:
            continue

    # Promotion progressive de nouveaux portails candidats sûrs dans la liste des hubs (bornée à 35 hubs)
    if len(hubs) < 35:
        for pu, meta in list(reg["candidate_portals"].items()):
            if len(hubs) >= 35:
                break
            if meta.get("promoted") or pu.rstrip("/") in known_hub_urls:
                continue
            p_host = urllib.parse.urlsplit(pu).netloc.lower()
            if any(bad in pu.lower() for bad in ("linkedin.", "facebook.", "twitter.", "x.com", "youtube.", "google.", "wikipedia.")):
                continue
            if p_host and rob.can_fetch(pu)["allowed"]:
                hubs.append({"id": f"auto-{p_host[:24]}", "url": pu, "kind": "portail_offres", "region": "AUTO"})
                known_hub_urls.add(pu.rstrip("/"))
                meta["promoted"] = True

    # 2. Dépiler max_studios depuis studio_queue
    batch = []
    while reg["studio_queue"] and len(batch) < max_studios:
        su = reg["studio_queue"].pop(0)
        host = urllib.parse.urlsplit(su).netloc.lower().removeprefix("www.")
        last_t = (reg["audited_studios"].get(host) or {}).get("ts", 0)
        if now - last_t > cooldown_sec:
            batch.append(su)

    with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as ex:
        studio_results = list(ex.map(lambda u: probe_single_studio(u, rob, known), batch))

    new_connectors = []
    # Vérifier jusqu'à 8 ATS découverts sur les portails
    for k, sl, from_u in portal_ats_candidates[:8]:
        if (k, sl.lower()) in known["ats"] or k == "afjv":
            continue
        ckey = f"{k}:{sl.lower()}"
        if ckey not in reg["discovered_connectors"]:
            ver = verify_ats_endpoint(k, sl, rob)
            if ver:
                ver["from"] = from_u
                ver["deja_dans_kamicastle"] = False
                ver["verified"] = True
                reg["discovered_connectors"][ckey] = ver
                new_connectors.append(ver)

    for res in studio_results:
        reg["audited_studios"][res["host"]] = {
            "url": res["studio"],
            "status": res["status"],
            "ts": now,
            "ats_count": len(res["ats"]),
            "jsonld": len(res["jsonld_urls"]),
        }
        for pu in res["portals"]:
            reg["candidate_portals"].setdefault(pu, {"found_from": res["studio"], "ts": now, "promoted": False})
        for ru in res.get("rss", []):
            if "/comments/" in ru.lower():
                continue
            if any(w in ru.lower() for w in ("job", "career", "recrut", "emploi", "teamtailor")):
                r_host = urllib.parse.urlsplit(ru).netloc.lower()
                ckey = f"rss:{r_host}"
                if ru.lower() not in known["rss"] and ckey not in reg["discovered_connectors"] and rob.can_fetch(ru, timeout=4)["allowed"]:
                    try:
                        _, r_code, r_body = fetch_url(ru, timeout=4, max_bytes=160_000)
                        if r_code == 200:
                            rx = ET.fromstring(r_body)
                            items_n = len(rx.findall(".//item")) + len(rx.findall(".//{http://www.w3.org/2005/Atom}entry"))
                            if items_n < 1:
                                continue
                            entry = {
                                "kind": "rss",
                                "slug": r_host,
                                "connector_type": "rss_flux",
                                "endpoint": ru,
                                "from": res["studio"],
                                "status": "connecteur_pret_pour_addition",
                                "deja_dans_kamicastle": False,
                                "verified": True,
                                "jobs_count": items_n,
                            }
                            reg["discovered_connectors"][ckey] = entry
                            new_connectors.append(entry)
                    except Exception:
                        pass
        for jl in res["jsonld_urls"]:
            ckey = f"jsonld:{urllib.parse.urlsplit(jl).netloc.lower()}"
            if ckey not in reg["discovered_connectors"]:
                entry = {
                    "kind": "jsonld",
                    "slug": urllib.parse.urlsplit(jl).netloc.lower(),
                    "connector_type": "jsonld_page",
                    "endpoint": jl,
                    "from": res["studio"],
                    "status": "connecteur_pret_pour_addition",
                    "deja_dans_kamicastle": False,
                    "verified": True,
                }
                reg["discovered_connectors"][ckey] = entry
                new_connectors.append(entry)
        for a in res["ats"]:
            if a["deja_dans_kamicastle"]:
                continue
            ckey = f"{a['kind']}:{a['slug'].lower()}"
            if ckey not in reg["discovered_connectors"]:
                ver = verify_ats_endpoint(a["kind"], a["slug"], rob)
                if ver:
                    ver["from"] = res["studio"]
                    ver["deja_dans_kamicastle"] = False
                    ver["verified"] = True
                    reg["discovered_connectors"][ckey] = ver
                    new_connectors.append(ver)

    reg["cycles_completed"] = int(reg.get("cycles_completed", 0)) + 1
    reg["last_cycle_ts"] = now
    reg_path.parent.mkdir(parents=True, exist_ok=True)
    reg_path.write_text(json.dumps(reg, ensure_ascii=False, indent=2), encoding="utf-8")

    return {
        "registry": reg,
        "hubs_polled": polled,
        "studios_scanned": len(studio_results),
        "queue_remaining": len(reg["studio_queue"]),
        "total_known_kamicastle_ats": len(known["ats"]),
        "new_connectors_this_cycle": new_connectors,
        "total_discovered_connectors": len(reg["discovered_connectors"]),
        "total_candidate_portals": len(reg["candidate_portals"]),
    }

#!/usr/bin/env python3
"""
Mission 004 — L'Explorateur H24 KAMI (Découverte autonome, scoring profil & mesure additive).

Principes fondamentaux :
- ADDITION, jamais substitution : préserve intégralement veille.php, diffuseurs.php, France Travail
  et le catalogue 833 (PR #120). Aucune modification de kamicastle-site.
- EXPLORATION AUTONOME : s'appuie sur decouverte_autonome.py pour parcourir progressivement les
  annuaires européens, découvrir de nouveaux studios, portails, flux RSS et endpoints ATS inconnus.
- PERTINENCE PROFIL RÉEL : évalue chaque offre via profil_scoring.py (3 spécialités, logiciels,
  localisation FR/Europe/télétravail, expérience ~2-3 ans, contrats, langues, sans PII).
- CONSOMMATION MINIMALE & 0 LLM : Python 3.12 stdlib uniquement, cache robots.txt, budget borné,
  instrumentation CPU/RAM, aucune candidature automatique, aucun contournement anti-bot.
"""
import argparse
import datetime as dt
import email.utils
import html as html_lib
import json
import re
import subprocess
import time
import tracemalloc
import urllib.error
import urllib.parse
import urllib.request
import urllib.robotparser
import xml.etree.ElementTree as ET
from pathlib import Path

import decouverte_autonome as disc
import profil_scoring as pscore

USER_AGENT = "KamiExplorateur/0.4 (+https://kamicastle.art; veille-additionnelle-respectueuse)"


def norm(s: str) -> str:
    return pscore.norm(s)


def norm_url(u: str) -> str:
    if not u:
        return ""
    p = urllib.parse.urlsplit(u.strip())
    return f"{p.netloc.lower()}{p.path.rstrip('/')}"


def strip_html(raw: str, max_len: int = 1600) -> str:
    txt = html_lib.unescape(re.sub(r"<[^>]+>", " ", str(raw or "")))
    return re.sub(r"\s+", " ", txt).strip()[:max_len]


def iso_date_from_any(val) -> str | None:
    if not val:
        return None
    if isinstance(val, (int, float)):
        sec = val / 1000.0 if val > 10_000_000_000 else float(val)
        return dt.datetime.fromtimestamp(sec, tz=dt.timezone.utc).strftime("%Y-%m-%d")
    s = str(val).strip()
    if re.match(r"^\d{4}-\d{2}-\d{2}", s):
        return s[:10]
    try:
        parsed = email.utils.parsedate_to_datetime(s)
        return parsed.astimezone(dt.timezone.utc).strftime("%Y-%m-%d")
    except Exception:
        return None


def check_robots_allowed(url: str, timeout: int = 6) -> dict:
    p = urllib.parse.urlsplit(url)
    robots_url = f"{p.scheme}://{p.netloc}/robots.txt"
    rp = urllib.robotparser.RobotFileParser()
    try:
        req = urllib.request.Request(robots_url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            lines = r.read(65536).decode("utf-8", errors="replace").splitlines()
        rp.parse(lines)
        return {"robots_checked": True, "robots_status": 200, "allowed": rp.can_fetch(USER_AGENT, url)}
    except urllib.error.HTTPError as e:
        return {"robots_checked": True, "robots_status": e.code, "allowed": e.code == 404}
    except Exception as e:
        return {"robots_checked": False, "error": str(e)[:120], "allowed": True}


class RequestBudget:
    def __init__(self, max_requests: int = 180):
        self.max_requests = max_requests
        self.count = 0

    def get(self, url: str, timeout: int = 10, max_bytes: int = 1_500_000) -> tuple[int, str, dict]:
        if self.count >= self.max_requests:
            raise RuntimeError(f"Budget HTTP atteint ({self.max_requests})")
        self.count += 1
        req = urllib.request.Request(
            url,
            headers={"User-Agent": USER_AGENT, "Accept": "application/json,application/xml,text/html,*/*"},
        )
        with urllib.request.urlopen(req, timeout=timeout) as r:
            data = r.read(max_bytes).decode("utf-8", errors="replace")
            return r.status, data, dict(r.headers)


def http_get(url: str, timeout: int = 10, max_bytes: int = 1_500_000) -> tuple[int, str, dict]:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": USER_AGENT, "Accept": "application/json,application/xml,text/html,*/*"},
    )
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
            text=True,
            stderr=subprocess.DEVNULL,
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


def score_offer(
    titre: str,
    description: str = "",
    *,
    entreprise: str = "",
    ville: str = "",
    pays: str = "",
    lieu_texte: str = "",
    teletravail: str | None = None,
    contrat: str = "",
) -> dict:
    """Évalue la pertinence via profil_scoring.py (avec clés rétrocompatibles pour tests & rapports)."""
    res = pscore.score_offre_profil({
        "titre": titre,
        "description": description,
        "entreprise": entreprise,
        "ville": ville,
        "pays": pays,
        "lieu_texte": lieu_texte,
        "teletravail": teletravail,
        "contrat": contrat,
    })
    res["relevant"] = res["pertinent"]
    res["specialties"] = res["specialites"]
    res["signals"] = res["signaux"]
    if res.get("plafond"):
        res["reason"] = res["plafond"]
    return res


def _extract_jsonld_location(node: dict) -> tuple[str, str, str]:
    ville, pays, lieu_texte = "", "", []
    jl = node.get("jobLocation")
    locs = jl if isinstance(jl, list) else ([jl] if isinstance(jl, dict) else [])
    for loc in locs:
        if not isinstance(loc, dict):
            continue
        addr = loc.get("address")
        if isinstance(addr, dict):
            v = str(addr.get("addressLocality") or "").strip()
            r = str(addr.get("addressRegion") or "").strip()
            c = addr.get("addressCountry")
            if isinstance(c, dict):
                c = c.get("name", "")
            c_str = str(c or "").strip()
            if v and not ville:
                ville = v
            if c_str and not pays:
                pays = c_str
            lieu_texte.extend(x for x in (v, r, c_str) if x)
        elif isinstance(addr, str) and addr.strip():
            lieu_texte.append(addr.strip())

    req_loc = node.get("applicantLocationRequirements")
    reqs = req_loc if isinstance(req_loc, list) else ([req_loc] if isinstance(req_loc, dict) else [])
    for rq in reqs:
        if isinstance(rq, dict) and rq.get("name"):
            lieu_texte.append(str(rq["name"]))
    return ville, pays, ", ".join(lieu_texte)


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
            if not isinstance(n, dict):
                continue
            t_val = n.get("@type", "")
            is_jp = (isinstance(t_val, str) and t_val.lower() == "jobposting") or (
                isinstance(t_val, list) and any(str(x).lower() == "jobposting" for x in t_val)
            )
            if not is_jp:
                continue
            org = n.get("hiringOrganization") or {}
            ville, pays, lieu_texte = _extract_jsonld_location(n)
            jlt = str(n.get("jobLocationType") or "").upper()
            emp = n.get("employmentType") or ""
            if isinstance(emp, list):
                emp = ", ".join(str(e) for e in emp)
            out.append({
                "titre": html_lib.unescape(str(n.get("title", ""))).strip(),
                "entreprise": html_lib.unescape(org.get("name", "") if isinstance(org, dict) else str(org)).strip(),
                "url": n.get("url", ""),
                "datePublication": iso_date_from_any(n.get("datePosted")),
                "ville": ville,
                "pays": pays,
                "lieu_texte": lieu_texte,
                "teletravail": "total" if "TELECOMMUTE" in jlt else "non_precise",
                "contrat": str(emp),
                "description": strip_html(n.get("description", ""), 1600),
            })
    return out


def discover_ats_links_from_html(html: str, known_teamtailor: set[str]) -> list[dict]:
    found = []
    seen = set()
    for ats, sl in disc.parse_ats_from_text(html):
        if ats == "teamtailor" and sl.lower() in known_teamtailor:
            continue
        key = (ats, sl.lower())
        if key not in seen:
            seen.add(key)
            found.append({"ats": ats, "slug": sl})
    return found


TITLE_CANDIDATE_HINT_RX = re.compile(
    r"(animat|2d|layout|posing|storyboard|mapping|motion|rig|cut.?out|harmony|artist|illustr|visual|scenograph)",
    re.I,
)


def probe_lever(slug: str, endpoint: str, source_id: str, get_fn) -> list[dict]:
    _, raw, _ = get_fn(endpoint)
    items = json.loads(raw)
    if not isinstance(items, list):
        return []
    out = []
    for it in items:
        cats = it.get("categories") or {}
        wt = (it.get("workplaceType") or "").lower()
        tele = "total" if wt == "remote" else ("hybride" if wt == "hybrid" else ("sur_site" if wt == "on-site" else "non_precise"))
        desc = strip_html(it.get("descriptionPlain") or it.get("description") or "", 1600)
        extra_lists = " ".join(
            f"{lst.get('text', '')} {strip_html(lst.get('content', ''), 400)}"
            for lst in (it.get("lists") or []) if isinstance(lst, dict)
        )
        out.append({
            "id": f"lever-{slug}-{it.get('id')}",
            "titre": it.get("text", ""),
            "entreprise": slug.replace("-", " ").title(),
            "ville": cats.get("location", ""),
            "pays": it.get("country") or "",
            "lieu_texte": cats.get("location", ""),
            "teletravail": tele,
            "contrat": cats.get("commitment", ""),
            "datePublication": iso_date_from_any(it.get("createdAt")),
            "urlOrigine": it.get("hostedUrl", ""),
            "source_id": source_id,
            "description": f"{desc} {extra_lists}".strip()[:1600],
        })
    return out


def probe_greenhouse(board: str, endpoint: str | None = None, source_id: str | None = None, get_fn=http_get) -> list[dict]:
    base_url = endpoint or f"https://boards-api.greenhouse.io/v1/boards/{board}/jobs"
    _, raw, _ = get_fn(base_url)
    items = json.loads(raw).get("jobs", [])
    out = []
    detail_fetched = 0
    for it in items:
        title = it.get("title", "")
        loc = (it.get("location") or {}).get("name", "")
        desc = ""
        # Enrichir la description uniquement pour les titres art/2D/anim afin de rester très économe en réseau
        if TITLE_CANDIDATE_HINT_RX.search(title) and detail_fetched < 18 and it.get("id"):
            try:
                sep = base_url.split("?")[0].rstrip("/")
                _, det_raw, _ = get_fn(f"{sep}/{it['id']}")
                det = json.loads(det_raw)
                desc = strip_html(det.get("content", ""), 1600)
                detail_fetched += 1
            except Exception:
                pass
        out.append({
            "id": f"gh-{board}-{it.get('id')}",
            "titre": title,
            "entreprise": board,
            "ville": loc,
            "pays": "",
            "lieu_texte": loc,
            "teletravail": "total" if "remote" in loc.lower() else "non_precise",
            "contrat": "",
            "datePublication": iso_date_from_any(it.get("updated_at")),
            "urlOrigine": it.get("absolute_url", ""),
            "source_id": source_id or f"greenhouse-{board.lower()}",
            "description": desc,
        })
    return out


def probe_personio(slug: str, endpoint: str, source_id: str, get_fn) -> list[dict]:
    _, raw, _ = get_fn(endpoint)
    root = ET.fromstring(raw)
    base_host = f"https://{urllib.parse.urlsplit(endpoint).netloc}"
    out = []
    for pos in root.findall(".//position"):
        pid = (pos.findtext("id") or "").strip()
        title = (pos.findtext("name") or "").strip()
        company = (pos.findtext("subcompany") or slug).strip()
        office = (pos.findtext("office") or "").strip()
        emp = (pos.findtext("employmentType") or "").strip()
        created = iso_date_from_any(pos.findtext("createdAt"))
        desc_parts = [strip_html(jd.findtext("value") or "", 600) for jd in pos.findall(".//jobDescription")]
        out.append({
            "id": f"personio-{slug}-{pid}",
            "titre": title,
            "entreprise": company,
            "ville": office,
            "pays": "",
            "lieu_texte": office,
            "teletravail": "non_precise",
            "contrat": emp,
            "datePublication": created,
            "urlOrigine": f"{base_host}/job/{pid}",
            "source_id": source_id,
            "description": " ".join(desc_parts)[:1600],
        })
    return out


def probe_rss(endpoint: str, source_id: str, studio_hint: str, get_fn) -> list[dict]:
    _, raw, _ = get_fn(endpoint)
    root = ET.fromstring(raw)
    ch_title = (root.findtext("./channel/title") or studio_hint).strip()
    ch_title = re.sub(r"^(Jobs at|Career at|Jobs -)\s*", "", ch_title, flags=re.I).strip() or studio_hint
    is_wwr = "weworkremotely" in endpoint.lower()
    out = []
    for it in root.findall(".//item"):
        title = (it.findtext("title") or "").strip()
        entreprise = ch_title
        if is_wwr and ": " in title:
            comp, role = title.split(": ", 1)
            if comp.strip() and role.strip():
                entreprise = comp.strip()
                title = role.strip()
        link = (it.findtext("link") or "").strip()
        guid = (it.findtext("guid") or link or title).strip()
        desc = strip_html(it.findtext("description") or "", 1600)
        loc_txt = ""
        remote_txt = ""
        for child in it:
            tag = child.tag.split("}")[-1].lower()
            if tag in ("location", "region", "city", "country") and child.text:
                loc_txt += " " + child.text.strip()
            elif tag in ("remotestatus", "remote") and child.text:
                remote_txt = child.text.strip().lower()
        out.append({
            "id": f"rss-{abs(hash(guid)) % 10**10}",
            "titre": title,
            "entreprise": entreprise,
            "ville": loc_txt.strip(),
            "pays": "",
            "lieu_texte": loc_txt.strip(),
            "teletravail": "total" if ("remote" in remote_txt or "fully" in remote_txt or is_wwr) else "non_precise",
            "contrat": "",
            "datePublication": iso_date_from_any(it.findtext("pubDate")),
            "urlOrigine": link,
            "source_id": source_id,
            "description": desc,
        })
    return out


def probe_recruitee(slug: str, endpoint: str, source_id: str, get_fn) -> list[dict]:
    _, raw, _ = get_fn(endpoint)
    offers = json.loads(raw).get("offers", [])
    out = []
    for it in offers:
        out.append({
            "id": f"recruitee-{slug}-{it.get('id')}",
            "titre": it.get("title", ""),
            "entreprise": it.get("company_name") or slug,
            "ville": it.get("city", ""),
            "pays": it.get("country_code") or it.get("country", ""),
            "lieu_texte": it.get("location", ""),
            "teletravail": "total" if it.get("remote") else ("hybride" if it.get("hybrid") else "non_precise"),
            "contrat": it.get("employment_type_code") or "",
            "datePublication": iso_date_from_any(it.get("created_at")),
            "urlOrigine": it.get("careers_url", ""),
            "source_id": source_id,
            "description": strip_html(f"{it.get('description', '')} {it.get('requirements', '')}", 1600),
        })
    return out


def probe_ashby(slug: str, endpoint: str, source_id: str, get_fn) -> list[dict]:
    _, raw, _ = get_fn(endpoint)
    jobs = json.loads(raw).get("jobs", [])
    out = []
    for it in jobs:
        loc = it.get("location") or ""
        out.append({
            "id": f"ashby-{slug}-{it.get('id')}",
            "titre": it.get("title", ""),
            "entreprise": slug,
            "ville": loc,
            "pays": "",
            "lieu_texte": loc,
            "teletravail": "total" if it.get("isRemote") else "non_precise",
            "contrat": it.get("employmentType") or "",
            "datePublication": iso_date_from_any(it.get("publishedAt")),
            "urlOrigine": it.get("jobUrl") or it.get("applyUrl", ""),
            "source_id": source_id,
            "description": strip_html(it.get("descriptionPlain") or it.get("descriptionHtml") or "", 1600),
        })
    return out


def probe_smartrecruiters(company: str, endpoint: str | None = None, source_id: str | None = None, get_fn=http_get) -> list[dict]:
    url = endpoint or f"https://api.smartrecruiters.com/v1/companies/{company}/postings?limit=100"
    _, raw, _ = get_fn(url)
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
            "lieu_texte": ", ".join(filter(None, [loc.get("city"), loc.get("country")])),
            "teletravail": "total" if loc.get("remote") else "non_precise",
            "contrat": (it.get("typeOfEmployment") or {}).get("label", ""),
            "datePublication": iso_date_from_any(it.get("releasedDate")),
            "urlOrigine": f"https://jobs.smartrecruiters.com/{company}/{it.get('id')}",
            "source_id": source_id or f"smartrecruiters-{company.lower()}",
            "description": "",
        })
    return out


def probe_jsonld_page(endpoint: str, source_id: str, get_fn) -> list[dict]:
    _, html, _ = get_fn(endpoint)
    jps = extract_jsonld_jobpostings(html)
    out = []
    for i, jp in enumerate(jps):
        u = urllib.parse.urljoin(endpoint, jp.get("url") or "") or endpoint
        out.append({
            "id": f"jsonld-{abs(hash((u, jp['titre']))) % 10**10}-{i}",
            "titre": jp.get("titre", ""),
            "entreprise": jp.get("entreprise") or urllib.parse.urlsplit(endpoint).netloc,
            "ville": jp.get("ville", ""),
            "pays": jp.get("pays", ""),
            "lieu_texte": jp.get("lieu_texte", ""),
            "teletravail": jp.get("teletravail", "non_precise"),
            "contrat": jp.get("contrat", ""),
            "datePublication": jp.get("datePublication"),
            "urlOrigine": u,
            "source_id": source_id,
            "description": jp.get("description", ""),
        })
    return out


def probe_afjv_listing(endpoint: str = "https://emploi.afjv.com/", source_id: str = "afjv-emploi-public", max_details: int = 24, get_fn=http_get) -> list[dict]:
    _, html, _ = get_fn(endpoint)
    matches = re.findall(r'href=["\']((?:https?://emploi\.afjv\.com)?/?emploi-[a-z-]+/[A-Z0-9-]+)["\'][^>]*>(.*?)</a>', html, re.I | re.S)
    candidate_urls = []
    seen = set()
    for rel, anc in matches:
        full_u = urllib.parse.urljoin(endpoint, rel)
        anc_txt = strip_html(anc, 160)
        if full_u in seen:
            continue
        if TITLE_CANDIDATE_HINT_RX.search(full_u) or TITLE_CANDIDATE_HINT_RX.search(anc_txt) or "graphisme" in full_u.lower() or "infographie" in full_u.lower():
            seen.add(full_u)
            candidate_urls.append((full_u, anc_txt))

    out = []
    for u, fallback_title in candidate_urls[:max_details]:
        try:
            _, phtml, _ = get_fn(u)
            time.sleep(0.08)
        except Exception:
            continue
        jps = extract_jsonld_jobpostings(phtml)
        h2_m = re.search(r"<h2[^>]*>(.*?)</h2>", phtml, re.S | re.I)
        h2_studio = strip_html(h2_m.group(1), 100) if h2_m else ""
        if jps:
            jp = jps[0]
            out.append({
                "id": f"afjv-{u.rstrip('/').split('/')[-1]}",
                "titre": jp.get("titre") or fallback_title,
                "entreprise": jp.get("entreprise") or h2_studio or "Studio (AFJV)",
                "ville": jp.get("ville", ""),
                "pays": jp.get("pays") or "FR",
                "lieu_texte": jp.get("lieu_texte") or "France",
                "teletravail": jp.get("teletravail", "non_precise"),
                "contrat": jp.get("contrat", ""),
                "datePublication": jp.get("datePublication"),
                "urlOrigine": u,
                "source_id": source_id,
                "description": jp.get("description", ""),
            })
        else:
            tm = re.search(r"<h1[^>]*>(.*?)</h1>", phtml, re.S | re.I)
            out.append({
                "id": f"afjv-{u.rstrip('/').split('/')[-1]}",
                "titre": strip_html(tm.group(1), 160) if tm else fallback_title,
                "entreprise": h2_studio or "Studio (AFJV)",
                "ville": "",
                "pays": "FR",
                "lieu_texte": "France",
                "teletravail": "total" if "télétravail" in phtml.lower() or "remote" in phtml.lower() else "non_precise",
                "contrat": "",
                "datePublication": None,
                "urlOrigine": u,
                "source_id": source_id,
                "description": strip_html(phtml, 1200),
            })
    return out


def probe_workwithindies(max_details: int = 25, get_fn=http_get) -> tuple[list[dict], list[dict]]:
    base = "https://www.workwithindies.com"
    _, html, _ = get_fn(base + "/")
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
            _, page_html, _ = get_fn(u)
            time.sleep(0.08)
        except Exception:
            continue
        title_m = re.search(r"<title>(.*?)</title>", page_html, re.S | re.I)
        raw_title = re.sub(r"\s+", " ", title_m.group(1)).strip() if title_m else rel.split("/")[-1]
        company, job_title = (raw_title.split(" is hiring a ", 1) + [""])[:2] if " is hiring a " in raw_title else ("Studio Indie", raw_title)
        jsonlds = extract_jsonld_jobpostings(page_html)
        jp = jsonlds[0] if jsonlds else {}
        if jp.get("titre"):
            job_title = jp["titre"]
        if jp.get("entreprise"):
            company = jp["entreprise"]
        discovered_ats.extend(discover_ats_links_from_html(page_html, set()))
        offers.append({
            "id": f"wwi-{rel.split('/')[-1]}",
            "titre": job_title.strip(),
            "entreprise": company.strip(),
            "ville": jp.get("ville", ""),
            "pays": jp.get("pays", ""),
            "lieu_texte": jp.get("lieu_texte", ""),
            "teletravail": jp.get("teletravail") if jp.get("teletravail") == "total" else ("total" if "remote" in page_html.lower() else "non_precise"),
            "contrat": jp.get("contrat", ""),
            "datePublication": jp.get("datePublication"),
            "urlOrigine": u,
            "source_id": "workwithindies",
            "description": jp.get("description", ""),
        })
    return offers, discovered_ats


def probe_jobicy_animation(get_fn=http_get) -> list[dict]:
    url = "https://jobicy.com/api/v2/remote-jobs?count=50&tag=animation"
    _, raw, _ = get_fn(url)
    items = json.loads(raw).get("jobs", [])
    out = []
    for it in items:
        out.append({
            "id": f"jobicy-{it.get('id')}",
            "titre": it.get("jobTitle", ""),
            "entreprise": it.get("companyName", ""),
            "ville": "",
            "pays": it.get("jobGeo", ""),
            "lieu_texte": it.get("jobGeo", ""),
            "teletravail": "total",
            "contrat": ", ".join(it.get("jobType") or []) if isinstance(it.get("jobType"), list) else str(it.get("jobType") or ""),
            "datePublication": iso_date_from_any(it.get("pubDate")),
            "urlOrigine": it.get("url", ""),
            "source_id": "jobicy-animation",
            "description": strip_html(it.get("jobExcerpt", ""), 1000),
        })
    return out


def audit_connector_candidate(source_id: str, url: str, kind: str, license_note: str, origin: str = "decouverte_autonome") -> dict:
    rob = check_robots_allowed(url)
    return {
        "source_id": source_id,
        "url": url,
        "type_connecteur": kind,
        "origine_decouverte": origin,
        "robots_txt": rob,
        "sans_authentification": True,
        "sans_contournement_antibot": True,
        "conditions_note": license_note,
        "statut": "candidate_validee_pour_revue" if rob.get("allowed") else "bloquee_par_robots",
    }


def _get_os_peak_rss_mb() -> float:
    try:
        for line in Path("/proc/self/status").read_text(encoding="utf-8").splitlines():
            if line.startswith("VmHWM:"):
                kb = int(re.findall(r"\d+", line)[0])
                return round(kb / 1024.0, 2)
    except Exception:
        pass
    return 0.0


def run_exploration(
    site_repo: Path,
    out_dir: Path,
    *,
    live: bool = True,
    max_hubs: int = 5,
    max_studios: int = 55,
    cooldown_sec: int = 7 * 86400,
    max_http_budget: int = 180,
) -> dict:
    t0 = time.monotonic()
    tracemalloc.start()
    out_dir.mkdir(parents=True, exist_ok=True)
    reg_path = out_dir / "decouvertes_registre.json"

    baseline = load_baseline(site_repo)
    known_sources = disc.load_known_kamicastle_sources(site_repo)
    discovery = disc.run_discovery_cycle(
        site_repo,
        reg_path,
        max_hubs=max_hubs,
        max_studios=max_studios,
        cooldown_sec=cooldown_sec,
        live=live,
    )

    candidates = []
    raw_offers = []
    discovered_outbound_ats = []
    seen_endpoints = set()
    budget = RequestBudget(max_requests=max_http_budget)

    def collect_connector(source_id: str, ctype: str, endpoint: str, slug: str, origin: str, license_note: str):
        nonlocal raw_offers, discovered_outbound_ats
        ep_key = norm_url(endpoint)
        if ep_key in seen_endpoints:
            return
        seen_endpoints.add(ep_key)

        audit = audit_connector_candidate(source_id, endpoint, ctype, license_note, origin=origin)
        if not audit["robots_txt"].get("allowed", True):
            candidates.append(audit)
            return

        try:
            offs = []
            if ctype in ("lever_json_eu", "lever_json_us"):
                offs = probe_lever(slug, endpoint, source_id, budget.get)
            elif ctype in ("greenhouse_json_us", "greenhouse_json_eu"):
                offs = probe_greenhouse(slug, endpoint=endpoint, source_id=source_id, get_fn=budget.get)
            elif ctype in ("personio_xml_de", "personio_xml_com"):
                offs = probe_personio(slug, endpoint, source_id, budget.get)
            elif ctype in ("teamtailor_rss", "rss_flux"):
                offs = probe_rss(endpoint, source_id, slug, budget.get)
            elif ctype == "recruitee_json":
                offs = probe_recruitee(slug, endpoint, source_id, budget.get)
            elif ctype == "ashby_json":
                offs = probe_ashby(slug, endpoint, source_id, budget.get)
            elif ctype in ("smartrecruiters_json", "smartrecruiters_json_v1"):
                offs = probe_smartrecruiters(slug, endpoint=endpoint, source_id=source_id, get_fn=budget.get)
            elif ctype == "jsonld_page":
                offs = probe_jsonld_page(endpoint, source_id, budget.get)
            elif ctype in ("afjv_public_listing", "afjv_public"):
                offs = probe_afjv_listing(endpoint, source_id=source_id, max_details=24, get_fn=budget.get)
            elif ctype == "html_directory_plus_jsonld":
                offs, ats_found = probe_workwithindies(max_details=25, get_fn=budget.get)
                discovered_outbound_ats.extend(ats_found)
            elif ctype == "jobicy_api_v2":
                offs = probe_jobicy_animation(get_fn=budget.get)
            audit["offres_lues"] = len(offs)
            raw_offers.extend(offs)
        except Exception as e:
            audit["statut"] = "erreur_collecte"
            audit["erreur"] = str(e)[:160]
        candidates.append(audit)

    if live:
        # 1. Exploiter d'abord tous les connecteurs vérifiés découverts automatiquement (hors veille.php)
        reg = discovery["registry"]
        for ckey, info in reg.get("discovered_connectors", {}).items():
            if not info.get("verified") or info.get("deja_dans_kamicastle"):
                continue
            if info.get("status") != "connecteur_pret_pour_addition":
                continue
            ctype = info.get("connector_type", "")
            endpoint = info.get("endpoint", "")
            slug = info.get("slug", ckey)
            sid = f"auto-{ckey.replace(':', '-')}"
            collect_connector(
                sid,
                ctype,
                endpoint,
                slug,
                origin="decouverte_autonome",
                license_note=f"Découvert depuis {info.get('from', 'annuaire')}; endpoint public vérifié + robots.txt conforme",
            )

        # 2. Portails complémentaires publics absents de veille.php (addition pure, sans recopier STUDIOS_ATS déjà câblés)
        complementary_public = [
            ("weworkremotely-design", "rss_flux", "https://weworkremotely.com/categories/remote-design-jobs.rss", "weworkremotely", "Flux RSS public WeWorkRemotely Design"),
            ("jobicy-animation", "jobicy_api_v2", "https://jobicy.com/api/v2/remote-jobs?count=50&tag=animation", "jobicy", "API publique Jobicy v2 (attribution & lien canonique)"),
            ("workwithindies", "html_directory_plus_jsonld", "https://www.workwithindies.com/", "workwithindies", "Pages publiques indie + Schema.org JobPosting"),
            ("afjv-emploi-public", "afjv_public_listing", "https://emploi.afjv.com/", "emploi.afjv.com", "Offres publiques AFJV + JSON-LD JobPosting (France JV/Animation)"),
        ]
        for sid, ctype, url, slug, note in complementary_public:
            if (ctype == "afjv_public_listing" and "afjv:emploi.afjv.com" in reg.get("discovered_connectors", {})) or (
                ctype == "html_directory_plus_jsonld" and "portal:workwithindies" in reg.get("discovered_connectors", {})
            ):
                continue
            if ("rss", slug) in known_sources["ats"] or url.lower() in known_sources["rss"]:
                continue
            collect_connector(sid, ctype, url, slug, origin="portail_complementaire_hors_veille", license_note=note)

    # Évaluation profil réel & dédoublonnage strict contre baseline (main 99 + PR #120 833)
    seen_run = set()
    relevant_offers = []
    novel_relevant_offers = []
    dups_baseline = 0
    dups_run = 0
    rejets_profil = {
        "hors_metier_exclu": 0,
        "aucune_specialite_reconnue": 0,
        "3d_pur_hors_specialites_2d": 0,
        "hors_zone_europe": 0,
        "stage_ou_alternance_hors_cible": 0,
        "senior_eleve_hors_profil_2_3_ans": 0,
        "score_insuffisant": 0,
    }

    for o in raw_offers:
        ev = score_offer(
            o.get("titre", ""),
            o.get("description", ""),
            entreprise=o.get("entreprise", ""),
            ville=o.get("ville", ""),
            pays=o.get("pays", ""),
            lieu_texte=o.get("lieu_texte", ""),
            teletravail=o.get("teletravail"),
            contrat=o.get("contrat", ""),
        )
        if not ev["pertinent"]:
            plaf = ev.get("plafond") or "score_insuffisant"
            rejets_profil[plaf] = rejets_profil.get(plaf, 0) + 1
            continue
        relevant_offers.append(o)

        nu = norm_url(o.get("urlOrigine", ""))
        pair = (norm(o.get("titre", "")), norm(o.get("entreprise", "")))
        if o["id"] in baseline["known_ids"] or (nu and nu in baseline["known_urls"]) or (pair[0] and pair[1] and pair in baseline["known_pairs"]):
            dups_baseline += 1
            continue
        if (nu and nu in seen_run) or (pair[0] and pair[1] and pair in seen_run):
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
            "lieu": o.get("lieu_texte") or ", ".join(filter(None, [o.get("ville"), o.get("pays")])) or ("Remote Europe/Monde" if ev["teletravail"] == "total" else "Non précisé"),
            "compatibilite_geo": ev["geo"]["compatibilite"],
            "code_pays": ev["geo"]["code_pays"],
            "teletravail": ev["teletravail"],
            "contrat": ev["contrat"],
            "experience": ev["experience"],
            "datePublication": o.get("datePublication"),
            "source_decouverte": o["source_id"],
            "urlOrigine": o["urlOrigine"],
            "score_profil": ev["score"],
            "pose_cle": ev["pose_cle"],
            "frames_sur_24": ev["frames_sur_24"],
            "specialites": ev["specialites"],
            "logiciels_possedes": ev["logiciels_possedes"],
            "signaux": ev["signaux"],
        })

    novel_relevant_offers.sort(key=lambda x: (-x["score_profil"], x["entreprise"], x["titre"]))

    by_source = {}
    for o in novel_relevant_offers:
        s = o["source_decouverte"]
        by_source[s] = by_source.get(s, 0) + 1

    _, peak_bytes = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    elapsed = round(time.monotonic() - t0, 2)

    reg = discovery["registry"]
    auto_connectors_list = [
        {**v, "cle": k}
        for k, v in reg.get("discovered_connectors", {}).items()
        if not v.get("deja_dans_kamicastle")
    ]

    report = {
        "mission": "004_EXPLORATEUR_H24",
        "version": "2.0-autonome",
        "date_mesure": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "principe": "Addition de capacités (APIs existantes + Explorateur autonome), zéro substitution",
        "baseline": {
            "kamicastle_site_main_offres": baseline["main_count"],
            "kamicastle_site_pr120_offres": baseline["pr120_count"],
            "total_urls_connues": len(baseline["known_urls"]),
            "ats_deja_cables_veille_php": discovery.get("total_known_kamicastle_ats", len(known_sources["ats"])),
        },
        "decouverte_autonome": {
            "cycles_completes": reg.get("cycles_completed", 0),
            "hubs_interroges_ce_cycle": discovery.get("hubs_polled", 0),
            "hubs_actifs_totaux": len(reg.get("hubs", [])),
            "studios_scannes_ce_cycle": discovery.get("studios_scanned", 0),
            "studios_uniques_audites_total": len(reg.get("audited_studios", {})),
            "file_studios_restante": discovery.get("queue_remaining", 0),
            "portails_candidats_decouverts": discovery.get("total_candidate_portals", len(reg.get("candidate_portals", {}))),
            "nouveaux_connecteurs_verifies_ce_cycle": len(discovery.get("new_connectors_this_cycle", [])),
            "connecteurs_autonomes_totaux": len(auto_connectors_list),
        },
        "mesures": {
            "sources_collectees_ou_auditees": len(candidates),
            "connecteurs_candidats_valides": sum(1 for c in candidates if c["statut"] == "candidate_validee_pour_revue"),
            "ats_sortants_detectes_en_page": len(discovered_outbound_ats),
            "offres_brutes_inspectees": len(raw_offers),
            "offres_pertinentes_profil": len(relevant_offers),
            "offres_pose_cle_70_plus": sum(1 for o in novel_relevant_offers if o["pose_cle"]),
            "doublons_deja_dans_baseline": dups_baseline,
            "doublons_intra_collecte": dups_run,
            "offres_inedites_pertinentes": len(novel_relevant_offers),
            "rejets_filtrage_profil": rejets_profil,
        },
        "empreinte_ressources": {
            "dependance_llm": False,
            "appels_llm": 0,
            "cout_financier_tokens": 0.0,
            "duree_cycle_secondes": elapsed,
            "pic_ram_tracemalloc_mo": round(peak_bytes / (1024 * 1024), 2),
            "pic_ram_os_vmhwm_mo": _get_os_peak_rss_mb(),
            "requetes_http_collecte": budget.count,
            "budget_http_max": max_http_budget,
        },
        "apport_par_source": by_source,
        "connecteurs_candidats": candidates,
        "offres_inedites": novel_relevant_offers,
    }

    (out_dir / "rapport_mesure.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    (out_dir / "offres_inedites.json").write_text(json.dumps(novel_relevant_offers, ensure_ascii=False, indent=2), encoding="utf-8")
    (out_dir / "connecteurs_decouverts.json").write_text(json.dumps(auto_connectors_list, ensure_ascii=False, indent=2), encoding="utf-8")
    return report


def main():
    ap = argparse.ArgumentParser(description="Explorateur H24 KAMI — Découverte autonome, profil & mesure additive")
    ap.add_argument("--site-repo", type=Path, default=Path("/home/antigravity/Willtrah/kamicastle-site"))
    ap.add_argument("--out-dir", type=Path, default=Path(__file__).resolve().parent)
    ap.add_argument("--max-hubs", type=int, default=5, help="Nombre maximal de hubs annuaires/portails tournés par cycle")
    ap.add_argument("--max-studios", type=int, default=55, help="Nombre maximal de sites studios audités par cycle")
    ap.add_argument("--max-http", type=int, default=180, help="Budget maximal de requêtes HTTP lors de la collecte")
    ap.add_argument("--offline", action="store_true", help="N'effectue aucun appel réseau (mesure baseline seule)")
    args = ap.parse_args()

    rep = run_exploration(
        args.site_repo,
        args.out_dir,
        live=not args.offline,
        max_hubs=args.max_hubs,
        max_studios=args.max_studios,
        max_http_budget=args.max_http,
    )
    print(json.dumps({
        "baseline": rep["baseline"],
        "decouverte_autonome": rep["decouverte_autonome"],
        "mesures": rep["mesures"],
        "empreinte_ressources": rep["empreinte_ressources"],
        "apport_par_source": rep["apport_par_source"],
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

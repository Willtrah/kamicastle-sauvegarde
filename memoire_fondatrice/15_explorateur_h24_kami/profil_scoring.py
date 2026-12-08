#!/usr/bin/env python3
"""
Moteur de pertinence aligné sur le profil professionnel de Joanna (sans aucune donnée personnelle privée).
Référence : kamicastle-site/source/collector/scoring/{score.ts,vocabulaire.ts,extraire.ts}
            et source/client/public/veille/{motifs.json,veille.php}.

Barème sur 100 points (seuil pose clé = 70, seuil pertinence Explorateur = 55) :
  - Spécialités & compétences : 40 pts (Cut-out 2D, Chara Layout/Posing, Vidéo Mapping/Motion)
  - Logiciels                 : 25 pts (Harmony, After Effects, Blender, TVPaint, Photoshop, Illustrator, Kitsu…)
  - Localisation & Télétravail: 15 pts (France / villes animation FR / Europe 31 codes / Remote ouvert EU)
  - Contrat & Expérience      : 10 pts (profil ~2-3 ans pro : Junior/Confirmé favorisé ; 6+ ans/Principal pénalisé)
  - Langues                   : 10 pts (Français & Anglais ; pénalité si autre langue courante exigée)
"""
import re
import unicodedata

# Pôles d'animation / bassins historiques (alignés sur profil + vocabulaire.ts)
VILLES_PRIORITAIRES_FR = {
    "lille", "roubaix", "tourcoing", "valenciennes",
    "nantes", "angouleme", "paris", "montreuil", "issy les moulineaux",
    "boulogne billancourt", "aubervilliers", "lyon", "annecy",
    "valence", "bourg les valence", "bordeaux", "montpellier", "rennes",
}

CODES_EUROPE = {
    "FR", "BE", "LU", "CH", "ES", "PT", "DE", "NL", "DK", "SE", "NO", "FI",
    "IE", "GB", "IT", "AT", "PL", "CZ", "HU", "SI", "HR", "GR", "EE", "LV",
    "LT", "RO", "BG", "SK", "IS", "MT", "CY",
}
FRANCOPHONES = {"FR", "BE", "LU", "CH"}

PAYS_MOTIFS = {
    "FR": ["france", "french"],
    "BE": ["belgique", "belgium", "belgie"],
    "LU": ["luxembourg"],
    "CH": ["suisse", "switzerland", "schweiz"],
    "ES": ["espagne", "spain", "espana"],
    "PT": ["portugal"],
    "DE": ["allemagne", "germany", "deutschland"],
    "NL": ["pays bas", "netherlands", "nederland", "hollande"],
    "DK": ["danemark", "denmark", "danmark"],
    "SE": ["suede", "sweden", "sverige"],
    "NO": ["norvege", "norway"],
    "FI": ["finlande", "finland"],
    "IE": ["irlande", "ireland"],
    "GB": ["royaume uni", "united kingdom", "angleterre", "england", "scotland", "ecosse", "london", "bristol", "manchester"],
    "IT": ["italie", "italy", "italia", "milan", "milano", "rome", "roma", "turin", "torino"],
    "AT": ["autriche", "austria", "vienne", "vienna", "wien"],
    "PL": ["pologne", "poland", "polska", "warsaw", "varsovie", "krakow", "cracovie", "wroclaw"],
    "CZ": ["tchequie", "czech", "prague", "praha"],
    "HU": ["hongrie", "hungary", "budapest"],
    "SI": ["slovenie", "slovenia"],
    "HR": ["croatie", "croatia"],
    "GR": ["grece", "greece"],
    "EE": ["estonie", "estonia", "tallinn"],
    "LV": ["lettonie", "latvia"],
    "LT": ["lituanie", "lithuania"],
    "RO": ["roumanie", "romania"],
    "BG": ["bulgarie", "bulgaria"],
    "SK": ["slovaquie", "slovakia"],
    "IS": ["islande", "iceland"],
    "MT": ["malte", "malta"],
    "CY": ["chypre", "cyprus"],
}

VILLES_EUROPE = {
    "paris": "FR", "lyon": "FR", "marseille": "FR", "toulouse": "FR", "nantes": "FR",
    "bordeaux": "FR", "lille": "FR", "roubaix": "FR", "tourcoing": "FR", "valenciennes": "FR",
    "angouleme": "FR", "montpellier": "FR", "rennes": "FR", "strasbourg": "FR", "nice": "FR",
    "annecy": "FR", "valence": "FR", "bourg les valence": "FR", "montreuil": "FR",
    "bruxelles": "BE", "brussels": "BE", "liege": "BE", "gand": "BE", "ghent": "BE", "anvers": "BE", "antwerp": "BE",
    "geneve": "CH", "geneva": "CH", "lausanne": "CH", "zurich": "CH",
    "barcelone": "ES", "barcelona": "ES", "madrid": "ES", "las palmas": "ES", "tenerife": "ES",
    "lisbonne": "PT", "lisbon": "PT", "porto": "PT",
    "berlin": "DE", "munich": "DE", "munchen": "DE", "hambourg": "DE", "hamburg": "DE", "cologne": "DE", "stuttgart": "DE", "frankfurt": "DE",
    "amsterdam": "NL", "rotterdam": "NL", "utrecht": "NL",
    "dublin": "IE", "kilkenny": "IE", "galway": "IE",
    "stockholm": "SE", "malmo": "SE", "gothenburg": "SE",
    "helsinki": "FI", "copenhague": "DK", "copenhagen": "DK", "oslo": "NO",
}

HORS_EUROPE_MOTIFS = [
    "us only", "usa only", "u s only", "united states only", "us based", "based in the us",
    "must reside in the us", "canada only", "north america only", "americas only",
    "us citizens", "us time zone", "california", "los angeles", "san francisco", "san mateo",
    "burbank", "glendale", "new york", "seattle", "austin", "cary", "north carolina",
    "shanghai", "beijing", "tokyo", "seoul", "singapore", "sydney", "melbourne",
    "toronto", "vancouver", "montreal", "quebec", "united states", "canada", "usa",
    "latam", "latin america", "apac", "asia pacific",
]

SPECIALITES = {
    "cut_out_2d": {
        "coeur": [
            "cut out", "cutout", "cutouts", "papier decoupe", "puppet animation",
            "animation de puppets", "animation puppet", "harmony animator",
            "animateur harmony", "animatrice harmony", "toon boom harmony",
            "rigging 2d", "2d rig", "2d rigged", "moho", "spine 2d", "pixel art animator", "pixelart animator",
        ],
        "voisins": [
            "animateur 2d", "animatrice 2d", "2d animator", "2d animators", "animation 2d",
            "2d animation", "2d artist", "2d character artist", "2d game artist",
            "game artist 2d", "animateur", "animatrice", "animator",
        ],
    },
    "layout_posing": {
        "coeur": [
            "layout posing", "layout pose", "posing artist", "poseur", "poseuse",
            "chara layout", "character layout", "layout personnage", "layout personnages",
            "key pose artist", "pose artist", "2d posing", "2d layout",
        ],
        "voisins": [
            "layout artist", "layouteur", "layouteuse", "background layout", "bg layout",
            "storyboard", "storyboarder", "story artist", "board artist", "clean up", "cleanup",
        ],
    },
    "video_mapping": {
        "coeur": [
            "video mapping", "videomapping", "projection mapping", "mapping video",
            "mapping architectural", "mapping monumental", "scenographie video",
        ],
        "voisins": [
            "motion design", "motion designer", "motion graphic", "motion graphics",
            "regie video", "regisseur video", "technicien video", "madmapper",
            "resolume", "millumin", "touchdesigner",
        ],
    },
}

FAUX_AMIS = [
    "uv mapping", "mapping uv", "texture mapping", "tone mapping", "data mapping", "mapping de donnees",
    "ic layout", "layout ic", "analog layout", "mask layout", "pcb layout", "layout pcb",
    "metreur poseur", "monteur poseur", "menuisier poseur", "store layout", "floorplan",
]

HORS_METIER_RX = re.compile(
    r"\b(software engineer|backend|frontend|full ?stack|devops|sre|data scientist|machine learning|"
    r"engineering manager|tools programmer|gameplay programmer|systems designer|level designer|"
    r"qa tester|quality assurance|recruiter|accountant|marketing manager|sales|legal|"
    r"semiconduct\w*|tape out|vlsi|cmos|cad|cao|dao|bim|ehpad|periscolaire|animat\w* commercial\w*)\b"
)

# Logiciels du profil réel (avec niveau de maîtrise vérifié dans profil/joanna_profil.yaml)
LOGICIELS_PROFIL = {
    "toon boom harmony": ["toon boom harmony", "harmony", "toon boom"],
    "after effects": ["after effects", "aftereffects", "after effect"],
    "blender": ["blender"],
    "tvpaint": ["tvpaint", "tv paint"],
    "photoshop": ["photoshop"],
    "illustrator": ["illustrator"],
    "kitsu": ["kitsu"],
}
LOGICIELS_RECONNUS = {
    "storyboard pro": ["storyboard pro", "storyboardpro"],
    "moho": ["moho", "anime studio"],
    "adobe animate": ["adobe animate", "animate cc"],
    "spine": ["spine 2d", "esoteric spine", "spine"],
    "live2d": ["live2d", "live 2d"],
    "madmapper": ["madmapper", "mad mapper"],
    "resolume": ["resolume"],
    "millumin": ["millumin"],
    "touchdesigner": ["touchdesigner", "touch designer"],
    "maya": ["autodesk maya", "maya"],
    "unreal": ["unreal engine", "ue5"],
    "unity": ["unity"],
}

COMPETENCES_PROFIL = [
    "acting", "lip sync", "lipsync", "body mechanics", "key pose", "key poses", "key posing",
    "rough", "clean", "cleanup", "colorisation", "rig", "rigging", "deformer", "deformers",
    "puppet", "puppets", "props", "on model", "tradigital", "frame by frame", "staging",
    "character design", "creature", "concept art", "visual development", "motion design", "beat sync",
]

SENIOR_KEYWORDS = ["principal", "director", "head of", "lead", "senior", "confirme", "confirmee", "experimente", "supervisor", "superviseur"]
JUNIOR_KEYWORDS = ["junior", "debutant", "debutante", "jeune diplome", "entry level", "graduate", "premiere experience"]


def norm(text: str) -> str:
    s = unicodedata.normalize("NFKD", (text or "").casefold())
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def has_term(norm_text: str, term: str) -> bool:
    return bool(re.search(rf"(?:^| ){re.escape(norm(term))}(?:$| )", norm_text))


def detect_teletravail(text_norm: str, explicit: str | None = None) -> tuple[str, bool]:
    """Retourne (statut_teletravail, us_ou_hors_europe_restr)."""
    us_restr = any(has_term(text_norm, m) for m in [
        "us only", "usa only", "u s only", "united states only", "must reside in the us",
        "canada only", "north america only", "americas only", "us time zone", "remote us", "remote usa",
    ])
    if explicit == "total" or any(has_term(text_norm, k) for k in ["full remote", "fully remote", "100 remote", "100 teletravail", "teletravail complet", "teletravail total", "remote only", "anywhere in the world"]):
        return "total", us_restr
    if any(has_term(text_norm, k) for k in ["pas de teletravail", "sans teletravail", "no remote", "on site", "onsite", "sur site", "presentiel", "en studio"]):
        return "sur_site", us_restr
    if any(has_term(text_norm, k) for k in ["hybride", "hybrid", "teletravail partiel", "partial remote", "remote possible", "remote", "teletravail"]):
        return "hybride", us_restr
    return (explicit or "inconnu"), us_restr


def detect_geo(ville: str, pays: str, raw_loc: str, full_norm: str) -> dict:
    combined = norm(f"{ville} {pays} {raw_loc}")
    code = None
    ville_match = None

    # 1. Code pays ISO explicite à 2 lettres (avec normalisation UK -> GB)
    p_up = (pays or "").strip().upper()
    if p_up == "UK":
        p_up = "GB"
    if p_up in ("EU", "EMEA", "EUROPE"):
        code = "EU"
    elif len(p_up) == 2 and p_up.isalpha():
        if p_up in CODES_EUROPE:
            code = p_up
        else:
            return {"code": p_up, "ville_reconnue": None, "europe": False, "france": False, "ville_prio": False, "hors_europe_explicite": True}

    # 2. Villes européennes connues
    if code is None:
        for v_name, v_code in VILLES_EUROPE.items():
            if has_term(combined, v_name):
                code = v_code
                ville_match = v_name
                break

    # 3. Pays européens nommés ou UK / Europe / EMEA dans lieu
    if code is None:
        if any(has_term(combined, k) for k in ["uk", "u k"]):
            code = "GB"
        elif any(has_term(combined, k) for k in ["europe", "emea", "european union"]):
            code = "EU"
    if code is None:
        for p_code, motifs in PAYS_MOTIFS.items():
            if any(has_term(combined, m) for m in motifs):
                code = p_code
                break

    # 4. Vérifier si un pays/ville explicitement hors Europe figure dans le lieu
    hors_eu = any(has_term(combined, m) for m in HORS_EUROPE_MOTIFS) or has_term(combined, "us")
    if code is None and not hors_eu:
        # Vérifier texte complet uniquement pour villes FR prioritaires
        for vp in VILLES_PRIORITAIRES_FR:
            if has_term(full_norm, vp):
                code = "FR"
                ville_match = vp
                break

    in_eu = (code in CODES_EUROPE or code == "EU") if code else False
    in_fr = code == "FR"
    v_prio = bool(ville_match and ville_match in VILLES_PRIORITAIRES_FR)
    return {
        "code": code,
        "ville_reconnue": ville_match,
        "europe": in_eu,
        "france": in_fr,
        "ville_prio": v_prio,
        "hors_europe_explicite": hors_eu and not in_eu,
    }


def detect_contrat_et_experience(titre_norm: str, full_norm: str, explicit_contrat: str = "") -> dict:
    contrat = explicit_contrat or "Inconnu"
    if has_term(full_norm, "cddu") or "intermittent" in full_norm:
        contrat = "CDDU"
    elif any(has_term(titre_norm + " " + full_norm[:350], k) for k in ["stage", "stagiaire", "internship", "intern"]):
        contrat = "Stage"
    elif any(has_term(full_norm, k) for k in ["alternance", "apprentissage", "apprenti", "apprentie"]):
        contrat = "Alternance"
    elif any(has_term(full_norm, k) for k in ["freelance", "independant", "contractor"]):
        contrat = "Freelance"
    elif any(has_term(full_norm, k) for k in ["cdd", "fixed term", "temporary contract"]):
        contrat = "CDD"
    elif any(has_term(full_norm, k) for k in ["cdi", "permanent contract", "permanent position"]):
        contrat = "CDI"

    annees = None
    m = re.search(r"(\d{1,2})\s*(?:\+|ou plus)?\s*(?:ans|years?)\s+(?:minimum\s+|of\s+)?(?:d\s*)?(?:experience|exp)", full_norm)
    if m:
        v = int(m.group(1))
        if 0 < v < 25:
            annees = v

    if annees is not None:
        if annees <= 3:
            niveau = "junior_confirme"
        elif annees <= 5:
            niveau = "confirme_exigeant"
        else:
            niveau = "senior_eleve"
    elif any(has_term(titre_norm, k) for k in JUNIOR_KEYWORDS):
        niveau = "junior_confirme"
    elif any(has_term(titre_norm, k) for k in ["principal", "director", "head of"]):
        niveau = "senior_eleve"
    elif any(has_term(titre_norm, k) for k in ["senior", "lead", "supervisor", "superviseur"]):
        niveau = "confirme_exigeant"
    elif any(has_term(full_norm, k) for k in JUNIOR_KEYWORDS):
        niveau = "junior_confirme"
    elif any(has_term(full_norm, k) for k in SENIOR_KEYWORDS):
        niveau = "confirme_exigeant"
    else:
        niveau = "non_precise"

    return {"contrat": contrat, "annees_demandees": annees, "niveau_experience": niveau}


def score_offre_profil(offre: dict) -> dict:
    """
    Évalue une offre normalisée selon les critères réels du profil Joanna.
    Champs attendus : titre, description, entreprise, ville, pays, lieu_texte, teletravail, contrat.
    """
    titre = offre.get("titre") or ""
    desc = offre.get("description") or ""
    t_norm = norm(titre)
    d_norm = norm(desc)
    for fa in FAUX_AMIS:
        t_norm = t_norm.replace(norm(fa), " ")
        d_norm = d_norm.replace(norm(fa), " ")
    full_norm = f"{t_norm} {d_norm}".strip()

    # 1. Spécialité & compétences (max 40)
    matched_specs = []
    best_intitule = 0
    signals = []
    for sp, motifs in SPECIALITES.items():
        tc = any(has_term(t_norm, m) for m in motifs["coeur"])
        tv = any(has_term(t_norm, m) for m in motifs["voisins"])
        dc = any(has_term(d_norm, m) for m in motifs["coeur"])
        dv = any(has_term(d_norm, m) for m in motifs["voisins"])
        if tc or tv or dc:
            matched_specs.append(sp)
        pts = 28 if tc else (24 if tv and dc else (18 if dc else (14 if tv else (6 if dv else 0))))
        if pts > best_intitule:
            best_intitule = pts
        for m in motifs["coeur"] + motifs["voisins"]:
            if has_term(full_norm, m):
                signals.append(m)

    comp_hits = [c for c in COMPETENCES_PROFIL if has_term(full_norm, c)]
    pts_spec = min(40, best_intitule + min(12, len(comp_hits) * 3))

    # 2. Logiciels (max 25)
    log_possedes = [nom for nom, ms in LOGICIELS_PROFIL.items() if any(has_term(full_norm, m) for m in ms)]
    log_autres = [nom for nom, ms in LOGICIELS_RECONNUS.items() if any(has_term(full_norm, m) for m in ms)]
    nb_log = len(log_possedes) + len(log_autres)
    if nb_log == 0:
        pts_log = 15
    else:
        pts_log = round(25 * len(log_possedes) / nb_log)

    # 3. Localisation & Télétravail (max 15)
    lieu_norm = norm(f"{offre.get('ville', '')} {offre.get('pays', '')} {offre.get('lieu_texte', '')}")
    tele, us_only = detect_teletravail(f"{full_norm} {lieu_norm}".strip(), offre.get("teletravail"))
    geo = detect_geo(offre.get("ville", ""), offre.get("pays", ""), offre.get("lieu_texte", ""), full_norm)
    anywhere = has_term(f"{full_norm} {lieu_norm}", "anywhere in the world")

    if geo["france"]:
        pts_lieu = 15 if (geo["ville_prio"] or tele == "total") else 13
        compat_geo = "remote_ouvert_europe" if tele == "total" else ("france_prioritaire" if geo["ville_prio"] else "france")
    elif geo["europe"]:
        pts_lieu = 15 if tele == "total" else (13 if geo["code"] in FRANCOPHONES else 11)
        compat_geo = "remote_ouvert_europe" if tele == "total" else ("europe_francophone" if geo["code"] in FRANCOPHONES else "europe")
    elif us_only or (geo["hors_europe_explicite"] and not (tele == "total" and anywhere)):
        pts_lieu = 2
        compat_geo = "hors_europe"
    elif tele == "total":
        pts_lieu = 15 if anywhere else 13
        compat_geo = "remote_ouvert_europe" if anywhere else "remote_a_verifier"
    else:
        pts_lieu = 7
        compat_geo = "lieu_non_precise"

    # 4. Contrat & Expérience (max 10)
    ce = detect_contrat_et_experience(t_norm, full_norm, offre.get("contrat", ""))
    lvl = ce["niveau_experience"]
    if lvl == "junior_confirme":
        pts_exp = 6
    elif lvl == "non_precise":
        pts_exp = 5
    elif lvl == "confirme_exigeant":
        pts_exp = 3
    else:
        pts_exp = 1
    pts_contrat = 4 if ce["contrat"] in ("CDDU", "CDD", "Freelance", "CDI") else (3 if ce["contrat"] == "Inconnu" else 2)
    pts_ce = min(10, pts_exp + pts_contrat)

    # 5. Langues (max 10)
    blocking_langs = [l for l in ["allemand", "german", "japonais", "japanese", "neerlandais", "dutch"] if has_term(d_norm, l)]
    pts_lang = 5 if blocking_langs else 10

    total = pts_spec + pts_log + pts_lieu + pts_ce + pts_lang

    # Plafonds anti-bruit & alignement profil réel (3D pur, hors Europe, Stage, Senior 6+ ans)
    plafond_raison = None
    is_3d_pur = ("3d" in t_norm) and not any(has_term(t_norm, k) for k in ["2d", "2d 3d", "cut out", "cutout", "layout", "storyboard", "mapping", "motion", "video mapping"])
    if HORS_METIER_RX.search(t_norm) and not any(has_term(t_norm, k) for k in ["2d", "motion", "storyboard", "video mapping"]):
        total = min(total, 15)
        plafond_raison = "hors_metier_exclu"
    elif not matched_specs or best_intitule == 0:
        total = min(total, 25)
        plafond_raison = "aucune_specialite_reconnue"
    elif is_3d_pur:
        total = min(total, 38)
        plafond_raison = "3d_pur_hors_specialites_2d"
    elif compat_geo == "hors_europe":
        total = min(total, 48)
        plafond_raison = "hors_zone_europe"
    elif ce["contrat"] in ("Stage", "Alternance"):
        total = min(total, 49)
        plafond_raison = "stage_ou_alternance_hors_cible"
    elif lvl == "senior_eleve":
        total = min(total, 52)
        plafond_raison = "senior_eleve_hors_profil_2_3_ans"
    elif lvl == "confirme_exigeant":
        total = min(total, 68)

    total = max(0, min(100, int(round(total))))
    pertinent = total >= 55 and plafond_raison is None

    return {
        "pertinent": pertinent,
        "score": total,
        "pose_cle": total >= 70,
        "frames_sur_24": round((total / 100) * 24),
        "specialites": matched_specs or (["animation_2d"] if pertinent else []),
        "logiciels_possedes": log_possedes,
        "logiciels_autres": log_autres,
        "teletravail": tele,
        "geo": {
            "code_pays": geo["code"],
            "ville": geo["ville_reconnue"] or offre.get("ville") or "",
            "compatibilite": compat_geo,
        },
        "contrat": ce["contrat"],
        "experience": {
            "niveau": ce["niveau_experience"],
            "annees_demandees": ce["annees_demandees"],
        },
        "signaux": sorted(set(signals + comp_hits))[:10],
        "plafond": plafond_raison,
    }

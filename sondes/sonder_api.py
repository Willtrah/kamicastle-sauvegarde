"""Sonde : champs complets d'ArtStation et Himalayas, et recherche EURES par métier (ISCO 2166 : graphistes et designers multimédia).
Résultat dans sondes/resultats_api.json. Lancé par .github/workflows/sondes.yml."""
import json, re, urllib.request, urllib.error, concurrent.futures as cf
MOT = re.compile(r'\b(2d|animat|storyboard|story artist|layout|posing|cut.?out|harmony|toon ?boom|tvpaint|moho|spine|motion design|motion graphic|mapping|clean.?up|inbetween|intervall|character design|chara|illustrat|background|decor|concept art|visdev|rigg)', re.I)
UA = 'Mozilla/5.0 (compatible; KamiVeille/1.0; +https://kamicastle.art)'
def appel(url, corps=None):
    try:
        h = {'User-Agent': UA, 'Accept': 'application/json'}
        data = None
        if corps is not None:
            data = json.dumps(corps).encode(); h['Content-Type'] = 'application/json'
        with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=h), timeout=25) as r:
            return r.status, json.loads(r.read(8_000_000).decode('utf-8', 'replace'))
    except urllib.error.HTTPError as e: return e.code, e.read(300).decode('utf-8', 'replace')
    except Exception as e: return 0, str(e)[:150]
def apercu(o):
    return {k: (v[:220] if isinstance(v, str) else v) for k, v in o.items()} if isinstance(o, dict) else o
res = []
code, d = appel('https://www.artstation.com/api/v2/jobs/public/jobs.json?page=1&per_page=100&sorting=recent')
jobs = d.get('data', []) if isinstance(d, dict) else []
res.append({'nom': 'artstation', 'code': code, 'cles': sorted(jobs[0].keys()) if jobs else [], 'exemples': [apercu(j) for j in jobs if MOT.search(j.get('title', ''))][:4],
            'lieux': [[j.get('title'), {k: j.get(k) for k in j if re.search('loc|city|country|remote|place|region', k)}] for j in jobs[:100]]})
if jobs:
    c2, d2 = appel('https://www.artstation.com/api/v2/jobs/public/jobs/' + str(jobs[0].get('hash_id')) + '.json')
    res.append({'nom': 'artstation fiche', 'code': c2, 'fiche': apercu(d2) if isinstance(d2, dict) else d2})
code, d = appel('https://himalayas.app/jobs/api/search?q=2d%20animator')
jobs = d.get('jobs', []) if isinstance(d, dict) else []
res.append({'nom': 'himalayas', 'code': code, 'cles': sorted(jobs[0].keys()) if jobs else [], 'exemples': [apercu(j) for j in jobs[:3]],
            'lieux': [[j.get('title'), j.get('locationRestrictions'), j.get('timezoneRestrictions'), j.get('pubDate'), j.get('applicationLink')] for j in jobs]})
code, d = appel('https://jobicy.com/api/v2/remote-jobs?count=50&industry=design-multimedia')
jobs = d.get('jobs', []) if isinstance(d, dict) else []
res.append({'nom': 'jobicy', 'code': code, 'cles': sorted(jobs[0].keys()) if jobs else [], 'exemples': [apercu(j) for j in jobs if MOT.search(j.get('jobTitle', ''))][:3]})
def eures(nom, occ=None, mots=None, lieux=None, periode='LAST_MONTH', page=1):
    corps = {'resultsPerPage': 50, 'page': page, 'sortSearch': 'MOST_RECENT', 'keywords': [{'keyword': m, 'specificSearchCode': 'EVERYWHERE'} for m in (mots or [])],
             'publicationPeriod': periode, 'occupationUris': occ or [], 'skillUris': [], 'requiredExperienceCodes': [], 'positionScheduleCodes': [], 'sectorCodes': [],
             'educationAndQualificationLevelCodes': [], 'positionOfferingCodes': [], 'locationCodes': lieux or [], 'euresFlagCodes': [], 'otherBenefitsCodes': [],
             'requiredLanguages': [], 'minNumberPost': None, 'sessionId': 'kami'}
    code, d = appel('https://europa.eu/eures/api/jv-searchengine/public/jv-search/search', corps)
    jvs = d.get('jvs', []) if isinstance(d, dict) else []
    return {'nom': nom, 'code': code, 'total': d.get('numberRecords') if isinstance(d, dict) else None, 'err': None if isinstance(d, dict) else d,
            'titres': [[j.get('title'), list((j.get('locationMap') or {}).keys()), (j.get('employer') or {}).get('name'), j.get('jobCategoriesCodes'), j.get('id')] for j in jvs],
            'pertinents': [j.get('title') for j in jvs if MOT.search(j.get('title') or '')],
            'cles': sorted(jvs[0].keys()) if jvs else []}
ISCO = 'http://data.europa.eu/esco/isco/C2166'
T = [lambda: eures('isco2166 mois', [ISCO]), lambda: eures('isco2166 mois p2', [ISCO], page=2),
     lambda: eures('isco2166 animation', [ISCO], ['animation']), lambda: eures('isco2166 motion', [ISCO], ['motion']),
     lambda: eures('isco2166 fr', [ISCO], None, ['fr']), lambda: eures('isco2166 be', [ISCO], None, ['be']),
     lambda: eures('isco2651 mois', ['http://data.europa.eu/esco/isco/C2651']),
     lambda: eures('isco3521 mois', ['http://data.europa.eu/esco/isco/C3521']),
     lambda: eures('isco2166 2d', [ISCO], ['2D'])]
with cf.ThreadPoolExecutor(8) as ex:
    res += list(ex.map(lambda f: f(), T))
json.dump(res, open('sondes/resultats_api.json', 'w'), ensure_ascii=False, indent=1)
print(len(res), 'sondes')

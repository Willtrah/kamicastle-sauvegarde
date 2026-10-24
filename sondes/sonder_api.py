"""Sonde détaillée des sources d'annonces sans clé : forme des données et requêtes utiles.
Résultat dans sondes/resultats_api.json. Lancé par .github/workflows/sondes.yml."""
import json, re, urllib.request, urllib.error, concurrent.futures as cf
MOT = re.compile(r'\b(2d|animat|storyboard|story artist|layout|posing|cut.?out|harmony|toon ?boom|tvpaint|moho|spine|motion design|motion graphic|mapping|clean.?up|inbetween|intervall|character design|chara|illustrat|background|decor|concept art|visdev|rigg)', re.I)
UA = 'Mozilla/5.0 (compatible; KamiVeille/1.0; +https://kamicastle.art)'
def court(v, n=160):
    if isinstance(v, str): return v[:n]
    if isinstance(v, (list, tuple)): return [court(x, 60) for x in v[:6]]
    if isinstance(v, dict): return {k: court(x, 60) for k, x in list(v.items())[:12]}
    return v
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
def liste(d, cle):
    if isinstance(d, list): return [x for x in d if isinstance(x, dict) and x.get(cle)]
    for k in ('jobs', 'data', 'jvs', 'results'):
        if isinstance(d, dict) and isinstance(d.get(k), list): return d[k]
    return []
def resume(nom, url, corps=None, titre='title'):
    code, d = appel(url, corps)
    r = {'nom': nom, 'url': url, 'code': code}
    if not isinstance(d, (dict, list)):
        r['err'] = d; return r
    if isinstance(d, dict):
        r['meta'] = {k: court(v, 80) for k, v in d.items() if not isinstance(v, list)}
    items = liste(d, titre)
    r['nb'] = len(items)
    if items: r['premier'] = court(items[0], 400)
    r['titres'] = [str(x.get(titre) or x.get('position') or x.get('jobTitle') or '') for x in items][:60]
    r['pertinents'] = [t for t in r['titres'] if MOT.search(t)]
    return r
def eures(mots, code='TITLE', periode=None, tri='MOST_RECENT', page=1):
    corps = {'resultsPerPage': 50, 'page': page, 'sortSearch': tri, 'keywords': [{'keyword': mots, 'specificSearchCode': code}],
             'publicationPeriod': periode, 'occupationUris': [], 'skillUris': [], 'requiredExperienceCodes': [], 'positionScheduleCodes': [], 'sectorCodes': [],
             'educationAndQualificationLevelCodes': [], 'positionOfferingCodes': [], 'locationCodes': [], 'euresFlagCodes': [], 'otherBenefitsCodes': [],
             'requiredLanguages': [], 'minNumberPost': None, 'sessionId': 'kami'}
    r = resume(f'EURES {mots} {code} {periode} {tri}', 'https://europa.eu/eures/api/jv-searchengine/public/jv-search/search', corps)
    return r
T = []
for p in (1, 2, 3):
    T.append(lambda p=p: resume(f'artstation p{p}', f'https://www.artstation.com/api/v2/jobs/public/jobs.json?page={p}&per_page=100&sorting=recent'))
T.append(lambda: resume('artstation 2d', 'https://www.artstation.com/api/v2/jobs/public/jobs.json?page=1&per_page=100&sorting=recent&query=2d'))
T.append(lambda: resume('artstation animation', 'https://www.artstation.com/api/v2/jobs/public/jobs.json?page=1&per_page=100&sorting=recent&skill_ids[]=animation'))
for q in ('2d animator', '2d artist', 'storyboard', 'illustrator', 'animator', 'character designer', 'spine animator', 'motion designer'):
    T.append(lambda q=q: resume('himalayas ' + q, 'https://himalayas.app/jobs/api/search?q=' + urllib.request.quote(q)))
T.append(lambda: resume('himalayas page2 animator', 'https://himalayas.app/jobs/api/search?q=animator&page=2'))
T.append(lambda: resume('jobicy design', 'https://jobicy.com/api/v2/remote-jobs?count=100&industry=design-multimedia'))
T.append(lambda: resume('jobicy anim', 'https://jobicy.com/api/v2/remote-jobs?count=50&tag=animation'))
T.append(lambda: resume('remotive design', 'https://remotive.com/api/remote-jobs?category=design&limit=100'))
T.append(lambda: resume('remoteok design', 'https://remoteok.com/api?tag=design', titre='position'))
T.append(lambda: resume('remoteok anim', 'https://remoteok.com/api?tag=animation', titre='position'))
for mots in ('animateur 2D', 'animatrice 2D', 'animator', 'animation 2D', 'storyboard', 'motion designer', 'layout', 'illustrateur', 'mapping', 'graphiste motion', 'character designer', 'infographiste 2D'):
    T.append(lambda mots=mots: eures(mots))
T.append(lambda: eures('animateur 2D', 'EVERYWHERE', 'LAST_MONTH', 'BEST_MATCH'))
T.append(lambda: eures('2D animator', 'EVERYWHERE', 'LAST_MONTH', 'BEST_MATCH'))
with cf.ThreadPoolExecutor(12) as ex:
    res = list(ex.map(lambda f: f(), T))
json.dump(res, open('sondes/resultats_api.json', 'w'), ensure_ascii=False, indent=1)
print(len(res), 'sondes')

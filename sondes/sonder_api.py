"""Sonde des sources d'annonces sans clé (API JSON, flux) : joignables ? combien d'annonces ? lesquelles pour Joanna ?
Résultat dans sondes/resultats_api.json. Lancé par .github/workflows/sondes.yml."""
import json, re, urllib.request, urllib.error, concurrent.futures as cf
MOT = re.compile(r'\b(2d|animat|storyboard|story artist|layout|posing|cut.?out|harmony|toon ?boom|tvpaint|moho|spine|motion design|motion graphic|mapping|clean.?up|inbetween|intervall|character design|chara|illustrat|background|decor|concept art|visdev|rigg)', re.I)
UA = 'Mozilla/5.0 (compatible; KamiVeille/1.0; +https://kamicastle.art)'
GET = [
    'https://remoteok.com/api?tag=animation', 'https://remoteok.com/api?tag=design', 'https://remoteok.com/api?tag=illustration',
    'https://remotive.com/api/remote-jobs?category=design', 'https://remotive.com/api/remote-jobs?search=animation',
    'https://himalayas.app/jobs/api?limit=50', 'https://himalayas.app/jobs/api/search?q=animator', 'https://himalayas.app/jobs/api/search?q=motion%20designer',
    'https://jobicy.com/api/v2/remote-jobs?count=50&tag=animation', 'https://jobicy.com/api/v2/remote-jobs?count=50&industry=design-multimedia',
    'https://www.workingnomads.com/api/exposed_jobs/',
    'https://www.arbeitnow.com/api/job-board-api', 'https://www.arbeitnow.com/api/job-board-api?page=2',
    'https://www.artstation.com/api/v2/jobs/public/jobs.json?page=1', 'https://www.artstation.com/api/v2/jobs/public/jobs.json?page=1&per_page=50&sorting=recent',
    'https://www.artstation.com/jobs.json', 'https://www.artstation.com/api/v2/jobs/jobs.json?page=1',
    'https://hitmarker.net/api/jobs', 'https://hitmarker.net/jobs?format=json', 'https://hitmarker.net/sitemap.xml',
    'https://www.workwithindies.com/api/jobs', 'https://workwithindies.com/careers.json',
    'https://www.animationireland.com/feed/', 'https://forticheprod.com/feed/', 'https://motionographer.com/jobs/feed/', 'https://www.cartoonbrew.com/jobs/feed',
    'https://jobs.lever.co/skydance?mode=json', 'https://api.lever.co/v0/postings/skydance?mode=json',
    'https://www.gamesjobsdirect.com/feed', 'https://www.gamejobs.co/api/jobs', 'https://grackle.gg/api/jobs',
    'https://www.creativeskillset.org/feed', 'https://www.authenticjobs.com/feed/', 'https://jobspresso.co/feed/?post_type=job_listing',
    'https://www.coroflot.com/jobs/rss', 'https://www.krop.com/jobs/rss', 'https://www.behance.net/joblist/rss',
]
EURES = 'https://europa.eu/eures/api/jv-searchengine/public/jv-search/search'
def resume(url, code, body, ct=''):
    r = {'url': url, 'code': code, 'taille': len(body)}
    s = body.lstrip()
    titres = []
    if s[:1] in '[{':
        try:
            d = json.loads(s)
            r['genre'] = 'json'
            def cherche(o, prof=0):
                if prof > 4: return
                if isinstance(o, list):
                    for x in o[:400]: cherche(x, prof + 1)
                elif isinstance(o, dict):
                    t = o.get('title') or o.get('position') or o.get('jobTitle') or o.get('name') or o.get('text')
                    if isinstance(t, str) and (o.get('company') or o.get('company_name') or o.get('companyName') or o.get('url') or o.get('slug') or o.get('id')):
                        titres.append(t)
                    for k, v in o.items():
                        if isinstance(v, (list, dict)): cherche(v, prof + 1)
            cherche(d)
            r['cles'] = list(d.keys())[:15] if isinstance(d, dict) else (list(d[1].keys())[:20] if isinstance(d, list) and len(d) > 1 and isinstance(d[1], dict) else [])
        except Exception as e:
            r['genre'] = 'json?'; r['err'] = str(e)[:80]
    elif '<rss' in s[:800] or '<feed' in s[:800] or '<urlset' in s[:800]:
        r['genre'] = 'xml'
        titres = [re.sub(r'<.*?>|<!\[CDATA\[|\]\]>', '', x).strip() for x in re.findall(r'<(?:item|entry)\b.*?<title[^>]*>(.*?)</title>', s, re.S)]
        r['liens'] = re.findall(r'<link>(.*?)</link>', s)[1:4]
    else:
        r['genre'] = 'html'; r['debut'] = re.sub(r'\s+', ' ', s[:200])
    r['nb'] = len(titres); r['pertinents'] = [t for t in titres if MOT.search(t)][:15]; r['exemples'] = titres[:5]
    return r
def get(url):
    try:
        req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': 'application/json, application/rss+xml, */*'})
        with urllib.request.urlopen(req, timeout=20) as rep:
            return resume(url, rep.status, rep.read(6_000_000).decode('utf-8', 'replace'), rep.headers.get('content-type', ''))
    except urllib.error.HTTPError as e: return {'url': url, 'code': e.code, 'debut': e.read(200).decode('utf-8', 'replace')}
    except Exception as e: return {'url': url, 'code': 0, 'err': str(e)[:120]}
def eures(mots):
    corps = {'resultsPerPage': 50, 'page': 1, 'sortSearch': 'MOST_RECENT', 'keywords': [{'keyword': mots, 'specificSearchCode': 'EVERYWHERE'}],
             'publicationPeriod': None, 'occupationUris': [], 'skillUris': [], 'requiredExperienceCodes': [], 'positionScheduleCodes': [], 'sectorCodes': [],
             'educationAndQualificationLevelCodes': [], 'positionOfferingCodes': [], 'locationCodes': [], 'euresFlagCodes': [], 'otherBenefitsCodes': [],
             'requiredLanguages': [], 'minNumberPost': None, 'sessionId': 'kami'}
    try:
        req = urllib.request.Request(EURES, data=json.dumps(corps).encode(), headers={'User-Agent': UA, 'Content-Type': 'application/json', 'Accept': 'application/json'})
        with urllib.request.urlopen(req, timeout=25) as rep:
            b = rep.read(6_000_000).decode('utf-8', 'replace')
            r = resume('EURES ' + mots, rep.status, b)
            try:
                d = json.loads(b); r['total'] = d.get('numberRecords'); r['premier'] = json.dumps((d.get('jvs') or [{}])[0], ensure_ascii=False)[:900]
            except Exception: pass
            return r
    except urllib.error.HTTPError as e: return {'url': 'EURES ' + mots, 'code': e.code, 'debut': e.read(300).decode('utf-8', 'replace')}
    except Exception as e: return {'url': 'EURES ' + mots, 'code': 0, 'err': str(e)[:120]}
with cf.ThreadPoolExecutor(16) as ex:
    res = list(ex.map(get, GET)) + list(ex.map(eures, ['animateur 2D', '2D animator', 'motion designer', 'storyboard', 'layout artist', 'video mapping']))
json.dump(res, open('sondes/resultats_api.json', 'w'), ensure_ascii=False, indent=1)
print(len(res), 'sondes')

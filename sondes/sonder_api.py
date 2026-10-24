"""Sonde : pourquoi les offres pertinentes de quelques studios ne sont pas retenues (lieu, date, texte).
Résultat dans sondes/resultats_api.json. Lancé par .github/workflows/sondes.yml."""
import json, re, html, urllib.request, urllib.parse
MOT = re.compile(r'\b(2d|animat|storyboard|layout|motion|illustrat|concept art|character design)', re.I)
UA = 'Mozilla/5.0 (compatible; KamiVeille/1.0; +https://kamicastle.art)'
def appel(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': 'application/json'}), timeout=25) as r:
            return json.loads(r.read(8_000_000).decode('utf-8', 'replace'))
    except Exception as e: return {'err': str(e)[:200]}
res = []
for slug in ('tripledotstudios', 'scopely'):
    d = appel(f'https://boards-api.greenhouse.io/v1/boards/{slug}/jobs?content=true')
    for o in d.get('jobs', []):
        if MOT.search(o.get('title', '')):
            res.append({'src': slug, 'titre': o.get('title'), 'lieu': (o.get('location') or {}).get('name'), 'pub': o.get('first_published') or o.get('updated_at'),
                        'offices': [x.get('name') for x in o.get('offices', [])], 'debut': re.sub('<[^>]+>', ' ', html.unescape(o.get('content', '')))[:300]})
for slug, q in (('Gameloft', ''), ('cdprojektred', ''), ('Ubisoft2', '2D'), ('Ubisoft2', 'concept artist'), ('Ubisoft2', 'motion')):
    d = appel(f'https://api.smartrecruiters.com/v1/companies/{slug}/postings?limit=100' + (f'&q={urllib.parse.quote(q)}' if q else ''))
    for o in d.get('content', []):
        if MOT.search(o.get('name', '')):
            res.append({'src': slug + ' ' + q, 'titre': o.get('name'), 'lieu': o.get('location'), 'pub': o.get('releasedDate'), 'ref': o.get('ref')})
json.dump(res, open('sondes/resultats_api.json', 'w'), ensure_ascii=False, indent=1)
print(len(res))

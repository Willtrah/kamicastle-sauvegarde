#!/usr/bin/env python3
"""Enquête sur les salaires (4 novembre 2026) : où se trouvent les salaires des annonces de la veille ?

1. Lit l'état public de la veille (annonces actuelles et historique).
2. Ouvre l'annonce d'origine de chaque offre actuelle et d'un échantillon de l'historique, à rythme modéré :
   salaire structuré de la page (JSON-LD baseSalary, et estimatedSalary noté à part) et phrases du texte
   qui donnent un montant. LinkedIn, Indeed, Glassdoor et Facebook ne sont jamais ouverts (règle du projet).
3. Interroge les API publiques sans clé utilisées par la veille pour voir les champs salaire qu'elles renvoient.
Rien n'est publié : le rapport est rangé dans verif-enquete/ sur cette branche.
"""
import concurrent.futures as cf
import gzip
import html
import json
import random
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import zlib

AGENT = 'Mozilla/5.0 (compatible; KamiVeille/1.0; +https://kamicastle.art)'
INTERDITS = ('linkedin.', 'indeed.', 'glassdoor.', 'facebook.')
SORTIE = 'verif-enquete'


def lire(url, delai=25, entetes=None, maxi=3_000_000):
    req = urllib.request.Request(url, headers={'User-Agent': AGENT, 'Accept': 'text/html,application/json;q=0.9,*/*;q=0.8',
                                               'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8', 'Accept-Encoding': 'gzip, deflate', **(entetes or {})})
    try:
        with urllib.request.urlopen(req, timeout=delai) as r:
            brut = r.read(maxi)
            enc = (r.headers.get('Content-Encoding') or '').lower()
            if enc == 'gzip':
                brut = gzip.decompress(brut)
            elif enc == 'deflate':
                brut = zlib.decompress(brut)
            jeu = r.headers.get_content_charset() or 'utf-8'
            return {'code': r.status, 'url': r.geturl(), 'corps': brut.decode(jeu, 'replace')}
    except urllib.error.HTTPError as e:
        return {'code': e.code, 'url': url, 'corps': ''}
    except Exception as e:  # noqa: BLE001 — une page qui ne répond pas est un résultat comme un autre
        return {'code': 0, 'url': url, 'corps': '', 'erreur': type(e).__name__ + ': ' + str(e)[:120]}


def texte_visible(h):
    h = re.sub(r'(?is)<(script|style|noscript|svg|template)[^>]*>.*?</\1>', ' ', h)
    h = re.sub(r'(?i)<br\s*/?>|</(p|div|li|h[1-6]|tr|td|section|article|ul|ol)>', '\n', h)
    h = re.sub(r'(?s)<[^>]+>', ' ', h)
    h = html.unescape(h)
    h = re.sub(r'[ \t\r\f\v  ]+', ' ', h)
    return re.sub(r'\n\s*\n+', '\n', h).strip()


def jsonld(h):
    trouves = []
    for brut in re.findall(r'(?is)<script[^>]+application/ld\+json[^>]*>(.*?)</script>', h):
        try:
            j = json.loads(re.sub(r'[\x00-\x1f]+', ' ', brut))
        except Exception:  # noqa: BLE001
            continue
        pile = [j]
        while pile:
            x = pile.pop()
            if isinstance(x, list):
                pile.extend(x)
            elif isinstance(x, dict):
                if '@graph' in x:
                    pile.append(x['@graph'])
                t = x.get('@type')
                if t == 'JobPosting' or (isinstance(t, list) and 'JobPosting' in t):
                    trouves.append({k: x.get(k) for k in ('baseSalary', 'estimatedSalary', 'employmentType', 'title') if k in x})
    return trouves


MONNAIE = r'(?:€|£|\$|CHF|EUR|GBP|USD|CAD|PLN|SEK|DKK|NOK|zł|kr|euros?)'
NOMBRE = r'\d{1,3}(?:[ .,  \']\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?'
MONTANT = re.compile(rf'(?i)({MONNAIE}\s?(?:{NOMBRE})\s?[kK]?|(?:{NOMBRE})\s?[kK]?\s?{MONNAIE})')
MOTS = re.compile(r'(?i)(salar|salaire|rémun|remun|pay\b|paid|compensation|wage|rate|tarif|tjm|gehalt|vergütung|lohn|salario|retribuci|stipendio|retribuzion|wynagrodzen|lön|loon|salaris|vergoeding|brut|gross|per annum|par an|annuel|mensuel|per hour|de l.heure|par jour|per day|day rate|hiring range|pay range|base pay)')


def phrases_salaire(t, maxi=8):
    vus, res = set(), []
    for m in MONTANT.finditer(t):
        a, b = max(0, m.start() - 140), min(len(t), m.end() + 120)
        bout = t[a:b].replace('\n', ' ')
        if not MOTS.search(bout):
            continue
        cle = bout[100:200]
        if cle in vus:
            continue
        vus.add(cle)
        res.append(bout.strip())
        if len(res) >= maxi:
            break
    return res


def examiner(o, lot):
    url = o.get('urlOrigine') or ''
    hote = urllib.parse.urlsplit(url).hostname or ''
    rec = {'lot': lot, 'id': o['id'], 'source': o['sources'][0]['sourceId'], 'titre': o['titre'][:120], 'entreprise': o['entreprise'][:80],
           'pays': (o.get('lieu') or {}).get('pays'), 'url': url, 'longueurDescription': len(o.get('description') or '')}
    if not url.startswith('http') or any(i in hote for i in INTERDITS):
        rec['statut'] = 'non ouverte (règle du projet)' if url.startswith('http') else 'sans lien'
        return rec, None
    r = lire(url)
    rec.update({'code': r['code'], 'urlFinale': r['url'][:300]})
    if r.get('erreur'):
        rec['erreur'] = r['erreur']
    corps = r['corps']
    if not corps:
        rec['statut'] = 'page vide ou inaccessible'
        return rec, None
    t = texte_visible(corps)
    rec['longueurPage'] = len(t)
    rec['jsonld'] = jsonld(corps)
    rec['phrases'] = phrases_salaire(t)
    rec['statut'] = 'lue'
    return rec, {'id': o['id'], 'texte': t[:15000]}


def api_publiques():
    """Champs salaire bruts des API publiques sans clé (ce que la veille pourrait garder)."""
    res = {}
    def garder(nom, url, extraire, entetes=None):
        r = lire(url, 30, entetes, 8_000_000)
        try:
            d = json.loads(r['corps']) if r['corps'] else None
        except Exception:  # noqa: BLE001
            d = None
        try:
            res[nom] = {'code': r['code'], 'url': url, 'extrait': extraire(d) if d is not None else None}
        except Exception as e:  # noqa: BLE001
            res[nom] = {'code': r['code'], 'url': url, 'erreur': str(e)[:200]}
        time.sleep(1)

    def himalayas(d):
        jobs = d.get('jobs', []) if isinstance(d, dict) else []
        cles = sorted({k for j in jobs for k in j.keys()})
        avec = [j for j in jobs if j.get('minSalary') or j.get('maxSalary')]
        return {'n': len(jobs), 'cles': cles, 'avecSalaire': len(avec),
                'exemples': [{k: j.get(k) for k in ('title', 'companyName', 'minSalary', 'maxSalary', 'currency', 'salaryCurrency', 'salaryPeriod', 'locationRestrictions')} for j in avec[:8]]}
    for q in ('animator', 'motion designer', 'illustrator'):
        garder('himalayas ' + q, 'https://himalayas.app/jobs/api/search?' + urllib.parse.urlencode({'q': q}), himalayas)
    garder('himalayas liste', 'https://himalayas.app/jobs/api?limit=100', himalayas)

    def jobicy(d):
        jobs = d.get('jobs', []) if isinstance(d, dict) else []
        avec = [j for j in jobs if j.get('annualSalaryMin') or j.get('annualSalaryMax')]
        return {'n': len(jobs), 'cles': sorted({k for j in jobs for k in j.keys()}), 'avecSalaire': len(avec),
                'exemples': [{k: j.get(k) for k in ('jobTitle', 'companyName', 'annualSalaryMin', 'annualSalaryMax', 'salaryCurrency', 'salaryPeriod', 'jobGeo')} for j in avec[:8]]}
    garder('jobicy design', 'https://jobicy.com/api/v2/remote-jobs?count=100&industry=design-multimedia', jobicy)

    def remoteok(d):
        jobs = [j for j in (d or []) if isinstance(j, dict) and j.get('position')]
        avec = [j for j in jobs if j.get('salary_min') or j.get('salary_max')]
        return {'n': len(jobs), 'avecSalaire': len(avec), 'exemples': [{k: j.get(k) for k in ('position', 'company', 'salary_min', 'salary_max', 'location')} for j in avec[:6]]}
    garder('remoteok', 'https://remoteok.com/api', remoteok)

    def remotive(d):
        jobs = d.get('jobs', []) if isinstance(d, dict) else []
        avec = [j for j in jobs if (j.get('salary') or '').strip()]
        return {'n': len(jobs), 'avecSalaire': len(avec), 'exemples': [{k: j.get(k) for k in ('title', 'company_name', 'salary', 'candidate_required_location')} for j in avec[:10]]}
    garder('remotive design', 'https://remotive.com/api/remote-jobs?category=design&limit=100', remotive)

    def greenhouse(d):
        jobs = d.get('jobs', []) if isinstance(d, dict) else []
        avec = [j for j in jobs if j.get('pay_input_ranges')]
        return {'n': len(jobs), 'avecSalaire': len(avec), 'exemples': [{'title': j.get('title'), 'lieu': (j.get('location') or {}).get('name'), 'pay': j.get('pay_input_ranges')} for j in avec[:6]]}
    for b in ('scopely', 'sonypicturesanimation', 'atomiccartoons', 'jamfilled', 'tripledotstudios', 'outfit7'):
        garder('greenhouse ' + b, f'https://boards-api.greenhouse.io/v1/boards/{b}/jobs?pay_transparency=true', greenhouse)

    def lever(d):
        jobs = d if isinstance(d, list) else []
        avec = [j for j in jobs if j.get('salaryRange') or j.get('salaryDescription')]
        return {'n': len(jobs), 'avecSalaire': len(avec), 'exemples': [{'text': j.get('text'), 'lieu': (j.get('categories') or {}).get('location'), 'salaryRange': j.get('salaryRange'), 'salaryDescription': (j.get('salaryDescriptionPlain') or '')[:200]} for j in avec[:6]]}
    for b in ('skydance', 'easybrain', 'larian', 'jamcity', 'crytek', 'avalanchestudios'):
        garder('lever ' + b, f'https://api.lever.co/v0/postings/{b}?mode=json', lever)

    def ashby(d):
        jobs = d.get('jobs', []) if isinstance(d, dict) else []
        avec = [j for j in jobs if j.get('compensation')]
        return {'n': len(jobs), 'avecSalaire': len(avec), 'exemples': [{'title': j.get('title'), 'lieu': j.get('location'), 'compensation': j.get('compensation')} for j in avec[:4]]}
    for b in ('voodoo', 'supercell', 'gismart'):
        garder('ashby ' + b, f'https://api.ashbyhq.com/posting-api/job-board/{b}?includeCompensation=true', ashby)

    def arbeitnow(d):
        jobs = d.get('data', []) if isinstance(d, dict) else []
        return {'n': len(jobs), 'cles': sorted({k for j in jobs for k in j.keys()})}
    garder('arbeitnow', 'https://www.arbeitnow.com/api/job-board-api', arbeitnow)

    def jobtech(d):
        hits = d.get('hits', []) if isinstance(d, dict) else []
        return {'n': len(hits), 'exemples': [{'headline': h.get('headline'), 'salary_type': h.get('salary_type'), 'salary_description': h.get('salary_description')} for h in hits[:12]]}
    garder('jobtech', 'https://jobsearch.api.jobtechdev.se/search?q=animat%C3%B6r&limit=40', jobtech)
    return res


def main():
    etat = json.loads(lire('https://kamicastle.art/veille/veille.php?a=etat', 120, maxi=60_000_000)['corps'])
    actuelles = etat['offres']['offres']
    historique = (etat.get('historique') or {}).get('offres', [])
    random.seed(4112026)
    echantillon = random.sample(historique, min(160, len(historique)))
    taches = [(o, 'actuelle') for o in actuelles] + [(o, 'historique') for o in echantillon]
    rapports, textes = [], []
    # Quatre lectures à la fois au plus, un court temps entre deux pages : un rythme de lecteur, pas de rafale.
    with cf.ThreadPoolExecutor(4) as ex:
        futurs = []
        for o, lot in taches:
            futurs.append(ex.submit(examiner, o, lot))
            time.sleep(0.25)
        for f in futurs:
            rec, txt = f.result()
            rapports.append(rec)
            if txt:
                textes.append(txt)
    apis = api_publiques()
    import os
    os.makedirs(SORTIE, exist_ok=True)
    json.dump({'genereLe': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'nbActuelles': len(actuelles), 'nbHistorique': len(historique),
               'pages': rapports, 'apis': apis}, open(f'{SORTIE}/rapport.json', 'w'), ensure_ascii=False, indent=1)
    with open(f'{SORTIE}/textes.jsonl', 'w') as f:
        for t in textes:
            f.write(json.dumps(t, ensure_ascii=False) + '\n')
    # Résumé lisible
    from collections import Counter, defaultdict
    par = defaultdict(Counter)
    for r in rapports:
        s = par[(r['lot'], r['source'])]
        s['n'] += 1
        s['lue'] += r.get('statut') == 'lue'
        s['baseSalary'] += any(x.get('baseSalary') for x in r.get('jsonld', []))
        s['estimated'] += any(x.get('estimatedSalary') for x in r.get('jsonld', []))
        s['phrase'] += bool(r.get('phrases'))
    with open(f'{SORTIE}/resume.txt', 'w') as f:
        f.write(f"{len(actuelles)} actuelles, {len(historique)} en historique, {len(echantillon)} ouvertes de l'historique\n\n")
        for (lot, src), c in sorted(par.items(), key=lambda kv: (kv[0][0], -kv[1]['n'])):
            f.write(f"{lot:10} {src:32} n={c['n']:3} lues={c['lue']:3} baseSalary={c['baseSalary']:3} estimé={c['estimated']:3} phrase={c['phrase']:3}\n")
        f.write('\nAPI publiques\n')
        for k, v in apis.items():
            e = v.get('extrait') or {}
            f.write(f"  {k:32} code={v.get('code')} n={e.get('n') if isinstance(e, dict) else '?'} avecSalaire={e.get('avecSalaire') if isinstance(e, dict) else '?'}\n")
    print(open(f'{SORTIE}/resume.txt').read())


if __name__ == '__main__':
    sys.exit(main())

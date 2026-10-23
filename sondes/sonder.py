import json, re, sys, urllib.request, concurrent.futures as cf
cands = [l.strip() for l in open('sondes/candidats.txt') if l.strip()]
MOT = re.compile(r'\b(2d|animat|anim\b|storyboard|story artist|layout|posing|cut.?out|harmony|tvpaint|motion design|motion graphic|mapping|clean.?up|inbetween|intervall|character design|chara|illustrat|background|decor|vis ?dev|concept art|rig)', re.I)
PAT = {
 'teamtailor': ('https://{s}.teamtailor.com/jobs.rss', 'rss'),
 'lever': ('https://api.lever.co/v0/postings/{s}?mode=json', 'lever'),
 'greenhouse': ('https://boards-api.greenhouse.io/v1/boards/{s}/jobs', 'gh'),
 'workable': ('https://apply.workable.com/api/v1/widget/accounts/{s}', 'wk'),
 'recruitee': ('https://{s}.recruitee.com/api/offers/', 'rc'),
 'smartrecruiters': ('https://api.smartrecruiters.com/v1/companies/{s}/postings', 'sr'),
 'personio': ('https://{s}.jobs.personio.de/xml', 'xml'),
 'bamboohr': ('https://{s}.bamboohr.com/careers/list', 'bb'),
 'breezy': ('https://{s}.breezy.hr/json', 'bz'),
 'ashby': ('https://api.ashbyhq.com/posting-api/job-board/{s}', 'ash'),
}
def titres(kind, body):
    try:
        if kind == 'rss': return [re.sub(r'<.*?>|<!\[CDATA\[|\]\]>', '', t).strip() for t in re.findall(r'<item>.*?<title>(.*?)</title>', body, re.S)]
        if kind == 'xml': return re.findall(r'<name>(.*?)</name>', body)
        d = json.loads(body)
        if kind == 'lever': return [x.get('text','') for x in d]
        if kind == 'gh': return [x.get('title','') for x in d.get('jobs',[])]
        if kind == 'wk': return [x.get('title','') for x in d.get('jobs',[])]
        if kind == 'rc': return [x.get('title','') for x in d.get('offers',[])]
        if kind == 'sr': return [x.get('name','') for x in d.get('content',[])]
        if kind == 'bb': return [x.get('jobOpeningName','') for x in d.get('result',[])]
        if kind == 'bz': return [x.get('name','') for x in d]
        if kind == 'ash': return [x.get('title','') for x in d.get('jobs',[])]
    except Exception: return None
def sonde(arg):
    s, plat = arg; url, kind = PAT[plat]; url = url.format(s=s)
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; KamiVeille/1.0; +https://kamicastle.art)', 'Accept': '*/*'})
        with urllib.request.urlopen(req, timeout=12) as r:
            if r.status != 200: return None
            body = r.read(3_000_000).decode('utf-8', 'replace')
    except Exception: return None
    t = titres(kind, body)
    if t is None: return None
    if kind == 'sr' and not t: return None
    if kind == 'rss' and '<rss' not in body[:500]: return None
    return {'slug': s, 'plateforme': plat, 'url': url, 'nb': len(t), 'pertinents': [x for x in t if MOT.search(x)][:15], 'exemples': t[:6]}
jobs = [(s, p) for s in cands for p in PAT]
res = []
with cf.ThreadPoolExecutor(40) as ex:
    for r in ex.map(sonde, jobs):
        if r: res.append(r)
res.sort(key=lambda r: (-len(r['pertinents']), -r['nb']))
json.dump(res, open('sondes/resultats.json', 'w'), ensure_ascii=False, indent=1)
print(len(res), 'flux trouves')

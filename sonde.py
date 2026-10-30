import json, re, urllib.request, concurrent.futures as cf
C = {'recruitee':['grid'],'ashby':['jellyfish'],'greenhouse':['nexus','outfit7'],'workable':['moonbug-entertainment','rebellion'],'teamtailor':['sybo']}
U = {
 'lever': 'https://api.lever.co/v0/postings/{}?mode=json',
 'greenhouse': 'https://boards-api.greenhouse.io/v1/boards/{}/jobs',
 'ashby': 'https://api.ashbyhq.com/posting-api/job-board/{}',
 'smartrecruiters': 'https://api.smartrecruiters.com/v1/companies/{}/postings?limit=100',
 'workable': 'https://apply.workable.com/api/v1/widget/accounts/{}?details=false',
 'recruitee': 'https://{}.recruitee.com/api/offers/',
 'personio': 'https://{}.jobs.personio.de/xml',
 'teamtailor': 'https://{}.teamtailor.com/jobs.rss',
}
MOT = re.compile(r'2d|anim|layout|storyboard|motion|illustrat|concept art|character|cut.?out|harmony|toon ?boom|mapping|projection|compositing|clean.?up|background|décor|graphiste|graphic', re.I)
def titres(t, body):
    if t == 'personio': return re.findall(r'<name>(.*?)</name>', body)
    if t == 'teamtailor': return re.findall(r'<item>.*?<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</title>', body, re.S)
    j = json.loads(body)
    if t == 'lever': return [x.get('text','') for x in j]
    if t == 'greenhouse': return [x.get('title','') for x in j.get('jobs',[])]
    if t == 'ashby': return [x.get('title','') for x in j.get('jobs',[])]
    if t == 'smartrecruiters': return [x.get('name','') for x in j.get('content',[])]
    if t == 'workable': return [x.get('title','') for x in j.get('jobs',[])]
    if t == 'recruitee': return [x.get('title','') for x in j.get('offers',[])]
def sonde(ts):
    t, s = ts
    try:
        r = urllib.request.urlopen(urllib.request.Request(U[t].format(s), headers={'User-Agent':'KamiVeille-Sonde/1.0'}), timeout=15)
        body = r.read().decode('utf-8','replace'); tt = titres(t, body) or []
        bons = tt
        return (t, s, r.status, len(tt), bons[:12]+[body[:300].replace(chr(10),' ')])
    except Exception as e:
        return (t, s, getattr(e,'code','ERR'), 0, [])
todo = [(t,s) for t,l in C.items() for s in l]
with cf.ThreadPoolExecutor(12) as ex:
    res = list(ex.map(sonde, todo))
for t,s,c,n,b in sorted(res, key=lambda x:(-len(x[4]),-x[3])):
    if c == 200 and n > 0: print(f'OK {t:16} {s:28} postes={n:4} pertinents={len(b)} :: ' + ' | '.join(b))
print('--- absents :', ' '.join(f'{t}/{s}' for t,s,c,n,b in res if not (c==200 and n>0)))

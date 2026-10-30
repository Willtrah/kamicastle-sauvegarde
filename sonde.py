import json, re, urllib.request, concurrent.futures as cf
C = {
 'greenhouse': ['buck','psyop','giantant','oddfellows','titmouse','nexusstudios','aardman','blinkink','goldenwolf','elastic','laika','rovio','ustwogames','roll7','zynga','sumodigital','homagames','miniclip','outfit7','innogames','kolibrigames','moonbug','spinmaster','cartoonnetwork','framestore','dneg','mpc','thirdfloor','mikros','studioaka','passion','tendril','animade','manifold','pixomondo','thesimpsons','duolingo','supercellgames','kingdotcom','king'],
 'lever': ['moonbug','ustwo','homagames','xilam','cybergroupstudios','tatproductions','sumodigital','saygames','rollicgames','playrix','voodoo','buck','giantant','psyop','animade','duolingo','miniclip','outfit7','netflix','spotify','tonic','kingartgames','nordeus','nanobit','plarium','playtika','wargaming','paradoxinteractive','frogwares'],
 'ashby': ['homagames','saygames','miniclip','moonbug','animade','duolingo','buck','kolibri','bending-spoons','lilith','playtika','rovio','nordeus','tripledot','kingartgames'],
 'workable': ['xilam','folivari','cyber-group-studios','tat-productions','mikros-animation','macguff','illogic','studio-hari','blue-spirit','ellipse-animation','2minutes','superprod','teamto','gaumont','moonbug-entertainment','nordeus','frogwares','nanobit','ubisoft','sumo-digital','splash-damage','kwalee','hutch-games','space-ape','creative-assembly','rebellion','frontier'],
 'recruitee': ['xilam','cybergroupstudios','tatproductions','folimage','teamto','ubisoft','kwalee','nordeus','nanobit','frogwares','artefacts','saber','4a-games','bloober','techland','cdprojektred','creepyjar','flyingwildhog','klabater','reikon','thefarm51'],
 'smartrecruiters': ['Ubisoft2','Xilam','TeamTO','GaumontAnimation','MacGuff','Mikros','Technicolor','Kwalee','Rebellion','SplashDamage','Frontier','CreativeAssembly','SumoDigital','Techland','Bloober','KingDigital','Playtika','Wargaming','Tinybuild'],
 'personio': ['daedalic','kingart','yager','mimimi','threefields','ksk','blackforestgames','handygames','assemble','ravensburger','studiofizbin','bitwise','deck13','brightrock','ustwo'],
}
U = {
 'lever': 'https://api.lever.co/v0/postings/{}?mode=json',
 'greenhouse': 'https://boards-api.greenhouse.io/v1/boards/{}/jobs',
 'ashby': 'https://api.ashbyhq.com/posting-api/job-board/{}',
 'smartrecruiters': 'https://api.smartrecruiters.com/v1/companies/{}/postings?limit=100',
 'workable': 'https://apply.workable.com/api/v1/widget/accounts/{}?details=false',
 'recruitee': 'https://{}.recruitee.com/api/offers/',
 'personio': 'https://{}.jobs.personio.de/xml',
}
MOT = re.compile(r'2d|anim|layout|storyboard|motion|illustrat|concept art|character|cut.?out|harmony|toon ?boom|mapping|projection|compositing|clean.?up|background|décor|graphiste|graphic', re.I)
def titres(t, body):
    if t == 'personio': return re.findall(r'<name>(.*?)</name>', body)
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
        bons = [x for x in tt if MOT.search(x)]
        return (t, s, r.status, len(tt), bons[:6])
    except Exception as e:
        return (t, s, getattr(e,'code','ERR'), 0, [])
todo = [(t,s) for t,l in C.items() for s in l]
with cf.ThreadPoolExecutor(12) as ex:
    res = list(ex.map(sonde, todo))
for t,s,c,n,b in sorted(res, key=lambda x:(-len(x[4]),-x[3])):
    if c == 200 and n > 0: print(f'OK {t:16} {s:28} postes={n:4} pertinents={len(b)} :: ' + ' | '.join(b))
print('--- absents :', ' '.join(f'{t}/{s}' for t,s,c,n,b in res if not (c==200 and n>0)))

import json, re, urllib.request, concurrent.futures as cf
C = {
 'teamtailor': ['xilam','folimage','teamto','cybergroupstudios','tatproductions','bluespirit','mikros','gaumont','studiocanal','ilion','cartoonsaloon','brownbagfilms','salonfilms','submarine','tocaboca','sybo','king','rovio','mojang','avalanchestudios','paradox','platige','grid','studio100','ustwo','thatgamecompany','massive','remedy','frictionalgames','thunderful','stillfront','toonz','pinkparrot','wolfsburg','dupuis','dargaud','ellipse','madlab','ankama','supamonks','illogic','andarta','dwarfanimation','fortiche','moving-puppet','normaal','autourdeminuit','millimages','kazak','les-armateurs','vivement-lundi','miyu','hiroshima'],
 'greenhouse': ['tocaboca','sybo','cartoonsaloon','brownbagfilms','mojang','unity3d','kingcom','jellyfish','jellyfishpictures','lupusfilms','karrotanimation','cloudco','blue-zoo','bluezoo','apro','kavaleer','piranhabar','tinygiant','studionos','grid','platige','trixter','risefx','mackevision','tritone','ambient','studiosoi','ulyssesfilms','motionworks','hiddenpeople','unit9','nexus','animade','ordinary-folk','ordinaryfolk','golden-wolf','andfriends','reveal','thirdeye'],
 'workable': ['brown-bag-films','boulder-media','jam-media','salon-films','blue-zoo-animation-studio','a-productions','kavaleer','piranha-bar','cloudco','jellyfish-pictures','lupus-films','karrot-animation','tiny-giant','grid-animation','platige-image','studio-100-animation','trixter','unit9','animade','golden-wolf','ordinary-folk','hidden-people','nexus-studios','blinkink','studio-aka','sun-creature','tumblehead','m2-animation','dazzle','toonz','ilion-animation-studios'],
 'recruitee': ['platige','grid','studio100','trixter','unit9','sybo','tocaboca','jellyfish','sun-creature','suncreature','tumblehead','dazzle','ilion','gunner','animade','studiosoi','mackevision','ambient','risefx'],
 'personio': ['trixter','risefx','mackevision','tritone','ambient','studiosoi','ulyssesfilms','studio100','grid','platige','bigpoint','travian','innogames','kolibri','wooga','goodgame','gameforge','yager','mimimi','daedalic'],
 'lever': ['tocaboca','sybo','jellyfish','unit9','animade','king','rovio','mojang','sun-creature','ilion','platige','grid'],
 'ashby': ['tocaboca','sybo','unit9','animade','king','rovio','mojang','jellyfish'],
}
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

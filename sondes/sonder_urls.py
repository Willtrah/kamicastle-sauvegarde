import json, re, urllib.request, concurrent.futures as cf
MOT = re.compile(r'\b(2d|animat|storyboard|story artist|layout|posing|cut.?out|harmony|tvpaint|motion design|motion graphic|mapping|clean.?up|inbetween|intervall|character design|chara|illustrat|background|decor|concept art)', re.I)
urls = [l.strip() for l in open('sondes/urls.txt') if l.strip()]
def sonde(url):
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; KamiVeille/1.0; +https://kamicastle.art)'})
        with urllib.request.urlopen(req, timeout=15) as r:
            code, ct = r.status, r.headers.get('content-type', '')
            body = r.read(3_000_000).decode('utf-8', 'replace')
    except urllib.error.HTTPError as e: return {'url': url, 'code': e.code}
    except Exception as e: return {'url': url, 'code': 0, 'err': str(e)[:80]}
    t = [re.sub(r'<.*?>|<!\[CDATA\[|\]\]>', '', x).strip() for x in re.findall(r'<(?:item|entry)\b.*?<title[^>]*>(.*?)</title>', body, re.S)]
    genre = 'rss' if ('<rss' in body[:800] or '<feed' in body[:800]) else ('json' if body.lstrip()[:1] in '[{' else 'html')
    return {'url': url, 'code': code, 'genre': genre, 'nb': len(t), 'pertinents': [x for x in t if MOT.search(x)][:12], 'exemples': t[:5], 'debut': body[:160] if genre != 'rss' else ''}
with cf.ThreadPoolExecutor(20) as ex: res = list(ex.map(sonde, urls))
json.dump(res, open('sondes/resultats_urls.json', 'w'), ensure_ascii=False, indent=1)

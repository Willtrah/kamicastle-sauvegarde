#!/usr/bin/env bash
set -euo pipefail
set +x
python3 - <<'PY'
import json,os,time,urllib.parse,urllib.request,urllib.error
host='https://server702.web-hosting.com:2083'
token=os.environ.get('CPANEL_TOKEN','')
assert token and '\n' not in token and '\r' not in token
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*args,**kwargs):return None
opener=urllib.request.build_opener(NoRedirect())
query=urllib.parse.urlencode({'dir':'/home/jaunbxbm/kami_prive','file':'candidatures-cron.json'})
req=urllib.request.Request(host+'/execute/Fileman/get_file_content?'+query,headers={'Authorization':'cpanel jaunbxbm:'+token})
try:
 with opener.open(req,timeout=40) as response:r=json.loads(response.read(32768))
 result=r.get('result',r)
 if result.get('status') != 1:raise ValueError('indisponible')
 d=result['data']
 value=d.get('content',d.get('contents','')) if isinstance(d,dict) else ''
 marker=json.loads(value)
 stamp=marker.get('t')
 if not isinstance(stamp,(int,float)):raise ValueError('format')
 age=int(time.time()-stamp)
 print('CRON_HEARTBEAT_OK' if 0 <= age <= 360 else 'CRON_HEARTBEAT_ANCIEN')
 print('Dernier passage UTC:',time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime(stamp)))
 print('Age du marqueur en secondes:',age)
except (KeyError,ValueError,TypeError,urllib.error.URLError,OSError):
 print('CRON_HEARTBEAT_NON_CONFIRME: aucune donnée privée affichée.')
 raise SystemExit(1)
PY

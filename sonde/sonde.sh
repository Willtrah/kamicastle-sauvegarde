#!/usr/bin/env bash
# Essaie chaque nom de studio sur les plateformes de recrutement à API publique ; imprime les tableaux trouvés.
set -u
essai() {
  s="$1"
  ua='Mozilla/5.0 (compatible; KamiVeille/1.0; +https://kamicastle.art)'
  c() { curl -s -m 12 -A "$ua" "$@"; }
  r=$(c "https://api.lever.co/v0/postings/$s?mode=json"); n=$(echo "$r" | jq 'if type=="array" then length else empty end' 2>/dev/null); [ -n "$n" ] && echo "lever $s $n"
  r=$(c "https://boards-api.greenhouse.io/v1/boards/$s/jobs"); n=$(echo "$r" | jq '.jobs|length' 2>/dev/null); [ -n "$n" ] && [ "$n" != "null" ] && echo "greenhouse $s $n"
  r=$(c "https://api.ashbyhq.com/posting-api/job-board/$s"); n=$(echo "$r" | jq '.jobs|length' 2>/dev/null); [ -n "$n" ] && [ "$n" != "null" ] && echo "ashby $s $n"
  r=$(c "https://api.smartrecruiters.com/v1/companies/$s/postings?limit=1"); n=$(echo "$r" | jq '.totalFound' 2>/dev/null); [ -n "$n" ] && [ "$n" != "null" ] && [ "$n" != "0" ] && echo "smartrecruiters $s $n"
  r=$(c "https://apply.workable.com/api/v1/widget/accounts/$s"); n=$(echo "$r" | jq '.jobs|length' 2>/dev/null); [ -n "$n" ] && [ "$n" != "null" ] && echo "workable $s $n"
  r=$(c "https://$s.recruitee.com/api/offers/"); n=$(echo "$r" | jq '.offers|length' 2>/dev/null); [ -n "$n" ] && [ "$n" != "null" ] && echo "recruitee $s $n"
  code=$(curl -s -m 12 -A "$ua" -o /tmp/tt.$$ -w '%{http_code}' "https://$s.teamtailor.com/jobs.rss"); [ "$code" = 200 ] && grep -q '<rss' /tmp/tt.$$ && echo "teamtailor $s $(grep -c '<item>' /tmp/tt.$$)"
  code=$(curl -s -m 12 -A "$ua" -o /tmp/pe.$$ -w '%{http_code}' "https://$s.jobs.personio.de/xml"); [ "$code" = 200 ] && grep -q '<workzag-jobs' /tmp/pe.$$ && echo "personio $s $(grep -c '<position>' /tmp/pe.$$)"
  r=$(c -H 'Accept: application/json' "https://$s.bamboohr.com/careers/list"); n=$(echo "$r" | jq '.result|length' 2>/dev/null); [ -n "$n" ] && [ "$n" != "null" ] && echo "bamboohr $s $n"
  code=$(curl -s -m 12 -A "$ua" -o /tmp/wr.$$ -w '%{http_code}' "https://careers.werecruit.io/en/$s"); [ "$code" = 200 ] && n=$(grep -o "/en/$s/offres/[a-z0-9-]*" /tmp/wr.$$ | sort -u | wc -l) && [ "$n" -gt 0 ] && echo "werecruit $s $n"
  rm -f /tmp/tt.$$ /tmp/pe.$$ /tmp/wr.$$
}
export -f essai
tr ' ' '\n' < sonde/studios.txt | grep -v '^$' | sort -u | xargs -P 16 -I{} bash -c 'essai {}' | awk '$3>0' | sort
echo "=== ECHANTILLONS"
while read -r u; do
  [ -z "$u" ] && continue
  echo "##### $u"
  curl -s -m 20 -L -A 'Mozilla/5.0 (compatible; KamiVeille/1.0; +https://kamicastle.art)' "$u" > /tmp/e.bin
  if head -c 1 /tmp/e.bin | grep -q '[\[{]'; then
    jq -c 'if type=="array" then {type:"array",n:length,premier:.[0]} else {cles:keys, premier:((.results // .jobs // .data // .items // .)|if type=="array" then .[0] else . end)} end' /tmp/e.bin 2>/dev/null | cut -c1-2500
  else
    grep -o '<item>.*' /tmp/e.bin | head -c 1 >/dev/null; python3 -c "import re,sys;t=open('/tmp/e.bin',encoding='utf-8',errors='replace').read();m=re.search(r'<item>(.*?)</item>',t,re.S);print((m.group(1) if m else t[:800])[:2000])"
  fi
done < sonde/urls.txt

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
echo "=== PAGES"
probe() {
  u="$1"
  out=$(curl -s -m 12 -L -A 'Mozilla/5.0 (compatible; KamiVeille/1.0; +https://kamicastle.art)' -o /tmp/p.$$ -w '%{http_code} %{url_effective}' "$u")
  code=${out%% *}
  if [ "$code" = 200 ]; then
    jp=$(grep -c 'JobPosting' /tmp/p.$$); it=$(grep -c '<item' /tmp/p.$$)
    ats=$(grep -oE '(jobs\.lever\.co|boards\.greenhouse\.io|job-boards\.greenhouse\.io|jobs\.ashbyhq\.com|apply\.workable\.com|[a-z0-9-]+\.recruitee\.com|[a-z0-9-]+\.teamtailor\.com|[a-z0-9-]+\.jobs\.personio\.(de|com)|[a-z0-9-]+\.bamboohr\.com|jobs\.smartrecruiters\.com/[A-Za-z0-9]+|careers\.werecruit\.io/[a-z]+/[a-z0-9-]+|welcometothejungle\.com/[a-z]+/companies/[a-z0-9-]+|taleez\.com/careers/[a-z0-9-]+|jobs\.flatchr\.io/[a-z0-9-]+|[a-z0-9-]+\.softgarden\.io|join\.com/companies/[a-z0-9-]+|[a-z0-9-]+\.breezy\.hr|[a-z0-9-]+\.factorialhr\.[a-z]+|[a-z0-9-]+\.homerun\.co|[a-z0-9-]+\.workable\.com)' /tmp/p.$$ | sort -u | tr '\n' ' ')
    [ "$jp" -gt 0 ] || [ "$it" -gt 0 ] || [ -n "$ats" ] && echo "OK jsonld=$jp items=$it ats=[$ats] $u -> ${out#* }"
  fi
  rm -f /tmp/p.$$
}
export -f probe
grep -v '^$' sonde/urls.txt | xargs -P 16 -I{} bash -c 'probe {}' | sort

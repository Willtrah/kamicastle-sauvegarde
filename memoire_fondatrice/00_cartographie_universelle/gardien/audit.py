"""Audits défensifs en lecture seule. Aucun code ni contenu d’archive n’est exécuté."""
from collections import Counter, defaultdict
import datetime as dt
import hashlib
import json
from pathlib import Path, PurePosixPath
import posixpath
import re
from urllib.parse import unquote, urlsplit

from github_api import Unavailable, Trees, inventory, git_hash
from modele import HERE, NAME, Report, day, key, read

SECRET = re.compile(rb"-----BEGIN (?:OPENSSH |RSA |EC |DSA |ENCRYPTED )?PRIVATE KEY-----|github_pat_[A-Za-z0-9_]{35,}|gh[pousr]_[A-Za-z0-9]{30,}|AKIA[A-Z0-9]{16}|sk-(?:proj-|or-v1-)[A-Za-z0-9_-]{20,}|(?:password|client_secret|api_key)\s*[:=]\s*['\x22][^$\s'{}\x22]{12,}['\x22]",re.I)
WIDE = re.compile(r"(?m)^\s*permissions:\s*(?:write-all\b|\{[^}]*:\s*write\b)|^\s*(?:actions|administration|packages|security-events|id-token):\s*write\b")
LINK = re.compile(r"\[[^\]\n]*\]\((?:<([^>\n]+)>|([^()\s]+))\)")
BINARY = (".zip",".7z",".bundle",".rar",".tgz",".tar.gz")
TEXT = (".md",".ts",".tsx",".js",".json",".env",".py",".sh",".php",".yml",".yaml",".txt",".toml",".ini")
ZONE = ("source/client/public/veille/","source/client/public/data/offres.json","source/client/public/planete/api.php",".github/workflows/")

def choose(rows,stamp,n):
    rows=sorted(rows)
    if len(rows)<=n:
        return rows
    start=(day(stamp).toordinal()*n)%len(rows)
    return (rows+rows)[start:start+n]

def counts_offers(raw):
    obj=json.loads(raw)
    if isinstance(obj,dict):
        obj=next((obj[k] for k in ("offres","offers","resultats","items") if isinstance(obj.get(k),list)),None)
    if not isinstance(obj,list) or any(not isinstance(x,dict) for x in obj):
        raise ValueError("Format catalogue inconnu")
    return len(obj)

def archives(r,trees):
    for group in r.p["archives"]:
        name=group["repo"]
        check="archive/"+group["id"]
        try:
            current=trees.at(name,trees.head(name,group["branch"]))
            pinned=trees.at(name,group["commit"])
            for part in group["parts"]:
                path=part["path"]
                for objects in (pinned,current):
                    item=objects.get(path)
                    if item is None:
                        r.alert("archive_absente",name,path)
                    elif item["type"]!="blob" or item["sha"]!=part["object"] or item.get("size")!=part["bytes"]:
                        r.alert("archive_changee",name,path)
            r.covered(name,check,"verifie",len(group["parts"]),len(group["parts"]))
        except Unavailable:
            r.covered(name,check,"indisponible")
        r.covered(name,"octets/"+group["id"],"non_execute")

def backup_trees(r,trees):
    for group in r.p["backups"]:
        n=group["repo"]
        name="sauvegarde/"+group["id"]
        try:
            stamp=trees.at(n,group["commit"]).get(group["path"])
            original=trees.at(n,group["tree"])
            current=trees.at(n,trees.head(n,group["branch"])).get(group["path"])
            if not stamp or stamp["sha"]!=group["tree"]:
                r.alert("archive_changee",n,name+" manifeste")
            if not current:
                r.alert("archive_absente",n,name)
            else:
                live=trees.at(n,current["sha"])
                for path,blob in original.items():
                    if blob["type"]!="blob":
                        continue
                    entry=live.get(path)
                    if entry is None:
                        r.alert("archive_absente",n,name+"/"+path)
                    elif entry["sha"]!=blob["sha"] or entry.get("size")!=blob.get("size"):
                        r.alert("archive_changee",n,name+"/"+path)
            count=sum(x["type"]=="blob" for x in original.values())
            r.covered(n,name,"verifie",count,count)
        except Unavailable:
            r.covered(n,name,"indisponible")


def publishing_risk(path,text,policy):
    if not path.startswith(".github/workflows/"):
        return False
    publishing=any(x in text.lower() for x in ("upload-pages-artifact","deploy-pages","ftp-deploy","gh-pages"))
    if not publishing:
        return False
    return any(s in text for s in policy["private_paths"]) or bool(re.search(r"(?m)^\s*(?:path|local-dir):\s*['\x22]?(?:\./?|/|\$\{\{\s*github\.workspace\s*\}\})['\x22]?\s*(?:#.*)?$",text))


def backup_bytes(r,trees,api):
    group=r.p["attestations"]
    n=group["repo"]
    checked=0
    try:
        live=trees.at(n,trees.head(n,group["branch"]))
        for part in group["files"]:
            it=live.get(part["path"])
            if not it:
                r.alert("archive_absente",n,part["id"])
                continue
            if it.get("sha")!=part["object"] or it.get("size")!=part["bytes"]:
                r.alert("archive_changee",n,part["id"])
                continue
            try:
                if hasattr(api,"blob_digest"):
                    digest=api.blob_digest(n,it["sha"])
                else:
                    digest=hashlib.sha256(api.raw(r.p["owner"]+"/"+n,it["sha"],part["bytes"])).hexdigest()
                if digest!=part["sha256"]:
                    r.alert("archive_changee",n,part["id"])
                checked+=1
            except Unavailable:
                continue
    except Unavailable:
        pass
    total=len(group["files"])
    r.covered(n,"octets/"+group["group"],"verifie" if checked==total else "partiel",checked,total)


def deep(group, reader):
    """Lit des flux de parties, bornés et ordonnés. Aucune extraction."""
    total=hashlib.sha256()
    for part in group["parts"]:
        sha=hashlib.sha256()
        git=hashlib.sha1(b"blob "+str(part["bytes"]).encode()+b"\0")
        size=0
        with reader(part) as f:
            while True:
                block=f.read(min(1024*1024,part["bytes"]-size+1))
                if not block:
                    break
                size+=len(block)
                if size>part["bytes"]:
                    return False
                sha.update(block)
                git.update(block)
                total.update(block)
        if size!=part["bytes"] or sha.hexdigest()!=part["sha256"] or git.hexdigest()!=part["object"]:
            return False
    return total.hexdigest()==group["sha256"]

def native_alerts(r,api,n,base):
    for endpoint,code in (("dependabot/alerts","dependance"),("secret-scanning/alerts","secret")):
        try:
            # L'API peut renvoyer des données sensibles. Seul le nombre sort de cette fonction.
            rows=api.pages(base+"/"+endpoint+"?state=open")
            if rows:
                r.alert(code,n,"github",len(rows))
            r.covered(n,endpoint,"verifie",len(rows))
        except Unavailable:
            r.covered(n,endpoint,"indisponible")
    try:
        collaborators=api.pages(base+"/collaborators?affiliation=all")
        allowed={x.casefold() for x in r.p["allowed_admins"]}
        over=sum(bool(row.get("permissions",{}).get("admin")) and row["login"].casefold() not in allowed for row in collaborators)
        if over:
            r.alert("permission",n,"administrateurs",over)
        r.covered(n,"administrateurs","verifie",len(collaborators))
    except Unavailable:
        r.covered(n,"administrateurs","indisponible")
    try:
        perms=api.get(base+"/actions/permissions/workflow")
        if perms.get("default_workflow_permissions")=="write":
            r.alert("permission",n,"default_workflow_permissions")
        r.covered(n,"droits_Actions","verifie",1,1)
    except Unavailable:
        r.covered(n,"droits_Actions","indisponible")

def relative_links(path,body,objects):
    for match in LINK.finditer(body):
        raw=match.group(1) or match.group(2)
        parsed=urlsplit(raw)
        if parsed.scheme or parsed.netloc or raw.startswith(("#","/")) or not parsed.path:
            continue
        target=posixpath.normpath(posixpath.join(posixpath.dirname(path),unquote(parsed.path)))
        if target not in objects and target not in (".",""):
            yield target

def files(r,api,n,objects,arsenal):
    indexed={a["path"] for a in arsenal["resources"] if arsenal["sources"][a["ref"]]["repo"].endswith("/"+n)}
    bysha=defaultdict(list)
    candidates=[]
    temp=proto=unindexed=0
    for path,it in objects.items():
        if it["type"]!="blob":
            continue
        lower=path.lower()
        if it.get("size",0)>=4096:
            bysha[it["sha"]].append(path)
        if lower.endswith((".tmp",".swp","~",".orig",".bak")) or "/__pycache__/" in "/"+lower:
            temp+=1
        inmap=path in indexed or any(path.startswith(k+"/") for k in indexed)
        if not inmap and any(z in lower for z in ("prototype","demo_isolee","/demo/")) and lower.endswith((".html",".mjs",".glb")):
            proto+=1
        if not inmap and path.startswith("memoire_fondatrice/") and lower.endswith(("/skill.md","/readme.md")):
            unindexed+=1
        if lower.endswith(TEXT) and 0<it.get("size",0)<=r.p["limits"]["text_bytes"]:
            candidates.append(path)
        for public in r.p["public_paths"]:
            if path.startswith(public) and (lower.endswith(BINARY) or any(v in path[len(public):] for v in r.p["private_paths"])):
                r.alert("publication",n,path)
    for code,num in [("doublon",sum(len(v)>1 for v in bysha.values())),("temporaire",temp),("prototype",proto),("non_indexe",unindexed)]:
        if num:
            r.alert(code,n,"arbre",num)
    r.covered(n,"arbre_par_defaut","verifie",len(objects),len(objects))
    done=0
    chosen=choose(candidates,r.stamp,r.p["limits"]["text_files"])
    workflows=sorted(x for x in candidates if x.startswith(".github/workflows/"))
    chosen=list(dict.fromkeys(choose(workflows,r.stamp,6)+chosen))
    for path in chosen:
        try:
            blob=api.raw(r.p["owner"]+"/"+n,objects[path]["sha"],r.p["limits"]["text_bytes"])
        except Unavailable:
            continue
        done+=1
        if SECRET.search(blob):
            r.alert("secret",n,path)
        text=blob.decode("utf-8","replace")
        if publishing_risk(path,text,r.p):
            r.alert("publication",n,path)
        if path.startswith(".github/workflows/") and WIDE.search(text):
            r.alert("permission",n,path)
        if path.lower().endswith(".md"):
            try:
                broken=sum(1 for _ in relative_links(path,text,objects))
            except ValueError:
                broken=1
            if broken:
                r.alert("lien",n,path,broken)
    r.covered(n,"textes_et_liens_internes","verifie" if done==len(candidates) else "partiel",done,len(candidates))

def reviews(r,api,n,base):
    prs=api.pages(base+"/pulls?state=open")
    selected=choose([p["number"] for p in prs],r.stamp,r.p["limits"]["prs"])
    bynumber={p["number"]:p for p in prs}
    touched=defaultdict(set)
    checked=0
    for number in selected:
        try:
            changes=api.pages(f"{base}/pulls/{number}/files")
        except Unavailable:
            continue
        if len(changes)>=3000:
            continue
        checked+=1
        for f in changes:
            path=f["filename"]
            touched[(bynumber[number]["base"]["ref"],path)].add(number)
            if path.startswith(ZONE):
                r.alert("sensible",n,"PR "+str(number)+" "+path)
            old=f.get("previous_filename","")
            if any(path.startswith(k) for k in r.p["public_paths"]) and (any(old.startswith(k) for k in r.p["private_paths"]) or path.lower().endswith(BINARY)):
                r.alert("publication",n,"PR "+str(number)+" "+path)
            patch=f.get("patch")
            if patch:
                added="\n".join(s[1:] for s in patch.splitlines() if s.startswith("+") and not s.startswith("+++"))
                if SECRET.search(added.encode()):
                    r.alert("secret",n,"PR "+str(number)+" "+path)
                if path.startswith(".github/workflows/") and WIDE.search(added):
                    r.alert("permission",n,"PR "+str(number)+" "+path)
            if path=="source/client/public/data/offres.json" and f["status"] in ("removed","renamed"):
                r.alert("catalogue",n,"PR "+str(number))
    for (branch,path),numbers in touched.items():
        if len(numbers)>1:
            r.alert("conflit",n,branch+" "+path+" "+",".join(map(str,sorted(numbers))),len(numbers))
    r.covered(n,"changements_PR","verifie" if checked==len(prs) else "partiel",checked,len(prs))
    return {p["head"]["repo"]["full_name"]+"@"+p["head"]["ref"] for p in prs if p["head"].get("repo")}

def stale_branches(r,api,n,base,default,active):
    branches=api.pages(base+"/branches")
    choices={x["name"]:x for x in branches if x["name"]!=default and r.p["owner"]+"/"+n+"@"+x["name"] not in active}
    selected=choose(choices,r.stamp,r.p["limits"]["branch_dates"])
    checked=0
    for branch in selected:
        try:
            date=api.get(base+"/git/commits/"+choices[branch]["commit"]["sha"])["committer"]["date"][:10]
        except Unavailable:
            continue
        checked+=1
        if (day(r.stamp)-day(date)).days>=r.p["limits"]["stale_days"]:
            r.alert("branche",n,branch)
    r.covered(n,"âge_branches","verifie" if checked==len(choices) else "partiel",checked,len(choices))

def archive_catalogues(r,api,trees):
    for c in r.p["catalogues"]:
        n=c["repo"]
        try:
            tree=trees.at(n,trees.head(n,c["branch"]))
            item=tree.get(c["path"])
            if item is None:
                count=0
            elif hasattr(api,"catalogue_count"):
                count=api.catalogue_count(n,item["sha"])
            else:
                count=counts_offers(api.raw(r.p["owner"]+"/"+n,item["sha"],6*1024*1024))
            r.measures["catalogue/"+n]=count
            r.catalogue_sources[n]={"commit":trees.head(n,c["branch"]),"path":c["path"],"minimum":c["minimum"]}
            if count<c["minimum"]:
                r.alert("catalogue",n,"catalogue")
            r.covered(n,"catalogue","verifie",1,1)
        except (Unavailable,ValueError):
            r.covered(n,"catalogue","indisponible")

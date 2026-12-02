"""Orchestration des contrôles du Bureau et de l’ensemble des dépôts accessibles."""
import json
import sys
import re
from pathlib import Path
from urllib.parse import unquote
from audit import archives, backup_trees, backup_bytes, archive_catalogues, files, native_alerts, reviews, stale_branches
from github_api import Trees, Unavailable, inventory
from modele import HERE, HEX, NAME, Report, day, key, read

sys.path.insert(0,str(HERE.parent))
import nexus

def comparable(status):
    text=nexus.norm(status)
    if "cours" in text: return "en_cours"
    if "faire" in text or "disponible" in text: return "disponible"
    if "termin" in text: return "terminee"
    if "bloq" in text: return "bloquee"
    return None

def evidence(api, trees, p, url):
    repo,kind,ref,path=nexus.proof_parts(url)
    short=repo.split("/")[1]
    if kind=="blob":
        item=trees.at(short,ref).get(path)
        return bool(item and item["type"]=="blob")
    if kind=="pull":
        return api.get(f"/repos/{repo}/pulls/{ref}")["number"]==int(ref)
    return api.get(f"/repos/{repo}/git/commits/{ref}")["sha"]==ref

def missions(r,api,trees,arsenal,missions,pending):
    n=r.p["control"]
    resources=nexus.links(arsenal)
    proof_ok=observed=0
    total=0
    for m in missions:
        code=m["id"]
        if m["blocker"] or m["status"]=="bloquee":
            r.alert("blocage",n,"mission "+code)
        if m["stale"]:
            r.alert("derive",n,"mission "+code)
        if m["assignee"] and not m["next"] or any(not e.get("next") or not e.get("environment") for e in m["history"]):
            r.alert("passation",n,"mission "+code)
        status=comparable(m["book_state"])
        if m["status_source"] and status and status!=m["status"] and not m["history"]:
            r.alert("contradiction",n,"mission "+code)
        last=m["history"][-1]["at"][:10] if m["history"] else None
        if not last:
            try:
                # Date du dernier commit qui porte cette fiche dans le Livre.
                from urllib.parse import quote
                src=m["source"]
                head=src.get("sha") or trees.head(n,nexus.BUREAU_BRANCH)
                rows=api.get(f"/repos/{r.p['owner']}/{n}/commits?sha={head}&path="+quote(src["path"],safe="")+"&per_page=1")
                last=rows[0]["commit"]["committer"]["date"][:10] if rows else None
            except Unavailable:
                pass
        if last:
            observed+=1
            if m["status"]!="terminee" and (day(r.stamp)-day(last)).days>=r.p["limits"]["mission_days"]:
                r.alert("oublie",n,"mission "+code)
        proofs={resources[k]["url"] for k in m["evidence"]}
        proofs.update(q["url"] for e in m["history"] for q in e["proofs"])
        if (m["status"]=="terminee" or m["result"]) and not proofs:
            r.alert("preuve",n,"mission "+code)
        for link in sorted(proofs):
            total+=1
            try:
                ok=evidence(api,trees,r.p,link)
                if not ok:
                    r.alert("preuve",n,"mission "+code+" "+link)
                proof_ok+=1
            except Unavailable as e:
                if e.status==404:
                    r.alert("preuve",n,"mission "+code+" "+link)
        for pr in m["prs"]:
            total+=1
            try:
                repo,_,num,_=nexus.proof_parts(pr["url"])
                data=api.get(f"/repos/{repo}/pulls/{num}")
                state="fusionnée" if data.get("merged_at") else "ouverte" if data["state"]=="open" else "fermée"
                if data["head"]["sha"]!=pr["sha"] or state not in pr["label"]:
                    r.alert("derive",n,"mission "+code+" PR "+num)
                proof_ok+=1
            except Unavailable:
                pass
    r.covered(n,"preuves_missions","verifie" if proof_ok==total else "partiel",proof_ok,total)
    r.covered(n,"dates_missions","verifie" if observed==len(missions) else "partiel",observed,len(missions))
    for item in pending:
        r.alert("non_indexe",n,"mission "+item["id"])
    inbox=nexus.inbox(missions,pending)
    for entry in inbox:
        if entry["state"] in ("invalide","a_reprendre"):
            r.alert("passation",n,entry["file"])
        elif entry["state"]=="a_traiter":
            r.alert("checkpoint",n,entry["file"])
    r.covered(n,"boîte_du_checkout","verifie",len(inbox),len(inbox))

def resources_and_queue(r,api,trees,arsenal,ms,pending):
    n=r.p["control"]
    checked=0
    for item in arsenal["resources"]:
        src=arsenal["sources"][item["ref"]]
        short=src["repo"].split("/")[1]
        try:
            pinned=trees.at(short,src["sha"]).get(item["path"])
            current=trees.at(short,trees.head(short,src["branch"])).get(item["path"])
            if not pinned or pinned["sha"]!=item["object"]:
                r.alert("preuve",n,"arsenal "+item["id"])
            elif not current or current["sha"]!=pinned["sha"]:
                r.alert("derive",n,"arsenal "+item["id"])
            checked+=1
        except Unavailable:
            continue
    r.covered(n,"objets_cartographies","verifie" if checked==len(arsenal["resources"]) else "partiel",checked,len(arsenal["resources"]))
    try:
        live=trees.at(n,trees.head(n,nexus.BUREAU_BRANCH))
        queue=[(path,v) for path,v in live.items() if path.startswith(nexus.QUEUE+"/") and path.endswith(".json") and v["type"]=="blob"]
        receipts={e.get("request") for m in ms for e in m["history"]} | {m.get("creation_request") for m in ms}
        total=0
        for path,blob in queue:
            if blob.get("size",100001)>100000:
                r.alert("passation",n,path)
                continue
            try:
                payload=json.loads(api.raw(r.p["owner"]+"/"+n,blob["sha"],100000))
                if not isinstance(payload,dict) or payload.get("schema")!=1:
                    r.alert("passation",n,path)
                elif nexus.revision(payload) not in receipts:
                    r.alert("checkpoint",n,path)
                total+=1
            except ValueError:
                r.alert("passation",n,path)
        r.covered(n,"transmissions_branche_Bureau","verifie" if total==len(queue) else "partiel",total,len(queue))
    except Unavailable:
        r.covered(n,"transmissions_branche_Bureau","indisponible")


def run(p,api,stamp,ledger,old=None,observed=None,source="api_github",initial=False):
    r=Report(p,stamp,old)
    inv={}
    try:
        inv=inventory(api,p) if observed is None else dict(observed)
        r.covered(p["control"],"inventaire_visible","verifie",len(inv))
    except Unavailable:
        r.alert("inventaire",p["control"])
        r.covered(p["control"],"inventaire_visible","indisponible")
    for n in p["required"]:
        if n not in inv:
            r.alert("inventaire",p["control"],n)
            try:
                inv[n]=api.get("/repos/"+p["owner"]+"/"+n)
            except Unavailable:
                continue
    for v in ledger["vaults"]:
        item=inv.get(v["name"])
        if not item or item.get("id")!=v["id"] or item.get("private") is not True:
            r.alert("coffre",p["control"],v["name"])
    trees=Trees(api,p["owner"])
    arsenal=read(HERE.parent/"arsenal.json")
    for name,item in sorted(inv.items()):
        if not NAME.fullmatch(name):
            r.alert("inventaire",p["control"],key(name))
            continue
        r.capacity(name,item)
    archives(r,trees)
    backup_trees(r,trees)
    backup_bytes(r,trees,api)
    archive_catalogues(r,api,trees)
    try:
        assets,ms,pending=nexus.records()
        missions(r,api,trees,assets,ms,pending)
        resources_and_queue(r,api,trees,assets,ms,pending)
        from bureau import products
        pages=products(assets,ms,pending,resources=nexus.links(assets))
        work=[name for name,body in pages.items() if not (HERE.parent/name).is_file() or (HERE.parent/name).read_bytes()!=body.encode()]
        if work:
            r.alert("vues",p["control"],"bureau",len(work))
        r.covered(p["control"],"vues_du_checkout","verifie",len(pages),len(pages))
    except (ValueError,TypeError,KeyError,OSError):
        r.alert("passation",p["control"],"journal_illisible")
        r.covered(p["control"],"journal_et_vues","indisponible")
    for n,item in sorted(inv.items()):
        if n not in r.repos:
            continue
        base="/repos/"+p["owner"]+"/"+n
        native_alerts(r,api,n,base)
        try:
            objs=trees.at(n,trees.head(n,item["default_branch"]))
            files(r,api,n,objs,arsenal)
        except Unavailable:
            r.covered(n,"arbre_par_defaut","indisponible")
        if initial:
            for control in ("changements_PR","âge_branches"):
                r.covered(n,control,"non_execute")
            continue
        try:
            active=reviews(r,api,n,base)
        except Unavailable:
            active=None
            r.covered(n,"changements_PR","indisponible")
        if active is not None:
            try:
                stale_branches(r,api,n,base,item["default_branch"],active)
            except Unavailable:
                r.covered(n,"âge_branches","indisponible")
        else:
            r.covered(n,"âge_branches","indisponible")
    r.inventory=inv
    return r,r.finish(ledger,inv,source)

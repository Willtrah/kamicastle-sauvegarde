"""Rotation privée : réservation Git durable avant tout appel de création."""
import datetime as dt
import re
from github_api import Unavailable, inventory
from modele import check_policy, day, json_text, key, target

def validate(p,ledger):
    check_policy(p)
    c=p["capacity"]
    if ledger.get("schema")!=1 or not isinstance(ledger.get("vaults"),list) or "pending" not in ledger:
        raise ValueError("Registre de coffres illisible")
    names=set()
    ids=set()
    for i,v in enumerate(ledger["vaults"],1):
        wanted=f"{c['prefix']}{i:03}"
        if v["name"]!=wanted or v["name"] in names or type(v.get("id")) is not int or v["id"] in ids:
            raise ValueError("Identité de coffre incohérente")
        day(v["date"])
        ids.add(v["id"])
        names.add(v["name"])
    pending=ledger["pending"]
    if pending:
        slot=len(names)+1
        expected=f"{c['prefix']}{slot:03}"
        if pending["name"]!=expected or pending["marker"]!=key(p["owner"],p["control"],expected,pending["date"]):
            raise ValueError("Réservation incohérente")
        day(pending["date"])

def decision(p,ledger,repos,stamp):
    validate(p,ledger)
    if not set(p["required"])<=set(repos):
        return {"action":"suspendre","raison":"périmètre incomplet"}
    if any(repos[n].get("private") is not True for n in p["required"]):
        return {"action":"suspendre","raison":"visibilité inattendue"}
    for v in ledger["vaults"]:
        obj=repos.get(v["name"],{})
        if obj.get("id")!=v["id"] or obj.get("private") is not True or obj.get("archived") is not False:
            return {"action":"suspendre","raison":"coffre enregistré inaccessible"}
    c=p["capacity"]
    if len(ledger["vaults"])>=c["max_vaults"] and ledger["pending"]:
        return {"action":"suspendre","raison":"plafond atteint"}
    if ledger["pending"]:
        return {"action":"reprendre","name":ledger["pending"]["name"]}
    current=target(p,ledger,repos)
    if not current or type(repos[current].get("size")) is not int:
        return {"action":"suspendre","raison":"destination indisponible"}
    if repos[current]["size"]<c["rollover_kib"]:
        return {"action":"utiliser","name":current}
    if len(ledger["vaults"])>=c["max_vaults"]:
        return {"action":"suspendre","raison":"plafond atteint"}
    if ledger["vaults"] and (day(stamp)-day(ledger["vaults"][-1]["date"])).days<c["cooldown_days"]:
        return {"action":"suspendre","raison":"délai entre deux créations"}
    name=f"{c['prefix']}{len(ledger['vaults'])+1:03}"
    if any(n.startswith(c["prefix"]) and n not in {v["name"] for v in ledger["vaults"]} for n in repos):
        return {"action":"suspendre","raison":"coffre préexistant hors registre"}
    return {"action":"reserver","name":name}

def lookup(client,p,name):
    try:
        return client.get("/repos/"+p["owner"]+"/"+name)
    except Unavailable as e:
        if e.status!=404:
            raise
        return None

def rotate(p,registry,reader,creator,stamp,enabled=False):
    """Les clients sont distincts et injectables. Le mode normal est la simulation."""
    head,exists=registry.snapshot()
    ledger=registry.load(head,"coffres.json",None if exists else {"schema":1,"vaults":[],"pending":None})
    if not isinstance(ledger,dict):
        raise ValueError("Registre absent sur la branche opérationnelle")
    repos=inventory(reader,p)
    plan=decision(p,ledger,repos,stamp)
    if not enabled or plan["action"] not in ("reserver","reprendre"):
        return plan
    if creator is None:
        raise ValueError("Identité de création absente")
    owner=p["owner"]
    if p["owner_type"]=="User":
        if creator.get("/user").get("login","").casefold()!=owner.casefold():
            raise ValueError("Le créateur doit être le propriétaire prévu")
        endpoint="/user/repos"
    else:
        org=reader.get("/orgs/"+owner)
        if org["login"].casefold()!=owner.casefold():
            raise ValueError("Organisation inattendue")
        endpoint="/orgs/"+owner+"/repos"
    name=plan["name"]
    if plan["action"]=="reserver":
        if lookup(reader,p,name) is not None:
            raise ValueError("Le nom est déjà occupé")
        pending={"name":name,"date":stamp,"marker":key(owner,p["control"],name,stamp)}
        ledger["pending"]=pending
        head=registry.save(head,exists,{"coffres.json":json_text(ledger)},"Gardien · réserver un coffre")
        exists=True
    pending=ledger["pending"]
    desc="Coffre privé du Nexus · réservation "+pending["marker"]
    obj=lookup(reader,p,name)
    if obj is None:
        active=target(p,ledger,repos)
        fresh=reader.get("/repos/"+owner+"/"+active) if active else {}
        if fresh.get("private") is not True or fresh.get("archived") is not False or fresh.get("size",-1)<p["capacity"]["rollover_kib"]:
            raise ValueError("Seuil ou destination à réexaminer avant création")
        if registry.head(p["state_branch"])!=head:
            raise ValueError("Réservation avancée. Relire le registre.")
        try:
            creator.request(endpoint,"POST",{"name":name,"description":desc,"private":True,"auto_init":False,"has_wiki":False,"has_projects":False,"has_issues":False})
        except Unavailable as e:
            if e.status!=422:
                raise
        obj=lookup(reader,p,name)
    if not obj or obj.get("full_name")!=owner+"/"+name or obj.get("private") is not True or obj.get("visibility")!="private" or obj.get("description")!=desc or type(obj.get("id")) is not int or obj.get("created_at","")[:10]<pending["date"]:
        raise ValueError("Identité du coffre à réconcilier ; réservation conservée")
    ledger["vaults"].append({"name":name,"id":obj["id"],"date":obj["created_at"][:10],"visibility":"private","marker":pending["marker"]})
    ledger["pending"]=None
    registry.save(head,exists,{"coffres.json":json_text(ledger)},"Gardien · inscrire le coffre privé vérifié")
    return {"action":"enregistre","name":name,"id":obj["id"]}

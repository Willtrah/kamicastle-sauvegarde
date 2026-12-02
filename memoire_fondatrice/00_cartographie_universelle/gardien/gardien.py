#!/usr/bin/env python3
"""Le Gardien du Nexus. Lecture locale et simulation par défaut."""
import argparse
import contextlib
import datetime as dt
import json
import os
from pathlib import Path
import sys
import tempfile
from urllib.parse import quote

from audit import deep
from coffres import decision, rotate, validate
from github_api import GitHub, Unavailable, inventory
from modele import HERE, POLICY, check_policy, json_text, read
from registre import Registry
from veille import run
from vue import markdown

EMPTY={"schema":1,"vaults":[],"pending":None}

def client(var,limit):
    token=os.environ.get(var)
    if not token:
        raise ValueError("Identité requise dans "+var)
    return GitHub(token,limit)

def save_local(folder,files):
    folder.mkdir(parents=True,exist_ok=True)
    for name,value in files.items():
        with tempfile.NamedTemporaryFile("w",encoding="utf-8",dir=folder,delete=False) as f:
            f.write(value)
        os.replace(f.name,folder/name)

def recorded(reg,head,exists):
    ledger=reg.load(head,"coffres.json",None if exists else EMPTY)
    if not isinstance(ledger,dict):
        raise ValueError("Registre de coffres absent")
    validate(reg.p,ledger)
    return ledger

def stream_reader(api,p,group):
    def stream(part):
        return api.open("/repos/"+p["owner"]+"/"+group["repo"]+"/git/blobs/"+part["object"],accept="application/vnd.github.raw+json")
    return stream

def run_deep(report,p,api):
    for group in p["archives"]:
        n=group["repo"]
        label="octets/"+group["id"]
        try:
            ok=deep(group,stream_reader(api,p,group))
            if not ok:
                report.alert("archive_changee",n,group["id"])
            report.covered(n,label,"verifie",1,1)
        except (Unavailable,OSError):
            report.covered(n,label,"indisponible")

def cli():
    p=check_policy(read(POLICY))
    parser=argparse.ArgumentParser(description=__doc__)
    sub=parser.add_subparsers(dest="cmd",required=True)
    readcmd=sub.add_parser("etat",help="Lire le relevé versionné sans réseau")
    readcmd.add_argument("--registre",type=Path,default=HERE)
    r=sub.add_parser("route",help="Voir la dernière destination vérifiée")
    r.add_argument("--registre",type=Path,default=HERE)
    r.add_argument("--live",action="store_true",help="Vérifier la capacité et le registre par API")
    for mode in ("audit","localiser"):
        coll=sub.add_parser(mode,help="Mesurer les dépôts accessibles" if mode=="audit" else "Identifier en privé l’objet d’une alerte du même jour")
        coll.add_argument("--registre",type=Path,default=HERE)
        if mode=="audit":
            coll.add_argument("--sortie",type=Path,help="Écrire un relevé local")
            coll.add_argument("--publier-registre",action="store_true",help="Consigner sur gardien/registre")
            coll.add_argument("--profond",action="store_true",help="Relire les parties épinglées et vérifier le SHA-256 assemblé")
        else:
            coll.add_argument("id")
    integ=sub.add_parser("verifier-archive",help="SHA-256 de chaque partie et du flux reconstitué en local")
    integ.add_argument("id")
    integ.add_argument("dossier",type=Path,help="Répertoire local des parties")
    prov=sub.add_parser("rotation",help="Simuler la décision de rotation, ou appliquer après activation")
    prov.add_argument("--appliquer",action="store_true")
    sub.add_parser("notifier",help="Actualiser l’issue privée de vigilance après activation")
    sub.add_parser("corriger",help="Proposer une PR brouillon pour les vues divergentes du Bureau")
    a=parser.parse_args()
    stamp=dt.datetime.now(dt.timezone.utc).date().isoformat()
    if a.cmd in ("etat","route") and not getattr(a,"live",False):
        state=read(a.registre/"etat.json")
        return state if a.cmd=="etat" else {"destination":state["route"],"releve":state["date"],"source":state["source"]}
    if a.cmd=="verifier-archive":
        group=next((x for x in p["archives"] if x["id"]==a.id),None)
        if not group:
            raise ValueError("Archive non indexée")
        def opening(part):
            path=a.dossier/Path(part["path"]).name
            if path.is_symlink() or not path.is_file():
                raise ValueError("Partie absente ou indirecte")
            return path.open("rb")
        if not deep(group,opening):
            raise ValueError("Intégrité non confirmée")
        return {"archive":a.id,"sha256":group["sha256"],"parties":len(group["parts"]),"resultat":"vérifié"}
    if a.cmd=="rotation":
        reader=client("NEXUS_LECTURE",p["limits"]["requests"])
        reg=Registry(client("NEXUS_REGISTRE",60) if a.appliquer else reader,p)
        creator=None
        if a.appliquer:
            if os.environ.get("NEXUS_ACTIVER_COFFRES")!=p["owner"]+"/"+p["control"]:
                raise ValueError("Activation explicite du propriétaire requise")
            creator=client("NEXUS_CREATION",12)
        return rotate(p,reg,reader,creator,stamp,a.appliquer)
    if a.cmd=="notifier":
        reg=Registry(client("NEXUS_NOTIFICATION",80),p)
        head,exists=reg.snapshot()
        state=reg.load(head,"etat.json",None)
        if not exists or not state or state["date"]!=stamp:
            raise ValueError("Relevé de la journée requis")
        reg.notify(state)
        return {"registre":head}
    if a.cmd=="corriger":
        import nexus
        from bureau import products
        reg=Registry(client("NEXUS_CORRECTION",80),p)
        if os.environ.get("NEXUS_CORRECTIONS")!="oui":
            raise ValueError("Correction distante désactivée")
        head=os.environ.get("GITHUB_SHA")
        if not head or reg.head(reg.default)!=head or nexus.call(["git","rev-parse","HEAD"])!=head:
            raise ValueError("Checkout de la révision de référence requis")
        assets,ms,pending=nexus.records()
        pages=products(assets,ms,pending,nexus.links(assets))
        return {"pr_brouillon":reg.correction(head,pages)}
    api=client("NEXUS_LECTURE",p["limits"]["requests"])
    if a.cmd=="route":
        reg=Registry(api,p)
        head,exists=reg.snapshot()
        return dict(decision(p,recorded(reg,head,exists),inventory(api,p),stamp),releve=stamp)
    push=getattr(a,"publier_registre",False)
    if push:
        reg=Registry(client("NEXUS_REGISTRE",70),p)
        head,exists=reg.snapshot()
        ledger=recorded(reg,head,exists)
        previous=reg.load(head,"etat.json",None)
    else:
        ledger=read(a.registre/"coffres.json")
        previous=read(a.registre/"etat.json") if (a.registre/"etat.json").is_file() else None
    validate(p,ledger)
    report,state=run(p,api,stamp,ledger,previous)
    if a.cmd=="localiser":
        if a.id not in report.locations:
            return {"resultat":"non reproduit dans le périmètre actuel"}
        # Les localisations privées ne passent jamais dans les rapports ou les logs Actions.
        if not sys.stdout.isatty() or os.environ.get("GITHUB_ACTIONS"):
            raise ValueError("Terminal privé interactif requis pour une localisation")
        path=report.locations[a.id]
        from audit import SECRET
        if SECRET.search(path.encode()) or any(not c.isprintable() for c in path):
            return {"resultat":"localisation masquée","id":a.id}
        return {"id":a.id,"repere_prive":path}
    if getattr(a,"profond",False):
        run_deep(report,p,api)
        state=report.finish(ledger,report.inventory,"api_github")
    docs={"etat.json":json_text(state),"GARDIEN.md":markdown(state)}
    if getattr(a,"sortie",None):
        save_local(a.sortie,dict(docs,**{"coffres.json":json_text(ledger)}))
    if push:
        if not exists:
            docs["coffres.json"]=json_text(ledger)
        reg.save(head,exists,docs,"Gardien · consigner les vérifications du "+stamp)
    return state

if __name__=="__main__":
    try:
        print(json_text(cli()),end="")
    except (ValueError,TypeError,KeyError,OSError,Unavailable):
        # Ni message d'exception tiers, ni chemin privé, ni corps d'API dans les journaux.
        sys.exit("Gardien : contrôle ou écriture non confirmé. Vérifier les accès, la révision et le registre depuis un terminal privé.")

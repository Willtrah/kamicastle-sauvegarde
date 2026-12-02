"""Écritures Git limitées au registre et aux vues générées de PR correctives."""
import base64
import hashlib
import json
from pathlib import Path
from urllib.parse import quote

from github_api import Unavailable
from modele import HERE, HEX, json_text, read

SECTOR="memoire_fondatrice/00_cartographie_universelle"
FOLDER=SECTOR+"/gardien/"
LIVE={"coffres.json","etat.json","GARDIEN.md"}
VIEWS={"BUREAU.md","CARTOGRAPHIE.md","Bureau_du_Nexus.html"}

class Registry:
    def __init__(self,client,p):
        self.api=client
        self.p=p
        self.base="/repos/"+p["owner"]+"/"+p["control"]
        repo=client.get(self.base)
        if repo.get("private") is not True or repo["owner"]["login"]!=p["owner"] or repo["name"]!=p["control"]:
            raise ValueError("Écriture réservée au dépôt privé de mémoire")
        self.default=repo["default_branch"]

    def head(self,branch):
        return self.api.get(self.base+"/git/ref/heads/"+quote(branch,safe="/"))["object"]["sha"]

    def new_ref(self,branch,sha):
        if branch==self.default or branch in ("main","master"):
            raise ValueError("Branche protégée")
        self.api.request(self.base+"/git/refs","POST",{"ref":"refs/heads/"+branch,"sha":sha})

    def snapshot(self):
        try:
            return self.head(self.p["state_branch"]),True
        except Unavailable as e:
            if e.status!=404:
                raise
            return self.head(self.default),False

    def load(self,sha,name,fallback):
        if name not in LIVE or not HEX.fullmatch(sha):
            raise ValueError("Objet de registre invalide")
        try:
            doc=self.api.get(self.base+"/contents/"+FOLDER+name+"?ref="+sha)
            if doc.get("encoding")!="base64" or doc.get("type")!="file":
                raise ValueError("Format de registre invalide")
            return json.loads(base64.b64decode(doc["content"]))
        except Unavailable as e:
            if e.status!=404:
                raise
            return fallback

    def commit(self,sha,files,message):
        parent=self.api.get(self.base+"/git/commits/"+sha)
        entries=[{"path":path,"mode":"100644","type":"blob","content":body} for path,body in sorted(files.items())]
        tree=self.api.request(self.base+"/git/trees","POST",{"base_tree":parent["tree"]["sha"],"tree":entries})
        if tree["sha"]==parent["tree"]["sha"]:
            return sha
        commit=self.api.request(self.base+"/git/commits","POST",{"message":message+" [skip ci]","tree":tree["sha"],"parents":[sha]})
        return commit["sha"]

    def save(self,head,exists,docs,message):
        if set(docs)-LIVE:
            raise ValueError("Chemin de registre non autorisé")
        branch=self.p["state_branch"]
        sha=self.commit(head,{FOLDER+k:v for k,v in docs.items()},message)
        if not exists:
            self.new_ref(branch,sha)
        elif self.head(branch)!=head:
            raise ValueError("Registre avancé. Reprendre depuis Git.")
        elif sha!=head:
            # Deux enfants d'un même parent ne sont pas fast-forward l'un de l'autre.
            self.api.request(self.base+"/git/refs/heads/"+branch,"PATCH",{"sha":sha,"force":False})
        return sha

    def correction(self,base_sha,pages):
        if self.head(self.default)!=base_sha or set(pages)-VIEWS:
            raise ValueError("Correction hors des vues ou branche de base avancée")
        changed={}
        for name,value in pages.items():
            body=value.encode()
            expected=hashlib.sha1(b"blob "+str(len(body)).encode()+b"\0"+body).hexdigest()
            try:
                entry=self.api.get(self.base+"/contents/"+SECTOR+"/"+name+"?ref="+base_sha)
                if entry["sha"]==expected:
                    continue
            except Unavailable as e:
                if e.status!=404:
                    raise
            changed[SECTOR+"/"+name]=value
        if not changed:
            return None
        signature=hashlib.sha256(json_text(changed).encode()).hexdigest()[:14]
        branch="gardien/correction-"+base_sha[:10]+"-"+signature
        prior=self.api.pages(self.base+"/pulls?state=all&head="+quote(self.p["owner"]+":"+branch,safe=""))
        if prior:
            return prior[0]["number"]
        try:
            current=self.head(branch)
        except Unavailable as e:
            if e.status!=404:
                raise
            current=None
        if current:
            # Reprise après création de la branche et avant ouverture de la PR.
            commit=self.api.get(self.base+"/git/commits/"+current)
            if [x["sha"] for x in commit["parents"]]!=[base_sha]:
                raise ValueError("Branche corrective déjà occupée")
            for path,body in changed.items():
                entry=self.api.get(self.base+"/contents/"+path+"?ref="+current)
                data=body.encode()
                if entry["sha"]!=hashlib.sha1(b"blob "+str(len(data)).encode()+b"\0"+data).hexdigest():
                    raise ValueError("Correction divergente")
            diff=self.api.get(self.base+"/compare/"+base_sha+"..."+current)
            if {f["filename"] for f in diff.get("files",[])}!=set(changed):
                raise ValueError("Périmètre de correction divergent")
        else:
            current=self.commit(base_sha,changed,"Gardien · régénérer les vues du Bureau")
            self.new_ref(branch,current)
        pr=self.api.request(self.base+"/pulls","POST",{"base":self.default,"head":branch,"draft":True,
                "title":"Gardien · régénérer les vues du Bureau","body":"Les vues dérivées divergent des données versionnées. Examiner les fichiers générés et la révision de base avant toute décision."})
        return pr["number"]

    def notify(self,state):
        codes=sorted((a["id"],a["code"]) for a in state["alerts"] if a["code"] not in ("doublon","non_indexe","prototype","temporaire"))
        if not codes:
            return
        fingerprint=hashlib.sha256(json_text(codes).encode()).hexdigest()[:20]
        title="Gardien du Nexus · attention requise"
        marker="<!-- nexus-gardien:registre-v1 -->"
        body=(marker+"\n\nLe relevé du "+state["date"]+" contient "+str(len(codes))+
              " signaux à examiner. [Ouvrir les alertes et les suites proposées](https://github.com/"+self.p["owner"]+"/"+self.p["control"]+"/blob/"+self.p["state_branch"]+"/"+FOLDER+"GARDIEN.md).\n\nEmpreinte du relevé : "+fingerprint)
        issues=self.api.pages(self.base+"/issues?state=open")
        bot=next((x for x in issues if x.get("title")==title and marker in (x.get("body") or "") and "pull_request" not in x),None)
        if bot:
            if fingerprint not in bot["body"]:
                self.api.request(self.base+"/issues/"+str(bot["number"]),"PATCH",{"body":body})
        else:
            self.api.request(self.base+"/issues","POST",{"title":title,"body":body})

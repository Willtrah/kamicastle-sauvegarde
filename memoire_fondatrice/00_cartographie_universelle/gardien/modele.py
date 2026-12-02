"""Décisions déterministes ; le rapport n’accepte que des codes et des mesures."""
import datetime as dt
import hashlib
import json
import math
import re
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
POLICY = HERE / "politique.json"
HEX = re.compile(r"[0-9a-f]{40}\Z")
NAME = re.compile(r"[A-Za-z0-9._-]{1,100}\Z")
# famille, gravité, observation et action destinée à l’opérateur
RULES = {
    "inventaire": ("Mémoire","inconnu","Inventaire incomplet","Vérifier la sélection de dépôts et les droits de lecture du compte."),
    "visibilite": ("Sécurité","critique","Dépôt privé attendu devenu accessible publiquement","Faire vérifier la visibilité et les publications par le propriétaire."),
    "taille": ("Mémoire","attention","Seuil de préalerte atteint","Préparer la destination des prochains lots."),
    "plein": ("Mémoire","alerte","Seuil de rotation atteint","Consulter le routage et la politique de création."),
    "prevision": ("Mémoire","attention","Seuil prévu dans l’horizon configuré","Vérifier la croissance et réserver le prochain coffre."),
    "archive_absente": ("Mémoire","critique","Partie d’archive absente","Récupérer la copie épinglée et proposer sa restauration sur une branche."),
    "archive_changee": ("Mémoire","critique","Objet, taille ou empreinte d’archive en désaccord","Isoler la copie, comparer au manifeste et préserver l’original."),
    "lecture": ("Couverture","inconnu","Contrôle indisponible ou partiel","Vérifier la permission, la référence et le budget de lecture. Reprendre le lot suivant."),
    "secret": ("Sécurité","critique","Signal de secret exposé","Faire vérifier et révoquer en privé. Consulter la localisation dans le dépôt autorisé."),
    "dependance": ("Sécurité","alerte","Alerte Dependabot ouverte","Examiner l’avis dans GitHub et tester la mise à jour isolément."),
    "permission": ("Sécurité","attention","Permission d’écriture étendue relevée","Examiner le job et limiter les droits aux opérations nécessaires."),
    "publication": ("Sécurité","critique","Chemin privé dans une surface de publication","Revoir le changement et les règles de copie avant toute publication."),
    "sensible": ("Sécurité","attention","Modification d’une zone protégée en revue","Faire relire la modification, son périmètre et le plan de retour."),
    "catalogue": ("Sécurité","critique","Catalogue absent ou sous le plancher de conservation","Comparer à la sauvegarde référencée et préparer une restauration isolée."),
    "doublon": ("Propreté","info","Groupes de fichiers identiques","Vérifier les usages avant tout regroupement."),
    "branche": ("Propreté","info","Branche inactive candidate à la conservation","Vérifier le dernier commit et les PR, puis indexer les idées réutilisables."),
    "lien": ("Propreté","attention","Cible de lien interne absente","Retrouver la révision source et corriger le lien en revue."),
    "prototype": ("Propreté","info","Prototype candidat encore sans entrée dans l’Arsenal","Relire le prototype et ajouter sa provenance s’il est réutilisable."),
    "non_indexe": ("Propreté","info","Ressource candidate sans entrée de cartographie","Vérifier les index du secteur puis ajouter le chemin pertinent."),
    "temporaire": ("Propreté","info","Fichiers temporaires potentiels versionnés","Vérifier leur valeur historique et proposer un classement."),
    "conflit": ("Continuité","attention","Deux PR touchent le même fichier pour la même base","Faire coordonner les responsables avant intégration."),
    "contradiction": ("Continuité","attention","Le Livre et le journal portent des états différents","Comparer les deux sources et proposer un alignement documenté."),
    "blocage": ("Continuité","attention","Mission avec obstacle consigné","Transmettre la prochaine action au responsable du déblocage."),
    "oublie": ("Continuité","attention","Mission ouverte sans actualisation récente","Vérifier le dernier checkpoint et la responsabilité."),
    "passation": ("Continuité","attention","Passation incomplète ou à réconcilier","Renseigner responsable, environnement, destinataire ou prochaine action."),
    "checkpoint": ("Continuité","attention","Transmission sans checkpoint accepté","Relire la boîte, vérifier la révision et consigner le lot."),
    "preuve": ("Continuité","alerte","Livraison annoncée sans preuve confirmée","Retrouver le commit ou la PR, puis vérifier l’objet à la révision annoncée."),
    "derive": ("Continuité","attention","Document de suivi ou preuve devenue obsolète","Réconcilier le document avec l’état observé sur GitHub."),
    "coffre": ("Mémoire","critique","Coffre enregistré manquant ou identité modifiée","Suspendre le routage et réconcilier le registre avec le propriétaire."),
    "vues": ("Continuité","attention","Vue générée différente de sa source","Préparer la PR de régénération du Bureau."),
}

def read(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))

def json_text(x):
    return json.dumps(x,ensure_ascii=False,indent=2,sort_keys=True,allow_nan=False)+"\n"

def key(*parts):
    return hashlib.sha256("\0".join(map(str,parts)).encode()).hexdigest()[:16]

def day(date):
    return dt.date.fromisoformat(date)

def check_policy(p):
    c = p["capacity"]
    if not (0 < c["warn_kib"] < c["rollover_kib"] and 1 <= c["max_vaults"] <= 10
            and 1 <= c["cooldown_days"] <= 365 and 1 <= c["forecast_days"] <= 365):
        raise ValueError("Politique de capacité invalide")
    if p["owner_type"] not in ("User","Organization") or not NAME.fullmatch(p["owner"]):
        raise ValueError("Propriétaire invalide")
    if not all(NAME.fullmatch(v) for v in [p["control"],p["primary_vault"],c["prefix"],*p["required"]]):
        raise ValueError("Nom de dépôt invalide")
    if p["state_branch"] != "gardien/registre":
        raise ValueError("Branche de registre invalide")
    return p

def sample(history, stamp, size, cap):
    today = day(stamp)
    series = {d:n for d,n in history if 0 < (today-day(d)).days <= 90}
    series[stamp] = size
    points = sorted(series.items())[-64:]
    eta = None
    if len(points)>1:
        before,old = points[0]
        delta = size-old
        if delta>0 and size<cap:
            eta = math.ceil((cap-size)*(today-day(before)).days/delta)
    return points,eta

def target(p, ledger, repos):
    """Le dernier coffre enregistré reste la seule destination courante."""
    active = ledger["vaults"][-1] if ledger["vaults"] else None
    name = active["name"] if active else p["primary_vault"]
    item = repos.get(name)
    if not item or item.get("private") is not True or item.get("archived") is not False:
        return None
    if active and item.get("id") != active["id"]:
        return None
    return name

class Report:
    def __init__(self, p, stamp, old=None):
        day(stamp)
        self.p, self.stamp = check_policy(p),stamp
        self.old = old or {}
        self.alerts, self.coverage, self.repos = {},{},{}
        self.measures = {}
        self.catalogue_sources = {}
        self.locations = {}  # usage en mémoire, jamais sérialisé par finish()

    def alert(self, code, repo, scope="", count=1):
        if code not in RULES or type(count) is not int or count < 1:
            raise ValueError("Signal invalide")
        uid = key(code,repo,scope)
        self.alerts[uid] = {"id":uid,"code":code,"repo":repo,"count":count}
        hint=re.match(r"^(mission [0-9]{3,6}|PR [0-9]+)(?: |$)",scope)
        if hint:
            self.alerts[uid]["hint"]=hint[1]
        if code=="lecture" and re.fullmatch(r"[A-Za-zÀ-ÿ0-9_/-]{1,65}",scope):
            self.alerts[uid]["hint"]=scope.replace("_"," ")
        self.locations[uid] = scope

    def covered(self, repo, control, status, checked=0, total=None):
        if status not in ("verifie","partiel","indisponible","non_execute"):
            raise ValueError("Couverture invalide")
        self.coverage.setdefault(repo,{})[control] = {"status":status,"checked":checked,"total":total}
        if status in ("partiel","indisponible"):
            self.alert("lecture",repo,control)

    def capacity(self,n,item):
        size=item["size"]
        if type(size) is not int or size<0:
            self.covered(n,"capacité","indisponible")
            return
        c=self.p["capacity"]
        series,eta=sample(self.old.get("repos",{}).get(n,{}).get("samples",[]),self.stamp,size,c["rollover_kib"])
        self.repos[n]={"size_kib":size,"samples":series,"days_to_threshold":eta,"private":item["private"],"archived":item["archived"]}
        self.covered(n,"capacité","verifie",1,1)
        if size>=c["rollover_kib"]:
            self.alert("plein",n)
        elif size>=c["warn_kib"]:
            self.alert("taille",n)
        if eta is not None and eta<=c["forecast_days"]:
            self.alert("prevision",n)
        if n in self.p["required"] and not item["private"]:
            self.alert("visibilite",n)

    def finish(self, ledger, inventory, origin):
        previous={a["id"]:a for a in self.old.get("alerts",[])}
        alerts=sorted(self.alerts.values(),key=lambda a:(a["repo"],a["code"],a["id"]))
        journal=list(self.old.get("journal",[]))
        # Un écart absent d'un relevé incomplet n'est jamais déclaré résolu.
        for a in alerts:
            if a["id"] not in previous:
                journal.append({"date":self.stamp,"event":"signal_observe","id":a["id"],"code":a["code"],"repo":a["repo"]})
        for uid,a in previous.items():
            if uid not in self.alerts:
                journal.append({"date":self.stamp,"event":"non_reobserve","id":uid,"code":a["code"],"repo":a["repo"]})
        counts=Counter(RULES[a["code"]][1] for a in alerts)
        destination=target(self.p,ledger,inventory)
        if destination and inventory[destination]["size"]>=self.p["capacity"]["rollover_kib"]:
            destination=None
        return {"schema":1,"date":self.stamp,"source":origin,"repos":self.repos,"coverage":self.coverage,
                "catalogue_sources":self.catalogue_sources,"measurements":self.measures,"alerts":alerts,"journal":journal[-240:],"counts":dict(counts),
                "route":destination,"inventory_count":len(inventory),"vaults":len(ledger["vaults"]),
                "pending":bool(ledger["pending"]),"threshold_kib":self.p["capacity"]["rollover_kib"]}

"""Rendu déterministe de la table, du portail mobile GitHub et de leurs liens."""
from html import escape
import json
import re
from urllib.parse import quote

from nexus import HERE, STATES, BOOK_BRANCH, BUREAU_BRANCH, QUEUE, ORIGIN, url, need

BASE = "https://github.com/" + ORIGIN
BOOK_URL = BASE + "/tree/" + BOOK_BRANCH + "/instructions/google"
CAPS = {"disponible":"Disponible", "en_cours":"En cours", "bloquee":"Bloquée", "terminee":"Terminée"}


def h(s):
    return escape(str(s), quote=True)


def md(s):
    return re.sub(r"([\\\[\]()*_#|])", r"\\\1", str(s).replace("<","&lt;").replace(">","&gt;").replace("\n"," "))


def link(href, label):
    return f'<a href="{h(href)}" rel="noreferrer">{h(label)}</a>'


def anchor(href, label):
    return f"[{md(label)}]({href})"


def lines(items):
    return "<ul>" + "".join("<li>"+item+"</li>" for item in items) + "</ul>"


def resource_branch(s):
    return "https://github.com/" + s["repo"] + "/tree/" + quote(s["branch"],safe="/")


def revision_links(s):
    return link(resource_branch(s), s["branch"]) + " · " + link(url(s),s["sha"][:10])


def history_lines(m):
    items = []
    for e in reversed(m["history"]):
        detail = [h(e["at"].replace("T"," ")[:19]+" UTC"), h(e["actor"]), h(STATES[e["status"]])]
        body = [" · ".join(detail), "Responsable · "+h(e["assignee"] or "à attribuer"), "Environnement · "+h(e["environment"]), h(e["next"])]
        if e["handoff"]:
            body.append("Relais demandé à "+h(e["handoff"]))
        if e["blocker"]:
            body.append("Blocage · "+h(e["blocker"]))
        if e["result"]:
            body.append(h(e["result"]))
        if e["branch"]:
            body.append(revision_links(e["branch"]))
        body.extend(link(p["url"], "PR · "+p["sha"][:10] if p["kind"]=="pull" else "Preuve · "+p["sha"][:10]) for p in e["proofs"])
        items.append("<br>".join(body))
    return lines(items) if items else ""


def mission_card(m, assets, resources):
    ident, status = m["id"], m["status"]
    name = m["assignee"] or (m["team"]+" · à attribuer")
    source = m["source"]
    def rlink(k):
        return link(resources[k]["url"], resources[k]["title"])
    instructions = "<ol>"+"".join("<li>"+h(s)+"</li>" for s in m["instructions"])+"</ol>"
    proof = [rlink(k) for k in m["evidence"]]
    proof += [link(p["url"], "Preuve "+p["kind"]+" · "+p["sha"][:10]) for e in m["history"] for p in e["proofs"]]
    refs = [revision_links(assets["sources"][k]) for k in m["refs"]]
    refs += [link(p["url"],p["label"])+" · "+h(p["sha"][:10]) for p in m["prs"]]
    refs += [revision_links(e["branch"]) for e in m["history"] if e["branch"]]
    context = "".join(f'<a class="resource-chip" href="#r-{h(k)}">{h(resources[k]["title"])}</a>' for k in m["resources"])
    journal = (rlink(m["status_source"]) if m["status_source"] else link(source["url"],"Fiche du Livre"))
    detail = f'''
      <div class="detail-grid"><section><h3>Prochaine action</h3><p>{h(m["next"])}</p>'''
    if m["handoff"]:
        detail += '<p class="meta">Passation · '+h(m["handoff"])+'</p>'
    if m["blocker"]:
        detail += '<p class="block-note"><strong>Blocage</strong> '+h(m["blocker"])+'</p>'
    detail += f'''</section><section><h3>Responsabilité</h3><p>{h(name)}</p><p class="meta">{h(m["environment"] or "Environnement à préciser")}</p></section></div>
      <section><h3>Instructions</h3>{instructions}{link(source["url"],"Lire les instructions complètes sur GitHub")}</section>
      <section><h3>Résultat et preuves</h3><p>{h(m["result"] or "Aucun résultat consigné pour cette mission.")}</p>{lines(proof) if proof else ""}</section>
      <section><h3>Branches, commits et PR</h3>{lines(refs) if refs else '<p class="meta">Aucune référence de livraison associée.</p>'}</section>
      <section><h3>État des sources</h3><p>Au relevé du Livre · {h(m["book_state"])}</p><p>{h(m["journal"])}</p>{journal}</section>
      <section><h3>Arsenal de la mission</h3><div class="chip-list">{context or '<p class="meta">Aucune ressource rattachée.</p>'}</div></section>'''
    if m["history"]:
        detail += '<section><h3>Journal des passations</h3>'+history_lines(m)+'</section>'
    detail += f'<button type="button" class="brass js-only" data-update="{h(ident)}">Préparer une mise à jour</button>'
    qualifier = '<span class="qualifier">'+h(m["qualifier"])+'</span>' if m["qualifier"] else ""
    return f'''<details class="mission" id="m-{h(ident)}" data-id="{h(ident)}" data-state="{h(status)}" data-priority="{h(m["priority"])}" data-owner="{h(name)}" data-blocked="{int(bool(m["blocker"]) or status=="bloquee")}" data-query="{h(" ".join([ident,m["title"],name,m["scope"],m["next"]]))}">
    <summary><span class="idcol"><span class="mission-id">M / {h(ident)}</span><span class="priority {'p0' if m["priority"]=='P0' else ''}">{h(m["priority"])}</span></span>
    <span class="mission-body"><span class="mission-title">{h(m["title"])}</span><span class="owner">{h(name)}</span></span>
    <span class="state-col"><span class="badge {h(status)}">{h(CAPS[status])}</span>{qualifier}</span><span class="toggle" aria-hidden="true"></span></summary>
    <div class="mission-detail"><p class="scope">{h(m["scope"])}</p>{detail}</div></details>'''


def resource_card(r, assets, missions):
    s = assets["sources"][r["ref"]]
    ties = [f'<a href="#m-{h(m["id"])}">{h(m["id"])} · {h(m["title"])}</a>' for m in missions if r["id"] in m["resources"]]
    relation = {"identical":"Révision de main","behind":"Déjà dans main au relevé","diverged":"Branche divergente de main au relevé","ahead":"Branche en avance sur main au relevé"}[s["relation"]]
    return f'''<article class="asset" id="r-{h(r["id"])}" data-kind="{h(r["kind"])}" data-missions="{h(" ".join(m["id"] for m in missions if r["id"] in m["resources"]))}" data-query="{h(" ".join([r["id"],r["title"],r["path"],r["use"],s["branch"],*r["tags"]]))}" tabindex="-1">
    <div class="asset-top"><span class="asset-kind">{h(r["kind"])}</span><span class="asset-repo">{h(s["repo"].split("/")[-1])}</span></div>
    <h3>{link(r["url"],r["title"])}</h3><p>{h(r["use"])}</p>
    <details class="asset-meta"><summary>Provenance et missions</summary><code>{h(r["path"])}</code><p>{revision_links(s)}</p><p>{h(relation)}</p><p class="meta">{h(", ".join(r["tags"]))}</p>{'<div class="chip-list">'+"".join(ties)+'</div>' if ties else ""}</details></article>'''


def native(assets, missions, pending, resources):
    out = ["# Bureau des missions du Nexus","",f"{len(missions)} missions · {len(resources)} ressources · relevé GitHub du {assets['checked']}.",
           "",f"[Livre vivant]({BOOK_URL}) · [Gardien et alertes](gardien/GARDIEN.md) · [Cartographie](CARTOGRAPHIE.md) · [Transmissions](../../instructions/google/transmissions) · [Passation Hydrogen](HYDROGEN.md) · [Interface interactive à télécharger](Bureau_du_Nexus.html)","",
           "| Mission | Priorité | État du dernier journal | Responsable |","| --- | --- | --- | --- |"]
    for m in missions:
        out.append(f"| [{m['id']} · {md(m['title'])}](#mission-{m['id']}) | {m['priority']} | {STATES[m['status']]} | {md(m['assignee'] or m['team']+' · à attribuer')} |")
    for m in missions:
        out.extend(["",f"## Mission {m['id']}","",f"**{md(m['title'])}** · {md(m['qualifier'] or STATES[m['status']])}","",md(m["scope"]),"",f"**Prochaine action**  \n{md(m['next'])}"])
        if m["blocker"]: out.extend(["",f"**Blocage**  \n{md(m['blocker'])}"])
        if m["handoff"]: out.extend(["",f"**Passation**  \n{md(m['handoff'])}"])
        out.extend(["",md(m["result"] or "Aucun résultat consigné."),"",md(m["journal"])])
        refs = [anchor(m["source"]["url"],"Instructions complètes"),anchor("../../"+m["source"]["path"],"Fiche et checkpoints sur cette branche")]
        if m["status_source"]: refs.append(anchor(resources[m["status_source"]]["url"],"Source du statut au relevé"))
        refs += [anchor(resources[k]["url"], resources[k]["title"]) for k in m["evidence"]]
        refs += [anchor(p["url"],p["label"]) for p in m["prs"]]
        for k in m["refs"]:
            s = assets["sources"][k]
            refs.extend([anchor(resource_branch(s),s["branch"]), anchor(url(s),s["sha"][:10])])
        for e in m["history"]:
            if e["branch"]: refs.append(anchor(url(e["branch"]),e["branch"]["branch"]))
            refs.extend(anchor(p["url"],"Preuve "+p["sha"][:10]) for p in e["proofs"])
        out.extend([""," · ".join(refs),"","**Arsenal**  \n"+" · ".join(anchor(resources[k]["url"],resources[k]["title"]) for k in m["resources"])])
    if pending: out.extend(["","## Fiches en attente d’indexation","",", ".join(p["id"] for p in pending)])
    return "\n".join(out)+"\n"


def atlas(assets, resources):
    groups = {}
    for r in resources.values():
        groups.setdefault(r["kind"], []).append(r)
    sections = ["# Cartographie universelle du Nexus","",
                f"{len(resources)} chemins vérifiés à leur révision Git le {assets['checked']}. Chaque entrée ouvre le fichier ou le répertoire inspecté. Les journaux de mission portent les résultats d’exécution.","",
                "[Revenir aux missions](BUREAU.md) · [Destination des sauvegardes et santé des coffres](gardien/GARDIEN.md) · [Registre des coffres](gardien/coffres.json) · [Données pour les agents](arsenal.json)",""]
    for kind, entries in groups.items():
        sections.extend(["## "+kind,"","| Ressource | Quand l’ouvrir | Branche · révision |","| --- | --- | --- |"])
        for r in entries:
            source = assets["sources"][r["ref"]]
            branch = anchor(resource_branch(source),source["branch"])
            sha = anchor(url(source),source["sha"][:10])
            sections.append("| "+anchor(r["url"],r["title"])+" | "+md(r["use"])+" | "+branch+" · "+sha+" |")
        sections.append("")
    return "\n".join(sections)


def guardian_panel():
    import sys
    folder=HERE/"gardien"
    if str(folder) not in sys.path:
        sys.path.insert(0,str(folder))
    from vue import html
    path=folder/"etat.json"
    return html(json.loads(path.read_text())) if path.exists() else html(None)


def products(assets, missions, pending, resources):
    need(len(resources) == len(assets["resources"]), "Identifiants Arsenal dupliqués")
    for m in missions:
        need(all(k in resources for k in m["resources"]+m["evidence"]), "Ressource de mission inconnue")
    template = (HERE / "interface.html").read_text()
    update_data = [{k:m[k] for k in ("id","title","priority","status","assignee","next","blocker","revision")} for m in missions]
    def opts(values):
        return "".join(f'<option value="{h(v)}">{h(v)}</option>' for v in sorted(set(values)))
    focus = next((m for m in missions if m["status"]!="terminee"), None)
    if focus:
        focal = '<div class="focus-label">Prochaine action · '+h(focus["priority"])+'</div><a class="focus-title" href="#m-'+h(focus["id"])+'">'+h(focus["title"])+'</a><p>'+h(focus["next"])+'</p>'
    else:
        focal = '<div class="focus-label">Prochaine action</div><p>Toutes les missions indexées sont terminées.</p>'
    counts = {"toutes":len(missions),**{s:sum(m["status"]==s for m in missions) for s in STATES},
              "blocage":sum(bool(m["blocker"]) or m["status"]=="bloquee" for m in missions)}
    chips = "".join(f'<button type="button" class="stat" data-filter="{s}" aria-pressed="{"true" if s=="toutes" else "false"}">{t} <b>{counts[s]}</b></button>' for s,t in [("toutes","Toutes"),("disponible","Disponibles"),("en_cours","En cours"),("blocage","Avec blocage"),("terminee","Terminées")])
    date = assets["checked"].split("-")
    values = {"INBOX":BASE+"/tree/"+BUREAU_BRANCH+"/"+QUEUE,"UPLOAD":BASE+"/upload/"+BUREAU_BRANCH+"/"+QUEUE,"GUARDIAN":guardian_panel(),"BOOK":BOOK_URL,"FOCUS":focal,"DATE":assets["checked"],"DATEFR":f"{date[2]}.{date[1]}.{date[0]}","COUNT":str(len(missions)),"TOTAL":str(len(resources)),
              "FILTERS":chips, "OWNERS":opts(m["assignee"] or m["team"]+" · à attribuer" for m in missions),"KINDS":opts(r["kind"] for r in resources.values()),
              "TARGETS":"".join(f'<option value="{h(m["id"])}">{h(m["id"]+" · "+m["title"])}</option>' for m in missions),
              "ASSETOPTIONS":"".join(f'<option value="{h(r["id"])}">{h(r["title"])}</option>' for r in resources.values()),
              "CARDS":"\n".join(mission_card(m,assets,resources) for m in missions),
              "ASSETS":"\n".join(resource_card(r,assets,missions) for r in resources.values()),
              "PENDING":"<p>Fiches en attente d’indexation · "+h(", ".join(v["id"] for v in pending))+"</p>" if pending else "",
              "DATA":json.dumps(update_data,ensure_ascii=False,separators=(",",":")).replace("<","\\u003c").replace(">","\\u003e").replace("&","\\u0026")}
    html = re.sub(r"@@([A-Z]+)@@",lambda m:values[m[1]],template)
    return {"BUREAU.md":native(assets,missions,pending,resources),"Bureau_du_Nexus.html":html,"CARTOGRAPHIE.md":atlas(assets,resources)}


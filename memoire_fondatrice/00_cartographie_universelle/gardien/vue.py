"""Vues publiques au sein du dépôt privé : codes, compteurs, identifiants opaques."""
from html import escape
from pathlib import Path
from urllib.parse import quote
from modele import HERE, RULES, read

LABELS={"critique":"Critique","alerte":"Alerte","attention":"À examiner","inconnu":"Couverture","info":"Repère"}
CHECK={"verifie":"Contrôlé","partiel":"Partiel","indisponible":"Accès indisponible","non_execute":"Non exécuté"}
EVENT={"signal_observe":"Signal ouvert","non_reobserve":"Non revu dans ce relevé"}
LIVE="https://github.com/Willtrah/kamicastle-sauvegarde/blob/gardien/registre/memoire_fondatrice/00_cartographie_universelle/gardien/"
SOURCE="https://github.com/Willtrah/kamicastle-sauvegarde/tree/feat/genesis-x-gardien-nexus/memoire_fondatrice/00_cartographie_universelle/gardien"

def coverage(s):
    for repo,checks in sorted(s["coverage"].items()):
        for name,c in sorted(checks.items()):
            num=str(c["checked"])+(("/"+str(c["total"])) if c["total"] is not None else "")
            yield repo,name,CHECK[c["status"]],num

def catalogs(s):
    for n,src in sorted(s.get("catalogue_sources",{}).items()):
        count=s["measurements"]["catalogue/"+n]
        yield n,count,src["minimum"],"https://github.com/Willtrah/"+n+"/blob/"+src["commit"]+"/"+quote(src["path"],safe="/")


def sorted_alerts(s):
    rank={k:i for i,k in enumerate(LABELS)}
    return sorted(s["alerts"],key=lambda a:(rank[RULES[a["code"]][1]],a["repo"],a["code"],a["id"]))

def title(a):
    val=RULES[a["code"]][2]
    return val+(" · "+a["hint"] if a.get("hint") else "")

def html(s):
    if not s:
        return '<h2 id="heading-g" tabindex="-1">Gardien du Nexus</h2><p>En attente du premier relevé.</p>'
    h=lambda x:escape(str(x),quote=True)
    total=len(s["alerts"])
    crit=s["counts"].get("critique",0)
    source="Relevé initial GitHub" if s["source"]=="connecteur_github" else "Relevé de surveillance"
    route=s["route"] or "Décision du propriétaire requise"
    method='<p class="meta">Les relevés suivants sont accessibles sur la branche <code>gardien/registre</code> une fois la veille activée.</p>' if s["source"]=="connecteur_github" else '<p><a href="'+LIVE+'GARDIEN.md">Ouvrir le registre opérationnel</a></p>'
    out=[f'<header class="g-hero"><span class="g-eye" aria-hidden="true"></span><div><h2 id="heading-g" tabindex="-1">Gardien du Nexus</h2><p>{h(source)} · <time>{h(s["date"])}</time></p></div></header>',
         '<div class="g-stats"><div><strong>'+str(s["inventory_count"])+'</strong>Dépôts visibles</div><div><strong>'+str(crit)+'</strong>Alertes critiques</div><div><strong>'+str(s["vaults"])+'</strong>Coffres ouverts par le Gardien</div></div>',
         '<h3>Où sauvegarder le prochain lot</h3><p class="g-route">'+h(route)+'</p>'+method,
         '<h3>Capacité des dépôts</h3><div class="g-capacity">']
    for name,row in sorted(s["repos"].items()):
        mib=row["size_kib"]/1024
        eta=row["days_to_threshold"]
        desc="Deux dates de mesure sont nécessaires pour estimer la croissance." if len(row["samples"])<2 else ("Projection · "+str(eta)+" jours." if eta is not None else "Pas de projection de franchissement sur cette série.")
        out.append(f'<article><b>{h(name)}</b><p>{mib:.1f} Mio · seuil {s["threshold_kib"]/1024:g} Mio</p><progress max="{s["threshold_kib"]}" value="{min(row["size_kib"],s["threshold_kib"])}" aria-label="Capacité utilisée par rapport au seuil"></progress><p class="meta">{h(desc)}</p></article>')
    out+=['</div><h3>Catalogue des offres</h3><ul>'+''.join(f'<li><a href="{h(link)}">{h(n)}</a> · {count} offres, plancher {limit}</li>' for n,count,limit,link in catalogs(s))+'</ul>',f'<details class="g-box" open><summary>Alertes et corrections proposées · {total}</summary>',
          '<div class="g-controls js-only"><label>Afficher <select id="g-filter"><option value="">Tous les signaux</option>'+''.join('<option value="'+k+'">'+v+'</option>' for k,v in LABELS.items())+'</select></label><span id="g-visible" role="status"></span></div>']
    for a in sorted_alerts(s):
        family,severity,_,fix=RULES[a["code"]]
        out.append(f'<article class="g-alert" data-level="{severity}"><span class="g-level">{LABELS[severity]} · {h(family)}</span><strong>{h(title(a))}</strong><p>{h(fix)}</p><small>{h(a["repo"])} · {a["count"]} · <code>{h(a["id"])}</code></small></article>')
    out+=['</details><details class="g-box"><summary>Couverture des contrôles</summary><ul>'+''.join('<li><b>'+h(name.replace("_"," "))+'</b> · '+h(repo)+' · '+h(status)+' ('+num+')</li>' for repo,name,status,num in coverage(s))+'</ul></details>',
          '<details class="g-box"><summary>Registre des interventions</summary><ul>'+''.join('<li>'+h(e["date"])+' · '+EVENT[e["event"]]+' · '+h(RULES[e["code"]][2])+' · <code>'+h(e["id"])+'</code></li>' for e in reversed(s["journal"]))+'</ul></details>',
          '<p class="meta">Taille Git indiquée par GitHub. Les quotas LFS, Actions et Releases sont suivis séparément par GitHub. Les liens externes et les fichiers binaires hors manifeste dépassent la couverture de ce relevé.</p>']
    return "\n".join(out)

def markdown(s):
    out=["# Registre du Gardien du Nexus","",f"Relevé du {s['date']} · {s['inventory_count']} dépôts visibles · {len(s['alerts'])} signaux · {s['vaults']} coffres créés par le Gardien.","",
         "## Destination pour la prochaine sauvegarde","",s["route"] or "À déterminer par le propriétaire.","","## Capacité observée","","| Dépôt | Mesure Git | Projection jusqu’au seuil |","| --- | ---: | --- |"]
    for n,r in sorted(s["repos"].items()):
        eta=r["days_to_threshold"]
        out.append(f"| {n} | {r['size_kib']/1024:.1f} Mio | "+(str(eta)+" jours" if eta is not None else "Indéterminée")+" |")
    out+=["","## Catalogue des offres",""]+[f"- [{n}]({u}) · {count} offres observées, plancher de conservation {floor}." for n,count,floor,u in catalogs(s)]
    out+=["",f"Seuil opérationnel configuré · {s['threshold_kib']/1024:g} Mio. Sources volumineuses externes, Releases et LFS ont des compteurs distincts.","","## Alertes et suite attendue",""]
    for a in sorted_alerts(s):
        fam,sev,_,fix=RULES[a["code"]]
        out.append(f"- **{LABELS[sev]} · {title(a)}** — {a['repo']}, {a['count']} occurrence(s). {fix} · "+chr(96)+a["id"]+chr(96))
    out+=["","## Couverture","","| Dépôt | Contrôle | État | Comptés |","| --- | --- | --- | ---: |"]
    out+=["| "+" | ".join(x)+" |" for x in coverage(s)]
    out+=["","## Interventions récentes",""]
    for e in reversed(s["journal"]):
        out.append(f"- {e['date']} · {EVENT[e['event']]} · {RULES[e['code']][2]} · {e['repo']} · "+chr(96)+e["id"]+chr(96))
    out+=["","[État JSON](etat.json) · [Registre des coffres](coffres.json) · [Mode d’emploi]("+SOURCE+")",""]
    return "\n".join(out)

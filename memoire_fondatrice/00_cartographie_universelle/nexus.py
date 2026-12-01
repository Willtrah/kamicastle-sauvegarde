#!/usr/bin/env python3
"""Bureau du Nexus. Python standard, Git pour écrire, gh facultatif pour attester."""
import argparse
import contextlib
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unicodedata
from urllib.parse import quote, unquote, urlsplit

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
BOOK = ROOT / "instructions" / "google"
ORIGIN = "Willtrah/kamicastle-sauvegarde"
SITE = "Willtrah/kamicastle-site"
BOOK_BRANCH = "docs/livre-missions-google"
BASE_GIT = "https://github.com/" + ORIGIN
BUREAU_BRANCH = "feat/genesis-x-bureau-nexus"
QUEUE = "instructions/google/transmissions"
STATES = {"disponible": "Disponible", "en_cours": "En cours", "bloquee": "Bloquée", "terminee": "Terminée"}
PRIORITIES = ("P0", "P1", "P2", "P3")
HEX = r"[0-9a-f]{40}"
MARK = "\n\n<!-- nexus:event:v1 -->\n"
META = "\n\n<!-- nexus:mission:v1 -->\n"
END = "\n<!-- /nexus -->\n"
FENCE = chr(96) * 3
NUMBERED = re.compile(r"^([0-9]{3,6})_[^/]+\.md$")
PRIVATE = re.compile(r"-----BEGIN .*PRIVATE KEY|github_pat_|gh[pousr]_[A-Za-z0-9]{15,}|sk-(?:or-|proj-)?[A-Za-z0-9_-]{16,}|AKIA[A-Z0-9]{16}|Bearer\s+\S{8,}|(?:password|passwd|secret|token|mot de passe|api[_ -]?key)\s*[:=]\s*\S+|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|https?://[^/\s]+:[^/\s]+@", re.I)


def need(ok, message):
    if not ok:
        raise ValueError(message)


def encode(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False)


def dump(value):
    return json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False)


def git_blob(data):
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()


def revision(value):
    return hashlib.sha256(encode(value).encode()).hexdigest()


def norm(s):
    return "".join(c for c in unicodedata.normalize("NFKD", s.casefold()) if not unicodedata.combining(c))


def call(argv, cwd=ROOT):
    try:
        p = subprocess.run(argv, cwd=cwd, capture_output=True, text=True, timeout=60)
    except (OSError, subprocess.TimeoutExpired) as e:
        raise ValueError(f"{argv[0]} indisponible ou délai dépassé") from e
    need(p.returncode == 0, f"{argv[0]} n’a pas confirmé le chemin, la branche ou l’accès demandé")
    return p.stdout.strip()


def gh(repo, path):
    return json.loads(call(["gh", "api", f"repos/{repo}/{path}"]))


def valid_id(s):
    need(isinstance(s, str) and re.fullmatch(r"[0-9]{3,6}", s), "Identifiant numérique attendu (3 à 6 chiffres)")
    return s


def note(s, limit=1200, required=True):
    need(isinstance(s, str) and len(s) <= limit and (s.strip() or not required), "Champ vide ou trop long")
    need(not any(ord(c) < 32 and c != "\n" for c in s) and not PRIVATE.search(s), "Champ privé ou caractère de contrôle détecté. Retirer toute donnée personnelle ou de connexion.")
    return s.strip()


def alias(s):
    s = note(s, 64)
    need(re.fullmatch(r"[\w][\w .·-]{0,63}", s), "Pseudonyme d’intelligence attendu")
    return s


def safe_path(s):
    need(isinstance(s, str) and 0 < len(s) <= 650 and chr(92) not in s and not any(ord(c)<32 for c in s), "Chemin relatif Git attendu")
    need(all(part not in ("",".","..",".git") for part in s.split("/")), "Composant de chemin Git invalide")
    return s


def branch_name(s):
    s = note(s, 160)
    need(re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._/-]*", s) and not any(x in s for x in ("..", "//", "@{")) and not s.endswith(("/", ".", ".lock")), "Nom de branche invalide")
    return s


def url(ref, path=None, kind="blob"):
    prefix = "https://github.com/" + ref["repo"]
    return f"{prefix}/{kind}/{ref['sha']}/{quote(path, safe='/')}" if path else f"{prefix}/commit/{ref['sha']}"


def links(assets):
    return {r["id"]: dict(r, url=url(assets["sources"][r["ref"]], r["path"], r["type"])) for r in assets["resources"]}


def wrapped(obj):
    # Escaping angle brackets and backticks keeps agent text inside the JSON fence.
    rendered = dump(obj).replace("<", "\\u003c").replace(">", "\\u003e").replace(chr(96), "\\u0060")
    return FENCE + "json\n" + rendered + "\n" + FENCE + END


def unwrap(chunk):
    start, stop = FENCE + "json\n", "\n" + FENCE + END
    need(chunk.startswith(start) and chunk.endswith(stop), "Journal incomplet ou modifié hors protocole")
    obj = json.loads(chunk[len(start):-len(stop)])
    need(isinstance(obj, dict), "Objet JSON attendu")
    return obj


def apply_event(m, e):
    need(e.get("schema") == 1 and e.get("kind") == "update" and e.get("id") == m["id"], "Checkpoint incompatible")
    need(e["previous"] == m["checkpoint"] and e.get("expected") == revision([e["basis"],e["previous"]]), "Journal divergent. Reprendre depuis Git.")
    need(e.get("status") in STATES and re.fullmatch(r"[a-f0-9]{64}", e["basis"]), "État ou révision de base invalide")
    alias(e["actor"])
    if e["assignee"]:
        alias(e["assignee"])
    else:
        need(e["status"]=="disponible", "Responsable requis pour la mission active")
    note(e["environment"],140)
    note(e["next"])
    if e["handoff"]:
        alias(e["handoff"])
    for key in ("result","blocker"):
        if e[key]:
            note(e[key])
    need(e["status"] != "bloquee" or e["blocker"], "Checkpoint bloqué sans motif")
    receipts = e["proofs"]
    need(isinstance(receipts,list) and (not e["result"] or receipts), "Résultat sans preuve")
    for item in receipts:
        _, kind, ref, _ = proof_parts(item["url"])
        need(kind == item["kind"] and re.fullmatch(HEX,item["sha"]) and (kind=="pull" or ref==item["sha"]), "Preuve de journal incohérente")
    need(e["status"]!="terminee" or (e["result"] and not e["blocker"] and any(p["kind"] in ("blob","commit") for p in receipts)), "Clôture sans résultat démontré")
    if e["branch"]:
        ref = e["branch"]
        need(ref["repo"] in (ORIGIN,SITE) and re.fullmatch(HEX,ref["sha"]), "Référence de branche invalide")
        branch_name(ref["branch"])
    need(dt.datetime.fromisoformat(e["at"]).tzinfo is not None, "Date de checkpoint invalide")
    m.update(status=e["status"], next=e["next"], blocker=e.get("blocker"), assignee=e["assignee"], environment=e["environment"], qualifier=None)
    if e["result"]:
        m["result"] = e["result"]
    if e.get("handoff"):
        m["handoff"] = e["handoff"]
    elif m["handoff"] and norm(e["actor"])==norm(m["handoff"]):
        m["handoff"] = None
    m["history"].append(e)
    m["checkpoint"] = revision(e)
    m["revision"] = revision([m["base_revision"],m["checkpoint"]])


def initial(meta, path):
    ident = meta["id"]
    link = f"https://github.com/{ORIGIN}/blob/{meta['branch']}/instructions/google/{path.name}"
    source = {"path":"instructions/google/"+path.name, "url":link}
    if meta.get("source_sha"):
        need(re.fullmatch(HEX,meta["source_sha"]), "Révision de consigne invalide")
        source.update(sha=meta["source_sha"], blob=meta["source_blob"], url=f"{BASE_GIT}/blob/{meta['source_sha']}/{source['path']}")
    return dict(id=ident, title=meta["title"], priority=meta["priority"], team=meta["team"], assignee=meta["assignee"], status=meta.get("status","disponible"), scope=meta["scope"], instructions=meta["instructions"], next=meta["next"], resources=meta["resources"], source=source, book_state=STATES[meta.get("status","disponible")], status_source=None, refs=[], prs=[], evidence=[], environment=None, blocker=meta.get("blocker"), result=None, qualifier=None, handoff=None, journal="Mission enregistrée dans le Livre via le Bureau.")


def records():
    assets = json.loads((HERE / "arsenal.json").read_text())
    seeds = json.loads((HERE / "missions.json").read_text())["missions"]
    known = {m["id"]: m for m in seeds}
    indexed, pending, seen = [], [], set()
    for path in sorted(BOOK.glob("*.md")):
        x = NUMBERED.fullmatch(path.name)
        if not x:
            continue
        ident = x[1]
        need(ident not in seen and not path.is_symlink(), "Identifiant dupliqué ou chemin indirect dans le Livre")
        seen.add(ident)
        parts = path.read_bytes().decode("utf-8").split(MARK)
        raw = parts[0]
        if ident in known:
            m = known[ident]
            need(path.name == Path(m["source"]["path"]).name, "Chemin de mission modifié. Réconcilier la source.")
            m["stale"] = git_blob(raw.encode()) != m["source"]["blob"]
        elif META in raw:
            meta = unwrap(raw.split(META, 1)[1])
            need(meta.get("id") == ident, "Identifiant de fiche incohérent")
            m = initial(meta, path)
            m["creation_request"] = meta.get("request")
            m["stale"] = bool(meta.get("source_blob") and git_blob(raw.split(META,1)[0].encode()) != meta["source_blob"])
        else:
            pending.append(dict(id=ident, path=str(path.relative_to(ROOT))))
            continue
        m["base_revision"] = revision(dict(m,stale=False))
        m["checkpoint"] = None
        m["revision"] = revision([m["base_revision"],None])
        m["history"] = []
        for part in parts[1:]:
            apply_event(m, unwrap(part))
        indexed.append(m)
    need(set(known) <= seen, "Une fiche du Livre est absente du checkout")
    return assets, sorted(indexed, key=lambda m: (m["priority"], m["id"])), pending


def checked_branch():
    branch = branch_name(call(["git", "symbolic-ref", "--short", "HEAD"]))
    need(branch not in ("main", "master", BOOK_BRANCH), "Créer d’abord une branche de travail dédiée")
    return branch


def local_clone(options, repo):
    path = options.memory if repo == ORIGIN else options.site
    if not path:
        return None
    remote = call(["git", "remote", "get-url", "origin"], cwd=path)
    forms = {f"https://github.com/{repo}", f"git@github.com:{repo}", f"ssh://git@github.com/{repo}"}
    need(remote.removesuffix(".git") in forms, "Le clone de preuve doit porter l’origin GitHub attendu")
    return path


def proof_parts(value):
    p = urlsplit(note(value, 700))
    need(p.scheme == "https" and p.netloc == "github.com" and not p.query and not p.fragment, "Lien GitHub canonique attendu")
    bits = p.path.strip("/").split("/")
    repo = "/".join(bits[:2])
    need(repo in (ORIGIN, SITE) and len(bits) >= 4, "Référence hors des deux dépôts du Nexus")
    kind, ref = bits[2:4]
    if kind == "pull" and len(bits) == 4 and re.fullmatch(r"[1-9]\d*", ref):
        return repo, kind, ref, None
    need(kind in ("blob", "commit") and re.fullmatch(HEX, ref), "Preuve immuable attendue (fichier ou commit à 40 caractères, ou PR)")
    if kind == "commit":
        need(len(bits) == 4, "Lien de commit invalide")
    path = safe_path(unquote("/".join(bits[4:]))) if kind == "blob" else None
    return repo, kind, ref, path


def verify_proof(value, options):
    repo, kind, ref, path = proof_parts(value)
    if kind == "pull":
        pr = gh(repo, "pulls/"+ref)
        need(str(pr["number"]) == ref and pr["base"]["repo"]["full_name"] == repo, "PR non confirmée")
        return {"url":value, "kind":kind, "sha":pr["head"]["sha"], "state":"merged" if pr["merged_at"] else pr["state"]}
    clone = local_clone(options, repo)
    if clone:
        need(call(["git","cat-file","-t", ref], cwd=clone) == "commit", "Commit introuvable")
        need(call(["git","for-each-ref","--format=%(refname)","--contains",ref,"refs/remotes/origin/"],cwd=clone), "Le commit doit appartenir à une branche distante récupérée")
        if path:
            need(call(["git","cat-file","-t", f"{ref}:{path}"], cwd=clone) == "blob", "Fichier de preuve introuvable")
    elif path:
        entry = gh(repo, "contents/"+quote(path, safe="/")+"?ref="+ref)
        need(isinstance(entry,dict) and entry["type"] == "file", "Fichier de preuve introuvable")
    else:
        need(gh(repo,"git/commits/"+ref)["sha"] == ref, "Commit non confirmé")
    return {"url":value,"kind":kind,"sha":ref}


def verify_branch(value, options):
    repo, sep, branch = value.partition("@")
    need(sep and repo in (ORIGIN,SITE), "Branche attendue au format Willtrah/dépôt@branche")
    branch = branch_name(branch)
    clone = local_clone(options,repo)
    if clone:
        sha = call(["git","rev-parse","--verify","refs/remotes/origin/"+branch+"^{commit}"],cwd=clone)
    else:
        sha = gh(repo,"git/ref/heads/"+quote(branch,safe="/"))["object"]["sha"]
    need(re.fullmatch(HEX,sha), "Branche non confirmée")
    return {"repo":repo,"branch":branch,"sha":sha}


@contextlib.contextmanager
def lock():
    # Keep locks outside versioned paths, including with linked git worktrees.
    folder = Path(call(["git","rev-parse","--absolute-git-dir"]))
    p = folder / "nexus-bureau.lock"
    try:
        fd = os.open(p, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
    except FileExistsError as e:
        raise ValueError("Écriture en cours. Vérifier le verrou Git avant de réessayer.") from e
    try:
        os.close(fd)
        yield
    finally:
        p.unlink()


def write(path, content):
    path = Path(path)
    with tempfile.NamedTemporaryFile(dir=path.parent, mode="w", encoding="utf-8", newline="\n", delete=False) as f:
        tmp = Path(f.name)
        try:
            f.write(content)
            f.flush()
            os.fsync(f.fileno())
        except BaseException:
            tmp.unlink(missing_ok=True)
            raise
    try:
        tmp.chmod(path.stat().st_mode & 0o777 if path.exists() else 0o644)
        os.replace(tmp, path)
    finally:
        tmp.unlink(missing_ok=True)


def apply(d, args):
    branch = checked_branch()
    need(isinstance(d,dict) and d.get("schema") == 1, "Version de brouillon inconnue")
    ident = valid_id(d.get("id"))
    with lock():
        assets, missions, pending = records()
        ids = {m["id"]:m for m in missions}
        if d.get("kind") in ("create","index"):
            adopting = d["kind"] == "index"
            awaiting = {item["id"]:ROOT/item["path"] for item in pending}
            need(ident not in ids and (ident in awaiting) == adopting, "Identifiant déjà enregistré ou fiche à indexer introuvable")
            keys = {"schema","kind","id","title","scope","instructions","priority","team","assignee","next","resources"}
            if adopting:
                keys.update(("source_blob","status","blocker"))
            need(not set(d)-keys, "Champ de création inconnu")
            title, scope = note(d["title"],100), note(d["scope"],400)
            need("\n" not in title and not re.search(r"[<>\[\]#\x60]",title), "Titre sur une ligne, sans balisage")
            steps, rs = d["instructions"], d["resources"]
            need(isinstance(steps,list) and 1 <= len(steps) <= 25, "Une à 25 instructions attendues")
            need(isinstance(rs,list) and len(rs) <= 50 and all(isinstance(k,str) and k in links(assets) for k in rs), "Identifiant Arsenal inconnu")
            need(d["priority"] in PRIORITIES, "Priorité inconnue")
            meta = dict(id=ident,title=title,priority=d["priority"],scope=scope,instructions=[note(s,2500) for s in steps],resources=list(dict.fromkeys(rs)),next=note(d["next"]),team=alias(d["team"]),assignee=alias(d["assignee"]) if d.get("assignee") else None,branch=branch)
            meta["request"] = revision(d)
            path = awaiting[ident] if adopting else BOOK / (ident + "_MISSION.md")
            original = "# "+ident+" — "+title
            if adopting:
                original = path.read_bytes().decode("utf-8")
                blob = git_blob(original.encode())
                source_path = str(path.relative_to(ROOT))
                need(d["source_blob"] == blob, "La consigne à indexer a changé")
                sha = call(["git","rev-parse","HEAD"])
                need(call(["git","rev-parse",sha+":"+source_path]) == blob, "Enregistrer d’abord la consigne originale dans Git")
                state = d["status"]
                need(state in ("disponible","en_cours","bloquee"), "Une clôture s’enregistre par un checkpoint avec preuve")
                blocker = note(d.get("blocker") or "",required=False)
                need(state!="bloquee" or blocker, "Motif requis pour un blocage")
                meta.update(source_sha=sha,source_blob=blob,status=state,blocker=blocker or None)
            write(path, original+META+wrapped(meta))
            return str(path.relative_to(ROOT))
        need(d.get("kind") == "update" and ident in ids, "Mission inconnue ou brouillon incompatible")
        allowed = {"schema","kind","id","expected","status","actor","environment","assignee","next","result","blocker","handoff","proofs","branch"}
        need(not set(d)-allowed, "Champ de suivi inconnu")
        m = ids[ident]
        need(not m["stale"] and d["expected"] == m["revision"], "La fiche a changé. Relire la mission et refaire le brouillon.")
        state = d["status"]
        need(state in STATES, "Statut inconnu")
        actor = alias(d["actor"])
        owner = alias(d["assignee"]) if d.get("assignee") else (None if state=="disponible" else m["assignee"] or actor)
        result = note(d.get("result","") or "", required=False)
        blocker = note(d.get("blocker","") or "", required=False)
        need(state != "bloquee" or blocker, "Une mission bloquée exige un motif")
        need(state != "terminee" or (result and not blocker), "Une clôture exige un résultat et la levée du blocage")
        urls = d.get("proofs",[])
        need(isinstance(urls,list) and len(urls)<=12, "Liste de preuves invalide")
        need(not result or urls, "Tout nouveau résultat exige une preuve GitHub")
        proofs = [verify_proof(u,args) for u in dict.fromkeys(urls)]
        need(state != "terminee" or any(p["kind"] in ("blob","commit") for p in proofs), "Clôture : lier au moins un fichier ou commit immuable vérifié")
        e = dict(schema=1,kind="update",id=ident,expected=m["revision"],basis=m["base_revision"],previous=m["checkpoint"],request=revision(d),status=state,actor=actor,environment=note(d["environment"],140),assignee=owner,next=note(d["next"]),result=result or None,blocker=blocker or None,handoff=alias(d["handoff"]) if d.get("handoff") else None,proofs=proofs,branch=verify_branch(d["branch"],args) if d.get("branch") else None,at=dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"))
        path = ROOT / m["source"]["path"]
        write(path,path.read_bytes().decode("utf-8")+MARK+wrapped(e))
        return str(path.relative_to(ROOT))


def inbox(missions, pending, ref=None, agent=None):
    known = {m["id"]:m for m in missions}
    unindexed = {m["id"] for m in pending}
    consumed = {e.get("request") for m in missions for e in m["history"]}
    consumed.update(m.get("creation_request") for m in missions)
    entries = []
    folder = ROOT / QUEUE
    if ref:
        branch_name(ref)
        tree = call(["git","rev-parse","--verify","--end-of-options",ref+"^{tree}"])
        listing = call(["git","ls-tree","-r","--name-only",tree,"--",QUEUE])
        names = [name for name in listing.splitlines() if name.endswith(".json")]
    else:
        names = sorted(str(path.relative_to(ROOT)) for path in folder.glob("*.json"))
    for name in names:
        if not re.fullmatch(QUEUE+r"/[A-Za-z0-9._-]+[.]json",name):
            continue
        item = {"file":name,"state":"invalide"}
        try:
            if ref:
                obj = tree+":"+name
                need(int(call(["git","cat-file","-s",obj])) <= 100000,"Taille")
                raw = call(["git","show",obj])
            else:
                path = ROOT/name
                need(not path.is_symlink() and path.stat().st_size <= 100000,"Taille")
                raw = path.read_text()
            d = json.loads(raw)
            need(isinstance(d,dict) and d.get("schema")==1 and d.get("kind") in ("create","update","index"),"Format")
            ident = valid_id(d.get("id"))
            recipient = d.get("handoff") or d.get("assignee") or d.get("team") or d.get("actor")
            if recipient:
                alias(recipient)
            need(not PRIVATE.search(encode(d)),"Donnée privée")
            current = known.get(ident)
            if revision(d) in consumed:
                state = "consigne"
            elif d["kind"] == "update":
                state = "a_traiter" if current and not current["stale"] and current["revision"]==d.get("expected") else "a_reprendre"
            else:
                available = not current and ((ident in unindexed) == (d["kind"] == "index"))
                state = "a_traiter" if available else "a_reprendre"
            item.update(id=ident,kind=d["kind"],recipient=recipient,state=state)
        except (ValueError,TypeError,KeyError,OSError):
            pass
        if not agent or norm(agent) in norm(item.get("recipient") or ""):
            entries.append(item)
    return entries


def remote_audit(assets, missions):
    changes, trees = [], {}
    for key,s in assets["sources"].items():
        repo,sha = s["repo"],s["sha"]
        current = gh(repo,"git/ref/heads/"+quote(s["branch"],safe="/"))["object"]["sha"]
        if current != sha:
            changes.append({"source":key,"status":"branche_avancee","expected":sha,"actual":current})
        snapshot = gh(repo,"git/trees/"+sha+"?recursive=1")
        need(not snapshot["truncated"], "Arbre distant tronqué pour "+key)
        trees[key] = {v["path"]:(v["type"],v["sha"]) for v in snapshot["tree"]}
    for r in assets["resources"]:
        if trees[r["ref"]].get(r["path"]) != (r["type"], r["object"]):
            changes.append({"resource":r["id"],"status":"objet_non_confirme"})
    baseline = {p["url"]:(p["sha"],"merged" if "fusionnée" in p["label"] else "open" if "ouverte" in p["label"] else "closed") for m in missions for p in m["prs"]}
    for m in missions:
        for e in m["history"]:
            for item in e["proofs"]:
                if item["kind"] == "pull":
                    baseline[item["url"]] = (item["sha"],item["state"])
                else:
                    verify_proof(item["url"],argparse.Namespace(memory=None,site=None))
    for address, expected in baseline.items():
        repo, _, number, _ = proof_parts(address)
        data = gh(repo,"pulls/"+number)
        actual = (data["head"]["sha"], "merged" if data["merged_at"] else data["state"])
        if actual != expected:
            changes.append({"pr":address,"status":"pr_modifiee","actual":actual})
    return changes


def cli():
    p = argparse.ArgumentParser(description=__doc__)
    cmd = p.add_subparsers(dest="cmd", required=True)
    ls = cmd.add_parser("list",help="Filtrer les missions, leurs responsables et les relais")
    ls.add_argument("--status", choices=STATES)
    ls.add_argument("--agent")
    ls.add_argument("--blocked",action="store_true")
    show = cmd.add_parser("show",help="Lire une fiche avec preuves, journal et ressources")
    show.add_argument("id")
    ar = cmd.add_parser("search",help="Chercher dans les ressources épinglées")
    ar.add_argument("query",nargs="?",default="")
    ar.add_argument("--mission")
    ar.add_argument("--kind")
    ch = cmd.add_parser("check",help="Contrôler la cohérence du Bureau et de ses vues")
    ch.add_argument("--remote",action="store_true")
    di = cmd.add_parser("discover",help="Détecter les fiches numérotées nouvelles")
    di.add_argument("--remote",action="store_true")
    dr = cmd.add_parser("draft",help="Préparer un brouillon de checkpoint")
    dr.add_argument("id")
    dr.add_argument("--actor",required=True)
    dr.add_argument("--environment",required=True)
    dr.add_argument("--status",choices=STATES,required=True)
    dr.add_argument("--next",required=True)
    dr.add_argument("--assignee")
    dr.add_argument("--blocker")
    dr.add_argument("--result")
    dr.add_argument("--handoff")
    dr.add_argument("--proof",action="append",default=[])
    dr.add_argument("--branch")
    cmd.add_parser("build",help="Régénérer les vues humaines")
    do = cmd.add_parser("apply",help="Appliquer un brouillon dans la fiche de la branche courante")
    do.add_argument("file",help="Fichier JSON ou - pour stdin")
    do.add_argument("--memory",type=Path)
    do.add_argument("--site",type=Path)
    def creation_args(nw):
        nw.add_argument("id")
        nw.add_argument("--title",required=True)
        nw.add_argument("--priority",choices=PRIORITIES,required=True)
        nw.add_argument("--team",required=True)
        nw.add_argument("--assignee")
        nw.add_argument("--scope",required=True)
        nw.add_argument("--instruction",action="append",required=True)
        nw.add_argument("--next",required=True)
        nw.add_argument("--resource",action="append",default=[])
    creation_args(cmd.add_parser("new",help="Préparer une nouvelle mission"))
    adopt = cmd.add_parser("index",help="Rattacher au Bureau une fiche Markdown existante")
    creation_args(adopt)
    adopt.add_argument("--status", choices=("disponible","en_cours","bloquee"), required=True)
    adopt.add_argument("--blocker")
    inbox_cmd = cmd.add_parser("inbox",help="Lire les brouillons transmis sur GitHub ou dans le checkout")
    inbox_cmd.add_argument("--ref",help="Référence Git récupérée, par exemple origin/"+BUREAU_BRANCH)
    inbox_cmd.add_argument("--agent",help="Destinataire du brouillon")
    a = p.parse_args()
    assets, missions, pending = records()
    resources = links(assets)
    by_id = {m["id"]:m for m in missions}
    def mission(ident):
        need(ident in by_id, "Mission à indexer ou inconnue")
        return by_id[ident]
    if a.cmd == "list":
        out = [{k:m[k] for k in ("id","title","priority","team","assignee","status","blocker","next","revision","stale")} for m in missions if (not a.status or a.status==m["status"]) and (not a.agent or norm(a.agent) in norm(" ".join(filter(None,[m["team"],m["assignee"],m["handoff"]])))) and (not a.blocked or m["blocker"] or m["status"]=="bloquee")]
    elif a.cmd == "show":
        m = mission(a.id)
        out = dict(m, arsenal=[resources[k] for k in m["resources"]], refs_detail=[assets["sources"][k] for k in m["refs"]], evidence_detail=[resources[k] for k in m["evidence"]])
    elif a.cmd == "search":
        keys = mission(a.mission)["resources"] if a.mission else resources
        words = norm(a.query).split()
        out = [dict(resources[k],source=assets["sources"][resources[k]["ref"]]) for k in keys if (not a.kind or norm(a.kind)==norm(resources[k]["kind"])) and all(w in norm(" ".join([resources[k]["title"],resources[k]["use"],resources[k]["path"],*resources[k]["tags"]])) for w in words)]
    elif a.cmd == "apply":
        if a.file=="-":
            data = sys.stdin.read(100001)
        else:
            with Path(a.file).open(encoding="utf-8") as incoming:
                data = incoming.read(100001)
        need(len(data)<=100000, "Brouillon trop volumineux")
        out = {"file":apply(json.loads(data),a),"next":"python3 nexus.py build"}
    elif a.cmd == "draft":
        m = mission(a.id)
        out = dict(schema=1,kind="update",id=m["id"],expected=m["revision"],actor=a.actor,environment=a.environment,status=a.status,assignee=a.assignee or m["assignee"] or (a.actor if a.status!="disponible" else None),next=a.next,blocker=a.blocker if a.blocker is not None else m["blocker"],result=a.result,handoff=a.handoff,proofs=a.proof,branch=a.branch)
    elif a.cmd in ("new","index"):
        out = dict(schema=1,kind="create",id=valid_id(a.id),title=a.title,priority=a.priority,team=a.team,assignee=a.assignee,scope=a.scope,instructions=a.instruction,next=a.next,resources=a.resource)
        if a.cmd == "index":
            target = next((ROOT/item["path"] for item in pending if item["id"]==a.id),None)
            need(target,"Fiche à indexer introuvable")
            out.update(kind="index",source_blob=git_blob(target.read_bytes()),status=a.status,blocker=a.blocker)
    elif a.cmd == "inbox":
        out = inbox(missions,pending,a.ref,a.agent)
    elif a.cmd == "discover":
        out = {"a_indexer":pending}
        if a.remote:
            files = gh(ORIGIN,"contents/instructions/google?ref="+quote(BOOK_BRANCH,safe=""))
            remote = {x["name"]:x["sha"] for x in files if x["type"]=="file" and NUMBERED.fullmatch(x["name"])}
            out["sur_la_branche_du_livre"] = [{"path":"instructions/google/"+name,"blob":sha,"dans_le_checkout":(BOOK/name).is_file()} for name,sha in sorted(remote.items())]
    else:
        from bureau import products
        pages = products(assets,missions,pending,resources)
        stale = [m["id"] for m in missions if m["stale"]]
        if a.cmd == "build":
            need(not stale,"Consignes modifiées à réconcilier avant génération : "+", ".join(stale))
            for name, body in pages.items():
                write(HERE/name, body)
            out = {"pages":list(pages),"missions":len(missions),"ressources":len(resources),"a_indexer":pending}
        else:
            differences = remote_audit(assets,missions) if a.remote else []
            outdated = [name for name,body in pages.items() if not (HERE/name).is_file() or (HERE/name).read_bytes()!=body.encode()]
            out = {"missions":len(missions),"ressources":len(resources),"consignes_modifiees":stale,"a_indexer":pending,"vues_a_regenerer":outdated,"controle_distant":a.remote,"ecarts_distants":differences}
            print(dump(out))
            return int(bool(stale or pending or outdated or differences))
    print(dump(out))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(cli())
    except (ValueError, KeyError, TypeError, OSError) as exc:
        sys.exit("Nexus · "+str(exc))


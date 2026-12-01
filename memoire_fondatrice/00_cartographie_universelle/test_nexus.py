"""Régressions du protocole. Tous les checkpoints de test restent dans un dépôt temporaire."""
from html.parser import HTMLParser
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

import nexus


class Anchors(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.local = []
        self.external_scripts = []

    def handle_starttag(self, name, attrs):
        values = dict(attrs)
        if "id" in values:
            self.ids.append(values["id"])
        target = values.get("href", "")
        if name == "a" and target.startswith("#"):
            self.local.append(target[1:])
        if name == "script" and "src" in values:
            self.external_scripts.append(values["src"])


class Protocol(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.sector = self.root / "memoire_fondatrice" / nexus.HERE.name
        shutil.copytree(nexus.HERE, self.sector, ignore=shutil.ignore_patterns("__pycache__"))
        self.book = self.root / "instructions" / "google"
        shutil.copytree(nexus.BOOK, self.book)
        self.git("init", "-b", "essais/bureau")
        self.git("config", "user.name", "Nexus Tests")
        self.git("config", "user.email", "test.invalid")
        self.git("remote", "add", "origin", "https://github.com/"+nexus.ORIGIN+".git")
        self.git("add", ".")
        self.git("commit", "-m", "Données isolées de vérification")
        self.base = self.git("rev-parse","HEAD")
        # Simulates a fetched remote branch without making any network request.
        self.git("update-ref","refs/remotes/origin/fixture",self.base)

    def git(self, *args):
        return subprocess.check_output(["git",*args],cwd=self.root,stderr=subprocess.DEVNULL,text=True).strip()

    def run_cli(self, *args, data=None, ok=True):
        p = subprocess.run([sys.executable,str(self.sector/"nexus.py"),*args],cwd=self.root,
                           input=json.dumps(data,ensure_ascii=False) if data is not None else None,
                           capture_output=True,text=True)
        if ok:
            self.assertEqual(p.returncode,0,p.stderr)
            return json.loads(p.stdout)
        self.assertNotEqual(p.returncode,0)
        return p.stderr or p.stdout

    def new(self):
        d = self.run_cli("new","999","--priority","P2","--title","Fiche de test","--team","Nexus",
                         "--scope","Contrôler le cycle local","--instruction","Vérifier la fiche temporaire.",
                         "--next","Lire la fiche","--resource","sdk")
        return self.run_cli("apply","-",data=d)

    def update(self, state="en_cours"):
        return self.run_cli("draft","999","--actor","Hydrogen","--environment","Test local",
                            "--status",state,"--next","Examiner le checkpoint")

    def test_mobile_links_and_search(self):
        self.run_cli("build")
        self.run_cli("check")
        for term in ("Liquid Glass","liquid glass"):
            self.assertIn("chapitre-xi",[r["id"] for r in self.run_cli("search",term,"--mission","002")])
        p = Anchors()
        p.feed((self.sector/"Bureau_du_Nexus.html").read_text())
        self.assertEqual(len(p.ids),len(set(p.ids)))
        self.assertEqual(set(p.local)-set(p.ids),set())
        self.assertFalse(p.external_scripts)
        self.assertEqual(self.run_cli("show","003")["book_state"],"À faire")

    def test_two_agents_and_recipient(self):
        self.new()
        first = self.update()
        second = dict(first,actor="Autre agent")
        first["handoff"] = "Relais"
        self.run_cli("apply","-",data=first)
        self.run_cli("apply","-",data=second,ok=False)
        self.assertIn("999",[m["id"] for m in self.run_cli("list","--agent","Relais")])
        d = dict(self.update(),actor="Relais",assignee="Relais")
        self.run_cli("apply","-",data=d)
        m = self.run_cli("show","999")
        self.assertIsNone(m["handoff"])
        self.assertEqual(m["assignee"],"Relais")
        self.assertEqual(len(m["history"]),2)
        self.run_cli("build")
        self.run_cli("check")

    def test_blocker_and_immutable_proof(self):
        self.new()
        blocked = self.update("bloquee")
        self.run_cli("apply","-",data=blocked,ok=False)
        blocked["blocker"] = "Revue attendue"
        self.run_cli("apply","-",data=blocked)
        self.assertIn("999",[m["id"] for m in self.run_cli("list","--blocked")])
        finish = dict(self.update("terminee"),result="Contrôle local consigné",blocker="")
        self.run_cli("apply","-",data=finish,ok=False)
        prefix = "https://github.com/"+nexus.ORIGIN
        finish["proofs"]=[prefix+"/blob/"+self.base+"/absent.md"]
        self.run_cli("apply","-","--memory",str(self.root),data=finish,ok=False)
        self.git("commit","--allow-empty","-m","Commit local hors de la branche récupérée")
        finish["proofs"]=[prefix+"/commit/"+self.git("rev-parse","HEAD")]
        self.run_cli("apply","-","--memory",str(self.root),data=finish,ok=False)
        finish["proofs"]=[prefix+"/blob/"+self.base+"/instructions/google/README.md"]
        finish["branch"]=nexus.ORIGIN+"@fixture"
        self.run_cli("apply","-","--memory",str(self.root),data=finish)
        m = self.run_cli("show","999")
        self.assertEqual(m["history"][-1]["proofs"][0]["sha"],self.base)
        self.assertEqual(m["history"][-1]["branch"]["sha"],self.base)
        self.assertEqual(m["status"],"terminee")

    def test_index_external_markdown_without_overwriting(self):
        path = self.book / "998_EXTERNE.md"
        original = b"# Fiche temporaire\nUne consigne issue du Livre."
        path.write_bytes(original)
        self.git("add",str(path))
        self.git("commit","-m","Consigne de test")
        self.assertEqual(self.run_cli("discover")["a_indexer"][0]["id"],"998")
        draft = self.run_cli("index","998","--priority","P2","--status","disponible","--title","Fiche externe",
                             "--team","Nexus","--scope","Indexer le texte","--instruction","Relire la source","--next","Revue")
        self.run_cli("apply","-",data=draft)
        self.assertTrue(path.read_bytes().startswith(original))
        self.assertEqual(self.run_cli("show","998")["source"]["blob"],nexus.git_blob(original))
        self.assertFalse(self.run_cli("discover")["a_indexer"])

    def test_github_inbox_and_acknowledgement(self):
        self.new()
        d = dict(self.update(),handoff="Hydrogen")
        queue = self.book / "transmissions"
        queue.mkdir(exist_ok=True)
        incoming = queue / "nexus-999-local.json"
        incoming.write_text(json.dumps(d))
        (queue/"invalide.json").write_text("{}")
        self.git("add",str(queue))
        self.git("commit","-m","Brouillons de test")
        self.assertIn("invalide",[v["state"] for v in self.run_cli("inbox")])
        scoped = ("inbox","--ref","HEAD","--agent","Hydrogen")
        self.assertEqual(self.run_cli(*scoped)[0]["state"],"a_traiter")
        self.run_cli("apply","-",data=d)
        self.assertEqual(self.run_cli(*scoped)[0]["state"],"consigne")
        incoming.write_text(json.dumps(dict(d,next="Autre proposition")))
        self.assertEqual(self.run_cli("inbox","--agent","Hydrogen")[0]["state"],"a_reprendre")

    def test_stale_source_private_field_and_protected_branch(self):
        self.new()
        d = dict(self.update(),next="token="+"x"*20)
        self.run_cli("apply","-",data=d,ok=False)
        path = next(self.book.glob("001_*"))
        path.write_bytes(path.read_bytes()+b"\nRevision externe")
        self.assertTrue(self.run_cli("show","001")["stale"])
        self.run_cli("build",ok=False)
        self.git("switch","-c","main")
        self.run_cli("apply","-",data=self.update(),ok=False)

if __name__ == "__main__":
    unittest.main()


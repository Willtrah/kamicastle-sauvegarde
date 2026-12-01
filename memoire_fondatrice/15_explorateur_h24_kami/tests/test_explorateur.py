#!/usr/bin/env python3
"""Tests unitaires hors-ligne pour Mission 004 — L'Explorateur H24 KAMI."""
import fcntl
import json
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))

import agent_h24 as h24
import decouverte_autonome as disc
import explorateur as exp
import profil_scoring as ps


class TestProfilScoring(unittest.TestCase):
    def test_3_specialites_et_villes_prioritaires(self):
        r1 = exp.score_offer(
            "Animateur 2D Cut-Out — Toon Boom Harmony",
            "Série TV cut-out puppet animation, Roubaix, CDDU 2 ans d'expérience",
            ville="Roubaix",
            pays="France",
            contrat="CDDU",
        )
        self.assertTrue(r1["pertinent"])
        self.assertTrue(r1["pose_cle"])
        self.assertIn("cut_out_2d", r1["specialites"])
        self.assertEqual(r1["geo"]["compatibilite"], "france_prioritaire")
        self.assertIn("toon boom harmony", r1["logiciels_possedes"])

        r2 = exp.score_offer(
            "Chara Layout & Posing Artist 2D",
            "Character layout, clean-up et rough sur TVPaint à Angoulême",
            ville="Angoulême",
            pays="FR",
        )
        self.assertTrue(r2["pertinent"])
        self.assertIn("layout_posing", r2["specialites"])

        r3 = exp.score_offer(
            "Concepteur Vidéo Mapping / Motion Design",
            "After Effects, TouchDesigner, Resolume et scénographie, Full remote Europe",
            teletravail="total",
            lieu_texte="Remote, Europe",
        )
        self.assertTrue(r3["pertinent"])
        self.assertIn("video_mapping", r3["specialites"])

    def test_faux_amis_et_exclusions_metier(self):
        self.assertFalse(ps.score_offre_profil({"titre": "UV Mapping Artist", "description": "3D texture mapping in Maya"})["pertinent"])
        self.assertFalse(ps.score_offre_profil({"titre": "IC Layout Engineer", "description": "CMOS VLSI analog layout"})["pertinent"])
        self.assertFalse(ps.score_offre_profil({"titre": "Menuisier Poseur H/F", "description": "Chantier"})["pertinent"])
        self.assertFalse(ps.score_offre_profil({"titre": "Senior 3D Character Animator", "description": "Maya 3D"})["pertinent"])
        self.assertFalse(ps.score_offre_profil({"titre": "Software Engineering Manager - 2D Engine", "description": "C++ engine team"})["pertinent"])
        self.assertFalse(ps.score_offre_profil({"titre": "Graphic Designer", "description": "Marketing posters with occasional motion graphics in After Effects and Illustrator", "pays": "FR"})["pertinent"])

    def test_geographie_et_remote(self):
        us_remote = ps.score_offre_profil({
            "titre": "2D Animator — Toon Boom Harmony",
            "description": "Fully remote role, applicants must reside in the US (US only).",
            "teletravail": "total",
            "lieu_texte": "Remote - US",
        })
        self.assertFalse(us_remote["pertinent"])
        self.assertEqual(us_remote["plafond"], "hors_zone_europe")

        wwr_usa_only = ps.score_offre_profil({
            "titre": "Senior Motion & Graphic Designer",
            "description": "After Effects",
            "teletravail": "total",
            "lieu_texte": "USA Only",
        })
        self.assertFalse(wwr_usa_only["pertinent"])
        self.assertEqual(wwr_usa_only["plafond"], "hors_zone_europe")

        uk_ok = ps.score_offre_profil({
            "titre": "2D Character Animator",
            "description": "Harmony & After Effects",
            "pays": "UK",
        })
        self.assertTrue(uk_ok["pertinent"])
        self.assertEqual(uk_ok["geo"]["code_pays"], "GB")

        fr_remote = ps.score_offre_profil({
            "titre": "Motion Designer 2D",
            "description": "After Effects & Illustrator, 100% télétravail possible en France",
            "pays": "FR",
            "teletravail": "total",
        })
        self.assertTrue(fr_remote["pertinent"])
        self.assertEqual(fr_remote["geo"]["compatibilite"], "remote_ouvert_europe")

    def test_experience_et_contrats(self):
        stage = ps.score_offre_profil({
            "titre": "Stagiaire Animation 2D",
            "description": "Stage de fin d'études 6 mois Paris Harmony",
            "ville": "Paris",
            "pays": "FR",
        })
        self.assertFalse(stage["pertinent"])
        self.assertEqual(stage["plafond"], "stage_ou_alternance_hors_cible")

        principal = ps.score_offre_profil({
            "titre": "Principal 2D Animator",
            "description": "Requires 8+ years of experience leading studio teams in Paris.",
            "ville": "Paris",
            "pays": "FR",
        })
        self.assertFalse(principal["pertinent"])
        self.assertEqual(principal["plafond"], "senior_eleve_hors_profil_2_3_ans")


class TestDecouverteAutonome(unittest.TestCase):
    def test_parse_ats_eu_personio_lever_teamtailor(self):
        html = '''
        <a href="https://jobs.eu.lever.co/asobostudio/123">Carrières</a>
        <a href="https://bandainamcomobile.jobs.personio.de/">Jobs</a>
        <a href="https://bespokepixel.teamtailor.com/jobs">Team</a>
        <a href="https://boards.greenhouse.io/newstudio">GH</a>
        <a href="https://ankama.teamtailor.com/jobs/123">Ankama</a>
        '''
        found = exp.discover_ats_links_from_html(html, {"ankama"})
        pairs = {(f["ats"], f["slug"].lower()) for f in found}
        self.assertIn(("lever", "asobostudio"), pairs)
        self.assertIn(("personio", "bandainamcomobile"), pairs)
        self.assertIn(("teamtailor", "bespokepixel"), pairs)
        self.assertIn(("greenhouse", "newstudio"), pairs)
        self.assertNotIn(("teamtailor", "ankama"), pairs)

    def test_extract_career_and_portal_links_by_anchor(self):
        html = '''
        <link rel="alternate" type="application/rss+xml" href="/jobs.rss" />
        <a href="/nous-rejoindre">Nous rejoindre</a>
        <a href="https://linkedin.com/company/test">LinkedIn</a>
        <a href="https://autre-annuaire.example/annuaire-studios">Annuaire Animation</a>
        '''
        res = disc.extract_career_and_portal_links("https://studio.example/", html)
        self.assertIn("https://studio.example/nous-rejoindre", res["career_links"])
        self.assertIn("https://studio.example/jobs.rss", res["rss_links"])
        self.assertIn("https://autre-annuaire.example/annuaire-studios", res["portal_links"])
        self.assertFalse(any("linkedin" in u for u in res["career_links"] + res["portal_links"]))

    def test_load_known_kamicastle_sources(self):
        site = Path("/home/antigravity/Willtrah/kamicastle-site")
        if site.exists():
            k = disc.load_known_kamicastle_sources(site)
            self.assertIn(("teamtailor", "ankama"), k["ats"])
            self.assertGreater(len(k["ats"]), 30)


class TestAdaptateursEtAgentH24(unittest.TestCase):
    def test_extract_jsonld_jobpostings_rich(self):
        html = '''
        <html><head>
        <script type="application/ld+json">
        {
          "@context": "https://schema.org",
          "@graph": [{
            "@type": "JobPosting",
            "title": "2D Cut-Out Animator",
            "datePosted": "2026-12-01",
            "employmentType": "CONTRACTOR",
            "jobLocationType": "TELECOMMUTE",
            "hiringOrganization": {"@type": "Organization", "name": "Studio Test"},
            "jobLocation": {"@type": "Place", "address": {"addressLocality": "Lyon", "addressCountry": "FR"}},
            "url": "https://example.com/jobs/1",
            "description": "<p>Toon Boom Harmony &amp; TVPaint</p>"
          }]
        }
        </script>
        </head><body></body></html>
        '''
        jobs = exp.extract_jsonld_jobpostings(html)
        self.assertEqual(len(jobs), 1)
        self.assertEqual(jobs[0]["titre"], "2D Cut-Out Animator")
        self.assertEqual(jobs[0]["entreprise"], "Studio Test")
        self.assertEqual(jobs[0]["ville"], "Lyon")
        self.assertEqual(jobs[0]["teletravail"], "total")

    def test_adapters_lever_personio_rss(self):
        lever_payload = json.dumps([{
            "id": "abc",
            "text": "2D Animator",
            "categories": {"location": "Bordeaux", "commitment": "CDD"},
            "country": "FR",
            "workplaceType": "hybrid",
            "createdAt": 1764547200000,
            "hostedUrl": "https://jobs.eu.lever.co/asobostudio/abc",
            "descriptionPlain": "Toon Boom Harmony",
        }])
        offs = exp.probe_lever("asobostudio", "https://api.eu.lever.co/v0/postings/asobostudio?mode=json", "auto-lever-asobostudio", lambda u: (200, lever_payload, {}))
        self.assertEqual(len(offs), 1)
        self.assertEqual(offs[0]["ville"], "Bordeaux")
        self.assertEqual(offs[0]["teletravail"], "hybride")

        pers_xml = """<workzag-jobs><position>
            <id>42</id><name>2D Artist</name><subcompany>Studio X</subcompany>
            <office>Barcelona</office><employmentType>permanent</employmentType>
            <createdAt>2026-12-01T10:00:00+00:00</createdAt>
            <jobDescriptions><jobDescription><name>Desc</name><value>&lt;p&gt;Illustrator&lt;/p&gt;</value></jobDescription></jobDescriptions>
        </position></workzag-jobs>"""
        p_offs = exp.probe_personio("studiox", "https://studiox.jobs.personio.de/xml", "auto-personio-studiox", lambda u: (200, pers_xml, {}))
        self.assertEqual(len(p_offs), 1)
        self.assertEqual(p_offs[0]["ville"], "Barcelona")
        self.assertEqual(p_offs[0]["urlOrigine"], "https://studiox.jobs.personio.de/job/42")

        rss_xml = """<rss version="2.0"><channel><title>Studio Pixel</title>
        <item><title>2D Animator</title><link>https://pixel.teamtailor.com/jobs/1</link>
        <guid>1</guid><pubDate>Mon, 01 Dec 2026 10:00:00 +0000</pubDate>
        <description>After Effects &amp; Harmony</description></item></channel></rss>"""
        r_offs = exp.probe_rss("https://pixel.teamtailor.com/jobs.rss", "auto-tt-pixel", "pixel", lambda u: (200, rss_xml, {}))
        self.assertEqual(len(r_offs), 1)
        self.assertEqual(r_offs[0]["entreprise"], "Studio Pixel")

    def test_baseline_and_h24_offline_lock(self):
        site = Path("/home/antigravity/Willtrah/kamicastle-site")
        if site.exists():
            b = exp.load_baseline(site)
            self.assertGreaterEqual(b["main_count"], 99)
            self.assertGreaterEqual(b["pr120_count"], 833)

        with tempfile.TemporaryDirectory() as tmp:
            out_dir = Path(tmp)
            # 1er cycle hors-ligne : doit produire etat_h24.json & nouveautes_diff.json
            d1 = h24.run_h24_cycle(site, out_dir, live=False)
            self.assertEqual(d1["status"], "ok")
            self.assertEqual(d1["cycle_numero"], 1)
            self.assertTrue((out_dir / "etat_h24.json").exists())
            self.assertTrue((out_dir / "nouveautes_diff.json").exists())

            # Test contention verrou non-bloquant
            lock_path = out_dir / "explorateur_h24.lock"
            with lock_path.open("a+", encoding="utf-8") as lf:
                fcntl.flock(lf.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
                try:
                    d_locked = h24.run_h24_cycle(site, out_dir, live=False)
                    self.assertEqual(d_locked["status"], "skipped_locked")
                finally:
                    fcntl.flock(lf.fileno(), fcntl.LOCK_UN)


if __name__ == "__main__":
    unittest.main()

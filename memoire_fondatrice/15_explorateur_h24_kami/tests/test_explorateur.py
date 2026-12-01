#!/usr/bin/env python3
"""Tests unitaires hors-ligne pour Mission 004 — L'Explorateur H24 KAMI."""
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))

import explorateur as exp


class TestExplorateur(unittest.TestCase):
    def test_scoring_3_specialties(self):
        r1 = exp.score_offer("Animateur 2D Cut-Out — Toon Boom Harmony", "Série TV cut-out")
        self.assertTrue(r1["relevant"])
        self.assertIn("cutout_2d", r1["specialties"])

        r2 = exp.score_offer("2D Layout & Posing Artist", "Character layout et clean-up")
        self.assertTrue(r2["relevant"])
        self.assertIn("layout_posing", r2["specialties"])

        r3 = exp.score_offer("Concepteur Vidéo Mapping / TouchDesigner", "Scénographie et Resolume")
        self.assertTrue(r3["relevant"])
        self.assertIn("video_mapping", r3["specialties"])

        r_3d = exp.score_offer("Senior 3D Character Animator", "Maya 3D gameplay")
        self.assertFalse(r_3d["relevant"])

        r_eng = exp.score_offer("Senior Backend Software Engineer", "Kubernetes Go")
        self.assertFalse(r_eng["relevant"])

        r_eng2d = exp.score_offer("Software Engineering Manager - 2D Engine", "C++ engine team")
        self.assertFalse(r_eng2d["relevant"])

    def test_extract_jsonld_jobpostings(self):
        html = '''
        <html><head>
        <script type="application/ld+json">
        {"@context":"https://schema.org","@type":"JobPosting","title":"2D Animator","datePosted":"2026-12-01","hiringOrganization":{"@type":"Organization","name":"Studio Test"},"url":"https://example.com/jobs/1","description":"<p>Toon Boom Harmony cut-out</p>"}
        </script>
        </head><body></body></html>
        '''
        jobs = exp.extract_jsonld_jobpostings(html)
        self.assertEqual(len(jobs), 1)
        self.assertEqual(jobs[0]["titre"], "2D Animator")
        self.assertEqual(jobs[0]["entreprise"], "Studio Test")

    def test_discover_ats_links_excludes_known_teamtailor(self):
        html = '''
        <a href="https://ankama.teamtailor.com/jobs/123">Ankama</a>
        <a href="https://fortiche.teamtailor.com/jobs/456">Fortiche</a>
        <a href="https://boards.greenhouse.io/newstudio">Greenhouse</a>
        <a href="https://jobs.smartrecruiters.com/Ubisoft2/999">SR</a>
        '''
        found = exp.discover_ats_links_from_html(html, {"ankama"})
        slugs = {(f["ats"], f["slug"].lower()) for f in found}
        self.assertNotIn(("teamtailor", "ankama"), slugs)
        self.assertIn(("teamtailor", "fortiche"), slugs)
        self.assertIn(("greenhouse", "newstudio"), slugs)
        self.assertIn(("smartrecruiters", "ubisoft2"), slugs)

    def test_baseline_load_read_only(self):
        site = Path("/home/antigravity/Willtrah/kamicastle-site")
        if site.exists():
            b = exp.load_baseline(site)
            self.assertGreaterEqual(b["main_count"], 99)
            self.assertGreaterEqual(b["pr120_count"], 833)


if __name__ == "__main__":
    unittest.main()

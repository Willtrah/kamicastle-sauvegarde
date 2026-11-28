"""
Planificateur et moteur d'appariement des compétences.
Associe un objectif textuel aux agents optimaux de la ruche.
"""
import os
import json
import re
from typing import List, Dict, Any

class AgentPlanner:
    def __init__(self, agents_dir: str):
        self.agents_dir = agents_dir
        self.agents = []
        self.load_agents()

    def load_agents(self):
        for f in os.listdir(self.agents_dir):
            if f.endswith(".json") and f != "README.md":
                path = os.path.join(self.agents_dir, f)
                with open(path, "r", encoding="utf-8") as fp:
                    self.agents.append(json.load(fp))

    def match_agents_for_mission(self, mission_prompt: str, max_agents: int = 6) -> List[Dict[str, Any]]:
        """Sélectionne les agents les plus qualifiés pour une mission donnée."""
        prompt_lower = mission_prompt.lower()
        scored_agents = []
        
        keywords = {
            "artisan_visuel": ["visuel", "texture", "papier", "decor", "ciel", "image", "asset", "chambre", "emeraude", "origami", "diorama"],
            "ingenieur_3d": ["3d", "three", "three.js", "chateau", "porte", "scene", "shader", "webgl", "godot", "blender", "hirondelle", "allure", "marche", "course", "cinematique", "joystick"],
            "architecte_ui_css": ["coque", "feuille", "css", "layout", "accueil", "interface", "jeton", "couleur"],
            "inventeur_creatif": ["idee", "invention", "concept", "magicien", "poete", "animatrice", "ingenieur", "voix", "dark kami", "planete kami", "speech", "synthese", "dialogue", "tsundere"],
            "critique_arbitre": ["juge", "evaluation", "eblouissement", "utilite", "faisabilite", "critique", "note"],
            "auditeur_qualite": ["recette", "test", "verification", "contre-epreuve", "audit", "controle", "catalogue", "protection", "833", "astrolabe"],
            "extracteur_reels_ocr": ["reel", "instagram", "video", "ocr", "pepite", "skill"],
            "realisateur_ia_video": ["higgsfield", "seedance", "banana", "video", "ia"],
            "cartographe_code": ["code", "ast", "composant", "structure", "veille", "navigation", "offre"]
        }
        
        for agent in self.agents:
            score = 0
            arch = agent.get("archetype", "")
            aid = agent.get("id", "").lower()
            label = agent.get("historical_label", "").lower()
            phase = agent.get("phase", "").lower()
            specialty = agent.get("specialty", "").lower()
            
            # Match direct sur le label ou id
            if label in prompt_lower or any(part in prompt_lower for part in label.split(":") if len(part) > 3):
                score += 10
            if aid in prompt_lower:
                score += 10
            # Match sur la spécialité
            for word in prompt_lower.split():
                if len(word) > 3 and word in specialty:
                    score += 5
            # Match sur mots clés de l'archétype
            for kw in keywords.get(arch, []):
                if kw in prompt_lower:
                    score += 3
            # Match sur la phase
            if phase in prompt_lower:
                score += 4
                
            if score > 0:
                scored_agents.append((score, agent))
                
        scored_agents.sort(key=lambda x: -x[0])
        # Retourne les meilleurs agents distincts par label
        chosen = []
        seen_labels = set()
        for score, agent in scored_agents:
            lbl = agent.get("historical_label")
            if lbl not in seen_labels:
                seen_labels.add(lbl)
                chosen.append(agent)
            if len(chosen) >= max_agents:
                break
                
        return chosen

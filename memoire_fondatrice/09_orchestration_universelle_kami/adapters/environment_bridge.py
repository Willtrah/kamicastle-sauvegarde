"""
Pont d'environnement pour l'Orchestrateur Universel Kami.
Gère les chemins Linux Ubuntu, les dépôts montés et les vérifications de sécurité.
"""
import os
from typing import Dict, Any

class EnvironmentBridge:
    def __init__(self):
        self.workspace_root = "/home/antigravity"
        self.site_repo = os.path.join(self.workspace_root, "Willtrah/kamicastle-site")
        self.sauvegarde_repo = os.path.join(self.workspace_root, "Willtrah/kamicastle-sauvegarde")
        self.scratchpad_dir = os.path.join(self.workspace_root, "kami_orchestrator/scratchpad")
        self.ensure_directories()

    def ensure_directories(self):
        os.makedirs(self.scratchpad_dir, exist_ok=True)
        os.makedirs(os.path.join(self.scratchpad_dir, "captures"), exist_ok=True)
        os.makedirs(os.path.join(self.scratchpad_dir, "notes"), exist_ok=True)
        os.makedirs(os.path.join(self.scratchpad_dir, "checkpoints"), exist_ok=True)

    def resolve_path(self, path: str) -> str:
        """Adapte un chemin Windows historique ou relatif vers le chemin Linux réel."""
        if not path:
            return path
        # Normalisation Windows -> Linux
        p = path.replace("\\", "/")
        p = p.replace("C:/Users/SaidiFamily/Desktop/kamicastle-site", self.site_repo)
        p = p.replace("C:/Users/SaidiFamily/Desktop/kamicastle-sauvegarde", self.sauvegarde_repo)
        if "Armes du site ultime" in p:
            p = os.path.join(self.workspace_root, "recovery_vault/extracted_projets/Armes du site ultime")
        if "scratchpad" in p or "Temp/claude" in p:
            p = self.scratchpad_dir
        return os.path.abspath(p)

    def verify_safety(self, command: str) -> bool:
        """Vérifie qu'une commande shell ne viole pas les règles de préservation."""
        forbidden = [
            "git push", "git reset --hard", "git clean", "rm -rf /", "mkfs"
        ]
        for f in forbidden:
            if f in command:
                raise PermissionError(f"Commande interdite par la loi de préservation : '{command}'")
        return True

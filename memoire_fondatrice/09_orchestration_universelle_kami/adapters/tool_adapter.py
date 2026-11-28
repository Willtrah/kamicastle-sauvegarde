"""
Adaptateur d'outils universel pour l'Orchestrateur Kami.
Fait le lien entre les anciens appels d'outils Claude Code et les capacités Antigravity.
"""
import os
import subprocess
import json
from typing import Dict, Any, List, Optional
from .environment_bridge import EnvironmentBridge

class ToolAdapter:
    def __init__(self, bridge: Optional[EnvironmentBridge] = None):
        self.bridge = bridge or EnvironmentBridge()

    def run_bash(self, command: str, cwd: Optional[str] = None, timeout: int = 60) -> Dict[str, Any]:
        """Exécute une commande shell sécurisée."""
        self.bridge.verify_safety(command)
        work_dir = cwd or self.bridge.site_repo
        try:
            res = subprocess.run(
                command,
                shell=True,
                cwd=work_dir,
                capture_output=True,
                text=True,
                timeout=timeout
            )
            return {
                "exit_code": res.returncode,
                "stdout": res.stdout,
                "stderr": res.stderr,
                "success": res.returncode == 0
            }
        except subprocess.TimeoutExpired:
            return {"exit_code": -1, "stdout": "", "stderr": f"Timeout {timeout}s dépassé", "success": False}
        except Exception as e:
            return {"exit_code": -1, "stdout": "", "stderr": str(e), "success": False}

    def read_file(self, path: str, start_line: Optional[int] = None, end_line: Optional[int] = None) -> str:
        """Lit un fichier de manière sobre avec support de fenêtrage de lignes."""
        resolved = self.bridge.resolve_path(path)
        if not os.path.exists(resolved):
            raise FileNotFoundError(f"Fichier introuvable : {resolved}")
        with open(resolved, "r", encoding="utf-8", errors="replace") as f:
            lines = f.readlines()
        if start_line is not None or end_line is not None:
            s = max(0, (start_line or 1) - 1)
            e = min(len(lines), end_line or len(lines))
            return "".join(lines[s:e])
        return "".join(lines)

    def write_file(self, path: str, content: str) -> str:
        """Écrit un fichier après vérification du chemin."""
        resolved = self.bridge.resolve_path(path)
        os.makedirs(os.path.dirname(resolved), exist_ok=True)
        with open(resolved, "w", encoding="utf-8") as f:
            f.write(content)
        return resolved

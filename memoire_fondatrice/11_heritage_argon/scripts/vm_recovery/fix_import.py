import re

with open("/home/antigravity/kami_orchestrator/run_creative_activation.py", "r", encoding="utf-8") as f:
    content = f.read()

old_import = "from memoire_fondatrice.09_orchestration_universelle_kami.orchestrator.engine import UniversalOrchestrator\nfrom memoire_fondatrice.09_orchestration_universelle_kami.orchestrator.state import MissionState"
new_import = """import importlib
engine_mod = importlib.import_module("memoire_fondatrice.09_orchestration_universelle_kami.orchestrator.engine")
state_mod = importlib.import_module("memoire_fondatrice.09_orchestration_universelle_kami.orchestrator.state")
UniversalOrchestrator = engine_mod.UniversalOrchestrator
MissionState = state_mod.MissionState"""

content = content.replace(old_import, new_import)
with open("/home/antigravity/kami_orchestrator/run_creative_activation.py", "w", encoding="utf-8") as f:
    f.write(content)

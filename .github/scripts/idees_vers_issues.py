"""Nouvelles idées de la boîte à idées (kami_prive/idees.json) → issues GitHub « idée de Kami ».

Une idée déjà transmise porte son repère <!-- idee:ID --> dans le corps d'une issue : elle n'est jamais envoyée deux fois.
Les idées marquées « traitée » dans la chambre sont ignorées. Dix issues au plus par passage (garde-fou).
Usage : python3 idees_vers_issues.py idees.json deja.json
"""
import json
import re
import subprocess
import sys
from datetime import datetime
from zoneinfo import ZoneInfo

MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']


def lire(chemin, defaut):
    try:
        with open(chemin, encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return defaut


def quand(iso):
    try:
        d = datetime.fromisoformat(iso).astimezone(ZoneInfo('Europe/Paris'))
        return f" le {d.day} {MOIS[d.month - 1]} {d.year} à {d:%H:%M}"
    except Exception:
        return ''


def court(texte, n):
    t = ' '.join(texte.split())
    return t if len(t) <= n else t[: n - 1].rstrip() + '…'


idees = lire(sys.argv[1], [])
deja = set()
for issue in lire(sys.argv[2], []):
    deja.update(re.findall(r'<!-- idee:([A-Za-z0-9_-]+) -->', (issue or {}).get('body') or ''))

transmises = 0
for idee in reversed(idees if isinstance(idees, list) else []):  # les plus anciennes d'abord
    if not isinstance(idee, dict):
        continue
    iid = str(idee.get('id') or '')
    texte = str(idee.get('texte') or '').strip()
    if not re.fullmatch(r'[A-Za-z0-9_-]{1,40}', iid) or not texte or idee.get('fait') or iid in deja:
        continue
    source = ', dictée à la voix' if idee.get('source') == 'voix' else ''
    citation = '\n'.join('> ' + ligne if ligne.strip() else '>' for ligne in texte.splitlines())
    corps = (
        f"Déposée dans la boîte à idées de la chambre{quand(str(idee.get('date') or ''))}{source}.\n\n"
        f"{citation}\n\n"
        "Pour la confier à Claude Code, réponds sous cette issue en commençant par « @claude », par exemple : "
        "« @claude fais-le en respectant CLAUDE.md ». Claude prépare une branche et une pull request ; "
        "rien n’est mis en ligne tant que la pull request n’est pas fusionnée.\n\n"
        f"<!-- idee:{iid} -->"
    )
    subprocess.run(['gh', 'issue', 'create', '--title', f"Idée de Kami : {court(texte, 70)}", '--body', corps, '--label', 'idée de Kami'], check=True)
    transmises += 1
    if transmises >= 10:
        break
print(f'{transmises} idée(s) transmise(s).')

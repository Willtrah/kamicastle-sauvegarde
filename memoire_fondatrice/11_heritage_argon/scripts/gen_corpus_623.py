import json

with open('memoire_fondatrice/11_heritage_argon/00_INDEX/BASE_623_REELS_PEPITES_ET_OUTILS.json', encoding='utf-8') as f:
    db = json.load(f)

lines = [
    '# 📚 CORPUS DES 623 REELS INSTAGRAM — SYNTHÈSE EXHAUSTIVE & EXTRACTION DE COMPÉTENCES (ARGON)',
    '',
    '> **Extraction intégrale consolidée par Argon** à partir des 12 lots d’analyse multimodale, des planches de contact, des transcriptions Whisper/OCR (`catalogue.csv`), de l’index des 1 091 enregistrements (`index_enregistrements.csv`) et des journaux de sous-agents (`wf_6be35709-847`, `wf_b3e09533-133`, `wf_a611d28e-aff`).',
    '',
    '## 📊 Bilan Quantitatif du Corpus des 623 Reels',
    f"- **Pépites techniques & créatives extraites** : **{db['statistiques']['total_pepites_visuelles']}**",
    f"- **Moments visuels & mécanismes cinématiques décryptés** : **{db['statistiques']['total_moments_visuels']}**",
    f"- **Outils, dépôts GitHub, MCP & bibliothèques répertoriés (12 lots)** : **{db['statistiques']['total_outils_12_lots']}**",
    f"- **Standout Reels (mises en scène d’exception)** : **{db['statistiques']['total_standout_reels_12_lots']}**",
    f"- **Ressources créateurs reçues et vérifiées (DM Instagram -> GitHub/MIT)** : **{db['statistiques']['total_ressources_dm_recues']}**",
    f"- **Ressources réservées à mot-clé cartographiées** : **{db['statistiques']['total_ressources_reservees']}**",
    '',
    '---',
    '',
    '## 1. 🎁 Les 30 Ressources Créateurs Reçues & Vérifiées (GitHub / MIT / Galeries)',
    '',
    '| Nom | Créateur | URL / Dépôt | Licence | Verdict | Nature & Application KAMI |',
    '|---|---|---|---|---|---|'
]

for r in db['ressources_dm_recues']:
    nom = (r.get('nom') or '').replace('|', '·')
    cr = (r.get('createur') or '').replace('|', '·')
    url = (r.get('url') or '').replace('|', '')
    lic = (r.get('licence') or '').replace('|', '·')
    ver = (r.get('verdict') or '').replace('|', '·')
    desc = f"{r.get('ce_que_c_est','')} → **{r.get('usage_beta','')}**".replace('|', '·').replace('\n', ' ')
    lines.append(f'| **{nom}** | `{cr}` | {url} | `{lic}` | **{ver}** | {desc} |')

lines.extend([
    '',
    '---',
    '',
    '## 2. 💎 Les 193 Pépites Majeures Extraites des Mosaïques Visuelles (Classées par Utilité KAMI & Impact Visuel)',
    '',
    '| Titre / Technique | Type | Auteur | Réels sources | Score (Utile/Wow) | Principe & Fonctionnement | Application KAMI & Joanna |',
    '|---|---|---|---|---|---|---|'
])

sorted_pepites = sorted(db['pepites'], key=lambda x: (-(x.get('utile') or 0), -(x.get('wow') or 0)))
for p in sorted_pepites:
    t = (p.get('titre') or '').replace('|', '·').replace('\n', ' ')
    tp = (p.get('type') or '').replace('|', '·')
    au = (p.get('auteur') or '').replace('|', '·')
    rids = ', '.join((p.get('reel_ids') or [])[:3])
    sc = f"{p.get('utile','?')}/5 · Wow {p.get('wow','?')}/5"
    ce = (p.get('ce_que_ca_fait') or '').replace('|', '·').replace('\n', ' ')
    id_k = (p.get('idee_pour_kami') or '').replace('|', '·').replace('\n', ' ')
    lines.append(f'| **{t}** | `{tp}` | `{au}` | `{rids}` | {sc} | {ce} | {id_k} |')

lines.extend([
    '',
    '---',
    '',
    '## 3. 🎬 Les 150 Moments Visuels & Mécanismes Graphiques Décryptés',
    '',
    '| Réel ID | Auteur | Observation Visuelle & Temporelle | Technique & Pipeline Probable | Transposition KAMI |',
    '|---|---|---|---|---|'
])

for m in db['moments_visuels']:
    rid = (m.get('reel_id') or '').replace('|', '·')
    au = (m.get('auteur') or '').replace('|', '·')
    obs = (m.get('ce_qu_on_voit') or '').replace('|', '·').replace('\n', ' ')
    tech = (m.get('technique_probable') or '').replace('|', '·').replace('\n', ' ')
    pk = (m.get('pour_kami') or '').replace('|', '·').replace('\n', ' ')
    lines.append(f'| `{rid}` | `{au}` | {obs} | {tech} | {pk} |')

lines.extend([
    '',
    '---',
    '',
    '## 4. 🛠️ Les 255 Outils, Dépôts, MCP & Compétences Techniques (Lots 001 à 012)',
    '',
    '| Lot | Nom de l’outil / Skill | Catégorie | Valeur KAMI | Confiance | Fonctionnement & Preuve | Usage concret dans KAMI |',
    '|---|---|---|---|---|---|---|'
])

sorted_items = sorted(db['outils_12_lots'], key=lambda x: (-(x.get('kami_value') or 0), x.get('lot') or ''))
for it in sorted_items:
    lot = it.get('lot', '?')
    nm = (it.get('name') or '').replace('|', '·')
    kd = (it.get('kind') or '').replace('|', '·')
    kv = f"{it.get('kami_value','?')}/5"
    cf = (it.get('confidence') or '').replace('|', '·')
    wh = (it.get('what') or '').replace('|', '·').replace('\n', ' ')
    ku = (it.get('kami_use') or '').replace('|', '·').replace('\n', ' ')
    lines.append(f'| `Lot {lot}` | **{nm}** | `{kd}` | **{kv}** | `{cf}` | {wh} | {ku} |')

lines.extend([
    '',
    '---',
    '',
    '## 5. 🌟 Les 79 Standout Reels (Mises en Scène & Cinématiques d’Exception)',
    '',
    '| Lot | Réel ID | Analyse Artistique, Technique & Scénographique |',
    '|---|---|---|'
])

for sr in db['standout_reels']:
    lot = sr.get('lot', '?')
    rid = (sr.get('reel_id') or '').replace('|', '·')
    why = (sr.get('why') or '').replace('|', '·').replace('\n', ' ')
    lines.append(f'| `Lot {lot}` | `{rid}` | {why} |')

out_md = 'memoire_fondatrice/11_heritage_argon/01_ANALYSES_VIDEO/CORPUS_623_REELS_SYNTHESE_EXHAUSTIVE.md'
with open(out_md, 'w', encoding='utf-8') as f:
    f.write('\n'.join(lines) + '\n')

print('Successfully generated CORPUS_623_REELS_SYNTHESE_EXHAUSTIVE.md:', len(lines), 'lines')

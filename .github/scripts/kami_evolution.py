"""Compte rendu d'une évolution du site confiée par Kami à Claude Code (workflow kami-evolution.yml).

  kami_evolution.py prompt DOSSIER            écrit DOSSIER/prompt.md (consignes + demande prise dans DEMANDE)
  kami_evolution.py rapport REF DOSSIER       écrit DOSSIER/rapport.json et DOSSIER/message.txt ; affiche « publier » ou « ignorer »
  kami_evolution.py annulee REF CHEMIN OK|KO  met à jour le compte rendu kami/evolutions/REF.json après une annulation

Aucun secret n'est jamais écrit : tout ce qui ressemble à une clé ou à un jeton est masqué.
"""
import json
import os
import re
import sys
import time
from datetime import datetime, timezone

SECRETS = re.compile(r'sk-ant-[A-Za-z0-9_\-]{8,}|github_pat_[A-Za-z0-9_]{8,}|gh[pousr]_[A-Za-z0-9]{8,}|-----BEGIN [A-Z ]*PRIVATE KEY-----')


def propre(t, n):
    t = SECRETS.sub('***', str(t or ''))
    t = re.sub(r'[ \t]+', ' ', t).strip()
    return t if len(t) <= n else t[: n - 1].rstrip() + '…'


def lire(chemin, defaut=''):
    try:
        with open(chemin, encoding='utf-8') as f:
            return f.read()
    except OSError:
        return defaut


def maintenant():
    return datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')


def prompt(dossier):
    demande = propre(os.environ.get('DEMANDE', ''), 2000)
    modele = lire('.github/kami/consignes-evolution.md')
    with open(os.path.join(dossier, 'prompt.md'), 'w', encoding='utf-8') as f:
        f.write(modele.replace('{{DEMANDE}}', demande or '(demande vide)'))


def rapport(ref, dossier):
    j = lambda nom: os.path.join(dossier, nom)
    demande = propre(os.environ.get('DEMANDE', ''), 2000)
    try:
        res = json.loads(lire(j('resultat.json'), '{}') or '{}')
    except json.JSONDecodeError:
        res = {}
    texte = str(res.get('result') or '')
    titre = ''
    statut = ''
    lignes = []
    for ligne in texte.splitlines():
        m = re.match(r'^\s*\**\s*titre\s*\**\s*:\s*(.+)$', ligne, re.I)
        s = re.match(r'^\s*\**\s*statut\s*\**\s*:\s*(.+)$', ligne, re.I)
        if m and not titre:
            titre = m.group(1).strip(' *')
        elif s and not statut:
            statut = s.group(1).strip(' *').lower()
        else:
            lignes.append(ligne)
    resume = propre('\n'.join(lignes).strip(), 1500)
    if not titre:
        titre = re.split(r'(?<=[.!?])\s', demande)[0] if demande else 'Évolution du site'
    titre = propre(titre, 90)
    fichiers = [l.strip() for l in lire(j('fichiers.txt')).splitlines() if l.strip()]
    refus = [l.strip() for l in lire(j('refus')).splitlines() if l.strip()]
    verif_ok = lire(j('verif_ok'), '0').strip() == '1'
    code_claude = lire(j('code_claude'), '1').strip()
    erreur_claude = bool(res.get('is_error')) or code_claude != '0' or not texte
    try:
        debut = int(lire(j('debut'), '0').strip() or 0)
    except ValueError:
        debut = 0
    cout = res.get('total_cost_usd')
    r = {
        'ref': ref, 'titre': titre, 'demande': demande, 'resume': resume,
        'fichiers': fichiers[:60], 'commit': '', 'cout': round(float(cout), 2) if isinstance(cout, (int, float)) else None,
        'tours': res.get('num_turns'), 'duree': int(time.time()) - debut if debut else None, 'date': maintenant(), 'erreur': '',
    }
    publier = False
    if refus:
        r['etat'] = 'refusee'
        r['erreur'] = propre('Garde-fou : ' + ' ; '.join(refus), 400)
    elif erreur_claude:
        r['etat'] = 'echec'
        sous = str(res.get('subtype') or '')
        if 'budget' in sous:
            r['erreur'] = 'Claude Code a atteint le budget de cette évolution avant la fin : rien n’a été publié.'
        elif 'turns' in sous:
            r['erreur'] = 'Claude Code a atteint le nombre de tours permis avant la fin : rien n’a été publié.'
        else:
            r['erreur'] = propre('Claude Code s’est arrêté sans finir (' + (sous or lire(j('claude.err'))[-300:] or 'raison inconnue') + ') : rien n’a été publié.', 400)
    elif not fichiers:
        r['etat'] = 'refusee' if statut.startswith('refus') else 'sans_changement'
    elif not verif_ok:
        r['etat'] = 'echec'
        fin = lire(j('verif.txt'))[-1200:]
        r['erreur'] = propre('La vérification (types, tests, construction) n’est pas passée : rien n’a été publié. Fin du journal : ' + fin, 400)
    else:
        r['etat'] = 'publiee'
        publier = True
    if not publier:
        r['fichiers'] = []
    with open(j('rapport.json'), 'w', encoding='utf-8') as f:
        json.dump(r, f, ensure_ascii=False, indent=1)
    with open(j('message.txt'), 'w', encoding='utf-8') as f:
        f.write(f"Kami : {titre}\n\n{resume}\n\nDemande de Joanna (via Kami) :\n{demande}\n\nKami-Evolution: {ref}\n")
    print('publier' if publier else 'ignorer')


def annulee(ref, chemin, ok):
    try:
        r = json.loads(lire(chemin, '{}') or '{}')
    except json.JSONDecodeError:
        r = {}
    r['ref'] = ref
    if ok == 'OK':
        r['etat'] = 'annulee'
        r['annuleeLe'] = maintenant()
        r['erreur'] = ''
    else:
        r['etat'] = r.get('etat') or 'publiee'
        r['erreur'] = 'L’annulation n’a pas pu se faire automatiquement (le code a changé depuis) : l’évolution reste en ligne.'
    os.makedirs(os.path.dirname(chemin), exist_ok=True)
    with open(chemin, 'w', encoding='utf-8') as f:
        json.dump(r, f, ensure_ascii=False, indent=1)


if __name__ == '__main__':
    action = sys.argv[1]
    if action == 'prompt':
        prompt(sys.argv[2])
    elif action == 'rapport':
        rapport(sys.argv[2], sys.argv[3])
    elif action == 'annulee':
        annulee(sys.argv[2], sys.argv[3], sys.argv[4])

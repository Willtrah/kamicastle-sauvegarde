"""Évolutions du site confiées par Kami à Claude Code (workflow kami-evolution.yml).

  kami_evolution.py prompt DOSSIER                    écrit DOSSIER/prompt.md (consignes + demande prise dans DEMANDE)
  kami_evolution.py rapport REF DOSSIER               contrôle le paquet de la machine de travail (patch, vérification,
                                                      résultat de Claude Code) ; écrit DOSSIER/rapport.json et
                                                      DOSSIER/message.txt ; affiche « publier » ou « ignorer »
  kami_evolution.py controle DOSSIER                  après application du patch : chaque fichier changé est permis
  kami_evolution.py conflit DOSSIER                   le patch ne s'applique plus (le site a changé entre-temps)
  kami_evolution.py controle_annulation REF DOSSIER   le retour en arrière préparé est sûr ; affiche OK ou KO
  kami_evolution.py annulee REF CHEMIN OK|KO          met à jour le compte rendu kami/evolutions/REF.json

Ce script tourne sur la machine qui a les droits d'écriture : il vient du dépôt tel qu'il était avant l'évolution et
n'exécute rien de ce que Claude Code a écrit. Aucun secret n'est jamais écrit : tout ce qui ressemble à une clé ou à
un jeton est masqué.
"""
import json
import os
import re
import subprocess
import sys
import time
from datetime import datetime, timezone

SECRETS = re.compile(r'sk-ant-[A-Za-z0-9_\-]{8,}|github_pat_[A-Za-z0-9_]{8,}|gh[pousr]_[A-Za-z0-9]{8,}|-----BEGIN [A-Z ]*PRIVATE KEY-----')
MAX_FICHIERS = 80
MAX_SUPPRESSIONS = 10
MAX_PATCH = 2_000_000

# Claude Code ne change que le site lui-même (source/), jamais ce qui tourne avec des droits ou garde des clés.
INTERDITS = [
    (re.compile(r'^source/(AGENTS\.md|CLAUDE\.md|package(-lock)?\.json|tsconfig[^/]*\.json|[^/]*\.config\.[cm]?[jt]s|yaml-plugin\.ts|deploy_prep\.ps1)$'),
     'configuration de construction'),
    (re.compile(r'^source/(node_modules|dist|scripts|profil|reference|archives|design/versions)/'), 'dossier protégé'),
    (re.compile(r'\.(php|phtml|phar)$|(^|/)\.htaccess$|(^|/)\.user\.ini$|(^|/)php\.ini$', re.I), 'script du serveur'),
    (re.compile(r'(^|/)\.env'), 'fichier de secrets'),
    (re.compile(r'(^|/)\.git(/|$)|(^|/)\.gitattributes$|(^|/)\.gitmodules$'), 'réglage git'),
]


def propre(t, n):
    t = SECRETS.sub('***', str(t or ''))
    t = re.sub(r'[ \t]+', ' ', t).strip()
    return t if len(t) <= n else t[: n - 1].rstrip() + '…'


def lire(chemin, defaut=''):
    try:
        with open(chemin, encoding='utf-8', errors='replace') as f:
            return f.read()
    except OSError:
        return defaut


def ecrire_json(chemin, valeur):
    with open(chemin, 'w', encoding='utf-8') as f:
        json.dump(valeur, f, ensure_ascii=False, indent=1)


def maintenant():
    return datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')


def raison_interdite(chemin):
    """Pourquoi ce fichier ne peut pas être changé par une évolution (None s'il le peut)."""
    if not chemin.startswith('source/') or '..' in chemin.split('/'):
        return 'hors du site (source/)'
    for motif, raison in INTERDITS:
        if motif.search(chemin):
            return raison
    return None


def lire_patch(texte):
    """Fichiers touchés par un patch git, suppressions, et ce qui n'a rien à y faire."""
    fichiers, suppressions, refus = [], 0, []
    entete = re.compile(r'^diff --git (?:"a/(.+?)"|a/(\S+)) (?:"b/(.+?)"|b/(\S+))$')
    for ligne in texte.splitlines():
        m = entete.match(ligne)
        if m:
            for p in (m.group(1) or m.group(2), m.group(3) or m.group(4)):
                if p and p not in fichiers:
                    fichiers.append(p)
        elif ligne.startswith('deleted file mode'):
            suppressions += 1
        elif re.match(r'^(new file mode|new mode|old mode) 120000', ligne):
            refus.append('lien symbolique')
        elif ligne.startswith('GIT binary patch'):
            refus.append('fichier binaire')
        elif ligne.startswith('+') and not ligne.startswith('+++') and SECRETS.search(ligne):
            refus.append('un secret apparaît dans les changements')
    return fichiers, suppressions, sorted(set(refus))


def garde_fous(fichiers, suppressions, refus_patch, taille):
    refus = list(refus_patch)
    for f in fichiers:
        r = raison_interdite(f)
        if r:
            refus.append(f'{f} : {r}')
    if len(fichiers) > MAX_FICHIERS:
        refus.append(f'trop de fichiers changés ({len(fichiers)})')
    if suppressions > MAX_SUPPRESSIONS:
        refus.append(f'trop de fichiers supprimés ({suppressions})')
    if taille > MAX_PATCH:
        refus.append('changements trop volumineux')
    return refus


def prompt(dossier):
    demande = propre(os.environ.get('DEMANDE', ''), 2000)
    modele = lire('.github/kami/consignes-evolution.md')
    with open(os.path.join(dossier, 'prompt.md'), 'w', encoding='utf-8') as f:
        f.write(modele.replace('{{DEMANDE}}', demande or '(demande vide)'))


def rapport(ref, dossier):
    j = lambda nom: os.path.join(dossier, nom)
    demande = propre(os.environ.get('DEMANDE', ''), 2000)
    travail = os.environ.get('TRAVAIL', '')
    try:
        res = json.loads(lire(j('resultat.json'), '{}') or '{}')
    except json.JSONDecodeError:
        res = {}
    if not isinstance(res, dict):
        res = {}
    texte = str(res.get('result') or '')
    titre, statut, lignes = '', '', []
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

    patch = lire(j('evolution.patch'))
    fichiers, suppressions, refus_patch = lire_patch(patch)
    refus = garde_fous(fichiers, suppressions, refus_patch, len(patch.encode('utf-8')))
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
    if not os.path.exists(j('resultat.json')) and not patch:
        r['etat'] = 'echec'
        r['erreur'] = propre(f'La machine de travail s’est arrêtée avant la fin ({travail or "raison inconnue"}) : rien n’a été publié.', 400)
    elif refus:
        r['etat'] = 'refusee'
        r['erreur'] = propre('Garde-fou : ' + ' ; '.join(refus[:8]), 400)
    elif erreur_claude:
        r['etat'] = 'echec'
        sous = str(res.get('subtype') or '')
        if 'budget' in sous:
            r['erreur'] = 'Claude Code a atteint le budget de cette évolution avant la fin : rien n’a été publié.'
        elif 'turns' in sous:
            r['erreur'] = 'Claude Code a atteint le nombre de tours permis avant la fin : rien n’a été publié.'
        else:
            r['erreur'] = propre('Claude Code s’est arrêté sans finir (' + (sous or lire(j('claude_err.txt'))[-300:] or 'raison inconnue') + ') : rien n’a été publié.', 400)
    elif not fichiers:
        r['etat'] = 'refusee' if statut.startswith('refus') else 'sans_changement'
    elif not verif_ok:
        r['etat'] = 'echec'
        r['erreur'] = propre('La vérification (types, tests, construction) n’est pas passée : rien n’a été publié. Fin du journal : ' + lire(j('verif.txt'))[-1200:], 400)
    else:
        r['etat'] = 'publiee'
        publier = True
    if not publier:
        r['fichiers'] = []
    ecrire_json(j('rapport.json'), r)
    with open(j('message.txt'), 'w', encoding='utf-8') as f:
        f.write(f"Kami : {titre}\n\n{resume}\n\nDemande de Joanna (via Kami) :\n{demande}\n\nKami-Evolution: {ref}\n")
    print('publier' if publier else 'ignorer')


def fichiers_indexes():
    sortie = subprocess.run(['git', '-c', 'core.hooksPath=/dev/null', 'diff', '--cached', '--name-only', '-z'],
                            capture_output=True, check=True).stdout.decode('utf-8', 'replace')
    return [f for f in sortie.split('\0') if f]


def controle(dossier):
    """Le patch appliqué ne touche que des fichiers permis (seconde lecture, par git lui-même)."""
    mauvais = [f for f in fichiers_indexes() if raison_interdite(f)]
    if mauvais:
        print('Fichiers non permis après application :', ', '.join(mauvais[:10]))
        sys.exit(1)


def conflit(dossier):
    chemin = os.path.join(dossier, 'rapport.json')
    try:
        r = json.loads(lire(chemin, '{}') or '{}')
    except json.JSONDecodeError:
        r = {}
    r.update({'etat': 'echec', 'fichiers': [],
              'erreur': 'Le site a changé pendant l’évolution et les changements ne s’appliquent plus proprement : rien n’a été publié. Tu peux la relancer.'})
    ecrire_json(chemin, r)


def controle_annulation(ref, dossier):
    """OK seulement si le retour en arrière préparé vise bien l'évolution REF, a passé la vérification, et ne touche
    que des fichiers que cette évolution avait changés."""
    j = lambda nom: os.path.join(dossier, nom)
    sha = lire(j('sha')).strip()
    vrai = subprocess.run(['git', 'log', '--format=%H', '-n', '1', '--grep', f'^Kami-Evolution: {ref}$', 'HEAD'],
                          capture_output=True, text=True).stdout.strip()
    patch = lire(j('annulation.patch'))
    if not sha or sha != vrai or not patch or lire(j('verif_ok'), '0').strip() != '1':
        print('KO')
        return
    touches = subprocess.run(['git', 'show', '--format=', '--name-only', sha], capture_output=True, text=True).stdout.split()
    fichiers, _, refus = lire_patch(patch)
    hors = [f for f in fichiers if f not in touches or f.startswith('kami/') or raison_interdite(f)]
    print('KO' if refus or hors else 'OK')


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
    ecrire_json(chemin, r)


if __name__ == '__main__':
    action = sys.argv[1]
    if action == 'prompt':
        prompt(sys.argv[2])
    elif action == 'rapport':
        rapport(sys.argv[2], sys.argv[3])
    elif action == 'controle':
        controle(sys.argv[2])
    elif action == 'conflit':
        conflit(sys.argv[2])
    elif action == 'controle_annulation':
        controle_annulation(sys.argv[2], sys.argv[3])
    elif action == 'annulee':
        annulee(sys.argv[2], sys.argv[3], sys.argv[4])

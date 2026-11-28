#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Télécharge les vidéos des liens de saved_posts.json (export Meta).

Pré-requis : python -m pip install -U yt-dlp
Les vidéos doivent être accessibles ; ce script ne contourne pas les restrictions Instagram.
"""

import argparse
import csv
import json
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse


DEFAULT_DEST = Path.home() / 'Desktop' / 'Armes du site ultime'
BLOCK_MESSAGES = (
    'feedback_required', 'challenge_required', 'checkpoint_required',
    'login required', 'you need to log in', 'authentication required',
    'rate limit', 'rate-limit', 'too many requests', 'http error 429',
    '429 too many requests', 'please wait a few minutes',
    'temporarily blocked', 'try again later', 'suspicious login',
)


def parse_export(filepath):
    with filepath.open('r', encoding='utf-8-sig') as f:
        data = json.load(f)
    if not isinstance(data, list):
        raise ValueError('Format inattendu : saved_posts.json doit contenir une liste.')
    rows, seen = [], set()
    for item in data:
        if not isinstance(item, dict):
            continue
        labels = item.get('label_values') or []
        if not isinstance(labels, list):
            continue
        url, caption, owner = '', '', ''
        for part in labels:
            if not isinstance(part, dict):
                continue
            if part.get('label') == 'URL':
                url = part.get('href') or part.get('value') or ''
            if part.get('label') in ('Légende', 'LÃ©gende'):
                caption = part.get('value', '')
            for group in part.get('dict', []):
                if not isinstance(group, dict):
                    continue
                for entry in group.get('dict', []):
                    if isinstance(entry, dict) and entry.get('label') == 'Nom de profil':
                        owner = entry.get('value', '')
        if not isinstance(url, str):
            continue
        parsed = urlparse(url)
        if parsed.scheme != 'https' or parsed.hostname not in ('www.instagram.com', 'instagram.com'):
            continue
        match = re.fullmatch(r'/(reel|reels|p)/([A-Za-z0-9_-]+)/?', parsed.path)
        if not match:
            continue
        kind = 'reel' if match.group(1) in ('reel', 'reels') else 'publication'
        code = match.group(2)
        url = f'https://www.instagram.com/{"reel" if kind == "reel" else "p"}/{code}/'
        if url in seen:
            continue
        seen.add(url)
        try:
            when = datetime.fromtimestamp(int(item.get('timestamp', 0)), timezone.utc).strftime('%Y-%m-%d %H:%M UTC')
        except (TypeError, ValueError, OverflowError):
            when = ''
        rows.append({'type': kind, 'url': url, 'code': code,
                     'date_enregistrement': when, 'auteur': owner,
                     'legende': str(caption).replace('\x00', '')})
    return rows


def find_json(destination, explicit):
    if explicit:
        p = Path(explicit).expanduser()
        if not p.is_file():
            raise FileNotFoundError(f'Fichier JSON introuvable : {p}')
        return p
    candidates = [
        Path(__file__).resolve().parent / 'saved_posts.json',
        destination / 'saved_posts.json',
        Path.cwd() / 'saved_posts.json',
        Path.home() / 'Downloads' / 'saved_posts.json',
        Path.home() / 'Téléchargements' / 'saved_posts.json',
    ]
    for p in candidates:
        if p.is_file():
            return p
    raise FileNotFoundError(
        'saved_posts.json introuvable. Copie-le à côté de ce script, '
        'ou précise son chemin avec --json "CHEMIN".'
    )


def write_index(rows, destination):
    p = destination / 'index_enregistrements.csv'
    with p.open('w', newline='', encoding='utf-8-sig') as f:
        w = csv.DictWriter(f, fieldnames=['type', 'url', 'code', 'date_enregistrement', 'auteur', 'legende'], delimiter=';')
        w.writeheader()
        w.writerows(rows)
    return p


def append_status(status_file, row, status, details=''):
    exists = status_file.exists()
    with status_file.open('a', newline='', encoding='utf-8-sig' if not exists else 'utf-8') as f:
        w = csv.writer(f, delimiter=';')
        if not exists:
            w.writerow(['horodatage_utc', 'type', 'url', 'statut', 'details'])
        w.writerow([datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S'),
                    row['type'], row['url'], status, details[:500]])


def run_yt_dlp(row, destination, archive, browser):
    target = destination / ('Reels' if row['type'] == 'reel' else 'Publications_videos')
    target.mkdir(parents=True, exist_ok=True)
    template = str(target / '%(uploader_id|instagram)s_%(id)s.%(ext)s')
    args = [sys.executable, '-m', 'yt_dlp', '--ignore-config',
            '--no-overwrites', '--continue', '--no-write-thumbnail',
            '--no-write-info-json', '--no-write-description',
            '--download-archive', str(archive), '-o', template,
            '--sleep-requests', '3', '--sleep-interval', '5',
            '--max-sleep-interval', '10', '--retries', '2',
            '--fragment-retries', '2', '--socket-timeout', '20']
    # Les publications /p/ peuvent contenir une photo ou une vidéo.
    if row['type'] == 'publication':
        args += ['--match-filter', 'vcodec!=none']
    if browser:
        args += ['--cookies-from-browser', browser]
    args.append(row['url'])
    try:
        process = subprocess.Popen(args, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                   text=True, encoding='utf-8', errors='replace', bufsize=1)
    except OSError as exc:
        return False, str(exc), False
    last_lines = []
    assert process.stdout is not None
    for line in process.stdout:
        line = line.strip()
        if line:
            last_lines.append(line)
            last_lines = last_lines[-15:]
            if ('ERROR:' in line or '100%' in line or 'already been recorded' in line
                    or 'has already been downloaded' in line or 'Skipping' in line):
                print('  ' + line[:220], flush=True)
    code = process.wait()
    output = '\n'.join(last_lines)
    blocked = any(x in output.lower() for x in BLOCK_MESSAGES)
    return code == 0, output[-600:], blocked


def main():
    parser = argparse.ArgumentParser(description='Télécharger les vidéos Instagram depuis saved_posts.json')
    parser.add_argument('--json', help='Chemin de saved_posts.json si nécessaire')
    parser.add_argument('--dossier', default=str(DEFAULT_DEST), help='Dossier de destination')
    parser.add_argument('--all', action='store_true', help='Traiter tous les liens (sinon test sur 3 liens)')
    parser.add_argument('--include-posts', action='store_true', help='Inclure les publications /p/ pouvant contenir des vidéos')
    parser.add_argument('--browser', choices=('edge', 'chrome', 'firefox', 'brave', 'opera', 'vivaldi'),
                        help='Lire localement les cookies du navigateur où Instagram est connecté')
    parser.add_argument('--index-only', action='store_true', help='Créer uniquement le catalogue CSV')
    args = parser.parse_args()

    destination = Path(args.dossier).expanduser().resolve()
    destination.mkdir(parents=True, exist_ok=True)
    try:
        source = find_json(destination, args.json)
        rows = parse_export(source)
    except (OSError, ValueError, json.JSONDecodeError) as err:
        print('ERREUR :', err)
        return 1

    reels = [x for x in rows if x['type'] == 'reel']
    posts = [x for x in rows if x['type'] == 'publication']
    index = write_index(rows, destination)
    print(f'Export : {source}')
    print(f'Liens uniques : {len(rows)} | Reels : {len(reels)} | Publications : {len(posts)}')
    print(f'Catalogue cree : {index}')

    if args.index_only:
        print('Termine : aucune video telechargee (option --index-only).')
        return 0
    try:
        import yt_dlp  # noqa: F401
    except ImportError:
        print('Installe yt-dlp avec : python -m pip install -U yt-dlp')
        return 2

    selected = reels + (posts if args.include_posts else [])
    if not args.all:
        selected = selected[:3]
        print('MODE TEST : seuls les 3 premiers liens sont essayes.')
        print('Pour tout lancer ensuite : ajoute --all (et --include-posts si voulu).')
    if not selected:
        print('Aucun lien a telecharger.')
        return 0
    archive = destination / 'archives_telechargees.txt'
    status_file = destination / 'journal_telechargements.csv'
    ok = failed = consecutive = 0
    print(f'Destination : {destination}')
    for i, row in enumerate(selected, 1):
        print(f'\n[{i}/{len(selected)}] {row["url"]}', flush=True)
        try:
            success, details, blocked = run_yt_dlp(row, destination, archive, args.browser)
        except KeyboardInterrupt:
            print('\nInterruption volontaire : les telechargements deja effectues sont conserves.')
            break
        if success:
            ok += 1
            consecutive = 0
            append_status(status_file, row, 'ok_ou_deja_telecharge', '')
        else:
            failed += 1
            consecutive += 1
            append_status(status_file, row, 'echec', details)
            print('  Echec :', details[-220:] if details else 'Erreur inconnue')
            if blocked:
                print('\nARRET DE SECURITE : Instagram refuse ou limite des requetes.')
                print('Vérifie ton compte dans Instagram et reprends plus tard, sans insister.')
                break
            if consecutive >= 5:
                print('\n5 echecs consecutifs : arret pour eviter de solliciter Instagram en boucle.')
                break
    print('\nBilan :', ok, 'commandes terminees sans erreur,', failed, 'echecs.')
    print('Dossier :', destination)
    print('Journal :', status_file)
    print('Relance la meme commande : yt-dlp reconnait les videos deja archivees.')
    print('Note : une commande reussie peut signifier une video deja telechargee ou un media ignore.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())

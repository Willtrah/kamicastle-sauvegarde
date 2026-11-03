#!/usr/bin/env bash
# Installation idempotente du suivi Super Kami. À exécuter seulement après publication du PHP.
# Réutilise exclusivement CPANEL_TOKEN/CP_USER/CP_HOST du workflow cpanel.yml.
# N'affiche ni réponses API brutes, ni autres commandes cron, ni identifiants secrets.
set -euo pipefail
set +x
python3 - <<'PY'
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

HOST = 'https://server702.web-hosting.com:2083'
USER = 'jaunbxbm'
SCRIPT = '/home/jaunbxbm/public_html/chambre/candidatures-cron.php'
COMMAND = '/usr/local/bin/php ' + SCRIPT + ' >/dev/null 2>&1'
SCHEDULE = {'minute': '*/5', 'hour': '*', 'day': '*', 'month': '*', 'weekday': '*'}

def stop(message):
    print('CRON_SUPER_KAMI_ERREUR: ' + message)
    raise SystemExit(1)

if os.environ.get('CP_HOST', HOST).rstrip('/') != HOST or os.environ.get('CP_USER', USER) != USER:
    stop('Contexte cPanel inattendu. Aucune modification.')
token = os.environ.get('CPANEL_TOKEN', '')
if not token or '\r' in token or '\n' in token:
    stop('Secret cPanel absent ou invalide. Aucune modification.')

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

opener = urllib.request.build_opener(NoRedirect())

def api(function, params=None):
    fields = {'cpanel_jsonapi_user': USER, 'cpanel_jsonapi_apiversion': '2',
              'cpanel_jsonapi_module': 'Cron', 'cpanel_jsonapi_func': function}
    fields.update(params or {})
    data = urllib.parse.urlencode(fields).encode('ascii')
    request = urllib.request.Request(HOST + '/json-api/cpanel', data=data,
        headers={'Authorization': 'cpanel ' + USER + ':' + token,
                 'Content-Type': 'application/x-www-form-urlencoded'})
    try:
        with opener.open(request, timeout=60) as response:
            result = json.loads(response.read(2 * 1024 * 1024))
    except (urllib.error.URLError, TimeoutError, ValueError, OSError):
        stop('Requête cPanel non confirmée. Relancer le script relira les crons avant tout ajout.')
    result = result.get('cpanelresult') if isinstance(result, dict) else None
    if not isinstance(result, dict) or result.get('event', {}).get('result') != 1:
        stop('cPanel a refusé la demande. Aucune réponse brute enregistrée.')
    data = result.get('data')
    if not isinstance(data, list):
        stop('Réponse cPanel inattendue. Aucun ajout automatique.')
    return data

def list_jobs():
    # listcron ajoute parfois une ligne finale contenant seulement count.
    rows = api('listcron')
    return [row for row in rows if isinstance(row, dict) and isinstance(row.get('command'), str)]

def is_exact(job):
    return job['command'].strip() == COMMAND and all(str(job.get(k)) == v for k, v in SCHEDULE.items())

jobs = list_jobs()
related = [job for job in jobs if 'candidatures-cron.php' in job['command']]
if related:
    if len(related) == 1 and is_exact(related[0]):
        print('CRON_SUPER_KAMI_OK: déjà installé, aucun doublon ajouté. Fréquence: cinq minutes.')
        raise SystemExit(0)
    stop('Un cron Super Kami existe avec une commande ou fréquence différente. Revue nécessaire ; aucun remplacement.')

# Politique Namecheap: pas plus de cinq crons simultanés. Ce garde-fou conservateur
# n'ajoute pas une sixième entrée ; les autres crons restent entièrement intacts.
if len(jobs) >= 5:
    stop('Au moins cinq crons présents. Aucun cron existant modifié ; ajout suspendu.')

# Une seconde lecture réduit les doublons si une autre session cPanel intervient.
fresh = list_jobs()
if fresh != jobs:
    stop('Les crons ont changé pendant la préparation. Relancer pour les relire.')
result = api('add_line', {**SCHEDULE, 'command': COMMAND})
if not any(isinstance(row, dict) and row.get('status') == 1 for row in result):
    stop('Ajout non confirmé. Relire les crons avant de réessayer.')
after = list_jobs()
related = [job for job in after if 'candidatures-cron.php' in job['command']]
if len(related) != 1 or not is_exact(related[0]):
    stop('Vérification après ajout non concluante. Aucun second ajout tenté.')
print('CRON_SUPER_KAMI_OK: installé et relu. Une candidature autorisée maximum par passage de cinq minutes.')
print('Le script ne sélectionne et ne confirme aucune candidature. Vérifier le marqueur privé dans la chambre après le prochain passage.')
PY

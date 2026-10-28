<?php
/**
 * Reprise des anciennes fiches (catalogue de 166 fiches du 25 octobre 2026, historique_initial.json).
 * Une ancienne fiche ne revient dans les offres que si sa page existe vraiment, n'est pas fermée,
 * et parle bien du poste et de l'entreprise annoncés. Sinon elle reste dans l'historique, à revérifier.
 * Le texte affiché est alors celui de la page, jamais celui de la fiche d'origine.
 * Fonctions utilisées de veille.php : norm, html_vers_texte, hote_de, page_fermee, http_get.
 */
const REPRISE_MOTS_VIDES = [
    'animateur', 'animatrice', 'animateurs', 'anime', 'junior', 'senior', 'confirme', 'serie', 'studio', 'film', 'pour', 'avec', 'dans', 'chez',
    'animator', 'artist', 'artiste', 'poste', 'offre', 'remote', 'freelance', 'cdd', 'cdi', 'stage', 'alternance', 'the', 'and', 'des', 'les', 'une', 'pour',
];

/** Domaine de base (sans www ni sous-domaine courant) : « jobs.lever.co » et « lever.co » vont ensemble. */
function reprise_domaine(string $hote): string
{
    $p = explode('.', strtolower($hote));
    $n = count($p);
    if ($n >= 3 && in_array($p[$n - 2] . '.' . $p[$n - 1], ['co.uk', 'com.au'], true)) {
        return implode('.', array_slice($p, -3));
    }
    return $n >= 2 ? implode('.', array_slice($p, -2)) : $hote;
}

/** Mots utiles d'un texte : accents retirés, 4 lettres ou plus, sans mots trop courants. */
function reprise_mots(string $texte): array
{
    $mots = [];
    foreach (preg_split('/[^a-z0-9]+/', norm($texte)) ?: [] as $m) {
        if (strlen($m) >= 4 && !in_array($m, REPRISE_MOTS_VIDES, true)) {
            $mots[$m] = true;
        }
    }
    return array_keys($mots);
}

/** Verdict sur une ancienne fiche : [ok, raison, extrait de la page]. */
function reprise_verifier(array $o, ?array $pre = null): array
{
    global $HOTES_DYN;
    $url = (string)($o['urlOrigine'] ?? '');
    $hote = hote_de($url);
    if (!preg_match('#^https://#', $url) || $hote === '' || filter_var($hote, FILTER_VALIDATE_IP) || strpos($hote, '.') === false) {
        return [false, 'lien invalide', ''];
    }
    if (strpos($hote, 'linkedin.com') !== false) {
        return [false, 'LinkedIn : non lisible par le serveur', ''];
    }
    $chemin = rtrim((string)parse_url($url, PHP_URL_PATH), '/');
    if ($chemin === '' && !parse_url($url, PHP_URL_QUERY)) {
        return [false, 'lien vers l’accueil du site, pas vers une annonce', ''];
    }
    $HOTES_DYN[$hote] = true;
    $r = $pre ?? http_get($url, 20);
    if ($r['code'] < 200 || $r['code'] >= 300) {
        return [false, 'page injoignable (HTTP ' . $r['code'] . ' ' . ($r['erreur'] ?? '') . ')', ''];
    }
    if (reprise_domaine(hote_de($r['url'])) !== reprise_domaine($hote)) {
        return [false, 'redirigée vers un autre site (' . hote_de($r['url']) . ')', ''];
    }
    $cheminFinal = rtrim((string)parse_url($r['url'], PHP_URL_PATH), '/');
    if ($cheminFinal === '' || in_array($cheminFinal, ['/jobs', '/offres', '/emplois', '/careers', '/carrieres', '/recrutement'], true)) {
        return [false, 'redirigée vers une page d’accueil ou de liste', ''];
    }
    if (page_fermee($r['corps'])) {
        return [false, 'annonce fermée ou retirée', ''];
    }
    $titrePage = '';
    if (preg_match('#<title[^>]*>(.*?)</title>#is', $r['corps'], $m)) {
        $titrePage = $m[1];
    }
    $texte = html_vers_texte($r['corps'], 60000);
    $vu = norm($titrePage . ' ' . $texte);
    // Le poste : au moins 70 % des mots utiles du titre (2 au moins) doivent se retrouver dans la page.
    $mots = reprise_mots((string)$o['titre']);
    if (count($mots) < 2) {
        // Titre court (« Animator, 2D ») : accepté seulement si le lien porte un identifiant d'annonce
        // (Greenhouse, Lever, Workable…) ; on compte alors tous les mots du titre.
        $chemin2 = (string)parse_url($url, PHP_URL_PATH) . '?' . (string)parse_url($url, PHP_URL_QUERY);
        $idAnnonce = (bool)preg_match('#(\d{6,}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|gh_jid=|/j/[A-Za-z0-9]{6,})#i', $chemin2);
        if (!$idAnnonce) {
            return [false, 'titre trop vague pour être confirmé', ''];
        }
        $mots = array_values(array_filter(preg_split('/[^a-z0-9]+/', norm((string)$o['titre'])) ?: [], fn($m) => strlen($m) >= 2 && !in_array($m, ['de', 'du', 'la', 'le', 'et', 'en', 'des', 'les'], true)));
        if (count($mots) < 2) {
            return [false, 'titre trop vague pour être confirmé', ''];
        }
    }
    $trouves = 0;
    foreach ($mots as $m) {
        if (strpos($vu, $m) !== false) {
            $trouves++;
        }
    }
    if ($trouves / count($mots) < 0.7) {
        return [false, 'la page ne parle pas de ce poste (' . $trouves . '/' . count($mots) . ' mots du titre)', ''];
    }
    // L'entreprise : un de ses mots utiles doit figurer dans la page ou dans le nom de domaine.
    $mE = reprise_mots(preg_replace('/\(.*?\)/u', ' ', (string)$o['entreprise']) ?? '');
    $okE = $mE === [];
    foreach ($mE as $m) {
        if (strpos($vu, $m) !== false || strpos(norm($hote), $m) !== false) {
            $okE = true;
        }
    }
    if (!$okE) {
        return [false, 'l’entreprise annoncée n’apparaît pas dans la page', ''];
    }
    // Extrait : la page à partir de l'endroit où le premier mot du titre apparaît.
    $debut = 0;
    $pos = mb_stripos($texte, $mots[0] ?? '', 0, 'UTF-8');
    if ($pos !== false) {
        $debut = max(0, $pos - 80);
    }
    $extrait = trim((string)preg_replace('/\s+/u', ' ', mb_substr($texte, $debut, 2600, 'UTF-8')));
    return [true, 'page confirmée (' . $trouves . '/' . count($mots) . ' mots du titre)', $extrait];
}

/**
 * Source de la veille : les anciennes fiches reconfirmées. Vérifie au plus 40 fiches par relecture
 * (celles jamais vues d'abord, puis les plus anciennes confirmées, revérifiées tous les 7 jours).
 */
function source_reprise(): array
{
    global $STATIQUE, $PRIVE;
    $fichier = $PRIVE . '/reprise.json';
    $etat = nouvel_etat_source('reprise', 'Anciennes fiches reconfirmées', 'page_publique', 'Fiches du catalogue du 25 octobre, rouvertes seulement si la page confirme le poste');
    $anciennes = lire_json($STATIQUE . '/historique_initial.json', []);
    $anciennes = is_array($anciennes['offres'] ?? null) ? $anciennes['offres'] : [];
    $memo = lire_json($fichier, []);
    $memo = is_array($memo) ? $memo : [];
    $debut = microtime(true);
    $aVoir = [];
    foreach ($anciennes as $o) {
        if (!is_array($o) || empty($o['id'])) {
            continue;
        }
        $m = $memo[$o['id']] ?? null;
        $age = $m ? time() - (int)strtotime((string)($m['date'] ?? '1970-01-01')) : PHP_INT_MAX;
        if ($m === null || $age > ($m['ok'] ? 7 * 86400 : (strpos((string)($m['raison'] ?? ''), 'page injoignable') === 0 ? 2 * 86400 : 14 * 86400))) {
            $aVoir[] = [$m === null ? 0 : $age, $o];
        }
    }
    usort($aVoir, fn($a, $b) => $b[0] <=> $a[0]);
    // Les liens précis d'abord (un accueil de site ne peut pas être une annonce), puis lecture en parallèle.
    usort($aVoir, function ($a, $b) {
        $pa = rtrim((string)parse_url((string)$a[1]['urlOrigine'], PHP_URL_PATH), '/') !== '' ? 0 : 1;
        $pb = rtrim((string)parse_url((string)$b[1]['urlOrigine'], PHP_URL_PATH), '/') !== '' ? 0 : 1;
        return $pa <=> $pb ?: $b[0] <=> $a[0];
    });
    $lot = array_slice($aVoir, 0, 40);
    $urls = [];
    foreach ($lot as [, $o]) {
        $h = hote_de((string)$o['urlOrigine']);
        if (preg_match('#^https://#', (string)$o['urlOrigine']) && $h !== '' && !filter_var($h, FILTER_VALIDATE_IP) && strpos($h, 'linkedin.com') === false) {
            $GLOBALS['HOTES_DYN'][$h] = true;
            $urls[] = (string)$o['urlOrigine'];
        }
    }
    $pages = $urls ? http_multi($urls, 6, 20) : [];
    $faites = 0;
    foreach ($lot as [, $o]) {
        if (microtime(true) - $debut > 60) {
            break;
        }
        [$ok, $raison, $extrait] = reprise_verifier($o, $pages[(string)$o['urlOrigine']] ?? null);
        $memo[$o['id']] = ['ok' => $ok, 'raison' => $raison, 'date' => gmdate('c'), 'extrait' => $ok ? $extrait : ''];
        $faites++;
    }
    if ($faites > 0) {
        if (!is_dir(dirname($fichier))) {
            @mkdir(dirname($fichier), 0750, true);
        }
        ecrire_json($fichier, $memo);
    }
    $brutes = [];
    foreach ($anciennes as $o) {
        $m = $memo[$o['id'] ?? ''] ?? null;
        $injoignable = is_array($m) && empty($m['ok']) && strpos((string)($m['raison'] ?? ''), 'page injoignable') === 0;
        if (!is_array($o) || !$m || (empty($m['ok']) && !$injoignable)) {
            continue;
        }
        // Page qui bloque notre serveur (403, délai dépassé) : lien précis, rien ne prouve que la fiche est fausse,
        // elle reste visible, marquée « page non relue ». Les fiches démenties par leur page restent écartées.
        $brutes[] = [
            'titre' => (string)$o['titre'], 'lien' => (string)$o['urlOrigine'], 'desc' => (string)$m['extrait'],
            'entreprise' => (string)($o['entreprise'] ?? ''), 'ville' => (string)($o['lieu']['ville'] ?? ''),
            'pays' => (string)($o['lieu']['codePays'] ?? ''), 'texteLieu' => (string)($o['lieu']['ville'] ?? ''),
            'distance' => ($o['teletravail'] ?? '') === 'total', 'pub' => (string)($o['datePublication'] ?? gmdate('Y-m-d')), 'fin' => null,
            'type' => (string)($o['contrat'] ?? ''), 'nonLue' => $injoignable,
        ];
    }
    $retenues = array_merge(
        retenir_agregateur(array_values(array_filter($brutes, fn($b) => empty($b['nonLue']))), 'reprise', 'Ancienne fiche reconfirmée', 'Candidature sur la page de l’annonce.'),
        retenir_agregateur(array_values(array_filter($brutes, fn($b) => !empty($b['nonLue']))), 'reprise', 'Ancienne fiche, page non relue par le site', 'Ouvre la page pour vérifier que l’annonce est encore ouverte.')
    );
    $nbOk = count(array_filter($memo, fn($m) => !empty($m['ok'])));
    $msg = $nbOk . ' fiche(s) reconfirmée(s) sur ' . count($anciennes) . ' ; ' . count($aVoir) . ' à vérifier, ' . $faites . ' vérifiée(s) cette fois.';
    return ['offres' => $retenues, 'etat' => etat_ok($etat, count($brutes), count($retenues), $msg)];
}

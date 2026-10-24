<?php
// Sonde : pourquoi des annonces de studios (Scopely, Gameloft, CD Projekt Red, Ubisoft…) ne sont pas retenues.
// Lit les listes publiques des studios comme la veille, puis note chaque annonce avec la vraie fonction pertinence()
// et détaille les mots trouvés. Écrit sondes/resultats_pertinence.json. Rien n'est envoyé nulle part.
$dir = dirname(__DIR__) . '/source/client/public/veille';
$src = file_get_contents($dir . '/veille.php');
$src = substr($src, 0, strpos($src, '// ─── Entrée'));
$src = str_replace('__DIR__', var_export($dir, true), $src);
eval('?>' . $src);

function mots(string $cle, string $texte): array
{
    $M = motifs();
    if (empty($M[$cle])) {
        return [];
    }
    preg_match_all('~' . $M[$cle] . '~u', $texte, $m);
    return array_values(array_unique($m[0]));
}

$cibles = ['scopely', 'tripledotstudios', 'Gameloft', 'cdprojektred', 'Ubisoft2'];
$sortie = [];
foreach (STUDIOS_ATS as $s) {
    if (!in_array($s['slug'], $cibles, true)) {
        continue;
    }
    $postes = [];
    foreach (urls_liste_ats($s) as $url) {
        $r = http_get($url, 25);
        $j = $r['code'] === 200 ? json_decode($r['corps'], true) : null;
        if (!is_array($j)) {
            $sortie[] = ['studio' => $s['slug'], 'erreur' => $url . ' ' . $r['code'] . ' ' . $r['erreur']];
            continue;
        }
        if ($s['type'] === 'greenhouse') {
            foreach (($j['jobs'] ?? []) as $o) {
                $postes[(string)$o['id']] = ['titre' => trim((string)$o['title']), 'lieu' => (string)($o['location']['name'] ?? ''),
                    'pub' => date_vers_iso((string)($o['first_published'] ?? $o['updated_at'] ?? '')),
                    'desc' => html_vers_texte((string)($o['content'] ?? ''), 6000), 'ville' => (string)($o['location']['name'] ?? ''), 'pays' => '', 'distance' => false];
            }
        } else {
            foreach (($j['content'] ?? []) as $o) {
                $loc = $o['location'] ?? [];
                $postes[(string)$o['id']] = ['titre' => trim((string)$o['name']), 'lieu' => (string)($loc['fullLocation'] ?? ''),
                    'pub' => date_vers_iso((string)($o['releasedDate'] ?? '')), 'detail' => (string)($o['ref'] ?? ''),
                    'desc' => '', 'ville' => (string)($loc['city'] ?? ''), 'pays' => (string)($loc['country'] ?? ''), 'distance' => (bool)($loc['remote'] ?? false)];
            }
        }
    }
    foreach ($postes as $id => $x) {
        $pt = pertinence($x['titre'], '');
        $t = norm($x['titre']);
        $interessant = $pt['score'] >= 2 || preg_match('/\b(2d|anim\w*|motion|storyboard|layout|concept|illustr\w*|graphi\w*|video)\b/u', $t);
        if (!$interessant) {
            continue;
        }
        if (!empty($x['detail'])) {
            $p = http_get($x['detail'], 20);
            $jd = $p['code'] === 200 ? json_decode($p['corps'], true) : null;
            $txt = '';
            foreach (($jd['jobAd']['sections'] ?? []) as $sec) {
                $txt .= "\n" . html_vers_texte((string)($sec['text'] ?? ''), 3000);
            }
            $x['desc'] = trim($txt);
            $x['code_fiche'] = $p['code'];
        }
        $d = norm($x['desc']);
        $lieu = lieu_europeen($x['ville'], $x['pays'], $x['lieu'], $x['distance']);
        $sortie[] = [
            'studio' => $s['slug'], 'titre' => $x['titre'], 'lieu' => $x['lieu'], 'pub' => $x['pub'], 'age' => jours_depuis($x['pub']),
            'score_titre' => $pt['score'], 'score' => pertinence($x['titre'], $x['desc'])['score'],
            'fort2d' => mots('fort2d', $t), 'anim' => mots('anim', $t), 'exclu' => mots('exclu', $t), 'horsmetier' => mots('horsmetier', $t),
            'desc2d' => mots('desc2d', $d), 'descvfx' => mots('descvfx', $d), 'outils2d' => mots('outils2d', $d),
            'europe' => $lieu['ok'], 'code' => $lieu['code'], 'fiche' => $x['code_fiche'] ?? null, 'long_desc' => mb_strlen($x['desc']),
        ];
    }
}
file_put_contents(__DIR__ . '/resultats_pertinence.json', json_encode($sortie, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
echo count($sortie), " annonces examinées\n";

<?php
// Audit des 166 anciennes fiches : un verdict par fiche, avec la raison. Lancé par .github/workflows/auditer-archives.yml
// (le serveur de test GitHub a accès à Internet). N'écrit rien sur le site.
define('KAMI_SANS_RUN', true);
$racine = $argv[1] ?? '/tmp/t/public_html';
$_SERVER['DOCUMENT_ROOT'] = $racine;
require $racine . '/veille/veille.php';
$d = json_decode((string)file_get_contents($racine . '/data/historique_initial.json'), true)['offres'] ?? [];
$ok = 0; $n = 0; $raisons = [];
$lignes = [];
foreach ($d as $o) {
    $n++;
    [$v, $raison, $extrait] = reprise_verifier($o);
    if ($v) { $ok++; }
    $cle = preg_replace('/\(.*$/', '', $raison);
    $raisons[$cle] = ($raisons[$cle] ?? 0) + 1;
    $lignes[] = sprintf("%s | %s | %s | %s | %s | %s", $v ? 'OUI' : 'non', $o['entreprise'], $o['titre'], $o['urlOrigine'], $raison, $v ? mb_substr($extrait, 0, 160) : '');
    usleep(200000);
}
echo "CONFIRMÉES $ok / $n\n\n";
arsort($raisons);
foreach ($raisons as $r => $c) { echo str_pad((string)$c, 4) . $r . "\n"; }
echo "\n" . implode("\n", $lignes) . "\n";

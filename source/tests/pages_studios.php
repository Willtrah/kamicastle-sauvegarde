<?php
// Contrôle hors ligne : fiches JobPosting multiples dans une page carrières de studio.
set_error_handler(function ($n, $m, $f, $l) { fwrite(STDERR, "Avertissement PHP : $m ($l)\n"); exit(1); });
define('KAMI_SANS_RUN', true);
require __DIR__ . '/../client/public/veille/veille.php';
function verifier($ok, $message) { if (!$ok) { fwrite(STDERR, $message . PHP_EOL); exit(1); } }
$d = gmdate('Y-m-d', time() - 3 * 86400); $f = gmdate('Y-m-d', time() + 30 * 86400);
$html = '<html><script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"JobPosting","title":"2D Animator (Harmony)","description":"2D cut-out animation in Toon Boom Harmony","datePosted":"' . $d . '","validThrough":"' . $f . '","hiringOrganization":{"name":"Studio 100"},"jobLocation":{"address":{"addressLocality":"Antwerpen","addressCountry":"BE"}}},{"@type":"JobPosting","title":"Boekhouder","description":"Boekhouding","datePosted":"' . $d . '","hiringOrganization":{"name":"Studio 100"},"jobLocation":{"address":{"addressLocality":"Schelle","addressCountry":"BE"}}}]}</script></html>';
$t = tous_job_postings($html);
verifier(count($t) === 2, 'Deux fiches trouvées dans le @graph');
$b = array_map(fn($ld) => jobposting_brute($ld, 'https://studio100.com/vacatures', 'Studio 100', 'BE'), $t);
$r = retenir_agregateur($b, "studio100", "S", "n");
verifier(count($r) === 1 && $r[0]['titre'] === '2D Animator (Harmony)', 'Seul le poste d’animation est retenu (' . count($r) . ')');
echo "2 contrôles des pages de studios PHP réussis\n";

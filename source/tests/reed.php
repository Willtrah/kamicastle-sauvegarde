<?php
// Contrôle hors ligne de la lecture Reed : dates jj/mm/aaaa, offre d'animation retenue, offre expirée écartée.
define('KAMI_SANS_RUN', true);
require __DIR__ . '/../client/public/veille/veille.php';
function verifier($ok, $message) { if (!$ok) { fwrite(STDERR, $message . PHP_EOL); exit(1); } }
$hier = gmdate('d/m/Y', time() - 86400); $plusTard = gmdate('d/m/Y', time() + 20 * 86400); $passe = gmdate('d/m/Y', time() - 2 * 86400);
verifier(date_reed('28/10/2026') === '2026-10-28', 'Date Reed');
$d = ['results' => [
    ['jobTitle' => '2D Animator', 'employerName' => 'Studio', 'locationName' => 'London', 'date' => $hier, 'expirationDate' => $plusTard, 'jobDescription' => '2D animation for a TV series, Toon Boom Harmony cut-out rigs.', 'jobUrl' => 'https://www.reed.co.uk/jobs/2d-animator/1'],
    ['jobTitle' => '2D Animator', 'employerName' => 'Ancien', 'locationName' => 'Leeds', 'date' => $hier, 'expirationDate' => $passe, 'jobDescription' => '2D animation.', 'jobUrl' => 'https://www.reed.co.uk/jobs/2d-animator/2'],
    ['jobTitle' => 'Accountant', 'employerName' => 'Firm', 'locationName' => 'London', 'date' => $hier, 'expirationDate' => $plusTard, 'jobDescription' => 'Accounts.', 'jobUrl' => 'https://www.reed.co.uk/jobs/accountant/3'],
]];
$b = reed_brutes($d);
verifier(count($b) === 3 && $b[0]['pays'] === 'GB', 'Lecture des annonces Reed');
$r = retenir_agregateur($b, 'reed', 'Reed', 'note');
verifier(count($r) === 1 && $r[0]['entreprise'] === 'Studio', 'Seule l’annonce d’animation ouverte est retenue (' . count($r) . ')');
echo "3 contrôles Reed PHP réussis\n";

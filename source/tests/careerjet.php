<?php
// Contrôle hors ligne de la lecture Careerjet : une réponse type devient des offres retenues pour Joanna.
define('KAMI_SANS_RUN', true);
require __DIR__ . '/../client/public/veille/veille.php';
function verifier($ok, $message) { if (!$ok) { fwrite(STDERR, $message . PHP_EOL); exit(1); } }
$jour = gmdate('D, d M Y H:i:s', time() - 3 * 86400) . ' GMT';
$d = ['type' => 'JOBS', 'hits' => 3, 'jobs' => [
    ['title' => 'Animateur 2D cut-out H/F', 'company' => 'Studio Test', 'date' => $jour, 'description' => 'Animation 2D cut-out sous Toon Boom Harmony pour une série TV.', 'locations' => 'Angoulême', 'url' => 'https://jobviewtrack.com/v2/test-1'],
    ['title' => 'Comptable', 'company' => 'Cabinet', 'date' => $jour, 'description' => 'Tenue de la comptabilité.', 'locations' => 'Lyon', 'url' => 'https://jobviewtrack.com/v2/test-2'],
    ['title' => 'Animateur 2D', 'company' => 'Vieux', 'date' => 'Wed, 15 Nov 2023 19:13:43 GMT', 'description' => 'Animation 2D.', 'locations' => 'Paris', 'url' => 'https://jobviewtrack.com/v2/test-3'],
]];
$b = careerjet_brutes($d, 'fr_FR');
verifier(count($b) === 3 && $b[0]['pays'] === 'FR' && $b[0]['pub'] !== null, 'Lecture des annonces Careerjet');
$r = retenir_agregateur($b, 'careerjet', 'Careerjet', 'note');
verifier(count($r) === 1 && $r[0]['titre'] === 'Animateur 2D cut-out H/F', 'Seule l’annonce d’animation récente est retenue (' . count($r) . ')');
verifier(careerjet_brutes(['type' => 'LOCATIONS', 'locations' => []], 'en_GB') === [], 'Une réponse sans annonces ne donne rien');
echo "3 contrôles Careerjet PHP réussis\n";

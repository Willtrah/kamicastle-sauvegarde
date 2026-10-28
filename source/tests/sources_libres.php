<?php
set_error_handler(function ($n, $m, $f, $l) { fwrite(STDERR, "Avertissement PHP : $m ($l)\n"); exit(1); });
// Contrôle hors ligne d'Arbeitnow, Remotive, Bundesagentur et JobTech : réponses types, offres d'animation retenues, le reste écarté.
define('KAMI_SANS_RUN', true);
require __DIR__ . '/../client/public/veille/veille.php';
function verifier($ok, $message) { if (!$ok) { fwrite(STDERR, $message . PHP_EOL); exit(1); } }
$t = time() - 2 * 86400; $iso = gmdate('Y-m-d\TH:i:s', $t);
$an = arbeitnow_brutes(['data' => [
    ['title' => '2D Animator (m/w/d)', 'company_name' => 'Studio Berlin', 'description' => '<p>2D animation, cut-out rigs in Toon Boom Harmony.</p>', 'remote' => false, 'url' => 'https://www.arbeitnow.com/jobs/a', 'tags' => ['Animation'], 'job_types' => ['Full-time'], 'location' => 'Berlin', 'created_at' => $t],
    ['title' => 'Werkstudent Finance', 'company_name' => 'X', 'description' => 'Finance.', 'remote' => false, 'url' => 'https://www.arbeitnow.com/jobs/b', 'tags' => [], 'job_types' => [], 'location' => 'Hamburg', 'created_at' => $t],
]]);
$r = retenir_agregateur($an, 'arbeitnow', 'A', 'n');
verifier(count($r) === 1, 'Arbeitnow : une offre d’animation retenue (' . count($r) . ')');
$re = remotive_brutes(['jobs' => [
    ['title' => '2D Animator', 'company_name' => 'Remote Studio', 'description' => '2D animation for explainer videos.', 'tags' => ['animation', '2d'], 'url' => 'https://remotive.com/remote-jobs/design/a', 'job_type' => 'contract', 'publication_date' => $iso, 'candidate_required_location' => 'Worldwide'],
    ['title' => '2D Animator', 'company_name' => 'US Only', 'description' => '2D animation.', 'tags' => '', 'url' => 'https://remotive.com/remote-jobs/design/b', 'job_type' => 'contract', 'publication_date' => $iso, 'candidate_required_location' => 'USA'],
]]);
$r = retenir_agregateur($re, 'remotive', 'R', 'n');
verifier(count($r) === 1 && $r[0]['entreprise'] === 'Remote Studio', 'Remotive : ouverte au monde retenue, réservée aux États-Unis écartée (' . count($r) . ')');
$ba = ba_brutes(['ergebnisliste' => [
    ['referenznummer' => '10000-1-S', 'stellenangebotsTitel' => '2D Animator / Animatorin (w/m/d)', 'hauptberuf' => 'Animator', 'alleBerufe' => ['Animator'], 'firma' => 'Trickfilm GmbH', 'stellenlokationen' => [['adresse' => ['ort' => 'München', 'land' => 'DEUTSCHLAND']]], 'veroeffentlichungszeitraum' => ['von' => gmdate('Y-m-d', $t)]],
]]);
verifier(count($ba) === 1 && str_starts_with($ba[0]['lien'], 'https://www.arbeitsagentur.de/jobsuche/jobdetail/'), 'Bundesagentur : lien vers la fiche');
$r = retenir_agregateur($ba, 'bundesagentur', 'B', 'n');
verifier(count($r) === 1, 'Bundesagentur : offre retenue (' . count($r) . ')');
$jt = jobtech_brutes(['hits' => [
    ['id' => '123', 'headline' => '2D animator till animationsstudio', 'description' => ['text' => '2D animation för tv-serie.'], 'employer' => ['name' => 'Studio Malmö'], 'workplace_address' => ['municipality' => 'Malmö'], 'publication_date' => $iso, 'application_deadline' => gmdate('Y-m-d\TH:i:s', time() + 20 * 86400), 'webpage_url' => 'https://arbetsformedlingen.se/platsbanken/annonser/123'],
]]);
$r = retenir_agregateur($jt, 'jobtech', 'J', 'n');
verifier(count($r) === 1 && $r[0]['lieu']['pays'] !== null, 'JobTech : offre retenue en Suède (' . count($r) . ')');
echo "5 contrôles des sources ouvertes PHP réussis\n";

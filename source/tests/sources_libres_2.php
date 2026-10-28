<?php
// Contrôle hors ligne : Working Nomads, The Muse, Jobindex, Coroflot.
set_error_handler(function ($n, $m, $f, $l) { fwrite(STDERR, "Avertissement PHP : $m ($l)\n"); exit(1); });
define('KAMI_SANS_RUN', true);
require __DIR__ . '/../client/public/veille/veille.php';
function verifier($ok, $message) { if (!$ok) { fwrite(STDERR, $message . PHP_EOL); exit(1); } }
$iso = gmdate('c', time() - 2 * 86400); $rss = gmdate('D, d M Y H:i:s', time() - 2 * 86400) . ' GMT';
$wn = workingnomads_brutes([['url' => 'https://www.workingnomads.com/job/go/1/', 'title' => '2D Animator', 'description' => '<p>2D animation for explainer videos, After Effects.</p>', 'company_name' => 'Remote Studio', 'category_name' => 'Design', 'tags' => 'animation', 'location' => 'Europe', 'pub_date' => $iso]]);
verifier(count(retenir_agregateur($wn, 'wn', 'W', 'n')) === 1, 'Working Nomads : offre retenue');
$tm = themuse_brutes(['results' => [['name' => '2D Animator', 'contents' => '<p>2D animation for a TV series.</p>', 'company' => ['name' => 'Studio'], 'locations' => [['name' => 'London, United Kingdom']], 'publication_date' => $iso, 'refs' => ['landing_page' => 'https://www.themuse.com/jobs/studio/2d-animator']]]]);
verifier(count(retenir_agregateur($tm, 'tm', 'T', 'n')) === 1, 'The Muse : offre de Londres retenue');
$xml = '<rss><channel><item><title>2D Animator, Sun Creature Studio</title><link>https://www.jobindex.dk/vis-job/h1</link><description>2D animation til tegnefilm i København.</description><pubDate>' . $rss . '</pubDate></item><item><title>Teknisk driftskoordinator, Lemvigh-Müller A/S</title><link>https://www.jobindex.dk/vis-job/h2</link><description>Herlev.</description><pubDate>' . $rss . '</pubDate></item></channel></rss>';
$ji = flux_offres_brutes($xml, 'DK');
$r = retenir_agregateur($ji, 'ji', 'J', 'n');
verifier(count($r) === 1 && $r[0]['entreprise'] === 'Sun Creature Studio', 'Jobindex : animateur retenu, poste technique écarté (' . count($r) . ')');
$xml = '<rss><channel><item><title><![CDATA[Studio Bulle is seeking a 2D Animator]]></title><link>https://www.coroflot.com/design-jobs/a-1</link><description><![CDATA[Paris, France]]></description><pubDate>' . $rss . '</pubDate></item></channel></rss>';
$co = flux_offres_brutes($xml, '');
verifier(count($co) === 1 && $co[0]['entreprise'] === 'Studio Bulle' && $co[0]['titre'] === '2D Animator', 'Coroflot : employeur et poste séparés');
echo "4 contrôles des sources ouvertes (2) PHP réussis\n";

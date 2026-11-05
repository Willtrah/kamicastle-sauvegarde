<?php
// Contrôle hors ligne de Google Jobs (5 novembre 2026) : dates, choix du lien, LinkedIn jamais visité, plafond, annonces retenues.
define('KAMI_SANS_RUN', true);
require __DIR__ . '/../client/public/veille/veille.php';
function verifier($ok, $message) { if (!$ok) { fwrite(STDERR, $message . PHP_EOL); exit(1); } }
$n = 0;
function egal($a, $b, $m) { global $n; verifier($a === $b, $m . ' : ' . var_export($a, true)); $n++; }

$PRIVE = sys_get_temp_dir() . '/kami-gj-' . bin2hex(random_bytes(4));
@mkdir($PRIVE, 0700, true);

// Dates : absolues, relatives en plusieurs langues ; rien d'inventé sans date.
egal(gj_date('2026-11-04 21:44:32 +00:00'), '2026-11-04', 'date absolue DataForSEO');
egal(gj_date('3 days ago'), gmdate('Y-m-d', time() - 3 * 86400), 'il y a 3 jours (anglais)');
egal(gj_date('il y a 2 jours'), gmdate('Y-m-d', time() - 2 * 86400), 'il y a 2 jours');
egal(gj_date('vor 1 Woche'), gmdate('Y-m-d', time() - 7 * 86400), 'allemand, une semaine');
egal(gj_date('11 hours ago'), gmdate('Y-m-d'), 'quelques heures');
egal(gj_date('30+ days ago'), gmdate('Y-m-d', time() - 30 * 86400), '30 jours et plus');
egal(gj_date(''), null, 'sans date');
egal(gj_date('1 week ago'), gmdate('Y-m-d', time() - 7 * 86400), 'une semaine (anglais)');

// Lien : le site du studio ou HelloWork avant LinkedIn ; LinkedIn seul est gardé mais non contrôlé ; Google jamais.
egal(gj_lien(['https://www.linkedin.com/jobs/view/123/', 'https://www.hellowork.com/fr-fr/emplois/1.html']), ['https://www.hellowork.com/fr-fr/emplois/1.html', false], 'HelloWork avant LinkedIn');
egal(gj_lien(['https://fr.indeed.com/viewjob?jk=abc']), ['https://fr.indeed.com/viewjob?jk=abc', true], 'Indeed seul : non contrôlé');
egal(gj_lien(['https://www.google.com/search?q=x', 'http://exemple.fr']), ['', false], 'ni Google ni http');
egal(autoriser_hote_externe('https://www.linkedin.com/jobs/view/123/'), false, 'LinkedIn jamais visité');
egal(autoriser_hote_externe('https://fr.indeed.com/viewjob?jk=abc'), false, 'Indeed jamais visité');

// Annonce SerpApi : retenue, source et via affichés, salaire capté ; LinkedIn seul signalé.
$hier = gmdate('Y-m-d', time() - 86400);
$x = gj_brute('Animateur 2D cut-out (H/F)', 'Studio Exemple', 'Paris, France', 'FR', 'via HelloWork', ['https://www.hellowork.com/fr-fr/emplois/1.html'],
    'Animation 2D cut-out sur Toon Boom Harmony pour une série animée. Salaire : 2 400 € brut par mois.', '1 day ago', '2,4K € par mois', 'CDD', 'SerpApi');
egal([$x['via'], $x['pub'], $x['salaire']['source']], ['HelloWork', $hier, 'Google Jobs'], 'annonce lue');
$r = gj_retenir([$x], 'google-jobs-serpapi', 'Google Jobs');
egal(count($r), 1, 'annonce retenue');
egal($r[0]['sources'][0]['nom'], 'Google Jobs, via HelloWork', 'source affichée');
$y = gj_brute('2D Animator', 'Studio', 'London, UK', 'GB', 'via LinkedIn', ['https://www.linkedin.com/jobs/view/42/'], 'Toon Boom Harmony, 2D animated series.', '2 days ago', '', 'Full-time', 'SerpApi');
$r = gj_retenir([$y], 'google-jobs-serpapi', 'Google Jobs');
egal([count($r), $r[0]['_nonControle'] ?? false, str_contains($r[0]['contactsNote'], 'ne visite jamais LinkedIn')], [1, true, true], 'LinkedIn seul : retenue, non contrôlée');
$z = gj_brute('Animateur 2D', 'Studio', 'Paris', 'FR', 'via X', ['https://exemple.fr/a'], 'Animation 2D', '', '', '', 'SerpApi');
$rz = gj_retenir([$z], 'google-jobs-serpapi', 'Google Jobs');
egal([count($rz), array_key_exists('datePublication', $rz[0]) ? $rz[0]['datePublication'] : 'absente'], [1, null], 'sans date : gardée, sans date inventée');
$w = gj_brute('Senior Gameplay Animator', 'Jeux', 'Paris', 'FR', 'via X', ['https://exemple.fr/b'], 'Unreal Engine, Maya, motion capture.', '1 day ago', '', '', 'SerpApi');
egal(count(gj_retenir([$w], 'google-jobs-serpapi', 'Google Jobs')), 0, 'hors métier : écartée');

// Plafond : la dépense du mois s'additionne ; tour des recherches.
egal(gj_budget('serpapi'), 0.0, 'budget vide');
gj_budget('serpapi', 3); gj_budget('serpapi', 2);
egal(gj_budget('serpapi'), 5.0, 'recherches comptées');
$a = gj_recherches('serpapi', 4); $b = gj_recherches('serpapi', 4);
egal([count($a), $a === $b], [4, false], 'les recherches tournent');
egal(count(array_filter(gj_recherches('dataforseo', count(GOOGLE_JOBS_RECHERCHES)), fn($q) => $q[1] === 'FR')), 10, 'toute la France à chaque passage');

// Sans clé : source non configurée, rien d'appelé.
$GLOBALS['CLES_API'] = $PRIVE . '/cles_absentes.json';
egal(source_google_jobs_serpapi()['etat']['statut'], 'non_configuree', 'SerpApi sans clé');
egal(source_google_jobs_dataforseo()['etat']['statut'], 'non_configuree', 'DataForSEO sans clé');

// Annonce absente d'un passage : sa dernière vue ne bouge pas (elle part après JOURS_GARDE jours sans être revue).
egal(kami_dernier_ok(['_absente' => true], '2026-11-01T00:00:00Z', '2026-11-05T00:00:00Z'), '2026-11-01T00:00:00Z', 'absente : dernière vue gardée');
egal(kami_dernier_ok([], '2026-11-01T00:00:00Z', '2026-11-05T00:00:00Z'), '2026-11-05T00:00:00Z', 'revue : dernière vue à jour');
egal(JOURS_GARDE, 7, 'une semaine de garde');

array_map('unlink', glob($PRIVE . '/*') ?: []); @rmdir($PRIVE);
echo $n . " contrôles Google Jobs PHP réussis\n";

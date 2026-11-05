<?php
// Contrôle hors ligne des salaires publiés (4 novembre 2026) : champs des sources, fiches JSON-LD, phrases du texte.
define('KAMI_SANS_RUN', true);
require __DIR__ . '/../client/public/veille/veille.php';
function verifier($ok, $message) { if (!$ok) { fwrite(STDERR, $message . PHP_EOL); exit(1); } }
$n = 0;
function egal($a, $b, $m) { global $n; verifier($a === $b, $m . ' : ' . var_export($a, true)); $n++; }

// Périodes écrites par les API et les fiches.
egal(periode_salaire('YEAR'), 'an', 'unitText YEAR');
egal(periode_salaire('per-month-salary'), 'mois', 'Lever par mois');
egal(periode_salaire('1 HOUR'), 'heure', 'Ashby par heure');
egal(periode_salaire('Jam Filled pay range The salary range provided is based on a weekly rate'), 'semaine', 'Greenhouse à la semaine');
egal(periode_salaire('annual'), 'an', 'Himalayas annuel');
egal(periode_salaire('Y'), 'an', 'lettre Y');
egal(periode_salaire('Vancouver Pay Range'), null, 'période inconnue');

// Fiche JSON-LD : baseSalary lu, estimatedSalary jamais.
egal(salaire_jsonld(['@type' => 'MonetaryAmount', 'currency' => 'GBP', 'value' => ['minValue' => 28000, 'maxValue' => 32000, 'unitText' => 'YEAR']], 'fiche'),
    ['min' => 28000.0, 'max' => 32000.0, 'devise' => 'GBP', 'periode' => 'an', 'texte' => null, 'source' => 'fiche'], 'baseSalary fourchette');
egal(salaire_jsonld(['currency' => 'USD', 'value' => ['value' => '50.00', 'unitText' => 'HOUR']], 'fiche')['periode'], 'heure', 'baseSalary horaire');
egal(salaire_jsonld(null, 'fiche'), null, 'sans baseSalary');
$offre = offre_depuis_jsonld(['title' => '2D Animator', 'hiringOrganization' => ['name' => 'Studio'], 'description' => 'Animation 2D.',
    'estimatedSalary' => ['currency' => 'EUR', 'value' => ['minValue' => 30000, 'maxValue' => 40000, 'unitText' => 'YEAR']]], ['id' => 's', 'nom' => 'S'], 'https://studio.example/poste');
egal($offre['salairePublie'], null, 'estimatedSalary ignoré');

// Greenhouse (centimes) et Ashby (composante Salary).
$g = salaire_greenhouse([['min_cents' => 110000, 'max_cents' => 160000, 'currency_type' => 'CAD', 'title' => 'Jam Filled pay range',
    'blurb' => '<p><em>The salary range provided is based on a weekly rate, for a full-time (40-hour per week) position.</em></p>']]);
egal([$g['min'], $g['max'], $g['devise'], $g['periode'], $g['source']], [1100.0, 1600.0, 'CAD', 'semaine', 'Greenhouse'], 'Greenhouse hebdomadaire');
$a = salaire_ashby(['summaryComponents' => [['compensationType' => 'Equity', 'minValue' => 1], ['compensationType' => 'Salary', 'interval' => '1 YEAR', 'minValue' => 45000, 'maxValue' => 60000, 'currencyCode' => 'EUR']]]);
egal([$a['min'], $a['max'], $a['devise'], $a['periode']], [45000.0, 60000.0, 'EUR', 'an'], 'Ashby salaire annuel');
egal(salaire_ashby(['compensationTierSummary' => null, 'summaryComponents' => []]), null, 'Ashby sans rémunération');

// Champ sans montant mais avec libellé (Remotive), champ incomplet.
egal(salaire_champ(null, null, '', null, 'Remotive', '$20k -$35k'), ['texte' => '$20k -$35k', 'source' => 'Remotive'], 'libellé seul');
egal(salaire_champ(0, 0, 'EUR', 'an', 'X'), null, 'montants nuls');
egal(salaire_champ(30000, 40000, 'euro', 'an', 'X'), null, 'devise non ISO');

// Phrases du texte complet : seulement celles qui chiffrent une rémunération.
$t = "Nous recrutons un animateur.\nPay: £540 - £600 p/w (£28,080 - £31,200 per annum)\nOur revenue grew to $10M last year.\nSalaire : 150 à 160 € brut/jour, selon expérience.";
egal(phrases_salaire($t), "Pay: £540 - £600 p/w (£28,080 - £31,200 per annum)\nSalaire : 150 à 160 € brut/jour, selon expérience.", 'phrases de salaire');
egal(phrases_salaire('Studio de 45 personnes, 3 séries en 2025.'), '', 'aucune phrase sans montant');

// Une annonce d'agrégateur garde son champ salaire jusqu'à l'offre publiée.
$hier = gmdate('Y-m-d', time() - 86400);
$r = retenir_agregateur([[
    'titre' => '2D Animator', 'lien' => 'https://example.org/jobs/1', 'desc' => '2D animation for a TV series, Toon Boom Harmony cut-out rigs.',
    'entreprise' => 'Studio', 'ville' => 'London', 'pays' => 'GB', 'texteLieu' => 'London', 'distance' => false, 'pub' => $hier, 'fin' => null, 'type' => '',
    'salaire' => salaire_champ(65000, 90000, 'GBP', 'an', 'Himalayas'),
]], 'himalayas', 'Himalayas', 'note');
egal(count($r), 1, 'annonce retenue');
egal($r[0]['salairePublie']['source'] ?? null, 'Himalayas', 'champ salaire transmis');

// Doublons : le salaire chiffré d'une autre source complète la version gardée.
$base = ['entreprise' => 'Studio', 'titre' => '2D Animator', 'lieu' => ['ville' => 'London'], 'sources' => [['sourceId' => 'a']], 'contacts' => []];
$d = dedoublonner_offres([$base + ['salairePublie' => ['texte' => 'Salary: competitive', 'source' => 'texte']], ['sources' => [['sourceId' => 'b']], 'salairePublie' => ['min' => 30000, 'max' => 35000, 'devise' => 'GBP', 'periode' => 'an', 'texte' => null, 'source' => 'Reed']] + $base]);
egal(count($d), 1, 'doublon fusionné');
egal($d[0]['salairePublie']['source'], 'Reed', 'le champ chiffré complète la version gardée');

// Agrégateurs : Adzuna seulement quand le salaire n'est pas prédit ; Reed sans période ; Careerjet et Jooble.
$a1 = adzuna_brute(['title' => '2D Animator', 'redirect_url' => 'https://www.adzuna.co.uk/jobs/land/ad/1', 'salary_min' => 28000, 'salary_max' => 32000, 'salary_is_predicted' => '0'], 'gb');
egal([$a1['salaire']['min'], $a1['salaire']['devise'], $a1['salaire']['periode'], $a1['salaire']['source']], [28000.0, 'GBP', 'an', 'Adzuna'], 'Adzuna publié');
$a2 = adzuna_brute(['title' => 'Layout Artist', 'redirect_url' => 'https://www.adzuna.co.uk/jobs/land/ad/2', 'salary_min' => 38114, 'salary_max' => 38114, 'salary_is_predicted' => '1'], 'gb');
egal($a2['salaire'], null, 'Adzuna prédit écarté');
egal(adzuna_brute(['title' => 'X', 'salary_min' => 30000], 'fr')['salaire'], null, 'Adzuna sans indication : écarté');
$rb = reed_brutes(['results' => [['jobTitle' => 'Motion Designer', 'jobUrl' => 'https://www.reed.co.uk/jobs/x/1', 'minimumSalary' => 35000, 'maximumSalary' => 37000, 'currency' => 'GBP']]]);
egal([$rb[0]['salaire']['min'], $rb[0]['salaire']['max'], $rb[0]['salaire']['periode']], [35000.0, 37000.0, null], 'Reed sans période');
$cj = careerjet_brutes(['jobs' => [['title' => '2D Animator', 'url' => 'https://jobviewtrack.com/x', 'salary' => '£400 - £450 per day', 'salary_min' => 400, 'salary_max' => 450, 'salary_currency_code' => 'GBP', 'salary_type' => 'D']]], 'en_GB');
egal([$cj[0]['salaire']['periode'], $cj[0]['salaire']['texte']], ['jour', '£400 - £450 per day'], 'Careerjet par jour');
$jb = jooble_brutes(['jobs' => [['title' => '2D Animator', 'link' => 'https://jooble.org/desc/1', 'salary' => '£30,000 - £35,000 a year']]], 'United Kingdom');
egal($jb[0]['salaire'], ['texte' => '£30,000 - £35,000 a year', 'source' => 'Jooble'], 'Jooble libellé');

echo $n . " contrôles salaires PHP réussis\n";

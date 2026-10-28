<?php
// Contrôle hors ligne : jobs.ch, articles de recrutement des sites du métier, plateforme Recruitee.
set_error_handler(function ($n, $m, $f, $l) { fwrite(STDERR, "Avertissement PHP : $m ($l)\n"); exit(1); });
define('KAMI_SANS_RUN', true);
require __DIR__ . '/../client/public/veille/veille.php';
function verifier($ok, $message) { if (!$ok) { fwrite(STDERR, $message . PHP_EOL); exit(1); } }
$t = gmdate('c', time() - 2 * 86400); $rss = gmdate('D, d M Y H:i:s', time() - 2 * 86400) . ' +0000';
$js = jobsch_brutes(['documents' => [
    ['job_id' => 'a1', 'title' => 'Animateur 2D (H/F)', 'preview' => 'Studio d’animation 2D à Genève, cut-out sous Toon Boom Harmony.', 'company_name' => 'Studio Genève', 'place' => 'Genève', 'publication_date' => $t, 'is_active' => true, '_links' => ['detail_fr' => ['href' => 'https://www.jobs.ch/fr/offres-emplois/detail/a1/']]],
    ['job_id' => 'a2', 'title' => 'Animateur-trice en accueil extrascolaire', 'preview' => 'Accueil des enfants.', 'company_name' => 'Ville', 'place' => 'Fribourg', 'publication_date' => $t, 'is_active' => true],
]]);
$r = retenir_agregateur($js, 'jobsch', 'J', 'n');
verifier(count($r) === 1 && $r[0]['entreprise'] === 'Studio Genève', 'jobs.ch : l’animateur 2D est retenu, pas l’animateur périscolaire (' . count($r) . ')');
verifier(article_de_recrutement('JAM Media Hiring 2D Character Animators') && article_de_recrutement('Job Connections Roundup: Blue Zoo, Thunder Lotus') && !article_de_recrutement('Annecy 2026: the winners') && !article_de_recrutement('CLOSED - Telegael are Hiring - Layout Artist'), 'Repérage des articles de recrutement');
$xml = '<rss><channel><item><title>JAM Media Hiring 2D Character Animators</title><link>https://animationireland.com/?p=6960</link><pubDate>' . $rss . '</pubDate><description><![CDATA[JAM Media in Dublin, Ireland is hiring 2D character animators (Toon Boom Harmony) for a new TV series.]]></description></item><item><title>Festival news</title><link>https://animationireland.com/?p=1</link><pubDate>' . $rss . '</pubDate><description>News.</description></item></channel></rss>';
[$n, $b] = flux_metier_brutes($xml);
verifier($n === 2 && count($b) === 1 && $b[0]['entreprise'] === 'JAM Media', 'Flux du métier : un article de recrutement sur deux');
$r = retenir_agregateur($b, 'animationireland', 'A', 'n');
verifier(count($r) === 1 && ($r[0]['lieu']['codePays'] ?? null) === 'IE', 'Flux du métier : l’article est retenu, en Irlande (' . json_encode($r[0]['lieu'] ?? null) . ')');
verifier(url_liste_ats(['type' => 'recruitee', 'slug' => 'framestore']) === 'https://framestore.recruitee.com/api/offers/' && hote_autorise('https://framestore.recruitee.com/api/offers/'), 'Recruitee : adresse et hôte autorisés');
$x = personio_vers_tableau('<workzag-jobs><position><id>12</id><office>Hamburg</office><name>2D Animator (m/w/d)</name><jobDescriptions><jobDescription><name>Aufgaben</name><value><![CDATA[<p>2D animation in Toon Boom Harmony</p>]]></value></jobDescription></jobDescriptions><employmentType>permanent</employmentType><createdAt>2026-10-20T10:00:00+00:00</createdAt></position></workzag-jobs>');
verifier(is_array($x) && $x['positions'][0]['name'] === '2D Animator (m/w/d)' && str_contains($x['positions'][0]['texte'], 'Toon Boom') && hote_autorise('https://deck13.jobs.personio.de/xml'), 'Personio : lecture du flux XML');
echo "6 contrôles studios et flux du métier PHP réussis\n";

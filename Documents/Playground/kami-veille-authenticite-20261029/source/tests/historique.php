<?php
require __DIR__ . '/../client/public/veille/historique.php';
function verifier($ok, $message) { if (!$ok) { fwrite(STDERR, $message . PHP_EOL); exit(1); } }
$a = ['id'=>'a','origine'=>'reelle','titre'=>'ancien','urlOrigine'=>'https://studio.fr/jobs/123'];
$b = ['id'=>'b','origine'=>'reelle','titre'=>'nouveau','urlOrigine'=>'https://studio.fr/jobs/456'];
$h = kami_historique([], [$a], [$b]);
verifier(count($h) === 2, 'Une collecte ne doit pas effacer une ancienne offre');
verifier(kami_archives($h, [$b]) === [$a], 'Les offres actuelles ne sont pas des archives');
verifier(count(kami_historique($h, [$b], [])) === 2, 'Une collecte vide conserve tout');
$a2 = array_merge($a, ['titre'=>'actualisé']);
$h2 = kami_historique($h, [$b], [$a2]);
verifier(count($h2) === 2 && $h2[0]['titre'] === 'actualisé', 'Réapparition sans doublon, données actuelles prioritaires');
verifier(kami_archives($h2, [$a2]) === [$b], 'Une offre revenue sort des archives');
verifier(kami_historique([], [['id'=>'x','origine'=>'exemple']], []) === [], 'Pas de démonstration fictive');
echo "6 contrôles historiques PHP réussis\n";

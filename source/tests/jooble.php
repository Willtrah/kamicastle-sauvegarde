<?php
// Contrôle hors ligne de la lecture Jooble : une réponse type devient des offres retenues pour Joanna.
define('KAMI_SANS_RUN', true);
require __DIR__ . '/../client/public/veille/veille.php';
function verifier($ok, $message) { if (!$ok) { fwrite(STDERR, $message . PHP_EOL); exit(1); } }
$jour = gmdate('Y-m-d', time() - 2 * 86400) . 'T00:00:00.0000000';
$d = ['totalCount' => 2, 'jobs' => [
    ['title' => 'Animateur 2D cut-out', 'location' => 'Angoulême', 'snippet' => 'Animation 2D cut-out sous Toon Boom Harmony.', 'type' => 'CDD', 'link' => 'https://jooble.org/desc/1', 'company' => 'Studio', 'updated' => $jour],
    ['title' => 'Vendeur', 'location' => 'Lyon', 'snippet' => 'Vente en magasin.', 'type' => 'CDI', 'link' => 'https://jooble.org/desc/2', 'company' => 'Magasin', 'updated' => $jour],
]];
$b = jooble_brutes($d, 'France');
verifier(count($b) === 2 && $b[0]['pays'] === 'FR' && $b[0]['pub'] !== null, 'Lecture des annonces Jooble (date ' . var_export($b[0]['pub'] ?? null, true) . ')');
$r = retenir_agregateur($b, 'jooble', 'Jooble', 'note');
verifier(count($r) === 1 && $r[0]['titre'] === 'Animateur 2D cut-out', 'Seule l’annonce d’animation est retenue (' . count($r) . ')');
echo "2 contrôles Jooble PHP réussis\n";

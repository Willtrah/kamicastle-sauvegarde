<?php
// Même filtre pour les fichiers statiques et le serveur : le mode dégradé ne ressuscite pas les rejets.
require __DIR__ . '/../client/public/veille/authenticite.php';
$STATIQUE = __DIR__ . '/../client/public/data';
$dest = $argv[1] ?? $STATIQUE;
foreach (['offres.json'=>true, 'historique_initial.json'=>false] as $nom=>$active) {
    $p = $dest . '/' . $nom;
    if (!is_file($p)) continue;
    $json = json_decode(file_get_contents($p), true, 512, JSON_THROW_ON_ERROR);
    $avant = count($json['offres'] ?? []);
    $json['offres'] = kami_offres_authentiques($json['offres'] ?? [], $active);
    file_put_contents($p, json_encode($json, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR));
    echo $nom.': '.$avant.' -> '.count($json['offres'])."\n";
}

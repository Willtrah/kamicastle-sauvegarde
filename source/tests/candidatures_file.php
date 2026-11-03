<?php
/** Recette du cycle durable, avec transport injecté : aucun email réel. */
declare(strict_types=1);
require __DIR__ . '/../client/public/chambre/candidatures-file.php';
$n = 0;
function verifier(bool $condition, string $message): void {
    global $n;
    if (!$condition) throw new RuntimeException($message);
    $n++;
}
function erreur_attendue(callable $action, string $message): void {
    try { $action(); } catch (RuntimeException $e) { verifier($e->getMessage() === $message, $e->getMessage()); return; }
    throw new RuntimeException('Erreur attendue : ' . $message);
}
$racine = sys_get_temp_dir() . '/kami-file-' . bin2hex(random_bytes(8));
mkdir($racine, 0700, true);
$offres = []; $dossiers = [];
for ($i = 1; $i <= 28; $i++) {
    $offres[] = ['id' => 'test-' . $i, 'origine' => 'reelle', 'titre' => 'Animation ' . $i, 'entreprise' => 'Studio fictif de test', 'contacts' => [['type' => 'email', 'valeur' => 'studio' . $i . '@example.org']]];
    $dossiers[] = ['id' => sprintf('%08x-1234-1234-1234-123456789abc', $i), 'offre' => 'test-' . $i, 'email' => 'studio' . $i . '@example.org', 'texte' => 'Lettre de test ' . $i, 'choisi' => true, 'relu' => true];
}
$appels = [];
$transport = function (array $m) use (&$appels): bool { $appels[] = $m['id']; return true; };
try {
    $file = candidature_file_modifier($racine, 'sauver', ['revision' => 0, 'dossiers' => $dossiers], $offres, null, 10000);
    verifier(count($file['dossiers']) === 28, 'La sélection entière doit être conservée.');
    candidature_file_worker($racine, $offres, $transport, 10000);
    verifier(count($appels) === 0, 'Pas de départ avant confirmation.');
    erreur_attendue(fn() => candidature_file_modifier($racine, 'lancer', ['revision' => $file['revision'], 'confirme' => 'non'], $offres), 'confirmation');
    erreur_attendue(fn() => candidature_file_modifier($racine, 'sauver', ['revision' => 0, 'dossiers' => $dossiers], $offres), 'conflit');
    $file = candidature_file_modifier($racine, 'lancer', ['revision' => $file['revision'], 'confirme' => 'oui'], $offres, null, 10000);
    verifier($file['restants'] === 28 && $file['consentement']['portee'] === 'selection_presente', 'Consentement sur le lot exact.');
    $file = candidature_file_worker($racine, $offres, $transport, 10000);
    verifier(count($appels) === 1 && $file['dossiers'][0]['etat'] === 'accepte', 'Premier départ unique.');
    candidature_file_worker($racine, $offres, $transport, 10030);
    verifier(count($appels) === 1, 'Cadence commune respectée.');
    $file = candidature_file_worker($racine, $offres, $transport, 10090);
    verifier(count($appels) === 2 && $file['restants'] === 26, 'Deuxième départ après délai.');
    $recharge = candidature_file_modifier($racine, 'etat', [], [], null, 10090);
    verifier($recharge['revision'] === $file['revision'] && $recharge['restants'] === 26, 'Reprise depuis le disque.');
    candidature_file_modifier($racine, 'pause', [], []);
    candidature_file_worker($racine, $offres, $transport, 10180);
    verifier(count($appels) === 2, 'Pause sans départ.');
    candidature_file_modifier($racine, 'reprendre', [], []);
    $file = candidature_file_worker($racine, array_values(array_filter($offres, fn($o) => $o['id'] !== 'test-3')), $transport, 10180);
    verifier(count($appels) === 2 && $file['etat'] === 'pause' && $file['dossiers'][2]['etat'] === 'refuse', 'Une offre expirée ne part pas.');
    candidature_file_modifier($racine, 'reprendre', [], []);
    $incertain = function () use (&$appels): bool { $appels[] = 'interruption'; throw new RuntimeException('connexion coupée'); };
    $file = candidature_file_worker($racine, $offres, $incertain, 10270);
    verifier($file['etat'] === 'pause' && $file['dossiers'][3]['etat'] === 'incertain', 'Incident mis en pause.');
    candidature_file_worker($racine, $offres, $transport, 10400);
    verifier(count($appels) === 3, 'Aucune répétition après résultat incertain.');
    candidature_file_modifier($racine, 'annuler', [], []);
    $file = candidature_file_worker($racine, $offres, $transport, 10500);
    verifier(count($appels) === 3 && $file['restants'] === 0 && $file['etat'] === 'annulee', 'Annulation des départs restants.');
    // Un deuxième lot ne peut pas réexpédier la même offre avec une autre lettre.
    $autre = $dossiers[0]; $autre['id'] = 'abcdefab-1234-1234-1234-123456789abc'; $autre['texte'] = 'Nouvelle formulation';
    $file = candidature_file_modifier($racine, 'sauver', ['revision' => $file['revision'], 'dossiers' => [$autre]], $offres, null, 10500);
    $file = candidature_file_modifier($racine, 'lancer', ['revision' => $file['revision'], 'confirme' => 'oui'], $offres, null, 10500);
    $file = candidature_file_worker($racine, $offres, $transport, 10500);
    verifier($file['dossiers'][0]['etat'] === 'doublon' && count($appels) === 3, 'Pas de doublon sous un nouvel identifiant.');
    // Compatibilité avec les anciennes tentatives qui ne stockaient pas « to ».
    candidature_ecrire($racine . '/candidatures.json', [['id' => 'ancien', 'offre' => 'test-5', 't' => 1000, 'etat' => 'accepte']]);
    $legacy = candidature_transmettre($racine, candidature_preparer(array_replace($dossiers[4], ['confirme' => 'oui']), $offres), null, $transport, 11000);
    verifier($legacy['err'] === 'doublon' && count($appels) === 3, 'Ancien journal protégé aussi.');
    file_put_contents($racine . '/candidatures.json', '{invalide');
    erreur_attendue(fn() => candidature_transmettre($racine, candidature_preparer(array_replace($dossiers[4], ['confirme' => 'oui']), $offres), null, $transport, 11000), 'lecture');
    verifier(count($appels) === 3, 'Journal corrompu : aucun départ.');
    echo "$n contrôles de file réussis ; transport simulé uniquement.\n";
} finally {
    // Uniquement les fichiers du répertoire temporaire créé par ce test.
    foreach (glob($racine . '/*') ?: [] as $f) if (is_file($f)) unlink($f);
    rmdir($racine);
}

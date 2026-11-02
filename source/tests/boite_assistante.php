<?php
declare(strict_types=1);

function boite_erreur(string $code, int $statut = 400): never
{
    throw new RuntimeException($code . ':' . $statut);
}

function boite_nettoyer(string $texte, int $max): string
{
    $t = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $texte) ?? '');
    return mb_substr($t, 0, $max, 'UTF-8');
}

require __DIR__ . '/../client/public/chambre/boite-assistante.php';

$n = 0;
function ok(bool $b, string $msg = 'échec test'): void
{
    global $n;
    if (!$b) {
        throw new RuntimeException($msg);
    }
    $n++;
}

function refuse_question(array $corps, string $attendu): void
{
    try {
        boite_question_valider($corps);
        throw new RuntimeException('accepté à tort');
    } catch (RuntimeException $e) {
        ok($e->getMessage() === $attendu, 'attendu ' . $attendu . ', reçu ' . $e->getMessage());
    }
}

$jour = boite_jour_paris(new DateTimeImmutable('2026-11-02T01:30:00+01:00'));
ok($jour['jour'] === '2026-11-02', 'jour Paris');
ok($jour['fin'] - $jour['debut'] === 86400, 'fenêtre de 24h');

ok(boite_est_technique('cPanel <cpanel@kamicastle.art>', 'Client configuration settings for joanna@kamicastle.art') === true, 'notice cPanel reconnue');
ok(boite_est_technique('Studio Fortiche <rh@forticheprod.com>', 'Entretien Animation 2D') === false, 'courrier studio non technique');

boite_question_valider(['consentement' => true, 'question' => 'Y a-t-il un entretien ?', 'ids' => ['100:1', '100:2']]);
ok(true, 'question valide acceptée');

refuse_question(['consentement' => false, 'question' => 'Test', 'ids' => ['100:1']], 'boite_ia_consentement:422');
refuse_question(['consentement' => true, 'question' => '   ', 'ids' => ['100:1']], 'boite_ia_question:422');
refuse_question(['consentement' => true, 'question' => 'Test', 'ids' => []], 'boite_ia_selection:422');
refuse_question(['consentement' => true, 'question' => 'Test', 'ids' => ['100:1', '100:1']], 'boite_ia_selection:422');
refuse_question(['consentement' => true, 'question' => 'Test', 'ids' => ['abc']], 'boite_ia_selection:422');

$messages = [
    ['id' => '100:7', 'sujet' => 'Entretien Animation 2D'],
    ['id' => '100:8', 'sujet' => 'Candidature bien reçue'],
];
$valide = boite_ia_reponse_valider(['reponse' => 'Fortiche propose un entretien.', 'sources' => ['100:7']], $messages);
ok($valide['reponse'] === 'Fortiche propose un entretien.' && count($valide['sources']) === 1 && $valide['sources'][0]['id'] === '100:7', 'réponse IA validée');

try {
    boite_ia_reponse_valider(['reponse' => 'Source inventée', 'sources' => ['100:999']], $messages);
    throw new RuntimeException('source inventée acceptée à tort');
} catch (RuntimeException $e) {
    ok($e->getMessage() === 'boite_ia_reponse:502', 'source hors sélection rejetée');
}

echo "$n contrôles boite-assistante réussis.\n";

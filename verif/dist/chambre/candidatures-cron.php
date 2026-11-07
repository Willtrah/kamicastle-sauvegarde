<?php
/** À installer explicitement dans le cron cPanel, jamais accessible par HTTP. */
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once __DIR__ . '/candidatures-file.php';
$prive = dirname(__DIR__, 2) . '/kami_prive';
try {
    // Jusqu'à trois départs par passage de cinq minutes, chacun à son créneau (90 s minimum entre deux,
    // 40 par heure au plus : candidature_prochain_envoi). Le passage ne dépasse jamais quatre minutes.
    $debut = time();
    $catalogue = candidature_catalogue($prive);
    for ($i = 0; $i < 3; $i++) {
        $file = candidature_file_worker($prive, $catalogue);
        if ($file['etat'] !== 'active' || $file['restants'] === 0) break;
        $attente = max(0, (int)$file['prochainEnvoi'] - time()) + 1;
        if (time() - $debut + $attente > 240) break;
        sleep($attente);
    }
    candidature_ecrire($prive . '/candidatures-cron.json', ['t' => time()]);
    echo json_encode(['ok' => true, 'etat' => $file['etat'], 'restants' => $file['restants']], JSON_THROW_ON_ERROR) . PHP_EOL;
} catch (Throwable $e) { fwrite(STDERR, 'File indisponible : ' . $e->getMessage() . PHP_EOL); exit(1); }

<?php
/** À installer explicitement dans le cron cPanel, jamais accessible par HTTP. */
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once __DIR__ . '/candidatures-file.php';
$prive = dirname(__DIR__, 2) . '/kami_prive';
try {
    $file = candidature_file_worker($prive, candidature_catalogue($prive));
    candidature_ecrire($prive . '/candidatures-cron.json', ['t' => time()]);
    echo json_encode(['ok' => true, 'etat' => $file['etat'], 'restants' => $file['restants']], JSON_THROW_ON_ERROR) . PHP_EOL;
} catch (Throwable $e) { fwrite(STDERR, 'File indisponible : ' . $e->getMessage() . PHP_EOL); exit(1); }

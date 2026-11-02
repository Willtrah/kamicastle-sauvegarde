<?php
/** Recette isolée, sans réseau ni IMAP réel : php -n -d extension=mbstring scripts/test-superkami-courrier.php */
declare(strict_types=1);
if (function_exists('imap_open')) throw new RuntimeException('Exécuter sans extension IMAP : les messages de ce test sont simulés.');
if (!function_exists('mb_strlen')) throw new RuntimeException('Activer mbstring pour ce test.');
define('SE_UID', 1);
define('FT_UID', 1);
function sortir(array $r, int $code = 200): never { throw new RuntimeException((string)($r['err'] ?? 'sortie') . ':' . $code); }
function imap_errors(): false { return false; }
function imap_mime_header_decode(string $s): array { return [(object)['charset' => 'UTF-8', 'text' => $s]]; }
function imap_search(mixed $imap, string $critere, int $flag): array { return array_map(fn($o) => $o->uid, $GLOBALS['mails']); }
function imap_fetch_overview(mixed $imap, string $ids, int $flag): array
{
    $mails = $GLOBALS['mails'];
    if (str_contains($ids, ':')) {
        [$debut, $fin] = array_map('intval', explode(':', $ids));
        return array_values(array_filter($mails, fn($o) => $o->uid >= $debut && $o->uid <= $fin));
    }
    $uids = array_map('intval', explode(',', $ids));
    return array_values(array_filter($mails, fn($o) => in_array($o->uid, $uids, true)));
}
require __DIR__ . '/../client/public/chambre/boite.php';
require __DIR__ . '/../client/public/chambre/boite-assistante.php';
$PRIVE = sys_get_temp_dir() . '/kami-courrier-test-' . bin2hex(random_bytes(6));
mkdir($PRIVE, 0700);
$nombre = 0;
function verifier(bool $ok, string $message): void { global $nombre; $nombre++; if (!$ok) throw new RuntimeException($message); }
function refus(callable $f, string $erreur): void
{
    try { $f(); } catch (RuntimeException $e) { verifier(str_starts_with($e->getMessage(), $erreur . ':'), 'Mauvaise erreur : ' . $e->getMessage()); return; }
    throw new RuntimeException('Refus attendu : ' . $erreur);
}
try {
    $ete = boite_jour_paris(new DateTimeImmutable('2026-03-29T12:00:00Z'));
    verifier($ete['fin'] - $ete['debut'] === 23 * 3600, 'Passage à l’heure d’été : journée de 23 h.');
    $hiver = boite_jour_paris(new DateTimeImmutable('2026-10-25T12:00:00Z'));
    verifier($hiver['fin'] - $hiver['debut'] === 25 * 3600, 'Passage à l’heure d’hiver : journée de 25 h.');
    verifier(boite_jour_paris(new DateTimeImmutable('2026-11-01T23:30:00Z'))['jour'] === '2026-11-02', 'Le jour de Paris ne suit pas UTC.');
    verifier(boite_est_technique('"cPanel" <cpanel@kamicastle.art>', 'Client configuration settings'), 'Notice cPanel technique.');
    verifier(!boite_est_technique('Ankama <jobs@example.com>', 'Client configuration artist'), 'Pas de classement technique par simple sujet.');
    verifier(!boite_est_technique('cpanel@kamicastle.art.evil.example', 'Client configuration settings'), 'Le domaine expéditeur doit être exact.');
    $base = ['question' => 'Ai-je une invitation ?', 'ids' => ['12:1'], 'consentement' => true];
    boite_question_valider($base);
    refus(fn() => boite_question_valider(array_merge($base, ['consentement' => false])), 'boite_ia_consentement');
    refus(fn() => boite_question_valider(array_merge($base, ['ids' => ['12:1', '12:1']])), 'boite_ia_selection');
    refus(fn() => boite_question_valider(array_merge($base, ['ids' => ['12:1,2']])), 'boite_ia_selection');
    refus(fn() => boite_question_valider(array_merge($base, ['question' => str_repeat('é', 1201)])), 'boite_ia_question');
    $messages = [['id' => '12:1', 'sujet' => 'Invitation à vérifier']];
    $reponse = boite_ia_reponse_valider(['reponse' => 'Ce message demande tes disponibilités.', 'sources' => ['12:1']], $messages);
    verifier($reponse['sources'][0]['sujet'] === $messages[0]['sujet'], 'Sujet de référence repris du serveur.');
    refus(fn() => boite_ia_reponse_valider(['reponse' => 'Inventé', 'sources' => ['12:900']], $messages), 'boite_ia_reponse');
    refus(fn() => boite_ia_reponse_valider(['reponse' => 'Sans source', 'sources' => []], $messages), 'boite_ia_reponse');
    verifier(boite_ia_etat()['disponible'] === false, 'Sans clé : IA honnêtement indisponible.');
    // 70 mails dont 68 aujourd’hui : le bilan doit dépasser la fenêtre des 50 aperçus.
    $jour = boite_jour_paris();
    $GLOBALS['mails'] = [];
    for ($i = 1; $i <= 70; $i++) $GLOBALS['mails'][] = (object)['uid' => $i,
        'udate' => $i === 1 ? $jour['debut'] - 1 : ($i === 2 ? $jour['fin'] : $jour['debut'] + 60),
        'subject' => 'Message ' . $i, 'from' => 'Studio <studio@example.com>', 'date' => 'date expéditeur volontairement sans rapport', 'seen' => false];
    $bilan = boite_bilan(null, 12, 70);
    verifier($bilan['aujourdHui'] === 68, 'Tous les messages reçus aujourd’hui, pas seulement les 50 derniers.');
    verifier(count($bilan['messages']) === 50 && $bilan['messages'][0]['id'] === '12:70', '50 derniers messages, plus récent en tête.');
    verifier($bilan['total'] === 70 && $bilan['messages'][0]['nonLu'], 'Total et non-lus conservés.');
    boite_ia_reserver(['plafond' => 1]);
    verifier(boite_ia_compteurs()['questions'] === 1, 'La question courrier utilise le quota partagé.');
    refus(fn() => boite_ia_reserver(['plafond' => 1]), 'boite_ia_quota');
    file_put_contents($PRIVE . '/planete_compteurs.json', '{invalide');
    refus(fn() => boite_ia_compteurs(), 'boite_ia_compteur');
    echo $nombre . " contrôles OK, aucun réseau, aucun email envoyé.\n";
} finally {
    foreach (['planete_compteurs.json', 'planete.lock'] as $nom) if (is_file($PRIVE . '/' . $nom)) unlink($PRIVE . '/' . $nom);
    rmdir($PRIVE);
}

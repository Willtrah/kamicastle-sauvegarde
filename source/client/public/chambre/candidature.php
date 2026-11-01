<?php
/** Appelé UNIQUEMENT après exiger_cle() dans api.php. Aucun secret SMTP côté client.
 * Transport local du serveur Namecheap, depuis la boîte réellement créée par le propriétaire.
 * La validation du destinataire se fait dans le catalogue serveur, pas dans le formulaire.
 */
declare(strict_types=1);

function candidature_preparer(array $p, array $offres): array
{
    foreach (['confirme', 'id', 'email', 'offre', 'texte'] as $champ) if (!isset($p[$champ]) || !is_string($p[$champ])) throw new RuntimeException('confirmation');
    if (($p['confirme'] ?? '') !== 'oui' || !preg_match('/^[a-f0-9-]{36}$/D', (string)($p['id'] ?? ''))) throw new RuntimeException('confirmation');
    $email = (string)($p['email'] ?? '');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]/', $email)) throw new RuntimeException('destinataire');
    $offre = null;
    foreach ($offres as $o) if (($o['id'] ?? '') === ($p['offre'] ?? '') && ($o['origine'] ?? '') === 'reelle') { $offre = $o; break; }
    if (!$offre) throw new RuntimeException('destinataire');
    $adresses = [];
    foreach ($offre['contacts'] ?? [] as $c) if (($c['type'] ?? '') === 'email') $adresses[] = $c['valeur'];
    if (!in_array($email, $adresses, true)) throw new RuntimeException('destinataire');
    $texte = trim((string)($p['texte'] ?? ''));
    if ($texte === '' || strlen($texte) > 30000 || str_contains($texte, "\0")) throw new RuntimeException('texte');
    $titre = preg_replace('/[\r\n\x00-\x1f]/', ' ', (string)($offre['titre'] ?? ''));
    return ['to' => $email, 'subject' => 'Candidature — ' . mb_substr($titre, 0, 180), 'text' => $texte, 'offre' => $offre['id'], 'id' => $p['id']];
}

function candidature_envoyer(): never
{
    global $PRIVE, $BAC;
    // Les bacs de recette ne peuvent jamais envoyer de candidature.
    if ($BAC !== '') sortir(['ok' => false, 'err' => 'bac'], 403);
    if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 6 * 1024 * 1024) sortir(['ok' => false, 'err' => 'cv'], 413);
    $snapshot = lire_json($PRIVE . '/veille/snapshot.json', []);
    require_once dirname(__DIR__) . '/veille/authenticite.php';
    $offres = kami_offres_authentiques($snapshot['offres'] ?? []);
    try { $m = candidature_preparer($_POST, $offres); }
    catch (RuntimeException $e) { sortir(['ok' => false, 'err' => $e->getMessage()], 422); }
    $pdf = null;
    if (isset($_FILES['cv']) && ($_FILES['cv']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
        $f = $_FILES['cv'];
        if ($f['error'] !== UPLOAD_ERR_OK || $f['size'] > 5 * 1024 * 1024 || !is_uploaded_file($f['tmp_name'])) sortir(['ok' => false, 'err' => 'cv'], 422);
        $pdf = file_get_contents($f['tmp_name']);
        if ($pdf === false || !str_starts_with($pdf, '%PDF-') || (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']) !== 'application/pdf') sortir(['ok' => false, 'err' => 'cv'], 422);
    }
    preparer_dossier($PRIVE, 0750);
    $verrou = @fopen($PRIVE . '/candidatures.lock', 'c');
    if ($verrou === false || !flock($verrou, LOCK_EX)) sortir(['ok' => false, 'err' => 'verrou'], 503);
    try {
    $resultat = (function () use ($m, $pdf, $PRIVE) {
        $fichier = $PRIVE . '/candidatures.json';
        $journal = lire_json($fichier, []);
        $empreinte = hash('sha256', $m['offre'] . '|' . $m['to'] . '|' . $m['text'] . '|' . ($pdf ?? ''));
        foreach ($journal as $ancien) {
            // Une réponse perdue ne doit jamais produire un second email.
            if (($ancien['id'] ?? '') === $m['id']) return ['ok' => ($ancien['etat'] ?? '') === 'accepte', 'err' => 'verification_requise'];
            if (($ancien['empreinte'] ?? '') === $empreinte && ($ancien['t'] ?? 0) > time() - 86400) return ['ok' => false, 'err' => 'doublon'];
        }
        if (count(array_filter($journal, fn($e) => ($e['t'] ?? 0) > time() - 86400)) >= 20) return ['ok' => false, 'err' => 'patience'];
        $journal = array_values(array_filter($journal, fn($e) => ($e['t'] ?? 0) > time() - 90 * 86400));
        $journal[] = ['id' => $m['id'], 'empreinte' => $empreinte, 'offre' => $m['offre'], 't' => time(), 'etat' => 'en_cours'];
        candidature_ecrire($fichier, $journal); // Réserver avant le transport : un arrêt ne doit pas doubler l'envoi.
        $frontiere = 'kami_' . bin2hex(random_bytes(18));
        $headers = ['From' => 'Joanna Albert <joanna@kamicastle.art>', 'Reply-To' => 'joanna@kamicastle.art', 'MIME-Version' => '1.0', 'Content-Type' => 'multipart/mixed; boundary="' . $frontiere . '"'];
        $body = '--' . $frontiere . "\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($m['text']));
        if ($pdf !== null) $body .= '--' . $frontiere . "\r\nContent-Type: application/pdf; name=CV-Joanna-Albert.pdf\r\nContent-Disposition: attachment; filename=CV-Joanna-Albert.pdf\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($pdf));
        $body .= '--' . $frontiere . "--\r\n";
        $ok = mail($m['to'], '=?UTF-8?B?' . base64_encode($m['subject']) . '?=', $body, $headers, '-fjoanna@kamicastle.art');
        $journal[array_key_last($journal)]['etat'] = $ok ? 'accepte' : 'refuse';
        candidature_ecrire($fichier, $journal);
        return ['ok' => $ok, 'err' => $ok ? null : 'transport'];
    })();
    } finally { flock($verrou, LOCK_UN); fclose($verrou); }
    sortir($resultat, $resultat['ok'] ? 200 : 409);
}

/** Aucun transport si la réservation ne peut pas être conservée atomiquement. */
function candidature_ecrire(string $chemin, array $journal): void
{
    $tmp = $chemin . '.' . bin2hex(random_bytes(8)) . '.tmp';
    $json = json_encode($journal, JSON_THROW_ON_ERROR);
    if (@file_put_contents($tmp, $json, LOCK_EX) === false || !@rename($tmp, $chemin)) {
        @unlink($tmp);
        sortir(['ok' => false, 'err' => 'ecriture'], 503);
    }
}

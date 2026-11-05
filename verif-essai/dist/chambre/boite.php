<?php
/** Courrier privé : appelé seulement après exiger_cle(). Lecture IMAP sans changement de drapeaux. */
declare(strict_types=1);

const BOITE_ADRESSE = 'joanna@kamicastle.art';
const BOITE_SERVEUR = '{server702.web-hosting.com:993/imap/ssl/validate-cert}INBOX';
const BOITE_AAD = 'kami-boite-v1|joanna@kamicastle.art';

function boite_erreur(string $code, int $status = 503): never
{
    sortir(['ok' => false, 'err' => $code], $status);
}

function boite_config_chemin(): string
{
    global $PRIVE;
    return $PRIVE . '/boite.json';
}

function boite_cle(string $sel): string
{
    $cle = normaliser_cle((string)($_SERVER['HTTP_X_KAMI_CLE'] ?? ''));
    if ($cle === '') boite_erreur('cle', 401);
    return hash_pbkdf2('sha256', $cle, $sel, 200000, 32, true);
}

/** Le mot de passe de messagerie ne quitte jamais le serveur dans une réponse. */
function boite_secret(): ?string
{
    $chemin = boite_config_chemin();
    if (!is_file($chemin)) return null;
    if (filesize($chemin) > 12000) boite_erreur('boite_reconnecter', 409);
    $cfg = json_decode((string)@file_get_contents($chemin), true);
    if (!is_array($cfg) || ($cfg['v'] ?? 0) !== 2) boite_erreur('boite_reconnecter', 409);
    $valeurs = [];
    foreach (['sel', 'iv', 'tag', 'chiffre'] as $champ) {
        if (!is_string($cfg[$champ] ?? null)) boite_erreur('boite_reconnecter', 409);
        $valeurs[$champ] = base64_decode($cfg[$champ], true);
        if ($valeurs[$champ] === false) boite_erreur('boite_reconnecter', 409);
    }
    if (strlen($valeurs['sel']) !== 16 || strlen($valeurs['iv']) !== 12 || strlen($valeurs['tag']) !== 16) boite_erreur('boite_reconnecter', 409);
    $secret = openssl_decrypt($valeurs['chiffre'], 'aes-256-gcm', boite_cle($valeurs['sel']), OPENSSL_RAW_DATA, $valeurs['iv'], $valeurs['tag'], BOITE_AAD);
    if (!is_string($secret) || $secret === '') boite_erreur('boite_reconnecter', 409);
    return $secret;
}

function boite_conserver(string $secret): void
{
    global $PRIVE;
    preparer_dossier($PRIVE, 0750);
    $sel = random_bytes(16);
    $iv = random_bytes(12);
    $tag = '';
    $chiffre = openssl_encrypt($secret, 'aes-256-gcm', boite_cle($sel), OPENSSL_RAW_DATA, $iv, $tag, BOITE_AAD, 16);
    if ($chiffre === false) boite_erreur('boite_indisponible');
    $json = json_encode(['v' => 2, 'sel' => base64_encode($sel), 'iv' => base64_encode($iv), 'tag' => base64_encode($tag), 'chiffre' => base64_encode($chiffre)], JSON_THROW_ON_ERROR);
    $chemin = boite_config_chemin();
    $tmp = $chemin . '.' . bin2hex(random_bytes(8)) . '.tmp';
    $ancienMasque = umask(0077);
    try {
        $h = @fopen($tmp, 'x');
        if ($h === false) boite_erreur('boite_ecriture');
        $ok = @chmod($tmp, 0600) && fwrite($h, $json) === strlen($json) && fflush($h);
        fclose($h);
        if (!$ok || !@rename($tmp, $chemin)) {
            @unlink($tmp);
            boite_erreur('boite_ecriture');
        }
    } finally { umask($ancienMasque); }
}

/** Cinq essais maximum par quart d'heure pour cette boîte, succès compris.
 * Réservation durable avant IMAP : un échec réseau ou de mot de passe compte aussi.
 */
function boite_reserver_connexion(): void
{
    global $PRIVE;
    preparer_dossier($PRIVE, 0750);
    $chemin = $PRIVE . '/boite-connexions.json';
    $ancienMasque = umask(0077);
    $verrou = @fopen($PRIVE . '/boite-connexions.lock', 'c');
    if ($verrou === false || !@flock($verrou, LOCK_EX)) boite_erreur('boite_indisponible');
    try {
        $essais = [];
        if (is_file($chemin)) {
            $brut = @file_get_contents($chemin, false, null, 0, 4097);
            $essais = is_string($brut) && strlen($brut) <= 4096 ? json_decode($brut, true) : null;
            if (!is_array($essais) || !array_is_list($essais)) boite_erreur('boite_indisponible');
            foreach ($essais as $t) if (!is_int($t)) boite_erreur('boite_indisponible');
        }
        $maintenant = time();
        $essais = array_values(array_filter($essais, fn($t) => $t > $maintenant - 900));
        if (count($essais) >= 5) boite_erreur('boite_patience', 429);
        $essais[] = $maintenant;
        $json = json_encode($essais, JSON_THROW_ON_ERROR);
        $tmp = $chemin . '.' . bin2hex(random_bytes(8)) . '.tmp';
        $h = @fopen($tmp, 'x');
        if ($h === false) boite_erreur('boite_indisponible');
        $ok = @chmod($tmp, 0600) && fwrite($h, $json) === strlen($json) && fflush($h);
        fclose($h);
        if (!$ok || !@rename($tmp, $chemin)) {
            @unlink($tmp);
            boite_erreur('boite_indisponible');
        }
    } finally {
        flock($verrou, LOCK_UN); fclose($verrou); umask($ancienMasque);
    }
}

function boite_connecter_imap(string $secret): mixed
{
    imap_timeout(IMAP_OPENTIMEOUT, 8);
    imap_timeout(IMAP_READTIMEOUT, 10);
    imap_timeout(IMAP_WRITETIMEOUT, 8);
    // OP_READONLY ouvre INBOX avec EXAMINE. Pas de novalidate-cert ni d'hôte configurable.
    $imap = @imap_open(BOITE_SERVEUR, BOITE_ADRESSE, $secret, OP_READONLY | OP_SILENT, 1);
    if ($imap === false) {
        imap_errors(); imap_alerts();
        boite_erreur('boite_connexion', 502);
    }
    return $imap;
}

function boite_nettoyer(string $s, int $max = 1000): string
{
    $s = mb_convert_encoding($s, 'UTF-8', 'UTF-8');
    $s = preg_replace('/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/u', '', $s) ?? '';
    return mb_substr($s, 0, $max, 'UTF-8');
}

function boite_entete(string $s): string
{
    $sortie = '';
    foreach (@imap_mime_header_decode($s) ?: [] as $morceau) {
        $texte = (string)$morceau->text;
        $charset = (string)$morceau->charset;
        if ($charset !== 'default') {
            try { $converti = @iconv($charset, 'UTF-8//IGNORE', $texte); } catch (ValueError) { $converti = false; }
            if ($converti !== false) $texte = $converti;
        }
        $sortie .= $texte;
    }
    return boite_nettoyer($sortie !== '' ? $sortie : $s);
}

function boite_resume(object $o, int $validite): array
{
    return [
        'id' => $validite . ':' . (int)$o->uid,
        'sujet' => boite_entete((string)($o->subject ?? '(Sans objet)')),
        'expediteur' => boite_entete((string)($o->from ?? 'Expéditeur non précisé')),
        'date' => boite_nettoyer((string)($o->date ?? ''), 100),
        'nonLu' => empty($o->seen),
    ];
}

/** Ne sélectionne que du texte sans pièce jointe ; au plus 50 parties et 6 niveaux. */
function boite_parties(object $structure, string $numero, array &$choix, int &$nombre, int $profondeur = 0): void
{
    if (++$nombre > 50 || $profondeur > 6) return;
    if (strtoupper((string)($structure->disposition ?? '')) === 'ATTACHMENT') return;
    foreach (array_merge($structure->parameters ?? [], $structure->dparameters ?? []) as $p) {
        if (in_array(strtolower((string)$p->attribute), ['filename', 'name'], true)) return;
    }
    $type = (int)($structure->type ?? -1);
    $sousType = strtoupper((string)($structure->subtype ?? ''));
    if ($type === 0 && in_array($sousType, ['PLAIN', 'HTML'], true) && (int)($structure->bytes ?? PHP_INT_MAX) <= 262144) {
        $choix[] = ['numero' => $numero === '' ? '1' : $numero, 'structure' => $structure, 'plain' => $sousType === 'PLAIN'];
    }
    if ($type === 1) foreach ($structure->parts ?? [] as $i => $partie) {
        boite_parties($partie, ($numero === '' ? '' : $numero . '.') . ($i + 1), $choix, $nombre, $profondeur + 1);
    }
}

function boite_texte(mixed $imap, int $uid): string
{
    $structure = @imap_fetchstructure($imap, $uid, FT_UID);
    if (!$structure) return 'Le contenu de ce message est indisponible.';
    $choix = []; $nombre = 0;
    boite_parties($structure, '', $choix, $nombre);
    if (!$choix) return 'Ce message ne contient pas de texte lisible ici, ou dépasse la limite de lecture. Ouvre la boîte complète pour le consulter.';
    usort($choix, fn($a, $b) => (int)$b['plain'] - (int)$a['plain']);
    $partie = $choix[0];
    $brut = @imap_fetchbody($imap, $uid, $partie['numero'], FT_UID | FT_PEEK);
    if (!is_string($brut) || strlen($brut) > 262144) return 'Message trop volumineux pour cet aperçu.';
    $encodage = (int)($partie['structure']->encoding ?? 0);
    if ($encodage === 3) $brut = base64_decode($brut, true) ?: '';
    elseif ($encodage === 4) $brut = quoted_printable_decode($brut);
    foreach ($partie['structure']->parameters ?? [] as $p) {
        if (strtolower((string)$p->attribute) === 'charset') {
            try { $converti = @iconv((string)$p->value, 'UTF-8//IGNORE', $brut); } catch (ValueError) { $converti = false; }
            if ($converti !== false) $brut = $converti;
        }
    }
    if (!$partie['plain']) {
        $brut = preg_replace('/<(script|style|head)\b[^>]*>.*?<\/\1>/is', '', $brut) ?? '';
        $brut = preg_replace('/<\s*(?:br\b[^>]*|\/(?:p|div|tr|li|h[1-6]))\s*>/i', "\n", $brut) ?? '';
        $brut = html_entity_decode(strip_tags($brut), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    }
    return boite_nettoyer($brut, 40000); // À afficher dans React comme texte, jamais via innerHTML.
}

function boite_action(string $action): never
{
    global $BAC;
    if ($BAC !== '') boite_erreur('boite_bac', 403);
    // Révocation possible même lorsque l'extension IMAP est temporairement indisponible.
    if ($action === 'boite_deconnecter') {
        $chemin = boite_config_chemin();
        if (is_file($chemin) && !@unlink($chemin)) boite_erreur('boite_ecriture');
        sortir(['ok' => true, 'connectee' => false]);
    }
    if (!function_exists('imap_open') || !function_exists('openssl_encrypt')) boite_erreur('boite_imap_indisponible');
    if ($action === 'boite_etat') sortir(['ok' => true, 'connectee' => boite_secret() !== null, 'adresse' => BOITE_ADRESSE]);
    $corps = json_decode((string)file_get_contents('php://input', false, null, 0, 8193), true);
    if (!is_array($corps)) $corps = [];
    if ($action === 'boite_connecter') {
        $secret = $corps['password'] ?? null;
        if (($corps['confirme'] ?? false) !== true || !is_string($secret) || $secret === '' || strlen($secret) > 1024) boite_erreur('boite_confirmation', 422);
        boite_reserver_connexion();
        $imap = boite_connecter_imap($secret);
        @imap_close($imap);
        boite_conserver($secret);
        sortir(['ok' => true, 'connectee' => true, 'adresse' => BOITE_ADRESSE]);
    }
    if (!in_array($action, ['boite_lister', 'boite_lire', 'boite_bilan', 'boite_question'], true)) boite_erreur('inconnu', 404);
    if (in_array($action, ['boite_bilan', 'boite_question'], true)) {
        require_once __DIR__ . '/boite-assistante.php';
        // Le consentement précède même la lecture des corps des messages sélectionnés.
        if ($action === 'boite_question') boite_question_valider($corps);
    }
    $secret = boite_secret();
    if ($secret === null) boite_erreur('boite_non_connectee', 409);
    $imap = boite_connecter_imap($secret);
    try {
        $statut = @imap_status($imap, BOITE_SERVEUR, SA_UIDVALIDITY | SA_MESSAGES);
        if (!$statut || !isset($statut->uidvalidity)) boite_erreur('boite_lecture', 502);
        $validite = (int)$statut->uidvalidity;
        if ($action === 'boite_bilan') {
            $reponse = boite_bilan($imap, $validite, (int)$statut->messages);
        } elseif ($action === 'boite_question') {
            $reponse = boite_question($imap, $validite, $corps);
        } elseif ($action === 'boite_lister') {
            $total = (int)$statut->messages;
            $apercus = $total > 0 ? @imap_fetch_overview($imap, max(1, $total - 19) . ':' . $total, 0) : [];
            if ($apercus === false) boite_erreur('boite_lecture', 502);
            $messages = array_map(fn($o) => boite_resume($o, $validite), array_reverse($apercus));
            $reponse = ['ok' => true, 'messages' => $messages, 'total' => $total];
        } else {
            $id = $corps['id'] ?? '';
            if (!is_string($id) || !preg_match('/^([0-9]{1,12}):([0-9]{1,12})$/D', $id, $m) || (int)$m[1] !== $validite || (int)$m[2] < 1) boite_erreur('boite_message_absent', 404);
            $uid = (int)$m[2];
            $apercus = @imap_fetch_overview($imap, (string)$uid, FT_UID);
            if (!$apercus || count($apercus) !== 1 || (int)$apercus[0]->uid !== $uid) boite_erreur('boite_message_absent', 404);
            $reponse = ['ok' => true, 'message' => array_merge(boite_resume($apercus[0], $validite), ['texte' => boite_texte($imap, $uid)])];
        }
    } finally {
        @imap_close($imap);
        imap_errors(); imap_alerts();
    }
    sortir($reponse);
}


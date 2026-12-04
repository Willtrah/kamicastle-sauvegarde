<?php
set_error_handler(function ($n, $m, $f, $l) { throw new ErrorException($m, 0, $n, $f, $l); });
define('KAMI_SANS_RUN', true);
require __DIR__ . '/../client/public/veille/veille.php';
function verifier($ok, $message) { if (!$ok) throw new RuntimeException($message); }
$base = ['id'=>'lever-studio-123', 'origine'=>'reelle', 'titre'=>'2D Animator', 'urlOrigine'=>'https://jobs.lever.co/studio/12345678-abcd-abcd-abcd-123456789abc', 'sources'=>[['sourceId'=>'lever-studio']]];
verifier(kami_raison_exclusion($base) === null, 'Un vrai poste ATS reste publié');
foreach (['https://studio.fr/careers/', 'https://studio.fr/fr/recrutement/', 'https://studio.fr/labs/page/jobs', 'https://screen.brussels/fr', 'https://studio.fr/emploi-formation/offres-demploi/'] as $url) {
    verifier(kami_raison_exclusion(array_merge($base, ['urlOrigine'=>$url])) !== null, 'Une page générale ne confirme pas le poste : '.$url);
}
verifier(!kami_url_generique('https://studio.fr/careers/?gh_jid=123456'), 'Identifiant ATS dans la query accepté');
verifier(kami_raison_exclusion(array_merge($base,['id'=>'reprise-123'])) !== null, 'Les anciennes reprises ne réapparaissent pas');
verifier(source_reprise()['offres'] === [], 'Aucun ancien titre reconfirmé par simples mots communs');
verifier(kami_raison_exclusion(array_merge($base,['titre'=>'2D Animator Talent Pool'])) !== null, 'Vivier distinct des postes ouverts');
verifier(kami_raison_exclusion(array_merge($base,['titre'=>'2D Animator Talent Pool']), false) === null, 'Un vrai vivier peut rester dans les archives');
verifier(!pertinence('PhD in Quantum Photovoltaics in 2D Materials','2D animation Harmony')['ok'], 'La physique ne devient pas un métier 2D');
verifier(pertinence('2D Animator', 'Toon Boom Harmony')['ok'], 'La 2D artistique reste pertinente');
verifier(kami_raison_exclusion(array_merge($base,['_fin'=>'2020-01-01'])) !== null, 'Date de clôture respectée');
verifier(kami_dernier_ok(['_sourceEnPanne'=>true], '2026-10-20', '2026-10-29') === '2026-10-20', 'Une panne ne rajeunit pas une offre');
verifier(kami_dernier_ok(['_sourceEnPanne'=>true,'_verifie'=>true], '2026-10-20', '2026-10-29') === '2026-10-29', 'Une nouvelle confirmation rajeunit une offre');
verifier(kami_historique([], [array_merge($base,['id'=>'reprise-123'])], [$base]) === [$base], 'Historique nettoyé aussi');
// Un ancien snapshot ne doit pas attendre six heures avant de perdre ses fausses reprises.
$SNAPSHOT = tempnam(sys_get_temp_dir(), 'kami-auth-');
try {
    file_put_contents($SNAPSHOT, json_encode(['maj'=>gmdate('c'), 'offres'=>[$base,array_merge($base,['id'=>'reprise-123'])], 'historique'=>[]]));
    $public = etat_public();
    verifier($public['offres']['offres'] === [$base], 'Filtre immédiat sur snapshot antérieur');
} finally { unlink($SNAPSHOT); }
echo "19 contrôles authenticité réussis\n";

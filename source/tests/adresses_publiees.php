<?php
// Contrôle hors ligne (7 novembre 2026) : adresse de candidature lue sur la page d'une annonce, jamais devinée.
define('KAMI_SANS_RUN', true);
require __DIR__ . '/../client/public/veille/veille.php';
$n = 0;
function egal($a, $b, $m) { global $n; if ($a !== $b) { fwrite(STDERR, $m . ' : ' . var_export($a, true) . PHP_EOL); exit(1); } $n++; }

egal(adresses_dans_page('<p>Envoie ton CV et ton showreel à <a href="mailto:anim@studio-lune.fr">anim@studio-lune.fr</a></p>'), ['anim@studio-lune.fr'], 'adresse citée pour candidater');
egal(adresses_dans_page('<footer>Contact : hello@studio-lune.fr</footer>'), [], 'adresse générale du pied de page, sans rapport avec la candidature');
egal(adresses_dans_page('<p>jobs@studio-lune.fr</p>'), ['jobs@studio-lune.fr'], 'adresse de recrutement par son nom');
egal(adresses_dans_page('<p>Apply: candidates@adzuna.fr</p><p>Postuler : rh@xilam.com</p>'), ['rh@xilam.com'], 'jamais l’adresse d’un site d’annonces');
egal(adresses_dans_page('<p>Pour postuler : noreply@studio.fr ou privacy@studio.fr</p>'), [], 'ni noreply ni confidentialité');
egal(adresses_dans_page('<script>var e="jobs@pixel.fr"</script><p>Rien ici</p>'), [], 'pas d’adresse cachée dans un script');
egal(adresses_dans_page('<p>Send your application to recruitment [at] pixel-mill.co.uk</p>'), ['recruitment@pixel-mill.co.uk'], 'adresse écrite avec [at]');
egal(adresses_dans_page('<img src="logo@2x.png"><p>Candidature : talent@ok.fr, jobs@ok.fr, rh@ok.fr</p>'), ['talent@ok.fr', 'jobs@ok.fr'], 'deux adresses au plus, pas d’image');
echo "$n contrôles d’adresses publiées réussis.\n";

<?php
set_error_handler(function ($n,$m,$f,$l) { throw new ErrorException($m,0,$n,$f,$l); });
define('KAMI_SANS_RUN', true);
require __DIR__.'/../client/public/veille/veille.php';
function verifier($ok,$message) { if (!$ok) throw new RuntimeException($message); }
$liste = '<a href="/en/careers/storyboard/">Poste</a><a href="/en/careers/storyboard/">Doublon</a><a href="/en/careers/expression-of-interest/">Vivier</a><a href="https://autres.fr/en/careers/autre/">Hors domaine</a>';
verifier(stim_liens($liste) === ['https://www.stimstudio.com/en/careers/storyboard/'], 'Liens directs uniquement, sans vivier ni doublon');
$html = '<h1>Storyboard Artist</h1><div class="recrutement_description"><p>Location: Montpellier, France</p><p>Toon Boom Harmony et Storyboard Pro, animation 2D.</p></div><a class="toggle_form">Apply now</a><footer>Lyon</footer>';
$url = 'https://www.stimstudio.com/en/careers/storyboard/';
$o = stim_fiche($html,$url);
verifier($o !== null && $o['datePublication'] === null, 'Aucune date inventée');
verifier($o['lieu']['codePays'] === 'FR' && stripos((string)$o['lieu']['ville'],'Lyon') === false, 'Lieu du poste, pas du pied de page');
verifier(stim_fiche(str_replace('toggle_form','ferme',$html),$url) === null, 'Pas de formulaire : pas de poste importé');
verifier(stim_fiche('<title>Job not found</title>'.$html,$url) === null, 'Page fermée rejetée');
foreach ([404,410] as $code) verifier(verdict_page_offre(['code'=>$code])['statut'] === 'retiree', 'Lien disparu');
foreach ([0,403,429,503] as $code) verifier(verdict_page_offre(['code'=>$code])['statut'] === 'indeterminee', 'Erreur réseau ne prouve pas une fraude');
verifier(verdict_page_offre(['code'=>200,'url'=>'https://studio.fr/careers/','corps'=>'Careers'])['statut'] === 'retiree', 'Redirection vers index');
verifier(verdict_page_offre(['code'=>200,'url'=>$url,'corps'=>'<title>Position has been filled</title>'])['statut'] === 'retiree', 'Fermeture détectée');
verifier(verdict_page_offre(['code'=>200,'url'=>$url,'corps'=>$html])['statut'] === 'accessible', 'Page de candidature accessible');
verifier(memoriser_controle(['statut'=>'retiree','raison'=>'HTTP 404'],['statut'=>'indeterminee','raison'=>'HTTP 403'],$url)['statut'] === 'retiree', 'Une panne ne réactive pas un retrait');
verifier(memoriser_controle(['statut'=>'retiree'],['statut'=>'accessible','raison'=>'réouverte'],$url)['statut'] === 'accessible', 'Réouverture permise');
verifier(count(array_filter(STUDIOS_ATS,fn($s)=>in_array($s['slug'],['easybrain','disguisetechnologiesltd'],true)))===2,'Deux nouveaux ATS connectés');
verifier(count(array_filter(STUDIOS_ATS,fn($s)=>in_array($s['slug'],['moonbug-entertainment','rebellion','outfit7'],true)))===3,'Trois diffuseurs de la sonde du 30 octobre connectés');
verifier(count(array_filter(TEAMTAILOR,fn($s)=>$s['id']==='sybo'))===1 && hote_autorise('https://sybo.teamtailor.com/jobs/123-ui-artist'),'SYBO raccordé par son flux Teamtailor');
verifier(hote_autorise('https://outfit7.com/careers/jobs?gh_jid=1'),'Les fiches Outfit7 restent lisibles par le contrôle des liens');
echo "20 contrôles diffuseurs et liens réussis\n";

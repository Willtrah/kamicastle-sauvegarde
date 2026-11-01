<?php
require __DIR__ . '/../client/public/chambre/candidature.php';
$o = ['id'=>'test-offre','origine'=>'reelle','titre'=>'Animation 2D','contacts'=>[['type'=>'email','valeur'=>'recrutement@example.org']]];
$p = ['id'=>'12345678-1234-1234-1234-123456789abc','offre'=>'test-offre','email'=>'recrutement@example.org','confirme'=>'oui','texte'=>'Texte de recette, jamais envoyé.'];
$n=0;
function ok($b) { global $n; if (!$b) throw new RuntimeException('échec test'); $n++; }
function refuse($p,$offres,$attendu) { try { candidature_preparer($p,$offres); throw new RuntimeException('accepté à tort'); } catch (RuntimeException $e) { ok($e->getMessage()===$attendu); } }
ok(candidature_preparer($p,[$o])['to']==='recrutement@example.org');
refuse(array_replace($p,['email'=>'autre@example.org']),[$o],'destinataire');
refuse(array_replace($p,['email'=>"recrutement@example.org\r\nBcc: autre@example.org"]),[$o],'destinataire');
refuse(array_replace($p,['confirme'=>'non']),[$o],'confirmation');
refuse(array_replace($p,['id'=>'']),[$o],'confirmation');
refuse(array_replace($p,['texte'=>'']),[$o],'texte');
refuse(array_replace($p,['texte'=>str_repeat('x',30001)]),[$o],'texte');
refuse($p,[],'destinataire');
refuse($p,[array_replace($o,['origine'=>'exemple'])],'destinataire');
echo "$n contrôles candidature réussis, aucun transport appelé.\n";

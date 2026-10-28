<?php
// Contrôle hors ligne de l'orientation du filtre (28 oct. 2026).
set_error_handler(function ($n, $m, $f, $l) { fwrite(STDERR, "Avertissement PHP : $m ($l)\n"); exit(1); });
define('KAMI_SANS_RUN', true);
require __DIR__ . '/../client/public/veille/veille.php';
function verifier($ok, $message) { if (!$ok) { fwrite(STDERR, $message . PHP_EOL); exit(1); } }
verifier(pertinence('Animator', 'We are a small studio making animated content for children. Join our team.')['ok'], '« Animator » sans signe de 3D : retenu');
verifier(!pertinence('Animator', 'Animate characters in Maya for our 3D feature.')['ok'], '« Animator » en 3D : écarté');
verifier(!pertinence('Animateur référent H/F', 'Accueil périscolaire, encadrement des enfants.')['ok'], '« Animateur » de loisirs : écarté');
verifier(!pertinence('Senior Gameplay Animator', 'Unreal Engine, motion capture.')['ok'], 'Animateur de jeu 3D : écarté');
verifier(pertinence('2D Animator', 'Toon Boom Harmony cut-out')['ok'], '2D Animator : retenu');
verifier(count(CAREERJET_RECHERCHES) >= 30 && count(REED_RECHERCHES) >= 10, 'Recherches élargies');
echo "6 contrôles d’orientation PHP réussis\n";

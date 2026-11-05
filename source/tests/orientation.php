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
verifier(!pertinence('Senior IC Layout Lead — Floorplan to Tape-out', 'Lead analog layout for power management ICs.')['ok'], 'Layout de circuits intégrés (intitulé) : écarté');
verifier(!pertinence('Lead Designer, Layout', 'Own analog and mixed-signal IC layout from floorplan to tape-out, DRC and LVS clean, Cadence Virtuoso.')['ok'], 'Layout de circuits intégrés (texte) : écarté');
verifier(pertinence('Layout Artist', 'Character layout and posing for a 2D animated series in Toon Boom Harmony.')['ok'], 'Layout d’animation : retenu');
verifier(!pertinence('Layout Designer Intern', 'About Analog Devices: a global semiconductor leader that bridges the physical and digital worlds.')['ok'], 'Layout chez un fabricant de semi-conducteurs : écarté');
verifier(pertinence('Layout Artist', 'Create floor plans and camera layouts for our 2D animated feature in Toon Boom Harmony, Silicon Valley studio.')['ok'], 'Layout d’animation qui parle de plans au sol : retenu');
verifier(count(CAREERJET_RECHERCHES) >= 30 && count(REED_RECHERCHES) >= 10, 'Recherches élargies');
echo "11 contrôles d’orientation PHP réussis\n";

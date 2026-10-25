import { useCallback, useEffect, useRef, useState } from 'react';
import type { OffreAnalysee, Specialite } from '../../../shared/types';
import {
  ecrireFusion,
  reinitialiserFusionZero,
  type TeinteNexus,
} from '../nexus';
import { PALETTES } from '../studio/api';
import { useStudio } from '../studio/Studio';
import './kami-baladeuse.css';

interface MessageKami {
  id: string;
  auteur: 'kami' | 'user';
  texte: string;
  audioKey: string;
  codePatch?: string;
}

const BULLES_BALADE = [
  'Kyaa~ ✨ Je me balade sur ton écran ! Touche-moi sur ton téléphone pour me parler au micro 💖',
  'Pssst 🌸 J’ai accès au code du site ! Demande-moi de changer les couleurs, le texte ou les modes ✨',
  'Coucou 🪐 Je suis Kami, ta planète rose ! Touche-moi pour entendre ma vraie voix kawaii 🎶',
  'Si le Nexus dépasse 1 000 000 Hz, dis-moi « remets à zéro » ou clique sur ⟲ 0 Hz ! ⚡',
];

/** Synthétiseur WebAudio Kawaii (carillon cristallin d'anime quand Kami parle) */
function jouerMelodieKawaii(longueur = 5) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    // Gamme pentatonique aiguë kawaii (Do6, Ré6, Mi6, Sol6, La6, Do7)
    const notes = [1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];
    const nb = Math.min(8, Math.max(3, longueur));
    for (let i = 0; i < nb; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      const freq = notes[(i * 2 + Math.floor(Math.random() * 2)) % notes.length]!;
      const start = ctx.currentTime + i * 0.065;
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.06, start + 0.055);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.055, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.12);
    }
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, nb * 90 + 250);
  } catch {
    /* Audio bloqué ou indisponible */
  }
}

/** Avatar SVG 3D de la Planète Rose Kawaii Kami (anneau tournant, ruban rose, yeux brillants qui suivent le doigt) */
function KamiRoseSvg({
  eyeX,
  eyeY,
  parle,
  cligne,
}: {
  eyeX: number;
  eyeY: number;
  parle: boolean;
  cligne: boolean;
}) {
  return (
    <svg className="kami-roaming-svg" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <radialGradient id="kami-pink-sphere" cx="34%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#FFF0F8" />
          <stop offset="26%" stopColor="#FF9ED2" />
          <stop offset="62%" stopColor="#FF4D8D" />
          <stop offset="88%" stopColor="#9D174D" />
          <stop offset="100%" stopColor="#500724" />
        </radialGradient>
        <linearGradient id="kami-pink-ring" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="35%" stopColor="#FDE047" />
          <stop offset="70%" stopColor="#FF8CC6" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <filter id="kami-kawaii-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Halo cosmique rose */}
      <circle cx="60" cy="62" r="46" fill="rgba(255, 77, 141, 0.22)" filter="url(#kami-kawaii-glow)" />

      {/* Partie arrière de l'anneau planétaire */}
      <g transform="translate(60, 62) rotate(-18)">
        <path
          d="M -52 0 A 52 16 0 0 1 52 0"
          fill="none"
          stroke="url(#kami-pink-ring)"
          strokeWidth="4.5"
          strokeOpacity="0.55"
        />
      </g>

      {/* Corps de la Planète Rose 3D */}
      <circle
        cx="60"
        cy="62"
        r="34"
        fill="url(#kami-pink-sphere)"
        stroke="#FFD1E8"
        strokeWidth="1.4"
      />

      {/* Reflet lacté en haut à gauche */}
      <ellipse
        cx="46"
        cy="44"
        rx="11"
        ry="5.5"
        transform="rotate(-28 46 44)"
        fill="rgba(255, 255, 255, 0.55)"
      />

      {/* Petit ruban kawaii (noeud papillon rose & or) au sommet de la planète */}
      <g transform="translate(60, 27) rotate(-8)">
        <path
          d="M 0 0 C -8 -9, -16 -5, -13 3 C -10 8, -4 4, 0 0 Z"
          fill="#FF2E7E"
          stroke="#FFF0F8"
          strokeWidth="1.1"
        />
        <path
          d="M 0 0 C 8 -9, 16 -5, 13 3 C 10 8, 4 4, 0 0 Z"
          fill="#FF2E7E"
          stroke="#FFF0F8"
          strokeWidth="1.1"
        />
        <circle cx="0" cy="0" r="3.4" fill="#FDE047" stroke="#FFF0F8" strokeWidth="1" />
      </g>

      {/* Visage Kawaii (suit le regard + cligne + parle) */}
      <g transform={`translate(${(eyeX * 3.5).toFixed(1)}, ${(eyeY * 2.8).toFixed(1)})`}>
        {/* Joues rosées */}
        <ellipse cx="41" cy="67" rx="5.8" ry="3.2" fill="#FF2E7E" opacity="0.62" />
        <ellipse cx="79" cy="67" rx="5.8" ry="3.2" fill="#FF2E7E" opacity="0.62" />

        {/* Yeux manga étoilés */}
        {cligne ? (
          <>
            <path d="M 42 58 Q 47 53 52 58" fill="none" stroke="#2D061B" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 68 58 Q 73 53 78 58" fill="none" stroke="#2D061B" strokeWidth="2.6" strokeLinecap="round" />
          </>
        ) : (
          <>
            {/* Œil gauche */}
            <ellipse cx="47" cy="58" rx="5.2" ry="6.4" fill="#230517" />
            <circle cx="45.2" cy="55.2" r="2.3" fill="#FFFFFF" />
            <circle cx="49.1" cy="60.4" r="1.1" fill="#FF9ED2" />
            {/* Œil droit */}
            <ellipse cx="73" cy="58" rx="5.2" ry="6.4" fill="#230517" />
            <circle cx="71.2" cy="55.2" r="2.3" fill="#FFFFFF" />
            <circle cx="75.1" cy="60.4" r="1.1" fill="#FF9ED2" />
          </>
        )}

        {/* Bouche kawaii (anime quand elle parle) */}
        {parle ? (
          <ellipse cx="60" cy="68" rx="4.6" ry="5.2" fill="#9D174D" stroke="#230517" strokeWidth="1.5" />
        ) : (
          <path
            d="M 54.5 66.5 Q 57.2 70.2 60 67.2 Q 62.8 70.2 65.5 66.5"
            fill="none"
            stroke="#230517"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        )}
      </g>

      {/* Partie avant de l'anneau planétaire (passe devant la planète) */}
      <g transform="translate(60, 62) rotate(-18)">
        <path
          d="M -52 0 A 52 16 0 0 0 52 0"
          fill="none"
          stroke="url(#kami-pink-ring)"
          strokeWidth="5.2"
          filter="url(#kami-kawaii-glow)"
        />
        <circle cx="-46" cy="6" r="2.8" fill="#FFFDF9" />
        <circle cx="42" cy="9" r="2.4" fill="#38BDF8" />
      </g>

      {/* Petites étoiles kawaii en orbite */}
      <text x="12" y="34" fill="#FDE047" fontSize="12" fontWeight="bold">✦</text>
      <text x="98" y="38" fill="#FF9ED2" fontSize="10" fontWeight="bold">★</text>
      <text x="95" y="96" fill="#38BDF8" fontSize="11" fontWeight="bold">✦</text>
    </svg>
  );
}

export function KamiBaladeuse({
  nexus,
  ice,
  dark,
  teinte,
  offres,
  onToggleNexus,
  onToggleIce,
  onToggleDark,
  onChangeTeinte,
  onSelectSpecialite,
  onFilterMot,
}: {
  nexus: boolean;
  ice: boolean;
  dark: boolean;
  teinte: TeinteNexus;
  offres: OffreAnalysee[];
  onToggleNexus: (actif: boolean) => void;
  onToggleIce: (actif: boolean) => void;
  onToggleDark: (actif: boolean) => void;
  onChangeTeinte: (t: TeinteNexus) => void;
  onSelectSpecialite: (s: Specialite | undefined) => void;
  onFilterMot?: (q: string) => void;
}) {
  const { contenu, patcher, ecrireTexte } = useStudio();

  const [ouvert, setOuvert] = useState(false);
  const [baladeActive, setBaladeActive] = useState(true);
  const [voixActive, setVoixActive] = useState(true);
  const [parle, setParle] = useState(false);
  const [ecoute, setEcoute] = useState(false);
  const [cligne, setCligne] = useState(false);
  const [bulleIdx, setBulleIdx] = useState(0);
  const [afficherBulle, setAfficherBulle] = useState(true);
  const [saisie, setSaisie] = useState('');
  const [regard, setRegard] = useState({ x: 0, y: 0 });
  const [pos, setPos] = useState({ x: 74, y: 28 }); // en % de l'écran (visible dès l'ouverture sur mobile et PC)

  const [messages, setMessages] = useState<MessageKami[]>([
    {
      id: 'bvn-1',
      auteur: 'kami',
      audioKey: 'bienvenue',
      texte:
        'Kyaa~ Coucou ! Je suis Kami, ta petite planète rose vivante ! Je me balade partout sur le site, sur ton téléphone comme sur ton ordinateur 🪐 Tu peux me parler au micro ou m’écrire : j’ai accès au code source du site et je peux changer les couleurs, la glace ou les offres en direct pour toi ! 💖',
      codePatch: `// Accès direct de Kami au code & à l'état du site :\n• studio.patcher({ theme, hero, profil })\n• nexus.ecrireFusion(0..∞) | modeGlace | teinte`,
    },
  ]);

  const msgEndRef = useRef<HTMLDivElement | null>(null);
  const recoRef = useRef<{ stop: () => void } | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const enBalade = baladeActive && !ouvert;

  // Vraie voix neurale Kawaii (MP3 pré-générés par réseau neuronal EloiseNeural +24Hz +10%)
  const parlerKawaii = useCallback(
    (texte: string, audioKey = 'bienvenue', forcer = false) => {
      if (!voixActive && !forcer) return;
      jouerMelodieKawaii(3);
      setParle(true);
      try {
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
        }
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
        const src = `${import.meta.env.BASE_URL}audio/kami-voix/${audioKey}.mp3`;
        const audio = new Audio(src);
        audio.preload = 'auto';
        audioRef.current = audio;
        audio.onended = () => setParle(false);
        audio.onerror = () => setParle(false);
        const p = audio.play();
        if (p !== undefined) {
          p.catch(() => {
            setParle(false);
          });
        }
        setTimeout(() => setParle(false), Math.min(11000, Math.max(2500, texte.length * 65)));
        return;
      } catch {
        setTimeout(() => setParle(false), 1800);
      }
    },
    [voixActive],
  );

  // Clignement naturel des yeux de Kami
  useEffect(() => {
    const id = setInterval(() => {
      setCligne(true);
      setTimeout(() => setCligne(false), 160);
    }, 3800);
    return () => clearInterval(id);
  }, []);

  // Rotation des bulles quand Kami se balade
  useEffect(() => {
    if (!enBalade) return;
    setAfficherBulle(true);
    const id = setInterval(() => {
      setBulleIdx((i) => (i + 1) % BULLES_BALADE.length);
      setAfficherBulle(true);
    }, 6500);
    return () => clearInterval(id);
  }, [enBalade]);

  // Suivi du regard vers le curseur ou le doigt
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      setRegard({ x: Math.max(-1, Math.min(1, nx)), y: Math.max(-1, Math.min(1, ny)) });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Trajectoire orbitale fluide (Lissajous / Huit cosmique) active en permanence sur Téléphone & PC !
  useEffect(() => {
    if (!enBalade) {
      setPos({ x: 82, y: 74 });
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const animer = (now: number) => {
      const t = (now - t0) * 0.00058;
      const isMobile = window.innerWidth < 640;
      // Sur téléphone, Kami parcourt tout l'écran (gauche-droite-haut-centre) sans passer sous la barre du bas
      const ampX = isMobile ? 29 : 34;
      const ampY = isMobile ? 22 : 28;
      const centerY = isMobile ? 42 : 48;
      const x = 50 + Math.sin(t * 1.35) * ampX;
      const y = centerY + Math.sin(t * 2.15 + 0.8) * ampY;
      setPos({ x, y });
      raf = requestAnimationFrame(animer);
    };
    raf = requestAnimationFrame(animer);
    return () => cancelAnimationFrame(raf);
  }, [enBalade]);

  // Défilement automatique des messages
  useEffect(() => {
    msgEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, ouvert]);

  // Moteur d'intelligence de Kami : comprend la voix/texte, modifie le site & le code en direct !
  const repondreEtAgir = useCallback(
    (questionBrute: string) => {
      const q = questionBrute.trim();
      if (!q) return;
      const qMin = q.toLowerCase();

      const msgUser: MessageKami = {
        id: `u-${Date.now()}`,
        auteur: 'user',
        audioKey: 'bienvenue',
        texte: q,
      };

      let reponse = '';
      let audioKey = 'rappel_code';
      let codePatch: string | undefined;

      // 1. Remise à 0 Hz / Stopper la surcharge du Nexus
      if (/(\b0\s*hz|\bz[eé]ro\b|reset|calme|arr[eê]te|stop|trop vite|cauchemar)/i.test(qMin)) {
        reinitialiserFusionZero();
        audioKey = 'zero_hz';
        reponse =
          'Ouf~ ✨ J’ai immédiatement coupé la surcharge dans le code et remis le compteur du Nexus à 0 Hz (0 %) ! Tout est redevenu calme et doux 🌸';
        codePatch = `// Exécuté en direct par Kami :\nreinitialiserFusionZero(); // --nexus-fusion: 0 · 0 Hz`;
      }
      // 2. Pousser le Nexus sans limite (Infini / Max / Surcharge)
      else if (/(infini|sans limite|million|milliard|fond|explose|max|surcharge|boost|100000)/i.test(qMin)) {
        onToggleNexus(true);
        ecrireFusion(1_250_000, true);
        audioKey = 'boost_infini';
        reponse =
          'Kyaaa~ ⚡🚀 J’ai ouvert le Nexus et injecté 1 250 000 % (12 487 500 Hz) sans aucune limite dans le moteur ! Si ça devient trop fou, touche vite « ⟲ Remettre à 0 Hz » 💖';
        codePatch = `// Exécuté en direct par Kami :\necrireNexus(true);\necrireFusion(1_250_000); // Plafond 99 999 % supprimé -> ∞`;
      }
      // 3. Mode Glace (Kaguya Ice)
      else if (/(glace|kaguya|froid|neige|geler|gele|ice|hiver)/i.test(qMin)) {
        const nouvelEtat = !/d[eé]sactive|enl[eè]ve|stop|sans/i.test(qMin);
        onToggleIce(nouvelEtat);
        audioKey = nouvelEtat ? 'mode_glace' : 'mode_sombre';
        reponse = nouvelEtat
          ? 'Brrr~ ❄️✨ J’ai activé la dimension de Glace de Kaguya dans le code ! Les cristaux 3D, la vidéo glacée et les dendrites enveloppent tout le site 💎'
          : 'Hop 🌸 J’ai fait fondre la glace et ramené la chaleur cosmique sur le site ✨';
        codePatch = `// Exécuté en direct par Kami :\ndocument.documentElement.dataset.ice = "${nouvelEtat}";`;
      }
      // 4. Teinte du Nexus (Bleu vs Rouge)
      else if (/(nexus\s*bleu|en\s*bleu|couleur\s*bleue|mode\s*bleu)/i.test(qMin)) {
        onToggleNexus(true);
        onChangeTeinte('bleu');
        audioKey = 'nexus_bleu';
        reponse =
          'Et voilà 💙✨ J’ai reprogrammé le Nexus en Bleu Électrique Men-in-Black ! Les faisceaux et l’hologramme brillent en cyan stellaire 🪐';
        codePatch = `// Exécuté en direct par Kami :\necrireTeinteVisiteur('bleu'); // html[data-nexus-teinte="bleu"]`;
      } else if (/(nexus\s*rouge|en\s*rouge|braise|mode\s*rouge)/i.test(qMin)) {
        onToggleNexus(true);
        onChangeTeinte('rouge');
        audioKey = 'nexus_rouge';
        reponse =
          'Kyaa~ ❤️‍🔥 J’ai basculé le Nexus en Rouge Braise Impérial ! Le cœur chauffe vers l’or incandescent ✨';
        codePatch = `// Exécuté en direct par Kami :\necrireTeinteVisiteur('rouge'); // html[data-nexus-teinte="rouge"]`;
      }
      // 5. Changement de Palette / Couleurs du site via useStudio().patcher
      else if (/(sakura|rose|for[eê]t|elfique|aurore|lune|argent|nuit|palette|couleur)/i.test(qMin)) {
        let cible: (typeof PALETTES)[number] = PALETTES[0];
        if (/sakura|rose/i.test(qMin)) cible = PALETTES.find((p) => p.id === 'sakura') ?? PALETTES[1];
        else if (/for[eê]t|elfique|vert/i.test(qMin)) cible = PALETTES.find((p) => p.id === 'elfique') ?? PALETTES[2];
        else if (/aurore|violet/i.test(qMin)) cible = PALETTES.find((p) => p.id === 'aurore') ?? PALETTES[4];
        else if (/lune|argent/i.test(qMin)) cible = PALETTES.find((p) => p.id === 'argent') ?? PALETTES[5];
        else if (/braise|or/i.test(qMin)) cible = PALETTES.find((p) => p.id === 'braise') ?? PALETTES[3];
        else {
          const idx = (PALETTES.findIndex((p) => p.id === contenu.theme.palette) + 1) % PALETTES.length;
          cible = PALETTES[idx] ?? PALETTES[0];
        }
        patcher({ theme: { palette: cible.id } }, true);
        document.documentElement.dataset.palette = cible.id;
        audioKey = `palette_${cible.id}`;
        reponse = `Yay~ 🎨💖 J’ai modifié le thème dans le code du site et appliqué la palette « ${cible.nom} » (${cible.puces.join(' · ')}) ! Regarde comme tout le site vient de changer de couleur ✨`;
        codePatch = `// Patch CSS/JSON appliqué en direct par Kami :\nstudio.patcher({ theme: { palette: "${cible.id}" } }, true);`;
      }
      // 6. Mode Clair / Sombre
      else if (/(mode\s*clair|jour|lumineux|papier|soleil)/i.test(qMin)) {
        onToggleDark(false);
        audioKey = 'mode_clair';
        reponse = 'Hop ☀️🌸 J’ai passé le site en mode Papier Clair d’atelier !';
        codePatch = `document.documentElement.dataset.theme = "light";`;
      } else if (/(mode\s*sombre|nuit|noir|dark)/i.test(qMin)) {
        onToggleDark(true);
        audioKey = 'mode_sombre';
        reponse = 'Et voilà 🌙✨ J’ai activé le mode Nuit Étoilée Men-in-Black !';
        codePatch = `document.documentElement.dataset.theme = "dark";`;
      }
      // 7. Changement de titre du site en direct ("change le titre en ...")
      else if (/change\s+le\s+titre\s+(?:en|par)\s+(.+)/i.test(q)) {
        const m = q.match(/change\s+le\s+titre\s+(?:en|par)\s+(.+)/i);
        const nouveauTitre = m?.[1]?.trim() || 'Kami · Studio Céleste';
        ecrireTexte('hero.titre', nouveauTitre, 'Opportunités du jour');
        audioKey = 'titre_modifie';
        reponse = `C’est fait dans le code ! ✨ J’ai changé le grand titre du site en « ${nouveauTitre} » 💖`;
        codePatch = `studio.ecrireTexte("hero.titre", ${JSON.stringify(nouveauTitre)}, "Opportunités du jour");`;
      }
      // 8. Filtrer les offres (Cut-out 2D, Layout, Mapping, Poses clés, Villes)
      else if (/(offre|annonce|stage|alternance|emploi|cut-out|layout|mapping|paris|lyon|angoul[eê]me|annecy|lille)/i.test(qMin)) {
        if (/cut-?out/i.test(qMin)) {
          onSelectSpecialite('cut_out_2d');
          location.hash = 'offres';
          audioKey = 'filtre_cutout';
          reponse = `J’ai filtré les ${offres.length} annonces sur « Cut-out 2D » et je t’emmène directement aux offres ! 🎬✨`;
          codePatch = `setSelected('cut_out_2d'); location.hash = '#offres';`;
        } else if (/layout|posing/i.test(qMin)) {
          onSelectSpecialite('layout_posing');
          location.hash = 'offres';
          audioKey = 'filtre_layout';
          reponse = `J’ai activé le filtre « Layout & Posing » sur les ${offres.length} annonces du site ! 📐✨`;
          codePatch = `setSelected('layout_posing'); location.hash = '#offres';`;
        } else if (/mapping/i.test(qMin)) {
          onSelectSpecialite('video_mapping');
          location.hash = 'offres';
          audioKey = 'filtre_mapping';
          reponse = `Hop ! J’ai sélectionné les annonces de « Vidéo Mapping » parmi nos ${offres.length} offres vérifiées ! 🌟`;
          codePatch = `setSelected('video_mapping'); location.hash = '#offres';`;
        } else {
          onSelectSpecialite(undefined);
          if (onFilterMot && /(paris|lyon|angoul[eê]me|annecy|bordeaux|lille|nantes|montpellier)/i.test(qMin)) {
            const ville = qMin.match(/(paris|lyon|angoul[eê]me|annecy|bordeaux|lille|nantes|montpellier)/i)?.[1] ?? '';
            onFilterMot(ville);
            audioKey = 'filtre_lille';
          } else {
            audioKey = 'filtre_tout';
          }
          location.hash = 'offres';
          reponse = `Nous avons maintenant ${offres.length} offres réelles en orbite (dont ${offres.filter((o) => o.analyse.poseCle).length} poses clés ★) ! Je t’ouvre le tableau des offres tout de suite 💖`;
          codePatch = `// ${offres.length} offres chargées dans l'observatoire\nlocation.hash = '#offres';`;
        }
      }
      // 9. Question sur son accès au code ou ses pouvoirs
      else if (/(code|modifier|changer|pouvoir|capable|faire quoi|aide|qui es-tu)/i.test(qMin)) {
        audioKey = 'aide';
        reponse =
          'Hehe~ 🌸 Je suis Kami, la gardienne vivante du site ! J’ai un accès direct au code et aux réglages (`useStudio`, `nexus.ts`, `immersion.css`, filtres d’offres). Tu peux me demander à la voix ou par écrit :\n• « Mets la palette Sakura / Forêt / Aurore »\n• « Active le mode Glace » ou « Mets le Nexus en bleu »\n• « Pousse le Nexus à l’infini » ou « Remets à 0 Hz »\n• « Change le titre en ... »\n• « Montre-moi les offres Cut-out 2D » ✨';
        codePatch = `// Modules connectés à Kami :\n• client/src/studio/useStudio.tsx (patcher & sauver)\n• client/src/nexus.ts (fusion ∞ & 0 Hz)\n• client/src/App.tsx (Glace, Thème, ${offres.length} Offres)`;
      }
      // 10. Réponse kawaii conversationnelle par défaut (avec rappel qu'elle a accès au code)
      else {
        audioKey = 'rappel_code';
        reponse = `Kyaa~ j’adore papoter avec toi ! 💖 (Tu as dit : « ${q} »). N’oublie pas que j’ai accès au code du site en direct : si tu veux que je change les couleurs, que j’active la Glace de Kaguya, que je règle les Hz du Nexus ou que je filtre les ${offres.length} offres, dis-le-moi au micro ou touche un bouton ci-dessous ! ✨🌸`;
        codePatch = `// Kami écoute tes instructions pour modifier le site en temps réel ✨`;
      }

      const msgKami: MessageKami = {
        id: `k-${Date.now() + 1}`,
        auteur: 'kami',
        audioKey,
        texte: reponse,
        codePatch,
      };

      setMessages((prev) => [...prev, msgUser, msgKami]);
      parlerKawaii(reponse, audioKey);
    },
    [
      contenu.theme.palette,
      offres,
      onChangeTeinte,
      onFilterMot,
      onSelectSpecialite,
      onToggleDark,
      onToggleIce,
      onToggleNexus,
      parlerKawaii,
      patcher,
      ecrireTexte,
    ],
  );

  // Reconnaissance vocale au micro (Mobile & PC)
  const basculerMicro = () => {
    if (ecoute && recoRef.current) {
      recoRef.current.stop();
      setEcoute(false);
      return;
    }
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      const msg: MessageKami = {
        id: `k-mic-${Date.now()}`,
        auteur: 'kami',
        audioKey: 'rappel_code',
        texte:
          'Oups~ 🎙 Ton navigateur bloque la dictée vocale directe, mais tu peux utiliser le micro du clavier de ton téléphone dans la barre de texte juste en bas, et je te répondrai avec ma vraie voix kawaii ! 💖',
      };
      setMessages((p) => [...p, msg]);
      parlerKawaii(msg.texte, 'rappel_code');
      return;
    }

    try {
      const recognition = new SpeechRec() as {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        start: () => void;
        stop: () => void;
        onresult: ((e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
      };
      recognition.lang = 'fr-FR';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const texteDicte = event.results?.[0]?.[0]?.transcript;
        if (texteDicte) {
          setSaisie('');
          repondreEtAgir(texteDicte);
        }
      };
      recognition.onerror = () => setEcoute(false);
      recognition.onend = () => setEcoute(false);
      recoRef.current = recognition;
      setEcoute(true);
      jouerMelodieKawaii(3);
      recognition.start();
    } catch {
      setEcoute(false);
    }
  };

  const ouvrirConversation = () => {
    setOuvert(true);
    setAfficherBulle(false);
    parlerKawaii(
      'Coucou ! Je suis là ! Dis-moi au micro ou par écrit si tu veux que je change quelque chose dans le code du site !',
      'bienvenue',
    );
  };

  return (
    <div className="kami-baladeuse-layer" aria-live="polite">
      {/* La Planète Rose Kami qui se balade à travers le site (Mobile + PC) */}
      {!ouvert && (
        <div
          className={`kami-roaming-actor ${enBalade ? 'is-roaming' : 'is-docked'}`}
          style={{
            transform: `translate3d(calc(${pos.x.toFixed(2)}vw - 43px), calc(${pos.y.toFixed(2)}vh - 43px), 0)`,
          }}
        >
          {afficherBulle && (
            <div
              className="kami-speech-toast"
              style={{
                transform: pos.x > 66 ? 'translateX(-58px)' : pos.x < 34 ? 'translateX(58px)' : undefined,
              }}
              onClick={ouvrirConversation}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') ouvrirConversation();
              }}
            >
              {enBalade
                ? BULLES_BALADE[bulleIdx % BULLES_BALADE.length]
                : '🌸 Touche-moi pour parler à Kami ou me voir me balader !'}
            </div>
          )}

          <button
            type="button"
            className={`kami-roaming-btn ${parle ? 'is-speaking' : ''}`}
            onClick={ouvrirConversation}
            aria-label="Parler à Kami, la planète rose kawaii qui a accès au code du site"
            title="Cliquer pour parler à Kami (vraie voix neurale kawaii + micro + modification du site en direct)"
          >
            <span className="kami-comet-halo" aria-hidden="true" />
            <KamiRoseSvg eyeX={regard.x} eyeY={regard.y} parle={parle} cligne={cligne} />
          </button>

          <span className="kami-name-pill">
            {enBalade ? '🌸 Kami en balade · Parle-moi' : '🌸 Kami · Voix & Code'}
          </span>
        </div>
      )}

      {/* Console de discussion vocale & modification du code en direct */}
      {ouvert && (
        <aside className="kami-chat-dialog" aria-label="Discussion directe avec Kami">
          <header className="kami-chat-header">
            <div className="kami-chat-id">
              <div style={{ width: 46, height: 46, flex: 'none' }}>
                <KamiRoseSvg eyeX={regard.x} eyeY={regard.y} parle={parle} cligne={cligne} />
              </div>
              <div>
                <strong>Kami · Planète Rose ✨</strong>
                <small>
                  {parle
                    ? '🎶 Te parle avec sa vraie voix kawaii…'
                    : ecoute
                      ? '🎙 Je t’écoute sur ton micro…'
                      : 'Voix neurale Kawaii · Connectée au code'}
                </small>
              </div>
            </div>

            <div className="kami-chat-header-actions">
              <button
                type="button"
                className={`kami-icon-btn ${voixActive ? 'is-on' : ''}`}
                onClick={() => setVoixActive((v) => !v)}
                aria-label={voixActive ? 'Couper la voix kawaii de Kami' : 'Activer la voix kawaii de Kami'}
                title="Activer ou couper la vraie voix neurale kawaii"
              >
                {voixActive ? '🔊 Voix' : '🔇 Muet'}
              </button>
              <button
                type="button"
                className={`kami-icon-btn ${baladeActive ? 'is-on' : ''}`}
                onClick={() => {
                  setBaladeActive(true);
                  setOuvert(false);
                }}
                title="Laisser Kami se balader partout sur ton écran"
              >
                🪐 Balade
              </button>
              <button
                type="button"
                className="kami-icon-btn"
                onClick={() => setOuvert(false)}
                aria-label="Refermer le panneau de Kami"
              >
                ✕
              </button>
            </div>
          </header>

          <div className="kami-code-banner">
            <span>
              <i className="kami-code-dot" /> Accès direct au code actif (`useStudio` · `nexus` · `{offres.length}` offres)
            </span>
            <span>Voix Neurale 24 ips</span>
          </div>

          <div className="kami-chat-messages">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`kami-msg ${m.auteur === 'kami' ? 'kami-msg-kami' : 'kami-msg-user'}`}
              >
                <div>{m.texte}</div>
                {m.codePatch && <pre className="kami-msg-code">{m.codePatch}</pre>}
                {m.auteur === 'kami' && (
                  <button
                    type="button"
                    className="kami-msg-replay"
                    onClick={() => parlerKawaii(m.texte, m.audioKey, true)}
                  >
                    🔊 Écouter sa vraie voix kawaii
                  </button>
                )}
              </div>
            ))}
            <div ref={msgEndRef} />
          </div>

          {/* Boutons d'action rapide en 1 toucher (idéal sur téléphone) */}
          <div className="kami-quick-chips" role="group" aria-label="Modifications rapides du site par Kami">
            <button
              type="button"
              className="kami-chip"
              onClick={() => repondreEtAgir('Mets la palette Sakura rose sur le site')}
            >
              🌸 Palette Sakura
            </button>
            <button
              type="button"
              className="kami-chip"
              onClick={() => repondreEtAgir(ice ? 'Désactive la glace' : 'Active le mode glace de Kaguya')}
            >
              ❄️ {ice ? 'Fondre la Glace' : 'Mode Glace'}
            </button>
            <button
              type="button"
              className="kami-chip"
              onClick={() =>
                repondreEtAgir(teinte === 'rouge' ? 'Mets le Nexus en bleu' : 'Mets le Nexus en rouge')
              }
            >
              {teinte === 'rouge' ? '🔵 Nexus Bleu' : '🔴 Nexus Rouge'}
            </button>
            <button
              type="button"
              className="kami-chip"
              onClick={() => repondreEtAgir('Remets le compteur à 0 Hz')}
            >
              ⟲ Remettre à 0 Hz
            </button>
            <button
              type="button"
              className="kami-chip"
              onClick={() => repondreEtAgir('Pousse le Nexus à l’infini sans limite')}
            >
              ⚡ Fusion ∞
            </button>
            <button
              type="button"
              className="kami-chip"
              onClick={() => repondreEtAgir(dark ? 'Passe en mode clair' : 'Passe en mode sombre')}
            >
              {dark ? '☀️ Mode Clair' : '🌙 Mode Sombre'}
            </button>
            <button
              type="button"
              className="kami-chip"
              onClick={() => repondreEtAgir('Que peux-tu modifier dans le code du site ?')}
            >
              💻 Accès au code
            </button>
          </div>

          {/* Barre de saisie + Micro direct pour téléphone */}
          <form
            className="kami-chat-input-bar"
            onSubmit={(e) => {
              e.preventDefault();
              if (!saisie.trim()) return;
              const texte = saisie;
              setSaisie('');
              repondreEtAgir(texte);
            }}
          >
            <button
              type="button"
              className={`kami-mic-btn ${ecoute ? 'is-listening' : ''}`}
              onClick={basculerMicro}
              aria-label={ecoute ? 'Arrêter le micro' : 'Parler à Kami au micro'}
              title="Parler directement à Kami au micro sur téléphone ou PC"
            >
              🎙
            </button>
            <input
              type="text"
              className="kami-chat-input"
              value={saisie}
              onChange={(e) => setSaisie(e.target.value)}
              placeholder={ecoute ? 'Parle dans ton micro…' : 'Parle à Kami ou demande un changement…'}
              aria-label="Message pour Kami"
            />
            <button type="submit" className="kami-send-btn">
              Envoyer
            </button>
          </form>
        </aside>
      )}
    </div>
  );
}

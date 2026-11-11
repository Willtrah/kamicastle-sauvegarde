import { useState, useId } from 'react';
import './chateau-papier.css';

interface PorteDef {
  id: string;
  nom: string;
  description: string;
  href: string;
  icone: string;
  x: number;
  y: number;
}

const PORTES: PorteDef[] = [
  {
    id: 'veille',
    nom: 'Le Pont-Levis (Veille)',
    description: 'Offres d’emploi vérifiées, scores explicables et contacts réels.',
    href: '#offres',
    icone: '☖',
    x: 250,
    y: 235,
  },
  {
    id: 'atelier',
    nom: 'L’Atelier d’Animation',
    description: 'Table lumineuse 24 ips, flipbook et jeu de pose clé.',
    href: '#atelier',
    icone: '✍',
    x: 140,
    y: 200,
  },
  {
    id: 'galerie',
    nom: 'Le Mur des Œuvres',
    description: 'Portfolio de films cut-out, chara layout et vidéo mapping.',
    href: '#atelier',
    icone: '❖',
    x: 360,
    y: 200,
  },
  {
    id: 'salaires',
    nom: 'L’Observatoire des Salaires',
    description: 'Grille des rémunérations publiées en France et en Europe.',
    href: '#salaires',
    icone: '◈',
    x: 95,
    y: 145,
  },
  {
    id: 'chambre',
    nom: 'Le Donjon Secret',
    description: 'Assistant compagnon Kami pour la création et la mémoire du projet.',
    href: '#chambre',
    icone: '🕊',
    x: 405,
    y: 145,
  },
];

export function ChateauPapier() {
  const [porteActive, setPorteActive] = useState<string>('veille');
  const [deplie, setDeplie] = useState(true);
  const clipId = useId();

  const porteCible = PORTES.find((p) => p.id === porteActive) || PORTES[0];

  return (
    <section className="chateau-papier-plateau" aria-labelledby="chateau-papier-titre">
      {/* 1. Réglette à tenons d'animation (les 3 trous de feuille perforée) */}
      <div className="reglette-tenons" aria-hidden="true" title="Réglette à tenons de table d'animation">
        <div className="tenon oblong" />
        <div className="tenon rond" />
        <div className="tenon oblong" />
      </div>

      <header style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
        <h2 id="chateau-papier-titre" style={{ fontSize: '1.4rem', color: '#ffe9a8', margin: '0 0 0.35rem 0' }}>
          Le Château de Papier
        </h2>
        <p style={{ margin: 0, fontSize: '0.85rem', color: '#bbc7d5' }}>
          Pop-up d’animation cut-out sur table lumineuse • Choisissez une porte pour explorer
        </p>
      </header>

      {/* 2. Disque lumineux central et château pop-up */}
      <div className="disque-lumineux">
        <svg
          className="chateau-svg"
          viewBox="0 0 500 320"
          role="img"
          aria-label="Château de papier découpé avec 5 portes interactives"
        >
          <defs>
            <filter id={`${clipId}-ombre`} x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#0e0b16" floodOpacity="0.6" />
            </filter>
          </defs>

          {/* Halo lumineux sous le papier */}
          <ellipse cx="250" cy="250" rx="210" ry="55" fill="rgba(255, 233, 168, 0.3)" />

          {/* Base du pop-up / socle en papier plié */}
          <g filter={`url(#${clipId}-ombre)`}>
            {/* Feuillets de base */}
            <polygon points="50,260 250,285 450,260 390,240 250,250 110,240" className="papier-ombre" />
            <polygon points="110,240 250,250 390,240 250,230" className="papier-base" />

            {/* Tracés au crayon bleu d'animatrice (repères d'exposition) */}
            <line x1="70" y1="250" x2="430" y2="250" className="papier-detail" />
            <line x1="250" y1="30" x2="250" y2="280" className="papier-detail" />

            {/* Tour gauche (Observatoire) */}
            <rect x="75" y="110" width="45" height="110" className="papier-base" />
            <polygon points="65,110 97,60 130,110" className="papier-toit" />
            <rect x="75" y="105" width="10" height="6" className="papier-creneaux" />
            <rect x="92" y="105" width="11" height="6" className="papier-creneaux" />
            <rect x="110" y="105" width="10" height="6" className="papier-creneaux" />

            {/* Tour droite (Donjon) */}
            <rect x="380" y="110" width="45" height="110" className="papier-base" />
            <polygon points="370,110 402,60 435,110" className="papier-toit" />
            <rect x="380" y="105" width="10" height="6" className="papier-creneaux" />
            <rect x="397" y="105" width="11" height="6" className="papier-creneaux" />
            <rect x="415" y="105" width="10" height="6" className="papier-creneaux" />

            {/* Remparts et corps principal */}
            <polygon points="115,160 385,160 375,235 125,235" className="papier-ombre" />
            <rect x="155" y="125" width="190" height="100" className="papier-base" />

            {/* Donjon central majestueux */}
            <rect x="205" y="65" width="90" height="120" className="papier-base" />
            <polygon points="195,65 250,15 305,65" className="papier-toit" />
            {/* Créneaux donjon */}
            <rect x="205" y="58" width="14" height="8" className="papier-creneaux" />
            <rect x="227" y="58" width="14" height="8" className="papier-creneaux" />
            <rect x="259" y="58" width="14" height="8" className="papier-creneaux" />
            <rect x="281" y="58" width="14" height="8" className="papier-creneaux" />

            {/* Rosace / Horloge d'animation centrale */}
            <circle cx="250" cy="105" r="18" fill="#171226" stroke="#ffe9a8" strokeWidth="1.5" />
            <circle cx="250" cy="105" r="13" fill="none" stroke="#ffe9a8" strokeWidth="1" strokeDasharray="3 2" />
            <line x1="250" y1="105" x2="250" y2="95" stroke="#ffe9a8" strokeWidth="1.5" />
            <line x1="250" y1="105" x2="258" y2="105" stroke="#ffe9a8" strokeWidth="1.5" />
          </g>

          {/* 3. Les 5 Portes Découpées */}
          {/* Porte 1 : Pont-Levis Central (Veille) */}
          <g
            className="porte-interactive"
            onClick={() => setPorteActive('veille')}
            tabIndex={0}
            role="button"
            aria-label="Porte du Pont-levis : Veille emploi et offres"
          >
            {/* Arche */}
            <path d="M225,245 V185 Q250,165 275,185 V245 Z" className="porte-cadre" />
            {/* Pont abaissé en perspective */}
            <polygon
              points="228,245 272,245 285,268 215,268"
              fill="#f6c365"
              stroke="#1b1626"
              strokeWidth="1.2"
            />
            {/* Chaînes du pont */}
            <line x1="228" y1="185" x2="215" y2="268" stroke="#1b1626" strokeWidth="1" strokeDasharray="2 2" />
            <line x1="272" y1="185" x2="285" y2="268" stroke="#1b1626" strokeWidth="1" strokeDasharray="2 2" />
            <circle cx="250" cy="195" r="6" className="porte-lueur" />
          </g>

          {/* Porte 2 : Atelier Gauche */}
          <g
            className="porte-interactive"
            onClick={() => setPorteActive('atelier')}
            tabIndex={0}
            role="button"
            aria-label="Porte de l'Atelier d'animation"
          >
            <path d="M165,225 V185 Q180,172 195,185 V225 Z" className="porte-cadre" />
            <path d="M168,223 V187 Q180,175 192,187 V223 Z" className="porte-battant" />
            <circle cx="180" cy="198" r="3.5" className="porte-lueur" />
          </g>

          {/* Porte 3 : Mur Droite */}
          <g
            className="porte-interactive"
            onClick={() => setPorteActive('galerie')}
            tabIndex={0}
            role="button"
            aria-label="Porte de la Galerie et du Mur d'œuvres"
          >
            <path d="M305,225 V185 Q320,172 335,185 V225 Z" className="porte-cadre" />
            <path d="M308,223 V187 Q320,175 332,187 V223 Z" className="porte-battant" />
            <circle cx="320" cy="198" r="3.5" className="porte-lueur" />
          </g>

          {/* Porte 4 : Observatoire Tour Gauche */}
          <g
            className="porte-interactive"
            onClick={() => setPorteActive('salaires')}
            tabIndex={0}
            role="button"
            aria-label="Porte de l'Observatoire des Salaires"
          >
            <path d="M85,210 V175 Q97,165 110,175 V210 Z" className="porte-cadre" />
            <circle cx="97" cy="186" r="3" className="porte-lueur" />
          </g>

          {/* Porte 5 : Donjon Tour Droite */}
          <g
            className="porte-interactive"
            onClick={() => setPorteActive('chambre')}
            tabIndex={0}
            role="button"
            aria-label="Porte du Donjon de Kami"
          >
            <path d="M390,210 V175 Q402,165 415,175 V210 Z" className="porte-cadre" />
            <circle cx="402" cy="186" r="3" className="porte-lueur" />
          </g>

          {/* 4. Le Pantin Kami Cut-out se déplaçant vers la porte active */}
          <g
            className="pantin-marche"
            style={{
              transform: `translate(${porteCible.x - 250}px, ${porteCible.y - 250}px)`,
            }}
          >
            {/* Ombre du pantin au sol */}
            <ellipse cx="250" cy="265" rx="12" ry="4" fill="rgba(14, 11, 22, 0.45)" />

            {/* Corps du pantin papier découpé */}
            {/* Jambes articulées */}
            <line x1="247" y1="250" x2="245" y2="263" stroke="#1b1626" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="253" y1="250" x2="255" y2="263" stroke="#1b1626" strokeWidth="2.5" strokeLinecap="round" />
            {/* Short bleu nuit */}
            <rect x="244" y="244" width="12" height="7" rx="1.5" fill="#23406b" stroke="#1b1626" strokeWidth="1" />
            {/* Buste / blouse ivoire */}
            <polygon points="244,244 256,244 254,233 246,233" fill="#fbf4e6" stroke="#1b1626" strokeWidth="1" />
            {/* Bras */}
            <line x1="245" y1="235" x2="241" y2="244" stroke="#1b1626" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="255" y1="235" x2="259" y2="242" stroke="#1b1626" strokeWidth="1.8" strokeLinecap="round" />
            {/* Tête Kami */}
            <circle cx="250" cy="226" r="6" fill="#fbf4e6" stroke="#1b1626" strokeWidth="1.2" />
            {/* Écharpe rouge / action */}
            <path d="M246,232 Q250,235 254,232 L258,236" fill="none" stroke="#c92a37" strokeWidth="1.8" />
          </g>
        </svg>
      </div>

      {/* 5. Navigation rapide des 5 portes sous la table */}
      <nav className="chateau-portes-nav" aria-label="Portes du Château de papier">
        {PORTES.map((porte) => {
          const estActive = porte.id === porteActive;
          return (
            <a
              key={porte.id}
              href={porte.href}
              className={`porte-carte ${estActive ? 'active' : ''}`}
              onMouseEnter={() => setPorteActive(porte.id)}
              onFocus={() => setPorteActive(porte.id)}
            >
              <div className="porte-carte-titre">
                <span aria-hidden="true">{porte.icone}</span>
                <span>{porte.nom}</span>
              </div>
              <p className="porte-carte-desc">{porte.description}</p>
            </a>
          );
        })}
      </nav>
    </section>
  );
}

export default ChateauPapier;

import { useState, type ReactNode } from 'react';

export type VersionKami = 'originale' | 'beta';

export function lireVersionKami(): VersionKami {
  return new URLSearchParams(location.search).get('version') === 'beta' ? 'beta' : 'originale';
}

export function appliquerVersionKami(version: VersionKami) {
  document.documentElement.dataset.kamiVersion = version;
}

export function ecrireVersionKami(version: VersionKami) {
  const url = new URL(location.href);
  if (version === 'beta') url.searchParams.set('version', 'beta');
  else url.searchParams.delete('version');
  history.replaceState(history.state, '', url);
}

export function BasculerVersion({ beta, onClick }: { beta: boolean; onClick: () => void }) {
  return (
    <button className="kami-version" type="button" onClick={onClick}>
      <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <path d={beta ? 'M16 5H7l3-3M7 5l3 3M4 15h9l-3-3m3 3-3 3' : 'M4 5h9l-3-3m3 3-3 3m6 7H7l3-3m-3 3 3 3'}/>
      </svg>
      <span>{beta ? 'Version originale' : 'Essayer la BÊTA'}</span>
    </button>
  );
}

export function CadreScene({ beta, children }: { beta: boolean; children: ReactNode }) {
  const [visite, setVisite] = useState(false);
  if (!beta) return children;
  return (
    <details className="beta-scene" onToggle={event => { if (event.currentTarget.open) setVisite(true); }}>
      <summary>Explorer les scènes interactives</summary>
      {visite && children}
    </details>
  );
}

export function BancTitre() {
  const [image, setImage] = useState(9);
  const [deplie] = useState(() => matchMedia('(min-width: 981px)').matches);
  const progression = (image - 1) / 23;
  const angle = -42 + progression * 118;
  const angleSecondaire = 33 - Math.sin(progression * Math.PI) * 90;
  const etiquette = String(image).padStart(2, '0');

  return (
    <details className="beta-banc" open={deplie}>
      <summary>Décomposer le mouvement</summary>
      <svg className="beta-cel" viewBox="0 0 504 272" aria-hidden="true" focusable="false">
        <defs>
          <pattern id="beta-quadrillage" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M28 0H0v28" fill="none" stroke="currentColor" strokeOpacity=".12"/>
          </pattern>
        </defs>
        <path fill="url(#beta-quadrillage)" d="M20 13h464v246H20z"/>
        <path className="beta-cel-reperes" d="M20 44V13h32m400 0h32v31m0 184v31h-32m-400 0H20v-31M247 136h10m-5-5v10"/>
        <circle className="beta-cel-orbite" cx="253" cy="150" r="104"/>
        <path className="beta-cel-orbite" d="M69 211h367m-30-15 30 15-30 15M110 114q78-98 186-53m-10-15 10 15-18 4"/>
        <g className="beta-cel-fantome" transform="rotate(-42 253 150)">
          <path d="m222 142 55-21 88 14 11 26-84 13-39-13z"/>
        </g>
        <g className="beta-cel-fantome" transform="rotate(76 253 150)">
          <path d="m222 142 55-21 88 14 11 26-84 13-39-13z"/>
        </g>
        <path className="beta-cel-base" d="m128 215 19-46 90-31 41-3 25 31-47 29-51 24z"/>
        <g transform={`rotate(${angle} 253 150)`}>
          <path className="beta-cel-papier" d="m223 142 54-21 88 14 11 26-84 13-39-13z"/>
          <path className="beta-cel-pli" d="m252 149 39 7 77-12m-73 29-4-17-14-35"/>
          <g transform={`rotate(${angleSecondaire} 359 148)`}>
            <path className="beta-cel-fin" d="m348 139 25-7 41 10 25 17-53 3-31-4z"/>
            <circle className="beta-cel-pivot" cx="359" cy="148" r="4.5"/>
          </g>
        </g>
        <circle className="beta-cel-pivot" cx="253" cy="150" r="7"/>
        <circle className="beta-cel-centre" cx="253" cy="150" r="2"/>
        <text className="beta-cel-note" x="35" y="39">Étude de pivot</text>
        <text className="beta-cel-note" x="35" y="240">Pose de départ</text>
        <text className="beta-cel-note" x="469" y="240" textAnchor="end">Pose d’arrivée</text>
      </svg>
      <div className="beta-banc-controle">
        <label htmlFor="beta-image">Image <span>{etiquette} / 24</span></label>
        <div className="beta-banc-reglette">
          <div aria-hidden="true" className="beta-banc-crans">
            {Array.from({ length: 24 }, (_, i) => <i key={i} data-actif={i + 1 === image || undefined}/>)}
          </div>
          <input id="beta-image" type="range" min={1} max={24} value={image}
            aria-valuetext={`Image ${image} sur 24`} onChange={event => setImage(event.currentTarget.valueAsNumber)}/>
        </div>
        <a className="beta-banc-suite" href="#atelier/table">Ouvrir la table lumineuse <span aria-hidden="true">↗</span></a>
      </div>
    </details>
  );
}

import { isStudioSoundEnabled } from './sound';

let audioCourant: HTMLAudioElement | null = null;

/** Carillon cristallin pentatonique kawaii quand Kami prend la parole */
export function jouerCarillonKawaii(longueur = 3) {
  try {
    if (!isStudioSoundEnabled()) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];
    const nb = Math.min(7, Math.max(2, longueur));
    for (let i = 0; i < nb; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      const freq = notes[(i * 2 + Math.floor(Math.random() * 2)) % notes.length]!;
      const start = ctx.currentTime + i * 0.062;
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.05, start + 0.052);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.048, start + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.105);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.115);
    }
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, nb * 85 + 220);
  } catch {
    /* Audio bloqué ou indisponible */
  }
}

export type CleVoixKami =
  | 'bienvenue'
  | 'balade-1'
  | 'balade-2'
  | 'balade-3'
  | 'balade-4'
  | 'zero-hz'
  | 'max-hz'
  | 'glace'
  | 'nexus'
  | 'clair'
  | 'sombre'
  | 'bleu'
  | 'rouge'
  | 'palette-sakura'
  | 'palette-emeraude'
  | 'palette-amethyste'
  | 'palette-ambre'
  | 'cutout'
  | 'layout'
  | 'mapping'
  | 'titre'
  | 'aide'
  | 'planete-bonjour'
  | 'planete-trouve-exact'
  | 'planete-trouve-proche'
  | 'planete-cutout'
  | 'planete-layout'
  | 'planete-mapping'
  | 'planete-profil'
  | 'planete-france'
  | 'planete-teletravail'
  | 'planete-recentes'
  | 'planete-tout'
  | 'planete-aucun'
  | 'planete-site'
  | 'planete-ile-posecle'
  | 'planete-ile-visite'
  | 'planete-chatouille'
  | 'eden-bienvenue'
  | 'pantin-bravo';

/** Choisit automatiquement le fichier vocal neural kawaii le plus adapté au texte ou à l'intention */
export function choisirCleVoixKami(texte: string, defaut: CleVoixKami = 'planete-trouve-exact'): CleVoixKami {
  const q = texte
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (q.includes('sanctuaire') || q.includes('sakura') || q.includes('cerisier') || q.includes('eden')) {
    return 'eden-bienvenue';
  }
  if (q.includes('pantin') || q.includes('bravo animatrice') || q.includes('trois poses cles')) {
    return 'pantin-bravo';
  }
  if (q.includes('chatouille')) return 'planete-chatouille';
  if (q.includes('pour ton site') || q.includes('code source') || q.includes('m’en occupe avec toi') || q.includes("m'en occupe avec toi")) {
    return 'planete-site';
  }
  if (q.includes('toutes les offres') || q.includes('montre-moi tout') || q.includes('tout voir') || q.includes('de retour en orbite')) {
    return 'planete-tout';
  }
  if (q.includes('cut-out') || q.includes('cut out') || q.includes('harmony') || q.includes('rigging') || q.includes('wakfu')) {
    return 'planete-cutout';
  }
  if (q.includes('layout') || q.includes('posing') || q.includes('storyboard') || q.includes('bestiale') || q.includes('tyler cross')) {
    return 'planete-layout';
  }
  if (q.includes('mapping') || q.includes('cabaret') || q.includes('krokis') || q.includes('motion')) {
    return 'planete-mapping';
  }
  if (q.includes('teletravail') || q.includes('hybride') || q.includes('distance')) {
    return 'planete-teletravail';
  }
  if (q.includes('france') || q.includes('paris') || q.includes('lille') || q.includes('nantes') || q.includes('angouleme') || q.includes('lyon')) {
    return 'planete-france';
  }
  if (q.includes('recente') || q.includes('nouvelle') || q.includes('veille')) {
    return 'planete-recentes';
  }
  if (q.includes('profil') || q.includes('pose cle') || q.includes('poses cles') || q.includes('70 %') || q.includes('correspondance')) {
    return 'planete-profil';
  }
  if (q.includes('aucune') || q.includes('pas trouve') || q.includes('plus proche')) {
    return 'planete-trouve-proche';
  }
  if (q.includes('dis-moi ce que tu cherches') || q.includes('coucou') || q.includes('bonjour')) {
    return 'planete-bonjour';
  }
  return defaut;
}

/** Arrête toute voix en cours (neurale ou synthèse navigateur) */
export function arreterVoixKami() {
  try {
    if (audioCourant) {
      audioCourant.pause();
      audioCourant.currentTime = 0;
      audioCourant = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    /* silencieux */
  }
}

/**
 * Fait parler Kami avec sa vraie voix neurale kawaii (fr-FR-EloiseNeural +24Hz +10%).
 * Identique sur la petite planète baladeuse, la grande Planète Kami et le Sanctuaire Sakura.
 */
export function parlerVoixKami(
  cleOuTexte: CleVoixKami | string,
  options?: {
    forcer?: boolean;
    carillon?: boolean;
    onDebut?: () => void;
    onFin?: () => void;
  },
) {
  const forcer = options?.forcer ?? false;
  if (!forcer && !isStudioSoundEnabled()) {
    options?.onFin?.();
    return;
  }

  const cle: CleVoixKami =
    cleOuTexte in CLES_CONNUES
      ? (cleOuTexte as CleVoixKami)
      : choisirCleVoixKami(cleOuTexte, 'planete-trouve-exact');

  arreterVoixKami();
  if (options?.carillon !== false) {
    jouerCarillonKawaii(3);
  }
  options?.onDebut?.();

  try {
    const src = `${import.meta.env.BASE_URL}audio/kami-voix/${cle}.mp3`;
    const audio = new Audio(src);
    audio.preload = 'auto';
    audioCourant = audio;
    let termine = false;
    const finir = () => {
      if (termine) return;
      termine = true;
      options?.onFin?.();
    };
    audio.onended = finir;
    audio.onerror = finir;
    const p = audio.play();
    if (p !== undefined) {
      p.catch(() => finir());
    }
    setTimeout(finir, 11500);
  } catch {
    options?.onFin?.();
  }
}

const CLES_CONNUES: Record<CleVoixKami, true> = {
  bienvenue: true,
  'balade-1': true,
  'balade-2': true,
  'balade-3': true,
  'balade-4': true,
  'zero-hz': true,
  'max-hz': true,
  glace: true,
  nexus: true,
  clair: true,
  sombre: true,
  bleu: true,
  rouge: true,
  'palette-sakura': true,
  'palette-emeraude': true,
  'palette-amethyste': true,
  'palette-ambre': true,
  cutout: true,
  layout: true,
  mapping: true,
  titre: true,
  aide: true,
  'planete-bonjour': true,
  'planete-trouve-exact': true,
  'planete-trouve-proche': true,
  'planete-cutout': true,
  'planete-layout': true,
  'planete-mapping': true,
  'planete-profil': true,
  'planete-france': true,
  'planete-teletravail': true,
  'planete-recentes': true,
  'planete-tout': true,
  'planete-aucun': true,
  'planete-site': true,
  'planete-ile-posecle': true,
  'planete-ile-visite': true,
  'planete-chatouille': true,
  'eden-bienvenue': true,
  'pantin-bravo': true,
};

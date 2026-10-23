/**
 * Données et chargement dynamique pour la maquette Constellation.
 * Supporte :
 * 1. Le chargement asynchrone depuis /data/offres.json (données réelles si existantes)
 * 2. Le repli propre sur les exemples contrôlés si le fichier distant est vide ou inaccessible
 * 3. L'intégration des imports manuels enregistrés localement dans le navigateur
 */
import { profil } from '../../../shared/profil-joanna';
import { analyserOffre } from '../../../collector/scoring/score';
import { dedoublonner } from '../../../shared/offres';
import { offresFichierSchema, LIBELLE_SPECIALITE, type Offre, type OffreAnalysee, type Specialite } from '../../../shared/types';
import { lireEtat } from '../state';
import { chargerVeille } from '../veille';

export const SEUIL = profil.score.seuil_pose_cle;

export type Constellation = Specialite | 'hors';

export const constellationDe = (o: OffreAnalysee): Constellation => o.analyse.specialitePrincipale ?? 'hors';

/** Une teinte par spécialité, toutes ≥ 7:1 sur le fond #07061A. */
export const COULEUR: Record<Constellation, string> = {
  cut_out_2d: '#E9C79A',
  layout_posing: '#8FB1FF',
  video_mapping: '#FF8DB8',
  hors: '#B9B4D6',
};

export const libelleConstellation = (c: Constellation) => (c === 'hors' ? 'Hors spécialités' : LIBELLE_SPECIALITE[c]);

export const titrePropre = (t: string) => t.replace(/^\[EXEMPLE\]\s*/, '');

export const lieuDe = (o: OffreAnalysee) => [o.lieu.ville, o.lieu.pays].filter(Boolean).join(', ') || 'Lieu non précisé';

/** Nombres en toutes lettres (accord féminin : « offre »). */
const MOTS = ['Aucune', 'Une', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix', 'Onze', 'Douze'];
export const enLettres = (n: number) => MOTS[n] ?? String(n);

/** Analyse et trie une liste d'offres brutes */
export function preparerOffres(brutes: Offre[]): OffreAnalysee[] {
  return dedoublonner(brutes)
    .map(o => ({ ...o, analyse: analyserOffre(o, profil) }))
    .sort((a, b) => b.analyse.score - a.analyse.score);
}

/** Jeu d'exemples par défaut pour initialisation instantanée */
export const offresExemples: OffreAnalysee[] = [];

/** Charge le flux dynamique depuis public/data/offres.json avec prise en compte des imports locaux */
export async function chargerFluxOffres(): Promise<{ offres: OffreAnalysee[]; estExemple: boolean; sourceTexte: string }> {
  let brutes: Offre[] = [];
  let estExemple = true;
  let sourceTexte = 'Aucune annonce vérifiée pour le moment';

  // 1) La veille automatique (annonces relues et vérifiées par le serveur) ;
  // 2) sinon les annonces vérifiées enregistrées lors de la dernière mise en ligne.
  const veille = await chargerVeille();
  if (veille && veille.offres.offres.length > 0) {
    brutes = veille.offres.offres;
    estExemple = false;
    sourceTexte = 'Veille automatique';
  }
  if (brutes.length === 0) {
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}data/offres.json`, { cache: 'no-store' });
      if (res.ok) {
        const data = offresFichierSchema.parse(await res.json());
        if (data.offres && data.offres.length > 0) {
          brutes = data.offres;
          estExemple = data.origine === 'exemple';
          sourceTexte = estExemple ? 'Données d’exemples officielles' : 'Collecte en direct';
        }
      }
    } catch {
      // En cas d'échec ou d'absence de réseau, on reste sur le repli d'exemples
    }
  }

  // Si aucune offre dans le fichier, repli sur les 12 exemples
  // Jamais d'offre fictive : sans annonce vérifiée, la constellation reste vide.
  brutes = brutes.filter(o => o.origine !== 'exemple');

  // Intégrer les imports manuels locaux éventuels de l'utilisateur
  if (typeof localStorage !== 'undefined') {
    const { etat } = lireEtat(localStorage);
    if (etat.imports && etat.imports.length > 0) {
      brutes = [...brutes, ...etat.imports];
    }
  }

  return {
    offres: preparerOffres(brutes),
    estExemple,
    sourceTexte,
  };
}

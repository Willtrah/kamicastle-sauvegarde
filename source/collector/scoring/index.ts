/** Point d'entrée du moteur de score, importable côté Node et navigateur. */
export { analyserOffre, BAREME_REFERENCE, PLAFOND_HORS_SUJET, PLAFOND_MOT_EXCLU, dureeLisible } from "./score";
export type { OffreAScorer } from "./score";
export {
  detecterContrat,
  detecterExperience,
  detecterLangueAnnonce,
  detecterLieu,
  detecterTeletravail,
  extraireContacts,
  proposerTitre,
} from "./extraire";
export { normaliser } from "./normaliser";

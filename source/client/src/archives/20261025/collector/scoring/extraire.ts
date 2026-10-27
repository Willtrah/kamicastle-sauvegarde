/**
 * Extraction d'informations à partir du texte brut d'une annonce.
 * Utilisée par l'import manuel (navigateur) et par les connecteurs.
 * Règle absolue : on ne retient que ce qui est ÉCRIT dans l'annonce. Aucun contact deviné.
 */
import type { Contact, Contrat, Lieu, Teletravail } from "../../shared/types";
import { contient, contientUn, normaliser } from "./normaliser";
import { MOTS_JUNIOR, MOTS_SENIOR, PAYS, VILLES } from "./vocabulaire";

/* ------------------------------------------------------------------ */
/* Contacts publiés                                                    */
/* ------------------------------------------------------------------ */

const RE_EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const RE_TEL = /(?:(?:\+|00)\d{2,3}[\s.-]?(?:\(0\)[\s.-]?)?\d(?:[\s.-]?\d{2}){3,4}|\b0[1-9](?:[\s.-]?\d{2}){4})\b/g;
const RE_URL = /https?:\/\/[^\s<>"'()]+/gi;
const MOTS_LIEN_CANDIDATURE = /(apply|candidat|postuler|career|carriere|jobs?\b|recrutement|recruit|workable|lever\.co|greenhouse|applytojob|welcometothejungle|teamtailor|smartrecruiters|join)/i;
const RE_NOM =
  /(?:contact|recruteur|recruteuse|interlocut(?:eur|rice)|contact person|hiring manager|à l['’]attention de|a l['’]attention de|candidatures? à envoyer à)\s*:?\s*((?:M\.|Mme|Mr\.?|Mrs\.?|Ms\.?)\s*)?([A-ZÀ-Ý][a-zà-ÿ'’-]+(?:\s+[A-ZÀ-Ý][A-Za-zÀ-ÿ'’-]+){1,2})/;

export function extraireContacts(texte: string, urlOrigine?: string): Contact[] {
  const contacts: Contact[] = [];
  const vus = new Set<string>();
  const ajouter = (c: Contact) => {
    const cle = `${c.type}:${c.valeur.toLowerCase()}`;
    if (!vus.has(cle)) {
      vus.add(cle);
      contacts.push(c);
    }
  };

  const nom = RE_NOM.exec(texte);
  if (nom?.[2]) ajouter({ type: "nom", valeur: `${nom[1] ?? ""}${nom[2]}`.trim() });

  for (const m of texte.matchAll(RE_EMAIL)) ajouter({ type: "email", valeur: m[0].replace(/\.$/, "").toLowerCase() });
  for (const m of texte.matchAll(RE_TEL)) ajouter({ type: "telephone", valeur: m[0].trim() });
  for (const m of texte.matchAll(RE_URL)) {
    const url = m[0].replace(/[.,;:!?]+$/, "");
    if (urlOrigine && url === urlOrigine) continue;
    if (MOTS_LIEN_CANDIDATURE.test(url)) ajouter({ type: "lien_candidature", valeur: url, libelle: "Lien de candidature publié" });
  }
  return contacts;
}

/* ------------------------------------------------------------------ */
/* Contrat, télétravail, lieu                                          */
/* ------------------------------------------------------------------ */

export function detecterContrat(texte: string): Contrat {
  const t = normaliser(texte);
  if (contientUn(t, ["cddu", "intermittent", "intermittente", "intermittence", "intermittents"])) return "CDDU";
  if (contientUn(t, ["stage", "stagiaire", "internship", "intern", "offre de stage", "convention de stage", "stage de", "stage conventionne", "stage remunere"])) return "Stage";
  if (contientUn(t, ["alternance", "apprentissage", "apprenti", "apprentie", "work study"])) return "Alternance";
  if (contientUn(t, ["freelance", "free lance", "independant", "independante", "auto entrepreneur", "contractor"])) return "Freelance";
  if (contientUn(t, ["cdd", "contrat a duree determinee", "fixed term", "temporary contract"])) return "CDD";
  if (contientUn(t, ["cdi", "contrat a duree indeterminee", "permanent contract", "permanent position"])) return "CDI";
  return "Inconnu";
}

export function detecterTeletravail(texte: string): Teletravail {
  const t = normaliser(texte);
  if (contientUn(t, ["pas de teletravail", "sans teletravail", "no remote", "remote not available"])) return "sur_site";
  if (contientUn(t, ["full remote", "fully remote", "100 remote", "100 teletravail", "teletravail complet", "teletravail total", "remote only", "entierement a distance", "full time remote"]))
    return "total";
  if (contientUn(t, ["hybride", "hybrid", "teletravail partiel", "jours de teletravail", "jour de teletravail", "teletravail possible", "partial remote", "remote possible"]))
    return "hybride";
  if (contientUn(t, ["remote", "teletravail", "a distance"])) return "hybride";
  if (contientUn(t, ["sur site", "on site", "onsite", "on premises", "presentiel", "en studio", "dans nos locaux"])) return "sur_site";
  return "inconnu";
}

export function detecterLieu(texte: string): Lieu {
  const t = normaliser(texte);
  for (const v of VILLES) {
    if (v.motifs.some((m) => contient(t, m))) {
      return { ville: v.ville, pays: PAYS[v.code]?.nom ?? null, codePays: v.code };
    }
  }
  for (const [code, p] of Object.entries(PAYS)) {
    if (code === "GB" ? contientUn(t, p.motifs.filter((m) => m !== "uk")) : contientUn(t, p.motifs)) {
      return { ville: null, pays: p.nom, codePays: code };
    }
  }
  return { ville: null, pays: null, codePays: null };
}

/* ------------------------------------------------------------------ */
/* Langue de l'annonce                                                 */
/* ------------------------------------------------------------------ */

const MOTS_FR = ["le", "la", "les", "des", "et", "vous", "nous", "pour", "une", "avec", "est", "dans", "sur", "du"];
const MOTS_EN = ["the", "and", "you", "we", "for", "with", "our", "are", "will", "to", "of", "your", "is"];

export function detecterLangueAnnonce(texte: string): "fr" | "en" | "autre" {
  const mots = normaliser(texte).split(" ");
  let fr = 0;
  let en = 0;
  for (const m of mots) {
    if (MOTS_FR.includes(m)) fr++;
    if (MOTS_EN.includes(m)) en++;
  }
  if (fr + en < 3) return "autre";
  return en > fr * 1.3 ? "en" : "fr";
}

/* ------------------------------------------------------------------ */
/* Expérience demandée                                                 */
/* ------------------------------------------------------------------ */

export type ExperienceDemandee =
  | { type: "annees"; annees: number; extrait: string }
  | { type: "senior"; extrait: string }
  | { type: "junior"; extrait: string }
  | { type: "inconnue" };

const RE_ANNEES_FR = /(\d{1,2})\s*(?:\+|ou plus)?\s*(?:a\s*\d{1,2}\s*)?ans?\s+(?:minimum\s+)?(?:d\s*)?(?:experience|exp)/;
const RE_ANNEES_MIN = /(?:minimum|au moins|min)\s+(\d{1,2})\s*ans?/;
const RE_ANNEES_EN = /(\d{1,2})\s*(?:\+|or more|plus)?\s*years?\s+(?:of\s+)?(?:professional\s+)?(?:experience|exp)/;

export function detecterExperience(texte: string): ExperienceDemandee {
  const t = normaliser(texte);
  const m = RE_ANNEES_FR.exec(t) ?? RE_ANNEES_MIN.exec(t) ?? RE_ANNEES_EN.exec(t);
  if (m?.[1]) {
    const annees = Number(m[1]);
    if (annees > 0 && annees < 30) return { type: "annees", annees, extrait: m[0] };
  }
  const junior = contientUn(t, MOTS_JUNIOR);
  if (junior) return { type: "junior", extrait: junior };
  const senior = contientUn(t, MOTS_SENIOR);
  if (senior) return { type: "senior", extrait: senior };
  return { type: "inconnue" };
}

/** Première ligne non vide, raisonnablement courte : proposition de titre pour l'import manuel. */
export function proposerTitre(texte: string): string {
  const ligne = texte
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.length > 3);
  if (!ligne) return "";
  return ligne.length > 120 ? `${ligne.slice(0, 117)}…` : ligne;
}

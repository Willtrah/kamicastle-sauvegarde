/**
 * Moteur de score de Kami — déterministe et explicable.
 *
 * Barème (docs/MISSION.md), pondérable dans profil/joanna_profil.yaml → score.poids :
 *   spécialité et intitulé 40 · logiciels 25 · lieu 15 · contrat et niveau 10 · langues 10
 *
 * Chaque critère renvoie une ligne de « feuille d'exposition » : ce que l'annonce demande,
 * ce que le profil contient, les points obtenus et le détail du calcul. On peut donc
 * toujours dire POURQUOI une offre a 72 %.
 *
 * Aucune dépendance Node : importable dans le navigateur (page « Ajouter une annonce »).
 */
import { estARemplir, type Profil } from "../../shared/profil";
import {
  LIBELLE_CONTRAT,
  LIBELLE_SPECIALITE,
  SPECIALITES,
  type Analyse,
  type Contrat,
  type CritereCle,
  type Manque,
  type Offre,
  type ScoreDetail,
  type Specialite,
} from "../../shared/types";
import { detecterContrat, detecterExperience, detecterLangueAnnonce } from "./extraire";
import { contient, contientUn, normaliser, retirer } from "./normaliser";
import {
  CODES_EUROPE,
  COMPETENCES,
  FAUX_AMIS,
  LANGUES,
  LOGICIELS,
  MOTS_SPECIALITE,
  NIVEAU_COURANT,
  NIVEAU_NOTIONS,
  PAYS,
  codePaysDepuisNom,
} from "./vocabulaire";

export type OffreAScorer = Pick<Offre, "titre" | "description" | "lieu" | "teletravail" | "contrat"> & {
  experienceLibelle?: string | null;
};

/** Barème de référence : chaque critère est calculé sur ce maximum, puis ramené au poids du profil. */
export const BAREME_REFERENCE: Record<CritereCle, number> = {
  specialite: 40,
  logiciels: 25,
  lieu: 15,
  contrat_niveau: 10,
  langues: 10,
};

export const PLAFOND_HORS_SUJET = 25;
export const PLAFOND_MOT_EXCLU = 10;

/** Espace fine insécable avant les deux-points (typographie française). */
const DP = "\u202F:";

/* ------------------------------------------------------------------ */
/* Outils                                                              */
/* ------------------------------------------------------------------ */

const retirerTout = (texte: string, motifs: readonly string[]) => motifs.reduce((t, m) => retirer(t, m), texte);
const sansPrefixeExemple = (titre: string) => titre.replace(/^\s*\[EXEMPLE\]\s*/i, "");
const premiereMajuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function dureeLisible(mois: number | null): string {
  if (mois === null) return "durée cumulée non attestée";
  if (mois < 24) return `environ ${mois}\u00A0mois`;
  const ans = Math.round(mois / 12);
  return `environ ${ans}\u00A0ans`;
}

function listeLisible(elements: string[]): string {
  if (elements.length === 0) return "";
  if (elements.length === 1) return elements[0] ?? "";
  return `${elements.slice(0, -1).join(", ")} et ${elements[elements.length - 1]}`;
}

/* ------------------------------------------------------------------ */
/* Corpus du profil                                                    */
/* ------------------------------------------------------------------ */

interface CorpusProfil {
  competences: string[];
  logiciels: string[];
  logicielsAffiches: string[];
}

function corpusProfil(profil: Profil): CorpusProfil {
  const specs = SPECIALITES.map((s) => profil.specialites[s]);
  const competences = [
    ...specs.flatMap((s) => s.competences),
    ...specs.flatMap((s) => (s.formation ? [s.formation] : [])),
    ...profil.formations,
  ].map(normaliser);
  const logicielsAffiches = [...new Set([...specs.flatMap((s) => s.logiciels), ...profil.logiciels_generaux])];
  return { competences, logiciels: logicielsAffiches.map(normaliser), logicielsAffiches };
}

/* ------------------------------------------------------------------ */
/* 1. Spécialité et intitulé                                           */
/* ------------------------------------------------------------------ */

interface DetectionSpecialite {
  specialite: Specialite;
  points: number; // sur 28
  explication: string;
  coeur: boolean;
}

const POINTS_INTITULE = { titreCoeur: 28, titreVoisinDescCoeur: 24, descCoeur: 18, titreVoisin: 14, descVoisin: 6 } as const;
const MAX_INTITULE = 28;
const MAX_COMPETENCES = 12;

function detecterSpecialite(s: Specialite, titre: string, desc: string): DetectionSpecialite {
  const mots = MOTS_SPECIALITE[s];
  const tc = contientUn(titre, mots.coeur);
  const dc = contientUn(desc, mots.coeur);
  const tv = contientUn(titre, mots.voisins);
  const dv = contientUn(desc, mots.voisins);
  let r: DetectionSpecialite;
  if (tc) r = { specialite: s, points: POINTS_INTITULE.titreCoeur, explication: `l'intitulé cite « ${tc} »`, coeur: true };
  else if (tv && dc)
    r = { specialite: s, points: POINTS_INTITULE.titreVoisinDescCoeur, explication: `l'intitulé cite « ${tv} » et la description « ${dc} »`, coeur: true };
  else if (dc) r = { specialite: s, points: POINTS_INTITULE.descCoeur, explication: `la description cite « ${dc} », pas l'intitulé`, coeur: true };
  else if (tv) r = { specialite: s, points: POINTS_INTITULE.titreVoisin, explication: `l'intitulé cite « ${tv} », sans préciser la spécialité`, coeur: false };
  else if (dv) r = { specialite: s, points: POINTS_INTITULE.descVoisin, explication: `seule la description cite « ${dv} »`, coeur: false };
  else r = { specialite: s, points: 0, explication: "", coeur: false };

  // Un poste 3D n'est pas un poste 2D, même si le mot « animateur » apparaît.
  if (s !== "video_mapping" && contient(titre, "3d") && !contient(titre, "2d") && r.points > POINTS_INTITULE.descVoisin) {
    r = { ...r, points: POINTS_INTITULE.descVoisin, explication: `${r.explication}, mais l'intitulé indique un poste 3D`, coeur: false };
  }
  return r;
}

/* ------------------------------------------------------------------ */
/* Analyse                                                             */
/* ------------------------------------------------------------------ */

export function analyserOffre(offre: OffreAScorer, profil: Profil): Analyse {
  const corpus = corpusProfil(profil);
  const titre = retirerTout(normaliser(sansPrefixeExemple(offre.titre)), FAUX_AMIS);
  const desc = retirerTout(normaliser(`${offre.description} ${offre.experienceLibelle ?? ""}`), FAUX_AMIS);
  const toutTexte = `${titre} ${desc}`;
  const brut = `${sansPrefixeExemple(offre.titre)}\n${offre.description}\n${offre.experienceLibelle ?? ""}`;

  const pointsForts: string[] = [];
  const manques: Manque[] = [];
  const criteres: ScoreDetail[] = [];

  /* ---------- 1. Spécialité ---------- */
  const detections = SPECIALITES.map((s) => detecterSpecialite(s, titre, desc)).sort((a, b) => b.points - a.points);
  const meilleure = detections[0];
  const specialitesCoeur = detections.filter((d) => d.coeur).map((d) => d.specialite);
  const specialites =
    specialitesCoeur.length > 0
      ? specialitesCoeur
      : detections.filter((d) => d.points > 0 && d.points === meilleure?.points).map((d) => d.specialite);
  const principale: Specialite | null = meilleure && meilleure.points > 0 ? meilleure.specialite : null;
  const pointsIntitule = meilleure?.points ?? 0;

  // Compétences métier. Les noms de logiciels sont retirés d'abord (« Storyboard Pro » n'est pas « storyboard »).
  let texteCompetences = retirerTout(toutTexte, LOGICIELS.flatMap((l) => l.motifs));
  const compPossedees: string[] = [];
  const compAbsentes: string[] = [];
  for (const c of COMPETENCES) {
    if (!contientUn(texteCompetences, c.motifs)) continue;
    texteCompetences = retirerTout(texteCompetences, c.motifs);
    const possede = corpus.competences.some((p) => c.profil.some((m) => contient(p, m)));
    (possede ? compPossedees : compAbsentes).push(c.libelle);
  }
  const nbComp = compPossedees.length + compAbsentes.length;
  const pointsCompetences = nbComp === 0 ? MAX_COMPETENCES / 2 : Math.round((MAX_COMPETENCES * compPossedees.length) / nbComp);

  const notesSpec: string[] = [];
  if (principale && meilleure) {
    const sp = profil.specialites[principale];
    notesSpec.push(`Intitulé${DP} ${meilleure.explication} → ${pointsIntitule}/${MAX_INTITULE}.`);
    // « cut-out 2D » et non « cut-out 2d » : on ne baisse que la première lettre du libellé.
    const libelle = LIBELLE_SPECIALITE[principale];
    pointsForts.push(`Spécialité ${libelle.charAt(0).toLowerCase()}${libelle.slice(1)} (expériences ou formation citées au CV)`);
  } else {
    notesSpec.push(`Intitulé${DP} aucune des trois spécialités reconnue → 0/${MAX_INTITULE}.`);
  }
  if (nbComp === 0) notesSpec.push(`Compétences${DP} l'annonce n'en détaille aucune → ${pointsCompetences}/${MAX_COMPETENCES} (neutre).`);
  else
    notesSpec.push(
      `Compétences${DP} ${compPossedees.length} sur ${nbComp} présentes dans le profil → ${pointsCompetences}/${MAX_COMPETENCES}.`,
    );
  for (const c of compPossedees) pointsForts.push(premiereMajuscule(c));
  for (const c of compAbsentes) manques.push({ terme: c, categorie: "competence", message: `Demandé${DP} ${c}. Non mentionné sur le CV.` });

  criteres.push({
    cle: "specialite",
    nom: "Spécialité et intitulé",
    demande:
      [
        principale ? LIBELLE_SPECIALITE[principale] : "Hors des trois spécialités",
        nbComp > 0 ? listeLisible([...compPossedees, ...compAbsentes]) : null,
      ]
        .filter(Boolean)
        .join(". ") + ".",
    possede: principale
      ? `${profil.specialites[principale].libelle}, ${dureeLisible(profil.specialites[principale].mois_experience_estimes)}${
          compPossedees.length ? `. ${premiereMajuscule(listeLisible(compPossedees))}` : ""
        }.`
      : "Aucune spécialité correspondante.",
    points: pointsIntitule + pointsCompetences,
    max: BAREME_REFERENCE.specialite,
    notes: notesSpec,
  });

  /* ---------- 2. Logiciels ---------- */
  let texteLogiciels = toutTexte;
  const logPossedes: string[] = [];
  const logAbsents: string[] = [];
  for (const l of LOGICIELS) {
    const trouve = l.motifs.some((m) => contient(texteLogiciels, m)) || (l.aussiSi?.(texteLogiciels) ?? false);
    if (!trouve) continue;
    texteLogiciels = retirerTout(texteLogiciels, l.motifs);
    const possede = corpus.logiciels.some((p) => contient(p, l.nom) || l.motifs.some((m) => contient(p, m)));
    (possede ? logPossedes : logAbsents).push(l.nom);
  }
  const nbLog = logPossedes.length + logAbsents.length;
  const MAX_LOG = BAREME_REFERENCE.logiciels;
  const pointsLog = nbLog === 0 ? 15 : Math.round((MAX_LOG * logPossedes.length) / nbLog);
  for (const l of logPossedes) pointsForts.push(l);
  for (const l of logAbsents) manques.push({ terme: l, categorie: "logiciel", message: `Demandé${DP} ${l}. Absent du CV.` });
  criteres.push({
    cle: "logiciels",
    nom: "Logiciels",
    demande: nbLog ? `${listeLisible([...logPossedes, ...logAbsents])}.` : "Aucun logiciel cité.",
    possede: nbLog ? (logPossedes.length ? `${listeLisible(logPossedes)}.` : "Aucun des logiciels demandés.") : `${listeLisible(corpus.logicielsAffiches)}.`,
    points: pointsLog,
    max: MAX_LOG,
    notes: [
      nbLog === 0
        ? `Aucun logiciel cité → 15/${MAX_LOG} (neutre).`
        : `${logPossedes.length} logiciel${logPossedes.length > 1 ? "s" : ""} sur ${nbLog} cité${logPossedes.length > 1 ? "s" : ""} au CV → ${pointsLog}/${MAX_LOG}.`,
    ],
  });

  /* ---------- 3. Lieu ---------- */
  const lieu = evaluerLieu(offre, profil);
  pointsForts.push(...lieu.forts);
  manques.push(...lieu.manques);
  criteres.push(lieu.detail);

  /* ---------- 4. Contrat et niveau ---------- */
  const contrat = evaluerContrat(offre, brut, profil, principale);
  pointsForts.push(...contrat.forts);
  manques.push(...contrat.manques);
  criteres.push(contrat.detail);

  /* ---------- 5. Langues ---------- */
  const langues = evaluerLangues(brut, profil);
  pointsForts.push(...langues.forts);
  manques.push(...langues.manques);
  criteres.push(langues.detail);

  /* ---------- Pondération du profil ---------- */
  const poids = profil.score.poids;
  for (const c of criteres) {
    const p = poids[c.cle];
    if (p !== c.max) {
      c.points = c.max === 0 ? 0 : Math.round((c.points / c.max) * p);
      c.notes.push(`Ramené au poids du profil (${p}).`);
      c.max = p;
    }
  }
  const total = criteres.reduce((s, c) => s + c.points, 0);
  const maxTotal = criteres.reduce((s, c) => s + c.max, 0);
  let score = maxTotal === 100 ? total : Math.round((100 * total) / Math.max(1, maxTotal));

  /* ---------- Plafonds ---------- */
  let plafond: string | null = null;
  const motExclu = profil.preferences.exclure_mots.find((m) => m.trim() && contient(toutTexte, normaliser(m)));
  if (motExclu && score > PLAFOND_MOT_EXCLU) {
    plafond = `Mot exclu dans le profil (« ${motExclu} ») : score plafonné à ${PLAFOND_MOT_EXCLU}\u00A0%.`;
    score = PLAFOND_MOT_EXCLU;
  } else if (pointsIntitule === 0 && score > PLAFOND_HORS_SUJET) {
    plafond = `Aucune des trois spécialités reconnue : offre hors sujet, score plafonné à ${PLAFOND_HORS_SUJET}\u00A0%.`;
    score = PLAFOND_HORS_SUJET;
  }

  score = Math.max(0, Math.min(100, score));
  return {
    score,
    poseCle: score >= profil.score.seuil_pose_cle,
    framesSur24: Math.round((score / 100) * 24),
    specialites,
    specialitePrincipale: principale,
    criteres,
    pointsForts: [...new Set(pointsForts)],
    manques,
    plafond,
  };
}

/* ------------------------------------------------------------------ */
/* 3. Lieu                                                             */
/* ------------------------------------------------------------------ */

interface Evaluation {
  detail: ScoreDetail;
  forts: string[];
  manques: Manque[];
}

function evaluerLieu(offre: OffreAScorer, profil: Profil): Evaluation {
  const MAX = BAREME_REFERENCE.lieu;
  const { ville, pays, codePays } = offre.lieu;
  const paysAcceptes = profil.preferences.pays.map(codePaysDepuisNom).filter((c): c is string => c !== null);
  const nomsAcceptes = profil.preferences.pays.join(", ") || "aucun pays renseigné";
  const mobiliteInconnue = estARemplir(profil.preferences.mobilite);
  const mobiliteEurope = !mobiliteInconnue && contient(normaliser(profil.preferences.mobilite), "europe");
  const villesPrio = profil.preferences.villes_prioritaires;
  const lieuTexte = [ville, pays].filter(Boolean).join(", ") || "Lieu non précisé";
  const tele =
    offre.teletravail === "total" ? "télétravail complet" : offre.teletravail === "hybride" ? "hybride" : offre.teletravail === "sur_site" ? "sur site" : "télétravail non précisé";

  const forts: string[] = [];
  const manques: Manque[] = [];
  let points: number;
  let note: string;

  if (offre.teletravail === "total") {
    points = MAX;
    note = "Télétravail complet : compatibilité technique ; restrictions de résidence et droit au travail à vérifier dans l'annonce.";
    forts.push("Télétravail complet");
  } else if (!codePays) {
    points = 7;
    note = "Pays non précisé dans l'annonce : demi-note.";
  } else if (paysAcceptes.includes(codePays)) {
    if (villesPrio.length === 0) {
      points = MAX;
      note = `${pays ?? codePays} fait partie des pays acceptés ; aucune ville prioritaire définie.`;
    } else if (ville && villesPrio.some((v) => normaliser(v) === normaliser(ville))) {
      points = MAX;
      note = `${ville} fait partie des villes prioritaires.`;
    } else {
      points = 11;
      note = `${pays ?? codePays} accepté, mais hors des villes prioritaires (${villesPrio.join(", ")}).`;
    }
    forts.push(`${ville ? `${ville}, ` : ""}${pays ?? codePays}`);
  } else if (CODES_EUROPE.has(codePays)) {
    const nomPays = pays ?? PAYS[codePays]?.nom ?? codePays;
    if (mobiliteEurope) {
      points = 13;
      note = `${nomPays} : la mobilité du profil inclut l'Europe.`;
    } else if (mobiliteInconnue) {
      points = 7;
      note = `${nomPays} : pays européen hors des pays acceptés (${nomsAcceptes}) ; mobilité à préciser dans le profil.`;
      manques.push({ terme: "mobilité", categorie: "lieu", message: `${nomPays}${DP} mobilité géographique non précisée dans le profil.` });
    } else {
      points = 3;
      note = `${nomPays} : hors de la mobilité indiquée (${profil.preferences.mobilite}).`;
      manques.push({ terme: "mobilité", categorie: "lieu", message: `${nomPays}${DP} hors de la mobilité indiquée.` });
    }
  } else {
    points = 2;
    note = `${pays ?? codePays} : hors d'Europe.`;
    manques.push({ terme: "lieu", categorie: "lieu", message: `${pays ?? codePays}${DP} hors d'Europe.` });
  }

  return {
    detail: {
      cle: "lieu",
      nom: "Lieu et télétravail",
      demande: `${lieuTexte}, ${tele}.`,
      possede: `Pays acceptés${DP} ${nomsAcceptes}. Mobilité${DP} ${mobiliteInconnue ? "à préciser" : profil.preferences.mobilite}. Télétravail${DP} ${profil.preferences.teletravail}.`,
      points,
      max: MAX,
      notes: [`${note} → ${points}/${MAX}.`],
    },
    forts,
    manques,
  };
}

/* ------------------------------------------------------------------ */
/* 4. Contrat et niveau                                                */
/* ------------------------------------------------------------------ */

function evaluerContrat(offre: OffreAScorer, brut: string, profil: Profil, principale: Specialite | null): Evaluation {
  const MAX = BAREME_REFERENCE.contrat_niveau;
  const acceptes = new Set<Contrat>(profil.preferences.contrats.map((c) => detecterContrat(c)).filter((c) => c !== "Inconnu"));
  const forts: string[] = [];
  const manques: Manque[] = [];
  const notes: string[] = [];

  // Contrat : 6 points
  let pc: number;
  if (offre.contrat === "Inconnu") {
    pc = 3;
    notes.push("Contrat non précisé : demi-note → 3/6.");
  } else if (acceptes.size === 0) {
    pc = 3;
    notes.push("Préférences de contrat non attestées au CV → 3/6 (neutre).");
  } else if (acceptes.has(offre.contrat)) {
    pc = 6;
    notes.push(`${LIBELLE_CONTRAT[offre.contrat]} fait partie des contrats recherchés → 6/6.`);
    forts.push(`${LIBELLE_CONTRAT[offre.contrat]}, contrat recherché`);
  } else if (offre.contrat === "Stage" || offre.contrat === "Alternance") {
    pc = 1;
    notes.push(`${offre.contrat} : absent des contrats recherchés → 1/6.`);
    manques.push({ terme: offre.contrat, categorie: "contrat", message: `Contrat proposé${DP} ${offre.contrat.toLowerCase()}. Absent des contrats recherchés.` });
  } else {
    pc = 2;
    notes.push(`${LIBELLE_CONTRAT[offre.contrat]} : absent des contrats recherchés → 2/6.`);
    manques.push({ terme: offre.contrat, categorie: "contrat", message: `Contrat proposé${DP} ${offre.contrat}. Absent des contrats recherchés.` });
  }

  // Niveau : 4 points
  const mois = principale
    ? profil.specialites[principale].mois_experience_estimes
    : null;
  const domaine = principale ? LIBELLE_SPECIALITE[principale].toLowerCase() : "animation";
  const exp = detecterExperience(brut);
  let pn: number;
  let demandeNiveau: string;
  if (mois === null && exp.type !== "inconnue") {
    pn = 2;
    demandeNiveau = exp.type === "annees" ? `${exp.annees} ans d'expérience` : `poste ${exp.extrait}`;
    notes.push("Durée cumulée et séniorité non attestées ; périodes du CV à comparer → 2/4 (neutre).");
    manques.push({ terme: "expérience à vérifier", categorie: "experience", message: `${demandeNiveau} : comparer les périodes du CV, sans compter les mois futurs.` });
  } else if (exp.type === "annees" && mois !== null) {
    const requis = exp.annees * 12;
    demandeNiveau = `${exp.annees}\u00A0an${exp.annees > 1 ? "s" : ""} d'expérience`;
    if (mois >= requis) {
      pn = 4;
      notes.push(`Expérience${DP} ${demandeNiveau} demandés, ${dureeLisible(mois)} en ${domaine} → 4/4.`);
      forts.push(`Expérience suffisante (${dureeLisible(mois)})`);
    } else if (mois >= requis - 12) {
      pn = 2;
      notes.push(`Expérience${DP} ${demandeNiveau} demandés, ${dureeLisible(mois)} en ${domaine} : proche → 2/4.`);
      manques.push({ terme: "expérience", categorie: "experience", message: `Demandé${DP} ${demandeNiveau}. Profil${DP} ${dureeLisible(mois)} en ${domaine}.` });
    } else {
      pn = 0;
      notes.push(`Expérience${DP} ${demandeNiveau} demandés, ${dureeLisible(mois)} en ${domaine} → 0/4.`);
      manques.push({ terme: "expérience", categorie: "experience", message: `Demandé${DP} ${demandeNiveau}. Profil${DP} ${dureeLisible(mois)} en ${domaine}.` });
    }
  } else if (exp.type === "junior") {
    pn = 4;
    demandeNiveau = `profil ${exp.extrait}`;
    notes.push(`Niveau${DP} « ${exp.extrait} » accepté → 4/4.`);
    forts.push("Niveau junior accepté");
  } else if (exp.type === "senior") {
    pn = 1;
    demandeNiveau = `poste ${exp.extrait}`;
    notes.push(`Niveau${DP} poste « ${exp.extrait} », ${dureeLisible(mois)} en ${domaine} → 1/4.`);
    manques.push({ terme: "séniorité", categorie: "experience", message: `Poste ${exp.extrait}. Profil${DP} ${dureeLisible(mois)} en ${domaine}.` });
  } else {
    pn = 3;
    demandeNiveau = "niveau non précisé";
    notes.push("Niveau non précisé : 3/4.");
  }

  return {
    detail: {
      cle: "contrat_niveau",
      nom: "Contrat et niveau",
      demande: `${LIBELLE_CONTRAT[offre.contrat]}, ${demandeNiveau}.`,
    possede: `Contrats recherchés${DP} ${profil.preferences.contrats.join(", ") || "à préciser"}. ${premiereMajuscule(dureeLisible(mois))} en ${domaine}.`,
      points: pc + pn,
      max: MAX,
      notes,
    },
    forts,
    manques,
  };
}

/* ------------------------------------------------------------------ */
/* 5. Langues                                                          */
/* ------------------------------------------------------------------ */

type NiveauRequis = "notions" | "requis" | "courant";
const RANG: Record<NiveauRequis, number> = { notions: 1, requis: 2, courant: 3 };

function rangNiveauProfil(niveau: string): number | null {
  if (estARemplir(niveau)) return null;
  const n = normaliser(niveau);
  if (contientUn(n, ["c1", "c2", "courant", "bilingue", "natif", "native", "maternelle", "fluent"])) return 3;
  if (contientUn(n, ["b1", "b2", "intermediaire", "professionnel", "operationnel"])) return 2;
  return 1;
}

function evaluerLangues(brut: string, profil: Profil): Evaluation {
  const MAX = BAREME_REFERENCE.langues;
  const phrases = brut.split(/[.\n;!?•]+/).map(normaliser).filter(Boolean);
  const requises = new Map<string, NiveauRequis>();
  for (const l of LANGUES) {
    for (const p of phrases) {
      if (!contientUn(p, l.motifs)) continue;
      const niveau: NiveauRequis = contientUn(p, NIVEAU_COURANT) ? "courant" : contientUn(p, NIVEAU_NOTIONS) ? "notions" : "requis";
      const prec = requises.get(l.langue);
      if (!prec || RANG[niveau] > RANG[prec]) requises.set(l.langue, niveau);
    }
  }
  const langueAnnonce = detecterLangueAnnonce(brut);
  const notes: string[] = [];
  if (langueAnnonce === "en" && !requises.has("anglais")) {
    requises.set("anglais", "requis");
    notes.push("Annonce rédigée en anglais : anglais professionnel implicite.");
  }

  const forts: string[] = [];
  const manques: Manque[] = [];
  const scores: number[] = [];
  const demandes: string[] = [];
  for (const [langue, niveau] of requises) {
    const libNiveau = niveau === "courant" ? " courant" : niveau === "notions" ? " (notions)" : "";
    demandes.push(`${langue}${libNiveau}`);
    const duProfil = profil.langues.find((l) => normaliser(l.langue) === normaliser(langue));
    let s: number;
    if (!duProfil) {
      s = 0;
      notes.push(`${premiereMajuscule(langue)}${DP} absent du CV → 0.`);
      manques.push({ terme: langue, categorie: "langue", message: `Demandé${DP} ${langue}. Absent du CV.` });
    } else {
      const rang = rangNiveauProfil(duProfil.niveau);
      if (rang === null) {
        s = niveau === "notions" ? 1 : niveau === "requis" ? 0.7 : 0.5;
        notes.push(`${premiereMajuscule(langue)}${libNiveau}${DP} cité sur le CV sans niveau → ${s}.`);
        if (s < 1)
          manques.push({
            terme: `niveau d'${langue}`,
            categorie: "langue",
            message: `${premiereMajuscule(langue)}${libNiveau} demandé. Le CV cite l'${langue} sans niveau${DP} le préciser (ex. B2, C1).`,
          });
        else forts.push(premiereMajuscule(langue));
      } else {
        s = rang >= RANG[niveau] ? 1 : rang === RANG[niveau] - 1 ? 0.6 : 0.2;
        notes.push(`${premiereMajuscule(langue)}${libNiveau}${DP} niveau du profil « ${duProfil.niveau} » → ${s}.`);
        if (s === 1) forts.push(premiereMajuscule(langue));
        else manques.push({ terme: langue, categorie: "langue", message: `${premiereMajuscule(langue)}${libNiveau} demandé. Niveau du profil${DP} ${duProfil.niveau}.` });
      }
    }
    scores.push(s);
  }

  const points = scores.length === 0 ? MAX : Math.round((MAX * scores.reduce((a, b) => a + b, 0)) / scores.length);
  if (scores.length === 0) notes.push(`Aucune langue étrangère demandée → ${MAX}/${MAX}.`);
  else notes.push(`Moyenne des langues demandées → ${points}/${MAX}.`);

  return {
    detail: {
      cle: "langues",
      nom: "Langues",
      demande: demandes.length ? `${premiereMajuscule(listeLisible(demandes))}.` : "Aucune langue étrangère demandée.",
      possede: `${profil.langues.map((l) => `${premiereMajuscule(l.langue)} (${estARemplir(l.niveau) ? "niveau non précisé" : l.niveau})`).join(", ")}.`,
      points,
      max: MAX,
      notes,
    },
    forts,
    manques,
  };
}

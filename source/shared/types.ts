/**
 * Types partagés entre le collecteur (Node) et l'interface (navigateur).
 * Les schémas zod valident offres.json et sources_status.json au chargement :
 * un fichier mal formé produit un état d'erreur visible, jamais un écran blanc.
 */
import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Spécialités                                                         */
/* ------------------------------------------------------------------ */

export const SPECIALITES = ["cut_out_2d", "layout_posing", "video_mapping"] as const;
export const specialiteSchema = z.enum(SPECIALITES);
export type Specialite = z.infer<typeof specialiteSchema>;

/** Libellés courts, utilisés dans les calques et les panneaux. */
export const LIBELLE_SPECIALITE: Record<Specialite, string> = {
  cut_out_2d: "Cut-out 2D",
  layout_posing: "Layout posing",
  video_mapping: "Vidéo mapping",
};

/* ------------------------------------------------------------------ */
/* Offre                                                               */
/* ------------------------------------------------------------------ */

export const teletravailSchema = z.enum(["sur_site", "hybride", "total", "inconnu"]);
export type Teletravail = z.infer<typeof teletravailSchema>;
export const LIBELLE_TELETRAVAIL: Record<Teletravail, string> = {
  sur_site: "Sur site",
  hybride: "Hybride",
  total: "Télétravail complet",
  inconnu: "Télétravail non précisé",
};

/** CDDU couvre l'intermittence du spectacle. */
export const contratSchema = z.enum(["CDI", "CDD", "CDDU", "Freelance", "Stage", "Alternance", "Inconnu"]);
export type Contrat = z.infer<typeof contratSchema>;
export const LIBELLE_CONTRAT: Record<Contrat, string> = {
  CDI: "CDI",
  CDD: "CDD",
  CDDU: "CDDU (intermittent)",
  Freelance: "Freelance",
  Stage: "Stage",
  Alternance: "Alternance",
  Inconnu: "Contrat non précisé",
};

/**
 * Provenance d'une offre :
 * - reelle : collectée par un connecteur autorisé (docs/SOURCES.md) ;
 * - exemple : fictive, pour rendre l'interface navigable, titre préfixé « [EXEMPLE] » ;
 * - import_manuel : collée par Joanna dans « Ajouter une annonce ».
 */
export const origineSchema = z.enum(["reelle", "exemple", "import_manuel"]);
export type Origine = z.infer<typeof origineSchema>;

export const statutSchema = z.enum(["nouvelle", "a_regarder", "postule", "reponse", "ecartee"]);
export type Statut = z.infer<typeof statutSchema>;
export const LIBELLE_STATUT: Record<Statut, string> = {
  nouvelle: "Nouvelle",
  a_regarder: "À regarder",
  postule: "Postulé à la main",
  reponse: "Réponse reçue",
  ecartee: "Écartée",
};

/** Uniquement des coordonnées publiées dans l'annonce. Jamais devinées. */
export const contactSchema = z.object({
  type: z.enum(["email", "telephone", "nom", "lien_candidature"]),
  valeur: z.string().min(1),
  libelle: z.string().optional(),
}).refine(c => c.type !== 'lien_candidature' || /^https?:\/\//i.test(c.valeur), 'Lien de contact HTTP(S) requis');
export type Contact = z.infer<typeof contactSchema>;

const dateIso = z.union([z.iso.date(), z.iso.datetime({ offset:true })]);
export const urlPubliqueSchema = z.url().refine((s) => /^https?:\/\//i.test(s) && !new URL(s).username && !new URL(s).password, "Lien HTTP(S) sans identifiants requis");

export const sourceRefSchema = z.object({
  sourceId: z.string().min(1),
  nom: z.string().min(1),
  url: urlPubliqueSchema,
  vuLe: dateIso,
});
export type SourceRef = z.infer<typeof sourceRefSchema>;

export const lieuSchema = z.object({
  ville: z.string().min(1).nullable(),
  pays: z.string().min(1).nullable(),
  codePays: z.string().length(2).nullable(),
});
export type Lieu = z.infer<typeof lieuSchema>;

export const offreSchema = z.object({
  id: z.string().min(1),
  origine: origineSchema,
  titre: z.string().min(1),
  entreprise: z.string().min(1),
  lieu: lieuSchema,
  teletravail: teletravailSchema,
  contrat: contratSchema,
  dureeLibelle: z.string().nullable().default(null),
  experienceLibelle: z.string().nullable().default(null),
  datePublication: dateIso.nullable(),
  dateCollecte: dateIso,
  description: z.string(),
  urlOrigine: urlPubliqueSchema,
  sources: z.array(sourceRefSchema).min(1),
  contacts: z.array(contactSchema),
  /** Précision affichée quand aucun contact n'est publié (ex. coordonnées derrière connexion). */
  contactsNote: z.string().nullable().default(null),
  /** Champ salaire rempli sur le site d'annonces, relevé par la veille ({ min, max, devise, periode, texte, source }).
   *  Laissé libre ici et vérifié par shared/salaires.ts : un champ mal formé est ignoré sans bloquer le fichier. */
  salairePublie: z.unknown().optional(),
});
export type Offre = z.infer<typeof offreSchema>;
export type OffreEntree = z.input<typeof offreSchema>;

export const PREFIXE_EXEMPLE = "[EXEMPLE]";

export const offresFichierSchema = z
  .object({
    version: z.literal(1),
    origine: z.enum(["reelle", "exemple"]),
    genereLe: dateIso,
    offres: z.array(offreSchema),
  })
  .superRefine((f, ctx) => {
    f.offres.forEach((o, i) => {
      if (f.origine === "exemple" && (o.origine !== "exemple" || !o.titre.startsWith(PREFIXE_EXEMPLE))) {
        ctx.addIssue({
          code: "custom",
          path: ["offres", i],
          message: "Une offre d'un fichier EXEMPLE doit avoir origine « exemple » et un titre préfixé [EXEMPLE].",
        });
      }
      if (f.origine === "reelle" && o.origine === "exemple") {
        ctx.addIssue({ code: "custom", path: ["offres", i], message: "Offre EXEMPLE dans un fichier de données réelles." });
      }
    });
    const ids = new Set<string>();
    f.offres.forEach((o, i) => {
      if (ids.has(o.id)) ctx.addIssue({ code: "custom", path: ["offres", i, "id"], message: `Identifiant en double : ${o.id}` });
      ids.add(o.id);
    });
  });
export type OffresFichier = z.infer<typeof offresFichierSchema>;

/* ------------------------------------------------------------------ */
/* Sources                                                             */
/* ------------------------------------------------------------------ */

export const sourceStatutSchema = z.enum([
  "ok", // dernière collecte réussie
  "erreur", // dernière collecte en échec : le site continue avec les autres sources
  "non_configuree", // clé API absente du fichier .env
  "a_implementer", // source autorisée, connecteur pas encore écrit
  "import_manuel", // pas de collecte automatique (LinkedIn, Facebook)
  "exemple", // état fictif de démonstration
]);
export type SourceStatut = z.infer<typeof sourceStatutSchema>;

export const sourceEtatSchema = z.object({
  id: z.string().min(1),
  nom: z.string().min(1),
  acces: z.enum(["api", "page_publique", "flux_ats", "alerte_email", "import_manuel"]),
  couverture: z.string(),
  statut: sourceStatutSchema,
  derniereVerification: dateIso.nullable(),
  nbOffres: z.number().int().min(0),
  message: z.string(),
  prerequis: z.array(z.string()),
});
export type SourceEtat = z.infer<typeof sourceEtatSchema>;

export const sourcesFichierSchema = z.object({
  version: z.literal(1),
  origine: z.enum(["reelle", "exemple"]),
  genereLe: dateIso,
  sources: z.array(sourceEtatSchema),
});
export type SourcesFichier = z.infer<typeof sourcesFichierSchema>;

/* ------------------------------------------------------------------ */
/* Analyse (sortie du moteur de score)                                 */
/* ------------------------------------------------------------------ */

export type CritereCle = "specialite" | "logiciels" | "lieu" | "contrat_niveau" | "langues";

/** Une ligne de la feuille d'exposition. */
export interface ScoreDetail {
  cle: CritereCle;
  nom: string;
  /** Ce que l'annonce demande. */
  demande: string;
  /** Ce que le profil de Joanna contient. */
  possede: string;
  points: number;
  max: number;
  /** Détail du calcul, phrase par phrase. */
  notes: string[];
}

export type CategorieManque = "logiciel" | "competence" | "langue" | "experience" | "lieu" | "contrat";

export interface Manque {
  terme: string;
  categorie: CategorieManque;
  message: string;
}

export interface Analyse {
  score: number;
  poseCle: boolean;
  framesSur24: number;
  specialites: Specialite[];
  specialitePrincipale: Specialite | null;
  criteres: ScoreDetail[];
  pointsForts: string[];
  manques: Manque[];
  /** Raison d'un plafonnement du score, sinon null. */
  plafond: string | null;
}

export interface OffreAnalysee extends Offre {
  analyse: Analyse;
}

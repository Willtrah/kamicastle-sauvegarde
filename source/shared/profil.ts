/**
 * Profil de Joanna : structure de profil/joanna_profil.yaml.
 * Seule source des compétences utilisées par le score. Rien n'est ajouté ici.
 */
import { z } from "zod";

export const A_REMPLIR = "A_REMPLIR";
export const estARemplir = (v: string | null | undefined): boolean => !v || v.trim().startsWith(A_REMPLIR);

const production = z.object({ titre: z.string(), studio: z.string(), ville: z.string(), periode: z.string() });

const specialiteProfil = z.object({
  libelle: z.string(),
  niveau: z.string(),
  mois_experience_estimes: z.number().int().min(0).nullable(),
  competences: z.array(z.string()),
  logiciels: z.array(z.string()),
  productions: z.array(production),
  formation: z.string().optional(),
});
export type SpecialiteProfil = z.infer<typeof specialiteProfil>;

export const profilSchema = z.object({
  identite: z.object({
    prenom_nom: z.string(),
    surnom_site: z.string(),
    titre_cv: z.string(),
    ville: z.string(),
    email_contact: z.string(),
    linkedin: z.string(),
    portfolio: z.string(),
    disponibilite: z.string(),
    modalites: z.string(),
  }),
  specialites: z.object({
    cut_out_2d: specialiteProfil,
    layout_posing: specialiteProfil,
    video_mapping: specialiteProfil,
  }),
  logiciels_generaux: z.array(z.string()),
  formations: z.array(z.string()),
  langues: z.array(z.object({ langue: z.string(), niveau: z.string() })),
  preferences: z.object({
    pays: z.array(z.string()),
    villes_prioritaires: z.array(z.string()),
    mobilite: z.string(),
    teletravail: z.string(),
    contrats: z.array(z.string()),
    exclure_mots: z.array(z.string()),
  }),
  score: z.object({
    poids: z.object({
      specialite: z.number().min(0),
      logiciels: z.number().min(0),
      lieu: z.number().min(0),
      contrat_niveau: z.number().min(0),
      langues: z.number().min(0),
    }),
    seuil_pose_cle: z.number().min(0).max(100),
    age_max_offre_jours: z.number().int().positive(),
  }),
});
export type Profil = z.infer<typeof profilSchema>;

/** Champs encore « A_REMPLIR » : questions à poser à Joanna, affichées dans « Profil ». */
export function champsARemplir(p: Profil): { champ: string; impact: string }[] {
  const q: { champ: string; impact: string }[] = [];
  if (estARemplir(p.identite.ville)) q.push({ champ: "Ville de résidence", impact: "Affiner le critère lieu" });
  if (estARemplir(p.preferences.mobilite))
    q.push({ champ: "Mobilité (ville, région, France ou Europe)", impact: "Les lieux européens sont notés 7 sur 15 tant que ce n'est pas précisé" });
  if (p.preferences.villes_prioritaires.length === 0)
    q.push({ champ: "Villes prioritaires", impact: "Aucune préférence géographique déduite des expériences" });
  if (!p.preferences.contrats.length) q.push({ champ: "Contrats recherchés", impact: "Critère contrat neutre à 3 sur 6" });
  for (const l of p.langues)
    if (estARemplir(l.niveau)) q.push({ champ: `Niveau de ${l.langue}`, impact: "Une langue sans niveau compte partiellement quand l'annonce l'exige" });
  if (estARemplir(p.identite.portfolio)) q.push({ champ: "Lien du portfolio ou de la bande démo", impact: "Aucun effet sur le score, utile pour postuler" });
  if (estARemplir(p.identite.email_contact)) q.push({ champ: "E-mail de contact", impact: "Aucun effet sur le score" });
  return q;
}

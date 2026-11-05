/**
 * Normalisation du texte pour une comparaison déterministe :
 * minuscules, sans accents, ponctuation remplacée par des espaces.
 * « Cut-Out », « cut out » et « CUT‑OUT » deviennent tous « cut out ».
 */
export function normaliser(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Un motif est comparé mot à mot (pas de correspondance au milieu d'un mot).
 * Un motif terminé par « * » accepte toute fin de mot : « rig* » trouve « rigging » et « rigs ».
 */
// Les motifs (quelques centaines) servent pour chaque offre : normalisés et compilés une seule fois
// (l'analyse de plus de mille fiches figeait les téléphones, 5 novembre 2026).
const MOTIFS = new Map<string, { corps: string; prefixe: boolean; re: RegExp | null }>();
function motifNormalise(motif: string): { corps: string; prefixe: boolean; re: RegExp | null } {
  let m = MOTIFS.get(motif);
  if (!m) {
    const prefixe = motif.endsWith("*");
    const corps = normaliser(prefixe ? motif.slice(0, -1) : motif);
    const echappe = corps.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    m = { corps, prefixe, re: corps ? new RegExp(`(^| )${echappe}${prefixe ? "[a-z0-9]*" : ""}(?= |$)`, "g") : null };
    MOTIFS.set(motif, m);
  }
  return m;
}

/** `texte` doit déjà être normalisé. */
export function contient(texte: string, motif: string): boolean {
  const { corps, prefixe } = motifNormalise(motif);
  if (!corps) return false;
  const t = ` ${texte} `;
  return prefixe ? t.includes(` ${corps}`) : t.includes(` ${corps} `);
}

export function contientUn(texte: string, motifs: readonly string[]): string | null {
  for (const m of motifs) if (contient(texte, m)) return m;
  return null;
}

/** Retire toutes les occurrences d'un motif (pour qu'un terme ne soit pas compté deux fois). */
export function retirer(texte: string, motif: string): string {
  const { corps, re } = motifNormalise(motif);
  if (!corps || !re) return texte;
  // Texte déjà propre et motif absent : rien à retirer (évite une expression régulière par motif et par offre).
  if (!contient(texte, motif) && texte === texte.trim() && !texte.includes("  ")) return texte;
  re.lastIndex = 0;
  return texte.replace(re, "$1").replace(/ +/g, " ").trim();
}

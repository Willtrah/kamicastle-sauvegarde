/**
 * Profil de Joanna chargé depuis profil/joanna_profil.yaml (converti en JSON au build par yaml-plugin.ts).
 * Validé au chargement : une erreur de saisie dans le YAML casse le build et les tests, pas le site en silence.
 */
import brut from "@profil/joanna_profil.yaml";
import { profilSchema, type Profil } from "./profil";

export const profil: Profil = profilSchema.parse(brut);

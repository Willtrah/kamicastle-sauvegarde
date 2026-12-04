import { readFileSync } from "node:fs";
import type { Plugin } from "vite";
import { parse } from "yaml";

/**
 * Convertit les fichiers .yaml importés en modules JSON au moment du build.
 * Le profil de Joanna reste ainsi la seule source (profil/joanna_profil.yaml)
 * sans embarquer d'analyseur YAML dans le navigateur.
 */
export function yamlPlugin(): Plugin {
  return {
    name: "kami-yaml",
    enforce: "pre",
    load(id) {
      const file = id.split("?")[0] ?? id;
      if (!file.endsWith(".yaml") && !file.endsWith(".yml")) return null;
      const data: unknown = parse(readFileSync(file, "utf8"));
      return { code: `export default ${JSON.stringify(data)};`, map: null };
    },
  };
}

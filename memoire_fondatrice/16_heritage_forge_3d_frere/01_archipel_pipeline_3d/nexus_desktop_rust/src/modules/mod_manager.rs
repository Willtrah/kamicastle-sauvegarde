use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use sha1::{Digest, Sha1};

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct OptimizationMod {
    pub id: String,
    pub name: String,
    pub project_slug: String,
    pub description: String,
    pub primary_role: String,
    pub conflicts: Vec<String>,
}

pub struct ModManager;

impl ModManager {
    /// Retourne la suite essentielle des mods d'optimisation
    pub fn get_recommended_stack() -> Vec<OptimizationMod> {
        vec![
            OptimizationMod {
                id: "sodium".to_string(),
                name: "Sodium".to_string(),
                project_slug: "sodium".to_string(),
                description: "Moteur de rendu moderne ultra-rapide (VBO Direct & Chunk Culling)".to_string(),
                primary_role: "FPS & FrameTime".to_string(),
                conflicts: vec!["optifine".to_string()],
            },
            OptimizationMod {
                id: "lithium".to_string(),
                name: "Lithium".to_string(),
                project_slug: "lithium".to_string(),
                description: "Optimisation de la physique, IA des entités, et ticks serveur/client".to_string(),
                primary_role: "CPU & Ticks".to_string(),
                conflicts: vec![],
            },
            OptimizationMod {
                id: "ferritecore".to_string(),
                name: "FerriteCore".to_string(),
                project_slug: "ferrite-core".to_string(),
                description: "Réduction drastique de la consommation de mémoire RAM".to_string(),
                primary_role: "RAM & GC".to_string(),
                conflicts: vec![],
            },
            OptimizationMod {
                id: "immediatelyfast".to_string(),
                name: "ImmediatelyFast".to_string(),
                project_slug: "immediatelyfast".to_string(),
                description: "Batching et accélération du rendu immédiat des HUD, textes, GUIs".to_string(),
                primary_role: "HUD & GUI".to_string(),
                conflicts: vec!["optifine".to_string(), "optifabric".to_string()],
            },
            OptimizationMod {
                id: "entityculling".to_string(),
                name: "Entity Culling".to_string(),
                project_slug: "entityculling".to_string(),
                description: "Évite le rendu des entités masquées par des murs ou blocs solides".to_string(),
                primary_role: "Entity Occlusion".to_string(),
                conflicts: vec![],
            },
        ]
    }

    /// Télécharge et installe un mod depuis l'API Modrinth avec vérification SHA-1 et non-écrasement
    pub fn install_mod_from_modrinth(mc_dir: &Path, project_slug: &str, mc_version: &str, loader: &str) -> Result<String, String> {
        let mods_dir = mc_dir.join("mods");
        let _ = fs::create_dir_all(&mods_dir);

        let url = format!(
            "https://api.modrinth.com/v2/project/{}/version?game_versions=[\"{}\"]&loaders=[\"{}\"]",
            project_slug, mc_version, loader
        );

        let client = reqwest::blocking::Client::builder()
            .user_agent("AetheriumLauncher/1.0 (AdvancedMinecraftOptimizer)")
            .build()
            .map_err(|e| e.to_string())?;

        let res = client.get(&url).send().map_err(|e| format!("Erreur réseau Modrinth: {}", e))?;
        if !res.status().is_success() {
            return Err(format!("Échec requête Modrinth HTTP {}", res.status()));
        }

        let versions_data: serde_json::Value = res.json().map_err(|e| format!("JSON invalide: {}", e))?;
        let first_version = versions_data.as_array().and_then(|arr| arr.first()).ok_or_else(|| {
            format!("Aucune version compatible trouvée pour {} en {} ({})", project_slug, mc_version, loader)
        })?;

        let file_obj = first_version["files"].as_array().and_then(|files| files.first()).ok_or_else(|| {
            "Fichier de mod absent de la réponse Modrinth".to_string()
        })?;

        let filename = file_obj["filename"].as_str().ok_or("Nom de fichier manquant")?;
        let download_url = file_obj["url"].as_str().ok_or("URL de téléchargement manquante")?;
        let expected_sha1 = file_obj["hashes"]["sha1"].as_str().unwrap_or("");

        let target_file = mods_dir.join(filename);

        // Optimisation disque : vérification d'intégrité sans retélécharger si déjà présent et valide
        if target_file.exists() && !expected_sha1.is_empty() {
            if let Ok(bytes) = fs::read(&target_file) {
                let mut hasher = Sha1::new();
                hasher.update(&bytes);
                let actual_sha1 = hex::encode(hasher.finalize());
                if actual_sha1.eq_ignore_ascii_case(expected_sha1) {
                    return Ok(format!("{} déjà présent et intègre", filename));
                }
            }
        }

        // Téléchargement
        let bytes = client.get(download_url).send().map_err(|e| e.to_string())?.bytes().map_err(|e| e.to_string())?;

        // Vérification d'intégrité
        if !expected_sha1.is_empty() {
            let mut hasher = Sha1::new();
            hasher.update(&bytes);
            let actual_sha1 = hex::encode(hasher.finalize());
            if !actual_sha1.eq_ignore_ascii_case(expected_sha1) {
                return Err(format!("Erreur d'intégrité SHA1 pour {}: attendu {}, obtenu {}", filename, expected_sha1, actual_sha1));
            }
        }

        fs::write(&target_file, &bytes).map_err(|e| format!("Impossible d'écrire {}: {}", filename, e))?;
        Ok(format!("Installé: {}", filename))
    }

    /// Vérifie et résout les conflits (ex: ImmediatelyFast vs OptiFine)
    pub fn check_conflicts(mc_dir: &Path) -> Vec<String> {
        let mods_dir = mc_dir.join("mods");
        let mut warnings = Vec::new();

        if let Ok(entries) = fs::read_dir(mods_dir) {
            let installed: Vec<String> = entries
                .flatten()
                .filter_map(|e| e.file_name().to_str().map(|s| s.to_lowercase()))
                .collect();

            let has_optifine = installed.iter().any(|m| m.contains("optifine") || m.contains("optifabric"));
            let has_immediately = installed.iter().any(|m| m.contains("immediatelyfast"));

            if has_optifine && has_immediately {
                warnings.push("⚠ Incompatibilité détectée: ImmediatelyFast ↔ OptiFine/OptiFabric. Risque de crash graphique.".to_string());
            }
        }

        warnings
    }
}

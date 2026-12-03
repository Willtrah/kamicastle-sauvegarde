use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use chrono::Local;

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct BackupSnapshot {
    pub timestamp: String,
    pub profile_name: String,
    pub options_txt: Option<String>,
    pub installed_mods: Vec<String>,
}

pub struct RecoveryManager;

impl RecoveryManager {
    /// Crée un instantané de sauvegarde de la configuration avant toute optimisation
    pub fn create_snapshot(mc_dir: &Path, profile_name: &str) -> Result<PathBuf, String> {
        let backups_dir = mc_dir.join("aetherium_backups");
        let _ = fs::create_dir_all(&backups_dir);

        let now = Local::now().format("%Y%m%d_%H%M%S").to_string();
        let snapshot_file = backups_dir.join(format!("snapshot_{}_{}.json", profile_name, now));

        let options_path = mc_dir.join("options.txt");
        let options_txt = if options_path.exists() {
            fs::read_to_string(&options_path).ok()
        } else {
            None
        };

        let mut installed_mods = Vec::new();
        let mods_dir = mc_dir.join("mods");
        if let Ok(entries) = fs::read_dir(mods_dir) {
            for e in entries.flatten() {
                if let Ok(name) = e.file_name().into_string() {
                    installed_mods.push(name);
                }
            }
        }

        let snapshot = BackupSnapshot {
            timestamp: now,
            profile_name: profile_name.to_string(),
            options_txt,
            installed_mods,
        };

        let json = serde_json::to_string_pretty(&snapshot).map_err(|e| e.to_string())?;
        fs::write(&snapshot_file, json).map_err(|e| e.to_string())?;

        Ok(snapshot_file)
    }

    /// Restaure les options de jeu depuis la dernière sauvegarde
    pub fn rollback_latest(mc_dir: &Path) -> Result<String, String> {
        let backups_dir = mc_dir.join("aetherium_backups");
        if !backups_dir.exists() {
            return Err("Aucun point de restauration disponible".to_string());
        }

        let mut files: Vec<PathBuf> = fs::read_dir(&backups_dir)
            .map_err(|e| e.to_string())?
            .flatten()
            .map(|e| e.path())
            .filter(|p| p.extension().map(|ext| ext == "json").unwrap_or(false))
            .collect();

        files.sort();
        if let Some(latest) = files.last() {
            let content = fs::read_to_string(latest).map_err(|e| e.to_string())?;
            let snapshot: BackupSnapshot = serde_json::from_str(&content).map_err(|e| e.to_string())?;

            if let Some(opt) = snapshot.options_txt {
                fs::write(mc_dir.join("options.txt"), opt).map_err(|e| e.to_string())?;
            }

            Ok(format!("Configuration restaurée au snapshot du {}", snapshot.timestamp))
        } else {
            Err("Aucun fichier de snapshot trouvé".to_string())
        }
    }
}

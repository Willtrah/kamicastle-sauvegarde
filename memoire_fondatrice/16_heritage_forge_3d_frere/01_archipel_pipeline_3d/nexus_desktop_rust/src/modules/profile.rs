use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use crate::modules::hardware::HardwareProfile;

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq)]
pub enum PresetProfile {
    Performance, // 🚀 FPS maximum et latence minimale
    Balanced,    // ⚖️ Très bonnes performances + bonne qualité (défaut)
    Quality,     // ✨ Qualité graphique préservée
    Eco,         // 🔋 PC portable, température et batterie réduites
}

impl PresetProfile {
    pub fn as_str(&self) -> &'static str {
        match self {
            PresetProfile::Performance => "performance",
            PresetProfile::Balanced => "balanced",
            PresetProfile::Quality => "quality",
            PresetProfile::Eco => "eco",
        }
    }

    pub fn from_str(s: &str) -> Self {
        match s.to_lowercase().as_str() {
            "performance" => PresetProfile::Performance,
            "quality" => PresetProfile::Quality,
            "eco" => PresetProfile::Eco,
            _ => PresetProfile::Balanced,
        }
    }
}

pub struct ProfileOptimizer;

impl ProfileOptimizer {
    /// Calcule l'allocation de RAM intelligente selon les règles professionnelles du cahier des charges
    pub fn calculate_ram(hw: &HardwareProfile, mod_count: usize, profile: PresetProfile) -> u32 {
        let total_gb = (hw.ram.total_mb / 1024) as u32;

        let base_ram: u32 = match total_gb {
            0..=4 => 2,
            5..=8 => 3,
            9..=12 => 4,
            13..=24 => 4,
            25..=48 => 6,
            _ => 6,
        };

        // Majoration intelligente selon le nombre de mods installés (pas de gavage absurde)
        let mod_extra: u32 = if mod_count > 250 {
            3
        } else if mod_count > 100 {
            2
        } else if mod_count > 30 {
            1
        } else {
            0
        };

        let profile_mod: i32 = match profile {
            PresetProfile::Eco => -1,
            PresetProfile::Quality => 1,
            _ => 0,
        };

        let calculated = (base_ram as i32 + mod_extra as i32 + profile_mod).max(2) as u32;

        // Règle d'or : toujours laisser au moins 3 Go à Windows et aux autres apps
        let safe_limit = if total_gb > 3 { total_gb - 3 } else { 2 };
        calculated.min(safe_limit).min(10)
    }

    /// Construit les arguments JVM optimisés sans la liste des "30 flags placebo"
    pub fn build_jvm_args(ram_gb: u32, natives_path: &Path, arg_file_path: &Path) -> Vec<String> {
        let natives_str = natives_path.to_string_lossy().to_string();
        let arg_file_str = format!("@{}", arg_file_path.to_string_lossy());

        vec![
            format!("-Xmx{}G", ram_gb),
            format!("-Xms{}G", (ram_gb / 2).max(1)),
            "-Xss1M".to_string(),
            format!("-Djava.library.path={}", natives_str),
            format!("-Dorg.lwjgl.librarypath={}", natives_str),
            format!("-Djna.tmpdir={}", natives_str),
            format!("-Dorg.lwjgl.system.SharedLibraryExtractPath={}", natives_str),
            format!("-Dio.netty.native.workdir={}", natives_str),
            "-XX:+UseG1GC".to_string(),
            "-XX:+ParallelRefProcEnabled".to_string(),
            "-XX:MaxGCPauseMillis=100".to_string(),
            "-XX:+UnlockExperimentalVMOptions".to_string(),
            "-XX:+DisableExplicitGC".to_string(),
            "-XX:+AlwaysPreTouch".to_string(),
            arg_file_str,
        ]
    }

    /// Génère ou ajuste le fichier options.txt de manière chirurgicale
    pub fn apply_graphics_settings(mc_dir: &Path, hw: &HardwareProfile, profile: PresetProfile) {
        let options_file = mc_dir.join("options.txt");
        let hz = hw.gpu.refresh_rate.max(60);

        // Paramétrage ciblé par profil selon les règles du prompt
        let (render_dist, sim_dist, graphics_mode, clouds, particles, entity_dist, max_fps) = match profile {
            PresetProfile::Performance => (8, 6, "0", "0", "2", "0.5", hz + 20),
            PresetProfile::Balanced => (12, 8, "1", "1", "1", "1.0", hz + 15),
            PresetProfile::Quality => (18, 12, "2", "2", "0", "1.0", hz + 60),
            PresetProfile::Eco => (8, 5, "0", "0", "2", "0.5", 60),
        };

        let mut lines: Vec<String> = if options_file.exists() {
            fs::read_to_string(&options_file)
                .unwrap_or_default()
                .lines()
                .map(|s| s.to_string())
                .collect()
        } else {
            Vec::new()
        };

        let settings = [
            ("renderDistance", render_dist.to_string()),
            ("simulationDistance", sim_dist.to_string()),
            ("graphicsMode", graphics_mode.to_string()),
            ("cloudHeight", clouds.to_string()),
            ("particles", particles.to_string()),
            ("entityDistanceScaling", entity_dist.to_string()),
            ("maxFps", max_fps.to_string()),
            ("fullscreen", "false".to_string()),
        ];

        for (key, val) in &settings {
            let mut found = false;
            for line in &mut lines {
                if line.starts_with(&format!("{}:", key)) {
                    *line = format!("{}:{}", key, val);
                    found = true;
                    break;
                }
            }
            if !found {
                lines.push(format!("{}:{}", key, val));
            }
        }

        let _ = fs::write(&options_file, lines.join("\r\n"));
    }
}

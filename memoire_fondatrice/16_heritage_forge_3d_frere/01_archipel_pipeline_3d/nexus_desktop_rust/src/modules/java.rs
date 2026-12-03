use std::fs;
use std::path::{Path, PathBuf};

pub struct JavaRuntimeResolver;

impl JavaRuntimeResolver {
    /// Trouve le runtime Java adapté en fonction de javaVersion (majorVersion) requis par les métadonnées de la version
    pub fn resolve_runtime(mc_dir: &Path, required_major: u32) -> PathBuf {
        let runtimes_dir = mc_dir.join("runtime");

        // Correspondance standard Mojang :
        // Java 21 -> java-runtime-delta
        // Java 17 -> java-runtime-gamma ou java-runtime-beta
        // Java 8  -> jre-legacy
        // Java 25 -> java-runtime-epsilon
        let preferred_folders = match required_major {
            25.. => vec!["java-runtime-epsilon", "java-runtime-delta"],
            21..=24 => vec!["java-runtime-delta", "java-runtime-epsilon"],
            17..=20 => vec!["java-runtime-gamma", "java-runtime-delta"],
            _ => vec!["jre-legacy", "java-runtime-gamma"],
        };

        for folder in &preferred_folders {
            let possible_paths = [
                runtimes_dir.join(folder).join("windows-x64").join(folder).join("bin").join("javaw.exe"),
                runtimes_dir.join(folder).join("windows").join(folder).join("bin").join("javaw.exe"),
                runtimes_dir.join(folder).join("bin").join("javaw.exe"),
            ];

            for path in &possible_paths {
                if path.exists() {
                    return path.clone();
                }
            }
        }

        // Scan récursif de secours dans .minecraft/runtime/
        if let Ok(entries) = fs::read_dir(&runtimes_dir) {
            for entry in entries.flatten() {
                if entry.file_type().map(|ft| ft.is_dir()).unwrap_or(false) {
                    let deep_scan = entry.path().join("windows-x64").join(entry.file_name()).join("bin").join("javaw.exe");
                    if deep_scan.exists() {
                        return deep_scan;
                    }
                }
            }
        }

        // Fallback global système
        PathBuf::from("javaw.exe")
    }
}

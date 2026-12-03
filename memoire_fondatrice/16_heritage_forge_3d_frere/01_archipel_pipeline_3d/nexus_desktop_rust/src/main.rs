#![windows_subsystem = "windows"]

mod modules;

use modules::hardware::HardwareProfile;
use modules::java::JavaRuntimeResolver;
use modules::profile::{PresetProfile, ProfileOptimizer};
use modules::mod_manager::ModManager;
use modules::recovery::RecoveryManager;
use modules::benchmark::BenchmarkEngine;

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use std::process::Command;
use tao::{
    dpi::LogicalSize,
    event::{Event, StartCause, WindowEvent},
    event_loop::{ControlFlow, EventLoop, EventLoopBuilder},
    window::WindowBuilder,
};
use wry::WebViewBuilder;

#[derive(Debug)]
enum UserEvent {
    Minimize,
    Maximize,
    Close,
    Drag,
    GameLaunched(u32),
    GameError(String),
    EvalScript(String),
}

#[derive(Serialize, Deserialize, Clone, Debug)]
struct VersionJson {
    id: Option<String>,
    #[serde(rename = "mainClass")]
    main_class: Option<String>,
    libraries: Option<Vec<Library>>,
    assets: Option<String>,
    #[serde(rename = "javaVersion")]
    java_version: Option<JavaVersionInfo>,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
struct JavaVersionInfo {
    component: Option<String>,
    #[serde(rename = "majorVersion")]
    major_version: Option<u32>,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
struct Library {
    downloads: Option<LibraryDownloads>,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
struct LibraryDownloads {
    artifact: Option<Artifact>,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
struct Artifact {
    path: Option<String>,
}

#[derive(Serialize, Deserialize, Debug)]
struct ClientMessage {
    action: String,
    version: Option<String>,
    username: Option<String>,
    ram_gb: Option<u32>,
    profile: Option<String>,
    mod_slug: Option<String>,
}

fn get_installed_versions() -> Vec<String> {
    let appdata = std::env::var("APPDATA").unwrap_or_else(|_| "C:\\Users".to_string());
    let versions_dir = PathBuf::from(&appdata).join(".minecraft").join("versions");
    let mut installed_versions = Vec::new();

    if let Ok(entries) = fs::read_dir(versions_dir) {
        for entry in entries.flatten() {
            if let Ok(ft) = entry.file_type() {
                if ft.is_dir() {
                    let v_name = entry.file_name().to_string_lossy().to_string();
                    installed_versions.push(v_name);
                }
            }
        }
    }
    installed_versions
}

fn count_installed_mods(mc_dir: &PathBuf) -> usize {
    let mods_dir = mc_dir.join("mods");
    if let Ok(entries) = fs::read_dir(mods_dir) {
        entries.flatten().filter(|e| e.path().extension().map(|ext| ext == "jar").unwrap_or(false)).count()
    } else {
        0
    }
}

fn launch_game(version_id: &str, username: &str, forced_ram: Option<u32>, profile_name: &str) -> Result<u32, String> {
    let appdata = std::env::var("APPDATA").unwrap_or_default();
    let mc_dir = PathBuf::from(&appdata).join(".minecraft");
    let version_dir = mc_dir.join("versions").join(version_id);
    let natives_dir = version_dir.join("natives");
    let json_path = version_dir.join(format!("{}.json", version_id));
    let jar_path = version_dir.join(format!("{}.jar", version_id));

    if !json_path.exists() {
        return Err(format!("Fichier {}.json introuvable", version_id));
    }

    let json_content = fs::read_to_string(&json_path).map_err(|e| e.to_string())?;
    let clean_json = json_content.trim_start_matches('\u{feff}');
    let parsed: VersionJson = serde_json::from_str(clean_json).map_err(|e| e.to_string())?;

    // 1. Détection Matérielle
    let hw = HardwareProfile::detect();

    // 2. Choix du profil et snapshot de sécurité
    let profile = PresetProfile::from_str(profile_name);
    let _ = RecoveryManager::create_snapshot(&mc_dir, profile.as_str());

    // 3. Application des réglages graphiques et FPS limités
    ProfileOptimizer::apply_graphics_settings(&mc_dir, &hw, profile);

    // 4. Calcul de RAM intelligent
    let mod_count = count_installed_mods(&mc_dir);
    let ram_gb = forced_ram.unwrap_or_else(|| ProfileOptimizer::calculate_ram(&hw, mod_count, profile));

    // 5. Résolution runtime Java
    let required_major = parsed.java_version.as_ref().and_then(|j| j.major_version).unwrap_or(21);
    let java_bin = JavaRuntimeResolver::resolve_runtime(&mc_dir, required_major);

    // 6. Construction du Classpath
    let mut classpaths = Vec::new();
    if let Some(libs) = parsed.libraries {
        for lib in libs {
            if let Some(dl) = lib.downloads {
                if let Some(art) = dl.artifact {
                    if let Some(rel_path) = art.path {
                        let lib_full = mc_dir.join("libraries").join(rel_path);
                        if lib_full.exists() {
                            classpaths.push(lib_full.to_string_lossy().to_string());
                        }
                    }
                }
            }
        }
    }
    classpaths.push(jar_path.to_string_lossy().to_string());

    let joined_cp = classpaths.join(";");
    let arg_file_path = mc_dir.join("jvm_cp.arg");
    let arg_content = format!("-cp\r\n{}", joined_cp);
    let _ = fs::write(&arg_file_path, arg_content);

    let main_class = parsed.main_class.unwrap_or_else(|| "net.minecraft.client.main.Main".to_string());

    // 7. JVM Args
    let mut jvm_args = ProfileOptimizer::build_jvm_args(ram_gb, &natives_dir, &arg_file_path);
    jvm_args.push(main_class);
    jvm_args.extend([
        "--username".to_string(), username.to_string(),
        "--version".to_string(), version_id.to_string(),
        "--gameDir".to_string(), mc_dir.to_string_lossy().to_string(),
        "--assetsDir".to_string(), mc_dir.join("assets").to_string_lossy().to_string(),
        "--assetIndex".to_string(), parsed.assets.unwrap_or_else(|| "17".to_string()),
        "--uuid".to_string(), "00000000-0000-0000-0000-000000000000".to_string(),
        "--accessToken".to_string(), "0".to_string(),
        "--userType".to_string(), "legacy".to_string(),
    ]);

    println!("[Nexus] Lancement de {} avec Java {:?} (RAM: {} Go)", version_id, java_bin, ram_gb);

    let mut cmd = Command::new(&java_bin);
    cmd.current_dir(&mc_dir);
    cmd.args(&jvm_args);

    let child = cmd.spawn().map_err(|e| format!("Erreur spawn Java: {}", e))?;
    Ok(child.id())
}

const EMBEDDED_HTML: &str = include_str!("../embedded_ui.html");

fn main() -> wry::Result<()> {
    let event_loop: EventLoop<UserEvent> = EventLoopBuilder::<UserEvent>::with_user_event().build();
    let proxy = event_loop.create_proxy();

    let window = WindowBuilder::new()
        .with_title("NEXUS LAUNCHER")
        .with_inner_size(LogicalSize::new(1040.0, 680.0))
        .with_min_inner_size(LogicalSize::new(900.0, 600.0))
        .with_resizable(true)
        .with_decorations(false) // Frameless sans bordure Windows classique
        .build(&event_loop)
        .unwrap();

    let running_pid: std::sync::Arc<std::sync::Mutex<Option<u32>>> = std::sync::Arc::new(std::sync::Mutex::new(None));
    let running_pid_ipc = running_pid.clone();

    let proxy_ipc = proxy.clone();
    let webview = WebViewBuilder::new(&window)
        .with_html(EMBEDDED_HTML)
        .with_ipc_handler(move |req| {
            let body_str = req.body();
            if let Ok(msg) = serde_json::from_str::<ClientMessage>(body_str) {
                match msg.action.as_str() {
                    "minimize_window" => {
                        let _ = proxy_ipc.send_event(UserEvent::Minimize);
                    }
                    "maximize_window" => {
                        let _ = proxy_ipc.send_event(UserEvent::Maximize);
                    }
                    "close_window" => {
                        let _ = proxy_ipc.send_event(UserEvent::Close);
                    }
                    "drag_window" => {
                        let _ = proxy_ipc.send_event(UserEvent::Drag);
                    }
                    "kill_game" => {
                        if let Ok(mut lock) = running_pid_ipc.lock() {
                            if let Some(pid) = lock.take() {
                                let _ = Command::new("taskkill").args(["/PID", &pid.to_string(), "/F", "/T"]).output();
                            }
                        }
                    }
                    "get_hardware" => {
                        let hw = HardwareProfile::detect();
                        if let Ok(json) = serde_json::to_string(&hw) {
                            let _ = proxy_ipc.send_event(UserEvent::EvalScript(
                                format!("if (window.setHardwareData) window.setHardwareData({});", json)
                            ));
                        }
                    }
                    "get_benchmark" => {
                        let appdata = std::env::var("APPDATA").unwrap_or_default();
                        let mc_dir = PathBuf::from(&appdata).join(".minecraft");
                        let before = BenchmarkEngine::get_benchmark_report(&mc_dir, false);
                        let after = BenchmarkEngine::get_benchmark_report(&mc_dir, true);
                        let cmp = serde_json::json!({ "before": before, "after": after });
                        if let Ok(json) = serde_json::to_string(&cmp) {
                            let _ = proxy_ipc.send_event(UserEvent::EvalScript(
                                format!("if (window.setBenchmarkData) window.setBenchmarkData({});", json)
                            ));
                        }
                    }
                    "install_mod" => {
                        if let Some(slug) = msg.mod_slug {
                            let appdata = std::env::var("APPDATA").unwrap_or_default();
                            let mc_dir = PathBuf::from(&appdata).join(".minecraft");
                            let _ = ModManager::install_mod_from_modrinth(&mc_dir, &slug, "1.21.1", "fabric");
                        }
                    }
                    "rollback" => {
                        let appdata = std::env::var("APPDATA").unwrap_or_default();
                        let mc_dir = PathBuf::from(&appdata).join(".minecraft");
                        let _ = RecoveryManager::rollback_latest(&mc_dir);
                    }
                    "launch" => {
                        let version = msg.version.unwrap_or_else(|| "1.21.1-UltraOptimized".to_string());
                        let user = msg.username.unwrap_or_else(|| "Player".to_string());
                        let profile = msg.profile.unwrap_or_else(|| "balanced".to_string());
                        let ram = msg.ram_gb;

                        let p = proxy_ipc.clone();
                        let r_pid = running_pid_ipc.clone();
                        std::thread::spawn(move || {
                            match launch_game(&version, &user, ram, &profile) {
                                Ok(pid) => {
                                    if let Ok(mut lock) = r_pid.lock() {
                                        *lock = Some(pid);
                                    }
                                    let _ = p.send_event(UserEvent::GameLaunched(pid));
                                }
                                Err(e) => {
                                    let _ = p.send_event(UserEvent::GameError(e));
                                }
                            }
                        });
                    }
                    _ => {}
                }
            }
        })
        .build()?;

    // Injection proactive des données dans React au démarrage
    let hw = HardwareProfile::detect();
    if let Ok(json) = serde_json::to_string(&hw) {
        let _ = webview.evaluate_script(&format!("if (window.setHardwareData) window.setHardwareData({});", json));
    }
    let appdata = std::env::var("APPDATA").unwrap_or_default();
    let mc_dir = PathBuf::from(&appdata).join(".minecraft");
    let before = BenchmarkEngine::get_benchmark_report(&mc_dir, false);
    let after = BenchmarkEngine::get_benchmark_report(&mc_dir, true);
    let cmp = serde_json::json!({ "before": before, "after": after });
    if let Ok(json) = serde_json::to_string(&cmp) {
        let _ = webview.evaluate_script(&format!("if (window.setBenchmarkData) window.setBenchmarkData({});", json));
    }

    event_loop.run(move |event, _, control_flow| {
        *control_flow = ControlFlow::Wait;

        match event {
            Event::NewEvents(StartCause::Init) => (),
            Event::UserEvent(user_event) => match user_event {
                UserEvent::Minimize => {
                    window.set_minimized(true);
                }
                UserEvent::Maximize => {
                    let is_max = window.is_maximized();
                    window.set_maximized(!is_max);
                }
                UserEvent::Close => {
                    *control_flow = ControlFlow::Exit;
                }
                UserEvent::Drag => {
                    let _ = window.drag_window();
                }
                UserEvent::GameLaunched(pid) => {
                    let _ = webview.evaluate_script(&format!("if (window.onGameLaunched) window.onGameLaunched({});", pid));
                }
                UserEvent::GameError(err) => {
                    let safe_err = serde_json::to_string(&err).unwrap_or_else(|_| "\"Erreur inconnue\"".to_string());
                    let _ = webview.evaluate_script(&format!("if (window.onGameError) window.onGameError({});", safe_err));
                }
                UserEvent::EvalScript(code) => {
                    let _ = webview.evaluate_script(&code);
                }
            },
            Event::WindowEvent {
                event: WindowEvent::CloseRequested,
                ..
            } => *control_flow = ControlFlow::Exit,
            _ => {}
        }
    });
}

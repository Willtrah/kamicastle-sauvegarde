use macroquad::prelude::*;
use std::fs::File;
use std::io::{BufRead, BufReader};
use std::path::Path;

type KiwiCallFn = unsafe extern "C" fn(*const u8, i64, i64) -> i64;

struct TriangleData {
    v0: Vec3,
    v1: Vec3,
    v2: Vec3,
    normal: Vec3,
}

struct BonSolidModel {
    triangles: Vec<TriangleData>,
}

fn load_bon_solid(path: &str) -> Option<BonSolidModel> {
    println!("[3D LOADER] Chargement des faces solides de {}...", path);
    let file = File::open(path).ok()?;
    let reader = BufReader::new(file);

    let mut vertices: Vec<Vec3> = Vec::new();
    let mut triangles: Vec<TriangleData> = Vec::new();

    for line in reader.lines() {
        let l = line.ok()?;
        let parts: Vec<&str> = l.split_whitespace().collect();
        if parts.is_empty() {
            continue;
        }

        if parts[0] == "v" && parts.len() >= 4 {
            let x: f32 = parts[1].parse().unwrap_or(0.0);
            let y: f32 = parts[2].parse().unwrap_or(0.0);
            let z: f32 = parts[3].parse().unwrap_or(0.0);
            vertices.push(vec3(x, y, z));
        } else if parts[0] == "f" && parts.len() >= 4 {
            let mut idxs = Vec::new();
            for p in &parts[1..4] {
                let v_str = p.split('/').next().unwrap_or("0");
                if let Ok(i) = v_str.parse::<usize>() {
                    if i > 0 && i <= vertices.len() {
                        idxs.push(i - 1);
                    }
                }
            }

            if idxs.len() == 3 {
                let v0 = vertices[idxs[0]];
                let v1 = vertices[idxs[1]];
                let v2 = vertices[idxs[2]];
                let normal = (v1 - v0).cross(v2 - v0).normalize_or_zero();
                triangles.push(TriangleData { v0, v1, v2, normal });
            }
        }
    }

    println!("[3D LOADER] {} triangles solides charges pour Bon !", triangles.len());
    Some(BonSolidModel { triangles })
}

fn window_conf() -> Conf {
    Conf {
        window_title: "THE WALTEN FILES: BON - MOTEUR 3D SOLIDE (KIWI AI)".to_string(),
        window_width: 1024,
        window_height: 768,
        high_dpi: true,
        ..Default::default()
    }
}

#[macroquad::main(window_conf)]
async fn main() {
    println!("=======================================================");
    println!("   THE WALTEN FILES: BON'S BURGERS - MOTEUR 3D SOLIDE  ");
    println!("=======================================================");

    // 1. LIAISON KIWI EN TEMPS RÉEL (gameplay.dll)
    let kiwi_lib = unsafe { libloading::Library::new("gameplay.dll").ok() };
    let kiwi_fn: Option<libloading::Symbol<KiwiCallFn>> = kiwi_lib.as_ref().and_then(|lib| {
        unsafe { lib.get(b"kiwi_call_i64_2\0").ok() }
    });

    if kiwi_fn.is_some() {
        println!("[KIWI ENGINE] gameplay.dll connectee.");
    }

    // 2. CHARGEMENT DU CORPS SOLIDE 3D DE BON
    let bon_model = load_bon_solid("bon_solid.obj");

    // 3. AUDIO
    let (_stream, stream_handle) = rodio::OutputStream::try_default().unwrap();
    let sink_ambiance = rodio::Sink::try_new(&stream_handle).unwrap();
    let sink_scream = rodio::Sink::try_new(&stream_handle).unwrap();

    let bg_music_path = r"D:\Jeux\universfield-horror-background-atmosphere-025-499631.mp3";
    if Path::new(bg_music_path).exists() {
        if let Ok(file) = File::open(bg_music_path) {
            if let Ok(source) = rodio::Decoder::new(BufReader::new(file)) {
                use rodio::Source;
                sink_ambiance.append(source.repeat_infinite());
                sink_ambiance.set_volume(0.5);
            }
        }
    }

    let scream_path = r"D:\Jeux\jusatti890-scream-horror-sfx-490908.mp3";

    let mut player_pos = vec3(0.0, 1.6, 12.0);
    let mut yaw: f32 = 0.0;
    let mut pitch: f32 = 0.0;

    let mut bon_pos = vec3(0.0, 0.0, -16.0);
    let mut bon_speed = 3.2f32;
    let mut is_jumpscare = false;
    let mut jumpscare_timer = 0.0f32;
    let mut scream_played = false;

    set_cursor_grab(true);
    show_mouse(false);

    // Buffers réutilisables pour le rendu par batch GPU (rapide et solide)
    let mut gpu_vertices: Vec<Vertex> = Vec::with_capacity(30000);
    let mut gpu_indices: Vec<u16> = Vec::with_capacity(30000);

    loop {
        let dt = get_frame_time().min(0.05);

        if is_key_pressed(KeyCode::Escape) {
            break;
        }

        // ============================================
        // 1. JUMPSCARE SCREEN
        // ============================================
        if is_jumpscare {
            jumpscare_timer += dt;

            if !scream_played {
                if Path::new(scream_path).exists() {
                    if let Ok(file) = File::open(scream_path) {
                        if let Ok(source) = rodio::Decoder::new(BufReader::new(file)) {
                            sink_scream.append(source);
                        }
                    }
                }
                scream_played = true;
            }

            let flash_red = (jumpscare_timer * 40.0).sin() > 0.0;
            clear_background(if flash_red { Color::new(0.65, 0.02, 0.02, 1.0) } else { BLACK });

            let shake = vec3(
                rand::gen_range(-1.0, 1.0) * 0.1,
                rand::gen_range(-1.0, 1.0) * 0.1,
                0.0,
            );

            set_camera(&Camera3D {
                position: vec3(0.0, 1.8, 1.6) + shake,
                target: vec3(0.0, 1.8, 0.0),
                up: vec3(0.0, 1.0, 0.0),
                fovy: 85.0,
                projection: Projection::Perspective,
                ..Default::default()
            });

            // Rendu du vrai Bon solide en gros plan pendant le jumpscare
            if let Some(ref m) = bon_model {
                gpu_vertices.clear();
                gpu_indices.clear();

                for tri in &m.triangles {
                    let normal_dot = tri.normal.dot(vec3(0.0, 0.0, 1.0)).max(0.2);
                    let color = Color::new(0.18 * normal_dot, 0.22 * normal_dot, 0.55 * normal_dot, 1.0);

                    if gpu_vertices.len() + 3 >= 65000 {
                        let mesh = Mesh {
                            vertices: gpu_vertices.clone(),
                            indices: gpu_indices.clone(),
                            texture: None,
                        };
                        draw_mesh(&mesh);
                        gpu_vertices.clear();
                        gpu_indices.clear();
                    }

                    let base_idx = gpu_vertices.len() as u16;
                    gpu_vertices.push(Vertex::new2(tri.v0, vec2(0.0, 0.0), color));
                    gpu_vertices.push(Vertex::new2(tri.v1, vec2(0.0, 0.0), color));
                    gpu_vertices.push(Vertex::new2(tri.v2, vec2(0.0, 0.0), color));
                    gpu_indices.push(base_idx);
                    gpu_indices.push(base_idx + 1);
                    gpu_indices.push(base_idx + 2);
                }

                if !gpu_vertices.is_empty() {
                    let mesh = Mesh {
                        vertices: gpu_vertices.clone(),
                        indices: gpu_indices.clone(),
                        texture: None,
                    };
                    draw_mesh(&mesh);
                }
            }

            set_default_camera();
            draw_text("MAKE THEM BEAUTIFUL.", 220.0, 380.0, 52.0, RED);

            if jumpscare_timer > 3.0 {
                is_jumpscare = false;
                jumpscare_timer = 0.0;
                scream_played = false;
                player_pos = vec3(0.0, 1.6, 12.0);
                bon_pos = vec3(0.0, 0.0, -16.0);
            }

            next_frame().await;
            continue;
        }

        // ============================================
        // 2. CONTROLES SOURIS + CLAVIER
        // ============================================
        let mouse_delta = mouse_delta_position();
        yaw -= mouse_delta.x * 2.2;
        pitch = (pitch - mouse_delta.y * 2.2).clamp(-1.4, 1.4);

        let front = vec3(yaw.cos() * pitch.cos(), pitch.sin(), yaw.sin() * pitch.cos()).normalize();
        let right = front.cross(vec3(0.0, 1.0, 0.0)).normalize();

        let speed = if is_key_down(KeyCode::LeftShift) { 7.0 } else { 3.5 };
        let mut move_dir = Vec3::ZERO;

        if is_key_down(KeyCode::W) || is_key_down(KeyCode::Z) || is_key_down(KeyCode::Up) {
            move_dir += vec3(front.x, 0.0, front.z).normalize();
        }
        if is_key_down(KeyCode::S) || is_key_down(KeyCode::Down) {
            move_dir -= vec3(front.x, 0.0, front.z).normalize();
        }
        if is_key_down(KeyCode::A) || is_key_down(KeyCode::Left) {
            move_dir -= right;
        }
        if is_key_down(KeyCode::D) || is_key_down(KeyCode::Right) {
            move_dir += right;
        }

        if move_dir.length_squared() > 0.01 {
            player_pos += move_dir.normalize() * speed * dt;
        }

        player_pos.x = player_pos.x.clamp(-14.0, 14.0);
        player_pos.z = player_pos.z.clamp(-24.0, 14.0);

        // ============================================
        // 3. LOGIQUE KIWI AI (C-ABI)
        // ============================================
        let dist = player_pos.distance(bon_pos);
        let dist_x10 = (dist * 10.0) as i64;

        let mut kiwi_state = 1;
        if let Some(ref kiwi_call) = kiwi_fn {
            let func_name = b"update_ai\0".as_ptr();
            unsafe {
                kiwi_state = kiwi_call(func_name, dist_x10, 1);
            }
        } else {
            if dist < 1.5 { kiwi_state = 666; }
            else if dist < 8.0 { kiwi_state = 2; }
        }

        if kiwi_state == 666 {
            is_jumpscare = true;
        } else if kiwi_state == 2 {
            bon_speed = 5.8;
        } else {
            bon_speed = 3.2;
        }

        let dir_to_player = player_pos - bon_pos;
        let dir_horiz = vec3(dir_to_player.x, 0.0, dir_to_player.z).normalize();
        bon_pos += dir_horiz * bon_speed * dt;

        // ============================================
        // 4. RENDU 3D DE LA SCÈNE ET DU VRAI CORPS DE BON
        // ============================================
        clear_background(Color::new(0.02, 0.02, 0.03, 1.0));

        set_camera(&Camera3D {
            position: player_pos,
            target: player_pos + front,
            up: vec3(0.0, 1.0, 0.0),
            fovy: 75.0,
            projection: Projection::Perspective,
            ..Default::default()
        });

        // Sol et plafond
        draw_plane(vec3(0.0, 0.0, -5.0), vec2(32.0, 42.0), None, Color::new(0.12, 0.12, 0.15, 1.0));
        draw_plane(vec3(0.0, 3.8, -5.0), vec2(32.0, 42.0), None, Color::new(0.08, 0.08, 0.10, 1.0));

        // Piliers sombres du bunker
        for z in [-20.0, -10.0, 0.0, 10.0] {
            draw_cube(vec3(-8.0, 1.9, z), vec3(1.2, 3.8, 1.2), None, Color::new(0.2, 0.22, 0.28, 1.0));
            draw_cube(vec3(8.0, 1.9, z), vec3(1.2, 3.8, 1.2), None, Color::new(0.2, 0.22, 0.28, 1.0));
        }

        // Néon rouge
        draw_sphere(vec3(0.0, 3.0, -22.0), 0.3, None, RED);

        // --- RENDU DU VRAI CORPS PLEIN ET SOLIDE DE BON (GPU MESH SOLIDE) ---
        if let Some(ref m) = bon_model {
            let angle_y = dir_horiz.x.atan2(dir_horiz.z);

            gpu_vertices.clear();
            gpu_indices.clear();

            for tri in &m.triangles {
                let transform_vert = |v: Vec3| -> Vec3 {
                    let rx = v.x * angle_y.cos() + v.z * angle_y.sin();
                    let rz = -v.x * angle_y.sin() + v.z * angle_y.cos();
                    vec3(rx, v.y, rz) + bon_pos
                };

                let v0 = transform_vert(tri.v0);
                let v1 = transform_vert(tri.v1);
                let v2 = transform_vert(tri.v2);

                let v_dist = player_pos.distance(v0);
                let flashlight = (1.0 - (v_dist / 18.0).clamp(0.0, 1.0)).powf(1.6);

                let normal = (v1 - v0).cross(v2 - v0).normalize_or_zero();
                let light_dir = (player_pos - v0).normalize();
                let ndotl = normal.dot(light_dir).max(0.18);

                let intensity = flashlight * ndotl;

                // Bleu Bon's Burgers
                let bon_color = Color::new(
                    0.20 * intensity + 0.02,
                    0.30 * intensity + 0.02,
                    0.65 * intensity + 0.04,
                    1.0,
                );

                if gpu_vertices.len() + 3 >= 65000 {
                    let mesh = Mesh {
                        vertices: gpu_vertices.clone(),
                        indices: gpu_indices.clone(),
                        texture: None,
                    };
                    draw_mesh(&mesh);
                    gpu_vertices.clear();
                    gpu_indices.clear();
                }

                let base_idx = gpu_vertices.len() as u16;
                gpu_vertices.push(Vertex::new2(v0, vec2(0.0, 0.0), bon_color));
                gpu_vertices.push(Vertex::new2(v1, vec2(0.0, 0.0), bon_color));
                gpu_vertices.push(Vertex::new2(v2, vec2(0.0, 0.0), bon_color));
                gpu_indices.push(base_idx);
                gpu_indices.push(base_idx + 1);
                gpu_indices.push(base_idx + 2);
            }

            if !gpu_vertices.is_empty() {
                let mesh = Mesh {
                    vertices: gpu_vertices.clone(),
                    indices: gpu_indices.clone(),
                    texture: None,
                };
                draw_mesh(&mesh);
            }
        }

        // ============================================
        // 5. INTERFACE VHS ANALOG HORROR
        // ============================================
        set_default_camera();

        // Scanlines cathodiques
        for y in (0..screen_height() as i32).step_by(4) {
            draw_line(0.0, y as f32, screen_width(), y as f32, 1.0, Color::new(0.0, 0.0, 0.0, 0.18));
        }

        draw_circle(screen_width() / 2.0, screen_height() / 2.0, 2.0, Color::new(1.0, 1.0, 1.0, 0.4));
        draw_text("PLAY ▶ REC [SP] 00:04:12", 20.0, 30.0, 20.0, RED);
        draw_text("CAM_03: BUNKER_STORAGE", 20.0, 55.0, 18.0, WHITE);

        let kiwi_label = if kiwi_state == 2 {
            "KIWI AI: [SPRINT / CHARGE]"
        } else {
            "KIWI AI: [STALKING]"
        };
        draw_text(kiwi_label, 20.0, 80.0, 18.0, if kiwi_state == 2 { RED } else { GREEN });

        let dist_text = format!("DISTANCE: {:.1}m", dist);
        draw_text(&dist_text, screen_width() - 200.0, 30.0, 20.0, WHITE);

        next_frame().await;
    }
}

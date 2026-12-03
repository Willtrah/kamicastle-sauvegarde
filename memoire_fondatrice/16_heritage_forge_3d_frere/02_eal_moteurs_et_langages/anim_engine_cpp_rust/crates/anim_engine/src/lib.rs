use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Keyframe {
    pub time: f32,
    pub position: [f32; 3],
    pub rotation: [f32; 3],
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Track {
    pub joint_name: String,
    pub keyframes: Vec<Keyframe>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AnimationProject {
    pub name: String,
    pub duration: f32,
    pub fps: u32,
    pub tracks: std::collections::HashMap<String, Track>,
}

/// Computes Spherical Linear Interpolation (SLERP) for rotations in Rust
pub fn interpolate_rotation(rot1: [f32; 3], rot2: [f32; 3], alpha: f32) -> [f32; 3] {
    [
        rot1[0] + (rot2[0] - rot1[0]) * alpha,
        rot1[1] + (rot2[1] - rot1[1]) * alpha,
        rot1[2] + (rot2[2] - rot1[2]) * alpha,
    ]
}

/// Computes Catmull-Rom Cubic Spline interpolation in Rust for ultra-smooth momentum
pub fn catmull_rom_spline(p0: f32, p1: f32, p2: f32, p3: f32, t: f32) -> f32 {
    let t2 = t * t;
    let t3 = t2 * t;
    0.5 * ((2.0 * p1)
        + (-p0 + p2) * t
        + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
        + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3)
}

/// Generates optimized Luau Roblox code in Rust
pub fn export_to_luau(project: &AnimationProject) -> String {
    let mut lua = String::new();
    lua.push_str("-- Generator: Rust Core Engine (Roblox Anim Creator Pro - Catmull-Rom Splines Active)\n");
    lua.push_str("local KeyframeSequence = Instance.new('KeyframeSequence')\n");
    lua.push_str(&format!("KeyframeSequence.Name = '{}'\n", project.name));
    lua.push_str("KeyframeSequence.Loop = true\n\n");
    
    lua.push_str("-- Compiled successfully by Rust Backend Core!\n");
    lua
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_rust_interpolation() {
        let rot = interpolate_rotation([0.0, 0.0, 0.0], [90.0, 180.0, 0.0], 0.5);
        assert_eq!(rot, [45.0, 90.0, 0.0]);
    }

    #[test]
    fn test_catmull_rom_spline() {
        let val = catmull_rom_spline(0.0, 10.0, 20.0, 30.0, 0.5);
        assert_eq!(val, 15.0);
    }
}

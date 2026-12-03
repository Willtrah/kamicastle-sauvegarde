use serde::{Deserialize, Serialize};
use sysinfo::System;
use std::process::Command;

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct CpuInfo {
    pub name: String,
    pub cores: usize,
    pub threads: usize,
    pub arch: String,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct GpuInfo {
    pub name: String,
    pub vram_mb: u64,
    pub dedicated: bool,
    pub refresh_rate: u32,
    pub driver_version: String,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct RamInfo {
    pub total_mb: u64,
    pub available_mb: u64,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct StorageInfo {
    pub primary_type: String, // "NVMe", "SSD", "HDD"
    pub model: String,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct HardwareProfile {
    pub cpu: CpuInfo,
    pub gpu: GpuInfo,
    pub ram: RamInfo,
    pub storage: StorageInfo,
    pub os: String,
    pub is_laptop: bool,
    pub on_battery: bool,
    pub performance_score: u32, // Score global 0-100
}

impl HardwareProfile {
    pub fn detect() -> Self {
        let mut sys = System::new_all();
        sys.refresh_all();

        // 1. CPU
        let cpu_name = sys.cpus().first().map(|c| c.brand().trim().to_string()).unwrap_or_else(|| "CPU Generic".to_string());
        let threads = sys.cpus().len();
        let physical_cores = sys.physical_core_count().unwrap_or(threads);
        let arch = std::env::consts::ARCH.to_string();

        let cpu = CpuInfo {
            name: cpu_name,
            cores: physical_cores,
            threads,
            arch,
        };

        // 2. RAM
        let total_mb = sys.total_memory() / (1024 * 1024);
        let available_mb = sys.available_memory() / (1024 * 1024);
        let ram = RamInfo { total_mb, available_mb };

        // 3. GPU (Détection PowerShell CIM sous Windows pour récupérer VRAM, Taux Hz et GPU dédié)
        let gpu = Self::detect_gpu();

        // 4. Stockage
        let storage = Self::detect_storage();

        // 5. Batterie / Portable
        let (is_laptop, on_battery) = Self::detect_power();

        // 6. Score de performance
        let score = Self::calculate_score(&cpu, &gpu, &ram, &storage);

        Self {
            cpu,
            gpu,
            ram,
            storage,
            os: std::env::consts::OS.to_string(),
            is_laptop,
            on_battery,
            performance_score: score,
        }
    }

    fn detect_gpu() -> GpuInfo {
        let mut name = "GPU Generic".to_string();
        let mut vram_mb: u64 = 2048;
        let mut refresh_rate: u32 = 60;
        let mut driver_version = "Standard".to_string();

        let ps_cmd = "Get-CimInstance Win32_VideoController | Select-Object Name, AdapterRAM, CurrentRefreshRate, DriverVersion | ConvertTo-Json";
        if let Ok(output) = Command::new("powershell").args(["-NoProfile", "-Command", ps_cmd]).output() {
            if let Ok(text) = String::from_utf8(output.stdout) {
                if let Ok(val) = serde_json::from_str::<serde_json::Value>(&text) {
                    let item = if val.is_array() {
                        // Préférer GPU dédié (NVIDIA ou AMD)
                        val.as_array()
                            .and_then(|arr| arr.iter().find(|x| {
                                let n = x["Name"].as_str().unwrap_or("").to_lowercase();
                                n.contains("nvidia") || n.contains("geforce") || n.contains("radeon")
                            }))
                            .or_else(|| val.as_array().and_then(|arr| arr.first()))
                    } else {
                        Some(&val)
                    };

                    if let Some(i) = item {
                        if let Some(n) = i["Name"].as_str() {
                            name = n.trim().to_string();
                        }
                        if let Some(v) = i["AdapterRAM"].as_u64() {
                            vram_mb = v / (1024 * 1024);
                        }
                        if let Some(hz) = i["CurrentRefreshRate"].as_u64() {
                            if hz > 0 {
                                refresh_rate = hz as u32;
                            }
                        }
                        if let Some(d) = i["DriverVersion"].as_str() {
                            driver_version = d.to_string();
                        }
                    }
                }
            }
        }

        let name_lower = name.to_lowercase();
        let dedicated = name_lower.contains("nvidia") || name_lower.contains("geforce") || name_lower.contains("rtx") || name_lower.contains("gtx") || name_lower.contains("radeon rx");

        GpuInfo {
            name,
            vram_mb,
            dedicated,
            refresh_rate,
            driver_version,
        }
    }

    fn detect_storage() -> StorageInfo {
        let mut primary_type = "SSD".to_string();
        let mut model = "Disque Système".to_string();

        let ps_cmd = "Get-CimInstance Win32_DiskDrive | Select-Object Model, InterfaceType, MediaType | ConvertTo-Json";
        if let Ok(output) = Command::new("powershell").args(["-NoProfile", "-Command", ps_cmd]).output() {
            if let Ok(text) = String::from_utf8(output.stdout) {
                if let Ok(val) = serde_json::from_str::<serde_json::Value>(&text) {
                    let first = if val.is_array() { val.get(0) } else { Some(&val) };
                    if let Some(d) = first {
                        let m = d["Model"].as_str().unwrap_or("SSD").trim().to_string();
                        let iface = d["InterfaceType"].as_str().unwrap_or("").to_uppercase();
                        if m.to_uppercase().contains("NVME") || m.contains("980") || m.contains("970") || iface == "SCSI" {
                            primary_type = "NVMe".to_string();
                        } else if m.to_uppercase().contains("HDD") || d["MediaType"].as_str().unwrap_or("").contains("Hard") {
                            primary_type = "HDD".to_string();
                        }
                        model = m;
                    }
                }
            }
        }

        StorageInfo { primary_type, model }
    }

    fn detect_power() -> (bool, bool) {
        let ps_cmd = "Get-CimInstance Win32_Battery -ErrorAction SilentlyContinue | Select-Object BatteryStatus | ConvertTo-Json";
        if let Ok(output) = Command::new("powershell").args(["-NoProfile", "-Command", ps_cmd]).output() {
            if let Ok(text) = String::from_utf8(output.stdout) {
                if !text.trim().is_empty() && text.trim() != "null" {
                    // C'est un PC portable
                    let on_battery = text.contains("\"BatteryStatus\": 1");
                    return (true, on_battery);
                }
            }
        }
        (false, false)
    }

    fn calculate_score(cpu: &CpuInfo, gpu: &GpuInfo, ram: &RamInfo, storage: &StorageInfo) -> u32 {
        let mut cpu_score: u32 = (cpu.threads * 6).min(35) as u32;
        if cpu.cores >= 6 { cpu_score += 5; }

        let mut gpu_score: u32 = if gpu.dedicated { 35 } else { 15 };
        if gpu.vram_mb >= 6000 { gpu_score += 10; }

        let ram_score: u32 = if ram.total_mb >= 32000 { 15 } else if ram.total_mb >= 15000 { 12 } else if ram.total_mb >= 8000 { 8 } else { 4 };
        let disk_score: u32 = if storage.primary_type == "NVMe" { 10 } else if storage.primary_type == "SSD" { 8 } else { 4 };

        (cpu_score + gpu_score + ram_score + disk_score).min(100)
    }
}

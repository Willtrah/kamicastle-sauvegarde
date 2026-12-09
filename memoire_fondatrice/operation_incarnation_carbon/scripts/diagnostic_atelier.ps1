<#
.SYNOPSIS
    Diagnostic matériel et initialisation reproductible de l'atelier local Carbon (Acte 0).
.DESCRIPTION
    Vérifie le CPU, le GPU, la RAM, l'espace disque disponible, les outils installés
    (Blender, FFmpeg, Godot, Node.js, Python, Git, GitHub CLI) et configure les répertoires
    de travail et de cache isolés hors du disque système si souhaité.
    Aucun secret ni chemin personnel n'est exporté.
#>
param(
    [string]$AtelierRoot = "D:\KAMI\CARBON_INCARNATION"
)

$ErrorActionPreference = "Continue"

Write-Host "=== CARBON · DIAGNOSTIC ATELIER ANTIGRAVITY ===" -ForegroundColor Cyan
Write-Host "Racine cible : $AtelierRoot"

foreach ($sub in @("caches\temp", "caches\npm", "caches\pip", "medias", "renders", "atelier")) {
    New-Item -ItemType Directory -Force -Path (Join-Path $AtelierRoot $sub) | Out-Null
}

$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
$gpu = Get-CimInstance Win32_VideoController | Select-Object -First 1
$os  = Get-CimInstance Win32_OperatingSystem

Write-Host ("CPU : {0} ({1} coeurs)" -f $cpu.Name.Trim(), $cpu.NumberOfCores)
Write-Host ("GPU : {0} (VRAM ~{1:N2} Go | Driver {2})" -f $gpu.Name, ($gpu.AdapterRAM / 1GB), $gpu.DriverVersion)
Write-Host ("RAM : {0:N2} Go total | {1:N2} Go libre" -f ($os.TotalVisibleMemorySize / 1MB), ($os.FreePhysicalMemory / 1MB))

Get-PSDrive -PSProvider FileSystem | Select-Object Name, @{N="FreeGB";E={[math]::Round($_.Free/1GB,2)}} | Format-Table -AutoSize

$tools = @{
    "git"     = (Get-Command git -ErrorAction SilentlyContinue)?.Source
    "gh"      = (Get-Command gh -ErrorAction SilentlyContinue)?.Source
    "node"    = (Get-Command node -ErrorAction SilentlyContinue)?.Source
    "python"  = (Get-Command python -ErrorAction SilentlyContinue)?.Source
    "ffmpeg"  = (Get-Command ffmpeg -ErrorAction SilentlyContinue)?.Source
    "ffprobe" = (Get-Command ffprobe -ErrorAction SilentlyContinue)?.Source
    "godot"   = (Get-Command godot -ErrorAction SilentlyContinue)?.Source
}

$blenderCandidates = @(
    (Get-Command blender -ErrorAction SilentlyContinue)?.Source,
    "C:\Program Files\Blender Foundation\Blender 5.1\blender.exe",
    "C:\Program Files\Blender Foundation\Blender 4.5\blender.exe",
    "C:\Program Files\Blender Foundation\Blender 4.2\blender.exe"
) | Where-Object { $_ -and (Test-Path $_) }

$tools["blender"] = ($blenderCandidates | Select-Object -First 1)

foreach ($k in $tools.Keys) {
    if ($tools[$k]) {
        Write-Host ("[OK] {0,-8} -> {1}" -f $k, $tools[$k]) -ForegroundColor Green
    } else {
        Write-Host ("[--] {0,-8} -> non détecté" -f $k) -ForegroundColor Yellow
    }
}

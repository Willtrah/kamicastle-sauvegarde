# =====================================================================
# KIWI LANG - OFFICIAL INSTALLER & UPDATER (WINDOWS)
# =====================================================================

$ErrorActionPreference = "Stop"

Write-Host "=====================================================" -ForegroundColor Green
Write-Host " KIWI LANG - OFFICIAL INSTALLER & UPDATER (WINDOWS)" -ForegroundColor Green
Write-Host "=====================================================" -ForegroundColor Green

$RootFolder = $PSScriptRoot
$InstallDir = "$env:USERPROFILE\.kiwi\bin"
$CargoBin = "$env:USERPROFILE\.cargo\bin"

# 1. Automatic build if cargo is available
if (Get-Command cargo -ErrorAction SilentlyContinue) {
    Write-Host "--> Building latest version (Release mode)..." -ForegroundColor Cyan
    Push-Location $RootFolder
    try {
        cargo build --release
        if ($LASTEXITCODE -ne 0) {
            throw "cargo build --release failed with exit code $LASTEXITCODE."
        }
    }
    finally {
        Pop-Location
    }
}

$BinarySource = "$RootFolder\target\release\kiwi.exe"

if (-not (Test-Path $BinarySource)) {
    Write-Host "[!] Error: Could not locate kiwi.exe in $BinarySource." -ForegroundColor Red
    exit 1
}

# 2. Create installation directory
if (-not (Test-Path $InstallDir)) {
    Write-Host "--> Creating installation directory: $InstallDir" -ForegroundColor Cyan
    New-Item -ItemType Directory -Path $InstallDir -Force | Out-Null
}

# 3. Deploy updated binary
Write-Host "--> Deploying kiwi.exe to $InstallDir..." -ForegroundColor Cyan
Copy-Item -Path $BinarySource -Destination (Join-Path $InstallDir "kiwi.exe") -Force

if (Test-Path $CargoBin) {
    Copy-Item -Path $BinarySource -Destination (Join-Path $CargoBin "kiwi.exe") -Force
}

# 4. Add to permanent User PATH
$UserPath = [Environment]::GetEnvironmentVariable("Path", "User")
$Paths = $UserPath -split ";"

if ($Paths -notcontains $InstallDir) {
    Write-Host "--> Adding to Windows User PATH..." -ForegroundColor Yellow
    $NewPath = if ($UserPath -and $UserPath.Trim().Length -gt 0) { "$UserPath;$InstallDir" } else { $InstallDir }
    [Environment]::SetEnvironmentVariable("Path", $NewPath, "User")
    Write-Host "[OK] User PATH environment variable updated." -ForegroundColor Green
} else {
    Write-Host "[OK] $InstallDir is already present in PATH." -ForegroundColor Gray
}

# 5. Refresh current session PATH
$env:Path = "$InstallDir;$CargoBin;$env:Path"

# 6. Verification
Write-Host ""
Write-Host "Verification:" -ForegroundColor Cyan
& (Join-Path $InstallDir "kiwi.exe") version
if ($LASTEXITCODE -ne 0) {
    throw "The installed Kiwi executable failed its version check."
}

Write-Host ""
Write-Host "=====================================================" -ForegroundColor Green
Write-Host " Kiwi Lang is up to date and globally available!" -ForegroundColor Green
Write-Host "=====================================================" -ForegroundColor Green

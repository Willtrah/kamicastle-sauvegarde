<#
.SYNOPSIS
    Contrôle et vérification de sauvegarde distante GitHub (Loi Suprême de Continuité).
.DESCRIPTION
    Vérifie l'absence de fichiers sensibles, affiche l'état Git des deux dépôts officiels
    (kamicastle-site et kamicastle-sauvegarde) et compare le SHA local au SHA distant réel sur GitHub.
#>
param(
    [string]$AtelierRoot = "D:\KAMI\CARBON_INCARNATION"
)

$ErrorActionPreference = "Stop"

$repos = @(
    @{ Name = "kamicastle-site";       Path = Join-Path $AtelierRoot "kamicastle-site";       Branch = "feat/carbon-operation-incarnation" },
    @{ Name = "kamicastle-sauvegarde"; Path = Join-Path $AtelierRoot "kamicastle-sauvegarde"; Branch = "archives/carbon-operation-incarnation" }
)

foreach ($r in $repos) {
    Write-Host "=== $($r.Name) [$($r.Branch)] ===" -ForegroundColor Cyan
    if (-not (Test-Path $r.Path)) {
        Write-Warning "Dépôt introuvable : $($r.Path)"
        continue
    }
    $status = git -C $r.Path status --porcelain
    if ($status) {
        Write-Host "Modifications locales non commitées :" -ForegroundColor Yellow
        $status | ForEach-Object { Write-Host "  $_" }
    } else {
        Write-Host "Arbre de travail propre." -ForegroundColor Green
    }

    # Garde-fou anti-secrets sur les fichiers suivis/indexés
    $staged = git -C $r.Path diff --cached --name-only
    foreach ($f in $staged) {
        if ($f -match "(?i)(\.env$|\.env\.local|secret|token|id_rsa|credentials)") {
            throw "ALERTE SÉCURITÉ : fichier sensible détecté dans l'index Git ($f) !"
        }
    }

    $localSha  = (git -C $r.Path rev-parse HEAD).Trim()
    $remoteRaw = (git -C $r.Path ls-remote origin "refs/heads/$($r.Branch)")
    $remoteSha = if ($remoteRaw) { ($remoteRaw -split "\s+")[0].Trim() } else { "ABSENT_SUR_GITHUB" }

    Write-Host "Local  SHA : $localSha"
    Write-Host "Remote SHA : $remoteSha"
    if ($localSha -eq $remoteSha) {
        Write-Host "[CONTINUITÉ VÉRIFIÉE] SHA distant synchronisé à 100 %." -ForegroundColor Green
    } else {
        Write-Host "[ATTENTION] Le SHA local n'est pas encore poussé sur GitHub !" -ForegroundColor Red
    }
}

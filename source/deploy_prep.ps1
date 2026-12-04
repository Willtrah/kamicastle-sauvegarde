$deployDir = "C:\Users\jawad\Desktop\SAUVEGARDE_KAMI_JOANNA\SITE_WEB_EN_LIGNE_DIST"
$zipDeploy = "C:\Users\jawad\Desktop\SAUVEGARDE_KAMI_JOANNA\SITE_WEB_EN_LIGNE_DIST.zip"

if (Test-Path $deployDir) { Remove-Item -Recurse -Force $deployDir }
New-Item -ItemType Directory -Force -Path $deployDir | Out-Null
robocopy "C:\Users\jawad\Documents\joanna-albert-site\dist" $deployDir /E /R:1 /W:1 | Out-Null

Copy-Item "$deployDir\constellation.html" "$deployDir\index.html" -Force
Copy-Item "$deployDir\constellation.html" "$deployDir\404.html" -Force

if (Test-Path $zipDeploy) { Remove-Item -Force $zipDeploy }
Compress-Archive -Path "$deployDir\*" -DestinationPath $zipDeploy -CompressionLevel Optimal

Write-Host "Archive ZIP de deploiement prete :"
Get-Item $zipDeploy | Select-Object Name, Length

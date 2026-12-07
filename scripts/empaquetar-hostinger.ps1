$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Push-Location (Join-Path $root "frontend")
if (Get-Command yarn -ErrorAction SilentlyContinue) {
  yarn build
} else {
  npm run build
}
Pop-Location
$dest = Join-Path $root "hostinger"
Copy-Item (Join-Path $root "frontend\build\*") $dest -Recurse -Force
Write-Host "Listo. Sube el CONTENIDO de la carpeta hostinger a public_html."

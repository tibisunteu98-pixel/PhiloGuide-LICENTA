# DEVTOOLS: porneste serverul local cu limite prudente pentru un PC cu 8 GB RAM.
$ErrorActionPreference = "Stop"
$pidFile = Join-Path $PSScriptRoot ".safe-dev.pid"

if (Test-Path -LiteralPath $pidFile) {
  $savedPid = (Get-Content -Raw -LiteralPath $pidFile).Trim()
  if ($savedPid -match '^\d+$' -and (Get-Process -Id ([int]$savedPid) -ErrorAction SilentlyContinue)) {
    Write-Error "DEVTOOLS: serverul safe pare deja pornit (PID $savedPid). Ruleaza pnpm dev:stop inainte de o noua pornire."
  }
  Remove-Item -LiteralPath $pidFile -Force
}

$portOwner = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
if ($portOwner) {
  Write-Error "DEVTOOLS: portul 3000 este deja ocupat. Opreste serverul existent; nu lansam automat un al doilea server."
}

Set-Content -LiteralPath $pidFile -Value $PID -NoNewline
$env:NODE_OPTIONS = "--max-old-space-size=1024"
$env:NEXT_TELEMETRY_DISABLED = "1"

try {
  Write-Output "DEVTOOLS: mod safe activ: maximum 1024 MB heap Node, Webpack, un singur server pe portul 3000."
  & pnpm.cmd exec next dev --webpack --hostname 127.0.0.1 --port 3000
} finally {
  Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue
}

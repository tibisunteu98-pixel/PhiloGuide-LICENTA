# DEVTOOLS: opreste doar arborele de procese pornit prin dev:safe.
$ErrorActionPreference = "Stop"
$pidFile = Join-Path $PSScriptRoot ".safe-dev.pid"

if (-not (Test-Path -LiteralPath $pidFile)) {
  Write-Output "DEVTOOLS: nu exista un server safe inregistrat."
  exit 0
}

$savedPid = (Get-Content -Raw -LiteralPath $pidFile).Trim()
if ($savedPid -notmatch '^\d+$') {
  Remove-Item -LiteralPath $pidFile -Force
  Write-Error "DEVTOOLS: fisier PID invalid; nu a fost oprit niciun proces."
}

function Stop-ProcessTree([int]$ParentPid) {
  $children = Get-CimInstance Win32_Process -Filter "ParentProcessId = $ParentPid" -ErrorAction SilentlyContinue
  foreach ($child in $children) {
    Stop-ProcessTree -ParentPid $child.ProcessId
  }
  Stop-Process -Id $ParentPid -Force -ErrorAction SilentlyContinue
}

Stop-ProcessTree -ParentPid ([int]$savedPid)
Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue
Write-Output "DEVTOOLS: serverul safe si procesele sale copil au fost oprite."

# Flipwreck: build, test, save and upload. Double-click PUBLISH.cmd, or run:  .\publish.ps1 "what changed"
param([string]$Message = "")
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
try { Start-Transcript -Path (Join-Path $PSScriptRoot 'publish.log') -Force | Out-Null } catch { }
function Need($cmd, $hint) { if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) { Write-Host "Missing: $cmd. $hint" -ForegroundColor Red; exit 1 } }
Need git "Install Git from https://git-scm.com/download/win, then open a new PowerShell."
Need node "Install Node.js LTS from https://nodejs.org, then open a new PowerShell."
if (-not $Message) { $m = Select-String -Path "docs/js/config.js" -Pattern "version: '([^']+)'"; $Message = "Flipwreck " + $m.Matches[0].Groups[1].Value }
node tools/build.mjs; if ($LASTEXITCODE) { Write-Host "Build failed. Nothing was uploaded." -ForegroundColor Red; exit 1 }
node --test tests/game.test.mjs; if ($LASTEXITCODE) { Write-Host "A test failed. Nothing was uploaded." -ForegroundColor Red; exit 1 }
git add -A
git diff --cached --quiet
if ($LASTEXITCODE) { git commit -m $Message; if ($LASTEXITCODE) { exit 1 } } else { Write-Host "No new changes to save." }
git push -u origin main; if ($LASTEXITCODE) { Write-Host "Upload failed. Read the message above." -ForegroundColor Red; exit 1 }
Write-Host "Done. The site updates in 1 to 3 minutes. Players may see it the second time they open the game." -ForegroundColor Green

# Flipwreck: build, test, save and upload. Double-click PUBLISH.cmd, or run:  .\publish.ps1 "what changed"
param([string]$Message = "")
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
try { Start-Transcript -Path (Join-Path $PSScriptRoot 'publish.log') -Force | Out-Null } catch { }
function Need($cmd, $hint) { if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) { Write-Host "Missing: $cmd. $hint" -ForegroundColor Red; exit 1 } }
Need git "Install Git from https://git-scm.com/download/win, then open a new PowerShell."
Need node "Install Node.js LTS from https://nodejs.org, then open a new PowerShell."
if (-not $Message) { $m = Select-String -Path "docs/js/config.js" -Pattern "version: '([^']+)'"; $Message = "Flipwreck " + $m.Matches[0].Groups[1].Value }
# Claude can also publish from its own side. Then GitHub is ahead of this computer: step up to it and keep the files of this folder.
git fetch -q origin main
if ($LASTEXITCODE -eq 0) {
  $here = git rev-parse HEAD; $there = git rev-parse origin/main
  if ($here -ne $there) {
    git merge-base --is-ancestor HEAD origin/main
    if ($LASTEXITCODE -eq 0) {
      $line = (git show origin/main:docs/js/config.js) -match "version: '"; $rv = [regex]::Match("$line", "version: '([^']+)'").Groups[1].Value
      $lv = (Select-String -Path "docs/js/config.js" -Pattern "version: '([^']+)'").Matches[0].Groups[1].Value
      if ([version]$rv -gt [version]$lv) { Write-Host "GitHub already has version $rv, this folder has $lv. Nothing was uploaded, so the newer one is not overwritten. Ask Claude to bring this folder up to date." -ForegroundColor Red; exit 1 }
      git reset -q --soft origin/main
    }
  }
} else { Write-Host "GitHub did not answer yet. Going on." -ForegroundColor Yellow }
node tools/build.mjs; if ($LASTEXITCODE) { Write-Host "Build failed. Nothing was uploaded." -ForegroundColor Red; exit 1 }
$tests = Get-ChildItem tests -Filter *.test.mjs | ForEach-Object { "tests/$($_.Name)" }
node --test $tests; if ($LASTEXITCODE) { Write-Host "A test failed. Nothing was uploaded." -ForegroundColor Red; exit 1 }
git add -A
git diff --cached --quiet
if ($LASTEXITCODE) { git commit -m $Message; if ($LASTEXITCODE) { exit 1 } } else { Write-Host "No new changes to save." }
# A dropped connection is common, so try a few times. The commit is already safe on this computer.
$ok = $false
for ($i = 1; $i -le 5 -and -not $ok; $i++) {
  git push -u origin main; $ok = ($LASTEXITCODE -eq 0)
  if (-not $ok -and $i -lt 5) { Write-Host "Upload did not get through (try $i of 5). Trying again in 10 seconds..." -ForegroundColor Yellow; Start-Sleep -Seconds 10 }
}
if (-not $ok) { Write-Host "Upload failed. Your changes are saved here. Check the connection and start PUBLISH.cmd again." -ForegroundColor Red; exit 1 }
Write-Host "Done. GitHub updates in 1 to 3 minutes. Then tell Claude to update Cloudflare, the main address. Players may see it the second time they open the game." -ForegroundColor Green

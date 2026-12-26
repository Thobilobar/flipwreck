# Flipwreck: first upload to GitHub. Started by FIRST_PUBLISH.cmd. Safe to run again if it stops half way.
param([string]$User = "", [string]$Repo = "flipwreck", [switch]$NoBrowser)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
# Already linked to GitHub and uploaded before? Then this is an ordinary update: never create anything, just commit and push.
if (Test-Path ".git") {
  $linked = "$(git config --get remote.origin.url)".Trim()
  cmd /c "git rev-parse --verify --quiet refs/remotes/origin/main >nul 2>&1"
  if ($linked -and $LASTEXITCODE -eq 0) {
    Write-Host "This project is already on GitHub: $linked" -ForegroundColor Cyan
    Write-Host "Publishing an update to it. (Next time you can use PUBLISH.cmd.)"
    & powershell -NoProfile -ExecutionPolicy Bypass -File "$PSScriptRoot\publish.ps1"
    exit $LASTEXITCODE
  }
}
try { Start-Transcript -Path (Join-Path $PSScriptRoot 'publish.log') -Force | Out-Null } catch { }
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
function Step($t) { Write-Host ""; Write-Host "== $t" -ForegroundColor Cyan }
function Stop-Here($t) { Write-Host $t -ForegroundColor Red; exit 1 }
function Has($c) { [bool](Get-Command $c -ErrorAction SilentlyContinue) }
function Web-Ok($u) { try { [int](Invoke-WebRequest -Uri $u -UseBasicParsing -TimeoutSec 20).StatusCode -eq 200 } catch { $false } }
function Show-Page($u) { Write-Host "   $u" -ForegroundColor Yellow; if (-not $NoBrowser) { Start-Process $u } }

Step "1 of 5: checking tools"
if (-not (Has git)) { Stop-Here "Git is missing. Install it from https://git-scm.com/download/win and start again." }
if (-not (Has node)) { Stop-Here "Node.js is missing. Install the LTS version from https://nodejs.org and start again." }
Write-Host "Git and Node.js are ready."

Step "2 of 5: your GitHub username"
$gh = $false
if (Has gh) { cmd /c "gh auth status >nul 2>&1"; $gh = ($LASTEXITCODE -eq 0) }
# Use the account this computer is already signed in to. Only the name is read, never a token.
if (-not $User -and $gh) { $User = "$(gh api user --jq .login)".Trim() }
if (-not $User) { $acc = @(cmd /c "git credential-manager github list 2>nul" | Where-Object { $_ -match '^[A-Za-z0-9-]+$' }); if ($acc.Count -eq 1) { $User = $acc[0] } }
if ($User) { Write-Host "Using GitHub account: $User" }
while (-not $User) { $User = (Read-Host "Type your GitHub username and press Enter").Trim().TrimStart("@") }
if ($User -notmatch '^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$') { Stop-Here "That does not look like a GitHub username: $User" }

Step "3 of 5: preparing the project"
if (-not (Test-Path ".git")) { git init -b main; if ($LASTEXITCODE) { Stop-Here "git init failed." } } else { Write-Host "Already a Git project." }
if (-not (git config user.name)) { git config user.name $User }
if (-not (git config user.email)) { git config user.email "$User@users.noreply.github.com" }
$url = "https://github.com/$User/$Repo.git"
if ((git remote) -contains "origin") {
  $now = git config --get remote.origin.url
  if ($now -ne $url) { Stop-Here "This folder is already linked to $now. Nothing was changed." }
} else { git remote add origin $url }

Step "4 of 5: the GitHub repository"
if (Web-Ok "https://github.com/$User/$Repo") { Write-Host "The repository exists." }
elseif ($gh -and (cmd /c "gh repo view $User/$Repo --json name 2>nul")) { Write-Host "The repository exists." }
elseif ($gh) { gh repo create "$User/$Repo" --public --description "Flipwreck: an offline stunt racing game for Telegram"; if ($LASTEXITCODE) { Stop-Here "GitHub could not create the repository. Read the message above." } }
else {
  Write-Host "A GitHub page opens now. Keep the name '$Repo', choose Public, tick nothing else, press Create repository."
  Show-Page "https://github.com/new?name=$Repo&visibility=public"
  Write-Host "Waiting for the repository. This window continues by itself."
  while (-not (Web-Ok "https://github.com/$User/$Repo")) { Start-Sleep -Seconds 4 }
}
Write-Host "Uploading. If a GitHub sign-in window opens, sign in there."
& powershell -NoProfile -ExecutionPolicy Bypass -File "$PSScriptRoot\publish.ps1" "Flipwreck 1.0.0"
if ($LASTEXITCODE) { Stop-Here "The upload did not finish. Fix the message above, then start this file again." }

Step "5 of 5: turning on the website"
$site = "https://$($User.ToLower()).github.io/$Repo/"
if (-not (Web-Ok $site)) {
  if ($gh) { gh api -X POST "repos/$User/$Repo/pages" -f "source[branch]=main" -f "source[path]=/docs" | Out-Null }
  else {
    Write-Host "A settings page opens now. Under Branch choose 'main', then '/docs', then press Save."
    Show-Page "https://github.com/$User/$Repo/settings/pages"
  }
  Write-Host "Waiting for GitHub to publish. This usually takes 1 to 3 minutes."
  for ($i = 0; $i -lt 90 -and -not (Web-Ok $site); $i++) { Start-Sleep -Seconds 10; Write-Host "." -NoNewline }
  Write-Host ""
}
if (Web-Ok $site) { Write-Host "LIVE: $site" -ForegroundColor Green; Write-Host "Send this address to BotFather: /mybots > your bot > Bot Settings > Configure Mini App."; Show-Page $site }
else { Write-Host "Uploaded, but the site does not answer yet. Check it in a few minutes: $site" -ForegroundColor Yellow }

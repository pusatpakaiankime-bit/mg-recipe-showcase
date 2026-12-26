# MG Recipe Showcase — Windows One-Click Installer (PowerShell 5.1+ / 7+)
# Installs or updates mg-recipe-showcase into Antigravity, Claude Code, Codex, or Cursor skills folder.
param(
  [ValidateSet("antigravity", "claude", "codex", "cursor", "custom")]
  [string]$Target = "antigravity",
  [string]$CustomDir = ""
)

$ErrorActionPreference = "Stop"
$RepoUrl = "https://github.com/pusatpakaiankime-bit/mg-recipe-showcase.git"

switch ($Target) {
  "antigravity" { $BaseDir = Join-Path $HOME ".gemini\config\skills" }
  "claude"      { $BaseDir = Join-Path $HOME ".claude\skills" }
  "codex"       { $BaseDir = Join-Path $HOME ".codex\skills" }
  "cursor"      { $BaseDir = Join-Path $HOME ".cursor\skills" }
  "custom"      {
    if (-not $CustomDir) { throw "Please pass -CustomDir when -Target custom is used." }
    $BaseDir = $CustomDir
  }
}

$InstallDir = Join-Path $BaseDir "mg-recipe-showcase"
New-Item -ItemType Directory -Force -Path $BaseDir | Out-Null

Write-Host "[mg-recipe-showcase] Target directory: $InstallDir" -ForegroundColor Cyan

if (Test-Path (Join-Path $InstallDir ".git")) {
  Write-Host "[mg-recipe-showcase] Existing git repo detected. Pulling latest..." -ForegroundColor Yellow
  git -C $InstallDir pull --ff-only
} elseif (Test-Path $InstallDir) {
  Write-Host "[mg-recipe-showcase] Directory already exists (non-git). Backing up to .bak..." -ForegroundColor Yellow
  $Bak = "$InstallDir.bak-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
  Move-Item $InstallDir $Bak
  git clone --depth 1 $RepoUrl $InstallDir
} else {
  git clone --depth 1 $RepoUrl $InstallDir
}

Write-Host "`n[mg-recipe-showcase] Checking runtime prerequisites..." -ForegroundColor Cyan
foreach ($tool in @("uv", "ffmpeg", "ffprobe")) {
  $found = Get-Command $tool -ErrorAction SilentlyContinue
  if ($found) {
    Write-Host "  [OK] $tool -> $($found.Source)" -ForegroundColor Green
  } else {
    Write-Host "  [MISSING] $tool (install via winget / scoop / official installer)" -ForegroundColor Red
  }
}

$chrome = Test-Path "C:\Program Files\Google\Chrome\Application\chrome.exe"
$edge   = Test-Path "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if ($chrome -or $edge) {
  Write-Host "  [OK] System Chromium browser detected (Chrome=$chrome, Edge=$edge)" -ForegroundColor Green
} else {
  Write-Host "  [NOTE] Neither Chrome nor Edge detected; run: uv run --with playwright playwright install chromium" -ForegroundColor Yellow
}

Write-Host "`nDone! Restart or start a new agent conversation and say:" -ForegroundColor Green
Write-Host '  "用暗金滚动配方模板，把我的商品图+模特图+视频做成中英双版展示视频"' -ForegroundColor White

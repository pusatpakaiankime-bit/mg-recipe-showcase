#!/usr/bin/env bash
# MG Recipe Showcase — macOS / Linux One-Click Installer
# Usage:
#   ./install.sh                  # defaults to Antigravity (~/.gemini/config/skills)
#   ./install.sh claude           # ~/.claude/skills
#   ./install.sh codex            # ~/.codex/skills
#   ./install.sh cursor           # ~/.cursor/skills
#   ./install.sh custom /my/path  # custom directory

set -euo pipefail

REPO_URL="https://github.com/pusatpakaiankime-bit/mg-recipe-showcase.git"
TARGET="${1:-antigravity}"

case "$TARGET" in
  antigravity) BASE_DIR="$HOME/.gemini/config/skills" ;;
  claude)      BASE_DIR="$HOME/.claude/skills" ;;
  codex)       BASE_DIR="$HOME/.codex/skills" ;;
  cursor)      BASE_DIR="$HOME/.cursor/skills" ;;
  custom)
    if [[ -z "${2:-}" ]]; then
      echo "Error: provide a target directory after 'custom'." >&2
      exit 1
    fi
    BASE_DIR="$2"
    ;;
  *)
    echo "Unknown target: $TARGET (expected: antigravity | claude | codex | cursor | custom)" >&2
    exit 1
    ;;
esac

INSTALL_DIR="$BASE_DIR/mg-recipe-showcase"
mkdir -p "$BASE_DIR"

echo "[mg-recipe-showcase] Installing to $INSTALL_DIR"

if [[ -d "$INSTALL_DIR/.git" ]]; then
  echo "[mg-recipe-showcase] Existing git install found. Pulling latest..."
  git -C "$INSTALL_DIR" pull --ff-only
elif [[ -d "$INSTALL_DIR" ]]; then
  BAK="${INSTALL_DIR}.bak-$(date +%Y%m%d-%H%M%S)"
  echo "[mg-recipe-showcase] Backing up existing directory to $BAK"
  mv "$INSTALL_DIR" "$BAK"
  git clone --depth 1 "$REPO_URL" "$INSTALL_DIR"
else
  git clone --depth 1 "$REPO_URL" "$INSTALL_DIR"
fi

echo ""
echo "[mg-recipe-showcase] Checking prerequisites:"
for cmd in uv ffmpeg ffprobe; do
  if command -v "$cmd" >/dev/null 2>&1; then
    echo "  [OK] $cmd -> $(command -v "$cmd")"
  else
    echo "  [MISSING] $cmd (please install $cmd)"
  fi
done

echo ""
echo "Done! Start a new agent session and try:"
echo '  "Make a dark-gold scrolling prompt showcase video (ZH + EN) using mg-recipe-showcase"'

#!/usr/bin/env bash
# Installs the animate skill, the four motion agents and the neon-grid style on macOS/Linux.
set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CLAUDE_DIR="${CLAUDE_DIR:-$HOME/.claude}"
WORK="${MOTION_DIR:-$HOME/Claude-Motion}"

need() { command -v "$1" >/dev/null 2>&1 || { echo "Missing: $1. $2"; exit 1; }; }
need node   "Install Node 18+ (brew install node)."
need npm    "Install Node 18+ (brew install node)."
need ffmpeg "Install it with: brew install ffmpeg"

mkdir -p "$CLAUDE_DIR/skills" "$CLAUDE_DIR/agents" "$WORK/pieces" "$WORK/styles"

if [ -e "$CLAUDE_DIR/skills/animate" ]; then
  BAK="$CLAUDE_DIR/skills/animate.bak-$(date +%Y%m%d%H%M%S)"
  echo "Existing animate skill found; moving it to $BAK"
  mv "$CLAUDE_DIR/skills/animate" "$BAK"
fi
cp -R "$REPO/skills/animate" "$CLAUDE_DIR/skills/animate"
cp "$REPO"/agents/motion-*.md "$CLAUDE_DIR/agents/"
cp -R "$REPO/styles/neon-grid" "$WORK/styles/"
[ -f "$WORK/package.json" ] || cp "$REPO/package.json" "$WORK/package.json"

cd "$WORK"
npm install
npx playwright install chromium

echo
echo "Done."
echo "  skill:   $CLAUDE_DIR/skills/animate"
echo "  agents:  $CLAUDE_DIR/agents/motion-*.md"
echo "  project: $WORK"
echo "Restart Claude Code so the motion agents become callable."
echo "Before running the tools: export NODE_PATH=\"$WORK/node_modules\""

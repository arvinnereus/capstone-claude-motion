# Capstone Claude Motion

Motion graphics written as code by Claude. Every frame is a pure function of time on one `<canvas>`, rendered by headless Chromium (Playwright) and encoded by ffmpeg. No After Effects, no AI video model, no per-clip cost.

This repo packages everything Capstone uses so a second machine (Caleb, the MacBook) can run it.

## What is in here

| Path | What it is |
|---|---|
| `skills/animate/` | The `animate` Claude Code skill (MIT, upstream: github.com/cth9191/animate). Includes `tools/` (build, tile, export, review), `kit/`, `grammar/`, and its own example styles. |
| `agents/motion-*.md` | Four subagents: `motion-director` (brief to beat table), `motion-style-extractor` (reference video to style kit), `motion-animator` (scenes, camera, score, export), `motion-critic` (measured review). |
| `styles/neon-grid/` | Capstone's own style learned from a reference reel: navy grid, 3D floor, glowing kinetic type, one orange accent. |
| `package.json` | Playwright dependency. |
| `install.sh` | One-shot installer for macOS (also works on Linux). |

Not included on purpose: rendered pieces, voiceovers, client or student material. Only the tooling lives here.

## Install on the MacBook (Caleb)

Prerequisites: Node 18+, `git`, `ffmpeg` (`brew install ffmpeg`), and Claude Code.

```bash
gh repo clone arvinnereus/capstone-claude-motion ~/capstone-claude-motion
cd ~/capstone-claude-motion
./install.sh
```

The repo is private, so `gh auth login` as `arvinnereus` first (or use a clone URL with a token).

`install.sh` does this:
1. Copies `skills/animate` to `~/.claude/skills/animate`.
2. Copies `agents/motion-*.md` to `~/.claude/agents/`.
3. Creates `~/Claude-Motion/` with `package.json`, `styles/neon-grid/` and an empty `pieces/`.
4. Runs `npm install` and `npx playwright install chromium` there.

Restart Claude Code afterwards so the four agents become callable.

## Use it

```bash
cd ~/Claude-Motion
export NODE_PATH="$HOME/Claude-Motion/node_modules"
T=~/.claude/skills/animate/tools
node $T/build.mjs  pieces/<name>              # assemble index.html
node $T/tile.mjs   pieces/<name> tile.png 30 90   # test frames + determinism
node $T/export.mjs pieces/<name> --share      # renders/final.mp4 + share.mp4
node $T/review.mjs pieces/<name>              # measured checks + contact sheets
```

Or just ask Claude Code for a motion piece ("a 10s teaser for X") and it will use the `animate` skill and the four agents. Say "use the neon-grid style" for the Capstone look.

## macOS notes

- The skill's tools already handle macOS: GPU flags use Metal, subtitle font uses Menlo, system voice uses `say`.
- In headless mode on macOS expect software rendering, so exports are slower than on Solomon (Windows, D3D11 GPU).
- `agents/motion-animator.md` and `agents/motion-style-extractor.md` mention Solomon's Windows paths (`G:\...`). Ignore those; use the paths above on the Mac.
- Pieces are not synced. Build them on whichever machine you are on, and copy finished MP4s via Google Drive.

## Licence

`skills/animate` is MIT, copyright its upstream author (see `skills/animate/LICENSE`). The agents, the `neon-grid` style and this packaging are Capstone's own work.

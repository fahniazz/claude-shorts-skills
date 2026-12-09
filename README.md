# Claude Shorts Skills

**English** · [Bahasa Indonesia](README.id.md)

[![check](https://github.com/fahniazz/claude-shorts-skills/actions/workflows/check.yml/badge.svg)](https://github.com/fahniazz/claude-shorts-skills/actions/workflows/check.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE) [![GitHub stars](https://img.shields.io/github/stars/fahniazz/claude-shorts-skills?style=social)](https://github.com/fahniazz/claude-shorts-skills/stargazers)

Four [Claude Code](https://claude.com/claude-code) skills (they also work in Codex and Antigravity) for making vertical short videos (YouTube Shorts, TikTok, Reels) on your own PC: animated 3D story shorts, word-synced captions, Minecraft short scripts, and code-driven Minecraft story videos. The repo also includes the [Minecraft render engine](engines/minecraft) those videos use. No AI video generator: the picture is rendered with three.js inside [Remotion](https://www.remotion.dev/).

## Made with these skills

<p align="center">
  <a href="https://www.youtube.com/shorts/SyGejh7OGvc"><img src="docs/demo/cut-the-rope.gif" width="190" alt="Cut the Rope"></a>
  <a href="https://www.youtube.com/shorts/-dr5RuXq-is"><img src="docs/demo/invented-electricity.gif" width="190" alt="How You Invented Electricity"></a>
  <a href="https://www.youtube.com/shorts/JcwlOpPGPBg"><img src="docs/demo/saved-by-the-stink.gif" width="190" alt="Saved by the Stink"></a>
  <a href="https://www.youtube.com/shorts/D0rqckAfzV8"><img src="docs/demo/invented-lighthouse.gif" width="190" alt="How You Invented the Lighthouse"></a>
</p>
<p align="center">
  <a href="https://www.youtube.com/shorts/ZavYvrUcA8Q"><img src="docs/demo/mc-upgrade-rumah.gif" width="190" alt="Upgrade Rumah Minecraft Sampai Kebablasan (1.8M views)"></a>
  <a href="https://www.youtube.com/shorts/XpcNSQ6TjC8"><img src="docs/demo/mc-jatuh-1000-block.gif" width="190" alt="JATUH 1000 Block di minecraft TANPA WATER BUCKET (1.1M views)"></a>
  <a href="https://www.youtube.com/shorts/eViAtHJ07Bk"><img src="docs/demo/mc-babies-are-mined.gif" width="190" alt="In This Town, Babies Are Mined, Not Born (298K views)"></a>
  <a href="https://www.youtube.com/shorts/d7sj_vHCgCc"><img src="docs/demo/mc-menghentikan-petir.gif" width="190" alt="Cara Menghentikan Petir di minecraft (145K views)"></a>
</p>
<p align="center"><i>Top row: cartoon 3D shorts. Bottom row: Minecraft shorts. Click a clip to watch the full short on YouTube.</i></p>

Every frame is rendered on a home PC with three.js inside Remotion; no AI video generator, no stock footage.

### Most viewed

| Views | Short | Channel |
|---:|---|---|
| **1.8M** | [Upgrade Rumah Minecraft Sampai Kebablasan](https://www.youtube.com/shorts/ZavYvrUcA8Q) | iFanz (Indonesian) |
| **1.1M** | [JATUH 1000 Block di minecraft TANPA WATER BUCKET](https://www.youtube.com/shorts/XpcNSQ6TjC8) | iFanz (Indonesian) |
| **708K** | [Bagaimana Kamu Menemukan Mob Farm di Minecraft](https://www.youtube.com/shorts/8Be9LLauxv8) | iFanz (Indonesian) |
| **298K** | [In This Town, Babies Are Mined, Not Born](https://www.youtube.com/shorts/eViAtHJ07Bk) | RubyBlocked (English) |
| **145K** | [Cara Menghentikan Petir di minecraft](https://www.youtube.com/shorts/d7sj_vHCgCc) | iFanz (Indonesian) |

<sub>YouTube view counts on 3 December 2026.</sub>

### More videos made with these skills

| Channel | Videos |
|---|---|
| [UntoldAnimation](https://www.youtube.com/@UntoldAnimationYT) (English, `cartoon-3d-short`) | [Why Perfect Escape Tunnels Collapse](https://www.youtube.com/shorts/WZYyPAWdEp4) · [The Ships That Climbed a Hill](https://www.youtube.com/shorts/Gdv81sMPrAI) · [The Plumber Who Held the Door for the Mona Lisa Thief](https://www.youtube.com/shorts/pZ3_YFUlHmw) · [Stopped by Thin Air](https://www.youtube.com/shorts/dZ-4eEUPRvQ) · [The Thief Who Died On Time](https://www.youtube.com/shorts/RD29XwYLITE) · [The Thief Who Cried Wolf](https://www.youtube.com/shorts/xkngcssRhjw) |
| [RubyBlocked](https://www.youtube.com/@RubyBlocked) (English, Minecraft) | [In This Town, Babies Are Mined, Not Born](https://www.youtube.com/shorts/eViAtHJ07Bk) · [In This Town, Forgotten Blocks Vanish](https://www.youtube.com/shorts/eRC9rXeqTPQ) (`minecraft-story`) · [How You Invented the Cobblestone Generator](https://www.youtube.com/shorts/pE9Wfs5ZrcA) · [How You Invented the Mob Farm](https://www.youtube.com/shorts/CXSxaww4vPU) |
| [iFanz](https://www.youtube.com/@iFanzYT) (Indonesian, Minecraft) | [Upgrade Rumah Minecraft Sampai Kebablasan](https://www.youtube.com/shorts/ZavYvrUcA8Q) · [JATUH 1000 Block di minecraft TANPA WATER BUCKET](https://www.youtube.com/shorts/XpcNSQ6TjC8) · [Bagaimana Kamu Menemukan Mob Farm di Minecraft](https://www.youtube.com/shorts/8Be9LLauxv8) · [Cara Menghentikan Petir di minecraft](https://www.youtube.com/shorts/d7sj_vHCgCc) |

## The skills

| Skill | What it does |
|---|---|
| [`cartoon-3d-short`](skills/cartoon-3d-short) | 55-70 s vertical cartoon story shorts: 2D characters in a 3D world. Script formulas, voice-over, shot plan, camera, acting presets, sound mix, QA review agents and the final render. Looks: painted, PBR, paper diorama, Minecraft voxel. |
| [`captions`](skills/captions) | Word-synced captions as a separate green-screen (and optional ProRes 4444 alpha) clip for After Effects, timed to the narration and kept clear of the Shorts UI. |
| [`minecraft-shorts`](skills/minecraft-shorts) | Minecraft short scripts in English and Indonesian with two formulas ("What happens if...?" and the "how you built X" evolution ladder), an in-game test list and a Replay Mod shot list. |
| [`minecraft-story`](skills/minecraft-story) | 2:15 "In this world / In this town" Minecraft story videos, built code-first: formula analysis, script and originality check, then one of two render paths. Default path (R): the whole video renders in Remotion with the [Minecraft engine](engines/minecraft), so no game runs: VO lock, a one-world shotlist, parallel build agents, per-section keying with a numeric staging gate, review, sound, 2K 60 fps. Optional path (P1): takes in the game over RCON + Scarpet, recorded with ReplayMod, with per-agent file ownership enforced by a `PreToolUse` hook. Docs are in Indonesian. |

## Minecraft engine

[`engines/minecraft`](engines/minecraft) is the voxel renderer behind the Minecraft videos above: blocks, mobs, 70+ acting moves, cameras, water/lava, particles and the post look, drawn with three.js in Remotion. It comes with a set validator/stager, a numeric keying gate and a small demo.

**It ships without any Minecraft textures.** You extract them from your own copy of Minecraft Java Edition (`python -I tools/mc_extract.py --jar <your .jar>`), and they stay on your PC. Quick start and requirements are in [its README](engines/minecraft/README.md).

## Install

Step-by-step guide for beginners (Windows): [README.id.md](README.id.md) (Indonesian).

1. Clone this repo.
2. From the repo folder, install the skills:
   ```bash
   node install.mjs
   ```
   This links every skill into the skills folder of Claude Code, Codex and Antigravity (see [Other agents](#other-agents-codex-antigravity)), and installs the `minecraft-story` sub-agents for Claude Code. A `git pull` later updates all of them. Start a new session afterwards.
3. Install the tools the video skills use: Node 20+, [Remotion](https://www.remotion.dev/) with `@remotion/three`, Python 3 and ffmpeg.
4. In Claude Code, ask for example: *"Use the cartoon short skill and make a short about the first elevator brake."*

### Other agents (Codex, Antigravity)

The skills use the open [Agent Skills](https://agentskills.io) format (a folder with a `SKILL.md`), so the same folders work in other agents. Only the folder each agent reads differs:

| Agent | Personal skills folder | Per-project folder |
|---|---|---|
| Claude Code | `~/.claude/skills/` | `.claude/skills/` |
| Codex | `~/.agents/skills/` | `.agents/skills/` |
| Antigravity | `~/.gemini/config/skills/` | `.agents/skills/` |

`node install.mjs` fills all three. Useful options (`node install.mjs --help` lists them all):

- `--target codex,antigravity`: only these agents.
- `--only captions,cartoon-3d-short`: only these skills.
- `--copy`: copy instead of linking, if you want to delete the clone (re-run after each update).
- `--dest <dir>`: a different folder, e.g. a project's `.agents/skills`, with one `--target`.

`minecraft-story` is **Claude Code only**: it runs Claude Code sub-agents and hooks, so the installer skips it for Codex and Antigravity. `minecraft-shorts` reads two notes from it (`VOICE.md`, `SERIES_LOG.md`); in Codex or Antigravity add them with `node install.mjs --include-claude-only --only minecraft-story`.

The repo's own instructions live in [`AGENTS.md`](AGENTS.md), which Codex and Antigravity read; `CLAUDE.md` only imports it.

### macOS

> Tested on macOS (Apple Silicon / M1 Pro, arm64) across `cartoon-3d-short`, `captions`, `minecraft-story` and `engines/minecraft`. Linux is not tested yet — reports welcome in [issue #5](https://github.com/fahniazz/claude-shorts-skills/issues/5).

In Terminal:

```bash
# 1. Homebrew (skip if you have it), then the base tools
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
brew install git node python ffmpeg
pip3 install pillow numpy

# 2. Claude Code (run `claude` once and log in)
curl -fsSL https://claude.ai/install.sh | bash

# 3. + 4. Get the skills and install them (links them into each agent's skills folder)
git clone https://github.com/fahniazz/claude-shorts-skills
node claude-shorts-skills/install.mjs

# 5. A Remotion project to render in
npx create-video@latest
cd my-video
npm install @remotion/three three @react-three/fiber
claude
```

**macOS notes:**
- **Browser & GL:** Render scripts auto-detect Google Chrome at `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` (or set `CHROME_PATH`, otherwise Remotion uses its own browser). `REMOTION_GL=angle` is the default and works on Apple Silicon.
- **Python:** Use `python3` when running Python scripts directly on macOS (the render/gate scripts already default to `python3` on non-Windows; override with `PYTHON`).
- **TypeScript config (rail template):** A fresh `create-video` project needs `"resolveJsonModule": true`, `"noUnusedLocals": false`, and `"exclude": ["remotion.config.ts", "scripts"]` in `tsconfig.json` (ready-to-use copy in [`skills/cartoon-3d-short/templates/tsconfig.json`](skills/cartoon-3d-short/templates/tsconfig.json)).
- **Captions:** `captions.py` picks `/System/Library/Fonts/Supplemental/Arial Black.ttf` automatically; pass `--font` to use another font.
- **Temp folder:** Optionally set `REMOTION_TMP=.tmp` so Remotion bundle caches stay easy to clean up.

### Linux (not tested yet)

Nobody has rendered a full short on Linux yet, so treat this as a starting point and report what you find in [issue #5](https://github.com/fahniazz/claude-shorts-skills/issues/5).

- **Claude Code:** `curl -fsSL https://claude.ai/install.sh | bash`, then the same steps as macOS with `apt` instead of `brew` (e.g. `sudo apt install git python3 python3-pip ffmpeg`, plus Node 20+ from [nodejs.org](https://nodejs.org/)).
- **Browser:** the render scripts use Google Chrome at `/usr/bin/google-chrome` or `/usr/bin/chromium` when present (or `CHROME_PATH`). Otherwise Remotion downloads its own headless browser, which needs a few system libraries; see Remotion's [Linux dependencies](https://www.remotion.dev/docs/miscellaneous/linux-dependencies).
- **GL:** if `angle` fails, try `REMOTION_GL=angle-egl` (GPU) or `REMOTION_GL=swangle` (no GPU, much slower).
- **Captions:** `captions.py` uses Arial Black from `ttf-mscorefonts-installer` if installed, else DejaVu Sans Bold; `--font` overrides.

## Settings

| Variable | Used for |
|---|---|
| `REMOTION_TMP` | Temp folder for Remotion bundles; put it on a big drive (defaults to the system temp folder). |
| `CHROME_PATH` | Optional Chrome/Chromium for rendering. If unset, the scripts use Chrome's usual Windows, macOS or Linux install when it exists, otherwise Remotion's own downloaded browser. |
| `REMOTION_GL` | Optional Chromium OpenGL renderer (`angle` by default; e.g. `swangle` if there is no usable GPU). |
| `PYTHON` | Optional Python executable called by Node QA/render scripts (defaults to `python` on Windows, `python3` on macOS/Linux). |
| `ELEVENLABS_API_KEY` | Optional AI voice (`templates/scripts/eleven_voice.py`). Put it in your project's `.env`; never commit it. |
| `HF_CACHE_DIR` | Optional cache folder for the faster-whisper model used for word timings. |
| `<ASSETS_DIR>` | In the docs, the folder where you keep your own asset kits (for example [Kenney](https://kenney.nl/) CC0 models). |

## Rules the skills follow

- Story, characters and voice are your own. References are for measuring the look, never for copying content.
- Sound effects are recorded (CC0 / free-licence), not synthesised.
- Characters and captions stay inside the YouTube Shorts safe zone.

## Contributing

Pull requests are welcome. Start with a [`good first issue`](https://github.com/fahniazz/claude-shorts-skills/labels/good%20first%20issue) and read [CONTRIBUTING.md](CONTRIBUTING.md).

## Contributors

Thank you to everyone who has sent a pull request:

- [@vugn](https://github.com/vugn): macOS support (Chrome/GL/python3 fallbacks, rail tsconfig template, macOS notes), tested on Apple Silicon.
- [@FSA-G](https://github.com/FSA-G): portable doc paths, `short_qa.py --help`, and the TypeScript check for the Minecraft engine in CI.
- [@tun1r](https://github.com/tun1r): `--help` for `words_from_voice.py`, `contact_sheet.py` and `beat_sheet.py`.
- [@Divyanshgupta2580](https://github.com/Divyanshgupta2580): the link check (lychee) for the READMEs in CI.
- [@cloudgpuapp](https://github.com/cloudgpuapp): `--help` for `fx_diff.py`, `look_compare.py` and `hdr_sky.py`.
- [@Carlos-Soares706](https://github.com/Carlos-Soares706): one shared Chrome-finder helper for the render scripts, and the bug report template.
- [@Primo2004](https://github.com/Primo2004): Minecraft engine phantoms, held torches, blink, player bed and sheep shear.

## Credits

`cartoon-3d-short` started from the MIT-licensed skill by **Mr omi** (see [`skills/cartoon-3d-short/LICENSE`](skills/cartoon-3d-short/LICENSE)) and was extended here with the diorama and Minecraft looks, an AI director, motion presets, a recorded-SFX audio pipeline, review agents and lessons from shipped shorts. Third-party reference frames from the original package are not included in this repo.

Minecraft is a trademark of Mojang Synergies AB. This project is not affiliated with Mojang or Microsoft.

## License

MIT, see [`LICENSE`](LICENSE). `skills/cartoon-3d-short` keeps its original MIT notice as well.

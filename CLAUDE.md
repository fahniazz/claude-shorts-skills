# claude-shorts-skills

Public MIT repo of Claude Code skills for vertical shorts. People install them by copying `skills/*` into `~/.claude/skills/`.

- `skills/<name>/`: one folder per skill (`SKILL.md` + references, agents, scripts, templates). These are the public copies of the maintainer's `~/.claude/skills/`.
- `engines/minecraft/`: the voxel renderer (Remotion + three.js + R3F, TypeScript, Node 24) and its Python tools (`scripts/mcshort`, `mccheck`, `mcsound`).
- `README.md` and `README.id.md` (Indonesian) say the same thing. Change both.

## Commands

- `/check`: the same checks as CI (`.github/workflows/check.yml`). Run it before saying a change is done.
- `/sync-skills [name]`: copy updated skills from `~/.claude/skills/` into `skills/` and keep the repo-side patches.
- `/fix-issue <number>`: read a GitHub issue, fix it on its own branch, run `/check`, and prepare the PR.
- Typecheck only: `cd engines/minecraft && npm run typecheck`.

## Rules (public repo)

- No personal paths (`C:\Users\...`, `E:\...`) in scripts or docs. Use `<ASSETS_DIR>` or the env vars in the README *Settings* table.
- No copyrighted material: no reference frames, footage, music, game textures or named characters. `gold/` and `references/frames/` stay out of the repo. The style card is `ink-painted`, never the show name it came from.
- No API keys or `.env` files.
- Scripts must also run on macOS and Linux: `pathlib`, Chrome path fallbacks, argparse with a working `--help`, `encoding="utf-8"`, imports of optional packages after `parse_args()`.
- Commit subject: `Area: what changed` (e.g. `README: ...`, `Minecraft engine: ...`). One change per pull request.

## How to work here

- For a change that touches more than one skill or file: explore, plan, and get approval before editing.
- Check your work before reporting it (`/check`, plus `--help` on any script you touched).
- Files are LF. Edit with Edit/Write, not Python `write_text` (it writes CRLF on Windows and `\a` in non-raw strings becomes a bell).
- When Claude gets something wrong in this repo, add one short rule to this file so it does not happen again. Keep this file short.

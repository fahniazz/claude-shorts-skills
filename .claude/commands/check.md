---
description: Run the same checks as CI (Python/JS syntax, skill format, installer, personal paths, engine typecheck)
---

Run these from the repo root and report each one as PASS or FAIL, with the failing lines:

1. Python syntax: `python -m py_compile $(git ls-files '*.py')`
2. JavaScript syntax: `for f in $(git ls-files '*.mjs' '*.js'); do node --check "$f" || echo "FAIL $f"; done`
3. Personal paths in scripts (any hit is a FAIL):
   `git grep -nE '^[^#/]*["'"'"'][A-Z]:[/\\](Users|animated-shorts|assets-library)' -- '*.py' '*.mjs' '*.js'`
4. Personal paths in docs (any hit is a FAIL; placeholders like `C:\Users\...` or `C:\Users\<name>\` are fine):
   `git grep -nE '[A-Z]:[/\\](Users[/\\][A-Za-z]|animated-shorts|assets-library)' -- '*.md'`
5. Skill format: `node scripts/validate-skills.mjs` (any FAIL is a FAIL; warnings are fine).
6. Installer: `node install.mjs --help` and `node install.mjs --dry` run without errors.
7. Engine typecheck: `cd engines/minecraft && npm run typecheck`. If `node_modules` is missing, run `npm ci --ignore-scripts --no-audit --no-fund` first.

Also check uncommitted changes (`git status --short`): no `.env`, no `gold/` folder, no `references/frames/`, no `.mp4` or `.wav` files.

Do not fix anything unless $ARGUMENTS says `fix`. End with one line: all PASS, or what failed.

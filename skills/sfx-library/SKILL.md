---
name: sfx-library
description: Find, download and credit recorded sound effects (CC0 / CC BY only) through a local library that fills itself from Freesound. Search the library on disk first, then Freesound; download the original file only after the user OKs the list; every sound keeps its licence, author and link in index.jsonl. Use whenever a short needs SFX or ambience (cartoon-3d-short, minecraft-story, minecraft-shorts), or when the user asks for "sound effects", "SFX", "tiếng động", "efek suara", Freesound, or to add a sound pack to the library.
---

# SFX library (local first, Freesound second)

Finding sounds was slow because every short searched and downloaded from scratch. This skill keeps every sound
it ever downloaded in one library folder with an index, so a sound is searched for once and reused after that.

Script: `scripts/sfxlib.py` (Python 3, standard library only). Run `python scripts/sfxlib.py --help`.

## Rules
- **Recorded sounds only, CC0 or CC BY.** The script refuses NonCommercial and Sampling+ sounds. No synthetic SFX.
- **List first, download after the user's OK.** `search` never downloads. Show the user the candidates (id, name,
  duration, licence, author, link, which beat it is for), then run `get` with the ids they approved.
- **Library first.** If a sound in the library fits, use it; ask Freesound only for what is missing.
- **Credits:** after the mix is locked, run `credits` with the ids the short uses and put the CC BY lines in the
  post caption (CC0 needs none, but keep the list in the project).
- The library, the token and the API settings stay outside any repo.

## One-time setup (the user does this)
1. Create a Freesound account, then an API credential at https://freesound.org/apiv2/apply. Set its callback URL to
   `http://localhost:8765/callback` (the script catches the login there). Freesound's own "show the code" page
   works too; then step 3 ends with `login --code CODE`.
2. Set the environment variables:

   | Variable | Value |
   |---|---|
   | `SFX_LIBRARY_DIR` | the library folder, e.g. `<ASSETS_DIR>/sfx` |
   | `FREESOUND_CLIENT_ID` | the credential's client id |
   | `FREESOUND_REDIRECT_URI` | the callback URL from step 1 |
   | `FREESOUND_CLIENT_SECRET` | only if the credential needs it |

3. `python scripts/sfxlib.py login` and press Authorize in the browser. The token is saved in
   `~/.config/sfxlib/` and refreshes itself (a Freesound access token lasts 24 h).

If the user is not logged in, `search` and `get` stop with a message; ask the user to run `login`
(it opens a browser), do not try to work around it.

## Workflow for a short
1. From the cue list (`cues.md`), write one search per sound: a short concrete query (`glass shatter`,
   `wooden door creak`, `crowd gasp`), with `--max-dur` for one-shots.
2. `python scripts/sfxlib.py search "wooden door creak" --max-dur 4` → library hits (with file path) and Freesound
   candidates (with link). `--license cc0` for CC0 only, `--local-only` without network, `--json` to parse.
3. Send the user the table of picks per beat. Wait for the OK.
4. `python scripts/sfxlib.py get 398041 512207` → original files in `<library>/freesound/`, indexed.
5. Use the files straight from the library (or copy them into the project's audio folder).
6. `python scripts/sfxlib.py credits fs:398041 fs:512207 local:92e19540f656` → credit lines for the caption.

## Packs you download yourself
Whole CC0 packs (for example [Kenney](https://kenney.nl/assets) audio or OpenGameArt CC0 packs) are fast to add:
unzip into the library, then

```
python scripts/sfxlib.py add <library>/kenney_impact-sounds --license CC0 --source https://kenney.nl/assets/impact-sounds --author Kenney --tags impact
```

Files already in the index (same sha256) are skipped, so running `add` again is safe. Check the pack's licence
file before adding; do not add packs whose terms forbid redistribution of the sounds in a video, or that are
synthesised.

## Index format (`<library>/index.jsonl`, one JSON object per line)
`id` (`fs:<freesound id>` or `local:<sha256 prefix>`), `name`, `tags`, `description`, `duration`, `license`
(`CC0` / `CC-BY`), `license_url` (Freesound sounds: the exact licence and version), `author`, `url`, `source`, `file` (relative to the library, or absolute for files added from
outside it), `sha256`, `samplerate`, `channels`, `bitdepth`, `added`.

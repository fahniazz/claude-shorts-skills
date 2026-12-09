# Captions

Make word-synced captions for a short as a separate green-screen clip. The
captions sit low in the frame, show two or three words at a time, and are
checked against the YouTube Shorts UI safe zone.

## Install

From the root of this checkout, copy the skill into Claude Code:

```sh
mkdir -p ~/.claude/skills
cp -R skills/captions ~/.claude/skills/captions
```

Run the workflow from a short project with the renderer scripts in `scripts/`.
Their source is in the cartoon short [script templates](../cartoon-3d-short/templates/scripts).
You need Python 3 with Pillow and ffmpeg. If the renderer cannot find a bold
system font, pass a local TTF or OTF file with `--font`. Supply word timings
aligned to the final narration, or generate them with `words_from_voice.py`
and faster-whisper from the narration audio and script.

## Try it

> Use the captions skill to make a 10-second caption sample from my aligned word
> timings. Check that the widest caption clears the Shorts interface.

The main output is `captions_green.mp4` with `captions.json` as timing metadata.
Ask for a ProRes alpha clip if you need transparency. A composite preview is
available when you supply the edited video. Review the sample before rendering
the full duration.

See [SKILL.md](SKILL.md) for output options and the preview checklist.

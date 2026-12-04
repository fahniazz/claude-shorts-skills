# Minecraft shorts

Plan a 30–60 second Minecraft short in English and Indonesian. Use a
“What happens if?” test of one game mechanic or build an evolution ladder
where each stage solves the previous stage's problem.

## Install

From the root of this checkout, copy the folder with its formula references:

```sh
mkdir -p ~/.claude/skills
cp -R skills/minecraft-shorts ~/.claude/skills/minecraft-shorts
```

Use Minecraft in the edition and version you intend to film so you can test
the result. The workflow uses Python with yt-dlp for its YouTube novelty check
and includes camera paths for Replay Mod.

## Try it

> Use the Minecraft shorts skill to plan a what-if test about whether a boat
> slides farther on blue ice than packed ice. Give me a setup I can repeat,
> with English and Indonesian fallback lines if my result differs.

You get one `SCRIPT.md` with narration in both languages, a table of tests
and fallback lines, and a footage-prep and shot list. You test the mechanics,
record the footage, and voice the lines yourself.

See [SKILL.md](SKILL.md) for the formulas and checks before filming.

# Formula C for Minecraft: "How you built X" (the evolution ladder)

**The formula itself lives in one file:** `../../cartoon-3d-short/references/formula-evolution-ladder.md`
(the measurements, beat table, rules, picture rules). Read it first. This file holds ONLY what changes for Minecraft.
(Merged 2026-11-29; the old full copy is in `~/.claude/skill-backups/phase2-2026-11-29/formula-ladder.md`.)

Gap check 2026-11-12: no Minecraft short found using this ladder. The closest is long-form "Upgrading House From
Dirt to Diamond" (36.9M), which shows that the upgrade ladder already pulls Minecraft viewers.

## Why this one is steadier than the what-if formula
The what-if formula lives or dies on ONE surprising answer: same channel, same format, 559 views to 16.9M.
The ladder doesn't need a surprise. Retention comes from **the build changing every 4-6 s**, and every viewer has
lived the struggle (mobs at night, zombies at the door, empty farms). Even a weak ladder is a satisfying build timelapse.

## Minecraft changes to the core formula
- **The thing = a known Minecraft build**; the last line names it ("Congratulations, you have built a [build].").
- **Length:** start with the 30-40 s version (95-120 words, 4-5 rungs, ~3.2 words/s): the what-if hit proved ~30 s
  works in this niche. 55-65 s (160-200 words, 6-7 rungs) is allowed.
- **Every rung is a real game rule, tested in-game** before the script is final (edition + version noted; Java and
  Bedrock differ). The comments will correct a wrong rung, and that kills trust.
- **Jokes = real Minecraft facts** instead of real history (the creeper started as a pig model with its size numbers
  mixed up; cats scare creepers; phantoms come after 3 nights without sleep). Write the Minecraft Wiki page next to each.
  The cosy tag's third item is such a fact.
- **Failures are mob or game-rule events** (a mob walks in, a door is broken, a farm stays empty, a creeper blows a hole);
  **fixes are a block + a place** ("an iron door with a button", "slabs on the roof").
- Use the community's real names for stages (spawning floor, drop chute, AFK spot, kill chamber).
- **The antagonist is one recognisable mob with a name tag** shown above its head (a zombie called "Gerald").
- The twist rung answers "why is the build shaped like that?" with the real game rule.

## Picture (Remotion McShort, not Replay Mod: user rule [[remotion-over-blender]])
- ONE world that grows: the build's stages are stage variants of one set (path R, `minecraft-story` SKILL.md R2-R3).
- Failure shot: the mob acts (acts on `@word`); build shot: blocks appear in a wave timed to the noun (`mcshort.waves`).
- Cutaways for anything underground (per-shot `atmo`, see ENGINE_API Gotchas). Final shot: big pull-back to the
  finished build working, every past rung visible.

## Title + metadata
- "How you invented the [build] in Minecraft" / "How a [primitive] becomes a [build]".
- Description: one sentence + edition/version. Tags: minecraft, minecraft tips, minecraft farm/build.

## Topics that fit (each rung is a real mechanic)
| Ladder | Rungs (real rules) | Antagonist |
|---|---|---|
| Dark pit → **mob farm** | dark floor (light 0) → water streams → caves steal the spawns (mob cap) → build in the sky → nothing spawns within 24 blocks → 22-block drop = half a heart | zombie "Gerald" |
| 3 villagers → **iron farm** | villagers + beds → zombie scares them → golems spawn → golems wander off → drop + lava/kill blade | the zombie in the box |
| Dirt hut → **mob-proof base** | dirt hole → wooden door (zombies break it on Hard) → iron door + button → creeper wall hole → cat (creepers avoid cats) → torches (spawn at light 0) → slabs on the roof | creeper |
| Walking in the Nether → **ice highway** | lava + ghasts → cobble tunnel → piglins (wear gold) → rails → boat on blue ice | ghast |
| Chests on the floor → **item sorter** | one chest full → many chests → hoppers → hopper + comparator filter | your own mess |
| Wheat by hand → **auto farm** | trampled by jumping → fence → villager farmer + composter → hopper minecart | rabbit / chicken |
Done already (don't repeat): raid farm (mc-raid), cobblestone generator (mc-cobblegen).

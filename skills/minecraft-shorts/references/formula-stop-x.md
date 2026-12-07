# "How to stop X" in Minecraft (defense cascade, a ladder variant)

Core rules: `~/.claude/skills/cartoon-3d-short/references/formula-evolution-ladder.md` (Formula C + its *Variant*
section). Measured study: `REF-stop-a-volcano.md` (study only, never its topic, lines or shots). This file holds the
Minecraft beat template, the topic rules and the checklist.

## The formula in one line
**A real-world threat + the fix every viewer would try first → it fails in 2 s → each next fix causes a NEW problem →
the last fix is a true Minecraft rule that turns the threat into the defense.**

## Topic gate (an idea must pass ALL five)
1. **Real-world threat**, understood without playing (flood, sandstorm, avalanche, wildfire, meteor, tsunami).
   Game-only threats (the Wither, a raid) are the ladder or what-if, not this.
2. **An obvious first fix** a kid would say ("build a wall", "dig a hole"), that fails on screen in ~2 s.
3. **Two or more cascades:** a fix that works but makes a new, different problem (the threat changes shape).
4. **Judo ending:** a true Minecraft rule where the threat itself builds the defense (lava + water = cobblestone),
   ideally also roughly true in real life. Checked with Gemini + tested in-game.
5. **Not taken:** not volcano, ocean draining, village protection, prison escape, Titanic, island, arctic,
   skyscraper (the reference channel owns them), and `mc-idea-scout` finds no short with the same judo ending.

## Beats (30-40 s version, ~4.1 words/s; scale the cascade count for 55-65 s)
| # | Beat | Words | Template |
|---|---|---|---|
| 1 | HOOK = the viewer's instinct | ~15 | "When trying to save your [place] from [threat], the first thing you'll do is [obvious fix]." |
| 2 | Instant fail | ~10 | "But [threat] [physical failure you can see]." |
| 3 | Rungs (2-3) | ~12 each | "So you [verb + material + place]. [False relief.] But [it spills / goes around / runs out]." |
| 4 | Turn | ~12 | "Instead of [blocking it], you [redirect / change strategy]." |
| 5 | Cascade (1-2) | ~15 each | "It works, but [the fix] [causes a new threat]. So you [real-world technique]." |
| 6 | Escalation | ~12 | "Then [bigger threat] and every fix fails at once. There's one thing left." |
| 7 | Judo fix + payoff | ~20 | "[The true game rule as an action]. Now the [threat] is [building the defense] for you, and your [place] is safe." |

Connectors: So / But / Now / Instead, never "and then". Last word loops into the hook ("safe" → "save").

## Picture
- Three camera families, rotated: low ground hero (the threat looms), top-down map + arrow (where it flows), first-person
  hands (the fix: bucket, axe, shovel, empty chest = out of blocks).
- Number counters for "taller / longer" (no words). An FX hit (steam, splash) as the transition into the judo fix.
- Bookend: last shot = the first shot's wide angle with every fix in place.

## Title
4-6 words + one emoji, a "How To" for an impossible task: "How To Stop A [Threat] [emoji]". EN + ID title.

## Checklist before you call a script done
- [ ] Hook states the viewer's own first fix; it fails within ~2 s
- [ ] Every failure is common-sense physics you can see; every fix is verb + material + place
- [ ] At least two cascades where the threat changes shape (not only "the wall fails again")
- [ ] Judo fix is a true Minecraft rule: FACTS.md row (Gemini answer + version) and tested in-game
- [ ] Last line loops into the hook; nothing after it
- [ ] Word count inside the Pace table; `scripts/syllables.py --wps 4.1` passes; `mc-script-critic` passed
- [ ] Topic not on the taken list above

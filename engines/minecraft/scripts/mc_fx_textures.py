"""Stage the shared Minecraft fx textures (crack stages, water, smoke, splash, generic particles, raid props) into
public/mc-preview/_fx/ with an index.json, plus the game font's glyph table (font_ascii.json). McShort loads them once for every shot (doors, pours, waves); RaidFx
loads public/mc-preview/_fx/raid/.

The PNGs come from YOUR OWN extracted library (tools/mc_extract.py): the manifest named in
src/director/config/minecraft.json, or env MC_MANIFEST. They are Mojang's: never commit or share them.

Run:  python scripts/mc_fx_textures.py          (idempotent)
"""
import json
import os
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/mc-preview/_fx"
RAID = OUT / "raid"

KEYS = ([f"block/destroy_stage_{i}" for i in range(10)] + ["block/water_still", "block/water_flow", "item/water_bucket"]
        + [f"particle/big_smoke_{i}" for i in range(12)] + [f"particle/generic_{i}" for i in range(8)]
        + [f"particle/splash_{i}" for i in range(4)]
        # fire, rain, explosions, lava embers
        + ["block/fire_0", "block/fire_1", "environment/rain", "particle/lava", "particle/flame", "particle/flash"]
        + [f"particle/explosion_{i}" for i in range(16)]
        # fluid cells, lava pour / scoop, contact blocks
        + ["block/lava_still", "block/lava_flow", "item/lava_bucket", "item/bucket", "block/cobblestone", "block/obsidian"]
        # item entities, piston, redstone dust + repeaters, ghost parts
        + ["block/piston_side", "block/piston_top", "block/piston_bottom", "block/piston_inner", "block/smooth_stone",
           "block/redstone_dust_dot", "block/redstone_dust_line0", "block/redstone_dust_line1", "block/repeater",
           "block/repeater_on", "block/redstone_torch", "block/redstone_torch_off", "item/redstone", "item/iron_ingot",
           "entity/chest/normal"]
        # wave A (mc-joaquin): armor layers, item frame + sword, lever, beacon + beam, bubbles, glint, haste effect
        + [f"entity/equipment/{k}/{t}" for k in ("humanoid", "humanoid_leggings")
           for t in ("leather", "leather_overlay", "iron", "diamond", "netherite")]
        + ["block/item_frame", "item/iron_sword", "block/lever", "block/beacon", "block/glass", "block/iron_block",
           "entity/beacon/beacon_beam", "particle/bubble", "particle/bubble_pop_0", "particle/bubble_pop_1",
           "particle/bubble_pop_2", "particle/glint", "particle/effect_0", "particle/effect_3", "particle/effect_6"]
        # wave A (itw-04): eggs, the sniffer egg (3 crack stages), snow, powder, moss
        + ["item/egg", "item/brown_egg", "item/blue_egg", "environment/snow", "block/powder_snow", "block/moss_block",
           "block/snow", "block/carved_pumpkin", "block/jack_o_lantern", "block/pumpkin_side", "block/pumpkin_top", "block/white_wool", "block/suspicious_sand_3",
           "block/spruce_planks"]
        + [f"block/sniffer_egg_{st}_{fc}" for st in ("not_cracked", "slightly_cracked", "very_cracked")
           for fc in ("top", "bottom", "north", "south", "east", "west")]
        # wave A (mc-thunder): crafting grid icons (ThunderHud.tsx)
        + ["item/copper_ingot", "block/lightning_rod"]
        # wave A (mc-villager): happy ghast + harness, minecart, rails, portal, boat planks, trade GUI icons + portraits
        + ["entity/ghast/happy_ghast", "entity/equipment/happy_ghast_body/brown_harness", "entity/minecart/minecart",
           "block/rail", "block/powered_rail", "block/powered_rail_on", "block/nether_portal", "block/oak_planks",
           "block/dried_ghast_hydration_0_north", "block/dried_ghast_hydration_0_top", "block/dried_ghast_hydration_0_east",
           "item/emerald", "item/enchanted_book", "item/book", "item/paper", "item/lead", "item/splash_potion",
           "item/potion_overlay", "item/golden_apple", "entity/villager/villager", "entity/villager/type/plains",
           "entity/villager/profession/librarian", "entity/zombie_villager/zombie_villager",
           "entity/zombie_villager/type/plains", "entity/zombie_villager/profession/librarian"]
        # wave A (no-sleep-town): the phantom flock (PhantomFx.tsx) + the held torch stand-by
        + ["entity/phantom", "entity/phantom_eyes", "block/torch"])

# RaidFx.tsx RAID_TEX (arrows, bell, ominous banner layers)
RAID_KEYS = ["entity/projectiles/arrow", "entity/bell/bell_body", "block/dark_oak_planks", "block/stone",
             "entity/banner/banner_base", "entity/banner/base", "entity/banner/rhombus", "entity/banner/stripe_bottom",
             "entity/banner/stripe_center", "entity/banner/border", "entity/banner/stripe_middle",
             "entity/banner/half_horizontal", "entity/banner/circle"]


# textures that moved between game versions: key the engine uses -> older names, tried in order
ALIASES = {"entity/banner/banner_base": ["entity/banner_base"], "entity/shield/shield_base_nopattern": ["entity/shield_base_nopattern"]}


def find(textures: dict, k: str):
    for name in [k, *ALIASES.get(k, [])]:
        if name in textures:
            return textures[name]
    return None


def manifest_path() -> Path:
    env = os.environ.get("MC_MANIFEST")
    if env:
        return Path(env)
    cfg = json.loads((ROOT / "src/director/config/minecraft.json").read_text(encoding="utf-8"))
    p = Path(cfg["manifest"])
    return p if p.is_absolute() else ROOT / p


def main():
    mp = manifest_path()
    if not mp.exists():
        raise SystemExit(f"no manifest at {mp}: run  python -I tools/mc_extract.py --jar <your Minecraft client .jar>")
    m = json.loads(mp.read_text(encoding="utf-8"))
    lib = mp.parent
    OUT.mkdir(parents=True, exist_ok=True)
    index = {"water": m["tints"]["water"], "textures": {}}
    missing = []
    for k in KEYS:
        t = find(m["textures"], k)
        if not t:
            missing.append(k)
            continue
        dst = OUT / (k.replace("/", "__") + ".png")
        shutil.copyfile(lib / t["file"], dst)
        a = t.get("anim") or {}
        index["textures"][k] = {"file": dst.name, "frames": a.get("frames", 1), "frametime": a.get("frametime", 1)}
    (OUT / "index.json").write_text(json.dumps(index, indent=1), encoding="utf-8")

    RAID.mkdir(parents=True, exist_ok=True)
    raid = {}
    for k in RAID_KEYS:
        t = find(m["textures"], k)
        if not t:
            missing.append(k)
            continue
        rel = k.replace("/", "__") + ".png"
        shutil.copyfile(lib / t["file"], RAID / rel)
        raid[k] = {"file": rel}
    (RAID / "index.json").write_text(json.dumps({"textures": raid}, indent=1), encoding="utf-8")

    # the game font's glyph table (src/minecraft/mcFont.ts); manifests from before 2026-12-02 have none: re-extract
    if m.get("font") and (lib / m["font"]).exists():
        shutil.copyfile(lib / m["font"], OUT / "font_ascii.json")
    else:
        missing.append("font (re-run tools/mc_extract.py; text draws blank without it)")

    print("staged", len(index["textures"]), "fx +", len(raid), "raid textures ->", OUT.relative_to(ROOT).as_posix())
    if missing:
        print("not in this game version (the effects that use them draw without):", ", ".join(missing))


if __name__ == "__main__":
    main()

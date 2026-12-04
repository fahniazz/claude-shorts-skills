"""mcshort.autokey: first-pass keys for every shot from a compact spec, so keying agents only fix what is left.

Spec: projects/<slug>/anim/autokey.json (skeleton: `autokey.py <slug> --skeleton`; MC_LANG -> autokey.<lang>.json)
{
  "cast": {"ruby": {"skin": "ruby", "h": 1.8}, "kid": {"skin": "ruby", "h": 1.35, "scale": 0.75}},
  "shots": {
    "02": {
      "set": "<stage set id>",                      optional; default anchors.json shotSets[sid] / defaultSet
      "cam": {"from": "T1-row" | "02" | {"pos": [..], "look": [..], "fov": 50},
              "move": <one of MOVES>,  "amt": <see MOVES>,   or "moves": [{move, amt, start, end, ease}, ...],
              "start": 0, "end": "end", "ease": "inOut", "fov": 50, "fov2": 45, "eye": "<fig id>",
              "shake": [{"f": "@BOOM", "amp": 0.3, "len": 12}]},   impact shakes (direction `shake`)
      "figs": {"ruby": {"at": "T1.m0" | [x, y, z], "facing": "cam" | <deg> | "<fig id>",
                        "look": "cam" | "<fig id>" | null,
                        "walk": {"via": [[x,y,z], ...] | ["spot", ...], "start": "@word", "speed": 0.12}}},
      "acts": {"ruby": [{"kind": "point", "f": "@MINED-2", "len": 20, "target": "cam" | "<fig id>" | [x,y,z]}]},
      "frame": ["ruby"],          figures auto-fit keeps inside the Shorts safe zone (default: every fig)
      "fit": true,                false = leave the camera exactly as specified
      "raw": {...}                extra direction fields merged verbatim (waves, mines, rims, grade, fx ...)
      "compose": {                what the row says the frame SHOWS (gate.py checks it; write it from the SHOTLIST row)
        "see": [{"id": "<fig id>", "min": 0.25, "f": ["@word", "end"]},     figure on screen, >= 25 % of frame height
                {"name": "egg", "at": "anchor" | [x, y, z], "f": [72, 95]}], a point (prop, landmark) on screen, unblocked
        "count": {"min": 4, "f": ["@families", "end"]},   at least 4 figures on screen (a crowd)
        "open": true}             frame 0 must show a figure or a `see` point (default true)
    }
  }
}
Frames anywhere: int (shot-local), "@word", "@word+3", "@word#2-4", "mid", "end", "end-6" (core.F).
A shot with no spec entry gets a placeholder (anchor camera, no cast).

Use from a section module:  env, d, figs = auto("07"); d["acts"]["ruby"].append({...}); S.shot("07", env, d, figs=figs)
or all at once:             apply(S, ["07", "08"])
CLI (repo root):
  python scripts/mcshort/autokey.py <slug> --skeleton          write anim/autokey.json for every shot (camera only)
  python scripts/mcshort/autokey.py <slug> [sid,sid | 31-39] [--base auto] [--no-gate] [--fresh]
                                                               build base <slug>/auto: spec shots keyed, rest placeholders,
                                                               then the safe-zone check and the staging gate. With a sid
                                                               list, only those are re-keyed: other keyed shots already in
                                                               the base are kept (--fresh: rebuild them as placeholders)
"""
import json
import math
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from mcshort import core  # noqa: E402
from mcshort.core import F, N, PLAYER, ZONE, cam, face, fig_box, lerp, named_cam, set_for, spot  # noqa: E402
from mcshort.motion import T, route, still  # noqa: E402

SPEC = {}
EYE = 0.89          # eye height / figure height

# move -> default amount (see ENGINE_API "Camera moves"): push/pull/drift/dolly_zoom/reveal = fraction of the
# camera-subject distance; orbit/arc/pan/whip/tilt = degrees (+ = left / up); rise/drop/crane/truck = blocks
# (truck + = right); zoom/crash/punch = fraction the fov narrows (- widens); handheld = wobble in blocks; track = follow
MOVES = {"hold": 0.0, "drift": 0.04, "push": 0.22, "pull": 0.22, "orbit": 14.0, "pan": 10.0, "rise": 1.0, "drop": 1.0,
         "track": 1.0, "truck": 1.5, "tilt": 12.0, "zoom": 0.25, "crash": 0.45, "crane": 1.5, "arc": 30.0,
         "dolly_zoom": 0.6, "whip": 70.0, "reveal": 0.35, "handheld": 0.05, "punch": 0.3}
# moves drawn as sampled keys (a curve, or a fov that is not linear in the distance); the rest are one eased key
SAMPLED = {"arc", "whip", "tilt", "dolly_zoom"}
# short by default: these end `LEN` frames after their start unless the spec gives "end"
LEN = {"whip": 8, "crash": 6}
EASES = {"linear": lambda t: t,
         "inOut": lambda t: 4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2,
         "cubicOut": lambda t: 1 - (1 - t) ** 3,
         "expoOut": lambda t: 1 if t >= 1 else 1 - 2 ** (-10 * t),
         "expoIn": lambda t: 0 if t <= 0 else 2 ** (10 * t - 10),
         "backOut": lambda t: 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2}


def load(path=None):
    p = Path(path) if path else core._lang_file(core.P / "anim", "autokey", "json")
    SPEC.clear()
    if p.exists():
        SPEC.update(json.loads(p.read_text(encoding="utf-8")))
    SPEC.setdefault("cast", {})
    SPEC.setdefault("shots", {})
    if not path:                                     # one file per keying agent: anim/autokey/sec<n>.json (its own shots)
        lang = os.environ.get("MC_LANG")
        for f in sorted((core.P / os.environ.get("MC_AUTOKEY_DIR", "anim/autokey")).glob("*.json")):
            if f.stem.count(".") and lang and not f.stem.endswith("." + lang):
                continue
            part = json.loads(f.read_text(encoding="utf-8"))
            SPEC["cast"].update(part.get("cast", {}))
            SPEC["shots"].update(part.get("shots", {}))
            if part.get("prefix"):
                SPEC.setdefault("prefix", part["prefix"])
    return SPEC


def _pt(v):
    return spot(v) if isinstance(v, str) else list(v)


def _compose(sid, c):
    """compose spec -> shot-local frames and points for gate.py (COMPOSE rules)"""
    def rng(r):
        r = r or [0, "end"]
        return [F(sid, r[0]), F(sid, r[1], N(sid) - 1)]
    out = {"open": c.get("open", True), "see": []}
    for it in c.get("see") or []:
        q = {k: v for k, v in it.items() if k not in ("f", "at")}
        q["f"] = rng(it.get("f"))
        if "at" in it:
            q["at"] = _pt(it["at"])
        out["see"].append(q)
    if c.get("count"):
        out["count"] = {"min": int(c["count"]["min"]), "f": rng(c["count"].get("f"))}
    return out


def _rot_y(v, deg):
    a = math.radians(deg)
    return [v[0] * math.cos(a) - v[2] * math.sin(a), v[1], v[0] * math.sin(a) + v[2] * math.cos(a)]


def _base_cam(sid, c):
    src = c.get("from", sid)
    if isinstance(src, dict):
        return list(src["pos"]), list(src["look"]), src.get("fov", 50)
    got = named_cam(src) or named_cam(sid)
    assert got, f"{sid}: camera {src!r} is not in anchors.json cameras (and the shot has no camera of its own)"
    p, l, f = got
    return list(p), list(l), c.get("fov", f)


def _figs(sid, s):
    """{id: keys}, {id: height}, mobs for the set copy"""
    keys, heights, mobs = {}, {}, []
    n = N(sid)
    cast = SPEC["cast"]
    pos0 = {}
    for fid, fs in (s.get("figs") or {}).items():
        pos0[fid] = _pt(fs["walk"]["via"][0]) if fs.get("walk") else _pt(fs["at"])
    camp = _base_cam(sid, s.get("cam") or {})[0]
    for fid, fs in (s.get("figs") or {}).items():
        cf = cast.get(fid, {})
        h = cf.get("h", 1.8)
        at = pos0[fid]
        fc = fs.get("facing", "cam")
        if fc == "cam":
            fc = face(at, camp)
        elif isinstance(fc, str):
            fc = face(at, pos0[fc])
        look = fs.get("look")
        if look == "cam":
            look = camp
        elif isinstance(look, str):
            o = pos0[look]
            look = [o[0], o[1] + cast.get(look, {}).get("h", 1.8) * EYE, o[2]]
        if fs.get("walk"):
            w = fs["walk"]
            k = route([_pt(p) for p in w["via"]], F(sid, w.get("start", 0)), w.get("speed", 0.12), n + T, facing0=fc)
        else:
            k = still(at, fc, n, look=look)
        if look and fs.get("walk"):
            for x in k:
                x["look"] = look
        if cf.get("scale"):
            for x in k:
                x["scale"] = cf["scale"]
        keys[fid] = k
        heights[fid] = h
        if cf.get("mob") and cf["mob"] != "player":     # cast entry {"mob": "witch"} places that mob, not a player
            m = {"id": fid, "mob": cf["mob"], "at": at, "facing": k[0]["facing"], "action": "idle"}
            if cf.get("overlays"):
                m["overlays"] = cf["overlays"]
        else:
            m = PLAYER(fid, cf.get("skin", fid), at, k[0]["facing"], baby=cf.get("baby", False))
        if cf.get("scale"):
            m["scale"] = cf["scale"]
        mobs.append(m)
    return keys, heights, mobs


def _right(d):
    r = [-d[2], 0.0, d[0]]
    n = math.hypot(r[0], r[2]) or 1.0
    return [r[0] / n, 0.0, r[2] / n]


def _target(mv, amt, k, pos, look, fov, c):
    """camera state k (0..1) of the way through one move from (pos, look, fov)"""
    d = [a - b for a, b in zip(look, pos)]
    a = amt * k
    p2, l2, f2 = list(pos), list(look), fov
    if mv in ("push", "drift"):
        p2 = [p + v * a for p, v in zip(pos, d)]
    elif mv == "pull":
        p2 = [p - v * a for p, v in zip(pos, d)]
    elif mv == "orbit":
        p2 = [l + r for l, r in zip(look, _rot_y([-x for x in d], a))]
    elif mv == "arc":                                   # orbit + push in: a spiral onto the subject
        p2 = [l + r * (1 - c.get("push", 0.2) * k) for l, r in zip(look, _rot_y([-x for x in d], a))]
    elif mv in ("pan", "whip"):
        l2 = [p + r for p, r in zip(pos, _rot_y(d, a))]
    elif mv in ("rise", "drop"):
        dy = a if mv == "rise" else -a
        p2 = [pos[0], pos[1] + dy, pos[2]]
        l2 = [look[0], look[1] + dy * 0.3, look[2]]
    elif mv == "truck":                                 # slide sideways, the view stays parallel
        r = _right(d)
        p2 = [p + v * a for p, v in zip(pos, r)]
        l2 = [l + v * a for l, v in zip(look, r)]
    elif mv == "tilt":                                  # the head tips up (+) or down (-), the camera stays put
        h, L = math.hypot(d[0], d[2]) or 1e-6, math.sqrt(sum(v * v for v in d))
        pit = math.atan2(d[1], h) + math.radians(a)
        pit = max(-1.45, min(1.45, pit))
        l2 = [pos[0] + d[0] / h * L * math.cos(pit), pos[1] + L * math.sin(pit), pos[2] + d[2] / h * L * math.cos(pit)]
    elif mv in ("zoom", "crash"):
        f2 = fov * (1 - a)
    elif mv == "crane":                                 # up (and a little in), still looking at the subject
        p2 = [p + v * c.get("push", 0.2) * k for p, v in zip(pos, d)]
        p2[1] += a
        l2 = [look[0], look[1] + a * 0.25, look[2]]
    elif mv == "reveal":                                # back and up: the subject shrinks into its world
        p2 = [p - v * a for p, v in zip(pos, d)]
        p2[1] += c.get("up", 1.2) * k
        l2 = [look[0], look[1] + c.get("up", 1.2) * k * 0.3, look[2]]
    elif mv == "dolly_zoom":                            # back while the fov narrows: the subject stays, the world stretches
        p2 = [p - v * a for p, v in zip(pos, d)]
        f2 = math.degrees(2 * math.atan(math.tan(math.radians(fov) / 2) / (1 + a)))
    if "fov2" in c and mv not in ("zoom", "crash", "dolly_zoom"):
        f2 = fov + (c["fov2"] - fov) * k
    return p2, l2, round(f2, 2)


def _move(sid, c, pos, look, fov, keys, heights):
    """camera keys for one shot: `move` (one move) or `moves` (a list run one after another, each from where the last
    ended: e.g. [{"move": "push", "end": "@word"}, {"move": "whip", "start": "@word"}])"""
    end = N(sid) + T
    segs = c.get("moves") or [c]
    if len(segs) == 1 and segs[0].get("move", "drift") == "track" and keys:
        ks = []
        for f in range(0, end + 1, 6):
            cs = [core.at_frame(k, f) for k in keys.values()]
            cx = [sum(p[i] for p in cs) / len(cs) for i in range(3)]
            hy = sum(heights.values()) / len(heights) * 0.6
            tgt = [cx[0], cx[1] + hy, cx[2]]
            off = [a - b for a, b in zip(pos, look)]
            ks.append(cam(f, [t + o for t, o in zip(tgt, off)], tgt, fov, "linear"))
        if ks[-1]["f"] != end:
            ks.append(dict(ks[-1], f=end))
        return ks
    ks = [cam(0, pos, look, fov)]
    for sg in segs:
        mv = sg.get("move", "drift")
        assert mv in MOVES and mv != "track", f"{sid}: camera move {mv!r} unknown (or `track` inside `moves`)"
        amt = sg.get("amt", MOVES[mv])
        f0 = max(F(sid, sg.get("start", 0)), ks[-1]["f"])
        f1 = F(sid, sg["end"], N(sid) - 1) if "end" in sg else (f0 + LEN[mv] if mv in LEN else N(sid) - 1)
        f1 = max(f1, f0 + 1)
        ease = sg.get("ease", "linear" if mv in ("drift", "hold", "handheld") else "expoOut" if mv == "crash" else "inOut")
        if f0 > ks[-1]["f"]:
            ks.append(cam(f0, pos, look, fov))
        if mv == "punch":                               # fov snaps in, holds, springs back past its start and settles
            fi = f0 + sg.get("in", 4)
            fh = fi + sg.get("hold", 6)
            fo = max(F(sid, sg["end"]), fh + 1) if "end" in sg else fh + sg.get("out", 12)
            ks.append(cam(fi, pos, look, round(fov * (1 - amt), 2), "expoOut"))
            ks.append(cam(fh, pos, look, round(fov * (1 - amt), 2), "linear"))
            ks.append(cam(fo, pos, look, fov, sg.get("ease", "backOut")))
            continue
        if mv == "handheld":                            # a held camera breathing: small offsets every 6 frames
            for i, f in enumerate(range(f0 + 6, f1 + 1, 6)):
                w = [math.sin(i * 1.9 + 0.3), math.sin(i * 1.3 + 2.1) * 0.7, math.sin(i * 2.3 + 1.1)]
                ks.append(cam(f, [p + v * amt for p, v in zip(pos, w)],
                              [l + v * amt * 1.6 for l, v in zip(look, w[::-1])], fov, "inOut"))
            ks.append(cam(f1, pos, look, fov, "inOut"))
            continue
        if mv in SAMPLED:
            for f in range(f0 + 3, f1, 3):
                p, l, fv = _target(mv, amt, EASES[ease]((f - f0) / (f1 - f0)), pos, look, fov, sg)
                ks.append(cam(f, p, l, fv, "linear"))
            pos, look, fov = _target(mv, amt, 1.0, pos, look, fov, sg)
            ks.append(cam(f1, pos, look, fov, "linear"))
        else:
            pos, look, fov = _target(mv, amt, 1.0, pos, look, fov, sg)
            ks.append(cam(f1, pos, look, fov, ease))
    if end > ks[-1]["f"]:
        ks.append(cam(end, pos, look, fov, "linear"))
    return ks


def _solid(env):
    try:
        from mcshort.waves import world_cells
        return world_cells(env)
    except Exception:
        return {}


def _inside(cells, p):
    return (math.floor(p[0]), math.floor(p[1]), math.floor(p[2])) in cells


def _boxes(ck, keys, heights, who, n):
    out = []
    for f in list(range(0, n, 3)) + [n - 1]:
        for fid in who:
            b = fig_box(ck, keys[fid], f, heights[fid])
            if b != "hidden":
                out.append(b)
    return out


def _fits(bx):
    return all(b is not None and b[0] >= ZONE[0] and b[1] <= ZONE[1] and b[2] >= ZONE[2] and b[3] <= ZONE[3] for b in bx)


def fit(sid, ck, keys, heights, who, cells):
    """keep `who` inside the safe zone: re-aim the look at their centre, then dolly back along the view axis (never
    into a solid cell), then widen the fov. Returns a short note of what changed."""
    who = [w for w in who if w in keys]
    n = N(sid)
    if not who or _fits(_boxes(ck, keys, heights, who, n)):
        return "fit ok"
    notes = []
    for _ in range(4):                                   # re-aim: centre the boxes on (0.44, 0.42)
        bx = [b for b in _boxes(ck, keys, heights, who, n) if b]
        if not bx:
            break
        cx = (min(b[0] for b in bx) + max(b[1] for b in bx)) / 2
        cy = (min(b[2] for b in bx) + max(b[3] for b in bx)) / 2
        dx, dy = cx - 0.44, cy - 0.42
        if abs(dx) < 0.02 and abs(dy) < 0.02:
            break
        for k in ck:
            d = [l - p for l, p in zip(k["look"], k["pos"])]
            dist = math.sqrt(sum(v * v for v in d))
            th = math.tan(math.radians(k["fov"]) / 2)
            rt = [-d[2], 0, d[0]]
            rn = math.sqrt(rt[0] ** 2 + rt[2] ** 2) or 1
            k["look"] = [round(k["look"][0] + rt[0] / rn * dx * 2 * th * 1080 / 1920 * dist, 3),
                         round(k["look"][1] - dy * 2 * th * dist, 3),
                         round(k["look"][2] + rt[2] / rn * dx * 2 * th * 1080 / 1920 * dist, 3)]
        notes.append("re-aim")
    for i in range(12):                                  # dolly back
        if _fits(_boxes(ck, keys, heights, who, n)):
            break
        moved = False
        for k in ck:
            p2 = [l + (p - l) * 1.08 for p, l in zip(k["pos"], k["look"])]
            if not _inside(cells, p2) and not _inside(cells, [p2[0], p2[1] + 0.3, p2[2]]):
                k["pos"] = [round(v, 3) for v in p2]
                moved = True
        if not moved:
            break
        notes.append("back") if "back" not in notes else None
    for i in range(6):                                   # widen
        if _fits(_boxes(ck, keys, heights, who, n)):
            break
        for k in ck:
            k["fov"] = min(75, k["fov"] + 3)
        notes.append("fov+") if "fov+" not in notes else None
    ok = _fits(_boxes(ck, keys, heights, who, n))
    return ("fit " + "+".join(notes) + (" ok" if ok else " STILL OUT (fix by hand)"))


def _resolve_act(sid, a, keys, heights, ck):
    a = dict(a)
    f = F(sid, a.get("f", 0))
    a["f"] = f
    if "f2" in a:
        a["f2"] = F(sid, a["f2"])
    if isinstance(a.get("len"), str):
        a["len"] = max(1, F(sid, a["len"]) - f)
    t = a.get("target")
    if t == "cam":
        a["target"] = [round(v, 3) for v in core.at_frame(ck, f, "pos")]
    elif isinstance(t, str) and t in keys:
        p = core.at_frame(keys[t], f)
        a["target"] = [round(p[0], 3), round(p[1] + heights[t] * EYE, 3), round(p[2], 3)]
    return a


def auto(sid, prefix=None):
    """(env, d, figs) for one shot from its spec; d is a plain direction dict the caller may extend"""
    if not SPEC:
        load()
    s = SPEC["shots"].get(sid)
    assert s is not None, f"{sid}: no autokey spec"
    c = s.get("cam") or {}
    pos, look, fov = _base_cam(sid, c)
    keys, heights, mobs = _figs(sid, s)
    if c.get("eye") in keys:
        e = keys[c["eye"]][0]["at"]
        y = e[1] + heights[c["eye"]] * EYE
        look = [look[0], look[1] + (y - pos[1]), look[2]]
        pos = [pos[0], y, pos[2]]
    ck = _move(sid, c, pos, look, fov, keys, heights)
    base = s.get("set") or set_for(sid) or core.A.get("defaultSet")
    assert base, f"{sid}: no stage set (spec 'set', anchors shotSets or defaultSet)"
    env = base
    props = s.get("props") or []         # e.g. [{"id": "pick", "item": "netherite_pickaxe", "heldBy": "griefer"}]: a held item
    if mobs or props:
        from mcshort.waves import cast_set
        props = [{"at": None, "facing": 0, **p} for p in props]
        env = cast_set(base, f"{prefix or SPEC.get('prefix', 'a')}{sid}", mobs=mobs, props=props)
    note = "no fit"
    if s.get("fit", True):
        note = fit(sid, ck, keys, heights, s.get("frame") or list(keys), _solid(env))
    d = {"cam": ck}
    if c.get("shake"):                  # impact shakes: [{"f": "@BOOM", "amp": 0.3, "len": 12}]
        d["shake"] = [{"f": F(sid, x.get("f", 0)), "amp": x.get("amp", 0.3), "len": x.get("len", 12)} for x in c["shake"]]
    if keys:
        d["mobs"] = keys
    acts = {fid: [_resolve_act(sid, a, keys, heights, ck) for a in lst] for fid, lst in (s.get("acts") or {}).items()}
    if acts:
        d["acts"] = acts
    held = {}
    for p in props:                       # a held prop is in the hand from frame 0 unless the shot keys `held` itself
        if p.get("heldBy") and p["heldBy"] not in held:
            held[p["heldBy"]] = [{"f": 0, "item": p["id"]}]
    if held:
        d["held"] = held
    raw = s.get("raw") or {}
    if "cam" in raw:                      # hand keys win: say so, or cam.move reads as live (mc-rarest-mob 17, 2026-12-04)
        print(f"NOTE {sid}: camera = raw.cam ({len(raw['cam'])} keys); cam.from / move / moves are ignored")
        d["camFrom"] = "raw"
    d.update(raw)
    if s.get("compose"):
        d["compose"] = _compose(sid, s["compose"])
    d["autokey"] = note
    return env, d, heights


def check_eases():
    """every `ease` in the spec (cam, moves, figs, raw ...) must be one the renderer knows: a typo ("in", "out",
    "easeInOut") used to surface as a KeyError deep in the gate. Stops with every bad one listed."""
    bad = []

    def walk(v, path):
        if isinstance(v, dict):
            for k, x in v.items():
                if k == "ease" and isinstance(x, str) and x not in EASES:
                    bad.append(f"{path}.ease = {x!r}")
                else:
                    walk(x, f"{path}.{k}")
        elif isinstance(v, list):
            for i, x in enumerate(v):
                walk(x, f"{path}[{i}]")
    for sid, s in SPEC["shots"].items():
        walk(s, sid)
    if bad:
        raise SystemExit("autokey: unknown ease (valid: " + " | ".join(EASES) + ")\n  " + "\n  ".join(bad))


def apply(S, sids=None):
    """keys every spec shot in `sids` (default: all spec shots not yet in S); returns {sid: fit note}"""
    if not SPEC:
        load()
    check_eases()
    out = {}
    for sid in sids if sids is not None else [s for s in core.ORDER if s in SPEC["shots"] and s not in S.D]:
        env, d, figs = auto(sid)
        S.shot(sid, env, d, figs=figs)
        out[sid] = d["autokey"]
    return out


def keep_base(S, only):
    """a subset run (`autokey.py <slug> 39`) re-keys only those shots: every other keyed shot already in the base is
    kept as it was, instead of turning into a placeholder (proof run _sbtest 2026-12-02: re-keying 39 wiped 31-38
    on the storyboard board). Returns the kept shot ids. `--fresh` turns this off."""
    dj, pj = core.OUT / "direction.json", core.OUT / "plan.json"
    if not (dj.exists() and pj.exists()):
        return []
    old = json.loads(dj.read_text(encoding="utf-8")).get("shots", {})
    env = {s["shotId"]: s["environmentId"] for s in json.loads(pj.read_text(encoding="utf-8")).get("shots", [])}
    kept = []
    for sid in core.ORDER:
        d = old.get(sid)
        if sid in only or not d or d.get("placeholder") or sid not in env:
            continue
        S.D[sid], S.ENV[sid], S.TRANS[sid] = d, env[sid], core.TRANS[sid]   # stored as built: on_shot already ran
        S.TEXT[sid] = " ".join(t for t, _ in core.words_in(sid))
        S.figs[sid] = {}
        kept.append(sid)
    return kept


def skeleton():
    """anim/autokey.json with a camera entry per shot (named camera from the shot's camera note, else its own)"""
    load()
    names = sorted([n for n in core.CAMS if not n[:2].isdigit()], key=len, reverse=True)
    for sid in core.ORDER:
        if sid in SPEC["shots"]:
            continue
        src = sid if sid in core.CAMS else next((n for n in names if n in core.CAMNOTE.get(sid, "")), sid)
        SPEC["shots"][sid] = {"cam": {"from": src, "move": "drift"}, "figs": {}, "acts": {}}
    p = core.P / "anim/autokey.json"
    p.write_text(json.dumps(SPEC, indent=1), encoding="utf-8")
    print("wrote", p, len(SPEC["shots"]), "shots")


if __name__ == "__main__":
    import subprocess
    av = sys.argv[1:]
    slug = av[0]
    base = av[av.index("--base") + 1] if "--base" in av else "auto"
    os.environ["MC_BASE"] = base
    core.init(slug, base)
    if "--skeleton" in av:
        skeleton()
        raise SystemExit(0)
    spec = av[av.index("--spec") + 1] if "--spec" in av else None
    load(spec)
    only = []
    for a in av[1:]:
        if a.startswith("--") or a in (base, spec):
            continue
        for t in a.split(","):
            if "-" in t and all(x.strip().isdigit() for x in t.split("-", 1)):     # "31-39" -> 31..39, width kept
                lo, hi = t.split("-", 1)
                only += [str(i).zfill(len(lo)) for i in range(int(lo), int(hi) + 1)]
            elif t:
                only.append(t)
    bad = [t for t in only if t not in SPEC["shots"]]
    if bad:
        raise SystemExit(f"autokey: no spec entry for {bad} (spec shots: {', '.join(sorted(SPEC['shots']))})")
    S = core.Short()
    kept = keep_base(S, only) if only and "--fresh" not in av else []
    notes = apply(S, only or None)
    filled = S.fill()
    S.write()
    for sid, nt in notes.items():
        print(f"  {sid} {S.ENV[sid]:20s} {nt}")
    print(f"{len(notes)} auto-keyed, {len(kept)} kept from the previous {base}, {len(filled)} placeholders -> {core.OUT}")
    core.check(S, list(notes))
    if "--no-gate" not in av and notes:
        r = subprocess.run([sys.executable, str(core.ROOT / "scripts/mccheck/mcq.py"), "gate", f"{slug}/{base}", ",".join(notes)], cwd=core.ROOT)
        raise SystemExit(r.returncode)

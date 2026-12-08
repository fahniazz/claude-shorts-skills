// no-sleep-town R1 (projects/no-sleep-town/FX.md "## R1"): the phantom as a mob (models.ts PHANTOM, rig "phantom").
// PhantomModel.setupAnim: wings flap cos(t * 7.448451 deg) * 16 deg (base and tip together), the tail lifts with
// twice the phase. The `perch` act folds the wings back along the flanks (slim plates, never below the belly), levels the body and plays a perched
// idle (a slow head bob, a wing ruffle now and then). The eyes layer (slot 1) is drawn emissive (phantomEyes).
import * as THREE from "three";
import type { Act } from "./acts";

const c01 = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); };
const DEG = Math.PI / 180;
/** Euler order of the wing parts (matrix Ry . Rz . Rx) */
export const WING_ORDER = "YZX" as const;

/** perch weight 0..1 at frame f (wings folded) */
export const perchK = (acts: Act[] | undefined, f: number): number => {
  let k = 0;
  for (const a of acts ?? []) {
    if (a.kind !== "perch") continue;
    const ein = a.ein ?? 8, eout = a.eout ?? 8, len = a.len ?? 1e9, t = f - a.f;
    const w = t < 0 ? 0 : t < ein ? sm(t / ein) : t <= ein + len ? 1 : 1 - sm((t - ein - len) / eout);
    k = Math.max(k, w);
  }
  return k;
};

/** the flap phase (rad) at an age in ticks; seed = the game's per-phantom flap offset */
export const flapPhase = (age: number, seed: number) => (seed * 13.7 + age) * 7.448451 * DEG;

/** the wing / tail angles (rad) of one phantom: flapping (k 0) to folded (k 1). Left side; mirror for the right. */
export const phantomAngles = (ph: number, k: number, age: number, seed: number) => {
  const flap = Math.cos(ph) * 16 * DEG;
  const tail = -(5 + Math.cos(ph * 2) * 5) * DEG;
  // perched: a ruffle (a quick half-flap) every ~90 ticks, a slow breath on the tail
  const rt = ((age + seed * 37) % 90) / 90, ruffle = rt < 0.12 ? Math.sin((rt / 0.12) * Math.PI) * 0.35 : 0;
  // folded (the flock's dive half fold; the mob's perch uses PERCH below): rotation order YZX, droop about the body
  // axis, then a slight sweep back
  const fold = {
    baseZ: 0.45 - ruffle, baseY: -0.35 + ruffle * 0.3, baseX: 0,
    tipZ: 0.3 - ruffle * 0.5, tipY: -0.25,
    tail: -0.05 + Math.sin(age * 0.05 + seed) * 0.04,
  };
  return {
    baseZ: flap + (fold.baseZ - flap) * k, baseY: fold.baseY * k,
    tipZ: flap + (fold.tipZ - flap) * k, tipY: fold.tipY * k,
    tail: tail + (fold.tail - tail) * k,
  };
};

/** perched fold (the mob's `perch` act; the flock keeps phantomAngles' half fold for dives): each wing swings back
 *  along its own flank (sweep ~86 deg), its membrane turned down (chord pointing down, bunched to 1/3) so the wing is a
 *  slim plate hugging the side from the shoulder past the tail, its lower edge level with the belly (never below the
 *  block top); the wing tips run on back along the tail. Pivots move a hair outside the body (no z-fighting). */
const PERCH = { sweep: -1.5, twist: -1.5, chord: 0.33, tipY: 0.06, dx: 0.25, headLift: -1.3, headPitch: -0.2 };

const pos0 = (g: THREE.Group) => (g.userData.pos0 ??= g.position.clone()) as THREE.Vector3;

/** pose a phantom mob's parts (after poseMob's head look): flap, tail, the perch fold and idle */
export const posePhantom = (parts: Map<string, THREE.Group>, pose: { age: number; seed: number; acts?: Act[]; frame?: number }) => {
  const k = perchK(pose.acts, pose.frame ?? 0);
  // landing: the wings beat faster as the perch begins (a flare), slow again once folded
  const ph = flapPhase(pose.age * (1 + 0.8 * Math.sin(Math.PI * Math.min(1, k * 1.4))), pose.seed);
  const a = phantomAngles(ph, 0, pose.age, pose.seed);
  // perched idle: a ruffle (the plate lifts out a little) every ~90 ticks
  const rt = ((pose.age + pose.seed * 37) % 90) / 90, ruffle = k * (rt < 0.12 ? Math.sin((rt / 0.12) * Math.PI) : 0);
  const L = (fly: number, fold: number) => fly + (fold - fly) * k;
  const wing = (n: string, side: 1 | -1, base: boolean) => {
    const g = parts.get(n);
    if (!g) return;
    g.rotation.order = WING_ORDER;
    g.rotation.x = base ? L(0, PERCH.twist + ruffle * 0.5) : 0;
    g.rotation.y = side * (base ? L(a.baseY, PERCH.sweep) : L(a.tipY, PERCH.tipY));
    g.rotation.z = side * (base ? L(a.baseZ, 0) : L(a.tipZ, 0));
    if (base) {
      const p = pos0(g);
      g.position.set(p.x + side * PERCH.dx * k, p.y, p.z);
      g.scale.set(1, 1, L(1, PERCH.chord + ruffle * 0.15));
    }
  };
  wing("left_wing_base", 1, true); wing("right_wing_base", -1, true);
  wing("left_wing_tip", 1, false); wing("right_wing_tip", -1, false);
  const tail = L(a.tail, -0.05 + Math.sin(pose.age * 0.05 + pose.seed) * 0.04);
  for (const n of ["tail_base", "tail_tip"]) { const g = parts.get(n); if (g) g.rotation.x = tail; }
  // perched: the body levels (base -0.1); the head lifts off the block (its pivot sits 1 px below the belly) and bobs
  const body = parts.get("body");
  if (body) body.rotation.x = -0.1 * (1 - k);
  const head = parts.get("head");
  if (head) {
    const p = pos0(head);
    head.position.set(p.x, p.y + PERCH.headLift * k, p.z);
    if (k > 0) head.rotation.x += k * (0.06 * Math.sin(pose.age * 0.09 + pose.seed) + PERCH.headPitch);
  }
};

/** the eyes layer: unlit, glowing (the game's eyes render type); skipped by Mob's per-frame tint (userData.item) */
export const phantomEyes = (root: THREE.Object3D, intensity = 1.6) => {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    const mat = m.material as THREE.MeshLambertMaterial | undefined;
    if (!m.isMesh || !mat || mat.userData.slot !== 1) return;
    mat.color.setRGB(0, 0, 0);
    mat.emissive.setRGB(1, 1, 1); mat.emissiveMap = mat.map; mat.emissiveIntensity = intensity;
    mat.userData.item = true; mat.needsUpdate = true;
    m.castShadow = false;
  });
};

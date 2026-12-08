// no-sleep-town R1 (projects/no-sleep-town/FX.md "## R1 flock"): `phantoms`, a flock of hundreds of phantoms drawn
// instanced (one InstancedMesh per model part + one eye-glow Points object: ~10 draw calls for any count). Every value
// is a pure function of the shot frame:
//   circling   each member orbits `center` on its own radius (radius band), height (height band) and speed, with a
//              slow weave in radius and height, banking into the turn, flapping (PhantomModel's flap, seeded phase)
//   holes      keep-out columns keyed over frames (centre x/z + radius): members are pushed out of the column (the
//              sky over one house empties, the flock piles up round its rim)
//   dives      on f, members (share, staggered) stream down onto a target area, skim it with wings half folded, and
//              pull back up into the orbit
// Night read: the body is drawn darker (`shade`, a silhouette on the night sky) and every member carries two glowing
// eye dots that never shrink under `eyePx` pixels (a far swarm still twinkles green on a phone).
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useMcFrame } from "./mcTime";
import type { FxTex } from "./fxTextures";
import { geometryOf, skinMaterial } from "./mobs/boxMesh";
import type { Cube } from "./mobs/models";
import { flapPhase, phantomAngles, WING_ORDER } from "./mobs/phantom";

type V3 = [number, number, number];
export type PhantomHoleKey = { f: number; at: [number, number]; r: number };
export type PhantomDive = {
  /** frame the first members start down */
  f: number;
  /** target area centre (feet height: members skim ~1-2 blocks above it) and radius in blocks (default 4) */
  at: V3; r?: number;
  /** frames down (default 22), frames skimming the bottom (default 6), frames back up (default 34) */
  len?: number; hold?: number; back?: number;
  /** fraction of the flock that dives (default 1) and the start stagger in frames across them (default 18) */
  share?: number; spread?: number;
};
export type PhantomFlockSpec = {
  /** orbit centre [x, z] */
  center: [number, number];
  /** member count (default 300; instanced, 600 is fine) */
  n?: number;
  /** orbit radius band [min, max] blocks (default [12, 30]) and height band [min, max] world y (default [84, 96]) */
  radius?: [number, number]; height?: [number, number];
  /** flight speed blocks/s (default 6; each member +-15 %), 1 = counter-clockwise seen from above, -1 = clockwise */
  speed?: number; dir?: 1 | -1;
  /** size (1 = the game's phantom, ~2.6 block wingspan); members vary +-10 % */
  scale?: number;
  /** keep-out columns, each keyed [{f, at: [x, z], r}] (linear between keys; r 0 = closed) */
  holes?: PhantomHoleKey[][];
  /** extra empty margin round a hole in blocks (default 2) */
  margin?: number;
  dives?: PhantomDive[];
  /** body brightness 0..1 (default 0.6: a dark silhouette against the night sky) */
  shade?: number;
  /** eye glow: colour (default the game's green), the eye dot's minimum size in output pixels at 1080 wide (default 3),
   *  strength 0..2 (default 1); eyes: false = only the texture's eyes */
  eyeColor?: string; eyePx?: number; eyeK?: number; eyes?: boolean;
  /** members drawn through fog (default true: the shot's fog swallows far members like everything else) */
  fog?: boolean;
  /** live frames [f0, f1] (default the whole shot); members fade in over the first 10 f by rising out of nothing */
  f0?: number; f1?: number;
  seed?: number;
  /** frame offset into the circling (two shots of one continuous swarm: give the later shot the earlier's length) */
  t0?: number;
};

const rnd = (seed: number, i: number) => { const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453; return x - Math.floor(x); };
const c01 = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); };
const cu = (u: number, v: number, o: V3, s: V3): Cube => ({ uv: [u, v], o, s });

// PhantomModel parts in body space (pixels, y down): name, cubes, pivot, base rotation, parent
type PartDef = { name: string; cubes: Cube[]; at: V3; rot: V3; parent: string | null };
const PARTS: PartDef[] = [
  { name: "body", cubes: [cu(0, 8, [-3, -2, -8], [5, 3, 9])], at: [0, 0, 0], rot: [-0.1, 0, 0], parent: null },
  { name: "head", cubes: [cu(0, 0, [-4, -2, -5], [7, 3, 5])], at: [0, 1, -7], rot: [0.2, 0, 0], parent: "body" },
  { name: "tail_base", cubes: [cu(3, 20, [-2, 0, 0], [3, 2, 6])], at: [0, -2, 1], rot: [0, 0, 0], parent: "body" },
  { name: "tail_tip", cubes: [cu(4, 29, [-1, 0, 0], [1, 1, 6])], at: [0, 0.5, 6], rot: [0, 0, 0], parent: "tail_base" },
  { name: "lwb", cubes: [cu(23, 12, [0, 0, 0], [6, 2, 9])], at: [2, -2, -8], rot: [0, 0, 0], parent: "body" },
  { name: "lwt", cubes: [cu(16, 24, [0, 0, 0], [13, 1, 9])], at: [6, 0, 0], rot: [0, 0, 0], parent: "lwb" },
  { name: "rwb", cubes: [{ ...cu(23, 12, [-6, 0, 0], [6, 2, 9]), mirror: true }], at: [-3, -2, -8], rot: [0, 0, 0], parent: "body" },
  { name: "rwt", cubes: [{ ...cu(16, 24, [-13, 0, 0], [13, 1, 9]), mirror: true }], at: [-6, 0, 0], rot: [0, 0, 0], parent: "rwb" },
];
const EYES: V3[] = [[-3, -0.5, -5.3], [2, -0.5, -5.3]];

const texOf = (fx: FxTex, key: string) => {
  const src = fx.tex[key];
  if (!src) return null;
  const t = src.clone(); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
  return t;
};

/** keyed hole at f: centre + radius (linear between keys, held past the ends) */
const holeAt = (keys: PhantomHoleKey[], f: number): { at: [number, number]; r: number } | null => {
  if (!keys.length) return null;
  const ks = [...keys].sort((a, b) => a.f - b.f);
  if (f <= ks[0].f) return ks[0];
  for (let i = 1; i < ks.length; i++) if (f <= ks[i].f) {
    const a = ks[i - 1], b = ks[i], u = (f - a.f) / Math.max(1e-6, b.f - a.f);
    return { at: [a.at[0] + (b.at[0] - a.at[0]) * u, a.at[1] + (b.at[1] - a.at[1]) * u], r: a.r + (b.r - a.r) * u };
  }
  return ks[ks.length - 1];
};

type Member = { r: number; y: number; w: number; ph: number; wr: number; wy: number; pw: number; sc: number; seed: number; join: number; tx: number; tz: number; ty: number };
const members = (s: PhantomFlockSpec): Member[] => {
  const n = Math.max(0, Math.min(2000, s.n ?? 300)), sd = s.seed ?? 7;
  const [r0, r1] = s.radius ?? [12, 30], [y0, y1] = s.height ?? [84, 96], v = s.speed ?? 6;
  return Array.from({ length: n }, (_, i) => {
    // area-even radius (sqrt) so the inner ring is not crowded
    const r = Math.sqrt(r0 * r0 + rnd(sd, i * 7 + 1) * (r1 * r1 - r0 * r0));
    const sp = v * (0.85 + 0.3 * rnd(sd, i * 7 + 2));
    return {
      r, y: y0 + rnd(sd, i * 7 + 3) * (y1 - y0), w: ((s.dir ?? 1) * sp) / r / 30, ph: rnd(sd, i * 7 + 4) * Math.PI * 2,
      wr: 1 + 2 * rnd(sd, i * 7 + 5), wy: 0.6 + 1.2 * rnd(sd, i * 7 + 6), pw: rnd(sd, i * 13 + 9) * Math.PI * 2,
      sc: (s.scale ?? 1) * (0.9 + 0.2 * rnd(sd, i * 11 + 3)), seed: Math.floor(rnd(sd, i * 5 + 8) * 1000), join: rnd(sd, i * 3 + 17),
      tx: rnd(sd, i * 19 + 1), tz: rnd(sd, i * 19 + 2), ty: rnd(sd, i * 19 + 3),
    };
  });
};

/** a member's position at (fractional) frame f, and its dive fold 0..1 */
const memberPos = (s: PhantomFlockSpec, m: Member, f: number, holes: ({ at: [number, number]; r: number } | null)[], out: THREE.Vector3): number => {
  const t = f + (s.t0 ?? 0), th = m.ph + m.w * t;
  const r = m.r + m.wr * Math.sin(t * 0.021 + m.pw), y = m.y + m.wy * Math.sin(t * 0.033 + m.pw * 1.7);
  let x = s.center[0] + r * Math.cos(th), z = s.center[1] + r * Math.sin(th);
  // keep-out columns: a smooth push to the rim (d -> sqrt(d^2 + R^2)), so the column empties and the rim fills
  for (const h of holes) {
    if (!h || h.r <= 0.01) continue;
    const R = h.r + (s.margin ?? 2), dx = x - h.at[0], dz = z - h.at[1], d = Math.hypot(dx, dz);
    if (d > R * 2.2) continue;
    const d2 = Math.sqrt(d * d + R * R), k = d > 1e-4 ? d2 / d : 0;
    if (k) { x = h.at[0] + dx * k; z = h.at[1] + dz * k; } else { x = h.at[0] + R; }
  }
  out.set(x, y, z);
  let fold = 0;
  for (const dv of s.dives ?? []) {
    if (m.join > (dv.share ?? 1)) continue;
    const st = dv.f + m.join / Math.max(1e-6, dv.share ?? 1) * (dv.spread ?? 18), len = dv.len ?? 22, hold = dv.hold ?? 6, back = dv.back ?? 34;
    const u = f - st;
    if (u < 0 || u > len + hold + back) continue;
    // the target: a point in the area, skimming 1-2 blocks over it, sliding forward along the dive heading
    const ra = (dv.r ?? 4) * Math.sqrt(m.tx), a = m.tz * Math.PI * 2;
    const T = new THREE.Vector3(dv.at[0] + ra * Math.cos(a), dv.at[1] + 1 + m.ty, dv.at[2] + ra * Math.sin(a));
    const hd = new THREE.Vector3(T.x - out.x, 0, T.z - out.z); if (hd.lengthSq() > 1e-6) hd.normalize();
    T.addScaledVector(hd, Math.max(-len * 0.3, Math.min(hold + back * 0.5, u - len)) * 0.3);
    const k = u < len ? (u / len) ** 2.2 : u < len + hold ? 1 : 1 - sm((u - len - hold) / back);
    out.lerp(T, k);
    fold = Math.max(fold, Math.min(0.7, k * 0.9));
  }
  return fold;
};

const eyeMaterial = (color: string) => new THREE.ShaderMaterial({
  uniforms: { color: { value: new THREE.Color(color) }, minPx: { value: 3 }, worldSize: { value: 0.28 }, pxScale: { value: 1 }, k: { value: 1 } },
  vertexShader: `uniform float minPx; uniform float worldSize; uniform float pxScale; attribute float alive; varying float vA;
    void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vA = alive;
      float px = worldSize * projectionMatrix[1][1] * 0.5 * pxScale / max(0.01, -mv.z);
      gl_PointSize = alive > 0.5 ? max(minPx, px) : 0.0; }`,
  fragmentShader: `uniform vec3 color; uniform float k; varying float vA;
    void main() { vec2 p = gl_PointCoord - 0.5; float d = length(p) * 2.0; if (d > 1.0) discard;
      float core = smoothstep(1.0, 0.25, d); gl_FragColor = vec4(mix(color, vec3(1.0), 0.35 * core * core) * k, core); }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
});

export const PhantomFlock: React.FC<{ s: PhantomFlockSpec; fx: FxTex }> = ({ s, fx }) => {
  const frame = useMcFrame();
  const { size, gl } = useThree();
  const mem = useMemo(() => members(s), [s]);
  const obj = useMemo(() => {
    const body = texOf(fx, "entity/phantom"), eyesT = texOf(fx, "entity/phantom_eyes");
    const g = new THREE.Group();
    const shade = s.shade ?? 0.6, col = new THREE.Color(shade, shade, shade * 1.08);
    const meshes = PARTS.map((p) => {
      const mat = body ? skinMaterial(body) : new THREE.MeshLambertMaterial({ color: "#2c3a5a", side: THREE.DoubleSide });
      mat.color.multiply(col); mat.fog = s.fog ?? true;
      const im = new THREE.InstancedMesh(geometryOf(p.cubes, 64, 64), mat, Math.max(1, mem.length));
      im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false;
      g.add(im);
      return im;
    });
    // the texture's eyes on the head, unlit (the game's eyes layer)
    let eyeIm: THREE.InstancedMesh | null = null;
    if (eyesT) {
      const em = new THREE.MeshBasicMaterial({ map: eyesT, alphaTest: 0.1, side: THREE.DoubleSide, fog: false });
      eyeIm = new THREE.InstancedMesh(geometryOf([{ ...PARTS[1].cubes[0], g: 0.03 }], 64, 64), em, Math.max(1, mem.length));
      eyeIm.frustumCulled = false; g.add(eyeIm);
    }
    let pts: THREE.Points | null = null;
    if (s.eyes !== false) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(mem.length * 2 * 3), 3));
      geo.setAttribute("alive", new THREE.BufferAttribute(new Float32Array(mem.length * 2), 1));
      pts = new THREE.Points(geo, eyeMaterial(s.eyeColor ?? "#7dff3a"));
      pts.frustumCulled = false; pts.renderOrder = 5; g.add(pts);
    }
    return { g, meshes, eyeIm, pts };
  }, [fx, mem, s.shade, s.fog, s.eyes, s.eyeColor]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const live = !((s.f0 !== undefined && frame < s.f0) || (s.f1 !== undefined && frame > s.f1));
    obj.g.visible = live;
    if (!live) return;
    const holes = (s.holes ?? []).map((k) => holeAt(k, frame));
    const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), pm = new THREE.Vector3(), v = new THREE.Vector3(), acc = new THREE.Vector3();
    const local = new Map<string, THREE.Matrix4>(), world = new Map<string, THREE.Matrix4>();
    const W = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
    const flip = new THREE.Matrix4().makeRotationX(Math.PI);
    const ePos = obj.pts?.geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
    const eAlive = obj.pts?.geometry.getAttribute("alive") as THREE.BufferAttribute | undefined;
    const ev = new THREE.Vector3();
    const fadeIn = s.f0 !== undefined ? c01((frame - s.f0) / 10) : 1;
    mem.forEach((m, i) => {
      const fold = memberPos(s, m, frame, holes, p0);
      memberPos(s, m, frame - 1, holes, pm); memberPos(s, m, frame + 1, holes, p1);
      v.subVectors(p1, pm); acc.copy(p1).add(pm).addScaledVector(p0, -2);
      const sp = v.length();
      const yaw = sp > 1e-4 ? Math.atan2(v.x, v.z) : m.ph;
      const pitch = sp > 1e-4 ? Math.max(-1.2, Math.min(1.2, Math.atan2(-v.y, Math.hypot(v.x, v.z)))) : 0;
      const kap = sp > 1e-4 ? (v.z * acc.x - v.x * acc.z) / (sp * sp * sp) * 4 : 0;
      const bank = -Math.max(-0.7, Math.min(0.7, kap * 8));
      // member frame: position . yaw . pitch . bank . scale (px) . the model's 180 deg about x
      q.setFromEuler(e.set(pitch, yaw, bank, "YXZ"));
      W.compose(p0, q, one.set(1, 1, 1).multiplyScalar((m.sc / 16) * fadeIn + 1e-5)).multiply(flip);
      const age = (frame / 30) * 20;
      const a = phantomAngles(flapPhase(age, m.seed), fold, age, m.seed);
      const rot: Record<string, V3> = {
        lwb: [0, a.baseY, a.baseZ], lwt: [0, a.tipY, a.tipZ], rwb: [0, -a.baseY, -a.baseZ], rwt: [0, -a.tipY, -a.tipZ],
        tail_base: [a.tail, 0, 0], tail_tip: [a.tail, 0, 0],
      };
      PARTS.forEach((p, pi) => {
        const r = rot[p.name] ?? p.rot;
        let L = local.get(p.name); if (!L) { L = new THREE.Matrix4(); local.set(p.name, L); }
        L.compose(new THREE.Vector3(...p.at), q.setFromEuler(e.set(r[0], r[1], r[2], /^[lr]w/.test(p.name) ? WING_ORDER : "ZYX")), new THREE.Vector3(1, 1, 1));
        let M = world.get(p.name); if (!M) { M = new THREE.Matrix4(); world.set(p.name, M); }
        M.multiplyMatrices(p.parent ? world.get(p.parent)! : W, L);
        obj.meshes[pi].setMatrixAt(i, M);
      });
      const H = world.get("head")!;
      obj.eyeIm?.setMatrixAt(i, H);
      if (ePos && eAlive) EYES.forEach((ep, j) => { ev.set(...ep).applyMatrix4(H); ePos.setXYZ(i * 2 + j, ev.x, ev.y, ev.z); eAlive.setX(i * 2 + j, fadeIn > 0.05 ? 1 : 0); });
    });
    for (const im of obj.meshes) { im.count = mem.length; im.instanceMatrix.needsUpdate = true; }
    if (obj.eyeIm) { obj.eyeIm.count = mem.length; obj.eyeIm.instanceMatrix.needsUpdate = true; }
    if (ePos && eAlive && obj.pts) {
      ePos.needsUpdate = true; eAlive.needsUpdate = true;
      const u = (obj.pts.material as THREE.ShaderMaterial).uniforms;
      const dpr = gl.getPixelRatio();
      u.pxScale.value = size.height * dpr; u.minPx.value = (s.eyePx ?? 3) * ((size.width * dpr) / 1080); u.k.value = s.eyeK ?? 1;
    }
  });
  return <primitive object={obj.g} />;
};

export const hasNoSleepFx = (d: { phantoms?: PhantomFlockSpec[] } | undefined) => !!d?.phantoms?.length;
export const NoSleepLayers: React.FC<{ d: { phantoms?: PhantomFlockSpec[] }; fx: FxTex }> = ({ d, fx }) => (
  <group>{d.phantoms?.map((s, i) => <PhantomFlock key={`ph${i}`} s={s} fx={fx} />)}</group>
);

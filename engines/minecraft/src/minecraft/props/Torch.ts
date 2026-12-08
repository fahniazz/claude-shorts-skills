// no-sleep-town R2 (projects/no-sleep-town/FX.md "## R2"): the held torch. The block/torch sprite extruded like any
// held item (standing up in the fist, the "hang" grip keeps it upright in the world), drawn full-bright, with a soft
// glow halo on the flame, small flame motes rising and fading, a wisp of smoke, and a warm flickering point light.
// Built in pixel units (it sits in a mob's forearm space, 16 px = 1 block). Texture: the staged set's block/torch
// (a player slot, models.ts PLAYER_ITEM_TEX), else a drawn stand-in (stick + flame) so it never renders blank.
import * as THREE from "three";
import { itemMesh } from "./Item";

export const TORCH_KEY = "block/torch";

let fallback: THREE.Texture | null = null;
const standIn = () => {
  if (fallback) return fallback;
  const cv = document.createElement("canvas"); cv.width = cv.height = 16;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#6b4a28"; g.fillRect(7, 8, 2, 8);
  g.fillStyle = "#8a6237"; g.fillRect(7, 8, 1, 8);
  g.fillStyle = "#ffd86a"; g.fillRect(7, 6, 2, 1);
  g.fillStyle = "#ff9a2a"; g.fillRect(7, 7, 2, 1);
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  fallback = t;
  return t;
};

let halo: THREE.Texture | null = null;
const haloTex = () => {
  if (halo) return halo;
  const cv = document.createElement("canvas"); cv.width = cv.height = 64;
  const g = cv.getContext("2d")!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,220,150,1)"); gr.addColorStop(0.35, "rgba(255,160,60,0.45)"); gr.addColorStop(1, "rgba(255,120,30,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  halo = new THREE.CanvasTexture(cv);
  return halo;
};

/** the flame point in the torch object's space (pixels) */
const FLAME: [number, number, number] = [0, 5.6, 3.2];
const MOTES = 4, SMOKE = 2;

/** a held torch (origin = the grip). `light`: give it its own warm point light (cap the count in a crowd) */
export const torchObject = (tex: THREE.Texture | undefined, light = true, lightI = 3.2): THREE.Group => {
  const o = itemMesh(tex ?? standIn(), 16 * 0.85, [0, 3]);
  o.children[0].position.z = 3.2;
  const mesh = o.children[0] as THREE.Mesh, mat = mesh.material as THREE.MeshLambertMaterial;
  // full-bright like the game's torch
  mat.emissive.setRGB(1, 1, 1); mat.emissiveMap = mat.map; mat.emissiveIntensity = 0.85;
  mat.userData.item = true;
  const fx = new THREE.Group(); fx.position.set(...FLAME); o.add(fx);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: "#ffb45a", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  glow.scale.setScalar(7); fx.add(glow);
  const motes: THREE.Sprite[] = [];
  for (let i = 0; i < MOTES + SMOKE; i++) {
    const smoke = i >= MOTES;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ color: smoke ? "#5a5552" : i % 2 ? "#ffcf5a" : "#ff8a26", transparent: true, depthWrite: false,
      blending: smoke ? THREE.NormalBlending : THREE.AdditiveBlending }));
    sp.scale.setScalar(smoke ? 1.3 : 0.9);
    fx.add(sp); motes.push(sp);
  }
  let pl: THREE.PointLight | null = null;
  if (light) { pl = new THREE.PointLight("#ffa850", lightI, 7.5, 1.5); pl.position.set(0, 1, 0); fx.add(pl); }
  o.userData.torch = { glow, motes, light: pl, lightI };
  return o;
};

const fr = (x: number) => x - Math.floor(x);
/** flicker + motes for this moment (age in game ticks, a per-holder seed); scale k fades it (pop-in) */
export const syncTorch = (o: THREE.Object3D | null | undefined, age: number, seed: number, k = 1) => {
  const t = o?.userData.torch as { glow: THREE.Sprite; motes: THREE.Sprite[]; light: THREE.PointLight | null; lightI: number } | undefined;
  if (!t) return;
  const flick = 0.82 + 0.1 * Math.sin(age * 1.35 + seed) + 0.06 * Math.sin(age * 3.1 + seed * 2.7) + 0.04 * Math.sin(age * 7.3 + seed);
  t.glow.scale.setScalar(6.5 + 1.4 * flick);
  (t.glow.material as THREE.SpriteMaterial).opacity = 0.75 * flick * k;
  if (t.light) t.light.intensity = t.lightI * flick * k;
  t.motes.forEach((m, i) => {
    const smoke = i >= MOTES, per = smoke ? 26 : 11 + (i % 3) * 3;
    const p = fr(age / per + (seed * 0.37 + i * 0.29));
    const wob = Math.sin((age + i * 17 + seed) * 0.4) * (smoke ? 0.9 : 0.5);
    m.position.set(wob + (i % 2 ? 0.4 : -0.4), (smoke ? 2.5 : 0.2) + p * (smoke ? 6 : 3.2), Math.cos((age + i * 9) * 0.3) * 0.4);
    const mm = m.material as THREE.SpriteMaterial;
    mm.opacity = (smoke ? 0.45 * Math.sin(Math.PI * p) : 1 - p) * k;
    m.scale.setScalar((smoke ? 1.1 + p * 1.2 : 1 - 0.6 * p) * 1);
  });
};

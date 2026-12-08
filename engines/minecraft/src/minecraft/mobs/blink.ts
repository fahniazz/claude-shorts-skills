// no-sleep-town B1 (projects/no-sleep-town/FX.md "## B1"): the `blink` act. Eyes shut by a face texture swap in the
// head: a copy of the skin with the eye pixels (the face's near-white eye whites + their pupils, on the eye row,
// usually row 12) painted with lid colour (the skin just below the eye). Two copies: heavy lids (whites covered,
// pupils peek) and shut (both pixels a darker lid line). Mob.tsx swaps the head mesh's map; nothing changes without
// a blink act.
import * as THREE from "three";
import type { Act } from "./acts";

/** the lid level at frame f: 0 open, 0.5 heavy, 1 shut (stepped: pixel art has no half lid) */
export const blinkLid = (acts: Act[] | undefined, f: number): number => {
  let lid = 0;
  for (const a of acts ?? []) {
    if (a.kind !== "blink") continue;
    const t = f - a.f, len = a.len ?? 3;
    if (a.every) {
      if (t < 0 || t >= len) continue;
      const shut = t % a.every < 3;
      lid = Math.max(lid, shut ? 1 : a.amt ?? 0);
      continue;
    }
    const amt = a.amt ?? 1, ein = a.ein ?? 0, eout = a.eout ?? 0;
    // ein / eout step through heavy lids (the eyes droop shut, or open slowly)
    if (t >= -ein && t < 0) lid = Math.max(lid, Math.min(amt, 0.5));
    else if (t >= 0 && t < len) lid = Math.max(lid, amt);
    else if (t >= len && t < len + eout) lid = Math.max(lid, Math.min(amt, 0.5));
  }
  return lid >= 0.75 ? 1 : lid >= 0.25 ? 0.5 : 0;
};

const near = (d: Uint8ClampedArray, i: number) => d[i + 3] > 128 && Math.min(d[i], d[i + 1], d[i + 2]) > 185 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) < 50;

/** [heavy, shut] copies of a 64x64 player-layout skin, or null when no eye whites are found on the face */
export const closedEyeSkins = (src: THREE.Texture): [THREE.Texture, THREE.Texture] | null => {
  const img = src.image as HTMLImageElement | HTMLCanvasElement | undefined;
  if (!img || !img.width) return null;
  const W = img.width, s = W / 64;
  if (s !== Math.round(s) || s < 1) return null;
  const make = (level: 0.5 | 1) => {
    const cv = document.createElement("canvas");
    cv.width = img.width; cv.height = img.height;
    const g = cv.getContext("2d")!;
    g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0);
    const im = g.getImageData(0, 0, cv.width, cv.height), d = im.data;
    const at = (x: number, y: number) => ((y * s) * cv.width + x * s) * 4;
    // the eye row: the face row (y 8..15, x 8..15) with the most near-white pixels
    let row = -1, best = 0;
    for (let y = 9; y < 15; y++) { let n = 0; for (let x = 8; x < 16; x++) if (near(d, at(x, y))) n++; if (n > best) { best = n; row = y; } }
    if (row < 0) return null;
    const paint = (x: number, y: number, rgb: [number, number, number]) => {
      for (let yy = 0; yy < s; yy++) for (let xx = 0; xx < s; xx++) { const i = ((y * s + yy) * cv.width + x * s + xx) * 4; d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = 255; }
    };
    const lidOf = (x: number): [number, number, number] => {
      const i = at(x, Math.min(15, row + 1));
      return [d[i], d[i + 1], d[i + 2]];
    };
    const jobs: [number, [number, number, number]][] = [];
    for (let x = 8; x < 16; x++) {
      if (!near(d, at(x, row))) continue;
      const pupil = x < 12 ? x + 1 : x - 1, lid = lidOf(x), lidP = lidOf(pupil);
      if (level === 0.5) jobs.push([x, lid.map((v) => Math.round(v * 0.9)) as [number, number, number]]);
      else {
        jobs.push([x, lid.map((v) => Math.round(v * 0.62)) as [number, number, number]]);
        jobs.push([pupil, lidP.map((v) => Math.round(v * 0.62)) as [number, number, number]]);
      }
    }
    for (const [x, c] of jobs) {
      paint(x, row, c);
      // the hat layer over the face (x + 32): clear what would cover the lid
      const hi = at(x + 32, row);
      if (d[hi + 3] > 0) for (let yy = 0; yy < s; yy++) for (let xx = 0; xx < s; xx++) d[((row * s + yy) * cv.width + (x + 32) * s + xx) * 4 + 3] = 0;
    }
    g.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(cv);
    t.flipY = src.flipY; t.colorSpace = src.colorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = src.minFilter;
    t.generateMipmaps = src.generateMipmaps; t.anisotropy = src.anisotropy; t.needsUpdate = true;
    return t;
  };
  const h = make(0.5), c = make(1);
  return h && c ? [h, c] : null;
};

/** swap the head's skin (slot 0 meshes directly on the head part) for the lid level; `cache` holds the copies */
export const syncBlink = (head: THREE.Object3D | undefined, base: THREE.Texture, lid: number, cache: { skins?: [THREE.Texture, THREE.Texture] | null }) => {
  if (!head) return;
  if (lid > 0 && cache.skins === undefined) cache.skins = closedEyeSkins(base);
  const want = lid >= 1 ? cache.skins?.[1] : lid > 0 ? cache.skins?.[0] : base;
  if (!want) return;
  for (const o of head.children) {
    const m = o as THREE.Mesh, mat = m.material as THREE.MeshLambertMaterial | undefined;
    if (!m.isMesh || !mat || mat.userData.slot !== 0 || mat.map === want) continue;
    if (lid === 0 && mat.map !== cache.skins?.[0] && mat.map !== cache.skins?.[1]) continue;
    mat.map = want; mat.needsUpdate = true;
  }
};

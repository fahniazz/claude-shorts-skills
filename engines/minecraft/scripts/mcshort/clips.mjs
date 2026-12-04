// mcshort: motion preview - one small mp4 per shot (stills cannot show camera speed, ease or shake).
//   node scripts/mcshort/clips.mjs <slug> <base> <sid,sid,...> [--vs <old draft.mp4>] [--scale 0.4] [--pad 6]
//   -> out/<slug>/<base>/clips/<sid>.mp4 (with the mix, or the VO, when there is one)
//   --vs: also <sid>_vs.mp4 = the same seconds of the old draft (left) next to the new render (right).
//   Shot frames from public/<stage>/<base>/plan.json; composition = projects/<slug>/anim/project.json "comp".
// Use: S5 on risky camera moves before keying, S7 after every camera revision (show the _vs clips to the user).
// One render command at a time on the shared GPU.
import path from "node:path";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HELP = `usage: node scripts/mcshort/clips.mjs <slug> <base> <sid,sid,...> [--vs old.mp4] [--scale 0.4] [--pad 6]
  <base>    short | key-<n> (a built folder under the project's stage, with plan.json)
  <sids>    comma list of shot ids, e.g. 11,23
  --vs      an older full draft of the same short: writes <sid>_vs.mp4 (old left, new right)
  --scale   render scale (default 0.4 = 432x768)
  --pad     extra frames before and after the shot (default 6), so the cuts show too
env: REMOTION_TMP (temp folder), CHROME_PATH / REMOTION_CHROME, REMOTION_GL (default angle)`;
const argv = process.argv.slice(2);
if (argv.includes("--help") || argv.includes("-h") || argv.filter((a) => !a.startsWith("--")).length < 3) {
  console.log(HELP);
  process.exit(argv.includes("--help") || argv.includes("-h") ? 0 : 2);
}
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const pos = argv.filter((a, i) => !a.startsWith("--") && !argv[i - 1]?.startsWith("--"));
const [slug, base, sidArg] = pos;
const vs = opt("--vs", null);
const scale = Number(opt("--scale", "0.4"));
const pad = Number(opt("--pad", "6"));
if (vs && !fs.existsSync(vs)) throw new Error(`--vs: no file ${vs}`);

// REMOTION_TMP: optional temp folder for the bundle copies (~300 MB each), e.g. on a drive with more room
const TMP = process.env.REMOTION_TMP;
if (TMP) { fs.mkdirSync(TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.TMPDIR = TMP; }
const { bundle } = await import("../lib/bundle.mjs");
const { renderMedia, selectComposition } = await import("@remotion/renderer");

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const cfg = JSON.parse(fs.readFileSync(path.join(REPO, "projects", slug, "anim/project.json"), "utf8"));
const stage = (cfg.stage || `public/mc-preview/${slug}`).replace(/^public\//, "");
const plan = JSON.parse(fs.readFileSync(path.join(REPO, "public", stage, base, "plan.json"), "utf8"));
const byId = Object.fromEntries(plan.shots.map((s) => [s.shotId, s]));
const sids = sidArg.split(",").map((s) => s.trim()).filter(Boolean);
const miss = sids.filter((s) => !byId[s]);
if (miss.length) throw new Error(`no shot ${miss.join(", ")} in ${base}/plan.json (has ${plan.shots.map((s) => s.shotId).join(" ")})`);
const audio = ["audio/mix.wav", cfg.voice || "audio/vo.wav"].map((p) => path.join(REPO, "projects", slug, p)).find((p) => fs.existsSync(p));
const OUT = path.join(REPO, "out", slug, base, "clips");
fs.mkdirSync(OUT, { recursive: true });

const CHROME_CANDIDATES = ["C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium"];
const browserExecutable = process.env.CHROME_PATH || process.env.REMOTION_CHROME || CHROME_CANDIDATES.find((p) => fs.existsSync(p)) || undefined;
const chromiumOptions = { gl: process.env.REMOTION_GL || "angle" };
const inputProps = { base: `${stage}/${base}` };
const serveUrl = await bundle({ entryPoint: path.join(REPO, "src/index.ts"), publicDir: path.join(REPO, "public") });
const composition = await selectComposition({ serveUrl, id: cfg.comp, inputProps, browserExecutable, chromiumOptions });
const ff = (args) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args], { stdio: "inherit" });

for (const sid of sids) {
  const s = byId[sid];
  const a = Math.max(0, s.startFrame - pad), b = Math.min(composition.durationInFrames - 1, s.endFrame - 1 + pad);
  const ss = (a / composition.fps).toFixed(4), t = ((b - a + 1) / composition.fps).toFixed(4);
  const silent = path.join(OUT, `${sid}_silent.mp4`), out = path.join(OUT, `${sid}.mp4`);
  const t0 = Date.now();
  await renderMedia({ composition, serveUrl, inputProps, codec: "h264", crf: 23, scale, outputLocation: silent, frameRange: [a, b],
    browserExecutable, chromiumOptions, timeoutInMilliseconds: 300000 });
  if (audio) ff(["-i", silent, "-ss", ss, "-t", t, "-i", audio, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-shortest", out]);
  else fs.copyFileSync(silent, out);
  fs.rmSync(silent);
  let line = `${sid} f${a}-${b} ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${out}`;
  if (vs) {
    const both = path.join(OUT, `${sid}_vs.mp4`);
    // old draft cut to the same seconds, both scaled to the new clip's height; audio from the new clip
    ff(["-ss", ss, "-t", t, "-i", vs, "-i", out, "-filter_complex",
      `[1:v]setsar=1[n];[0:v]scale=-2:${2 * Math.round(composition.height * scale / 2)},setsar=1[o];[o][n]hstack=inputs=2[v]`,
      "-map", "[v]", "-map", "1:a?", "-c:v", "libx264", "-crf", "23", "-pix_fmt", "yuv420p", "-c:a", "copy", "-shortest", both]);
    line += `\n   old | new -> ${both}`;
  }
  console.log(line);
}

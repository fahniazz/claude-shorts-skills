#!/usr/bin/env node
// Install the skills in skills/ for Claude Code, Codex and Antigravity.
// All three read the same Agent Skills format (a folder with SKILL.md, https://agentskills.io);
// only the folder they look in differs. By default each agent folder gets a link back to this
// clone, so `git pull` updates every agent at once. Run `node install.mjs --help` for options.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const REPO = path.dirname(fileURLToPath(import.meta.url));
const SKILLS = path.join(REPO, "skills");
const HOME = os.homedir();
const TARGETS = {
  claude: { label: "Claude Code", dir: path.join(HOME, ".claude", "skills") },
  codex: { label: "Codex", dir: path.join(HOME, ".agents", "skills") },
  antigravity: { label: "Antigravity", dir: path.join(HOME, ".gemini", "config", "skills") },
};

const HELP = `Usage: node install.mjs [options]

Links (or copies) every skill in skills/ into each agent's personal skills folder:
  claude       ${TARGETS.claude.dir}
  codex        ${TARGETS.codex.dir}
  antigravity  ${TARGETS.antigravity.dir}

Options:
  --target <list>   Comma-separated agents (default: claude,codex,antigravity)
  --only <list>     Comma-separated skill names (default: all)
  --dest <dir>      Install into this folder instead (needs exactly one --target)
  --copy            Copy the folders instead of linking them (re-run after each git pull)
  --force           Replace a skill folder that already exists and is not ours
  --include-claude-only  Also install Claude-Code-only skills for Codex/Antigravity
  --dry             Print what would happen, change nothing
  -h, --help        Show this help

Skills whose SKILL.md says "compatibility: Claude Code only" are installed for Claude Code only,
unless --include-claude-only is given.
For minecraft-story this also installs its Claude Code sub-agents (scripts/install.mjs).
On Windows, links are directory junctions, which need no admin rights.`;

function parseArgs(argv) {
  const o = { targets: Object.keys(TARGETS), only: null, dest: null, copy: false, force: false, dry: false, claudeOnly: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => {
      const v = argv[++i];
      if (!v || v.startsWith("--")) fail(`${a} needs a value`);
      return v;
    };
    if (a === "-h" || a === "--help") { console.log(HELP); process.exit(0); }
    else if (a === "--target") o.targets = val().split(",").map((s) => s.trim()).filter(Boolean);
    else if (a === "--only") o.only = val().split(",").map((s) => s.trim()).filter(Boolean);
    else if (a === "--dest") o.dest = path.resolve(val());
    else if (a === "--copy") o.copy = true;
    else if (a === "--force") o.force = true;
    else if (a === "--dry") o.dry = true;
    else if (a === "--include-claude-only") o.claudeOnly = true;
    else fail(`unknown option ${a} (see --help)`);
  }
  for (const t of o.targets) if (!TARGETS[t]) fail(`unknown target "${t}" (claude, codex, antigravity)`);
  if (o.dest && o.targets.length !== 1) fail("--dest needs exactly one --target");
  return o;
}

function fail(msg) {
  console.error(`install.mjs: ${msg}`);
  process.exit(2);
}

function frontmatter(file) {
  const m = fs.readFileSync(file, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return m ? m[1] : "";
}

function listSkills(only) {
  const all = fs.readdirSync(SKILLS, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(SKILLS, d.name, "SKILL.md")))
    .map((d) => {
      const fm = frontmatter(path.join(SKILLS, d.name, "SKILL.md"));
      const body = fs.readFileSync(path.join(SKILLS, d.name, "SKILL.md"), "utf8");
      const needs = [...new Set([...body.matchAll(/`\.\.\/([a-z0-9-]+)\//g)].map((m) => m[1]))].filter((n) => n !== d.name);
      return { name: d.name, src: path.join(SKILLS, d.name), claudeOnly: /^compatibility:.*Claude Code only/im.test(fm), needs };
    });
  if (!only) return all;
  for (const n of only) if (!all.some((s) => s.name === n)) fail(`no skill named "${n}" in skills/`);
  return all.filter((s) => only.includes(s.name));
}

/** What sits at `dest` now: missing, a link to `src`, a link elsewhere, a copy we made, or a folder of someone else's. */
function state(dest, src) {
  let st;
  try { st = fs.lstatSync(dest); } catch { return "missing"; }
  if (st.isSymbolicLink()) {
    let real = null;
    try { real = fs.realpathSync(dest); } catch { /* dangling link */ }
    return real && path.resolve(real) === path.resolve(fs.realpathSync(src)) ? "linked" : "other-link";
  }
  if (fs.existsSync(path.join(dest, ".installed-from-claude-shorts-skills"))) return "copied";
  return "foreign";
}

function install(skill, dir, o) {
  const dest = path.join(dir, skill.name);
  const now = state(dest, skill.src);
  if (now === "linked" && !o.copy) return "up to date (link)";
  if (now === "foreign" && !o.force) return "SKIPPED: a folder of the same name is already there (use --force to replace it)";
  if (o.dry) return now === "missing" ? (o.copy ? "would copy" : "would link") : (o.copy ? "would replace with a copy" : "would replace with a link");
  fs.mkdirSync(dir, { recursive: true });
  if (now !== "missing") fs.rmSync(dest, { recursive: true, force: true });
  if (o.copy) {
    fs.cpSync(skill.src, dest, { recursive: true });
    fs.writeFileSync(path.join(dest, ".installed-from-claude-shorts-skills"), `${skill.src}\n`);
    return now === "missing" ? "copied" : "replaced with a copy";
  }
  fs.symlinkSync(skill.src, dest, process.platform === "win32" ? "junction" : "dir");
  return now === "missing" ? "linked" : "replaced with a link";
}

const o = parseArgs(process.argv.slice(2));
const skills = listSkills(o.only);
let skipped = 0;
for (const t of o.targets) {
  const dir = o.dest ?? TARGETS[t].dir;
  console.log(`\n${TARGETS[t].label}: ${dir}`);
  for (const s of skills) {
    if (s.claudeOnly && t !== "claude" && !o.claudeOnly) { console.log(`  ${s.name.padEnd(18)} not installed (Claude Code only)`); continue; }
    const r = install(s, dir, o);
    if (r.startsWith("SKIPPED")) skipped++;
    console.log(`  ${s.name.padEnd(18)} ${r}`);
  }
  // A skill that reads files from a sibling skill (`../other/...`) needs that sibling next to it.
  for (const s of skills) {
    if (o.dry || (s.claudeOnly && t !== "claude" && !o.claudeOnly)) continue;
    for (const n of s.needs) {
      if (fs.existsSync(path.join(dir, n, "SKILL.md"))) continue;
      const hint = t === "claude" ? "" : ` (if ${n} is Claude Code only: --include-claude-only --only ${n})`;
      console.log(`  note: ${s.name} reads files from ${n}, which is not in this folder${hint}`);
    }
  }
}

// minecraft-story also needs its Claude Code sub-agents in ~/.claude/agents.
const story = skills.find((s) => s.name === "minecraft-story");
if (story && o.targets.includes("claude") && !o.dest) {
  const args = [path.join(story.src, "scripts", "install.mjs"), ...(o.dry ? ["--dry"] : [])];
  console.log("\nminecraft-story sub-agents:");
  const r = spawnSync(process.execPath, args, { stdio: "inherit" });
  if (r.status !== 0) { console.error("minecraft-story sub-agent install failed"); process.exit(1); }
}

console.log(o.dry ? "\n(--dry) nothing was changed." : "\nDone. Start a new session in each agent to load the skills.");
if (skipped) { console.log(`${skipped} skill folder(s) skipped; see above.`); process.exit(1); }

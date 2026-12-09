#!/usr/bin/env node
// Check every skills/<name>/SKILL.md against the Agent Skills format (https://agentskills.io/specification),
// so the same folder loads in Claude Code, Codex and Antigravity.
//   node scripts/validate-skills.mjs [skills-dir]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const arg = process.argv[2];
if (arg === "-h" || arg === "--help") {
  console.log(`Usage: node scripts/validate-skills.mjs [skills-dir]

Checks each <skills-dir>/<name>/SKILL.md (default: skills/):
  - frontmatter has name and description
  - name: lowercase letters, digits and single hyphens, max 64 chars, same as the folder name
  - description: 1-1024 chars; compatibility (if present): max 500 chars
  - skills not marked "compatibility: Claude Code only" do not point at ~/.claude/skills/
    in their .md files (use ../other-skill/... instead)
Warns when SKILL.md is over 500 lines. Exits 1 on any error.`);
  process.exit(0);
}
const ROOT = path.resolve(arg ?? path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "skills"));

/** Minimal YAML-frontmatter reader: top-level `key: value` lines, quoted or plain, plus folded/block scalars. */
function readFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?(\n|$)/);
  if (!m) return null;
  const out = {};
  const lines = m[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const kv = lines[i].match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if (/^[>|][-+]?$/.test(v)) {
      const block = [];
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || lines[i + 1] === "")) block.push(lines[++i].trim());
      v = block.join(" ").trim();
    } else if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    out[kv[1]] = v;
  }
  return out;
}

function mdFiles(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name.startsWith(".")) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...mdFiles(p));
    else if (e.name.endsWith(".md")) out.push(p);
  }
  return out;
}

let errors = 0;
let warnings = 0;
const err = (skill, msg) => { errors++; console.log(`  FAIL ${skill}: ${msg}`); };
const warn = (skill, msg) => { warnings++; console.log(`  warn ${skill}: ${msg}`); };

const dirs = fs.readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
for (const name of dirs) {
  const before = errors;
  const file = path.join(ROOT, name, "SKILL.md");
  if (!fs.existsSync(file)) { err(name, "no SKILL.md"); continue; }
  const text = fs.readFileSync(file, "utf8");
  const fm = readFrontmatter(text);
  if (!fm) { err(name, "SKILL.md does not start with a --- frontmatter block"); continue; }

  if (!fm.name) err(name, "frontmatter has no name");
  else {
    if (fm.name !== name) err(name, `name "${fm.name}" differs from the folder name`);
    if (fm.name.length > 64) err(name, "name is longer than 64 chars");
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(fm.name)) err(name, "name must be lowercase letters, digits and single hyphens");
  }
  if (!fm.description) err(name, "frontmatter has no description");
  else if (fm.description.length > 1024) err(name, `description is ${fm.description.length} chars (max 1024)`);
  if (fm.compatibility !== undefined && (fm.compatibility.length < 1 || fm.compatibility.length > 500))
    err(name, "compatibility must be 1-500 chars");

  const lines = text.split("\n").length;
  if (lines > 500) warn(name, `SKILL.md has ${lines} lines (the spec recommends under 500; move detail to references/)`);

  const claudeOnly = /Claude Code only/i.test(fm.compatibility ?? "");
  if (!claudeOnly) {
    for (const f of mdFiles(path.join(ROOT, name))) {
      fs.readFileSync(f, "utf8").split("\n").forEach((l, i) => {
        if (/~\/\.claude\/skills\/[A-Za-z0-9]/.test(l))
          err(name, `${path.relative(ROOT, f).replace(/\\/g, "/")}:${i + 1} points at ~/.claude/skills/ (use ../<skill>/... so other agents find it)`);
      });
    }
  }
  if (errors === before) console.log(`  ok   ${name}${claudeOnly ? " (Claude Code only)" : ""}`);
}

console.log(`${dirs.length} skill(s), ${errors} error(s), ${warnings} warning(s)`);
process.exit(errors ? 1 : 0);

// Builds one portal (internal or client) into apps/<portal>/dist.
// Usage: node scripts/build.mjs internal|client [--production]
// Use the npm scripts in package.json rather than calling this directly.
//
// What it does:
// 1. Copies the portal's pages and tools into dist/
// 2. Copies shared/ (styles, portal script, Drive helpers) into dist/shared/
// 3. Reads every tools/<tool>/tool.json and writes dist/tools.json,
//    which the portal home page uses to draw the tool cards.
//    Tools with status "draft" only appear on preview deploys, never in production.

import { cpSync, rmSync, mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const portal = process.argv[2];
if (!["internal", "client"].includes(portal)) {
  console.error('Usage: node scripts/build.mjs internal|client');
  process.exit(1);
}

const src = join(root, "apps", portal);
const out = join(src, "dist");
// Netlify sets CONTEXT=production for the live site; previews get "deploy-preview" or "branch-deploy".
const isProduction = process.argv.includes("--production") || process.env.CONTEXT === "production";
const VALID_STATUS = ["live", "beta", "draft", "retired"];

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

// Portal pages (everything except dist, tools and netlify.toml)
for (const entry of readdirSync(src)) {
  if (["dist", "tools", "netlify.toml"].includes(entry)) continue;
  cpSync(join(src, entry), join(out, entry), { recursive: true });
}
cpSync(join(root, "shared"), join(out, "shared"), { recursive: true });

// Tools
const tools = [];
const problems = [];
for (const slug of readdirSync(join(src, "tools"))) {
  if (slug.startsWith("_")) continue; // _template and other helpers are never published
  const dir = join(src, "tools", slug);
  const metaPath = join(dir, "tool.json");
  if (!existsSync(metaPath)) { problems.push(`${slug}: missing tool.json`); continue; }

  let meta;
  try { meta = JSON.parse(readFileSync(metaPath, "utf8")); }
  catch (e) { problems.push(`${slug}: tool.json is not valid JSON (${e.message})`); continue; }

  for (const field of ["name", "description", "status", "owner"]) {
    if (!meta[field]) problems.push(`${slug}: tool.json is missing "${field}"`);
  }
  if (meta.status && !VALID_STATUS.includes(meta.status)) {
    problems.push(`${slug}: status must be one of ${VALID_STATUS.join(", ")}`);
  }
  if (!existsSync(join(dir, "index.html"))) problems.push(`${slug}: missing index.html`);

  if (meta.status === "retired") continue;
  if (meta.status === "draft" && isProduction) continue;

  cpSync(dir, join(out, "tools", slug), { recursive: true });
  tools.push({ slug, ...meta, url: `/tools/${slug}/` });
}

// A broken tool stops the build before anything is uploaded, so the live site keeps the last good version.
if (problems.length) {
  console.error("\nBuild stopped. Fix these and push again:\n - " + problems.join("\n - ") + "\n");
  process.exit(1);
}

const order = { live: 0, beta: 1, draft: 2 };
tools.sort((a, b) => order[a.status] - order[b.status] || a.name.localeCompare(b.name));
writeFileSync(join(out, "tools.json"), JSON.stringify({ portal, builtAt: new Date().toISOString(), tools }, null, 2));
console.log(`Built ${portal} portal with ${tools.length} tool(s)${isProduction ? "" : " (drafts included)"}.`);

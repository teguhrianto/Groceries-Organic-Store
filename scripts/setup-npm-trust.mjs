#!/usr/bin/env node
/**
 * Attach this repository's release workflow as a trusted publisher for every
 * @freshcery/* package. Run this only after the packages have been published
 * once manually; npm trusted publishing is configured on existing packages.
 *
 * Usage:
 *   pnpm trust:github
 *   pnpm trust:github --dry-run
 *
 * Env:
 *   NPM_TRUST_REPO       default: teguhrianto/Groceries-Organic-Store
 *   NPM_TRUST_WORKFLOW   default: release.yml
 */
import { execFileSync } from "node:child_process";

const packages = ["tokens", "core", "react", "vue", "astro"].map(
  (name) => `@freshcery/${name}`,
);
const repo = process.env.NPM_TRUST_REPO ?? "teguhrianto/Groceries-Organic-Store";
const workflow = process.env.NPM_TRUST_WORKFLOW ?? "release.yml";
const dryRun = process.argv.includes("--dry-run");
const failed = [];

for (const pkg of packages) {
  const args = [
    "trust",
    "github",
    pkg,
    "--file",
    workflow,
    "--repo",
    repo,
    "-y",
  ];
  if (dryRun) args.push("--dry-run");

  console.log(`\n> npm ${args.join(" ")}`);
  try {
    execFileSync("npm", args, { stdio: "inherit", env: process.env });
  } catch {
    failed.push(pkg);
  }
}

if (failed.length) {
  console.error(
    `\nTrusted publishing was not configured for: ${failed.join(", ")}\n` +
      "The package must exist on npm and the @freshcery scope must be owned by you.\n" +
      "If npm returned E400 with a bypass-2FA notice, your _authToken is a\n" +
      "2FA-bypass granular token: run `npm logout` then `npm login --auth-type=web`\n" +
      "and retry. See docs/publishing.md.",
  );
  process.exitCode = 1;
} else {
  console.log(`\nTrusted publishing configured for ${packages.length} packages.`);
}

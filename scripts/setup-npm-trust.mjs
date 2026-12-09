#!/usr/bin/env node
/**
 * Attach this repository's release workflow as a trusted publisher for every
 * @freshcery/* package. Run this only after the packages have been published
 * once manually; npm trusted publishing is configured on existing packages.
 *
 * npm requires interactive 2FA for this operation. Run it in Terminal.app,
 * iTerm or another real terminal — not an IDE "Run" pane, CI, or an agent shell.
 *
 * Usage:
 *   npm install -g npm@11.19.1   # stage-publish permission support
 *   pnpm trust:github
 *   pnpm trust:github --dry-run
 *
 * Env:
 *   NPM_TRUST_REPO       default: teguhrianto/Groceries-Organic-Store
 *   NPM_TRUST_WORKFLOW   default: release.yml
 */
import { execFileSync } from "node:child_process";

const npmVersion = execFileSync("npm", ["--version"], { encoding: "utf8" }).trim();
const [npmMajor, npmMinor] = npmVersion.split(".").map(Number);
if (npmMajor < 11 || (npmMajor === 11 && npmMinor < 15)) {
  console.error(
    `npm ${npmVersion} does not support staged-publishing trust permissions.\n` +
      "Upgrade with `npm install -g npm@11.19.1` and retry.",
  );
  process.exit(1);
}

const packages = ["tokens", "core", "react", "vue", "astro", "shopify"].map(
  (name) => `@freshcery/${name}`,
);
const repo = process.env.NPM_TRUST_REPO ?? "teguhrianto/Groceries-Organic-Store";
const workflow = process.env.NPM_TRUST_WORKFLOW ?? "release.yml";
const dryRun = process.argv.includes("--dry-run");

if (!dryRun && (!process.stdin.isTTY || !process.stdout.isTTY)) {
  console.error(
    "This command needs an interactive terminal for npm's 2FA challenge.\n" +
      "Open Terminal.app/iTerm, cd to the repo, and run:\n\n" +
      "  pnpm trust:github\n\n" +
      "Or configure each package under npmjs.com → Package → Settings →\n" +
      "Trusted Publishing → GitHub Actions (repository + release.yml).",
  );
  process.exit(1);
}

for (const pkg of packages) {
  const args = [
    "trust",
    "github",
    pkg,
    "--file",
    workflow,
    "--repo",
    repo,
    "--allow-stage-publish",
    "-y",
  ];
  if (dryRun) args.push("--dry-run");

  console.log(`\n> npm ${args.join(" ")}`);
  try {
    execFileSync("npm", args, { stdio: "inherit", env: process.env });
  } catch {
    console.error(
      `\nTrusted publishing was not configured for ${pkg}.\n\n` +
        "If npm said EOTP: complete the browser/OTP prompt. If it said E400:\n" +
        "- the package may still be processing, or\n" +
        "- the current token may still be a 2FA-bypass token; run\n" +
        "  `npm logout && npm login --auth-type=web` and retry.\n" +
        "Web fallback: npmjs.com → Package → Settings → Trusted Publishing.\n",
    );
    process.exit(1);
  }
}

console.log(`\nTrusted publishing configured for ${packages.length} packages.`);

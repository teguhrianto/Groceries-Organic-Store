#!/usr/bin/env node
/**
 * One-time first publish for @freshcery/*.
 *
 * Trusted publishing can only be attached to packages that already exist, so
 * the first version must be published interactively with 2FA/OTP. This script
 * runs in your terminal, inherits stdio for npm's 2FA prompt, publishes in
 * dependency order, then configures the GitHub OIDC trusted publisher.
 *
 * Usage:
 *   export NPM_CONFIG_CACHE="$PWD/.npm-cache"   # optional, avoids EPERM here
 *   pnpm publish:first
 *
 * Run this once. Later releases are tag-driven and tokenless. Because this
 * publishes 2.0.0, bump to 2.0.1 for the first OIDC release:
 *   git tag v2.0.1 && git push origin v2.0.1
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = process.cwd();
const packages = ["tokens", "core", "react", "vue", "astro"];
const repo = process.env.NPM_TRUST_REPO ?? "teguhrianto/Groceries-Organic-Store";
const workflow = process.env.NPM_TRUST_WORKFLOW ?? "release.yml";
const version = JSON.parse(
  readFileSync(join(root, "packages", "core", "package.json"), "utf8"),
).version;
const [major, minor, patch] = version.split(".").map(Number);
const nextVersion = `${major}.${minor}.${patch + 1}`;

function run(command, args) {
  execFileSync(command, args, { stdio: "inherit", env: process.env });
}

function alreadyPublished(name) {
  try {
    execFileSync("npm", ["view", `${name}@${version}`, "version"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return true;
  } catch {
    return false;
  }
}

console.log(`\nFreshcery first publish · v${version}`);
console.log("This performs the one-time interactive npm publish, then attaches OIDC.\n");

run("pnpm", ["build:packages"]);
run("pnpm", ["test"]);

const packDir = mkdtempSync(join(tmpdir(), "freshcery-publish-"));
console.log(`\nPacking into ${packDir}`);
for (const pkg of packages) {
  run("pnpm", [
    "--filter",
    `@freshcery/${pkg}`,
    "pack",
    "--pack-destination",
    packDir,
  ]);
}

for (const pkg of packages) {
  const name = `@freshcery/${pkg}`;
  if (alreadyPublished(name)) {
    console.log(`\n↷ ${name}@${version} already exists — skipping publish`);
    continue;
  }
  const tarball = readdirSync(packDir).find(
    (file) => file.startsWith(`freshcery-${pkg}-`) && file.endsWith(".tgz"),
  );
  if (!tarball) throw new Error(`No tarball found for ${name}`);
  console.log(`\nPublishing ${name}@${version} — npm will ask for your 2FA/OTP`);
  run("npm", ["publish", join(packDir, tarball), "--access", "public"]);
}

for (const pkg of packages) {
  const name = `@freshcery/${pkg}`;
  console.log(`\nAttaching trusted publisher for ${name}`);
  run("npm", [
    "trust",
    "github",
    name,
    "--file",
    workflow,
    "--repo",
    repo,
    "-y",
  ]);
}

console.log(`
Done. ${packages.length} packages are published and trusted.

v${version} was the one-time manual publish. Do not tag v${version}: npm will
reject it as an existing version.

For the first tokenless OIDC release, bump all packages to v${nextVersion},
commit, then tag and push:
  git tag v${nextVersion}
  git push origin v${nextVersion}
`);

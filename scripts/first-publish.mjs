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

const npmVersion = execFileSync("npm", ["--version"], { encoding: "utf8" }).trim();
const [npmMajor, npmMinor] = npmVersion.split(".").map(Number);
if (npmMajor < 11 || (npmMajor === 11 && npmMinor < 15)) {
  console.error(
    `npm ${npmVersion} does not support staged-publishing trust permissions.\n` +
      "Upgrade with `npm install -g npm@11.19.1` and retry.",
  );
  process.exit(1);
}

const root = process.cwd();
const packages = ["tokens", "core", "react", "vue", "astro", "shopify"];
const repo = process.env.NPM_TRUST_REPO ?? "teguhrianto/Groceries-Organic-Store";
const workflow = process.env.NPM_TRUST_WORKFLOW ?? "release.yml";
const version = JSON.parse(
  readFileSync(join(root, "packages", "core", "package.json"), "utf8"),
).version;
const [major, minor, patch] = version.split(".").map(Number);
const nextVersion = `${major}.${minor}.${patch + 1}`;

if (!process.stdin.isTTY || !process.stdout.isTTY) {
  console.error(
    "npm publish/trust need an interactive terminal for 2FA.\n" +
      "Open Terminal.app/iTerm, cd to the repo, and run `pnpm publish:first`.",
  );
  process.exit(1);
}

function run(command, args) {
  execFileSync(command, args, { stdio: "inherit", env: process.env });
}

function alreadyPublished(name, wanted = version) {
  try {
    execFileSync("npm", ["view", `${name}@${wanted}`, "version"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return true;
  } catch {
    return false;
  }
}

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function waitForPublication(name, timeoutMs = 10 * 60 * 1000) {
  const started = Date.now();
  process.stdout.write(`Waiting for ${name}@${version} to appear on npm`);
  while (Date.now() - started < timeoutMs) {
    if (alreadyPublished(name)) {
      process.stdout.write("\n");
      return;
    }
    process.stdout.write(".");
    sleep(10_000);
  }
  process.stdout.write("\n");
  throw new Error(`${name}@${version} did not appear on npm within 10 minutes.`);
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
  waitForPublication(`@freshcery/${pkg}`);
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
